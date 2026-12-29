import { Injectable } from "@nestjs/common";
import {
  Application,
  StudentAssessment,
  StudentAssessmentStatus,
} from "@sims/sims-db";
import { E2EDataSources, createE2EDataSources } from "@sims/test-utils";
import {
  InactiveCodes,
  MatchStatusCodes,
  RequestStatusCodes,
} from "@sims/integrations/cra-integration/cra-integration.models";
import { ZEEBE_PUBLISH_MESSAGE_DEFAULT_TIME_TO_LEAVE } from "@sims/services/constants";
import { ZeebeGrpcClient } from "@camunda8/sdk/dist/zeebe";
import { ParallelIntensity, processInParallel } from "@sims/utilities";
import { ConfigService, CRAIntegrationConfig } from "@sims/utilities/config";
import { DataSource, IsNull, Like } from "typeorm";
import { setTimeout } from "node:timers/promises";
import { ApplicationSubmissionService } from "../application-submission/application-submission.service";
import { APPLICATION_SUBMISSION_DATA } from "../../constants/application-submission.constants";

/**
 * Prefix used for the fake students created for the CRA income verification release load test.
 * The run id is appended to keep the students of different executions apart.
 */
const CRA_RELEASE_STUDENT_USERNAME_PREFIX = "student_load_test_cra_";
/**
 * File name recorded as the CRA response file received for the released income verifications.
 */
const CRA_RELEASE_FILE_NAME = "LOAD_TEST_CRA_RESPONSE.TXT";
/**
 * Name of the message the income verification workflow waits for.
 * @see sources/packages/backend/workflow/src/workflow-definitions/income-verification.bpmn
 */
const INCOME_VERIFIED_MESSAGE_NAME = "income-verified";

/**
 * Response returned by the CRA release setup endpoint.
 */
export interface CRAReleaseSetupResponse {
  /**
   * Run id that identifies the students created for this execution.
   */
  runId: string;
  /**
   * Total number of submitted applications created.
   */
  totalApplicationsCreated: number;
  /**
   * Total number of workflow instances started.
   */
  totalWorkflowsStarted: number;
}

/**
 * Current status of the applications created for a CRA release load test run.
 */
export interface CRAReleaseStatusResponse {
  /**
   * Run id that identifies the students created for this execution.
   */
  runId: string;
  /**
   * Total number of applications created for the run.
   */
  totalApplications: number;
  /**
   * Number of CRA income verifications created by the workflows for the run.
   */
  totalIncomeVerifications: number;
  /**
   * Number of CRA income verifications still waiting for the CRA response,
   * which means the workflow is parked waiting for the 'income-verified' message.
   */
  incomeVerificationsWaitingResponse: number;
  /**
   * Number of assessments per status.
   */
  assessmentsByStatus: Partial<Record<StudentAssessmentStatus, number>>;
  /**
   * Number of assessments completed.
   */
  completedAssessments: number;
}

/**
 * Result of the CRA responses release for a load test run.
 */
export interface CRAReleaseResponse {
  /**
   * Run id that identifies the students created for this execution.
   */
  runId: string;
  /**
   * Number of income verifications released (marked as received and notified to the workflow).
   */
  releasedIncomeVerifications: number;
  /**
   * Number of income verifications released before pausing, as configured for the job.
   */
  batchSize: number;
  /**
   * Pause, in milliseconds, between batches, as configured for the job.
   */
  batchDelayMs: number;
  /**
   * Time when the release started.
   */
  startedAt: Date;
  /**
   * Time when the last message was published.
   */
  finishedAt: Date;
  /**
   * Total time, in milliseconds, to release all income verifications.
   */
  durationMs: number;
}

/**
 * Reproduces the scenario where the CRA response file processing releases a large
 * number of assessment workflows at the same time, allowing the workers behavior
 * after the release to be measured.
 */
@Injectable()
export class CRAIncomeVerificationLoadTestService {
  private readonly dataSources: E2EDataSources;

  constructor(
    dataSource: DataSource,
    private readonly zeebeClient: ZeebeGrpcClient,
    private readonly configService: ConfigService,
    private readonly applicationSubmissionService: ApplicationSubmissionService,
  ) {
    this.dataSources = createE2EDataSources(dataSource);
  }

  /**
   * Creates one submitted application per fake student and starts the assessment
   * workflow for each one of them, the same way the workflow enqueuer would do.
   * While the CRA income verification bypass is disabled on the workers, every
   * workflow is expected to park waiting for the 'income-verified' message.
   * @param iterations number of applications (and students) to create.
   * @param runId run id used to identify the students created for this execution.
   * @returns setup summary.
   */
  async setup(
    iterations: number,
    runId: string,
  ): Promise<CRAReleaseSetupResponse> {
    const setupResult =
      await this.applicationSubmissionService.createSubmittedApplications(
        iterations,
        iterations,
        { studentUserNamePrefix: this.getStudentUserNamePrefix(runId) },
      );
    await processInParallel(
      (assessmentId) => this.startAssessmentWorkflow(assessmentId),
      setupResult.studentAssessmentIds,
      { maxParallelRequests: ParallelIntensity.High },
    );
    return {
      runId,
      totalApplicationsCreated: setupResult.totalApplicationsCreated,
      totalWorkflowsStarted: setupResult.studentAssessmentIds.length,
    };
  }

  /**
   * Gets the current status of the run, used to detect when all workflows are
   * parked waiting for CRA and when all assessments are completed.
   * @param runId run id used to identify the students created for this execution.
   * @returns run status.
   */
  async getStatus(runId: string): Promise<CRAReleaseStatusResponse> {
    const studentUserNameFilter = `${this.getStudentUserNamePrefix(runId)}%`;
    const [
      totalApplications,
      totalIncomeVerifications,
      incomeVerificationsWaitingResponse,
      assessmentsStatuses,
    ] = await Promise.all([
      this.dataSources.application.count({
        where: {
          student: { user: { userName: Like(studentUserNameFilter) } },
        },
      }),
      this.dataSources.craIncomeVerification.count({
        where: {
          application: {
            student: { user: { userName: Like(studentUserNameFilter) } },
          },
        },
      }),
      this.dataSources.craIncomeVerification.count({
        where: {
          dateReceived: IsNull(),
          application: {
            student: { user: { userName: Like(studentUserNameFilter) } },
          },
        },
      }),
      this.dataSources.studentAssessment
        .createQueryBuilder("assessment")
        .select("assessment.studentAssessmentStatus", "status")
        .addSelect("COUNT(*)", "total")
        .innerJoin("assessment.application", "application")
        .innerJoin("application.student", "student")
        .innerJoin("student.user", "user")
        .where("user.userName LIKE :studentUserNameFilter", {
          studentUserNameFilter,
        })
        .groupBy("assessment.studentAssessmentStatus")
        .getRawMany<{ status: StudentAssessmentStatus; total: string }>(),
    ]);
    const assessmentsByStatus: Partial<
      Record<StudentAssessmentStatus, number>
    > = {};
    assessmentsStatuses.forEach((assessmentStatus) => {
      assessmentsByStatus[assessmentStatus.status] = +assessmentStatus.total;
    });
    return {
      runId,
      totalApplications,
      totalIncomeVerifications,
      incomeVerificationsWaitingResponse,
      assessmentsByStatus,
      completedAssessments:
        assessmentsByStatus[StudentAssessmentStatus.Completed] ?? 0,
    };
  }

  /**
   * Releases all the income verifications of the run waiting for the CRA response,
   * mirroring what the CRA response integration job does for every record received:
   * updates the income verification as received and publishes the 'income-verified'
   * message, sequentially, one record at a time, pausing between batches as configured
   * for the job (CRA_RESPONSE_BATCH_SIZE and CRA_RESPONSE_BATCH_DELAY_MS).
   * @param runId run id used to identify the students created for this execution.
   * @returns release summary with the time taken to release all the records.
   */
  async release(runId: string): Promise<CRAReleaseResponse> {
    const studentUserNameFilter = `${this.getStudentUserNamePrefix(runId).replace(
      /[\\%_]/g,
      "\\$&",
    )}%`;
    const pendingIncomeVerifications =
      await this.dataSources.craIncomeVerification.find({
        select: { id: true, reportedIncome: true },
        where: {
          dateReceived: IsNull(),
          application: {
            student: { user: { userName: Like(studentUserNameFilter) } },
          },
        },
        order: { id: "ASC" },
      });
    // The batch pacing settings are only available when the CRA response batch
    // processing is present; without them all records are released without pauses.
    const {
      responseBatchSize = pendingIncomeVerifications.length,
      responseBatchDelayMs = 0,
    } = this.configService.craIntegration as CRAIntegrationConfig & {
      responseBatchSize?: number;
      responseBatchDelayMs?: number;
    };
    const startedAt = new Date();
    for (const [
      index,
      incomeVerification,
    ] of pendingIncomeVerifications.entries()) {
      await this.dataSources.craIncomeVerification.update(
        { id: incomeVerification.id, dateReceived: IsNull() },
        {
          craReportedIncome: incomeVerification.reportedIncome,
          fileReceived: CRA_RELEASE_FILE_NAME,
          dateReceived: new Date(),
          matchStatusCode: MatchStatusCodes.successfulMatch,
          requestStatusCode: RequestStatusCodes.successfulRequest,
          inactiveCode: InactiveCodes.inactiveCodeNotSet,
          updatedAt: new Date(),
        },
      );
      await this.zeebeClient.publishMessage({
        name: INCOME_VERIFIED_MESSAGE_NAME,
        correlationKey: incomeVerification.id.toString(),
        timeToLive: ZEEBE_PUBLISH_MESSAGE_DEFAULT_TIME_TO_LEAVE,
        variables: {},
      });
      const processedCount = index + 1;
      const isBatchCompleted = processedCount % responseBatchSize === 0;
      const hasPendingRecords =
        processedCount < pendingIncomeVerifications.length;
      if (responseBatchDelayMs && isBatchCompleted && hasPendingRecords) {
        await setTimeout(responseBatchDelayMs);
      }
    }
    const finishedAt = new Date();
    return {
      runId,
      releasedIncomeVerifications: pendingIncomeVerifications.length,
      batchSize: responseBatchSize,
      batchDelayMs: responseBatchDelayMs,
      startedAt,
      finishedAt,
      durationMs: finishedAt.getTime() - startedAt.getTime(),
    };
  }

  /**
   * Starts the assessment workflow for an assessment the same way the workflow
   * enqueuer and the start assessment queue would do.
   * @param assessmentId assessment to be processed.
   */
  private async startAssessmentWorkflow(assessmentId: number): Promise<void> {
    const assessment = await this.dataSources.studentAssessment.findOne({
      select: { id: true, application: { id: true } },
      relations: { application: true },
      where: { id: assessmentId },
    });
    await this.dataSources.dataSource.transaction(async (entityManager) => {
      await entityManager
        .getRepository(Application)
        .update(assessment.application.id, {
          currentProcessingAssessment: { id: assessmentId },
        });
      await entityManager
        .getRepository(StudentAssessment)
        .update(assessmentId, {
          studentAssessmentStatus: StudentAssessmentStatus.Queued,
          assessmentData: null,
        });
    });
    await this.zeebeClient.createProcessInstance({
      bpmnProcessId: APPLICATION_SUBMISSION_DATA.workflowName,
      variables: { assessmentId },
    });
  }

  /**
   * Gets the fake students user name prefix for a run.
   * @param runId run id used to identify the students created for this execution.
   * @returns students user name prefix.
   */
  private getStudentUserNamePrefix(runId: string): string {
    return `${CRA_RELEASE_STUDENT_USERNAME_PREFIX}${runId}_`;
  }
}

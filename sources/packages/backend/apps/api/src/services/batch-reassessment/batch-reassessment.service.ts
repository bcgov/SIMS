import { Injectable } from "@nestjs/common";
import {
  Application,
  ApplicationStatus,
  BatchReassessment,
  BatchReassessmentApplication,
  StudentAssessment,
  StudentAssessmentStatus,
  User,
} from "@sims/sims-db";
import { ApplicationReassessmentService } from "../application/application-reassessment.service";
import { DataSource, Repository } from "typeorm";
import {
  BatchReassessmentApplicationOutcome,
  BatchReassessmentApplicationResult,
  BatchReassessmentStatus,
  BatchReassessmentSummary,
} from "./batch-reassessment.service.models";
import { CustomNamedError, FieldSortOrder } from "@sims/utilities";
import {
  NoteSharedService,
  SequenceControlService,
  StudentNote,
} from "@sims/services";
import { StudentAssessmentService } from "../student-assessment/student-assessment.service";
import { InjectRepository } from "@nestjs/typeorm";
import {
  BatchReassessmentApplicationPaginationOptions,
  PaginatedResults,
} from "../../utilities";

const BATCH_REASSESSMENT_NUMBER_SEQUENCE_NAME = "BATCH_REASSESSMENT_NUMBER";
const BATCH_REASSESSMENT_CHUNK_SIZE = 1000;
/**
 * Assessment statuses indicating the application was successfully reassessed, including cancellations in progress.
 */
const BATCH_REASSESSMENT_SUCCESS_STATUSES = [
  StudentAssessmentStatus.Completed,
  StudentAssessmentStatus.CancellationRequested,
  StudentAssessmentStatus.CancellationQueued,
  StudentAssessmentStatus.Cancelled,
];

/**
 * Provides batch manual reassessment operations.
 */
@Injectable()
export class BatchReassessmentService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(BatchReassessment)
    private readonly batchReassessmentRepo: Repository<BatchReassessment>,
    @InjectRepository(BatchReassessmentApplication)
    private readonly batchReassessmentApplicationRepo: Repository<BatchReassessmentApplication>,
    private readonly applicationReassessmentService: ApplicationReassessmentService,
    private readonly sequenceService: SequenceControlService,
    private readonly studentAssessmentService: StudentAssessmentService,
    private readonly noteSharedService: NoteSharedService,
  ) {}

  /**
   * Gets persisted batch manual reassessment submissions and their summary counts.
   * @returns batch manual reassessment submissions.
   */
  async getBatchReassessmentSummaries(): Promise<BatchReassessmentSummary[]> {
    const rows = await this.batchReassessmentRepo
      .createQueryBuilder("batchReassessment")
      .select("batchReassessment.id", "id")
      .addSelect("batchReassessment.batchNumber", "batchNumber")
      .addSelect("batchReassessment.createdAt", "createdAt")
      .addSelect("creator.firstName", "creatorFirstName")
      .addSelect("creator.lastName", "creatorLastName")
      .addSelect('counts."totalCount"', "totalCount")
      .addSelect('counts."successCount"', "successCount")
      .addSelect('counts."failureCount"', "failureCount")
      .addSelect('counts."pendingCount"', "pendingCount")
      // Application counts aggregated per batch.
      .innerJoin(
        (subQuery) =>
          subQuery
            .select("batchApplication.batchReassessment.id", "batchId")
            .addSelect("COUNT(*)::int", "totalCount")
            .addSelect(
              "COUNT(*) FILTER (WHERE studentAssessment.studentAssessmentStatus IN (:...successStatuses))::int",
              "successCount",
            )
            .addSelect(
              "COUNT(*) FILTER (WHERE studentAssessment.id IS NULL)::int",
              "failureCount",
            )
            .addSelect(
              "COUNT(*) FILTER (WHERE studentAssessment.studentAssessmentStatus NOT IN (:...successStatuses))::int",
              "pendingCount",
            )
            .from(BatchReassessmentApplication, "batchApplication")
            .leftJoin("batchApplication.studentAssessment", "studentAssessment")
            .groupBy("batchApplication.batchReassessment.id")
            .setParameter(
              "successStatuses",
              BATCH_REASSESSMENT_SUCCESS_STATUSES,
            ),
        "counts",
        'counts."batchId" = batchReassessment.id',
      )
      .leftJoin("batchReassessment.creator", "creator")
      .orderBy("batchReassessment.createdAt", "DESC")
      .getRawMany<Omit<BatchReassessmentSummary, "status">>();

    return rows.map((row) => ({
      ...row,
      status:
        row.pendingCount === 0
          ? BatchReassessmentStatus.Completed
          : BatchReassessmentStatus.InProgress,
    }));
  }

  /**
   * Checks if a batch manual reassessment exists.
   * @param batchReassessmentId batch manual reassessment ID.
   * @returns true if the batch manual reassessment exists, otherwise false.
   */
  batchReassessmentExists(batchReassessmentId: number): Promise<boolean> {
    return this.batchReassessmentRepo.exists({
      where: { id: batchReassessmentId },
    });
  }

  /**
   * Gets the reassessment outcome of each application in a batch manual reassessment.
   * @param batchReassessmentId batch manual reassessment ID.
   * @param paginationOptions pagination options, with optional application number
   * search criteria and result filter.
   * @returns paginated application outcomes, ordered by application number by default.
   */
  async getBatchReassessmentApplications(
    batchReassessmentId: number,
    paginationOptions: BatchReassessmentApplicationPaginationOptions,
  ): Promise<PaginatedResults<BatchReassessmentApplicationOutcome>> {
    const query = this.batchReassessmentApplicationRepo
      .createQueryBuilder("batchApplication")
      .select([
        "batchApplication.id",
        "batchApplication.applicationNumber",
        "batchApplication.failureReason",
        "studentAssessment.id",
        "studentAssessment.studentAssessmentStatus",
        "application.id",
        // Required to map the current application version through the parent application.
        "parentApplication.id",
        "currentApplication.id",
        "student.id",
      ])
      .leftJoin("batchApplication.studentAssessment", "studentAssessment")
      .leftJoin("studentAssessment.application", "application")
      .leftJoin("application.student", "student")
      .leftJoin("application.parentApplication", "parentApplication")
      // Current application version, the only one that will not have its main status as 'Edited'.
      .leftJoin(
        "parentApplication.versions",
        "currentApplication",
        "currentApplication.applicationStatus != :editedStatus",
        { editedStatus: ApplicationStatus.Edited },
      )
      .where("batchApplication.batchReassessment.id = :batchReassessmentId", {
        batchReassessmentId,
      });
    const searchCriteria = paginationOptions.searchCriteria?.trim();
    if (searchCriteria) {
      query.andWhere("batchApplication.applicationNumber ILIKE :search", {
        search: `%${searchCriteria}%`,
      });
    }
    switch (paginationOptions.result) {
      case BatchReassessmentApplicationResult.Successful:
        query.andWhere(
          "studentAssessment.studentAssessmentStatus IN (:...successStatuses)",
          { successStatuses: BATCH_REASSESSMENT_SUCCESS_STATUSES },
        );
        break;
      case BatchReassessmentApplicationResult.Failed:
        query.andWhere("studentAssessment.id IS NULL");
        break;
      case BatchReassessmentApplicationResult.Pending:
        query.andWhere(
          "studentAssessment.studentAssessmentStatus NOT IN (:...successStatuses)",
          { successStatuses: BATCH_REASSESSMENT_SUCCESS_STATUSES },
        );
        break;
    }
    query
      .orderBy(
        "batchApplication.applicationNumber",
        paginationOptions.sortOrder ?? FieldSortOrder.ASC,
      )
      .offset(paginationOptions.page * paginationOptions.pageLimit)
      .limit(paginationOptions.pageLimit);
    const [batchApplications, count] = await query.getManyAndCount();
    return {
      results: batchApplications.map((batchApplication) => {
        const application = batchApplication.studentAssessment?.application;
        // The versions join is filtered to the current application only.
        const [currentApplication] =
          application?.parentApplication.versions ?? [];
        return {
          applicationNumber: batchApplication.applicationNumber,
          applicationId: application?.id,
          currentApplicationId: currentApplication?.id,
          studentId: application?.student.id,
          result: this.getBatchReassessmentApplicationResult(
            batchApplication.studentAssessment,
          ),
          failureReason: batchApplication.failureReason,
        };
      }),
      count,
    };
  }

  /**
   * Determines the outcome of an application in a batch manual reassessment.
   * @param studentAssessment assessment created by the batch manual
   * reassessment, if one was created.
   * @returns the application reassessment result.
   */
  private getBatchReassessmentApplicationResult(
    studentAssessment?: StudentAssessment,
  ): BatchReassessmentApplicationResult {
    if (!studentAssessment) {
      return BatchReassessmentApplicationResult.Failed;
    }
    return BATCH_REASSESSMENT_SUCCESS_STATUSES.includes(
      studentAssessment.studentAssessmentStatus,
    )
      ? BatchReassessmentApplicationResult.Successful
      : BatchReassessmentApplicationResult.Pending;
  }

  /**
   * Runs a batch reassessment for a list of application numbers.
   * Each application number is processed independently so failures do not stop
   * the remaining batch items from being attempted.
   * @param applicationNumbers application numbers to be reassessed.
   * @param note note describing the reason for the batch reassessment.
   * @param userId user id who triggered the batch reassessment.
   * @returns the created batch reassessment.
   */
  async createBatchReassessment(
    applicationNumbers: string[],
    note: string,
    userId: number,
  ): Promise<BatchReassessment> {
    // Only process distinct application numbers.
    const distinctApplicationNumbers = [...new Set(applicationNumbers)];

    let savedBatchReassessment: BatchReassessment;
    return this.dataSource.transaction(async (entityManager) => {
      // Consumes the next sequence number and blocks concurrent creation of a BatchReassessment
      // while the sequence is locked. All the code in the callback will be executed within the
      // transaction and under the sequence lock.
      await this.sequenceService.consumeNextSequenceWithExistingEntityManager(
        BATCH_REASSESSMENT_NUMBER_SEQUENCE_NAME,
        entityManager,
        async (nextSequenceNumber: number) => {
          const now = new Date();
          const creator = { id: userId } as User;

          // Create a new batch reassessment.
          const batchReassessment = new BatchReassessment();
          batchReassessment.batchNumber = nextSequenceNumber;
          batchReassessment.creator = creator;
          batchReassessment.createdAt = now;
          batchReassessment.updatedAt = now;
          savedBatchReassessment = await entityManager
            .getRepository(BatchReassessment)
            .save(batchReassessment);

          const applicationNumbersToChunk = [...distinctApplicationNumbers];

          while (applicationNumbersToChunk.length > 0) {
            // Chunk the application numbers into smaller batches to process them efficiently.
            const applicationNumberChunk = applicationNumbersToChunk.splice(
              0,
              BATCH_REASSESSMENT_CHUNK_SIZE,
            );
            const applications =
              await this.applicationReassessmentService.getApplicationsAssessmentStatusDetails(
                applicationNumberChunk,
                { entityManager },
              );
            const applicationsByNumber = new Map(
              applications.map((application) => [
                application.applicationNumber,
                application,
              ]),
            );
            const batchReassessmentApplicationsToSave: BatchReassessmentApplication[] =
              [];
            const applicationsToSave: Application[] = [];
            const notesToSave: StudentNote[] = [];

            for (const applicationNumber of applicationNumberChunk) {
              const batchReassessmentApplication =
                new BatchReassessmentApplication();
              // Always persist the applicationNumber for convenience, even though it can be determined
              // from the assessment for successful applications.
              batchReassessmentApplication.applicationNumber =
                applicationNumber;
              batchReassessmentApplication.batchReassessment =
                savedBatchReassessment;
              batchReassessmentApplication.creator = creator;
              batchReassessmentApplication.createdAt = now;
              batchReassessmentApplication.updatedAt = now;
              batchReassessmentApplicationsToSave.push(
                batchReassessmentApplication,
              );

              try {
                // Missing applications will trigger a validation error.
                const application = applicationsByNumber.get(applicationNumber);
                const {
                  application: applicationToBeSaved,
                  note: noteToBeSaved,
                } = this.studentAssessmentService.createBatchManualReassessment(
                  application,
                  note,
                  userId,
                );
                applicationsToSave.push(applicationToBeSaved);
                notesToSave.push(noteToBeSaved);
                // The assessment id is populated once the applications are saved.
                batchReassessmentApplication.studentAssessment =
                  applicationToBeSaved.currentAssessment;
              } catch (error: unknown) {
                if (error instanceof CustomNamedError) {
                  batchReassessmentApplication.failureReason = error.message;
                  continue;
                }
                throw new Error(
                  `Unexpected error while processing application number ${applicationNumber}.`,
                  { cause: error },
                );
              }
            }

            // Single bulk insert for all the notes of the chunk.
            await this.noteSharedService.createStudentNotes(
              notesToSave,
              userId,
              entityManager,
            );
            // Single save for all the applications/assessments of the chunk.
            await entityManager
              .getRepository(Application)
              .save(applicationsToSave);
            // Single bulk insert for all the batch reassessment applications of the chunk.
            await entityManager
              .getRepository(BatchReassessmentApplication)
              .insert(batchReassessmentApplicationsToSave);
          }
        },
      );
      return savedBatchReassessment;
    });
  }
}

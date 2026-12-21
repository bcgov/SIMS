/**
 * Workers must be implemented as idempotent methods and also with the ability to allow a retry operation.
 * The idempotency would ensure the worker can be potentially be called multiple time to process the same job
 * and it will produce the same impact and same result. To know more about it please check the link
 * https://docs.camunda.io/docs/components/best-practices/development/dealing-with-problems-and-exceptions/#writing-idempotent-workers.
 * The retry ability means that, in case of fail, the worker must ensure the data would still be consistent
 * and a new retry operation would be successfully executed.
 * Please see the below link also for some best practices for workers.
 * https://docs.camunda.io/docs/components/best-practices/development/dealing-with-problems-and-exceptions/
 */
import { Controller, Logger } from "@nestjs/common";
import { ZeebeWorker } from "../../zeebe";
import {
  ApplicationDataException,
  DEPENDANT_INCOME_TAX_EXCEPTION_KEY,
  DEPENDANT_INCOME_TAX_EXCEPTION_MINIMUM_AGE,
  ApplicationExceptionHashService,
  ApplicationExceptionSearchService,
  ApplicationExceptionService,
  ApplicationService,
} from "../../services";
import {
  ApplicationChangeRequestApprovalJobInDTO,
  ApplicationChangeRequestApprovalJobOutDTO,
  ApplicationExceptionsJobInDTO,
  ApplicationExceptionsJobOutDTO,
  ApplicationUniqueExceptionsJobInDTO,
  ApplicationUniqueExceptionsJobOutDTO,
  ApplicationUpdateStatusJobHeaderDTO,
  ApplicationUpdateStatusJobInDTO,
} from "..";
import {
  Application,
  ApplicationEditStatus,
  ApplicationExceptionStatus,
} from "@sims/sims-db";
import {
  APPLICATION_EXCEPTION_ALREADY_ASSOCIATED,
  APPLICATION_NOT_FOUND,
  APPLICATION_STATUS_NOT_UPDATED,
} from "../../constants";
import {
  APPLICATION_EDIT_STATUS,
  APPLICATION_ID,
} from "@sims/services/workflow/variables/assessment-gateway";
import { MaxJobsToActivate } from "../../types";
import {
  INVALID_OPERATION_IN_THE_CURRENT_STATE,
  Workers,
} from "@sims/services/constants";
import { createUnexpectedJobFail } from "../../utilities";
import {
  ApplicationExceptionRequestNotification,
  NotificationActionsService,
} from "@sims/services";
import { DataSource } from "typeorm";
import {
  ICustomHeaders,
  IOutputVariables,
  MustReturnJobActionAcknowledgement,
  ZeebeJob,
} from "@camunda8/sdk/dist/zeebe/types";
import {
  CustomNamedError,
  DATE_ONLY_ISO_FORMAT,
  getDateOnlyFromFormat,
  hasReachedAgeOnDate,
  isLessThanGivenWeeks,
} from "@sims/utilities";
import { ConfigService } from "@sims/utilities/config";

@Controller()
export class ApplicationController {
  private readonly applicationSubmissionDeadlineWeeks: number;
  constructor(
    private readonly dataSource: DataSource,
    private readonly applicationService: ApplicationService,
    private readonly applicationExceptionService: ApplicationExceptionService,
    private readonly notificationActionService: NotificationActionsService,
    private readonly applicationExceptionSearchService: ApplicationExceptionSearchService,
    private readonly applicationExceptionHashService: ApplicationExceptionHashService,
    configService: ConfigService,
  ) {
    this.applicationSubmissionDeadlineWeeks =
      configService.applicationSubmissionDeadlineWeeks;
  }

  /**
   * Updates the student application status ensuring that the application
   * was in the expected state and also allowing the method to be called
   * multiple times without causing any harm to enure the impotency.
   * @returns reports only that the job was completed without returning any
   * output variables.
   */
  @ZeebeWorker(Workers.UpdateApplicationStatus, {
    fetchVariable: [APPLICATION_ID],
    maxJobsToActivate: MaxJobsToActivate.High,
  })
  async updateApplicationStatus(
    job: Readonly<
      ZeebeJob<
        ApplicationUpdateStatusJobInDTO,
        ApplicationUpdateStatusJobHeaderDTO,
        IOutputVariables
      >
    >,
  ): Promise<MustReturnJobActionAcknowledgement> {
    const jobLogger = new Logger(job.type);
    try {
      const updateResult = await this.applicationService.updateStatus(
        job.variables.applicationId,
        job.customHeaders.fromStatus,
        job.customHeaders.toStatus,
      );
      if (!updateResult.affected) {
        const message =
          "The application status was not updated either because the application id was not found or the application is not in the expected status.";
        jobLogger.error(message);
        return job.error(APPLICATION_STATUS_NOT_UPDATED, message);
      }
      jobLogger.log("Updated the application status.");
      return job.complete();
    } catch (error: unknown) {
      return createUnexpectedJobFail(error, job, {
        logger: jobLogger,
      });
    }
  }

  /**
   * Searches the student application dynamic data recursively trying to
   * find properties with the value defined as "studentApplicationException"
   * which identifies an application exception to be reviewed by the Ministry
   * and saves a notification to be sent to the ministry as a part of the same transaction.
   * @returns application exceptions status.
   */
  @ZeebeWorker(Workers.VerifyApplicationExceptions, {
    fetchVariable: [APPLICATION_ID],
    maxJobsToActivate: MaxJobsToActivate.Normal,
  })
  async verifyApplicationExceptions(
    job: Readonly<
      ZeebeJob<
        ApplicationExceptionsJobInDTO,
        ICustomHeaders,
        ApplicationExceptionsJobOutDTO
      >
    >,
  ): Promise<MustReturnJobActionAcknowledgement> {
    const jobLogger = new Logger(job.type);
    try {
      const application = await this.applicationService.getApplicationById(
        job.variables.applicationId,
        { loadDynamicData: true },
      );
      if (!application) {
        const message = "Application id not found.";
        jobLogger.error(message);
        return job.error(APPLICATION_NOT_FOUND, message);
      }
      if (application.applicationException) {
        // The exceptions were already processed for this application.
        jobLogger.log("Exceptions were already processed for the application.");
        return job.complete({
          applicationExceptionStatus:
            application.applicationException.exceptionStatus,
        });
      }
      // Check for application exceptions present in the application dynamic data.
      const exceptions = this.applicationExceptionService.searchExceptions(
        application.data,
      );
      if (exceptions.length) {
        return await this.dataSource.transaction(async (entityManager) => {
          const exceptionPromise =
            this.applicationExceptionService.createException(
              job.variables.applicationId,
              exceptions,
              entityManager,
            );
          const student = application.student;
          const ministryNotification: ApplicationExceptionRequestNotification =
            {
              givenNames: student.user.firstName,
              lastName: student.user.lastName,
              email: student.user.email,
              birthDate: student.birthDate,
              applicationNumber: application.applicationNumber,
            };
          const applicationExceptionRequestNotificationPromise =
            this.notificationActionService.saveApplicationExceptionRequestNotification(
              ministryNotification,
              entityManager,
            );
          const [createdException] = await Promise.all([
            exceptionPromise,
            applicationExceptionRequestNotificationPromise,
          ]);
          jobLogger.log("Verified and created exception.");
          jobLogger.log("Created notification for the created exception.");
          return job.complete({
            applicationExceptionStatus: createdException.exceptionStatus,
          });
        });
      }
      jobLogger.log("Verified application exception. No exceptions created.");
      return job.complete({
        applicationExceptionStatus: ApplicationExceptionStatus.Approved,
      });
    } catch (error: unknown) {
      return createUnexpectedJobFail(error, job, {
        logger: jobLogger,
      });
    }
  }

  /**
   * Searches the student application dynamic data recursively trying to
   * find properties with its key suffixed as "ApplicationException",
   * which identifies an application exception to be reviewed by the Ministry,
   * and saves a notification to be sent to the ministry as a part of the same transaction.
   * If the application has all its exceptions considered "the same" as some previously
   * approved, the exception will be created with the "Approved" status, and it will not
   * require any review by the Ministry, allowing the workflow to continue.
   * @returns application exceptions status.
   */
  @ZeebeWorker(Workers.VerifyUniqueApplicationExceptions, {
    fetchVariable: [APPLICATION_ID],
    maxJobsToActivate: MaxJobsToActivate.Normal,
  })
  async verifyUniqueApplicationExceptions(
    job: Readonly<
      ZeebeJob<
        ApplicationUniqueExceptionsJobInDTO,
        ICustomHeaders,
        ApplicationUniqueExceptionsJobOutDTO
      >
    >,
  ): Promise<MustReturnJobActionAcknowledgement> {
    const jobLogger = new Logger(job.type);
    try {
      const application = await this.applicationService.getApplicationById(
        job.variables.applicationId,
        { loadDynamicData: true },
      );
      if (!application) {
        const message = "Application ID not found.";
        jobLogger.error(message);
        return job.error(APPLICATION_NOT_FOUND, message);
      }
      if (application.applicationException) {
        // The exceptions were already processed for this application.
        jobLogger.log("Exceptions were already processed for the application.");
        return job.complete({
          applicationExceptionStatus:
            application.applicationException.exceptionStatus,
        });
      }
      let exceptions: ApplicationDataException[] = [];
      // Check for application exceptions present in the application dynamic data.
      exceptions = this.applicationExceptionSearchService.search(
        application.data,
      );
      // Program info request is expected to be completed
      // before the application exceptions, hence the offering should be present and validated.
      if (!application.currentAssessment.offering) {
        const message = `Application ${application.id} is not associated with an offering.`;
        jobLogger.error(message);
        return job.error(INVALID_OPERATION_IN_THE_CURRENT_STATE, message);
      }
      // Remove the non-applicable exceptions.
      const applicableExceptions = this.removeNonApplicableExceptions(
        application,
        exceptions,
      );
      const removedExceptionsCount =
        exceptions.length - applicableExceptions.length;
      if (removedExceptionsCount) {
        jobLogger.log(
          `Removed ${removedExceptionsCount} non-applicable application exception(s) for application ID ${application.id}.`,
        );
      }
      exceptions = applicableExceptions;
      // Add funding after end date exception.
      this.addStudyEndDateIsPastApplicationException(application, exceptions);

      jobLogger.log(`Found ${exceptions.length} application exception(s).`);
      if (!exceptions.length) {
        // No exceptions found, return the approved status.
        return job.complete({
          applicationExceptionStatus: ApplicationExceptionStatus.Approved,
        });
      }
      // Create the application exceptions with the hashed data.
      // Create a hash for the exceptions to ensure uniqueness.
      const hashedExceptions =
        await this.applicationExceptionHashService.createHashedApplicationExceptions(
          exceptions,
          application.student.id,
        );
      return await this.dataSource.transaction(async (entityManager) => {
        const createdException =
          await this.applicationExceptionService.saveExceptionFromHashedData(
            job.variables.applicationId,
            application.student.id,
            application.applicationNumber,
            hashedExceptions,
            entityManager,
          );
        jobLogger.log(
          `Created application exception ID ${createdException.id} with ${createdException.exceptionStatus} status.`,
        );
        if (
          createdException.exceptionStatus ===
          ApplicationExceptionStatus.Pending
        ) {
          const student = application.student;
          const ministryNotification: ApplicationExceptionRequestNotification =
            {
              givenNames: student.user.firstName,
              lastName: student.user.lastName,
              email: student.user.email,
              birthDate: student.birthDate,
              applicationNumber: application.applicationNumber,
            };
          // Save the notification for the Ministry.
          await this.notificationActionService.saveApplicationExceptionRequestNotification(
            ministryNotification,
            entityManager,
          );
          jobLogger.log("Created notification for the created exception.");
        }
        return job.complete({
          applicationExceptionStatus: createdException.exceptionStatus,
        });
      });
    } catch (error: unknown) {
      if (
        error instanceof CustomNamedError &&
        error.name === APPLICATION_EXCEPTION_ALREADY_ASSOCIATED
      ) {
        // If the exception is already associated with the application, return the status.
        // This scenario can happen if the worker is invoked multiple times
        // for the same application, and, if the creation of the exception is in progress but
        // not yet completed, another worker invocation will try to create the same exception,
        // failing the initial check for the exception existence.
        // This is required to ensure the idempotency of the worker.
        jobLogger.log(error.message);
        // Refresh the application to get the most updated exception status.
        const application = await this.applicationService.getApplicationById(
          job.variables.applicationId,
          { loadDynamicData: false },
        );
        return job.complete({
          applicationExceptionStatus:
            application.applicationException.exceptionStatus,
        });
      }
      return createUnexpectedJobFail(error, job, {
        logger: jobLogger,
      });
    }
  }

  /**
   * Processes the application change request approval.
   * Set the application edit status to 'Change pending approval' to allow waiting
   * till the Ministry approves or declines the changes.
   * @returns most updated edit status.
   */
  @ZeebeWorker(Workers.ApplicationChangeRequestApproval, {
    fetchVariable: [APPLICATION_ID],
    maxJobsToActivate: MaxJobsToActivate.Normal,
  })
  async applicationChangeRequestApproval(
    job: Readonly<
      ZeebeJob<
        ApplicationChangeRequestApprovalJobInDTO,
        ICustomHeaders,
        ApplicationChangeRequestApprovalJobOutDTO
      >
    >,
  ): Promise<MustReturnJobActionAcknowledgement> {
    const jobLogger = new Logger(job.type);
    try {
      let application = await this.applicationService.getApplicationById(
        job.variables.applicationId,
        { loadDynamicData: false },
      );
      if (!application) {
        const message = "Application id not found.";
        jobLogger.error(message);
        return job.error(APPLICATION_NOT_FOUND, message);
      }
      if (
        application.applicationEditStatus ===
        ApplicationEditStatus.ChangeInProgress
      ) {
        jobLogger.log(
          `Setting the application's edit status to ${ApplicationEditStatus.ChangePendingApproval}`,
        );
        const updateResult =
          await this.applicationService.updateApplicationEditStatus(
            application.id,
            ApplicationEditStatus.ChangeInProgress,
            ApplicationEditStatus.ChangePendingApproval,
          );
        if (updateResult.affected) {
          jobLogger.log(
            `Application edit status updated to ${ApplicationEditStatus.ChangePendingApproval}.`,
          );
          return job.complete({
            [APPLICATION_EDIT_STATUS]:
              ApplicationEditStatus.ChangePendingApproval,
          });
        }
        // Refresh the status to ensure the most updated status is returned.
        // If no records were updated it means the status was already updated,
        // but something changed between the first query and the update.
        application = await this.applicationService.getApplicationById(
          job.variables.applicationId,
          { loadDynamicData: false },
        );
      }
      jobLogger.log(
        "Applications edit status not updated, returning the current status only.",
      );
      // Returns the most updated status for the application.
      return job.complete({
        [APPLICATION_EDIT_STATUS]: application.applicationEditStatus,
      });
    } catch (error: unknown) {
      return createUnexpectedJobFail(error, job, {
        logger: jobLogger,
      });
    }
  }

  /**
   * Removes the non-applicable exceptions found in the application dynamic data.
   * The exceptions currently verified are:
   * - Dependant income tax exceptions that require the age validation against the offering,
   * when the dependant has not reached the minimum age on the offering study start date.
   * Any other exception is not changed.
   * The exceptions are kept when the information required to verify them is not available
   * or it is not valid because it is not possible to determine that they are non-applicable.
   * @param application application with the current assessment offering loaded.
   * @param exceptions exceptions found in the application dynamic data.
   * @returns exceptions that are still applicable.
   */
  private removeNonApplicableExceptions(
    application: Application,
    exceptions: ApplicationDataException[],
  ): ApplicationDataException[] {
    const studyStartDate =
      application.currentAssessment.offering.studyStartDate;
    if (!studyStartDate) {
      // Without the study start date the age cannot be validated.
      return exceptions;
    }
    return exceptions.filter((exception) => {
      if (
        exception.key !== DEPENDANT_INCOME_TAX_EXCEPTION_KEY ||
        !exception.validateAgeAgainstOffering
      ) {
        return true;
      }
      const dateOfBirth = (exception.parentData as { dateOfBirth?: unknown })
        ?.dateOfBirth;
      if (
        typeof dateOfBirth !== "string" ||
        !getDateOnlyFromFormat(dateOfBirth, DATE_ONLY_ISO_FORMAT, true)
      ) {
        return true;
      }
      return hasReachedAgeOnDate(
        dateOfBirth,
        DEPENDANT_INCOME_TAX_EXCEPTION_MINIMUM_AGE,
        studyStartDate,
      );
    });
  }

  /**
   * Adds study end date is past application exception if the funding was applied after the deadline.
   * @param application application.
   * @param exceptions exceptions.
   */
  private addStudyEndDateIsPastApplicationException(
    application: Application,
    exceptions: ApplicationDataException[],
  ): void {
    const studyEndDate = application.currentAssessment.offering.studyEndDate;
    const isFundingAppliedAfterDeadline = isLessThanGivenWeeks(
      studyEndDate,
      this.applicationSubmissionDeadlineWeeks,
      { referenceDate: application.submittedDate },
    );
    if (!isFundingAppliedAfterDeadline) {
      // If the funding was applied before the deadline, do not add the exception.
      return;
    }
    // Add the study end date is past exception otherwise.
    const exceptionKey = "studyEndDateIsPastApplicationException";
    const exceptionDescription = "Study end date is past";
    const studyEndDateIsPastApplicationException: ApplicationDataException = {
      key: exceptionKey,
      hashableContent: {
        submissionDate: new Date(),
        exceptionDescription,
      },
      description: exceptionDescription,
      files: [],
    };
    exceptions.push(studyEndDateIsPastApplicationException);
  }
}

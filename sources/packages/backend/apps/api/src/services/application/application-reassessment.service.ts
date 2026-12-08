import { Injectable } from "@nestjs/common";
import {
  Application,
  ApplicationStatus,
  AssessmentTriggerType,
  StudentAssessmentStatus,
} from "@sims/sims-db";
import {
  APPLICATION_NOT_FOUND,
  INVALID_OPERATION_IN_THE_CURRENT_STATUS,
} from "@sims/services/constants";
import { CustomNamedError } from "@sims/utilities";
import { DataSource, EntityManager, FindOptionsWhere, In, Not } from "typeorm";

/**
 * Loads application assessment details and validates eligibility for reassessment.
 */
@Injectable()
export class ApplicationReassessmentService {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Gets application and assessment status details for a single application.
   * @param applicationId Application ID.
   * @param options Options for using the caller's transaction.
   * @returns Application with assessment details populated.
   */
  async getApplicationAssessmentStatusDetails(
    applicationId: number,
    options?: { entityManager?: EntityManager },
  ): Promise<Application> {
    const [application] = await this.findApplicationsAssessmentStatusDetails(
      { id: applicationId },
      options,
    );
    return application;
  }

  /**
   * Gets current application and assessment status details for the provided application numbers.
   * @param applicationNumbers Application numbers to retrieve the current applications for.
   * @param options Options for using the caller's transaction.
   * @returns Current applications matching the provided application numbers.
   */
  getApplicationsAssessmentStatusDetails(
    applicationNumbers: string[],
    options?: { entityManager?: EntityManager },
  ): Promise<Application[]> {
    return this.findApplicationsAssessmentStatusDetails(
      {
        applicationNumber: In(applicationNumbers),
        applicationStatus: Not(ApplicationStatus.Edited),
      },
      options,
    );
  }

  /**
   * Loads the application, current assessment, and original assessment details needed for reassessment.
   * @param where Filters that determine which applications are loaded.
   * @param options Options for using the caller's transaction.
   * @returns Applications matching the caller's filters.
   */
  findApplicationsAssessmentStatusDetails(
    where: FindOptionsWhere<Application>,
    options?: { entityManager?: EntityManager },
  ): Promise<Application[]> {
    const applicationRepo = (
      options?.entityManager ?? this.dataSource.manager
    ).getRepository(Application);
    return applicationRepo.find({
      select: {
        id: true,
        isArchived: true,
        applicationStatus: true,
        applicationNumber: true,
        currentAssessment: {
          id: true,
          assessmentDate: true,
          offering: { id: true },
          studentAppeal: { id: true },
          formSubmission: { id: true },
        },
        studentAssessments: {
          triggerType: true,
          studentAssessmentStatus: true,
        },
        student: { id: true },
      },
      relations: {
        currentAssessment: {
          offering: true,
          studentAppeal: true,
          formSubmission: true,
        },
        studentAssessments: true,
        student: true,
      },
      where: {
        ...where,
        studentAssessments: {
          triggerType: AssessmentTriggerType.OriginalAssessment,
        },
      },
    });
  }

  /**
   * Validates application eligibility for a Ministry-initiated reassessment.
   * @param application Application with its current assessment and original assessment status loaded.
   */
  validateReassessment(application?: Application): void {
    if (!application) {
      throw new CustomNamedError(
        "Application not found.",
        APPLICATION_NOT_FOUND,
      );
    }
    if (
      application.isArchived === undefined ||
      !application.applicationStatus ||
      !application.studentAssessments ||
      !application.currentAssessment
    ) {
      throw new Error(
        "Application data required for validation was not loaded.",
      );
    }
    if (application.isArchived) {
      throw new CustomNamedError(
        "Application cannot have manual reassessment after being archived.",
        INVALID_OPERATION_IN_THE_CURRENT_STATUS,
      );
    }
    if (
      [
        ApplicationStatus.Cancelled,
        ApplicationStatus.Edited,
        ApplicationStatus.Draft,
      ].includes(application.applicationStatus)
    ) {
      throw new CustomNamedError(
        `Application cannot have manual reassessment in any of the statuses: ${ApplicationStatus.Cancelled}, ${ApplicationStatus.Edited} or ${ApplicationStatus.Draft}.`,
        INVALID_OPERATION_IN_THE_CURRENT_STATUS,
      );
    }
    const [originalAssessment] = application.studentAssessments;
    if (
      originalAssessment?.studentAssessmentStatus !==
      StudentAssessmentStatus.Completed
    ) {
      throw new CustomNamedError(
        `Application original assessment expected to be '${StudentAssessmentStatus.Completed}' to allow manual reassessment.`,
        INVALID_OPERATION_IN_THE_CURRENT_STATUS,
      );
    }
    if (!application.currentAssessment.assessmentDate) {
      throw new CustomNamedError(
        "The assessment must have been completed to allow its reassessment.",
        INVALID_OPERATION_IN_THE_CURRENT_STATUS,
      );
    }
  }
}

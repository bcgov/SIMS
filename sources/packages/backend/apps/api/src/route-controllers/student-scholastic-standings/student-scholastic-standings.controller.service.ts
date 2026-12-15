import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";
import {
  APPLICATION_NOT_FOUND,
  ApplicationService,
  ApplicationWithdrawalTextValidationResult,
  FormService,
  StudentRestrictionService,
  StudentScholasticStandingsService,
  StudentService,
} from "../../services";
import {
  ApplicationBulkWithdrawalValidationResultAPIOutDTO,
  ScholasticStandingData,
  ScholasticStandingSubmittedDetailsAPIOutDTO,
  ScholasticStandingSummaryDetailsAPIOutDTO,
} from "./models/student-scholastic-standings.dto";
import {
  ActiveApplicationDataAPIOutDTO,
  transformToActiveApplicationDataAPIOutDTO,
} from "../institution-locations/models/application.dto";
import { ApplicationWithdrawalValidationResult } from "../../services/application-bulk-withdrawal/application-bulk-withdrawal-validation.models";
import { ApiProcessError } from "../../types";
import {
  APPLICATION_CHANGE_NOT_ELIGIBLE,
  APPLICATION_WITHDRAWAL_TEXT_CONTENT_FORMAT_ERROR,
  APPLICATION_WITHDRAWAL_VALIDATION_ERROR,
  INVALID_UNSUCCESSFUL_COMPLETION_WEEKS,
} from "../../constants";
import { RestrictionCode } from "@sims/services";
import { FormNames } from "../../services/form/constants";
import { ScholasticStanding } from "../../services/student-scholastic-standings/student-scholastic-standings.models";
import { StudentScholasticStandingChangeType } from "@sims/sims-db";
import { PrimaryIdentifierAPIOutDTO } from "../models/primary.identifier.dto";

/**
 * Scholastic standing controller service.
 */
@Injectable()
export class ScholasticStandingControllerService {
  constructor(
    private readonly studentService: StudentService,
    private readonly studentRestrictionService: StudentRestrictionService,
    private readonly studentScholasticStandingsService: StudentScholasticStandingsService,
    private readonly applicationService: ApplicationService,
    private readonly formService: FormService,
  ) {}

  /**
   * Get the active application details required to report a scholastic standing change.
   * @param applicationId application id.
   * @param options query options.
   * - `locationId` when provided, restricts the application to the given location.
   * @returns active application details.
   */
  async getActiveApplication(
    applicationId: number,
    options?: { locationId?: number },
  ): Promise<ActiveApplicationDataAPIOutDTO> {
    const application = await this.applicationService.getActiveApplication(
      applicationId,
      { locationId: options?.locationId },
    );
    if (!application) {
      throw new NotFoundException(
        `Application id ${applicationId} was not found.`,
      );
    }
    const offering = application.currentAssessment.offering;
    return transformToActiveApplicationDataAPIOutDTO(application, offering);
  }

  /**
   * Validate and save a scholastic standing change, creating a new assessment when applicable.
   * The same validations are applied regardless of the client reporting the change
   * (institution or Ministry), ensuring the application is active and not archived and
   * the submitted data is valid as per the form.io dry run.
   * @param applicationId application id.
   * @param scholasticStandingData scholastic standing data to be validated and saved.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param options save options.
   * - `locationId` when provided, restricts the application to the given location.
   * - `note` when provided, creates a student note with the reason for the change.
   * @returns created scholastic standing id.
   */
  async saveScholasticStanding(
    applicationId: number,
    scholasticStandingData: ScholasticStandingData,
    auditUserId: number,
    options?: { locationId?: number; note?: string },
  ): Promise<PrimaryIdentifierAPIOutDTO> {
    const application = await this.applicationService.getActiveApplication(
      applicationId,
      { locationId: options?.locationId },
    );
    if (!application) {
      throw new UnprocessableEntityException(
        new ApiProcessError(
          "Application Not found or invalid current assessment or offering or application status.",
          APPLICATION_NOT_FOUND,
        ),
      );
    }

    if (application.isArchived) {
      throw new UnprocessableEntityException(
        new ApiProcessError(
          "This application is no longer eligible to request changes.",
          APPLICATION_CHANGE_NOT_ELIGIBLE,
        ),
      );
    }

    scholasticStandingData.studyStartDate =
      application.currentAssessment.offering.studyStartDate;
    scholasticStandingData.studyEndDate =
      application.currentAssessment.offering.studyEndDate;
    const submissionResult =
      await this.formService.dryRunSubmission<ScholasticStanding>(
        FormNames.ReportScholasticStandingChange,
        scholasticStandingData,
      );

    if (!submissionResult.valid) {
      throw new BadRequestException("Invalid submission.");
    }

    const totalOfferingWeeks = Math.ceil(
      application.currentAssessment.offering.studyBreaks.totalDays / 7,
    );
    // Unsuccessful completion weeks is part of scholastic standing type "Student did not complete program" only.
    // Validate that the number of unsuccessful weeks is not greater than the total offering weeks.
    if (
      submissionResult.data.data.scholasticStandingChangeType ===
        StudentScholasticStandingChangeType.StudentDidNotCompleteProgram &&
      submissionResult.data.data.numberOfUnsuccessfulWeeks > totalOfferingWeeks
    ) {
      throw new UnprocessableEntityException(
        new ApiProcessError(
          "Number of unsuccessful weeks cannot exceed the number of offering weeks.",
          INVALID_UNSUCCESSFUL_COMPLETION_WEEKS,
        ),
      );
    }

    const newStudentScholasticStanding =
      await this.studentScholasticStandingsService.saveScholasticStandingCreateReassessment(
        auditUserId,
        application,
        submissionResult.data.data,
        { note: options?.note },
      );
    return { id: newStudentScholasticStanding.id };
  }

  /**
   * Get Scholastic Standing submitted details.
   * @param scholasticStandingId scholastic standing id.
   * @param options options for the scholastic standing details.
   * - `studentId` student id to retrieve the scholastic standing details.
   * - `locationIds` location ids to retrieve the scholastic standing details.
   * @returns Scholastic Standing.
   */
  async getScholasticStanding(
    scholasticStandingId: number,
    options?: {
      studentId?: number;
      locationIds?: number[];
    },
  ): Promise<ScholasticStandingSubmittedDetailsAPIOutDTO> {
    const scholasticStanding =
      await this.studentScholasticStandingsService.getScholasticStanding(
        scholasticStandingId,
        options,
      );

    if (!scholasticStanding) {
      throw new NotFoundException("Scholastic Standing not found.");
    }

    const application = scholasticStanding.application;
    const offering = scholasticStanding.referenceOffering;
    const scholasticStandingData: ScholasticStandingData =
      scholasticStanding.submittedData;
    return {
      ...scholasticStandingData,
      ...transformToActiveApplicationDataAPIOutDTO(application, offering),
      currentAssessmentTriggerType: application.currentAssessment.triggerType,
      reversalDate: scholasticStanding.reversalDate,
      nonPunitiveFormSubmissionItemId:
        scholasticStanding.nonPunitiveFormSubmissionItem?.id,
    };
  }

  /**
   * Get Scholastic Standing summary details.
   * @param studentId student id to retrieve the scholastic standing summary.
   * @returns Scholastic Standing summary details.
   */
  async getScholasticStandingSummary(
    studentId: number,
  ): Promise<ScholasticStandingSummaryDetailsAPIOutDTO> {
    const studentExists = await this.studentService.studentExists(studentId);
    if (!studentExists) {
      throw new NotFoundException("Student does not exist.");
    }
    const [
      {
        fullTimeUnsuccessfulCompletionWeeks,
        partTimeUnsuccessfulCompletionWeeks,
      },
      fullTimeWithdrawalsCount,
    ] = await Promise.all([
      this.studentScholasticStandingsService.getScholasticStandingSummary(
        studentId,
      ),
      this.studentRestrictionService.countRestrictionByCode(
        studentId,
        RestrictionCode.WTHD,
      ),
    ]);

    return {
      fullTimeLifetimeUnsuccessfulCompletionWeeks:
        fullTimeUnsuccessfulCompletionWeeks,
      partTimeLifetimeUnsuccessfulCompletionWeeks:
        partTimeUnsuccessfulCompletionWeeks,
      fullTimeWithdrawalsCount,
    };
  }

  /**
   * Verify if all text file validations were performed with success and throw
   * a BadRequestException in case of some failure.
   * @param textValidations validations to be verified.
   */
  assertTextValidationsAreValid(
    textValidations: ApplicationWithdrawalTextValidationResult[],
  ): void {
    const textValidationsErrors = textValidations.filter(
      (textValidation) => textValidation.errors.length,
    );
    if (textValidationsErrors.length) {
      // At least one error was detected and the text must be fixed.
      const validationResults: ApplicationBulkWithdrawalValidationResultAPIOutDTO[] =
        textValidationsErrors.map((validation) => ({
          recordIndex: validation.index,
          applicationNumber: validation.textModel.applicationNumber,
          withdrawalDate: validation.textModel.withdrawalDate,
          errors: validation.errors,
          infos: [],
          warnings: [],
        }));
      throw new BadRequestException(
        new ApiProcessError(
          "One or more text data fields received are not in the correct format.",
          APPLICATION_WITHDRAWAL_TEXT_CONTENT_FORMAT_ERROR,
          validationResults,
        ),
      );
    }
  }

  /**
   * Verify if all application withdrawal validations were performed with success and throw
   * a BadRequestException in case of some failure.
   * @param validationsResult validation results to be verified.
   */
  assertValidationsAreValid(
    validationsResult: ApplicationWithdrawalValidationResult[],
  ): void {
    const validations = validationsResult.filter(
      (validationResult) =>
        validationResult.errors.length || validationResult.warnings.length,
    );
    if (validations.length) {
      // At least one error or warning was detected.
      const errorValidationResults: ApplicationBulkWithdrawalValidationResultAPIOutDTO[] =
        validations.map((validation) => ({
          recordIndex: validation.index,
          applicationNumber: validation.validationModel.applicationNumber,
          withdrawalDate: validation.validationModel.withdrawalDate,
          errors: validation.errors,
          warnings: validation.warnings,
          infos: [],
        }));
      throw new BadRequestException(
        new ApiProcessError(
          "One or more fields have validation errors.",
          APPLICATION_WITHDRAWAL_VALIDATION_ERROR,
          errorValidationResults,
        ),
      );
    }
  }
}

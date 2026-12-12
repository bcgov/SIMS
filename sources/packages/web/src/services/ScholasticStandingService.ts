import { DATE_ONLY_ISO_FORMAT, useFormatters } from "@/composables";
import ApiClient from "@/services/http/ApiClient";
import {
  ActiveApplicationDataAPIOutDTO,
  AESTScholasticStandingAPIInDTO,
  ApplicationBulkWithdrawalValidationResultAPIOutDTO,
  ReverseScholasticStandingAPIInDTO,
  ScholasticStandingDataAPIInDTO,
  ScholasticStandingDetailsAPIOutDTO,
  ScholasticStandingSubmittedDetailsAPIOutDTO,
  ScholasticStandingSummaryDetailsAPIOutDTO,
} from "@/services/http/dto";
import { ApplicationBulkWithdrawal } from "@/types/contracts/institution/ScholasticStanding";
import {
  APPLICATION_WITHDRAWAL_VALIDATION_ERROR,
  APPLICATION_WITHDRAWAL_INVALID_TEXT_FILE_ERROR,
  APPLICATION_WITHDRAWAL_TEXT_CONTENT_FORMAT_ERROR,
} from "@/constants";
import { ApiProcessError } from "@/types";
import { AxiosProgressEvent } from "axios";

/**
 * Client service layer for Scholastic standing.
 */
export class ScholasticStandingService {
  // Shared Instance
  private static instance: ScholasticStandingService;

  public static get shared(): ScholasticStandingService {
    return this.instance || (this.instance = new this());
  }

  /**
   * Get Scholastic Standing submitted details.
   * @param scholasticStandingId scholastic standing id.
   * @returns Scholastic Standing.
   */
  async getScholasticStanding(
    scholasticStandingId: number,
  ): Promise<ScholasticStandingSubmittedDetailsAPIOutDTO> {
    const { dateOnlyLongString } = useFormatters();
    const applicationDetails =
      await ApiClient.ScholasticStandingApi.getScholasticStanding(
        scholasticStandingId,
      );

    return {
      ...applicationDetails,
      applicationOfferingStartDate: dateOnlyLongString(
        applicationDetails.applicationOfferingStartDate,
      ),
      applicationOfferingEndDate: dateOnlyLongString(
        applicationDetails.applicationOfferingEndDate,
      ),
      studyStartDate: applicationDetails.applicationOfferingStartDate,
      studyEndDate: applicationDetails.applicationOfferingEndDate,
      applicationOfferingStudyBreak:
        applicationDetails.applicationOfferingStudyBreak?.map((studyBreak) => ({
          breakStartDate: dateOnlyLongString(studyBreak.breakStartDate),
          breakEndDate: dateOnlyLongString(studyBreak.breakEndDate),
        })),
    };
  }

  /**
   * Get Scholastic Standing Summary details.
   * @param options options for the scholastic standing summary.
   * - `studentId` student id to retrieve the scholastic standing summary.
   * @returns Scholastic Standing Summary.
   */
  async getScholasticStandingSummary(options?: {
    studentId?: number;
  }): Promise<ScholasticStandingSummaryDetailsAPIOutDTO> {
    return ApiClient.ScholasticStandingApi.getScholasticStandingSummary({
      studentId: options?.studentId,
    });
  }

  /**
   * Get scholastic standing details for a student.
   * @param studentId student id to retrieve scholastic standing details.
   * @returns scholastic standing details.
   */
  async getScholasticStandings(
    studentId: number,
  ): Promise<ScholasticStandingDetailsAPIOutDTO[]> {
    return ApiClient.ScholasticStandingApi.getScholasticStandings(studentId);
  }

  /**
   * Save scholastic standing and create new assessment.
   * @param applicationId application id.
   * @param locationId location id.
   * @param payload scholasticStanding payload.
   */
  async saveScholasticStanding(
    applicationId: number,
    locationId: number,
    payload: ScholasticStandingDataAPIInDTO,
  ): Promise<void> {
    await ApiClient.ScholasticStandingApi.saveScholasticStanding(
      applicationId,
      locationId,
      payload,
    );
  }

  /**
   * Get the active application details required for the Ministry
   * to report a change (scholastic standing).
   * @param applicationId application id.
   * @returns active application data with formatted dates to be displayed in the UI.
   */
  async getApplicationForReportAChange(
    applicationId: number,
  ): Promise<ActiveApplicationDataAPIOutDTO> {
    const { dateOnlyLongString } = useFormatters();
    const applicationDetails =
      await ApiClient.ScholasticStandingApi.getApplicationForReportAChange(
        applicationId,
      );
    return {
      ...applicationDetails,
      applicationOfferingStartDate: dateOnlyLongString(
        applicationDetails.applicationOfferingStartDate,
      ),
      applicationOfferingEndDate: dateOnlyLongString(
        applicationDetails.applicationOfferingEndDate,
      ),
      studyStartDate: applicationDetails.applicationOfferingStartDate,
      studyEndDate: applicationDetails.applicationOfferingEndDate,
      applicationOfferingStudyBreak:
        applicationDetails.applicationOfferingStudyBreak?.map((studyBreak) => ({
          breakStartDate: dateOnlyLongString(studyBreak.breakStartDate),
          breakEndDate: dateOnlyLongString(studyBreak.breakEndDate),
        })),
    };
  }

  /**
   * Save a scholastic standing reported by the Ministry, creating a new
   * assessment and a student note with the reason for the change.
   * @param applicationId application id.
   * @param payload scholastic standing data and the note for the change.
   */
  async reportScholasticStandingChange(
    applicationId: number,
    payload: AESTScholasticStandingAPIInDTO,
  ): Promise<void> {
    await ApiClient.ScholasticStandingApi.reportScholasticStandingChange(
      applicationId,
      payload,
    );
  }

  /**
   * Process the given text file with application withdrawal.
   * @param file file content with all information needed to withdraw application.
   * @param validationOnly if true, will execute all validations and return the
   * errors and warnings. These validations are the same executed during the
   * final creation process. If false, the file will be processed and the records
   * will be inserted.
   * @onUploadProgress event to report the upload progress.
   * @returns a list with all validations errors and warning. Case no errors and
   * warning were found, an empty array will be returned.
   */
  async applicationBulkWithdrawal(
    file: Blob,
    validationOnly: boolean,
    onUploadProgress: (progressEvent: AxiosProgressEvent) => void,
  ): Promise<ApplicationBulkWithdrawal[]> {
    try {
      await ApiClient.ScholasticStandingApi.applicationBulkWithdrawal(
        file,
        validationOnly,
        onUploadProgress,
      );
      return new Array<ApplicationBulkWithdrawal>();
    } catch (error: unknown) {
      // Errors that will contain records validation information that
      // must be displayed to the user.
      const bulkInsertValidationErrorTypes = [
        APPLICATION_WITHDRAWAL_TEXT_CONTENT_FORMAT_ERROR,
        APPLICATION_WITHDRAWAL_INVALID_TEXT_FILE_ERROR,
        APPLICATION_WITHDRAWAL_VALIDATION_ERROR,
      ];
      if (
        error instanceof ApiProcessError &&
        bulkInsertValidationErrorTypes.includes(error.errorType)
      ) {
        const apiValidationResult = error as ApiProcessError<
          ApplicationBulkWithdrawalValidationResultAPIOutDTO[]
        >;
        if (apiValidationResult.objectInfo) {
          return apiValidationResult.objectInfo.map(
            this.mapToApplicationBulkWithdrawal,
          );
        }
      }
      throw error;
    }
  }

  /**
   * Reverse a scholastic standing and create a note for the reversal.
   * Based on the scholastic standing type, there will be additional steps as part of the reversal process.
   * For all the scholastic standing types which creates re-assessment, a new re-assessment will be created
   * during the reversal process to reverse the study period changes.
   * For all the scholastic standing types which archives the application, the archiving will be reversed.
   * @param scholasticStandingId scholastic standing id to reverse.
   * @param payload payload for the scholastic standing reversal.
   */
  async reverseScholasticStanding(
    scholasticStandingId: number,
    payload: ReverseScholasticStandingAPIInDTO,
  ): Promise<void> {
    await ApiClient.ScholasticStandingApi.reverseScholasticStanding(
      scholasticStandingId,
      payload,
    );
  }

  /**
   * Maps the API application bulk withdrawal result adding formatted values to be displayed in the UI.
   * @param apiValidationResult validation result to be mapped and formatted.
   * @returns application bulk withdrawal validation with additional properties formatted
   * to be displayed to the UI.
   */
  private mapToApplicationBulkWithdrawal(
    apiValidationResult: ApplicationBulkWithdrawalValidationResultAPIOutDTO,
  ): ApplicationBulkWithdrawal {
    const { dateOnlyLongString } = useFormatters();
    return {
      ...apiValidationResult,
      recordLineNumber: apiValidationResult.recordIndex + 2, // Header + zero base index.
      withdrawalDateFormatted: dateOnlyLongString(
        apiValidationResult.withdrawalDate,
        DATE_ONLY_ISO_FORMAT,
        true,
      ),
    };
  }
}

import { IntersectionType } from "@nestjs/swagger";
import {
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsPositive,
  MaxLength,
} from "class-validator";
import {
  ApplicationExceptionStatus,
  ApplicationStatus,
  ApplicationCancellationReason,
  ProgramInfoStatus,
  AssessmentStatus,
  COEStatus,
  ApplicationData,
  OfferingIntensity,
  DisbursementScheduleStatus,
  StudentAppealStatus,
  AssessmentTriggerType,
  StudentScholasticStandingChangeType,
  ApplicationOfferingChangeRequestStatus,
  StudentAssessmentStatus,
  ApplicationEditStatus,
  ApplicationEditStatusInProgress,
  SupportingUserType,
  NOTE_DESCRIPTION_MAX_LENGTH,
} from "@sims/sims-db";
import { JsonMaxSize } from "../../../utilities/class-validation";
import { JSON_20KB } from "../../../constants";
import { ECertFailedValidation } from "@sims/integrations/services/disbursement-schedule/disbursement-schedule.models";
import { ChangeTypes } from "@sims/utilities";

export class CreateApplicationAPIInDTO {
  /**
   * Application dynamic data.
   */
  @IsObject()
  @JsonMaxSize(JSON_20KB)
  data: any;
  /**
   * Array of unique file names to be associated
   * with this application.
   */
  @IsOptional()
  associatedFiles: string[];
  /**
   * Selected form of the application.
   * This will be used for ProgramYear active validation
   */
  @IsPositive()
  programYearId: number;
  /**
   * Selected offering intensity of the application.
   */
  @IsEnum(OfferingIntensity)
  offeringIntensity: OfferingIntensity;
}

export class SaveApplicationAPIInDTO {
  /**
   * Application dynamic data.
   */
  @IsObject()
  @JsonMaxSize(JSON_20KB)
  data: ApplicationData;
  /**
   * Array of unique file names to be associated
   * with this application.
   */
  @IsOptional()
  associatedFiles: string[];
  /**
   * Selected form of the application.
   * This will be used for ProgramYear active validation
   */
  @IsPositive()
  programYearId: number;
}

/**
 * Details required for a ministry user to cancel a student application.
 */
export class CancelStudentApplicationAPIInDTO {
  @IsNotEmpty()
  @MaxLength(NOTE_DESCRIPTION_MAX_LENGTH)
  noteDescription: string;
}

export interface ApplicationFormData extends ApplicationData {
  /**
   * Offering name selected by the student.
   * This is for html component of readonly form.
   */
  selectedOfferingName?: string;

  /**
   * Program name selected by the student.
   * This is for html component of readonly form.
   */
  selectedProgramName?: string;

  /**
   * Location name selected by the student.
   * This is for html component of readonly form.
   */
  selectedLocationName?: string;

  /**
   * Program details of the selected program
   * this is HTML Component in formio, this
   * should'not be saved in db
   */
  selectedProgramDesc?: {
    credentialType?: string;
    credentialTypeToDisplay?: string;
    deliveryMethod?: string;
    description?: string;
    id?: number;
    name?: string;
  };

  /**
   * PIR outcome summary data injected for the read-only PIR summary section
   * in the application form. Only populated when pirStatus is completed.
   */
  pirSummary?: {
    /**
     * Program name from the completed PIR in the application's original assessment.
     */
    programName?: string;
    /**
     * Formatted offering name (including year of study and dates) from the
     * completed PIR in the application's original assessment.
     */
    offeringName?: string;
  };
}

class SupportingUserParentAPIOutDTO {
  id: number;
  fullName: string;
}

/**
 * Application details for an appeal.
 */
export class AppealApplicationDetailsAPIOutDTO {
  id: number;
  applicationNumber: string;
  programYear: string;
  supportingUserParents: SupportingUserParentAPIOutDTO[];
}

/**
 * Base DTO for application
 */
export class ApplicationBaseAPIOutDTO {
  id: number;
  applicationNumber: string;
  isArchived: boolean;
  assessmentId?: number;
  data: ApplicationFormData;
  applicationStatus: ApplicationStatus;
  applicationEditStatus: ApplicationEditStatus;
  applicationOfferingIntensity: OfferingIntensity;
  applicationFormName: string;
  applicationProgramYearID: number;
  /**
   * Indicates if the application is able to use the
   * change request feature. Other conditions may apply.
   */
  isChangeRequestAllowedForPY: boolean;
}

export class ApplicationDataAPIOutDTO extends ApplicationBaseAPIOutDTO {
  applicationStatusUpdatedOn: Date;
  /**
   * Offering intensity for the application. It represents the offering intensity
   * associated with the current offering or the selected intensity in the application
   * if the offering is not available (if a PIR is needed).
   */
  applicationStartDate: string;
  applicationEndDate: string;
  applicationInstitutionName: string;
  applicationPIRStatus: ProgramInfoStatus;
  applicationCOEStatus: COEStatus;
  applicationAssessmentStatus?: AssessmentStatus;
  applicationPIRDeniedReason?: string;
  applicationCOEDeniedReason?: string;
  programYearStartDate: string;
  programYearEndDate: string;
  submittedDate?: Date;
  hasPreviouslyCompletedPIR: boolean;
  hasFormSubmissions: boolean;
  supportingUserType?: SupportingUserType;
}

export class ApplicationDataChangeAPIOutDTO {
  key?: string;
  index?: number;
  changeType: ChangeTypes;
  changes?: ApplicationDataChangeAPIOutDTO[];
}

export class ApplicationSupplementalDataAPIOutDTO extends ApplicationBaseAPIOutDTO {
  studentFullName: string;
  applicationStartDate?: string;
  applicationEndDate?: string;
  applicationInstitutionName?: string;
  changes?: ApplicationDataChangeAPIOutDTO[];
  /**
   * Whether the ministry may cancel the completed application.
   */
  isEligibleForMinistryCancellation?: boolean;
}

export class ApplicationWithProgramYearAPIOutDTO {
  applicationId: number;
  formName: string;
  programYearId: number;
  active: boolean;
}

export enum SuccessWaitingStatus {
  Success = "Success",
  Waiting = "Waiting",
}

export class SupportingUserDetails {
  supportingUserId: number;
  fullName?: string;
  status: SuccessWaitingStatus;
  isAbleToReport: boolean;
}

export class ApplicationIncomeVerification {
  parent1IncomeVerificationStatus?: SuccessWaitingStatus;
  parent2IncomeVerificationStatus?: SuccessWaitingStatus;
  partnerIncomeVerificationStatus?: SuccessWaitingStatus;
  studentIncomeVerificationStatus?: SuccessWaitingStatus;
}

export class ApplicationIdentifiableSupportingUserDetails {
  partnerInfo?: SupportingUserDetails;
  parentsInfo?: SupportingUserDetails[];
}

export class InProgressApplicationDetailsAPIOutDTO extends IntersectionType(
  ApplicationIdentifiableSupportingUserDetails,
  ApplicationIncomeVerification,
) {
  id: number;
  applicationStatus: ApplicationStatus;
  pirStatus: ProgramInfoStatus;
  pirDeniedReason?: string;
  exceptionStatus?: ApplicationExceptionStatus;
  outstandingAssessmentStatus: SuccessWaitingStatus;
}

export class ApplicationProgressDetailsAPIOutDTO {
  applicationStatus: ApplicationStatus;
  applicationStatusUpdatedOn: Date;
  /**
   * Cancellation reason, defaulting to student cancellation when unknown.
   */
  cancellationReason?: ApplicationCancellationReason;
  pirStatus?: ProgramInfoStatus;
  firstCOEStatus?: COEStatus;
  secondCOEStatus?: COEStatus;
  exceptionStatus?: ApplicationExceptionStatus;
  appealStatus?: StudentAppealStatus;
  scholasticStandingChangeType?: StudentScholasticStandingChangeType;
  applicationOfferingChangeRequestStatus?: ApplicationOfferingChangeRequestStatus;
  assessmentTriggerType?: AssessmentTriggerType;
  hasBlockFundingFeedbackError: boolean;
  hasECertFailedValidations: boolean;
  currentAssessmentId: number;
}

export class DisbursementDetailsAPIOutDTO {
  coeStatus: COEStatus;
  disbursementScheduleStatus: DisbursementScheduleStatus;
  coeDenialReason: string;
}

export class EnrolmentApplicationDetailsAPIOutDTO {
  firstDisbursement?: DisbursementDetailsAPIOutDTO;
  secondDisbursement?: DisbursementDetailsAPIOutDTO;
  assessmentTriggerType: AssessmentTriggerType;
}

export class ECertFailedValidationsInfoAPIOutDTO {
  hasEffectiveAviationRestriction: boolean;
}

export class CompletedApplicationDetailsAPIOutDTO extends EnrolmentApplicationDetailsAPIOutDTO {
  appealStatus?: StudentAppealStatus;
  hasActiveUnsuccessfulCompletionWeeks: boolean;
  applicationOfferingChangeRequestId?: number;
  applicationOfferingChangeRequestStatus?: ApplicationOfferingChangeRequestStatus;
  hasBlockFundingFeedbackError: boolean;
  eCertFailedValidations: ECertFailedValidation[];
  eCertFailedValidationsInfo?: ECertFailedValidationsInfoAPIOutDTO;
  changeRequestInProgress?: ChangeRequestInProgressAPIOutDTO;
}

export class ChangeRequestInProgressAPIOutDTO extends IntersectionType(
  ApplicationIdentifiableSupportingUserDetails,
  ApplicationIncomeVerification,
) {
  applicationId: number;
  applicationEditStatus: ApplicationEditStatusInProgress;
}

export class ApplicationAssessmentStatusDetailsAPIOutDTO {
  applicationId: number;
  originalAssessmentStatus: StudentAssessmentStatus;
  isApplicationArchived: boolean;
  applicationStatus: ApplicationStatus;
  assessmentDate: Date;
}

/**
 * Restriction information for accepting an assessment.
 */
export class AcceptAssessmentRestrictionAPIOutDTO {
  /**
   * Restriction code.
   */
  code: string;
  /**
   * Optional message that could be set for the restriction.
   */
  message?: string;
}

export class ApplicationWarningsAPIOutDTO {
  eCertFailedValidations: ECertFailedValidation[];
  canAcceptAssessment: boolean;
  eCertFailedValidationsInfo?: ECertFailedValidationsInfoAPIOutDTO;
  acceptAssessmentRestrictions: AcceptAssessmentRestrictionAPIOutDTO[];
}

export class ApplicationSupportingUsersAPIOutDTO {
  supportingUserId: number;
  supportingUserType: SupportingUserType;
  supportingUserFullName?: string;
  isAbleToReport?: boolean;
}

/**
 * Represents a version of an application at any given time,
 * including the current application, any in-progress
 * change requests, and any past versions.
 */
export class ApplicationVersionAPIOutDTO {
  id: number;
  submittedDate: Date;
  applicationEditStatus: ApplicationEditStatus;
  supportingUsers: ApplicationSupportingUsersAPIOutDTO[];
}

/**
 * Represents the overall details of an application,
 * including the current application, any in-progress
 * change requests, and any previous versions.
 */
export class ApplicationOverallDetailsAPIOutDTO {
  currentApplication: ApplicationVersionAPIOutDTO;
  inProgressChangeRequest?: ApplicationVersionAPIOutDTO;
  previousVersions: ApplicationVersionAPIOutDTO[];
}

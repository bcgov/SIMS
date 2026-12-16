import { IntersectionType } from "@nestjs/swagger";
import { JsonMaxSize } from "../../../utilities/class-validation";
import {
  IsNotEmpty,
  IsNotEmptyObject,
  Matches,
  MaxLength,
} from "class-validator";
import { ActiveApplicationDataAPIOutDTO } from "../../../route-controllers/institution-locations/models/application.dto";
import { JSON_10KB } from "../../../constants";
import {
  AssessmentTriggerType,
  NOTE_DESCRIPTION_MAX_LENGTH,
  StudentScholasticStandingChangeType,
} from "@sims/sims-db";

/**
 * The API will also allow other properties that are not added below.
 */
export class ScholasticStandingData {
  dateOfChange?: string;
  booksAndSupplies?: number;
  dateOfCompletion?: string;
  exceptionalCosts?: number;
  mandatoryFees?: number;
  tuition?: number;
  numberOfUnsuccessfulWeeks?: number;
  dateOfWithdrawal?: string;
  scholasticStandingChangeType: StudentScholasticStandingChangeType;
  studyStartDate: string;
  studyEndDate: string;
}

/**
 * Dynamic data received for a scholastic standing change. The data is only partially
 * dynamic, few fields are saved to specific columns and the payload is also
 * entirely persisted, which means that the form can be expanded.
 */
export class ScholasticStandingAPIInDTO {
  @IsNotEmptyObject()
  @JsonMaxSize(JSON_10KB)
  data: ScholasticStandingData;
}

/**
 * Scholastic standing change reported by the Ministry on behalf of an institution.
 * Besides the dynamic data, a note is required to justify the change.
 */
export class AESTScholasticStandingAPIInDTO extends ScholasticStandingAPIInDTO {
  @IsNotEmpty()
  // Ensures the note has at least one non-whitespace character.
  @Matches(/\S/)
  @MaxLength(NOTE_DESCRIPTION_MAX_LENGTH)
  note: string;
}

/**
 * Represents the scholastic standing submitted details.
 */
export class ScholasticStandingSubmittedDetailsAPIOutDTO extends IntersectionType(
  ScholasticStandingData,
  ActiveApplicationDataAPIOutDTO,
) {
  currentAssessmentTriggerType: AssessmentTriggerType;
  reversalDate?: Date;
  nonPunitiveFormSubmissionItemId?: number;
}

/**
 * Represents the scholastic standing summary details.
 */
export class ScholasticStandingSummaryDetailsAPIOutDTO {
  fullTimeLifetimeUnsuccessfulCompletionWeeks: number;
  partTimeLifetimeUnsuccessfulCompletionWeeks: number;
  fullTimeWithdrawalsCount: number;
}

/**
 * Represents a scholastic standing details item for a student.
 */
export class ScholasticStandingDetailsAPIOutDTO {
  scholasticStandingId: number;
  applicationId: number;
  applicationNumber: string;
  submittedDate: Date;
  dateOfWithdrawal?: string;
  scholasticStandingChangeType: StudentScholasticStandingChangeType;
  reversalDate?: Date;
  nonPunitiveFormSubmissionId?: number;
}

/**
 * Represents the possible errors that can happen during the
 * application bulk withdrawal and provides a detailed description
 * for every record that has an error.
 */
export interface ApplicationBulkWithdrawalValidationResultAPIOutDTO {
  recordIndex?: number;
  applicationNumber?: string;
  withdrawalDate?: Date;
  errors: string[];
  infos: ValidationResultAPIOutDTO[];
  warnings: ValidationResultAPIOutDTO[];
}

/**
 * Represents an error considered not critical
 * for application withdrawal
 * and provides an user-friendly message
 * and a type that uniquely identifies this warning
 * or info.
 */
class ValidationResultAPIOutDTO {
  typeCode: string;
  message: string;
}

/**
 * Payload for reversing a scholastic standing.
 */
export class ReverseScholasticStandingAPIInDTO {
  @IsNotEmpty()
  @MaxLength(NOTE_DESCRIPTION_MAX_LENGTH)
  note: string;
}

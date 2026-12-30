import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsIn,
  IsNotEmpty,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";
import {
  LOOKUP_KEY_MAX_LENGTH,
  NOTE_DESCRIPTION_MAX_LENGTH,
  RETURNED_LOAN_COUNTRY_CANADA,
  RETURNED_LOAN_COUNTRY_OTHER,
  ReturnedLoanEventStatus,
  ReturnedLoanFieldConstants,
  ReturnedLoanInterestRateType,
} from "@sims/sims-db";
import {
  AllowIf,
  isNonEmptyString,
  IsValidSIN,
} from "../../../utilities/class-validation";
import {
  MAX_LOAN_INTEREST_RATE,
  MAX_NUMERIC_MONEY_VALUE,
} from "@sims/utilities";

/**
 * Summary of a pending returned loan event.
 */
export class PendingReturnedLoanSummaryAPIOutDTO {
  id: number;
  dateReceived: string;
  firstName?: string;
  lastName: string;
  sin: string;
  dateOfBirth: string;
  returnReason: string;
}

/**
 * Returned loan event search result.
 */
export class ReturnedLoanEventSummaryAPIOutDTO {
  id: number;
  statusUpdatedDate?: Date;
  firstName?: string;
  lastName: string;
  sin: string;
  dateOfBirth: string;
  returnReason: string;
}

export class ReturnedLoanVersionSummaryAPIOutDTO {
  id: number;
  returnReason: string;
  statusUpdatedDate: Date;
  statusUpdatedBy: string;
}

/**
 * Returned loan event details.
 */
export class ReturnedLoanEventAPIOutDTO {
  fileName: string;
  fileCreationDate: string;
  eventStatus: ReturnedLoanEventStatus;
  returnReason: string;
  sin: string;
  lastName: string;
  firstName?: string;
  middleNames?: string;
  dateOfBirth: string;
  gender: string;
  email?: string;
  addressName?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  country?: string;
  otherCountry?: string;
  provinceCode?: string;
  postalZipCode?: string;
  homePhone?: string;
  otherPhone?: string;
  addressEffectiveDate?: string;
  addressEndDate?: string;
  loanType?: string;
  loanAgreementType?: string;
  issuingProvince?: string;
  educationInstitutionCode?: string;
  loanClass?: string;
  loanIdentificationDivisionCode: string;
  loanIdentificationLoanNumber: number;
  contractNumber: number;
  consolidationDate?: string;
  eventDate: string;
  acknowledgmentDate?: string;
  calculatedLimitationStartDate: string;
  reviewThresholdDate: string;
  originalDueDate: string;
  studyEndMonth?: string;
  originalBalance?: number;
  totalPrincipalOutstanding: number;
  accruedInterest: number;
  totalReturnedAmount: number;
  interestOwingFromDate?: string;
  interestOwingToDate?: string;
  interestRateType: ReturnedLoanInterestRateType;
  fixedInterestRate?: number;
  variableInterestSpread?: number;
  reviewNoteDescription?: string;
  statusUpdatedDate?: Date;
  statusUpdatedBy?: string;
  previousVersions: ReturnedLoanVersionSummaryAPIOutDTO[];
}

/**
 * Returned loan event details used to create a new version of the returned loan event.
 */
export class SaveReturnedLoanVersionAPIInDTO {
  @IsNotEmpty()
  @MaxLength(LOOKUP_KEY_MAX_LENGTH)
  returnReason: string;
  @IsNotEmpty()
  @IsValidSIN()
  sin: string;
  @IsNotEmpty()
  @MaxLength(ReturnedLoanFieldConstants.lastNameMaxLength)
  lastName: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  dateOfBirth: string;
  @ValidateIf(isNonEmptyString)
  @MaxLength(ReturnedLoanFieldConstants.firstNameMaxLength)
  firstName?: string;
  @ValidateIf(isNonEmptyString)
  @MaxLength(ReturnedLoanFieldConstants.middleNamesMaxLength)
  middleNames?: string;
  @IsNotEmpty()
  @MaxLength(LOOKUP_KEY_MAX_LENGTH)
  gender: string;
  @ValidateIf(isNonEmptyString)
  @IsEmail()
  @MaxLength(ReturnedLoanFieldConstants.emailMaxLength)
  email?: string;
  @ValidateIf(isNonEmptyString)
  @MaxLength(ReturnedLoanFieldConstants.addressNameMaxLength)
  addressName?: string;
  @IsNotEmpty()
  @MaxLength(ReturnedLoanFieldConstants.addressLine1MaxLength)
  addressLine1: string;
  @ValidateIf(isNonEmptyString)
  @MaxLength(ReturnedLoanFieldConstants.addressLine2MaxLength)
  addressLine2?: string;
  @IsNotEmpty()
  @IsIn([RETURNED_LOAN_COUNTRY_CANADA, RETURNED_LOAN_COUNTRY_OTHER])
  country: string;
  @AllowIf(
    (input: SaveReturnedLoanVersionAPIInDTO) =>
      input.country === RETURNED_LOAN_COUNTRY_CANADA,
  )
  @ValidateIf(
    (input: SaveReturnedLoanVersionAPIInDTO, value: string) =>
      input.country === RETURNED_LOAN_COUNTRY_CANADA || !!value,
  )
  @MaxLength(LOOKUP_KEY_MAX_LENGTH)
  provinceCode?: string;
  @AllowIf(
    (input: SaveReturnedLoanVersionAPIInDTO) =>
      input.country === RETURNED_LOAN_COUNTRY_OTHER,
  )
  @ValidateIf(
    (input: SaveReturnedLoanVersionAPIInDTO, value: string) =>
      input.country === RETURNED_LOAN_COUNTRY_OTHER || !!value,
  )
  @MaxLength(ReturnedLoanFieldConstants.otherCountryMaxLength)
  otherCountry?: string;
  @IsNotEmpty()
  @MaxLength(ReturnedLoanFieldConstants.cityMaxLength)
  city: string;
  @IsNotEmpty()
  @MaxLength(ReturnedLoanFieldConstants.postalCodeMaxLength)
  postalZipCode: string;
  @IsNotEmpty()
  @Matches(ReturnedLoanFieldConstants.phoneNumberRegex)
  homePhone: string;
  @ValidateIf(isNonEmptyString)
  @Matches(ReturnedLoanFieldConstants.phoneNumberRegex)
  otherPhone?: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  addressEffectiveDate: string;
  @ValidateIf(isNonEmptyString)
  @IsDateString({ strict: true })
  addressEndDate?: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  consolidationDate: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  eventDate: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  acknowledgmentDate: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  originalDueDate: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  studyEndMonth: string;
  @Min(0)
  @Max(MAX_NUMERIC_MONEY_VALUE)
  originalBalance: number;
  @Min(0)
  @Max(MAX_NUMERIC_MONEY_VALUE)
  totalPrincipalOutstanding: number;
  @Min(0)
  @Max(MAX_NUMERIC_MONEY_VALUE)
  accruedInterest: number;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  interestOwingFromDate: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  interestOwingToDate: string;
  @IsEnum(ReturnedLoanInterestRateType)
  interestRateType: ReturnedLoanInterestRateType;
  @Min(0)
  @Max(MAX_LOAN_INTEREST_RATE)
  fixedInterestRate: number;
  @Min(0)
  @Max(MAX_LOAN_INTEREST_RATE)
  variableInterestSpread: number;
  @IsNotEmpty()
  @MaxLength(NOTE_DESCRIPTION_MAX_LENGTH)
  reviewNoteDescription: string;
}

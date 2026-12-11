import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsOptional,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";
import {
  NOTE_DESCRIPTION_MAX_LENGTH,
  RETURNED_LOAN_COUNTRY_CANADA,
  RETURNED_LOAN_COUNTRY_OTHER,
  ReturnedLoanEventStatus,
  ReturnedLoanInterestRateType,
} from "@sims/sims-db";
import { AllowIf, IsValidSIN } from "../../../utilities/class-validation";
import {
  MAX_LOAN_INTEREST_RATE,
  MAX_NUMERIC_MONEY_VALUE,
} from "@sims/utilities";

/**
 * Maximum lengths of the returned loan event fields.
 */
const ReturnedLoanFieldConstants = {
  lastNameMaxLength: 40,
  firstNameMaxLength: 20,
  middleNamesMaxLength: 40,
  addressNameMaxLength: 65,
  addressLine1MaxLength: 50,
  addressLine2MaxLength: 50,
  cityMaxLength: 30,
  otherCountryMaxLength: 28,
  postalCodeMaxLength: 15,
  homePhoneMaxLength: 10,
  otherPhoneMaxLength: 10,
  emailMaxLength: 300,
} as const;

/**
 * Summary of a returned loan event.
 */
export class ReturnedLoanEventSummaryAPIOutDTO {
  id: number;
  dateReceived: string;
  firstName?: string;
  lastName: string;
  sin: string;
  dateOfBirth: string;
  returnReason: string;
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
}

/**
 * Returned loan event details used to create a new version of the returned loan event.
 */
export class SaveReturnedLoanVersionAPIInDTO {
  @IsNotEmpty()
  @MaxLength(100)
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
  @IsOptional()
  @MaxLength(ReturnedLoanFieldConstants.firstNameMaxLength)
  firstName?: string;
  @IsOptional()
  @MaxLength(ReturnedLoanFieldConstants.middleNamesMaxLength)
  middleNames?: string;
  @IsNotEmpty()
  @MaxLength(100)
  gender: string;
  @IsOptional()
  @IsEmail()
  @MaxLength(ReturnedLoanFieldConstants.emailMaxLength)
  email?: string;
  @IsOptional()
  @MaxLength(ReturnedLoanFieldConstants.addressNameMaxLength)
  addressName?: string;
  @IsNotEmpty()
  @MaxLength(ReturnedLoanFieldConstants.addressLine1MaxLength)
  addressLine1: string;
  @IsOptional()
  @MaxLength(ReturnedLoanFieldConstants.addressLine2MaxLength)
  addressLine2?: string;
  @IsNotEmpty()
  @IsIn([RETURNED_LOAN_COUNTRY_CANADA, RETURNED_LOAN_COUNTRY_OTHER])
  country: string;
  /**
   * Province code, allowed only when the country is Canada.
   */
  @AllowIf(
    (input: SaveReturnedLoanVersionAPIInDTO) =>
      input.country === RETURNED_LOAN_COUNTRY_CANADA,
  )
  @ValidateIf(
    (input: SaveReturnedLoanVersionAPIInDTO, value: string) =>
      input.country === RETURNED_LOAN_COUNTRY_CANADA || !!value,
  )
  @MaxLength(300)
  provinceCode?: string;
  /**
   * Country name, allowed only when the country is other than Canada.
   */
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
  @IsOptional()
  @MaxLength(ReturnedLoanFieldConstants.homePhoneMaxLength)
  homePhone?: string;
  @IsOptional()
  @MaxLength(ReturnedLoanFieldConstants.otherPhoneMaxLength)
  otherPhone?: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  addressEffectiveDate: string;
  @IsOptional()
  @IsDateString({ strict: true })
  addressEndDate?: string;
  @IsOptional()
  @IsDateString({ strict: true })
  consolidationDate?: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  eventDate: string;
  @IsOptional()
  @IsDateString({ strict: true })
  acknowledgmentDate?: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  originalDueDate: string;
  @IsNotEmpty()
  @IsDateString({ strict: true })
  studyEndMonth: string;
  @IsOptional()
  @Min(0)
  @Max(MAX_NUMERIC_MONEY_VALUE)
  originalBalance?: number;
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
  /**
   * Note added by the ministry user to describe the changes in the new version.
   */
  @IsNotEmpty()
  @MaxLength(NOTE_DESCRIPTION_MAX_LENGTH)
  reviewNoteDescription: string;
}

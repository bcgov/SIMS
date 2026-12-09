import {
  ReturnedLoanEventStatus,
  ReturnedLoanInterestRateType,
} from "@sims/sims-db";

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
}

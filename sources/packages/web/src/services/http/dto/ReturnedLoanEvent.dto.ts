import { ReturnedLoanEventStatus, ReturnedLoanInterestRateType } from "@/types";

/**
 * Summary of a returned loan event.
 */
export interface PendingReturnedLoanSummaryAPIOutDTO {
  id: number;
  dateReceived: string;
  firstName?: string;
  lastName: string;
  sin: string;
  dateOfBirth: string;
  returnReason: string;
}

/**
 * Returned loan event summary result.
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

export interface ReturnedLoanVersionSummaryAPIOutDTO {
  id: number;
  returnReason: string;
  statusUpdatedDate: Date;
  statusUpdatedBy: string;
}

/**
 * Returned loan event details.
 */
export interface ReturnedLoanEventAPIOutDTO {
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
 * Returned loan event details used to save a new version of the returned loan event.
 */
export interface SaveReturnedLoanVersionAPIInDTO {
  returnReason: string;
  sin: string;
  lastName: string;
  dateOfBirth: string;
  firstName?: string;
  middleNames?: string;
  gender: string;
  email?: string;
  addressName?: string;
  addressLine1: string;
  addressLine2?: string;
  country: string;
  provinceCode?: string;
  otherCountry?: string;
  city: string;
  postalZipCode: string;
  homePhone: string;
  otherPhone?: string;
  addressEffectiveDate: string;
  addressEndDate?: string;
  consolidationDate: string;
  eventDate: string;
  acknowledgmentDate: string;
  originalDueDate: string;
  studyEndMonth: string;
  originalBalance: number;
  totalPrincipalOutstanding: number;
  accruedInterest: number;
  interestOwingFromDate: string;
  interestOwingToDate: string;
  interestRateType: ReturnedLoanInterestRateType;
  fixedInterestRate: number;
  variableInterestSpread: number;
  reviewNoteDescription: string;
}

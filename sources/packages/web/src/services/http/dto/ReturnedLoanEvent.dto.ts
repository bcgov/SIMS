import { ReturnedLoanEventStatus, ReturnedLoanInterestRateType } from "@/types";

/**
 * Summary of a returned loan event.
 */
export interface ReturnedLoanEventSummaryAPIOutDTO {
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
  /**
   * Province code, allowed only when the country is Canada.
   */
  provinceCode?: string;
  /**
   * Country name, allowed only when the country is other than Canada.
   */
  otherCountry?: string;
  city: string;
  postalZipCode: string;
  homePhone?: string;
  otherPhone?: string;
  addressEffectiveDate: string;
  addressEndDate?: string;
  consolidationDate?: string;
  eventDate: string;
  acknowledgmentDate?: string;
  originalDueDate: string;
  studyEndMonth: string;
  originalBalance?: number;
  totalPrincipalOutstanding: number;
  accruedInterest: number;
  interestOwingFromDate: string;
  interestOwingToDate: string;
  interestRateType: ReturnedLoanInterestRateType;
  fixedInterestRate: number;
  variableInterestSpread: number;
  /**
   * Note added by the ministry user to describe the changes in the new version.
   */
  reviewNoteDescription: string;
}

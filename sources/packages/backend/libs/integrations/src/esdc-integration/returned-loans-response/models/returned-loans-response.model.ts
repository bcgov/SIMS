import { ReturnedLoansResponseFileAddressDetail } from "../returned-loans-response-files/returned-loans-response-file-address-detail";
import { ReturnedLoansResponseFileDetail } from "../returned-loans-response-files/returned-loans-response-file-detail";
import { ReturnedLoansResponseFileHeader } from "../returned-loans-response-files/returned-loans-response-file-header";
import { ReturnedLoansResponseFileReturnedLoanDetail } from "../returned-loans-response-files/returned-loans-response-file-returned-loan-detail";

/**
 * Returned loans response record type.
 */
export enum ReturnedLoansResponseRecordType {
  Header = "00",
  AddressDetail = "10",
  ReturnedLoanDetail = "30",
  Footer = "99",
}

/**
 * Interest rate type of a returned loan.
 * Field: RTG-DET-INT-RATE-TYPE.
 */
export enum ReturnedLoanInterestRateType {
  /**
   * Fixed interest rate.
   */
  Fixed = "F",
  /**
   * Variable interest rate.
   */
  Variable = "V",
  /**
   * Value sent for class A loans (space in the file trimmed to empty string).
   */
  None = "",
}

/**
 * Date format used in the returned loans response file.
 * Official document states the format as CCYYMMDD which corresponds to YYYYMMDD.
 */
export const RETURNED_LOANS_RESPONSE_DATE_FORMAT = "YYYYMMDD";

/**
 * Country value for Canada.
 */
export const COUNTRY_CANADA = "CANADA";

/**
 * Returned loans response downloaded file.
 */
export interface ReturnedLoansDownloadResponse {
  headerRecord: ReturnedLoansResponseFileHeader;
  addressDetailRecords: ReturnedLoansResponseFileAddressDetail[];
  returnedLoanDetailRecords: ReturnedLoansResponseFileReturnedLoanDetail[];
  unknownRecords: ReturnedLoansResponseFileDetail[];
}

export interface ReturnedLoanRecord {
  headerRecord: ReturnedLoansResponseFileHeader;
  addressDetailRecord: ReturnedLoansResponseFileAddressDetail;
  returnedLoanDetailRecord: ReturnedLoansResponseFileReturnedLoanDetail;
}

/**
 * System lookup keys used to validate the returned loans response records.
 */
export interface ReturnedLoansResponseValidationLookups {
  /**
   * Valid customer gender keys.
   */
  genderValues: string[];
  /**
   * Valid Canadian province codes.
   */
  provinceCodeValues: string[];
  /**
   * Valid returned loan return reasons.
   */
  validReturnReasons: string[];
}

/**
 * Details of an existing returned loan event.
 */
export interface ReturnedLoanUniqueInfo {
  fileCreationDate: string;
  fileSequenceNumber: number;
  returnReason: string;
  loanIdentificationDivisionCode: string;
  loanIdentificationLoanNumber: number;
  contractNumber: number;
}

/**
 * Returned loans response processing result.
 */
export interface ReturnedLoansResponseResult {
  receivedFiles: number;
}

/**
 * Returned loan individual information.
 */
export interface ReturnedLoanIndividual {
  sin: string;
  lastName: string;
  initialName: string;
  firstName: string;
  dateOfBirth: Date;
  gender: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  provinceCode: string;
  country: string;
  postalCode: string;
  homePhone: string;
  addressEffectiveDate: Date;
}

/**
 * Returned loan information.
 */
export interface ReturnedLoan {
  consolidationDate: Date;
  interestRateType: string;
  fixedInterestRate: number;
  variableInterestSpread: number;
  totalPrincipalOutstanding: number;
  interestOwingFromDate: Date;
  totalInterestOutstanding: number;
  interestOwingToDate: Date;
  returnReason: string;
  returnEventDate: Date;
  debtAcknowledgementDate: Date;
}

/**
 * Individual returned loan information.
 */
export interface IndividualReturnedLoan {
  individual: ReturnedLoanIndividual;
  returnedLoan: ReturnedLoan;
}

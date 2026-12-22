import {
  ReturnedLoanEvent,
  ReturnedLoanEventStatus,
  ReturnedLoanInterestRateType,
} from "@sims/sims-db";
import { PaginationOptions } from "../../utilities";

/**
 * Returned loan event details provided by the ministry user
 * to create a new version of a returned loan event.
 */
export interface ReturnedLoanVersion {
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

/**
 * Maps the sort fields received from the API to the
 * {@link ReturnedLoanEvent} entity properties, prefixed
 * with the "returnedLoanEvent" alias used in the query.
 */
export const RETURNED_LOAN_EVENT_SORT_FIELDS: Record<
  string,
  `returnedLoanEvent.${keyof ReturnedLoanEvent}`
> = {
  dateReceived: "returnedLoanEvent.fileCreationDate",
};

export interface ReturnedLoanSearchPaginationOptions extends PaginationOptions {
  eventStatuses?: ReturnedLoanEventStatus[];
  sin?: string;
  lastName?: string;
  dateOfBirth?: string;
}

export type ReturnedLoanSearchSortField =
  `${string}.${keyof ReturnedLoanEvent}`;

/**
 * Maps the sort fields received from the API to the
 * {@link ReturnedLoanEvent} entity properties, prefixed
 * with the "returnedLoanEvent" alias used in the query.
 */
export const RETURNED_LOAN_SEARCH_SORT_FIELDS: Record<
  string,
  (alias: string) => ReturnedLoanSearchSortField
> = {
  statusUpdatedDate: (alias: string) => `${alias}.eventStatusUpdatedOn`,
};

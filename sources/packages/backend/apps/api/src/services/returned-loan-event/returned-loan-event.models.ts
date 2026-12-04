import { ReturnedLoanEvent } from "@sims/sims-db";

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

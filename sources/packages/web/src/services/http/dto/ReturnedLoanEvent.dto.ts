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

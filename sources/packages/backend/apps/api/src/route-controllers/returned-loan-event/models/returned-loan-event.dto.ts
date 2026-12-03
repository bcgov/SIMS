/**
 * Summary of a returned loan event.
 */
export class ReturnedLoanEventSummaryAPIOutDTO {
  id: number;
  /**
   * Date the returned loan event was received (record creation date).
   */
  dateReceived: string;
  firstName?: string;
  lastName: string;
  sin: string;
  dateOfBirth: string;
  /**
   * Return reason lookup value.
   */
  returnReason: string;
}

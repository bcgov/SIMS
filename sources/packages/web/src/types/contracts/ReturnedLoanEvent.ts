import { ReturnedLoanEventAPIOutDTO } from "@/services/http/dto";

/**
 * Status of the returned loan event.
 */
export enum ReturnedLoanEventStatus {
  Pending = "Pending",
  Completed = "Completed",
  Edited = "Edited",
}

/**
 * Interest rate type of a returned loan.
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
}

/**
 * Returned loan event primary information.
 */
export type ReturnedLoanEventModel = Pick<
  ReturnedLoanEventAPIOutDTO,
  "previousVersions" | "eventStatus"
>;

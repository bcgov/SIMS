import ApiClient from "@/services/http/ApiClient";
import {
  PaginatedResultsAPIOutDTO,
  ReturnedLoanEventAPIOutDTO,
  ReturnedLoanEventSummaryAPIOutDTO,
} from "@/services/http/dto";
import { PaginationOptions } from "@/types";

/**
 * Client service layer for Returned Loan Events.
 */
export class ReturnedLoanEventService {
  // Shared Instance
  private static instance: ReturnedLoanEventService;

  static get shared(): ReturnedLoanEventService {
    return this.instance || (this.instance = new this());
  }

  /**
   * Gets the pending returned loan events.
   * @param paginationOptions pagination, sort and search options.
   * @returns paginated pending returned loan events.
   */
  async getPendingReturnedLoanEvents(
    paginationOptions: PaginationOptions,
  ): Promise<PaginatedResultsAPIOutDTO<ReturnedLoanEventSummaryAPIOutDTO>> {
    return ApiClient.ReturnedLoanEvent.getPendingReturnedLoanEvents(
      paginationOptions,
    );
  }

  /**
   * Gets the returned loan event details.
   * @param id returned loan event ID.
   * @returns returned loan event details.
   */
  async getReturnedLoanEvent(id: number): Promise<ReturnedLoanEventAPIOutDTO> {
    return ApiClient.ReturnedLoanEvent.getReturnedLoanEvent(id);
  }
}

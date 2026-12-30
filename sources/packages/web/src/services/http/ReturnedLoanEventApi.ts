import HttpBaseClient from "@/services/http/common/HttpBaseClient";
import {
  PaginatedResultsAPIOutDTO,
  PendingReturnedLoanSummaryAPIOutDTO,
  PrimaryIdentifierAPIOutDTO,
  ReturnedLoanEventAPIOutDTO,
  ReturnedLoanEventSummaryAPIOutDTO,
  SaveReturnedLoanVersionAPIInDTO,
} from "@/services/http/dto";
import { PaginationPayloadOptions } from "@/types";

/**
 * Http API client for Returned Loan Events.
 */
export class ReturnedLoanEventApi extends HttpBaseClient {
  /**
   * Base URL for returned loan event API endpoints.
   */
  BASE_URL = "returned-loan-event";

  /**
   * Gets the pending returned loan events.
   * @param paginationOptions pagination, sort and search options.
   * @returns paginated pending returned loan events.
   */
  async getPendingReturnedLoanEvents(
    paginationOptions: PaginationPayloadOptions,
  ): Promise<PaginatedResultsAPIOutDTO<PendingReturnedLoanSummaryAPIOutDTO>> {
    return this.postCall<
      PaginationPayloadOptions,
      PaginatedResultsAPIOutDTO<PendingReturnedLoanSummaryAPIOutDTO>
    >(this.addClientRoot(`${this.BASE_URL}/pending`), paginationOptions);
  }

  /**
   * Gets returned loan events based on the provided criteria.
   * @param paginationOptions search criteria and pagination options.
   * @returns paginated results for returned loan events.
   */
  async getReturnedLoanEvents(
    paginationOptions: PaginationPayloadOptions,
  ): Promise<PaginatedResultsAPIOutDTO<ReturnedLoanEventSummaryAPIOutDTO>> {
    return this.postCall<
      PaginationPayloadOptions,
      PaginatedResultsAPIOutDTO<ReturnedLoanEventSummaryAPIOutDTO>
    >(this.addClientRoot(`${this.BASE_URL}/search`), paginationOptions);
  }

  /**
   * Gets the returned loan event details.
   * @param id returned loan event ID.
   * @returns returned loan event details.
   */
  async getReturnedLoanEvent(id: number): Promise<ReturnedLoanEventAPIOutDTO> {
    return this.getCall<ReturnedLoanEventAPIOutDTO>(
      this.addClientRoot(`${this.BASE_URL}/${id}`),
    );
  }

  /**
   * Saves a new version of a returned loan event, marking the
   * existing version as edited.
   * @param id ID of the returned loan event version to be replaced.
   * @param payload returned loan event details for the new version.
   * @returns ID of the new returned loan event version.
   */
  async saveVersion(
    id: number,
    payload: SaveReturnedLoanVersionAPIInDTO,
  ): Promise<PrimaryIdentifierAPIOutDTO> {
    return this.postCall<SaveReturnedLoanVersionAPIInDTO>(
      this.addClientRoot(`returned-loan-event/${id}/save-version`),
      payload,
    );
  }
}

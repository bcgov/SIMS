import { getPaginationPayloadOptions } from "@/helpers";
import ApiClient from "@/services/http/ApiClient";
import {
  PaginatedResultsAPIOutDTO,
  PrimaryIdentifierAPIOutDTO,
  ReturnedLoanEventAPIOutDTO,
  ReturnedLoanEventSearchAPIOutDTO,
  ReturnedLoanEventSummaryAPIOutDTO,
  SaveReturnedLoanVersionAPIInDTO,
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
      getPaginationPayloadOptions(paginationOptions),
    );
  }

  /**
   * Gets returned loan events based on the provided criteria.
   * @param paginationOptions search criteria and pagination options.
   * @returns paginated search results for returned loan events.
   */
  async getReturnedLoanEvents(
    paginationOptions: PaginationOptions,
  ): Promise<PaginatedResultsAPIOutDTO<ReturnedLoanEventSearchAPIOutDTO>> {
    return ApiClient.ReturnedLoanEvent.getReturnedLoanEvents(
      getPaginationPayloadOptions(paginationOptions),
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
    return ApiClient.ReturnedLoanEvent.saveVersion(id, payload);
  }
}

import { getPaginationQueryString } from "@/helpers";
import HttpBaseClient from "@/services/http/common/HttpBaseClient";
import {
  PaginatedResultsAPIOutDTO,
  PrimaryIdentifierAPIOutDTO,
  ReturnedLoanEventAPIOutDTO,
  ReturnedLoanEventSummaryAPIOutDTO,
  SaveReturnedLoanVersionAPIInDTO,
} from "@/services/http/dto";
import { PaginationOptions } from "@/types";

/**
 * Http API client for Returned Loan Events.
 */
export class ReturnedLoanEventApi extends HttpBaseClient {
  /**
   * Gets the pending returned loan events.
   * @param paginationOptions pagination, sort and search options.
   * @returns paginated pending returned loan events.
   */
  async getPendingReturnedLoanEvents(
    paginationOptions: PaginationOptions,
  ): Promise<PaginatedResultsAPIOutDTO<ReturnedLoanEventSummaryAPIOutDTO>> {
    const url = `returned-loan-event/pending?${getPaginationQueryString(paginationOptions)}`;
    return this.getCall(this.addClientRoot(url));
  }

  /**
   * Gets the returned loan event details.
   * @param id returned loan event ID.
   * @returns returned loan event details.
   */
  async getReturnedLoanEvent(id: number): Promise<ReturnedLoanEventAPIOutDTO> {
    return this.getCall<ReturnedLoanEventAPIOutDTO>(
      this.addClientRoot(`returned-loan-event/${id}`),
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

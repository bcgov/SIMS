import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  combineWhereConditions,
  EMPTY_WHERE,
  getUserFullNameLikeSearch,
  ReturnedLoanEvent,
  ReturnedLoanEventStatus,
} from "@sims/sims-db";
import { FieldSortOrder } from "@sims/utilities";
import { FindOptionsWhere, Raw, Repository } from "typeorm";
import { PaginatedResults, PaginationOptions } from "../../utilities";
import { RETURNED_LOAN_EVENT_SORT_FIELDS } from "./returned-loan-event.models";

@Injectable()
export class ReturnedLoanEventService {
  constructor(
    @InjectRepository(ReturnedLoanEvent)
    private readonly returnedLoanEventRepo: Repository<ReturnedLoanEvent>,
  ) {}

  /**
   * Gets the returned loan events.
   * @param paginationOptions pagination, sort and search options.
   * The search criteria matches the first name or last name (partial and case insensitive)
   * or the SIN (exact match).
   * @param options options.
   * - `eventStatus` when provided, only returned loan events with the status are returned.
   * @returns paginated returned loan events, sorted by the date received.
   */
  async getReturnedLoanEvents(
    paginationOptions: PaginationOptions,
    options?: { eventStatus?: ReturnedLoanEventStatus },
  ): Promise<PaginatedResults<ReturnedLoanEvent>> {
    const baseWhere: FindOptionsWhere<ReturnedLoanEvent> = {
      eventStatus: options?.eventStatus,
    };
    const sortField =
      RETURNED_LOAN_EVENT_SORT_FIELDS[paginationOptions.sortField] ||
      "returnedLoanEvent.createdAt";
    const sortOrder = paginationOptions.sortOrder ?? FieldSortOrder.ASC;
    const [results, count] = await this.returnedLoanEventRepo
      .createQueryBuilder("returnedLoanEvent")
      .setFindOptions({
        select: {
          id: true,
          createdAt: true,
          firstName: true,
          lastName: true,
          sin: true,
          dateOfBirth: true,
          returnReason: true,
        },
        where: combineWhereConditions(
          baseWhere,
          this.getSearchWhereConditions(paginationOptions),
        ),
      })
      .orderBy(sortField, sortOrder)
      // Sort by ID as a secondary criteria to keep the results consistent.
      .addOrderBy("returnedLoanEvent.id", FieldSortOrder.ASC)
      .offset(paginationOptions.pageLimit * paginationOptions.page)
      .limit(paginationOptions.pageLimit)
      .getManyAndCount();
    return {
      results,
      count,
    };
  }

  /**
   * Builds the where conditions to filter the returned loan events by the search criteria,
   * matching the full name (first name followed by last name, partial and case insensitive)
   * or the SIN (exact match).
   * @param paginationOptions options containing the search criteria.
   * @returns where conditions, where each array item is combined using OR.
   */
  private getSearchWhereConditions(
    paginationOptions: PaginationOptions,
  ): FindOptionsWhere<ReturnedLoanEvent>[] {
    const searchCriteria = paginationOptions.searchCriteria?.trim();
    if (!searchCriteria) {
      return EMPTY_WHERE;
    }
    return [
      {
        firstName: Raw((alias) => getUserFullNameLikeSearch(alias), {
          searchCriteria: `%${searchCriteria}%`,
        }),
      },
      { sin: searchCriteria },
    ];
  }
}

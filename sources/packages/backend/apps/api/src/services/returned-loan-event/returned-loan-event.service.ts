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
import { Any, Brackets, FindOptionsWhere, ILike, Repository } from "typeorm";
import { PaginatedResults, PaginationOptions } from "../../utilities";
import {
  RETURNED_LOAN_EVENT_SORT_FIELDS,
  RETURNED_LOAN_SEARCH_SORT_FIELDS,
  ReturnedLoanSearchPaginationOptions,
  ReturnedLoanSearchSortField,
} from "./returned-loan-event.models";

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
    const sortField =
      RETURNED_LOAN_EVENT_SORT_FIELDS[paginationOptions.sortField] ||
      "returnedLoanEvent.fileCreationDate";
    const sortOrder = paginationOptions.sortOrder ?? FieldSortOrder.ASC;
    const returnedLoanEventsQuery = this.returnedLoanEventRepo
      .createQueryBuilder("returnedLoanEvent")
      .setFindOptions({
        select: {
          id: true,
          fileCreationDate: true,
          firstName: true,
          lastName: true,
          sin: true,
          dateOfBirth: true,
          returnReason: true,
        },
      });
    // If an event status filter is provided, use the status otherwise exclude the edited events.
    if (options?.eventStatus) {
      returnedLoanEventsQuery.where(
        "returnedLoanEvent.eventStatus = :eventStatus",
        { eventStatus: options.eventStatus },
      );
    } else {
      returnedLoanEventsQuery.where(
        "returnedLoanEvent.eventStatus != :editedEventStatus",
        { editedEventStatus: ReturnedLoanEventStatus.Edited },
      );
    }
    const searchCriteria = paginationOptions.searchCriteria?.trim();
    if (searchCriteria) {
      returnedLoanEventsQuery
        .andWhere(
          new Brackets((qb) =>
            qb
              .where(getUserFullNameLikeSearch("returnedLoanEvent"))
              .orWhere("returnedLoanEvent.sin = :sin"),
          ),
        )
        .setParameters({
          searchCriteria: `%${searchCriteria}%`,
          sin: searchCriteria,
        });
    }
    const [results, count] = await returnedLoanEventsQuery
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
   * Gets the returned loan event details.
   * @param id returned loan event ID.
   * @returns the returned loan event details, or null when not found.
   */
  getReturnedLoanEvent(id: number): Promise<ReturnedLoanEvent | null> {
    return this.returnedLoanEventRepo.findOne({
      select: {
        id: true,
        fileName: true,
        fileSequenceNumber: true,
        fileCreationDate: true,
        eventStatus: true,
        returnReason: true,
        sin: true,
        lastName: true,
        firstName: true,
        middleNames: true,
        dateOfBirth: true,
        gender: true,
        email: true,
        addressName: true,
        addressLine1: true,
        addressLine2: true,
        city: true,
        country: true,
        otherCountry: true,
        provinceCode: true,
        postalZipCode: true,
        homePhone: true,
        otherPhone: true,
        addressEffectiveDate: true,
        addressEndDate: true,
        loanType: true,
        loanAgreementType: true,
        issuingProvince: true,
        educationInstitutionCode: true,
        loanClass: true,
        loanIdentificationDivisionCode: true,
        loanIdentificationLoanNumber: true,
        contractNumber: true,
        consolidationDate: true,
        eventDate: true,
        acknowledgmentDate: true,
        calculatedLimitationStartDate: true,
        reviewThresholdDate: true,
        originalDueDate: true,
        studyEndMonth: true,
        originalBalance: true,
        totalPrincipalOutstanding: true,
        accruedInterest: true,
        totalReturnedAmount: true,
        interestOwingFromDate: true,
        interestOwingToDate: true,
        interestRateType: true,
        fixedInterestRate: true,
        variableInterestSpread: true,
        reviewNote: {
          id: true,
          description: true,
        },
        parentEvent: {
          id: true,
        },
      },
      relations: {
        reviewNote: true,
        parentEvent: true,
      },
      where: { id },
    });
  }

  async searchReturnedLoanEvents(
    paginationOptions: ReturnedLoanSearchPaginationOptions,
  ): Promise<PaginatedResults<ReturnedLoanEvent>> {
    console.log(paginationOptions);
    const sortField: ReturnedLoanSearchSortField =
      RETURNED_LOAN_SEARCH_SORT_FIELDS[paginationOptions.sortField]?.(
        "returnedLoanEvent",
      ) || "returnedLoanEvent.eventStatusUpdatedOn";
    const sortOrder = paginationOptions.sortOrder ?? FieldSortOrder.ASC;
    const returnedLoanEventsQuery = this.returnedLoanEventRepo
      .createQueryBuilder("returnedLoanEvent")
      .setFindOptions({
        select: {
          id: true,
          fileCreationDate: true,
          firstName: true,
          lastName: true,
          sin: true,
          dateOfBirth: true,
          returnReason: true,
          eventStatusUpdatedOn: true,
        },
        where: combineWhereConditions(
          {},
          this.getEventStatusWhereConditions(paginationOptions),
          this.getEventSearchWhereConditions(paginationOptions),
        ),
      });

    const [results, count] = await returnedLoanEventsQuery
      .orderBy(sortField, sortOrder)
      // Sort by ID as a secondary criteria to keep the results consistent.
      .addOrderBy("returnedLoanEvent.id", FieldSortOrder.ASC)
      .offset(paginationOptions.pageLimit * paginationOptions.page)
      .limit(paginationOptions.pageLimit)
      .getManyAndCount();
    console.log(results);
    return {
      results,
      count,
    };
  }

  /**
   * Generates the conditions for the event status provided in the pagination options.
   * @param paginationOptions Pagination options containing the event statuses to filter by.
   * @returns An array of search conditions for the event status.
   */
  private getEventStatusWhereConditions(
    paginationOptions: ReturnedLoanSearchPaginationOptions,
  ): FindOptionsWhere<ReturnedLoanEvent>[] {
    if (!paginationOptions.eventStatuses?.length) {
      return EMPTY_WHERE;
    }
    const conditions: FindOptionsWhere<ReturnedLoanEvent>[] = [];
    if (paginationOptions.eventStatuses?.length) {
      conditions.push({ eventStatus: Any(paginationOptions.eventStatuses) });
    }
    return conditions;
  }

  /**
   * Generates the search conditions for the event based on the provided pagination options except for the event status.
   * @param paginationOptions Pagination options containing the search criteria.
   * @returns An array of search conditions for the event based on the provided pagination options.
   */
  private getEventSearchWhereConditions(
    paginationOptions: ReturnedLoanSearchPaginationOptions,
  ): FindOptionsWhere<ReturnedLoanEvent>[] {
    const conditions: FindOptionsWhere<ReturnedLoanEvent>[] = [];
    if (paginationOptions.sin) {
      conditions.push({ sin: paginationOptions.sin });
    }
    if (paginationOptions.dateOfBirth) {
      conditions.push({ dateOfBirth: paginationOptions.dateOfBirth });
    }
    if (paginationOptions.lastName) {
      conditions.push({ lastName: ILike(`%${paginationOptions.lastName}%`) });
    }
    return conditions;
  }
}

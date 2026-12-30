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
    return this.returnedLoanEventRepo
      .createQueryBuilder("returnedLoanEvent")
      .select([
        "returnedLoanEvent.id",
        "returnedLoanEvent.fileName",
        "returnedLoanEvent.fileSequenceNumber",
        "returnedLoanEvent.fileCreationDate",
        "returnedLoanEvent.eventStatus",
        "returnedLoanEvent.returnReason",
        "returnedLoanEvent.sin",
        "returnedLoanEvent.lastName",
        "returnedLoanEvent.firstName",
        "returnedLoanEvent.middleNames",
        "returnedLoanEvent.dateOfBirth",
        "returnedLoanEvent.gender",
        "returnedLoanEvent.email",
        "returnedLoanEvent.addressName",
        "returnedLoanEvent.addressLine1",
        "returnedLoanEvent.addressLine2",
        "returnedLoanEvent.city",
        "returnedLoanEvent.country",
        "returnedLoanEvent.otherCountry",
        "returnedLoanEvent.provinceCode",
        "returnedLoanEvent.postalZipCode",
        "returnedLoanEvent.homePhone",
        "returnedLoanEvent.otherPhone",
        "returnedLoanEvent.addressEffectiveDate",
        "returnedLoanEvent.addressEndDate",
        "returnedLoanEvent.loanType",
        "returnedLoanEvent.loanAgreementType",
        "returnedLoanEvent.issuingProvince",
        "returnedLoanEvent.educationInstitutionCode",
        "returnedLoanEvent.loanClass",
        "returnedLoanEvent.loanIdentificationDivisionCode",
        "returnedLoanEvent.loanIdentificationLoanNumber",
        "returnedLoanEvent.contractNumber",
        "returnedLoanEvent.consolidationDate",
        "returnedLoanEvent.eventDate",
        "returnedLoanEvent.acknowledgmentDate",
        "returnedLoanEvent.calculatedLimitationStartDate",
        "returnedLoanEvent.reviewThresholdDate",
        "returnedLoanEvent.originalDueDate",
        "returnedLoanEvent.studyEndMonth",
        "returnedLoanEvent.originalBalance",
        "returnedLoanEvent.totalPrincipalOutstanding",
        "returnedLoanEvent.accruedInterest",
        "returnedLoanEvent.totalReturnedAmount",
        "returnedLoanEvent.interestOwingFromDate",
        "returnedLoanEvent.interestOwingToDate",
        "returnedLoanEvent.interestRateType",
        "returnedLoanEvent.fixedInterestRate",
        "returnedLoanEvent.variableInterestSpread",
        "returnedLoanEvent.eventStatusUpdatedOn",
        "eventStatusUpdatedBy.id",
        "eventStatusUpdatedBy.firstName",
        "eventStatusUpdatedBy.lastName",
        "reviewNote.id",
        "reviewNote.description",
        "parentEvent.id",
        "previousVersion.id",
        "previousVersion.returnReason",
        "previousVersion.eventStatusUpdatedOn",
        "previousVersionStatusUpdatedBy.id",
        "previousVersionStatusUpdatedBy.firstName",
        "previousVersionStatusUpdatedBy.lastName",
      ])
      .innerJoin("returnedLoanEvent.parentEvent", "parentEvent")
      .leftJoin(
        "returnedLoanEvent.eventStatusUpdatedBy",
        "eventStatusUpdatedBy",
      )
      .leftJoin(
        "parentEvent.versions",
        "previousVersion",
        "previousVersion.createdAt < returnedLoanEvent.createdAt",
      )
      .leftJoin(
        "previousVersion.eventStatusUpdatedBy",
        "previousVersionStatusUpdatedBy",
      )
      .leftJoin("returnedLoanEvent.reviewNote", "reviewNote")
      .where("returnedLoanEvent.id = :id", { id })
      .orderBy("previousVersion.eventStatusUpdatedOn", "DESC")
      .getOne();
  }

  /**
   * Gets all returned loan events based on the provided pagination, sort, and search options.
   * @param paginationOptions Pagination, sort, and search options for returned loan events.
   * @returns Paginated results of returned loan events.
   */
  async getAllReturnedLoanEvents(
    paginationOptions: ReturnedLoanSearchPaginationOptions,
  ): Promise<PaginatedResults<ReturnedLoanEvent>> {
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
    return conditions.length ? conditions : EMPTY_WHERE;
  }
}

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  getUserFullNameLikeSearch,
  ReturnedLoanEvent,
  ReturnedLoanEventStatus,
} from "@sims/sims-db";
import { FieldSortOrder } from "@sims/utilities";
import { Brackets, Repository } from "typeorm";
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
  async getReturnedLoanEvent(id: number): Promise<ReturnedLoanEvent | null> {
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
}

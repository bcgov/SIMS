import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Query,
} from "@nestjs/common";
import { ApiNotFoundResponse, ApiTags } from "@nestjs/swagger";
import { AllowAuthorizedParty, Groups, Roles } from "../../auth/decorators";
import { AuthorizedParties } from "../../auth/authorized-parties.enum";
import { Role } from "../../auth";
import { UserGroups } from "../../auth/user-groups.enum";
import { ClientTypeBaseRoute } from "../../types";
import BaseController from "../BaseController";
import {
  PaginatedResultsAPIOutDTO,
  ReturnedLoanEventPaginationOptionsAPIInDTO,
} from "../models/pagination.dto";
import {
  ReturnedLoanEventAPIOutDTO,
  ReturnedLoanEventSummaryAPIOutDTO,
} from "./models/returned-loan-event.dto";
import { ReturnedLoanEventService } from "../../services";
import { SystemLookupConfigurationService } from "@sims/services/system-lookup-configuration";
import { ReturnedLoanEventStatus, SystemLookupCategory } from "@sims/sims-db";

/**
 * Provides AEST endpoints for the returned loan events.
 */
@AllowAuthorizedParty(AuthorizedParties.aest)
@Groups(UserGroups.AESTUser)
@Controller("returned-loan-event")
@ApiTags(`${ClientTypeBaseRoute.AEST}-returned-loan-event`)
export class ReturnedLoanEventAESTController extends BaseController {
  constructor(
    private readonly returnedLoanEventService: ReturnedLoanEventService,
    private readonly systemLookupConfigurationService: SystemLookupConfigurationService,
  ) {
    super();
  }

  /**
   * Gets the pending returned loan events.
   * @param paginationOptions pagination, sort and search options.
   * @returns paginated pending returned loan events.
   */
  @Roles(Role.AESTFinance)
  @Get("pending")
  async getPendingReturnedLoanEvents(
    @Query() paginationOptions: ReturnedLoanEventPaginationOptionsAPIInDTO,
  ): Promise<PaginatedResultsAPIOutDTO<ReturnedLoanEventSummaryAPIOutDTO>> {
    const returnedLoanEvents =
      await this.returnedLoanEventService.getReturnedLoanEvents(
        paginationOptions,
        { eventStatus: ReturnedLoanEventStatus.Pending },
      );
    return {
      count: returnedLoanEvents.count,
      results: returnedLoanEvents.results.map((returnedLoanEvent) => ({
        id: returnedLoanEvent.id,
        dateReceived: returnedLoanEvent.fileCreationDate,
        firstName: returnedLoanEvent.firstName,
        lastName: returnedLoanEvent.lastName,
        sin: returnedLoanEvent.sin,
        dateOfBirth: returnedLoanEvent.dateOfBirth,
        returnReason: this.getReturnReasonLookupValue(
          returnedLoanEvent.returnReason,
        ),
      })),
    };
  }

  /**
   * Gets the returned loan event details.
   * @param id returned loan event ID.
   * @returns returned loan event details.
   */
  @ApiNotFoundResponse({ description: "Returned loan event not found." })
  @Roles(Role.AESTFinance)
  @Get(":id")
  async getReturnedLoanEvent(
    @Param("id", ParseIntPipe) id: number,
  ): Promise<ReturnedLoanEventAPIOutDTO> {
    const returnedLoanEvent =
      await this.returnedLoanEventService.getReturnedLoanEvent(id);
    if (!returnedLoanEvent) {
      throw new NotFoundException("Returned loan event not found.");
    }
    return {
      fileName: returnedLoanEvent.fileName,
      fileCreationDate: returnedLoanEvent.fileCreationDate,
      eventStatus: returnedLoanEvent.eventStatus,
      returnReason: returnedLoanEvent.returnReason,
      sin: returnedLoanEvent.sin,
      lastName: returnedLoanEvent.lastName,
      firstName: returnedLoanEvent.firstName,
      middleNames: returnedLoanEvent.middleNames,
      dateOfBirth: returnedLoanEvent.dateOfBirth,
      gender: returnedLoanEvent.gender,
      email: returnedLoanEvent.email,
      addressName: returnedLoanEvent.addressName,
      addressLine1: returnedLoanEvent.addressLine1,
      addressLine2: returnedLoanEvent.addressLine2,
      city: returnedLoanEvent.city,
      country: returnedLoanEvent.country,
      otherCountry: returnedLoanEvent.otherCountry,
      provinceCode: returnedLoanEvent.provinceCode,
      postalZipCode: returnedLoanEvent.postalZipCode,
      homePhone: returnedLoanEvent.homePhone,
      otherPhone: returnedLoanEvent.otherPhone,
      addressEffectiveDate: returnedLoanEvent.addressEffectiveDate,
      addressEndDate: returnedLoanEvent.addressEndDate,
      loanType: returnedLoanEvent.loanType,
      loanAgreementType: returnedLoanEvent.loanAgreementType,
      issuingProvince: returnedLoanEvent.issuingProvince,
      educationInstitutionCode: returnedLoanEvent.educationInstitutionCode,
      loanClass: returnedLoanEvent.loanClass,
      loanIdentificationDivisionCode:
        returnedLoanEvent.loanIdentificationDivisionCode,
      loanIdentificationLoanNumber:
        returnedLoanEvent.loanIdentificationLoanNumber,
      contractNumber: returnedLoanEvent.contractNumber,
      consolidationDate: returnedLoanEvent.consolidationDate,
      eventDate: returnedLoanEvent.eventDate,
      acknowledgmentDate: returnedLoanEvent.acknowledgmentDate,
      calculatedLimitationStartDate:
        returnedLoanEvent.calculatedLimitationStartDate,
      reviewThresholdDate: returnedLoanEvent.reviewThresholdDate,
      originalDueDate: returnedLoanEvent.originalDueDate,
      studyEndMonth: returnedLoanEvent.studyEndMonth,
      originalBalance: returnedLoanEvent.originalBalance,
      totalPrincipalOutstanding: returnedLoanEvent.totalPrincipalOutstanding,
      accruedInterest: returnedLoanEvent.accruedInterest,
      totalReturnedAmount: returnedLoanEvent.totalReturnedAmount,
      interestOwingFromDate: returnedLoanEvent.interestOwingFromDate,
      interestOwingToDate: returnedLoanEvent.interestOwingToDate,
      interestRateType: returnedLoanEvent.interestRateType,
      fixedInterestRate: returnedLoanEvent.fixedInterestRate,
      variableInterestSpread: returnedLoanEvent.variableInterestSpread,
      reviewNoteDescription: returnedLoanEvent.reviewNote?.description,
    };
  }

  /**
   * Gets the lookup value of a return reason.
   * @param returnReason return reason lookup key.
   * @returns return reason lookup value, or the key when the lookup is not found.
   */
  private getReturnReasonLookupValue(returnReason: string): string {
    return (
      this.systemLookupConfigurationService.getSystemLookup(
        SystemLookupCategory.ReturnedLoanReasons,
        returnReason,
      )?.lookupValue ?? returnReason
    );
  }
}

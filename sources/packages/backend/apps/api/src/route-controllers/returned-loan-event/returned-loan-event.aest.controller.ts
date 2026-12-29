import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UnprocessableEntityException,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from "@nestjs/swagger";
import {
  AllowAuthorizedParty,
  Groups,
  Roles,
  UserToken,
} from "../../auth/decorators";
import { AuthorizedParties } from "../../auth/authorized-parties.enum";
import { IUserToken, Role } from "../../auth";
import { UserGroups } from "../../auth/user-groups.enum";
import { ApiProcessError, ClientTypeBaseRoute } from "../../types";
import BaseController from "../BaseController";
import {
  PaginatedResultsAPIOutDTO,
  ReturnedLoanEventPaginationOptionsAPIInDTO,
  ReturnedLoanSearchPaginationOptionsAPIInDTO,
} from "../models/pagination.dto";
import {
  ReturnedLoanEventAPIOutDTO,
  ReturnedLoanEventSearchAPIOutDTO,
  ReturnedLoanEventSummaryAPIOutDTO,
  SaveReturnedLoanVersionAPIInDTO,
} from "./models/returned-loan-event.dto";
import { PrimaryIdentifierAPIOutDTO } from "../models/primary.identifier.dto";
import { ReturnedLoanEventControllerService } from "./returned-loan-event.controller.service";
import {
  ReturnedLoanEventSaveVersionService,
  ReturnedLoanEventService,
} from "../../services";
import { ReturnedLoanEventStatus } from "@sims/sims-db";
import { CustomNamedError } from "@sims/utilities";
import {
  INVALID_RETURNED_LOAN_VERSION_DATA,
  RETURNED_LOAN_EVENT_NOT_FOUND,
  RETURNED_LOAN_EVENT_OUTDATED,
} from "../../constants";
import { getUserFullName } from "../../utilities";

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
    private readonly returnedLoanEventSaveVersionService: ReturnedLoanEventSaveVersionService,
    private readonly returnedLoanEventControllerService: ReturnedLoanEventControllerService,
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
        returnReason:
          this.returnedLoanEventControllerService.getReturnReasonLookupValue(
            returnedLoanEvent.returnReason,
          ),
      })),
    };
  }

  /**
   * Search returned loan events based on the provided criteria.
   * @param paginationOptions search criteria and pagination options.
   * @returns paginated search results for returned loan events.
   */
  @Roles(Role.AESTFinance)
  @Post("search")
  async searchReturnedLoanEvents(
    @Body() paginationOptions: ReturnedLoanSearchPaginationOptionsAPIInDTO,
  ): Promise<PaginatedResultsAPIOutDTO<ReturnedLoanEventSearchAPIOutDTO>> {
    // if (
    //   !!paginationOptions.sin ||
    //   !!paginationOptions.lastName ||
    //   !!paginationOptions.dateOfBirth
    // ) {
    //   throw new BadRequestException(
    //     "At least one search criteria (SIN, last name, or date of birth) must be provided.",
    //   );
    // }
    const returnedLoanEvents =
      await this.returnedLoanEventService.searchReturnedLoanEvents(
        paginationOptions,
      );
    return {
      count: returnedLoanEvents.count,
      results: returnedLoanEvents.results.map((returnedLoanEvent) => ({
        id: returnedLoanEvent.id,
        statusUpdatedDate: returnedLoanEvent.eventStatusUpdatedOn,
        firstName: returnedLoanEvent.firstName,
        lastName: returnedLoanEvent.lastName,
        sin: returnedLoanEvent.sin,
        dateOfBirth: returnedLoanEvent.dateOfBirth,
        returnReason:
          this.returnedLoanEventControllerService.getReturnReasonLookupValue(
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
      addressEffectiveDate: returnedLoanEvent.addressEffectiveDate ?? undefined,
      addressEndDate: returnedLoanEvent.addressEndDate ?? undefined,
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
      consolidationDate: returnedLoanEvent.consolidationDate ?? undefined,
      eventDate: returnedLoanEvent.eventDate,
      acknowledgmentDate: returnedLoanEvent.acknowledgmentDate ?? undefined,
      calculatedLimitationStartDate:
        returnedLoanEvent.calculatedLimitationStartDate,
      reviewThresholdDate: returnedLoanEvent.reviewThresholdDate,
      originalDueDate: returnedLoanEvent.originalDueDate,
      studyEndMonth: returnedLoanEvent.studyEndMonth,
      originalBalance: returnedLoanEvent.originalBalance,
      totalPrincipalOutstanding: returnedLoanEvent.totalPrincipalOutstanding,
      accruedInterest: returnedLoanEvent.accruedInterest,
      totalReturnedAmount: returnedLoanEvent.totalReturnedAmount,
      interestOwingFromDate:
        returnedLoanEvent.interestOwingFromDate ?? undefined,
      interestOwingToDate: returnedLoanEvent.interestOwingToDate ?? undefined,
      interestRateType: returnedLoanEvent.interestRateType,
      fixedInterestRate: returnedLoanEvent.fixedInterestRate,
      variableInterestSpread: returnedLoanEvent.variableInterestSpread,
      reviewNoteDescription: returnedLoanEvent.reviewNote?.description,
      statusUpdatedDate: returnedLoanEvent.eventStatusUpdatedOn,
      statusUpdatedBy: getUserFullName(returnedLoanEvent.eventStatusUpdatedBy),
      previousVersions: returnedLoanEvent.parentEvent.versions.map(
        (version) => ({
          id: version.id,
          returnReason:
            this.returnedLoanEventControllerService.getReturnReasonLookupValue(
              version.returnReason,
            ),
          statusUpdatedDate: version.eventStatusUpdatedOn,
          statusUpdatedBy: getUserFullName(version.eventStatusUpdatedBy),
        }),
      ),
    };
  }

  /**
   * Saves a new version of a returned loan event, marking the
   * existing version as edited.
   * @param id ID of the returned loan event version to be replaced.
   * @param payload returned loan event details for the new version.
   * @param userToken token of the user saving the new version.
   * @returns ID of the new returned loan event version with the updated details.
   */
  @ApiBadRequestResponse({
    description:
      "Invalid return reason, gender, province or other country provided.",
  })
  @ApiNotFoundResponse({ description: "Returned loan event not found." })
  @ApiUnprocessableEntityResponse({
    description:
      "A new version cannot be created for the returned loan event in its current status " +
      "or the returned loan event was changed by another process.",
  })
  @Roles(Role.AESTFinanceEditReturnedLoan)
  @Post(":id/save-version")
  async saveVersion(
    @Param("id", ParseIntPipe) id: number,
    @Body() payload: SaveReturnedLoanVersionAPIInDTO,
    @UserToken() userToken: IUserToken,
  ): Promise<PrimaryIdentifierAPIOutDTO> {
    try {
      const updatedVersion =
        await this.returnedLoanEventSaveVersionService.saveVersion(
          id,
          payload,
          userToken.userId,
        );
      return { id: updatedVersion.id };
    } catch (error: unknown) {
      if (error instanceof CustomNamedError) {
        switch (error.name) {
          case RETURNED_LOAN_EVENT_NOT_FOUND:
            throw new NotFoundException(error.message);
          case INVALID_RETURNED_LOAN_VERSION_DATA:
            throw new BadRequestException(error.message);
          case RETURNED_LOAN_EVENT_OUTDATED:
            throw new UnprocessableEntityException(
              new ApiProcessError(error.message, error.name),
            );
        }
      }
      throw error;
    }
  }
}

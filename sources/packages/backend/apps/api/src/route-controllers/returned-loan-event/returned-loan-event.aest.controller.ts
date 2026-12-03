import { Controller, Get, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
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
import { ReturnedLoanEventSummaryAPIOutDTO } from "./models/returned-loan-event.dto";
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
  @Roles(Role.AESTReturnedLoanEvent)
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
        dateReceived: returnedLoanEvent.createdAt,
        firstName: returnedLoanEvent.firstName,
        lastName: returnedLoanEvent.lastName,
        sin: returnedLoanEvent.sin,
        dateOfBirth: returnedLoanEvent.dateOfBirth,
        returnReason:
          this.systemLookupConfigurationService.getSystemLookup(
            SystemLookupCategory.ReturnedLoanReasons,
            returnedLoanEvent.returnReason,
          )?.lookupValue ?? returnedLoanEvent.returnReason,
      })),
    };
  }
}

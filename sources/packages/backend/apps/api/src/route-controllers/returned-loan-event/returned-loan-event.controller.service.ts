import { Injectable } from "@nestjs/common";
import { SystemLookupCategory } from "@sims/sims-db";
import { SystemLookupConfigurationService } from "@sims/services/system-lookup-configuration";

/**
 * Service/Provider for returned loan event controllers to wrap the common methods.
 */
@Injectable()
export class ReturnedLoanEventControllerService {
  constructor(
    private readonly systemLookupConfigurationService: SystemLookupConfigurationService,
  ) {}

  /**
   * Gets the lookup value of a return reason.
   * @param returnReason return reason lookup key.
   * @returns return reason lookup value, or the key when the lookup is not found.
   */
  getReturnReasonLookupValue(returnReason: string): string {
    return (
      this.systemLookupConfigurationService.getSystemLookup(
        SystemLookupCategory.ReturnedLoanReasons,
        returnReason,
      )?.lookupValue ?? returnReason
    );
  }
}

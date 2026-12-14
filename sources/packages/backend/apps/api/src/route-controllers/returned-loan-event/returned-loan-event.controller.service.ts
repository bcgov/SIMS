import { BadRequestException, Injectable } from "@nestjs/common";
import {
  RETURNED_LOAN_COUNTRY_CANADA,
  SystemLookupCategory,
} from "@sims/sims-db";
import { SystemLookupConfigurationService } from "@sims/services/system-lookup-configuration";
import { SaveReturnedLoanVersionAPIInDTO } from "./models/returned-loan-event.dto";

/**
 * Service/Provider for returned loan event controllers to wrap the common methods.
 */
@Injectable()
export class ReturnedLoanEventControllerService {
  constructor(
    private readonly systemLookupConfigurationService: SystemLookupConfigurationService,
  ) {}

  /**
   * Validates the returned loan event data used to save a new version.
   * - Return reason and gender must be valid lookup values.
   * - Province must be a valid lookup value when the country is Canada.
   * - Other country must not be Canada.
   * @param version returned loan event details to be validated.
   * @throws BadRequestException when any of the data is invalid.
   */
  validateSaveVersionData(
    version: Pick<
      SaveReturnedLoanVersionAPIInDTO,
      "returnReason" | "gender" | "country" | "provinceCode" | "otherCountry"
    >,
  ): void {
    const validationErrors: string[] = [];
    const isValidReturnReason =
      this.systemLookupConfigurationService.isValidSystemLookup(
        SystemLookupCategory.ReturnedLoanReasons,
        version.returnReason,
      );
    if (!isValidReturnReason) {
      validationErrors.push(`Invalid return reason ${version.returnReason}`);
    }
    const isValidGender =
      this.systemLookupConfigurationService.isValidSystemLookup(
        SystemLookupCategory.ReturnedLoanCustomerGender,
        version.gender,
      );
    if (!isValidGender) {
      validationErrors.push(`Invalid gender ${version.gender}`);
    }
    if (version.country === RETURNED_LOAN_COUNTRY_CANADA) {
      const isValidProvince =
        this.systemLookupConfigurationService.isValidSystemLookup(
          SystemLookupCategory.Province,
          version.provinceCode,
        );
      if (!isValidProvince) {
        validationErrors.push(`Invalid province ${version.provinceCode}`);
      }
    }
    if (
      version.otherCountry?.trim().toUpperCase() ===
      RETURNED_LOAN_COUNTRY_CANADA
    ) {
      validationErrors.push("Other country cannot be Canada");
    }
    if (validationErrors.length) {
      throw new BadRequestException(
        `Validation error(s) found on returned loan event request: ${validationErrors.join(", ")}.`,
      );
    }
  }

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

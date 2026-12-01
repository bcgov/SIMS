import { Injectable } from "@nestjs/common";
import { SystemLookupCategory } from "@sims/sims-db";
import { SupplementaryDataSystemLookupBaseLoader } from ".";
import { KnownSupplementaryDataKey } from "../form-submission.models";

/**
 * Loads the BC Loan Forgiveness employer categories from the system lookup configurations.
 */
@Injectable()
export class SupplementaryDataBCLFEmployerCategories extends SupplementaryDataSystemLookupBaseLoader<KnownSupplementaryDataKey.BCLFEmployerCategories> {
  get dataKey(): KnownSupplementaryDataKey.BCLFEmployerCategories {
    return KnownSupplementaryDataKey.BCLFEmployerCategories;
  }

  protected get lookupCategory(): SystemLookupCategory {
    return SystemLookupCategory.BCLFEmployerCategory;
  }
}

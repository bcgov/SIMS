import { Injectable } from "@nestjs/common";
import { SystemLookupCategory } from "@sims/sims-db";
import { SupplementaryDataSystemLookupBaseLoader } from ".";
import { KnownSupplementaryDataKey } from "../form-submission.models";

/**
 * Loads the BC Loan Forgiveness occupations eligible when working with children from the system lookup configurations.
 */
@Injectable()
export class SupplementaryDataBCLFWorksWithChildrenOccupations extends SupplementaryDataSystemLookupBaseLoader<KnownSupplementaryDataKey.BCLFWorksWithChildrenOccupations> {
  get dataKey(): KnownSupplementaryDataKey.BCLFWorksWithChildrenOccupations {
    return KnownSupplementaryDataKey.BCLFWorksWithChildrenOccupations;
  }

  protected get lookupCategory(): SystemLookupCategory {
    return SystemLookupCategory.BCLFWorksWithChildrenOccupation;
  }
}

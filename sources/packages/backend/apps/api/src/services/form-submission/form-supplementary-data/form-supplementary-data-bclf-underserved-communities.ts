import { Injectable } from "@nestjs/common";
import { SystemLookupCategory } from "@sims/sims-db";
import { SupplementaryDataSystemLookupBaseLoader } from ".";
import { KnownSupplementaryDataKey } from "../form-submission.models";

/**
 * Loads the BC Loan Forgiveness underserved communities from the system lookup configurations.
 */
@Injectable()
export class SupplementaryDataBCLFUnderservedCommunities extends SupplementaryDataSystemLookupBaseLoader<KnownSupplementaryDataKey.BCLFUnderservedCommunities> {
  get dataKey(): KnownSupplementaryDataKey.BCLFUnderservedCommunities {
    return KnownSupplementaryDataKey.BCLFUnderservedCommunities;
  }

  protected get lookupCategory(): SystemLookupCategory {
    return SystemLookupCategory.BCLFUnderservedCommunity;
  }
}

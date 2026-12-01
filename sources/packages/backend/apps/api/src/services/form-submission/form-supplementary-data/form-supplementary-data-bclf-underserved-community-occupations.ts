import { Injectable } from "@nestjs/common";
import { SystemLookupCategory } from "@sims/sims-db";
import { SupplementaryDataSystemLookupBaseLoader } from ".";
import { KnownSupplementaryDataKey } from "../form-submission.models";

/**
 * Loads the BC Loan Forgiveness occupations eligible when working in underserved communities from the system lookup configurations.
 */
@Injectable()
export class SupplementaryDataBCLFUnderservedCommunityOccupations extends SupplementaryDataSystemLookupBaseLoader<KnownSupplementaryDataKey.BCLFUnderservedCommunityOccupations> {
  get dataKey(): KnownSupplementaryDataKey.BCLFUnderservedCommunityOccupations {
    return KnownSupplementaryDataKey.BCLFUnderservedCommunityOccupations;
  }

  protected get lookupCategory(): SystemLookupCategory {
    return SystemLookupCategory.BCLFUnderservedCommunityOccupation;
  }
}

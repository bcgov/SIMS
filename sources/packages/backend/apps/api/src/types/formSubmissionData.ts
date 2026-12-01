export interface Parent {
  id: number;
  fullName: string;
}

export interface ApplicationWithdrawal {
  applicationNumber: string;
  scholasticStandingId: number;
}

/**
 * System lookup entry, as loaded by the supplementary data loaders.
 */
export interface SystemLookupEntry {
  lookupKey: string;
  lookupValue: string;
}

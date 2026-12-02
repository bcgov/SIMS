import { RestrictionCode } from "@sims/services";

/**
 * Metadata for notification.
 */
export interface NotificationMetadata {
  disbursementId?: number;
  applicationNumber?: string;
  parentApplicationId?: number;
  assessmentId?: number;
  restrictionCode?: RestrictionCode;
}

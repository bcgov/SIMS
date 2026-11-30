/**
 * Metadata for notification.
 */
export interface NotificationMetadata {
  disbursementId?: number;
  applicationNumber?: string;
  parentApplicationId?: number;
  assessmentId?: number;
  /**
   * Restriction code that originated the notification. Kept as a string to avoid
   * the entities depending on the services layer, which owns the RestrictionCode enum.
   */
  restrictionCode?: string;
}

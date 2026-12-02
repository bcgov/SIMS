/**
 * Result of checking if a notification should be created.
 * When shouldCreateNotification is false, additionalInfo is not present.
 * When shouldCreateNotification is true, additionalInfo is included if needed.
 */
export type NotificationCheckResult<T> = {
  shouldCreateNotification: boolean;
  additionalInfo?: T;
};

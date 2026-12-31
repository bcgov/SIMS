/**
 * Queue details used to register the queues on the dashboard
 * and to expose them for metrics.
 */
export interface QueueModel {
  /**
   * Queue name.
   */
  name: string;
  /**
   * Indicates if the queue must be exposed as read-only in the dashboard.
   */
  dashboardReadonly: boolean;
  /**
   * Indicates if the queue is active.
   */
  isActive: boolean;
  /**
   * Indicates if the queue is a scheduler.
   */
  isScheduler: boolean;
}

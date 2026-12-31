import { DefaultJobOptions, RepeatOptions } from "bullmq";

/**
 * Queue configurations.
 */
export interface QueueConfigurationDetails {
  /**
   * Readonly dashboard parameter for the queues in the bull board.
   */
  dashboardReadonly: boolean;
  /**
   * Default job options for the queue.
   */
  defaultJobOptions: DefaultJobOptions;
  /**
   * Job data for the queue, used as the data for the scheduled jobs
   * (e.g. polling limits, rate limits, or batch sizes).
   */
  jobData?: unknown;
  /**
   * Repeat options for the queue.
   */
  repeatOptions?: Omit<RepeatOptions, "key">;
}

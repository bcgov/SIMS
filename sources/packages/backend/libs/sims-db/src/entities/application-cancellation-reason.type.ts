/**
 * Reasons an application was cancelled.
 */
export enum ApplicationCancellationReason {
  /**
   * The student cancelled the application.
   */
  StudentCancelled = "Student cancelled",
  /**
   * The ministry cancelled the application.
   */
  MinistryCancelled = "Ministry cancelled",
  /**
   * The application was cancelled during an offering change.
   */
  MassOfferingChange = "Mass offering change",
}

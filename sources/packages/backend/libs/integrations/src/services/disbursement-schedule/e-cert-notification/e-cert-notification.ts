import { EntityManager } from "typeorm";
import { EligibleECertDisbursement } from "../disbursement-schedule.models";
import { ProcessSummary } from "@sims/utilities/logger";
import { Notification, NotificationMessageType } from "@sims/sims-db";
import { CustomNamedError } from "@sims/utilities";
import { NOTIFICATION_MISSING_EMAIL_CONTACTS } from "@sims/services/constants";

/**
 * Result of checking if a notification should be created.
 * When shouldCreateNotification is false, additionalInfo is not present.
 * When shouldCreateNotification is true, additionalInfo is included.
 */
type NotificationCheckResult<T> =
  | { shouldCreateNotification: false }
  | { shouldCreateNotification: true; additionalInfo?: T };

/**
 * Provides a basic structure for creating and
 * sending notifications related to e-Cert disbursements.
 */
export abstract class ECertNotification {
  /**
   * Initializes a new instance of {@link ECertNotification}.
   * @param notificationName friendly name of the notification for logging
   * @param notificationMessageType type of the notification message.
   */
  protected constructor(
    private readonly notificationName: string,
    protected readonly notificationMessageType: NotificationMessageType,
  ) {}

  /**
   * Determines if a notification should be created and returns any additional information needed.
   * This method must be implemented by derived classes.
   * @param eCertDisbursement eligible disbursement to be potentially added to an e-Cert.
   * @param entityManager entity manager to execute in transaction.
   * @returns object indicating whether to create notification and any additional info required; additional info can be of any type.
   */
  protected abstract shouldCreateNotification<T = unknown>(
    eCertDisbursement: EligibleECertDisbursement,
    entityManager: EntityManager,
  ): Promise<NotificationCheckResult<T>>;

  /**
   * Creates a notification for the given e-Cert disbursement.
   * This method must be implemented by derived classes.
   * @param eCertDisbursement eligible disbursement to be potentially added to an e-Cert.
   * @param entityManager entity manager to execute in transaction.
   * @param additionalInfo additional information required to create the notification; can be any type as defined by the subclass.
   */
  protected abstract createNotification(
    eCertDisbursement: EligibleECertDisbursement,
    entityManager: EntityManager,
    additionalInfo?: unknown,
  ): Promise<void>;

  /**
   * Get existing notification of the specified type for the given e-Cert disbursement.
   * @param eCertDisbursement eligible disbursement to be potentially added to an e-Cert.
   * @param entityManager entity manager to execute in transaction.
   * @returns true if the notification exists, false otherwise.
   */
  protected async getExistingDisbursementNotification(
    eCertDisbursement: EligibleECertDisbursement,
    entityManager: EntityManager,
  ): Promise<boolean> {
    return entityManager.getRepository(Notification).exists({
      where: {
        notificationMessage: {
          id: this.notificationMessageType,
        },
        metadata: {
          disbursementId: eCertDisbursement.disbursement.id,
        },
      },
    });
  }

  /**
   * Creates a notification defined by {@link createNotification} if the requirements
   * defined by {@link shouldCreateNotification} are met.
   * @param eCertDisbursement eligible disbursement to be potentially added to an e-Cert.
   * @param entityManager entity manager to execute in transaction.
   * @param log cumulative log summary.
   * @returns true if the notification is created, false otherwise.
   */
  async notify(
    eCertDisbursement: EligibleECertDisbursement,
    entityManager: EntityManager,
    log: ProcessSummary,
  ): Promise<boolean> {
    const notificationLog = new ProcessSummary();
    log.children(notificationLog);
    const { shouldCreateNotification, additionalInfo } =
      await this.shouldCreateNotification(eCertDisbursement, entityManager);
    if (!shouldCreateNotification) {
      notificationLog.info(
        `${this.notificationName} notification should not be created at this moment for disbursement ID ${eCertDisbursement.disbursement.id}.`,
      );
      return false;
    }
    try {
      await this.createNotification(
        eCertDisbursement,
        entityManager,
        additionalInfo,
      );
    } catch (error: unknown) {
      // Log process summary warning to create alerts when email contacts are missing for the notification
      // without failing the entire process.
      if (
        error instanceof CustomNamedError &&
        error.name === NOTIFICATION_MISSING_EMAIL_CONTACTS
      ) {
        notificationLog.warn(
          `${this.notificationName} notification cannot be created: ${error.message}`,
        );
        return false;
      }
      throw error;
    }
    notificationLog.info(
      `${this.notificationName} notification created for disbursement ID ${eCertDisbursement.disbursement.id}.`,
    );
    return true;
  }
}

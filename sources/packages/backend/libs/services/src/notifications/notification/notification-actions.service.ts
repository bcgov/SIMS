import { Injectable } from "@nestjs/common";
import { NotificationMessage, NotificationMessageType } from "@sims/sims-db";
import {
  base64Encode,
  CustomNamedError,
  getDateOnlyFormat,
  getPCTDateTime,
  getPCTDateTimeWithTimezone,
} from "@sims/utilities";
import { EntityManager } from "typeorm";
import { NotificationMessageService } from "../notification-message/notification-message.service";
import { NotificationEmailMessage } from "./gc-notify.model";
import {
  StudentRestrictionAddedNotification,
  MinistryStudentFileUploadNotification,
  MSFAACancellationNotification,
  StudentFileUploadNotification,
  StudentNotification,
  ECEResponseFileProcessingNotification,
  ApplicationOfferingChangeRequestInProgressWithStudentNotification,
  ApplicationOfferingChangeRequestCompleteNotification,
  LegacyRestrictionAddedNotification,
  DisbursementBlockedNotification,
  ApplicationExceptionRequestNotification,
  ApplicationEditedTooManyTimesNotification,
  StudentSubmittedChangeRequestNotification,
  InstitutionRequestsDesignationNotification,
  StudentRequestsBasicBCeIDAccountNotification,
  InstitutionAddsPendingOfferingNotification,
  InstitutionAddsPendingProgramNotification,
  ApplicationOfferingChangeRequestApprovedByStudentNotification,
  PartialStudentMatchNotification,
  ECertFeedbackFileErrorNotification,
  DailyDisbursementReportProcessingNotification,
  SupportingUserInformationNotification,
  StudentPDPPDNotification,
  StudentSecondDisbursementNotification,
  ParentInformationRequiredFromParentNotification,
  ParentInformationRequiredFromStudentNotification,
  ScholasticStandingReversalNotification,
  StudentCOERequiredNearEndDateNotification,
  MinistryFormSubmittedNotification,
  MinistryStudentAppealNotification,
  MinistryFileProcessingIssueNotification,
  SaveNotificationModel,
  StudentAcceptAssessmentReminderNotification,
  EmailNotification,
  InstitutionRestrictionBlockingApplicationNotification,
  StudentApplicationCancelledByMinistryNotification,
} from "./notification.model";
import { NotificationService } from "./notification.service";
import { LoggerService } from "@sims/utilities/logger";
import { ECE_RESPONSE_ATTACHMENT_FILE_NAME } from "@sims/integrations/constants";
import { SystemUsersService } from "@sims/services/system-users";
import { NotificationMetadata } from "@sims/sims-db/entities/notification-metadata.type";
import { NOTIFICATION_MISSING_EMAIL_CONTACTS } from "@sims/services/constants";

@Injectable()
export class NotificationActionsService {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly notificationMessageService: NotificationMessageService,
    private readonly systemUsersService: SystemUsersService,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Creates a notification when a student uploads documents
   * and submits it in the file uploader screen.
   * @param notification input parameters to generate the notification.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager optional repository that can be provided, for instance,
   * to execute the command as part of an existing transaction. If not provided
   * the local repository will be used instead.
   */
  async saveFileUploadNotification(
    notification: StudentFileUploadNotification,
    auditUserId: number,
    entityManager?: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.StudentFileUpload,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.StudentFileUpload,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          givenNames: notification.firstName ?? "",
          lastName: notification.lastName,
          birthDate: getDateOnlyFormat(notification.birthDate),
          applicationNumber: notification.applicationNumber,
          studentEmail: notification.email,
          documentPurpose: notification.documentPurpose,
          dateTime: getPCTDateTimeWithTimezone(),
          fileNames: notification.fileNames,
        },
      },
    }));

    // Save notification into notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Creates a notification when the Ministry uploads a file to student account.
   * @param notification input parameters to generate the notification.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager optional repository that can be provided, for instance,
   * to execute the command as part of an existing transaction. If not provided
   * the local repository will be used instead.
   */
  async saveMinistryFileUploadNotification(
    notification: MinistryStudentFileUploadNotification,
    auditUserId: number,
    entityManager?: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.MinistryFileUpload,
      );

    const notificationToSend = {
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.MinistryFileUpload,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.firstName ?? "",
          lastName: notification.lastName,
          date: getPCTDateTimeWithTimezone(),
        },
      },
    };

    // Save notification into notification table.
    await this.notificationService.saveNotifications(
      [notificationToSend],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Creates a notification when there is a partial match for a student account.
   * @param notification input parameters to generate the notification.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager optional repository that can be provided, for instance,
   * to execute the command as part of an existing transaction. If not provided
   * the local repository will be used instead.
   */
  async savePartialStudentMatchNotification(
    notification: PartialStudentMatchNotification,
    auditUserId: number,
    entityManager?: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.PartialStudentMatchNotification,
      );
    if (!emailContacts?.length) {
      return;
    }

    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      notifyTemplateId,
      messageType: NotificationMessageType.PartialStudentMatchNotification,
      messagePayload: {
        template_id: templateId,
        email_address: emailContact,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          birthDate: getDateOnlyFormat(notification.birthDate),
          matchTime: getPCTDateTimeWithTimezone(),
          studentEmail: notification.studentEmail,
          matches: notification.matches,
        },
      },
    }));

    // Save notification into notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Creates a notification when an MSFAA record gets cancelled.
   * @param notification input parameters to generate the notification.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager optional entity manager to execute in transaction.
   */
  async saveMSFAACancellationNotification(
    notification: MSFAACancellationNotification,
    auditUserId: number,
    entityManager?: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.MSFAACancellation,
      );

    const messagePayload: NotificationEmailMessage = {
      email_address: notification.toAddress,
      template_id: templateId,
      personalisation: {
        givenNames: notification.givenNames ?? "",
        lastName: notification.lastName,
      },
    };

    const notificationToSend = {
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.MSFAACancellation,
      messagePayload: messagePayload,
    };

    // Save notification into notification table.
    await this.notificationService.saveNotifications(
      [notificationToSend],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Creates a notification when an Offering Change Request is inprogress with the student.
   * @param notification input parameters to generate the notification.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager optional entity manager to execute in transaction.
   */
  async saveApplicationOfferingChangeRequestInProgressWithStudentNotification(
    notification: ApplicationOfferingChangeRequestInProgressWithStudentNotification,
    auditUserId: number,
    entityManager?: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.ApplicationOfferingChangeRequestInProgressWithStudent,
      );
    const messagePayload: NotificationEmailMessage = {
      email_address: notification.toAddress,
      template_id: templateId,
      personalisation: {
        givenNames: notification.givenNames ?? "",
        lastName: notification.lastName,
      },
    };
    const notificationToSend = {
      userId: notification.userId,
      notifyTemplateId,
      messageType:
        NotificationMessageType.ApplicationOfferingChangeRequestInProgressWithStudent,
      messagePayload: messagePayload,
    };
    // Save notification into notification table.
    await this.notificationService.saveNotifications(
      [notificationToSend],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Creates a notification when an Application Offering Change Request is completed by the ministry.
   * @param notification input parameters to generate the notification.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager optional entity manager to execute in transaction.
   */
  async saveApplicationOfferingChangeRequestCompleteNotification(
    notification: ApplicationOfferingChangeRequestCompleteNotification,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.ApplicationOfferingChangeRequestCompletedByMinistry,
      );
    const messagePayload: NotificationEmailMessage = {
      email_address: notification.toAddress,
      template_id: templateId,
      personalisation: {
        givenNames: notification.givenNames ?? "",
        lastName: notification.lastName,
      },
    };
    const notificationToSend = {
      userId: notification.userId,
      notifyTemplateId,
      messageType:
        NotificationMessageType.ApplicationOfferingChangeRequestCompletedByMinistry,
      messagePayload: messagePayload,
    };
    // Save notification into notification table.
    await this.notificationService.saveNotifications(
      [notificationToSend],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Creates a new notification when a new restriction is added to the student account.
   * @param notifications notifications information.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveStudentRestrictionAddedNotification(
    notifications: StudentRestrictionAddedNotification[],
    auditUserId: number,
    entityManager?: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.StudentRestrictionAdded,
      );
    const notificationsToSend = notifications.map((notification) => ({
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.StudentRestrictionAdded,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          date: getPCTDateTimeWithTimezone(),
        },
      },
    }));

    // Save notification into notification table.
    await this.notificationService.saveNotifications(
      notificationsToSend,
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Creates a new ministry notification for each student when a legacy restriction is added to their account.
   * @param notifications notifications information.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveLegacyRestrictionAddedNotification(
    notifications: LegacyRestrictionAddedNotification[],
    auditUserId: number,
    entityManager?: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.LegacyRestrictionAdded,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = [];
    emailContacts.forEach((emailContact) => {
      const notificationsToSend = notifications.map((notification) => ({
        userId: notification.userId,
        notifyTemplateId,
        messageType: NotificationMessageType.LegacyRestrictionAdded,
        messagePayload: {
          email_address: emailContact,
          template_id: templateId,
          personalisation: {
            givenNames: notification.firstName ?? "",
            lastName: notification.lastName,
            studentEmail: notification.email,
            birthDate: getDateOnlyFormat(notification.birthDate),
            dateTime: getPCTDateTimeWithTimezone(),
          },
        },
      }));
      ministryNotificationsToSend.push(...notificationsToSend);
    });
    // Save notification into notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Create exception complete notification to notify
   * student when an application exception is completed by ministry.
   * @param notification notification details.
   * @param auditUserId user who completes the exception.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveExceptionCompleteNotification(
    notification: StudentNotification,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.MinistryCompletesException,
      );

    const exceptionCompleteNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.MinistryCompletesException,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          date: getPCTDateTimeWithTimezone(),
        },
      },
    };

    await this.notificationService.saveNotifications(
      [exceptionCompleteNotification],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Sends a workflow-triggered email notification to the provided recipients.
   * The GC Notify template is resolved from the notification message, which is
   * expected to be previously seeded, otherwise an error is raised. The
   * personalisation is provided already resolved by the caller and sent as is.
   * The same method addresses both student and Ministry notifications, the
   * difference being the recipients and whether the notification is associated
   * with a specific user.
   * @param notification notification details.
   * @param notificationMessage notification message that provides the template.
   * @param entityManager entity manager to execute in transaction.
   * @param options notification options.
   * - `metadata` skips creation if a notification for the same message already
   * exists matching the provided criteria, preventing duplicate emails. It
   * allows the uniqueness of the notification to be defined dynamically by the
   * workflow (e.g. `parentApplicationId` results in once per application). When
   * not provided, a single notification is allowed for the message type combined
   * with no metadata, still preventing duplicate emails.
   */
  async saveEmailNotification(
    notification: EmailNotification,
    notificationMessage: NotificationMessage,
    entityManager: EntityManager,
    options?: {
      metadata?: NotificationMetadata;
    },
  ): Promise<void> {
    const messageType = notificationMessage.id;
    // The metadata is provided by the workflow and defines the uniqueness
    // scope used to prevent duplicate emails (e.g. `parentApplicationId` sends
    // the notification once per application).
    const metadata = options?.metadata;
    const notificationExists =
      await this.notificationService.checkNotificationExists(
        messageType,
        metadata,
        entityManager,
      );
    if (notificationExists) {
      return;
    }
    const notificationsToSend = notification.emailRecipients.map(
      (emailRecipient) => ({
        userId: notification.userId,
        notifyTemplateId: notificationMessage.notifyTemplateId,
        messageType,
        messagePayload: {
          email_address: emailRecipient,
          template_id: notificationMessage.templateId,
          personalisation: notification.personalisation ?? {},
        },
        metadata,
      }),
    );
    await this.notificationService.saveNotifications(
      notificationsToSend,
      this.systemUsersService.systemUser.id,
      { entityManager },
    );
  }

  /**
   * Create institution report change notification to notify student
   * when institution reports a change to their application.
   * @param notification notification details.
   * @param auditUserId user who reports the change.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveInstitutionReportChangeNotification(
    notification: StudentNotification,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.InstitutionReportsChange,
      );

    const institutionReportChangeNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.InstitutionReportsChange,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          date: getPCTDateTimeWithTimezone(),
        },
      },
    };

    await this.notificationService.saveNotifications(
      [institutionReportChangeNotification],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Create institution complete PIR notification to notify student
   * when institution completes PIR to their application.
   * @param notification notification details.
   * @param auditUserId user who completes PIR.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveInstitutionCompletePIRNotification(
    notification: StudentNotification,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.InstitutionCompletesPIR,
      );

    const institutionCompletePIRNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.InstitutionCompletesPIR,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          date: getPCTDateTimeWithTimezone(),
        },
      },
    };

    await this.notificationService.saveNotifications(
      [institutionCompletePIRNotification],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Creates a student notification when the Ministry cancels an application.
   * @param notification Notification details for the email.
   * @param auditUserId Ministry user who cancelled the application.
   * @param entityManager Entity manager to save the notification in the transaction.
   */
  async saveStudentApplicationCancelledByMinistryNotification(
    notification: StudentApplicationCancelledByMinistryNotification,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.StudentApplicationCancelledByMinistry,
        { entityManager },
      );
    const applicationCancelledNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType:
        NotificationMessageType.StudentApplicationCancelledByMinistry,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames,
          lastName: notification.lastName,
          applicationNumber: notification.applicationNumber,
        },
      },
    };
    await this.notificationService.saveNotifications(
      [applicationCancelledNotification],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Create institution confirm COE notification to notify student
   * when institution confirms a COE to their application.
   * @param notification notification details.
   * @param auditUserId user who confirms COE.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveInstitutionCompletesCOENotification(
    notification: StudentNotification,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.InstitutionCompletesCOE,
      );

    const institutionConfirmCOENotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.InstitutionCompletesCOE,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          date: getPCTDateTimeWithTimezone(),
        },
      },
    };

    await this.notificationService.saveNotifications(
      [institutionConfirmCOENotification],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Create assessment ready for student confirmation notification to notify student
   * when workflow update the NOA approval status.
   * @param notification notification details.
   * @param auditUserId user who updates NOA approval status.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveAssessmentReadyForConfirmationNotification(
    notification: StudentNotification,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.AssessmentReadyForConfirmation,
        { entityManager },
      );
    const assessmentReadyNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.AssessmentReadyForConfirmation,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          date: getPCTDateTimeWithTimezone(),
        },
      },
    };
    await this.notificationService.saveNotifications(
      [assessmentReadyNotification],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Create SIN Validation complete notification for student.
   * @param notification notification details.
   * @param auditUserId user who updates SIN validation status.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveSINCompleteNotification(
    notification: StudentNotification,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.SINValidationComplete,
        { entityManager },
      );
    const sinCompleteNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.SINValidationComplete,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          date: getPCTDateTimeWithTimezone(),
        },
      },
    };
    await this.notificationService.saveNotifications(
      [sinCompleteNotification],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Create ECE Response file processing notifications.
   * Currently multiple notifications are created as integration contacts
   * can be multiple.
   * TODO: Use email bulk send in GC Notify when bulk send email is available.
   * @param notification notification.
   */
  async saveECEResponseFileProcessingNotification(
    notification: ECEResponseFileProcessingNotification,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.ECEResponseFileProcessing,
      );
    const eceResponseFileProcessingNotifications = [];

    for (const integrationContact of notification.integrationContacts) {
      const messagePayload: NotificationEmailMessage = {
        email_address: integrationContact,
        template_id: templateId,
        personalisation: {
          date: getPCTDateTimeWithTimezone(),
          institutionCode: notification.institutionCode,
          fileParsingErrors: notification.fileParsingErrors,
          totalRecords: notification.totalRecords,
          totalRecordsSkipped: notification.totalRecordsSkipped,
          totalDisbursements: notification.totalDisbursements,
          disbursementsSuccessfullyProcessed:
            notification.disbursementsSuccessfullyProcessed,
          disbursementsSkipped: notification.disbursementsSkipped,
          duplicateDisbursements: notification.duplicateDisbursements,
          disbursementsFailedToProcess:
            notification.disbursementsFailedToProcess,
          application_file: {
            file: base64Encode(notification.attachmentFileContent),
            filename: ECE_RESPONSE_ATTACHMENT_FILE_NAME,
            sending_method: "attach",
            mimeType: "text/plain",
          },
        },
      };
      const eceResponseFileProcessingNotification = {
        notifyTemplateId,
        messageType: NotificationMessageType.ECEResponseFileProcessing,
        messagePayload: messagePayload,
      };
      eceResponseFileProcessingNotifications.push(
        eceResponseFileProcessingNotification,
      );
    }
    await this.notificationService.saveNotifications(
      eceResponseFileProcessingNotifications,
      auditUser.id,
    );
  }

  /**
   * Creates blocked disbursement notification for student.
   * @param notification notification details.
   * @param disbursementId disbursement id.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveDisbursementBlockedNotificationForStudent(
    notification: StudentNotification,
    disbursementId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.StudentNotificationDisbursementBlocked,
      );
    const notificationToSend = {
      userId: notification.userId,
      notifyTemplateId,
      messageType:
        NotificationMessageType.StudentNotificationDisbursementBlocked,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
        },
      },
      metadata: { disbursementId },
    };
    // Save notification to be sent to the student into the notification table.
    await this.notificationService.saveNotifications(
      [notificationToSend],
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates blocked disbursement notification for ministry.
   * @param notification notification details.
   * @param disbursementId disbursement id.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveDisbursementBlockedNotificationForMinistry(
    notification: DisbursementBlockedNotification,
    disbursementId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.MinistryNotificationDisbursementBlocked,
        { throwOnMissingEmailContacts: true },
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType:
        NotificationMessageType.MinistryNotificationDisbursementBlocked,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          birthDate: getDateOnlyFormat(notification.birthDate),
          studentEmail: notification.email,
          applicationNumber: notification.applicationNumber,
          dateTime: getPCTDateTimeWithTimezone(),
        },
      },
      metadata: { disbursementId },
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates application exception request notification for ministry.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveApplicationExceptionRequestNotification(
    notification: ApplicationExceptionRequestNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.ApplicationExceptionRequestNotification,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType:
        NotificationMessageType.ApplicationExceptionRequestNotification,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          birthDate: getDateOnlyFormat(notification.birthDate),
          studentEmail: notification.email,
          applicationNumber: notification.applicationNumber,
          dateTime: getPCTDateTimeWithTimezone(),
        },
      },
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates application edited too many times notification for the ministry.
   * @param notification notification details.
   * @param applicationNumber related application number.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveApplicationEditedTooManyTimesNotification(
    notification: ApplicationEditedTooManyTimesNotification,
    applicationNumber: string,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.ApplicationEditedTooManyTimesNotification,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType:
        NotificationMessageType.ApplicationEditedTooManyTimesNotification,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          birthDate: getDateOnlyFormat(notification.birthDate),
          studentEmail: notification.email,
          applicationNumber: notification.applicationNumber,
          dateTime: getPCTDateTimeWithTimezone(),
        },
      },
      metadata: { applicationNumber },
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates student requests basic bceid account notification for ministry.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveStudentRequestsBasicBCeIDAccountNotification(
    notification: StudentRequestsBasicBCeIDAccountNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.StudentRequestsBasicBCeIDAccountNotification,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType:
        NotificationMessageType.StudentRequestsBasicBCeIDAccountNotification,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          birthDate: getDateOnlyFormat(notification.birthDate),
          studentEmail: notification.email,
          dateTime: getPCTDateTimeWithTimezone(),
        },
      },
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates application offering change request approved by student notification for ministry.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveApplicationOfferingChangeApprovedByStudent(
    notification: ApplicationOfferingChangeRequestApprovedByStudentNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.ApplicationOfferingChangeRequestApprovedByStudentNotification,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType:
        NotificationMessageType.ApplicationOfferingChangeRequestApprovedByStudentNotification,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          birthDate: getDateOnlyFormat(notification.birthDate),
          studentEmail: notification.email,
          applicationNumber: notification.applicationNumber,
          dateTime: getPCTDateTimeWithTimezone(),
        },
      },
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates institution requests designation notification for ministry.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveInstitutionRequestsDesignationNotification(
    notification: InstitutionRequestsDesignationNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.InstitutionRequestsDesignationNotification,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType:
        NotificationMessageType.InstitutionRequestsDesignationNotification,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          institutionName: notification.institutionName,
          institutionOperatingName: notification.institutionOperatingName,
          institutionPrimaryEmail: notification.institutionPrimaryEmail,
          dateTime: getPCTDateTimeWithTimezone(),
        },
      },
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates institution adds pending program notification for ministry.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveInstitutionAddsPendingProgramNotification(
    notification: InstitutionAddsPendingProgramNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.InstitutionAddsPendingProgramNotification,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType:
        NotificationMessageType.InstitutionAddsPendingProgramNotification,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          institutionName: notification.institutionName,
          institutionOperatingName: notification.institutionOperatingName,
          institutionPrimaryEmail: notification.institutionPrimaryEmail,
          programName: notification.programName,
          dateTime: getPCTDateTimeWithTimezone(),
          email: notification.email,
        },
      },
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates institution adds pending offering notification for ministry.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveInstitutionAddsPendingOfferingNotification(
    notification: InstitutionAddsPendingOfferingNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.InstitutionAddsPendingOfferingNotification,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType:
        NotificationMessageType.InstitutionAddsPendingOfferingNotification,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          institutionName: notification.institutionName,
          institutionOperatingName: notification.institutionOperatingName,
          institutionLocationName: notification.institutionLocationName,
          programName: notification.programName,
          offeringName: notification.offeringName,
          institutionPrimaryEmail: notification.institutionPrimaryEmail,
          dateTime: getPCTDateTimeWithTimezone(),
          email: notification.email,
        },
      },
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Saves eCert Feedback File Error notification for ministry.
   * @param notification notification details.
   * @param metadata metadata related to the notification to be saved.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveECertFeedbackFileErrorNotification(
    notification: ECertFeedbackFileErrorNotification,
    metadata: NotificationMetadata,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.ECertFeedbackFileErrorNotification,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      notifyTemplateId,
      messageType: NotificationMessageType.ECertFeedbackFileErrorNotification,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          applicationNumber: notification.applicationNumber,
          documentNumber: notification.documentNumber,
          errorCodes: notification.errorCodes,
        },
      },
      metadata,
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates Provincial Daily Disbursement Report file processing notifications.
   * Currently multiple notifications are created as integration contacts
   * can be multiple.
   * @param notification notification details.
   */
  async saveProvincialDailyDisbursementReportProcessingNotification(
    notification: DailyDisbursementReportProcessingNotification,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.MinistryNotificationProvincialDailyDisbursementReceipt,
      );
    if (!emailContacts?.length) {
      return;
    }

    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType:
        NotificationMessageType.MinistryNotificationProvincialDailyDisbursementReceipt,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          application_file: {
            file: base64Encode(notification.attachmentFileContent),
            filename: notification.fileName,
            sending_method: "attach",
            mimeType: "text/csv",
          },
        },
      } as NotificationEmailMessage,
    }));

    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
    );
  }

  /**
   * Create supporting user information notification for student.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveSupportingUserInformationNotification(
    notification: SupportingUserInformationNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.SupportingUserInformationNotification,
      );
    const supportingUserInformationNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType:
        NotificationMessageType.SupportingUserInformationNotification,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          supportingUserType: notification.supportingUserType,
        },
      },
    };
    await this.notificationService.saveNotifications(
      [supportingUserInformationNotification],
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Create scholastic standing reversal notification for student.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveScholasticStandingReversalNotification(
    notification: ScholasticStandingReversalNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.ScholasticStandingReversalNotification,
      );
    const scholasticStandingReversalNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType:
        NotificationMessageType.ScholasticStandingReversalNotification,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          applicationNumber: notification.applicationNumber,
        },
      },
    };
    await this.notificationService.saveNotifications(
      [scholasticStandingReversalNotification],
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Create supporting user information notification for student
   * when parent declaration is required from parent.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveParentInformationRequiredFromParentNotification(
    notification: ParentInformationRequiredFromParentNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.ParentInformationRequiredFromParentNotification,
      );
    const supportingUserInformationNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType:
        NotificationMessageType.ParentInformationRequiredFromParentNotification,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          parentFullName: notification.parentFullName,
          applicationNumber: notification.applicationNumber,
          supportingUserType: notification.supportingUserType,
        },
      },
    };
    await this.notificationService.saveNotifications(
      [supportingUserInformationNotification],
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Create supporting user information notification for student
   * when parent declaration is required from student.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveParentInformationRequiredFromStudentNotification(
    notification: ParentInformationRequiredFromStudentNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.ParentInformationRequiredFromStudentNotification,
      );
    const supportingUserInformationNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType:
        NotificationMessageType.ParentInformationRequiredFromStudentNotification,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          parentFullName: notification.parentFullName,
          applicationNumber: notification.applicationNumber,
          supportingUserType: notification.supportingUserType,
        },
      },
    };
    await this.notificationService.saveNotifications(
      [supportingUserInformationNotification],
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Asserts the notification message details of a notification message.
   * @param notificationMessageTypeId id of the notification message.
   * @param options assert notification message options.
   * - `throwOnMissingEmailContacts` when set to true, throw an error if email contacts are missing. Default value is false.
   * @returns notification details of the notification message.
   */
  private async assertNotificationMessageDetails(
    notificationMessageTypeId: NotificationMessageType,
    options?: { throwOnMissingEmailContacts?: boolean },
  ): Promise<
    Pick<
      NotificationMessage,
      "templateId" | "notifyTemplateId" | "emailContacts"
    >
  > {
    const { templateId, notifyTemplateId, emailContacts } =
      await this.notificationMessageService.getNotificationMessageDetails(
        notificationMessageTypeId,
      );
    if (!emailContacts?.length) {
      const throwOnMissingEmailContacts =
        options?.throwOnMissingEmailContacts ?? false;
      const errorMessage = `Notification message ${notificationMessageTypeId} is missing email contacts.`;
      this.logger.error(errorMessage);
      if (throwOnMissingEmailContacts) {
        throw new CustomNamedError(
          errorMessage,
          NOTIFICATION_MISSING_EMAIL_CONTACTS,
        );
      }
    }
    return { templateId, notifyTemplateId, emailContacts };
  }

  /**
   * Creates student application notification for student for PDPPD assessment.
   * @param notifications notification details array.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveStudentApplicationPDPPDNotification(
    notifications: StudentPDPPDNotification[],
    entityManager?: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.StudentPDPPDApplicationNotification,
      );
    const notificationsToSend = notifications.map((notification) => ({
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.StudentPDPPDApplicationNotification,
      messagePayload: {
        email_address: notification.email,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          applicationNumber: notification.applicationNumber,
        },
      },
      metadata: { assessmentId: notification.assessmentId },
    }));
    // Save notifications to be sent to the students into the notification table.
    await this.notificationService.saveNotifications(
      notificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates student application notification for student for second disbursement reminder.
   * @param notifications notification details array.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveStudentApplicationSecondDisbursementNotification(
    notifications: StudentSecondDisbursementNotification[],
    entityManager?: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.StudentSecondDisbursementNotification,
      );
    const notificationsToSend = notifications.map((notification) => ({
      userId: notification.userId,
      notifyTemplateId,
      messageType:
        NotificationMessageType.StudentSecondDisbursementNotification,
      messagePayload: {
        email_address: notification.email,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
        },
      },
      metadata: { assessmentId: notification.assessmentId },
    }));
    // Save notifications to be sent to the students into the notification table.
    await this.notificationService.saveNotifications(
      notificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates student application notification for students with COE required near study end date.
   * @param notifications notification details array.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveStudentCOERequiredNearEndDateNotification(
    notifications: StudentCOERequiredNearEndDateNotification[],
    entityManager?: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.StudentCOERequiredNearEndDateNotification,
      );
    const notificationsToSend = notifications.map((notification) => ({
      userId: notification.userId,
      notifyTemplateId,
      messageType:
        NotificationMessageType.StudentCOERequiredNearEndDateNotification,
      messagePayload: {
        email_address: notification.email,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          applicationNumber: notification.applicationNumber,
        },
      },
      metadata: { assessmentId: notification.assessmentId },
    }));
    // Save notifications to be sent to the students into the notification table.
    await this.notificationService.saveNotifications(
      notificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates a ministry notification when a student submits an appeal,
   * using the existing production appeal submitted template.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveMinistryStudentSubmittedAppealNotification(
    notification: MinistryStudentAppealNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.StudentAppealSubmitted,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType: NotificationMessageType.StudentAppealSubmitted,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          birthDate: getDateOnlyFormat(notification.birthDate),
          studentEmail: notification.email,
          applicationNumber: notification.applicationNumber ?? "N/A",
          dateTime: getPCTDateTimeWithTimezone(),
        },
      },
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates a student notification when the ministry completes reviewing an appeal,
   * using the existing production ministry-completes-appeal template.
   * @param notification notification details.
   * @param auditUserId user who completed the appeal review.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveStudentAppealCompletedNotification(
    notification: StudentNotification,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.MinistryAppealCompleted,
      );
    const appealCompletedNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.MinistryAppealCompleted,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          date: getPCTDateTimeWithTimezone(),
        },
      },
    };
    await this.notificationService.saveNotifications(
      [appealCompletedNotification],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Creates a ministry notification when a student submits a change request,
   * using the updated change request submitted template.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveMinistryChangeRequestSubmittedNotification(
    notification: StudentSubmittedChangeRequestNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.MinistryChangeRequestSubmitted,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType: NotificationMessageType.MinistryChangeRequestSubmitted,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          birthDate: getDateOnlyFormat(notification.birthDate),
          studentEmail: notification.email,
          applicationNumber: notification.applicationNumber,
          dateTime: getPCTDateTimeWithTimezone(),
        },
      },
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates a student notification when a change request review is completed by the ministry,
   * using the updated change request review completed template.
   * @param notification notification details.
   * @param auditUserId user who completes the change request review.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveStudentChangeRequestReviewCompletedNotification(
    notification: StudentNotification,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.StudentChangeRequestReviewCompleted,
      );
    const changeRequestReviewCompletedNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.StudentChangeRequestReviewCompleted,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          application: notification.applicationNumber,
          date: getPCTDateTimeWithTimezone(),
        },
      },
    };
    await this.notificationService.saveNotifications(
      [changeRequestReviewCompletedNotification],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Creates a ministry notification when a student submits a form submission,
   * using the form category directly from the dynamic form configuration.
   * @param notification notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveMinistryFormSubmittedNotification(
    notification: MinistryFormSubmittedNotification,
    entityManager: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.MinistryFormSubmitted,
      );
    if (!emailContacts?.length) {
      return;
    }

    const ministryNotificationsToSend = emailContacts.map((emailContact) => ({
      userId: auditUser.id,
      notifyTemplateId,
      messageType: NotificationMessageType.MinistryFormSubmitted,
      messagePayload: {
        email_address: emailContact,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          birthDate: getDateOnlyFormat(notification.birthDate),
          studentEmail: notification.email,
          formCategory: notification.formCategory,
          formNames: notification.formNames,
          applicationNumber: notification.applicationNumber ?? "N/A",
          dateTime: getPCTDateTimeWithTimezone(),
        },
      },
    }));
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }

  /**
   * Creates a student notification when a form submission is completed.
   * @param notification notification details.
   * @param auditUserId user who completed the form submission.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveStudentFormCompletedNotification(
    notification: StudentNotification,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<void> {
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.StudentFormCompleted,
      );
    const formCompletedNotification = {
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.StudentFormCompleted,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          date: getPCTDateTimeWithTimezone(),
        },
      },
    };
    await this.notificationService.saveNotifications(
      [formCompletedNotification],
      auditUserId,
      { entityManager },
    );
  }

  /**
   * Creates a ministry notification when there is a CRA/SIN file processing issue.
   * @param notifications notification details array.
   */
  async saveMinistryFileProcessingIssueNotification(
    notifications: MinistryFileProcessingIssueNotification[],
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.MinistryFileProcessingIssue,
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend: SaveNotificationModel[] = [];
    emailContacts.forEach((emailContact) => {
      const notificationsToSend = notifications.map((notification) => ({
        userId: auditUser.id,
        notifyTemplateId,
        messageType: NotificationMessageType.MinistryFileProcessingIssue,
        messagePayload: {
          email_address: emailContact,
          template_id: templateId,
          personalisation: {
            fileName: notification.fileName,
            dateSent: getPCTDateTime(notification.dateSent),
            type: notification.type.toString(),
          },
        },
      }));
      ministryNotificationsToSend.push(...notificationsToSend);
    });
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
    );
  }

  /**
   * Creates an assessment reminder notification for a student whose application
   * has been in assessment for at least 7 days.
   * @param notifications notification details array.
   */
  async saveStudentAssessmentReminderNotification(
    notifications: StudentAcceptAssessmentReminderNotification[],
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId } =
      await this.notificationMessageService.getNotificationMessageDetails(
        NotificationMessageType.StudentAssessmentReminder,
      );

    const notificationsToSend = notifications.map((notification) => ({
      userId: notification.userId,
      notifyTemplateId,
      messageType: NotificationMessageType.StudentAssessmentReminder,
      messagePayload: {
        email_address: notification.toAddress,
        template_id: templateId,
        personalisation: {
          givenNames: notification.givenNames ?? "",
          lastName: notification.lastName,
          applicationNumber: notification.applicationNumber,
        },
      },
      metadata: { assessmentId: notification.assessmentId },
    }));
    // Save notifications to be sent to the students into the notification table.
    await this.notificationService.saveNotifications(
      notificationsToSend,
      auditUser.id,
    );
  }

  /**
   * Creates a ministry notification when an institution restriction is blocking an application
   * at accept assessment or at e-Cert.
   * @param notifications notification details.
   * @param entityManager entity manager to execute in transaction.
   */
  async saveInstitutionRestrictionBlockingApplicationNotification(
    notifications: InstitutionRestrictionBlockingApplicationNotification[],
    entityManager?: EntityManager,
  ): Promise<void> {
    const auditUser = this.systemUsersService.systemUser;
    const { templateId, notifyTemplateId, emailContacts } =
      await this.assertNotificationMessageDetails(
        NotificationMessageType.InstitutionRestrictionBlockingApplication,
        { throwOnMissingEmailContacts: true },
      );
    if (!emailContacts?.length) {
      return;
    }
    const ministryNotificationsToSend =
      emailContacts.flatMap<SaveNotificationModel>((emailContact) =>
        notifications.map((notification) => ({
          userId: auditUser.id,
          notifyTemplateId,
          messageType:
            NotificationMessageType.InstitutionRestrictionBlockingApplication,
          messagePayload: {
            email_address: emailContact,
            template_id: templateId,
            personalisation: {
              givenNames: notification.givenNames ?? "",
              lastName: notification.lastName,
              birthDate: getDateOnlyFormat(notification.birthDate),
              studentEmail: notification.studentEmail,
              applicationNumber: notification.applicationNumber,
              dateTime: getPCTDateTimeWithTimezone(),
              institutionOperatingName: notification.institutionOperatingName,
              locationName: notification.locationName,
              programName: notification.programName,
              restrictionDescription: notification.restrictionDescription,
            },
          },
          metadata: notification.metadata,
        })),
      );
    // Save notifications to be sent to the ministry into the notification table.
    await this.notificationService.saveNotifications(
      ministryNotificationsToSend,
      auditUser.id,
      { entityManager },
    );
  }
}

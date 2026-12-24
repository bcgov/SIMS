import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ColumnNames, TableNames } from "../constant";
import { NotificationMessage } from "./notification-message.model";
import { NotificationMetadata } from "./notification-metadata.type";
import { RecordDataModel } from "./record.model";
import { User } from "./user.model";
import { NotifyMessageContent } from "@sims/services/notifications";

@Entity({
  name: TableNames.Notifications,
})
export class Notification extends RecordDataModel {
  /**
   * Auto-generated sequential primary key column.
   */
  @PrimaryGeneratedColumn()
  id: number;
  /**
   * User associated with this notification.
   */
  @ManyToOne(() => User, { eager: false, cascade: false, nullable: true })
  @JoinColumn({
    name: "user_id",
    referencedColumnName: ColumnNames.ID,
  })
  user?: User;
  /**
   * Message notification payload.
   */
  @Column({
    name: "message_payload",
    type: "jsonb",
    nullable: false,
  })
  messagePayload: unknown;
  /**
   * Message associated with this notification.
   */
  @ManyToOne(() => NotificationMessage, { eager: false, cascade: false })
  @JoinColumn({
    name: "notification_message_id",
    referencedColumnName: ColumnNames.ID,
  })
  notificationMessage: NotificationMessage;
  /**
   * Date Sent Column
   */
  @Column({
    name: "date_sent",
    type: "timestamptz",
    nullable: true,
  })
  dateSent?: Date;
  /**
   * Date Read Column
   */
  @Column({
    name: "date_read",
    type: "timestamptz",
    nullable: true,
  })
  dateRead?: Date;
  /**
   * Error details of a permanent failure if occurred while processing the notification.
   * A permanent failure indicates that a notification could not be delivered to
   * the recipient due to bad data and must not be retried.
   */
  @Column({
    name: "permanent_failure_error",
    type: "jsonb",
    nullable: true,
  })
  permanentFailureError: unknown;
  /**
   * Metadata information related to the saved notification.
   */
  @Column({
    name: "metadata",
    type: "jsonb",
    nullable: true,
  })
  metadata?: NotificationMetadata;
  /**
   * Template ID used to send the notification.
   */
  @Column({
    name: "template_id",
    type: "uuid",
  })
  templateId: string;
  /**
   * Notification recipient email addresses.
   */
  @Column({
    name: "recipients",
    array: true,
    type: "varchar",
  })
  recipients: string[];
  /**
   * Message associated with this notification.
   */
  @Column({
    name: "message_content",
    type: "jsonb",
  })
  messageContent: NotifyMessageContent;
}

/**
 * Enumeration types for Notification Messages.
 */
export enum NotificationMessageType {
  /**
   * Student uploaded a file into his account.
   */
  StudentFileUpload = 1,
  /**
   * Ministry uploaded a file to the student account.
   */
  MinistryFileUpload = 2,
  /**
   * A new restriction was added to the student account.
   * Possible scenarios:
   * 1. Ministry places restriction on student account.
   * 2. System-generated restrictions on student account.
   * 3. Federal restriction placed on student account.
   */
  StudentRestrictionAdded = 3,
  /**
   * Ministry completes updating exception for an application.
   */
  MinistryCompletesException = 4,
  /**
   * Ministry completes updating an appeal requested by student.
   */
  MinistryAppealCompleted = 5,
  /**
   * Institution reporting a change on application.
   */
  InstitutionReportsChange = 6,
  /**
   * Institution completes updating PIR.
   */
  InstitutionCompletesPIR = 7,
  /**
   * Institution completes enrolment for an application.
   */
  InstitutionCompletesCOE = 8,
  /**
   * Institution completes enrolment for an application.
   * (i.e NOA approval status required or not required)
   */
  AssessmentReadyForConfirmation = 9,
  /**
   * SIN Validation complete.
   */
  SINValidationComplete = 10,
  /**
   * ECE response file processing details.
   */
  ECEResponseFileProcessing = 11,
  /**
   * MSFAA record gets cancelled.
   */
  MSFAACancellation = 12,
  /**
   *  An Application Offering Change Request is in progress with the student.
   */
  ApplicationOfferingChangeRequestInProgressWithStudent = 13,
  /**
   * An Application Offering Change Request completed by ministry.
   */
  ApplicationOfferingChangeRequestCompletedByMinistry = 14,
  /**
   * A legacy restriction added to the student account.
   */
  LegacyRestrictionAdded = 15,
  /**
   * Student disbursement blocked.
   */
  StudentNotificationDisbursementBlocked = 16,
  /**
   * Ministry disbursement blocked.
   */
  MinistryNotificationDisbursementBlocked = 17,
  /**
   * Student submitted appeal.
   */
  StudentAppealSubmitted = 18,
  /**
   * Student submits application with exception request.
   */
  ApplicationExceptionRequestNotification = 19,
  /**
   * Student requests basic BCeID account.
   */
  StudentRequestsBasicBCeIDAccountNotification = 20,
  /**
   * Application edited for the 5th time.
   */
  ApplicationEditedTooManyTimesNotification = 21,
  /**
   * An Application Offering Change Request approved by the student.
   */
  ApplicationOfferingChangeRequestApprovedByStudentNotification = 22,
  /**
   * Institution adds pending program.
   */
  InstitutionAddsPendingProgramNotification = 23,
  /**
   * Institution adds pending offering.
   */
  InstitutionAddsPendingOfferingNotification = 24,
  /**
   * Institution Requests Designation.
   */
  InstitutionRequestsDesignationNotification = 25,
  /**
   * A partial match for a new student account was found.
   */
  PartialStudentMatchNotification = 26,
  /**
   * eCert Feedback File has errors.
   */
  ECertFeedbackFileErrorNotification = 27,
  /**
   * Ministry Provincial Daily Disbursement Receipt.
   */
  MinistryNotificationProvincialDailyDisbursementReceipt = 28,
  /**
   * Supporting User Information Notification.
   */
  SupportingUserInformationNotification = 29,
  /**
   * Student PD PPD Application Notification.
   */
  StudentPDPPDApplicationNotification = 30,
  /**
   * Student Second Disbursement Notification.
   */
  StudentSecondDisbursementNotification = 31,
  /**
   * Parent Information Required From Parent Notification.
   */
  ParentInformationRequiredFromParentNotification = 32,
  /**
   * Parent Information Required From Student Notification.
   */
  ParentInformationRequiredFromStudentNotification = 33,
  /**
   * Scholastic Standing Reversal Notification.
   */
  ScholasticStandingReversalNotification = 34,
  /**
   * Student COE required near study end date.
   */
  StudentCOERequiredNearEndDateNotification = 35,
  /**
   * Ministry notification when a student submits a change request.
   */
  MinistryChangeRequestSubmitted = 36,
  /**
   * Student notification when a change request review is completed.
   */
  StudentChangeRequestReviewCompleted = 37,
  /**
   * Ministry notification when a student submits a form submission.
   */
  MinistryFormSubmitted = 38,
  /**
   * Student notification when a form submission is completed.
   */
  StudentFormCompleted = 39,
  /**
   * Ministry notification when there is a file processing issue.
   */
  MinistryFileProcessingIssue = 40,
  /**
   * Student notification for assessment reminder.
   */
  StudentAssessmentReminder = 41,
  /**
   * Notification sent to the ministry when an institution restriction
   * is blocking an application at accept assessment or at e-Cert.
   */
  InstitutionRestrictionBlockingApplication = 42,
  /**
   * Student notification sent when the former youth in care question is
   * answered with anything other than "no" (i.e. "yes" or "prefer not to answer").
   */
  FormerYouthInCareNotification = 43,
  /**
   * Student application was cancelled by the Ministry.
   */
  StudentApplicationCancelledByMinistry = 44,
}

import { Injectable } from "@nestjs/common";
import { ProcessSummary } from "@sims/utilities/logger";
import {
  StudentPDPPDReminderNotification,
  StudentSecondDisbursementReminderNotification,
  StudentCOERequiredNearEndDateReminderNotification,
  MinistryCRAFileProcessingIssueNotification,
  MinistrySINFileProcessingIssueNotification,
  StudentAssessmentReminderNotification,
  InstitutionRestrictionsBlockingAssessmentNotification,
} from "./student-application-notification-processor";

@Injectable()
export class StudentApplicationNotificationService {
  constructor(
    private readonly studentPdPpdReminderNotification: StudentPDPPDReminderNotification,
    private readonly studentSecondDisbursementReminderNotification: StudentSecondDisbursementReminderNotification,
    private readonly studentCOERequiredNearEndDateNotification: StudentCOERequiredNearEndDateReminderNotification,
    private readonly ministryCRAFileProcessingIssueNotification: MinistryCRAFileProcessingIssueNotification,
    private readonly ministrySINFileProcessingIssueNotification: MinistrySINFileProcessingIssueNotification,
    private readonly studentAssessmentReminderNotification: StudentAssessmentReminderNotification,
    private readonly institutionRestrictionBlockingAssessmentNotification: InstitutionRestrictionsBlockingAssessmentNotification,
  ) {}

  /**
   * Checks and creates student application notification(s).
   * @param processSummary process summary for logging.
   */
  async notifyStudentApplication(
    processSummary: ProcessSummary,
  ): Promise<void> {
    // TODO:1 - Refactor notification services to be called in parallel, in a controlled manner.
    // TODO:2 - Ensure these services' dependencies are better separated into smaller services. Currently they are relying on the ApplicationService.
    const notifications = [
      this.studentPdPpdReminderNotification,
      this.studentSecondDisbursementReminderNotification,
      this.studentCOERequiredNearEndDateNotification,
      this.ministryCRAFileProcessingIssueNotification,
      this.ministrySINFileProcessingIssueNotification,
      this.studentAssessmentReminderNotification,
      this.institutionRestrictionBlockingAssessmentNotification,
    ];
    const notificationProcessingActions = notifications.map((notification) =>
      notification.createNotification(processSummary),
    );
    const results = await Promise.allSettled(notificationProcessingActions);
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        processSummary.error(
          `Error while creating ${notifications[index].constructor.name}.`,
          result.reason,
        );
      }
    });
  }
}

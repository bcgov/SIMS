import {
  FormCategory,
  FormSubmissionActionType,
  FormSubmissionDecisionStatus,
  Student,
} from "@sims/sims-db";
import { EntityManager, IsNull } from "typeorm";
import { Injectable } from "@nestjs/common";
import { LoggerService } from "@sims/utilities/logger";
import { FormSubmissionAction } from "./form-submission-action";
import { FormSubmissionActionModel } from "./form-submission-action-models";

/**
 * Associates the student with the approved BC Loan Forgiveness application
 * when the final decision is made on the form submission.
 */
@Injectable()
export class FormSubmissionUpdateBCLoanForgivenessOnDecisionAction extends FormSubmissionAction {
  constructor(private readonly logger: LoggerService) {
    super();
  }

  /**
   * Type of action being performed.
   */
  get actionType(): FormSubmissionActionType {
    return FormSubmissionActionType.UpdateBCLoanForgivenessOnDecision;
  }

  /**
   * Associates the student with the BC Loan Forgiveness application form item when the final
   * decision is made and the form is approved.
   * Only the first approved form is associated. Once the student is associated with an approved
   * form, any subsequent approval does not change the association.
   * Declined forms do not change the student.
   * @param formSubmission the form submission to process actions for.
   * @param auditUserId ID of the user performing the action.
   * @param auditDate date the action is being performed.
   * @param entityManager entity manager to use for database operations.
   */
  protected async applyAction(
    formSubmission: FormSubmissionActionModel,
    auditUserId: number,
    auditDate: Date,
    entityManager: EntityManager,
  ): Promise<void> {
    const submissionItems = this.getSubmissionItemsByActionType(formSubmission);
    if (submissionItems.length !== 1) {
      throw new Error(
        `Unexpected number of submission items associated with the form submission action. Expected 1 but found ${submissionItems.length}.`,
      );
    }
    const [submissionItem] = submissionItems;
    if (
      submissionItem.decisionStatus !== FormSubmissionDecisionStatus.Approved
    ) {
      this.logger.log(
        `BC Loan Forgiveness not updated for the student ID ${formSubmission.studentId} on decision because the form was not approved.`,
      );
      return;
    }
    const auditUser = { id: auditUserId };
    const updateResult = await entityManager.getRepository(Student).update(
      {
        id: formSubmission.studentId,
        bcLoanForgivenessFormSubmissionItem: IsNull(),
      },
      {
        bcLoanForgivenessFormSubmissionItem: { id: submissionItem.id },
        modifier: auditUser,
        updatedAt: auditDate,
      },
    );
    if (updateResult.affected === 1) {
      this.logger.log(
        `BC Loan Forgiveness form associated with the student ID ${formSubmission.studentId} on decision.`,
      );
      return;
    }
    this.logger.log(
      `BC Loan Forgiveness form not associated with the student ID ${formSubmission.studentId} on decision because the student already has an approved form.`,
    );
  }

  /**
   * Determines if the action applies to the given form submission.
   * @param formSubmission the form submission to check.
   * @returns true if the action applies, false otherwise.
   */
  protected appliesTo(formSubmission: FormSubmissionActionModel): boolean {
    return (
      this.hasFinalDecisionStatus(formSubmission) &&
      formSubmission.formCategory === FormCategory.StudentForm
    );
  }
}

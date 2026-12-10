import { FormSubmissionBlockedReason } from "@/types";

export const BLOCKED_REASON_MESSAGES = {
  [FormSubmissionBlockedReason.ModifiedIndependentStatusAlreadyApproved]:
    "You have already been approved for Modified Independent status. You do not need to submit this appeal again.",
};

/**
 * Form type (dynamic form configuration) of the BC Loan Forgiveness application.
 */
export const BC_LOAN_FORGIVENESS_FORM_TYPE = "BC Loan Forgiveness application";

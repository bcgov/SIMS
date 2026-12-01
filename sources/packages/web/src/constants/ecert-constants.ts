import { CompletedApplicationDetailsAPIOutDTO } from "@/services/http/dto";
import { ECertFailedValidation } from "@/types";

export type EcertFailedValidationDetails = {
  failedValidations: EcertFailedValidationDetail[];
} & Pick<CompletedApplicationDetailsAPIOutDTO, "eCertFailedValidationsInfo">;

interface EcertFailedValidationDetail {
  failedType: ECertFailedValidation;
  failedMessage: string;
}

export const ECERT_FAILED_MESSAGES: EcertFailedValidationDetail[] = [
  {
    failedType: ECertFailedValidation.InvalidSIN,
    failedMessage:
      "Your SIN is invalid and your funding cannot be issued. Contact StudentAid BC for assistance.",
  },
  {
    failedType: ECertFailedValidation.DisabilityStatusNotConfirmed,
    failedMessage:
      "You have applied for disability funding on your application, but your disability status on your student profile has not yet been verified. Only once your status is verified will you be able to receive funding.",
  },
  {
    failedType: ECertFailedValidation.ModifiedIndependentStatusNotApproved,
    failedMessage:
      "You have indicated in your application that you should be considered a modified independent; however, the modified independent status on your student profile is not approved. If you have not submitted one yet, please submit a modified independent appeal for review. Please use the 'Forms' menu to start the appeal process.",
  },
  {
    failedType: ECertFailedValidation.MSFAANotSigned,
    failedMessage:
      "You have not yet signed your MSFAA number with the National Student Loans Service Center. Your MSFAA number was issued on your Notice of Assessment - you must use that number to sign your Master Student Financial Assistance Agreement with NSLSC before you are eligible to receive your funding.",
  },
  {
    failedType: ECertFailedValidation.MSFAACanceled,
    failedMessage:
      "Your MSFAA number has been cancelled by the National Student Loans Service Center (NSLSC). Please contact NSLSC to find out why it was cancelled. Until this is resolved, you will not be eligible to receive funding.",
  },
  {
    failedType: ECertFailedValidation.HasStopDisbursementRestriction,
    failedMessage:
      "You have a restriction on your account making you ineligible to receive funding. Please contact StudentAid BC if you still require assistance in identifying the cause of this issue and help resolving the issue.",
  },
  {
    failedType: ECertFailedValidation.HasStopDisbursementInstitutionRestriction,
    failedMessage:
      "Your application is currently pending further review by StudentAid BC.",
  },
  {
    failedType: ECertFailedValidation.LifetimeMaximumCSLP,
    failedMessage:
      "Your current funding assessment would exceed your allowable lifetime limit for Part-Time Canada Student Loan. Your assessment must be adjusted to stay within your lifetime limit. Contact StudentAid BC for assistance.",
  },
  {
    failedType: ECertFailedValidation.NoEstimatedAwardAmounts,
    failedMessage:
      "Your disbursement has been blocked as there is no amount to be disbursed.",
  },
  {
    failedType: ECertFailedValidation.InvalidInstitutionClassification,
    failedMessage:
      "Your funding cannot be issued at this time because disbursements to your institution are temporarily on hold.",
  },
];

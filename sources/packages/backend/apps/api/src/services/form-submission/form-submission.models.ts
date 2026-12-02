import {
  DynamicFormConfiguration,
  FormSubmissionDecisionStatus,
  SystemLookupCategory,
} from "@sims/sims-db";
import { ApplicationWithdrawal, Parent, SystemLookupEntry } from "../../types";

/**
 * Optional data that can be loaded as part of the form.
 */
export enum KnownSupplementaryDataKey {
  ProgramYear = "programYear",
  Parents = "parents",
  ScholasticStandingWithdrawals = "scholasticStandingWithdrawals",
  BCLFUnderservedCommunities = "bclfUnderservedCommunities",
  BCLFEmployerCategories = "bclfEmployerCategories",
  BCLFWorksWithChildrenOccupations = "bclfWorksWithChildrenOccupations",
  BCLFUnderservedCommunityOccupations = "bclfUnderservedCommunityOccupations",
}

/**
 * System lookup category that provides each supplementary data key loaded from the system lookup configurations.
 * This data is not specific to a student or an application.
 */
export const SYSTEM_LOOKUP_CATEGORY_BY_DATA_KEY = {
  [KnownSupplementaryDataKey.BCLFUnderservedCommunities]:
    SystemLookupCategory.BCLFUnderservedCommunity,
  [KnownSupplementaryDataKey.BCLFEmployerCategories]:
    SystemLookupCategory.BCLFEmployerCategory,
  [KnownSupplementaryDataKey.BCLFWorksWithChildrenOccupations]:
    SystemLookupCategory.BCLFWorksWithChildrenOccupation,
  [KnownSupplementaryDataKey.BCLFUnderservedCommunityOccupations]:
    SystemLookupCategory.BCLFUnderservedCommunityOccupation,
} as const satisfies Partial<
  Record<KnownSupplementaryDataKey, SystemLookupCategory>
>;

/**
 * Supplementary data keys that are loaded from a system lookup category.
 */
export type SystemLookupSupplementaryDataKey =
  keyof typeof SYSTEM_LOOKUP_CATEGORY_BY_DATA_KEY;

/**
 * Supplementary data keys loaded from the system lookup configurations.
 */
export const SYSTEM_LOOKUP_SUPPLEMENTARY_DATA_KEYS = Object.keys(
  SYSTEM_LOOKUP_CATEGORY_BY_DATA_KEY,
) as SystemLookupSupplementaryDataKey[];

/**
 * Expected structure of the supplementary data in the dynamic forms
 * that can be loaded for form submissions.
 */
export interface KnownSupplementaryData {
  [KnownSupplementaryDataKey.ProgramYear]?: string;
  [KnownSupplementaryDataKey.Parents]?: Parent[];
  [KnownSupplementaryDataKey.ScholasticStandingWithdrawals]?: ApplicationWithdrawal[];
  [KnownSupplementaryDataKey.BCLFUnderservedCommunities]?: SystemLookupEntry[];
  [KnownSupplementaryDataKey.BCLFEmployerCategories]?: SystemLookupEntry[];
  [KnownSupplementaryDataKey.BCLFWorksWithChildrenOccupations]?: SystemLookupEntry[];
  [KnownSupplementaryDataKey.BCLFUnderservedCommunityOccupations]?: SystemLookupEntry[];
}

/**
 * Form submission item.
 */
export interface FormSubmissionModel {
  dynamicConfigurationId: number;
  formData: KnownSupplementaryData & Record<string, unknown>;
  files: string[];
}

/**
 * Combination of form submission item data and the necessary dynamic form configuration
 * properties required for the validation and processing of form submissions.
 */
export type FormSubmissionConfig = FormSubmissionModel &
  Pick<
    DynamicFormConfiguration,
    | "formDefinitionName"
    | "formType"
    | "formCategory"
    | "hasApplicationScope"
    | "allowBundledSubmission"
  > & {
    applicationId: number | undefined;
  };

export interface FormSubmissionCompletionItem {
  submissionItemId: number;
  lastUpdateDate: Date;
}

/**
 * Ministry individual form item decision update.
 */
export interface FormItemDecision {
  decisionStatus: FormSubmissionDecisionStatus;
  noteDescription: string;
  lastUpdateDate: Date;
}

/**
 * Summary of a pending form submission item for the ministry queue view.
 * Each entry represents one pending submission that can include multiple forms.
 */
export interface FormSubmissionPendingSummary {
  formSubmissionId: number;
  studentId: number;
  submittedDate: Date;
  firstName?: string;
  lastName: string;
  formNames: string[];
  applicationId?: number;
  applicationNumber?: string;
}

/**
 * Reason why a form submission may be blocked from submission.
 */
export enum FormSubmissionBlockedReason {
  /**
   * Modified Independent status already approved.
   */
  ModifiedIndependentStatusAlreadyApproved = "Modified Independent status already approved",
}

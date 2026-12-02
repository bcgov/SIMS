import { SystemLookupCategory } from "@sims/sims-db";
import { SystemLookupConfigurationService } from "@sims/services/system-lookup-configuration";
import { SupplementaryDataBaseLoader } from ".";
import {
  FormSubmissionConfig,
  KnownSupplementaryData,
  SystemLookupSupplementaryDataKey,
} from "../form-submission.models";
import { SystemLookupEntry } from "../../../types";

/**
 * Loads supplementary data from the system lookup configurations of a category.
 * The data is not specific to a student or an application.
 * One instance is created for each system lookup supplementary data key.
 */
export class SupplementaryDataSystemLookupLoader<
  K extends SystemLookupSupplementaryDataKey,
> extends SupplementaryDataBaseLoader<K, SystemLookupEntry[]> {
  /**
   * Creates a loader for a system lookup supplementary data key.
   * @param dataKey supplementary data key loaded by this loader.
   * @param lookupCategory system lookup category that provides the supplementary data.
   * @param systemLookupConfigurationService system lookup configuration service.
   */
  constructor(
    readonly dataKey: K,
    private readonly lookupCategory: SystemLookupCategory,
    private readonly systemLookupConfigurationService: SystemLookupConfigurationService,
  ) {
    super();
  }

  /**
   * Loads the system lookup entries for the form submissions that have the data key property.
   * @param submissionConfig form submission configuration for which the entries should be loaded.
   * @param resultSupplementaryData object that will also be updated with the loaded entries.
   * @param studentId student ID associated with the form submission.
   */
  async loadSupplementaryData(
    submissionConfig: FormSubmissionConfig,
    resultSupplementaryData: KnownSupplementaryData,
    studentId: number,
  ): Promise<void> {
    if (!this.hasDataKeyProperty(submissionConfig)) {
      return;
    }
    await super.loadSupplementaryData(
      submissionConfig,
      resultSupplementaryData,
      studentId,
    );
    submissionConfig.formData[this.dataKey] =
      resultSupplementaryData[this.dataKey];
  }

  /**
   * Gets the system lookup entries of the category, ordered by lookup priority and value.
   * @returns system lookup entries of the category.
   */
  async getSupplementaryData(): Promise<SystemLookupEntry[]> {
    return this.systemLookupConfigurationService
      .getLookupByCategory(this.lookupCategory)
      .map(({ lookupKey, lookupValue }) => ({ lookupKey, lookupValue }));
  }
}

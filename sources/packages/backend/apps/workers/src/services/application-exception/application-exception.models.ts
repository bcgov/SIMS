/**
 * Suffix used to identify properties in dynamic data that represents
 * an application exception.
 */
export const APPLICATION_DATA_EXCEPTION_SUFFIX = "ApplicationException";
/**
 * Property key used in the dynamic data inside the exception container
 * to provide a user-friendly description of the exception.
 */
export const EXCEPTION_DESCRIPTION_PROPERTY_KEY = "exceptionDescription";
/**
 * Validation flag property key used in the dynamic data inside the exception container
 * to indicate that the age of the person associated with the exception
 * (for instance, a dependant) must be validated against the study start date
 * of the offering. This property only tells the worker to validate the age,
 * it is not part of the exception content and it is not considered part of
 * the exception hashable content.
 */
export const VALIDATE_AGE_AGAINST_OFFERING_PROPERTY_KEY =
  "validateAgeAgainstOffering";
/**
 * Key of the exception raised for a dependant declared on taxes due to a disability.
 */
export const DEPENDANT_INCOME_TAX_EXCEPTION_KEY =
  "dependantsIncomeTaxApplicationException";
/**
 * Minimum age that a dependant must have reached on the offering study start date
 * to be eligible to request the dependant's income tax (disability) exception.
 */
export const DEPENDANT_INCOME_TAX_EXCEPTION_MINIMUM_AGE = 12;

/**
 * Application exception data structure extracted from the application dynamic data.
 */
export interface ApplicationDataException {
  /**
   * Unique identifier for an exception.
   * Uses "ApplicationException" as a suffix, which allows its identification
   * inside the application dynamic data.
   */
  key: string;
  /**
   * User friendly name of the exception. For exceptions that can happen multiple times,
   * this is used to identify the exception and it should be appended with some extra information
   * to allow its individual identification, for instance, for parents and dependents, it can be
   * appended with theirs respective names.
   */
  description: string;
  /**
   * Hashable content of the exception, which is used to identify if the exception
   * data has changed and needs to be re-approved.
   * Anything that should not be considered as a change in the exception should not be included here,
   * for instance, file unique names.
   */
  hashableContent: unknown;
  /**
   * List of uploaded files associated with the exception.
   * These files are not included in the hashable content property, as they are
   * individually checked for changes to allow an exception to be
   * considered as the same even if the files are uploaded again.
   * Note: files uploads generates unique file names every time, so the
   * comparison takes into account the file name (provided by the user)
   * and content hash only, to avoid that the unique generated file name
   * to be considered as a change.
   */
  files: ApplicationDataExceptionFile[];
  /**
   * Indicates that the age of the dependant associated with the exception must be validated
   * against the offering study start date, and the exception must be removed when
   * the minimum age was not reached. The date of birth is expected in the
   * {@link parentData}. Currently, it is only applied to the dependant income tax exception,
   * see {@link DEPENDANT_INCOME_TAX_EXCEPTION_KEY}.
   */
  validateAgeAgainstOffering?: boolean;
  /**
   * Object in the application dynamic data that contains the exception property, for instance,
   * the dependant data for an exception raised for a dependant.
   * This is not part of the exception hashable content.
   */
  parentData?: unknown;
}

/**
 * Expected file structure associated with an application exception.
 * An object in the dynamic data with these two properties can be considered
 * as a file associated with an application exception.
 */
export interface ApplicationDataExceptionFile {
  name: string;
  originalName: string;
}

/**
 * Represents an application exception with a full hash content,
 * that represents the hash of the exception data content and its files.
 */
export interface ApplicationDataExceptionHashed
  extends ApplicationDataException {
  fullHashContent: string;
}

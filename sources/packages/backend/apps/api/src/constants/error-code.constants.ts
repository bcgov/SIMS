export const OFFERING_START_DATE_ERROR = "OFFERING_START_DATE_ERROR";
export const INVALID_STUDY_DATES = "INVALID_STUDY_DATES";
export const OFFERING_INTENSITY_MISMATCH = "OFFERING_INTENSITY_MISMATCH";
export const MISSING_STUDENT_ACCOUNT = "MISSING_STUDENT_ACCOUNT";
export const MISSING_USER_ACCOUNT = "MISSING_USER_ACCOUNT";
export const MISSING_GROUP_ACCESS = "MISSING_GROUP_ACCESS";
export const MISSING_USER_INFO = "MISSING_USER_INFO";
/**
 * The system or the client portal is under maintenance.
 */
export const MAINTENANCE_MODE = "MAINTENANCE_MODE";
/**
 * An application can have only one pending appeal at a time.
 */
export const APPLICATION_HAS_PENDING_APPEAL = "APPLICATION_HAS_PENDING_APPEAL";
export const STUDENT_HAS_PENDING_APPEAL = "STUDENT_HAS_PENDING_APPEAL";
export const APPLICATION_IS_NOT_ELIGIBLE_FOR_AN_APPEAL =
  "APPLICATION_IS_NOT_ELIGIBLE_FOR_AN_APPEAL";
export const APPLICATION_CHANGE_NOT_ELIGIBLE =
  "APPLICATION_CHANGE_NOT_ELIGIBLE";
// A STUDENT_APPLICATION_EXCEPTION_* referer to when a full-time/part-time
// student application has an exception to be verified (e.g. document to be reviewed).
export const STUDENT_APPLICATION_EXCEPTION_NOT_FOUND =
  "STUDENT_APPLICATION_EXCEPTION_NOTFOUND";
export const STUDENT_APPLICATION_EXCEPTION_INVALID_STATE =
  "STUDENT_APPLICATION_EXCEPTION_INVALID_STATE";
export const ACTIVE_STUDENT_RESTRICTION = "ACTIVE_STUDENT_RESTRICTION";
export const ACTIVE_INSTITUTION_RESTRICTION = "ACTIVE_INSTITUTION_RESTRICTION";

export const SIN_VALIDATION_RECORD_NOT_FOUND =
  "SIN_VALIDATION_RECORD_NOT_FOUND";
export const SIN_VALIDATION_RECORD_INVALID_OPERATION =
  "SIN_VALIDATION_RECORD_INVALID_OPERATION";
export const SIN_DUPLICATE_NOT_CONFIRMED = "SIN_DUPLICATE_NOT_CONFIRMED";
export const OFFERING_NOT_VALID = "OFFERING_NOT_VALID";
/**
 * An user is trying to be added to the institution when it is already present.
 */
export const INSTITUTION_USER_ALREADY_EXISTS =
  "INSTITUTION_USER_ALREADY_EXISTS";
/**
 * Only one legal signing authority is allowed per institution.
 * If there is an attempt to assign a second user as legal signing authority,
 * a exception with this code will be thrown.
 */
export const LEGAL_SIGNING_AUTHORITY_EXIST = "LEGAL_SIGNING_AUTHORITY_EXIST";
/**
 * An institution must have at least on admin user always present. If the user
 * permissions are edited in a way that the only administrator will be deactivated
 * or changed to a regular user, an exception will be thrown.
 */
export const INSTITUTION_MUST_HAVE_AN_ADMIN = "INSTITUTION_MUST_HAVE_AN_ADMIN";
/**
 * The BCeID user id was not able to be retrieved from the BCeID Web Service.
 */
export const BCEID_ACCOUNT_NOT_FOUND = "BCEID_ACCOUNT_NOT_FOUND";
/**
 * Program information request (PIR) errors.
 */
export const PIR_REQUEST_NOT_FOUND_ERROR = "PIR_REQUEST_NOT_FOUND_ERROR";
export const PIR_DENIED_REASON_NOT_FOUND_ERROR =
  "PIR_DENIED_REASON_NOT_FOUND_ERROR";
/**
 * Education program not found. Also used when the institution does not have access to it.
 */
export const EDUCATION_PROGRAM_NOT_FOUND = "EDUCATION_PROGRAM_NOT_FOUND";
/**
 * Some operation is being executed in a program in a moment that it is not expected.
 */
export const EDUCATION_PROGRAM_INVALID_OPERATION =
  "EDUCATION_PROGRAM_INVALID_OPERATION";
/**
 * Education program dynamic data does not satisfy its configuration validation schema.
 */
export const EDUCATION_PROGRAM_DATA_INVALID = "EDUCATION_PROGRAM_DATA_INVALID";
/**
 * Education program configuration not found or not active.
 */
export const EDUCATION_PROGRAM_CONFIGURATION_NOT_FOUND =
  "EDUCATION_PROGRAM_CONFIGURATION_NOT_FOUND";
/**
 * The program configuration used to fill the education program data is no longer
 * the active one, for instance, when a new configuration was activated after the
 * program form was loaded.
 */
export const EDUCATION_PROGRAM_CONFIGURATION_OUTDATED =
  "EDUCATION_PROGRAM_CONFIGURATION_OUTDATED";
/**
 * The education program update restriction (full or partial update) changed
 * since the program form was loaded, for instance, when an offering was added
 * to the program while it was being fully edited.
 */
export const EDUCATION_PROGRAM_UPDATE_RESTRICTION_CHANGED =
  "EDUCATION_PROGRAM_UPDATE_RESTRICTION_CHANGED";

export const STUDENT_ACCOUNT_APPLICATION_NOT_FOUND =
  "STUDENT_ACCOUNT_APPLICATION_NOT_FOUND";
/**
 * The user is already present on DB, either because the same BCeID user is
 * trying to create an account application when it was already denied in the
 * past or because it is already added as another user, for instance,
 * an institution user.
 */
export const STUDENT_ACCOUNT_APPLICATION_USER_ALREADY_EXISTS =
  "STUDENT_ACCOUNT_APPLICATION_USER_ALREADY_EXISTS";

/**
 * While creating the student account, the same SIN was already associated
 * with other students.
 */
export const STUDENT_ACCOUNT_CREATION_MULTIPLES_SIN_FOUND =
  "STUDENT_ACCOUNT_CREATION_MULTIPLES_SIN_FOUND";
/**
 * While creating the student account, the same SIN was found associated with
 * an existing student and the personal data (e.g. first name, last name,
 * date of birth) does not match.
 */
export const STUDENT_ACCOUNT_CREATION_FOUND_SIN_WITH_MISMATCH_DATA =
  "STUDENT_ACCOUNT_CREATION_FOUND_SIN_WITH_MISMATCH_DATA";
/**
 * An error was found during the offering validation and the process
 * must be stopped. Every offering validation will generate an error but
 * some errors are classified as warnings and therefore are not considered
 * critical, which means that critical errors are the only ones that will
 * cause the process to be interrupted.
 */
export const OFFERING_VALIDATION_CRITICAL_ERROR =
  "OFFERING_VALIDATION_CRITICAL_ERROR";
/**
 * Error happen during CSV content parse.
 */
export const OFFERING_VALIDATION_CSV_PARSE_ERROR =
  "OFFERING_VALIDATION_CSV_PARSE_ERROR";
/**
 * The CSV content to perform the offering bulk insert is not in the
 * expected format and cannot be parsed.
 */
export const OFFERING_VALIDATION_CSV_CONTENT_FORMAT_ERROR =
  "OFFERING_VALIDATION_CSV_CONTENT_FORMAT_ERROR";
/**
 * Some error happen with one or more offerings being created and
 * the entire process was aborted. This error happens during the offerings
 * database inserts.
 */
export const OFFERING_CREATION_CRITICAL_ERROR =
  "OFFERING_CREATION_CRITICAL_ERROR";
/**
 * Duplication error. An offering with the same name, year of study, start date and end date was found.
 */
export const OFFERING_SAVE_UNIQUE_ERROR = "OFFERING_SAVE_UNIQUE_ERROR";
/**
 * Offering is trying to be updated but it is not in the correct state, either
 * due to an expected status or any other condition. For instance, an offering
 * cannot have certain data update if it is associated with an assessment.
 */
export const OFFERING_INVALID_OPERATION_IN_THE_CURRENT_STATE =
  "OFFERING_INVALID_OPERATION_IN_THE_CURRENT_STATE";

export const STUDENT_SIN_CONSENT_NOT_CHECKED =
  "STUDENT_SIN_CONSENT_NOT_CHECKED";
/**
 * Duplicate location code for the institution.
 */
export const DUPLICATE_INSTITUTION_LOCATION_CODE =
  "DUPLICATE_INSTITUTION_LOCATION_CODE";
/**
 * Duplicate SABC code for the institution.
 */
export const DUPLICATE_SABC_CODE = "DUPLICATE_SABC_CODE";
/**
 * Institution location not valid.
 */
export const INSTITUTION_LOCATION_NOT_VALID = "INSTITUTION_LOCATION_NOT_VALID";

/**
 * Request for disability not allowed.
 */
export const DISABILITY_REQUEST_NOT_ALLOWED = "DISABILITY_REQUEST_NOT_ALLOWED";
/**
 * Offering program year mismatch.
 */
export const OFFERING_PROGRAM_YEAR_MISMATCH = "OFFERING_PROGRAM_YEAR_MISMATCH";
/**
 * Offering does not belong to the location.
 */
export const OFFERING_DOES_NOT_BELONG_TO_LOCATION =
  "OFFERING_DOES_NOT_BELONG_TO_LOCATION";
/**
 * Education program is not active.
 */
export const EDUCATION_PROGRAM_IS_NOT_ACTIVE =
  "EDUCATION_PROGRAM_IS_NOT_ACTIVE";
/**
 * The text content to perform the application withdrawal is not in the
 * expected format and cannot be parsed.
 */
export const APPLICATION_WITHDRAWAL_TEXT_CONTENT_FORMAT_ERROR =
  "APPLICATION_WITHDRAWAL_TEXT_CONTENT_FORMAT_ERROR";
/**
 * The text content has invalid content, either
 * 1. Invalid Header record type.
 * 2. Invalid Footer record type.
 * 3. Number of records in the footer does not match the no of data records.
 */
export const APPLICATION_WITHDRAWAL_INVALID_TEXT_FILE_ERROR =
  "APPLICATION_WITHDRAWAL_INVALID_TEXT_FILE_ERROR";
/**
 * One or more application withdrawal business validation errors have occurred.
 */
export const APPLICATION_WITHDRAWAL_VALIDATION_ERROR =
  "APPLICATION_WITHDRAWAL_VALIDATION_ERROR";

/**
 * File has not been scanned yet and cannot be downloaded.
 */
export const FILE_HAS_NOT_BEEN_SCANNED_YET = "FILE_HAS_NOT_BEEN_SCANNED_YET";

/**
 * File has been scanned and a virus was detected.
 */
export const VIRUS_DETECTED = "VIRUS_DETECTED";

/**
 * Unable to save file.
 */
export const FILE_SAVE_ERROR = "FILE_SAVE_ERROR";

/**
 * Student file not found.
 */
export const STUDENT_FILE_NOT_FOUND = "STUDENT_FILE_NOT_FOUND";

/**
 * Attempt to soft-delete a student file that is already set as deleted.
 */
export const STUDENT_FILE_IS_DELETED = "STUDENT_FILE_IS_DELETED";

/**
 * Bypass for restricted party already exists.
 */
export const ACTIVE_BYPASS_FOR_RESTRICTED_PARTY_ALREADY_EXISTS =
  "ACTIVE_BYPASS_FOR_RESTRICTED_PARTY_ALREADY_EXISTS";

/**
 * Restriction is not active.
 */
export const RESTRICTION_IS_NOT_ACTIVE = "RESTRICTION_IS_NOT_ACTIVE";

/**
 * Restriction not found.
 */
export const RESTRICTION_NOT_FOUND = "RESTRICTION_NOT_FOUND";

/**
 * Restriction bypass not eligible.
 */
export const RESTRICTION_BYPASS_NOT_ELIGIBLE =
  "RESTRICTION_BYPASS_NOT_ELIGIBLE";

/**
 * Student application is in invalid state for application restriction bypass creation.
 */
export const APPLICATION_IN_INVALID_STATE_FOR_APPLICATION_RESTRICTION_BYPASS_CREATION =
  "APPLICATION_IN_INVALID_STATE_FOR_APPLICATION_RESTRICTION_BYPASS_CREATION";

/**
 * Student application is in invalid state for application restriction bypass removal.
 */
export const APPLICATION_IN_INVALID_STATE_FOR_APPLICATION_RESTRICTION_BYPASS_REMOVAL =
  "APPLICATION_IN_INVALID_STATE_FOR_APPLICATION_RESTRICTION_BYPASS_REMOVAL";

/**
 * Application restriction bypass not found.
 */
export const APPLICATION_RESTRICTION_BYPASS_NOT_FOUND =
  "APPLICATION_RESTRICTION_BYPASS_NOT_FOUND";

/**
 * Application restriction bypass is not active.
 */
export const APPLICATION_RESTRICTION_BYPASS_IS_NOT_ACTIVE =
  "APPLICATION_RESTRICTION_BYPASS_IS_NOT_ACTIVE";

/**
 * Student not found error code.
 */
export const STUDENT_NOT_FOUND = "STUDENT_NOT_FOUND";

/**
 * CAS invoice batch not found error code.
 */
export const CAS_INVOICE_BATCH_NOT_FOUND = "CAS_INVOICE_BATCH_NOT_FOUND";

/**
 * CAS invoice batch not pending error code.
 */
export const CAS_INVOICE_BATCH_NOT_PENDING = "CAS_INVOICE_BATCH_NOT_PENDING";

/**
 * Application change request cancelled by student.
 */
export const APPLICATION_CHANGE_CANCELLED_BY_STUDENT =
  "APPLICATION_CHANGE_CANCELLED_BY_STUDENT";

/**
 * Invalid number of unsuccessful completion weeks.
 */
export const INVALID_UNSUCCESSFUL_COMPLETION_WEEKS =
  "INVALID_UNSUCCESSFUL_COMPLETION_WEEKS";

/**
 * Scholastic standing not found.
 */
export const SCHOLASTIC_STANDING_NOT_FOUND = "SCHOLASTIC_STANDING_NOT_FOUND";

/**
 * Scholastic standing not allowed.
 */
export const SCHOLASTIC_STANDING_REVERSAL_NOT_ALLOWED =
  "SCHOLASTIC_STANDING_REVERSAL_NOT_ALLOWED";

/**
 * Scholastic standing not updated.
 */
export const SCHOLASTIC_STANDING_REVERSAL_NOT_UPDATED =
  "SCHOLASTIC_STANDING_REVERSAL_NOT_UPDATED";

/**
 * Scholastic standing submitted data is not valid.
 */
export const SCHOLASTIC_STANDING_INVALID_SUBMISSION =
  "SCHOLASTIC_STANDING_INVALID_SUBMISSION";

/**
 * Restriction is not active.
 */
export const RESTRICTION_NOT_ACTIVE = "RESTRICTION_NOT_ACTIVE";

/**
 * Restriction is not provincial.
 */
export const RESTRICTION_NOT_PROVINCIAL = "RESTRICTION_NOT_PROVINCIAL";

/**
 * Attempt to soft-delete a restriction that is already set as deleted.
 */
export const RESTRICTION_IS_DELETED = "RESTRICTION_IS_DELETED";

/**
 * Modified independent status not updated.
 */
export const MODIFIED_INDEPENDENT_STATUS_NOT_UPDATED =
  "MODIFIED_INDEPENDENT_STATUS_NOT_UPDATED";

/**
 * Institution not found.
 */
export const INSTITUTION_NOT_FOUND = "INSTITUTION_NOT_FOUND";

/**
 * An institution, program, and location association was not found.
 */
export const INSTITUTION_PROGRAM_LOCATION_ASSOCIATION_NOT_FOUND =
  "INSTITUTION_PROGRAM_LOCATION_ASSOCIATION_NOT_FOUND";

/**
 * An institution restriction is already active.
 */
export const INSTITUTION_RESTRICTION_ALREADY_ACTIVE =
  "INSTITUTION_RESTRICTION_ALREADY_ACTIVE";

/**
 * No location selected for designation.
 */
export const NO_LOCATION_SELECTED_FOR_DESIGNATION =
  "NO_LOCATION_SELECTED_FOR_DESIGNATION";

/**
 * Field requirements not valid.
 */
export const FIELD_REQUIREMENTS_NOT_VALID = "FIELD_REQUIREMENTS_NOT_VALID";

/**
 * User is not authorized to create a note for the note category.
 */
export const NOTE_CREATION_NOT_AUTHORIZED_FOR_NOTE_CATEGORY =
  "NOTE_CREATION_NOT_AUTHORIZED_FOR_NOTE_CATEGORY";

/**
 * Student disability profile should have its disabilities ordered
 * by priority, starting with 1 and without skipping numbers.
 */
export const DISABILITY_PROFILE_INVALID_PRIORITY =
  "DISABILITY_PROFILE_INVALID_PRIORITY";
/**
 * Student disability profile has invalid disability type when checking
 * the available disability types from the system lookup.
 */
export const DISABILITY_PROFILE_INVALID_DISABILITY_TYPE =
  "DISABILITY_PROFILE_INVALID_DISABILITY_TYPE";
/**
 * Student disability profile has invalid category type when checking
 * the available category types from the system lookup.
 */
export const DISABILITY_PROFILE_INVALID_CATEGORY =
  "DISABILITY_PROFILE_INVALID_CATEGORY";
/**
 * Student disability profile has invalid impairment type when checking
 * the available impairment types from the system lookup.
 */
export const DISABILITY_PROFILE_INVALID_IMPAIRMENT =
  "DISABILITY_PROFILE_INVALID_IMPAIRMENT";
/**
 * Student disability profile has a draft that is expected to be updated
 * but it was not found.
 */
export const DISABILITY_PROFILE_DRAFT_NOT_FOUND =
  "DISABILITY_PROFILE_DRAFT_NOT_FOUND";
/**
 * Student disability profile has a draft that is expected to be completed
 * or deleted, but a new active profile is trying to be created.
 */
export const DISABILITY_PROFILE_COMPLETE_WHEN_DRAFT_ALREADY_EXISTS =
  "DISABILITY_PROFILE_COMPLETE_WHEN_DRAFT_ALREADY_EXISTS";
/**
 * Student disability profile diagnosis category is set as OTHER
 * but the diagnosis notes were not provided.
 */
export const DISABILITY_PROFILE_INVALID_CATEGORY_NOTES =
  "DISABILITY_PROFILE_INVALID_CATEGORY_NOTES";
/**
 * Student disability profile impairments is set as OTHER
 * but the impairments notes were not provided.
 */
export const DISABILITY_PROFILE_INVALID_IMPAIRMENTS_NOTES =
  "DISABILITY_PROFILE_INVALID_IMPAIRMENTS_NOTES";
/**
 * A student disability included in the disability profile was expected to be found
 * to be updated but was not found in the existing profile disabilities.
 */
export const DISABILITY_PROFILE_DISABILITY_NOT_FOUND =
  "DISABILITY_PROFILE_DISABILITY_NOT_FOUND";
/**
 * Returned loan event not found.
 */
export const RETURNED_LOAN_EVENT_NOT_FOUND = "RETURNED_LOAN_EVENT_NOT_FOUND";
/**
 * The returned loan event version is outdated and cannot be updated.
 */
export const RETURNED_LOAN_EVENT_OUTDATED = "RETURNED_LOAN_EVENT_OUTDATED";
/**
 * The returned loan event data is invalid and cannot be processed.
 */
export const INVALID_RETURNED_LOAN_VERSION_DATA =
  "INVALID_RETURNED_LOAN_VERSION_DATA";

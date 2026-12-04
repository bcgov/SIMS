/**
 * Amount of days before a disbursement schedule date is due that
 * it could be included in the e-Cert files to be sent to the
 * federal government.
 */
export const DISBURSEMENT_FILE_GENERATION_ANTICIPATION_DAYS = 5;

/**
 * Reason to be saved while declining an enrolment through ECE file integration.
 */
export const ECE_RESPONSE_COE_DECLINED_REASON =
  "A reason was not provided by your institution. Please speak to your Financial Aid Officer at your institution for details.";

/**
 * Name of the email attachment file sent in ECE Response processing notification.
 */
export const ECE_RESPONSE_ATTACHMENT_FILE_NAME =
  "Processing_Summary_Report.txt";

/**
 * Regex to split a file content string with line breaks.
 */
export const LINE_BREAK_SPLIT_REGEX = /\r\n|\n\r|\n|\r/;
/**
 * Application changes report file name prefix.
 */
export const APPLICATION_CHANGES_REPORT_PREFIX = "PBC.EDU.APPCHANGES";

/**
 * SFTP directory name used to archive files.
 */
export const SFTP_ARCHIVE_DIRECTORY = "Archive";

/**
 * Initial date for the SIMS to SFAS bridge first ever execution.
 */
export const SIMS_TO_SFAS_BRIDGE_FILE_INITIAL_DATE = new Date("2024-01-01");

/**
 * File name part used to store T4A files into the student account.
 */
export const T4A_FILE_PART = "T4A";

/**
 * File group name used to store T4A files into the student account.
 * Also known as category 'Document purpose' for the Ministry users.
 */
export const T4A_FILE_GROUP_NAME = "Tax Documents";

/**
 * Default maximum number of file uploads per batch for a T4A upload enqueuer job.
 */
export const DEFAULT_MAX_FILE_UPLOADS_PER_BATCH = 100;

/**
 * Feature toggle for enabling the returned loans import and generating defaulted student loans file.
 */
export const DEFAULTED_STUDENT_LOANS_FEATURE_TOGGLE =
  "DEFAULTED_STUDENT_LOANS_FILE_GENERATION";

/**
 * Number of days after which a returned loan is considered delinquent.
 */
export const RETURNED_LOANS_DELINQUENT_DAYS = 270;

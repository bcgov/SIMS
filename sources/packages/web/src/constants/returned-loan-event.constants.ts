/**
 * Value for returned loan event country Canada.
 */
export const RETURNED_LOAN_COUNTRY_CANADA = "CANADA";
/**
 * Value for returned loan event country other.
 */
export const RETURNED_LOAN_COUNTRY_OTHER = "OTHER";
/**
 * Maximum loan interest rate (percentage).
 */
export const MAX_LOAN_INTEREST_RATE = 99.9999;
/**
 * Number of days after which a returned loan is considered delinquent.
 */
export const RETURNED_LOANS_DELINQUENT_DAYS = 270;
/**
 * Decimal precision for interest rates.
 */
export const INTEREST_RATE_DECIMAL_PRECISION = 4;
/**
 * Constants for the returned loan event form.
 */
export const ReturnedLoanFormConstants = {
  lastNameMaxLength: 40,
  firstNameMaxLength: 20,
  middleNamesMaxLength: 40,
  addressNameMaxLength: 65,
  addressLine1MaxLength: 50,
  addressLine2MaxLength: 50,
  cityMaxLength: 30,
  otherCountryMaxLength: 28,
  postalCodeMaxLength: 15,
  emailMaxLength: 300,
  phoneNumberRegex: /^\d{10}$/,
  yearMonthFormatRegex: /^\d{4}-(0[1-9]|1[0-2])$/,
} as const;

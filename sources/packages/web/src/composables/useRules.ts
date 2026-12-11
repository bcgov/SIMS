import { useFormatters, useValidators } from "@/composables";
import { isEmail } from "class-validator";

const NOTES_MAX_CHARACTERS = 500;
const GIVEN_NAMES_MAX_LENGTH = 100;
const LAST_NAME_MAX_LENGTH = 100;
const EMAIL_MAX_LENGTH = 300;
const APPLICATION_NUMBER_LENGTH = 10;
const APPLICATION_NUMBER_REGEX = new RegExp(
  String.raw`^\d{${APPLICATION_NUMBER_LENGTH}}$`,
);
const { isSINValid, checkMaxCharacters } = useValidators();
const { parseApplicationNumbers } = useFormatters();

export function useRules() {
  const sinValidationRule = (sin: string) => {
    if (sin) {
      return isSINValid(sin) || "Please provide a proper SIN.";
    }
    return "SIN is required.";
  };

  /**
   * Check if a SIN is valid.
   * @param sin SIN value to be validated.
   * @param fieldName Friendly field name to be used in validation messages.
   * @param isRequiredField Whether the SIN field is required.
   * @returns True if the SIN is valid, otherwise a validation message.
   */
  const checkValidSINRule = (
    sin: string,
    fieldName = "SIN",
    isRequiredField = true,
  ) => {
    if (sin) {
      return isSINValid(sin) || `${fieldName} is invalid.`;
    }
    if (!isRequiredField) {
      return true;
    }
    return `${fieldName} is required.`;
  };

  const checkNotesLengthRule = (notes: string, fieldName = "Note") => {
    return checkLengthRule(notes, NOTES_MAX_CHARACTERS, fieldName);
  };

  const checkGivenNameLengthRule = (givenName: string) => {
    return checkLengthRule(
      givenName,
      GIVEN_NAMES_MAX_LENGTH,
      "Given Names",
      false,
    );
  };

  const checkLastNameLengthRule = (lastName: string) => {
    return checkLengthRule(lastName, LAST_NAME_MAX_LENGTH, "Lastname");
  };

  const checkEmailLengthRule = (email: string) => {
    return checkLengthRule(email, EMAIL_MAX_LENGTH, "Email");
  };

  /**
   * Check if an email address is valid.
   * @param email email address to be validated.
   * @param fieldName friendly field name to be added to the validation message.
   * @param isRequiredField whether the email field is required.
   * @returns true if the email is valid, otherwise a validation message.
   */
  const checkEmailValidationRule = (
    email: string,
    fieldName = "Email",
    isRequiredField = true,
  ) => {
    if (email) {
      return isEmail(email) ? true : `${fieldName} is invalid.`;
    }
    if (!isRequiredField) {
      return true;
    }
    return `${fieldName} is required.`;
  };

  const checkLengthRule = (
    value: string,
    maxLength: number,
    fieldName?: string,
    requiredValidation = true,
  ) => {
    if (value) {
      return (
        checkMaxCharacters(value, maxLength) || `Max ${maxLength} characters.`
      );
    }
    if (!requiredValidation) {
      return true;
    }
    if (fieldName) {
      return `${fieldName} is required.`;
    }
    return "Required field.";
  };

  /**
   * Check if the value matches a regex pattern.
   * @param value value to be checked.
   * @param regex regex pattern to be matched.
   * @param fieldName friendly field name to be added to the validation message.
   * @param isRequiredField whether the field is required.
   * @returns true if the value matches the regex pattern, otherwise a validation message.
   */
  const checkRegexPattern = (
    value: string,
    regex: RegExp,
    fieldName: string,
    isRequiredField = true,
  ) => {
    if (value) {
      return regex.test(value) || `${fieldName} format is invalid.`;
    }
    if (!isRequiredField) {
      return true;
    }
    if (fieldName) {
      return `${fieldName} is required.`;
    }
    return "Required field.";
  };

  const checkStringDateFormatRule = (dateString: string) => {
    if (dateString) {
      return (
        !!dateString.match(/^\d{4}-\d{2}-\d{2}$/) ||
        "Expiry end date is not in right format."
      );
    }
    return "Expiry end date is required.";
  };

  /**
   * Check if a value is truthy and has some length.
   * All values are truthy except false, 0, -0, 0n,
   * "", null, undefined, and NaN.
   * @param value value to be checked.
   * @param fieldName friendly field name to be added
   * to the validation message.
   * @returns true if the value is truthy and has some length,
   * otherwise a validation message.
   */
  const checkNullOrEmptyRule = (value: string | number, fieldName: string) => {
    if (value && value.toString().length > 0) {
      return true;
    }
    return `${fieldName} is required.`;
  };

  const checkOnlyDigitsRule = (value: string, fieldName: string) => {
    if (!/^\d+$/.test(value)) {
      return `${fieldName} is invalid.`;
    }
    return true;
  };

  /**
   * Checks if a number is between a range (inclusive check).
   * @param value value to be checked.
   * @param min min value allowed (inclusive check).
   * @param max max value allowed (inclusive check).
   * @param fieldName optional field name to be added to the message.
   * @param numberFormatter optional formatter to display min and max
   * on the validation message.
   * @returns true if the value is between the min and max value,
   * otherwise a validation message.
   */
  const numberRangeRule = (
    value: string | number,
    min: number,
    max: number,
    fieldName: string,
    numberFormatter?: (value: number | string) => string,
    isRequiredField = true,
  ) => {
    if (!value && value !== 0) {
      return isRequiredField ? `${fieldName} is required.` : true;
    }
    const numberValue = Number.parseFloat(value.toString());
    if (numberValue < min || numberValue > max) {
      let minText = min.toString();
      let maxText = max.toString();
      if (numberFormatter) {
        minText = numberFormatter(minText);
        maxText = numberFormatter(maxText);
      }
      return `${fieldName} must be between ${minText} and ${maxText}.`;
    }
    return true;
  };

  /**
   * Check if a declaration checkbox is checked.
   * @param value value to be checked.
   * @param message optional message to be displayed if not checked.
   * @returns true if the checkbox is checked, otherwise a validation message.
   */
  const requiredDeclarationRule = (
    value: boolean,
    message = "You must confirm to proceed.",
  ) => value || message;

  /**
   * Checks if a list of application numbers is valid.
   * @param value application numbers separated by spaces, line breaks, or commas.
   * @param maxApplicationNumbers max number of application numbers allowed.
   * @returns true if all application numbers are valid and within the max
   * allowed, otherwise a validation message.
   */
  const checkApplicationNumbersRule = (
    value: string,
    maxApplicationNumbers: number,
  ) => {
    const applicationNumbers = parseApplicationNumbers(value);
    if (!applicationNumbers.length) {
      return "Application numbers are required.";
    }
    if (applicationNumbers.length > maxApplicationNumbers) {
      return `A maximum of ${maxApplicationNumbers} application numbers can be submitted at once.`;
    }
    const hasInvalidEntry = applicationNumbers.some(
      (applicationNumber) => !APPLICATION_NUMBER_REGEX.test(applicationNumber),
    );
    if (hasInvalidEntry) {
      return `Each application number must be exactly ${APPLICATION_NUMBER_LENGTH} digits and be separated by spaces, line breaks, or commas.`;
    }
    return true;
  };

  return {
    sinValidationRule,
    checkNotesLengthRule,
    checkStringDateFormatRule,
    checkNullOrEmptyRule,
    checkOnlyDigitsRule,
    checkLengthRule,
    numberRangeRule,
    checkGivenNameLengthRule,
    checkLastNameLengthRule,
    checkEmailLengthRule,
    checkEmailValidationRule,
    checkRegexPattern,
    requiredDeclarationRule,
    checkApplicationNumbersRule,
    checkValidSINRule,
  };
}

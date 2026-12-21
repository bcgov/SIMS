/**
 * commonly used functions
 */
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import localizedFormat from "dayjs/plugin/localizedFormat";
import timezone from "dayjs/plugin/timezone";
import dayOfYear from "dayjs/plugin/dayOfYear";
import isBetween from "dayjs/plugin/isBetween";
import customParseFormat from "dayjs/plugin/customParseFormat";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
dayjs.extend(utc);
dayjs.extend(localizedFormat);
dayjs.extend(timezone);
dayjs.extend(dayOfYear);
dayjs.extend(isBetween);
dayjs.extend(customParseFormat);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

export const DATE_ONLY_ISO_FORMAT = "YYYY-MM-DD";
export const DATE_ONLY_FORMAT = "MMM DD YYYY";
export const DATE_ONLY_FULL_MONTH_FORMAT = "MMMM D, YYYY";
export const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm:ss";
/**
 * Date and time followed by the PCT (UTC-07:00) time zone acronym.
 */
export const DATE_TIME_WITH_TIMEZONE_FORMAT = `${DATE_TIME_FORMAT} [PCT]`;
export const TIMESTAMP_CONTINUOUS_FORMAT = "YYYY-MM-DD_HH.mm.ss";
export const TIMESTAMP_CONTINUOUS_EXTENDED_FORMAT = "YYYYMMDD-HHmmssSSS";
export const PCT_TIMEZONE = "America/Vancouver";
export const ABBREVIATED_MONTH_DATE_FORMAT = "DD-MMM-YYYY";

/**
 * get utc date time now
 * @returns date now in utc
 */
export const getUTCNow = (): Date => {
  return dayjs().utc().toDate();
};

/**
 * Convert the local date to UTC
 * @returns date converted to UTC.
 */
export const getUTC = (localDate: Date): Date => {
  return dayjs(localDate).utc().toDate();
};

/**
 * Checks if the end date is after the start date.
 * @param startDate start date.
 * @param endDate end date.
 * @returns true if end date is after start date, otherwise, false.
 */
export const isAfter = (
  startDate: string | Date,
  endDate: string | Date,
): boolean => {
  return dayjs(endDate).isAfter(startDate);
};

/**
 * Difference in days between endDate and startDate (endDate-startDate) with start and end date inclusive.
 * @param endDate end date.
 * @param startDate start date.
 * @returns the date difference in days.
 */
export const dateDifference = (
  endDate: string | Date,
  startDate: string | Date,
): number => {
  return dayjs(endDate).diff(startDate, "days") + 1;
};

/**
 * Convert the date to (PCT: UTC-07:00).
 * @param date date to be converted to PCT.
 * @param options date conversion options.
 * - `local` if local is set to true,
 * then the offset will be directly append to the date without
 * converting to the timezone actual date,
 * if set to false, the date will be converted
 * to the actual timezone time with offset.
 * `format` date format to be used for the output.
 * @returns date in PCT (UTC-07:00).
 */
export const getPCTDateFormatted = (
  date: string | Date,
  options?: { local?: boolean; format?: string },
): string => {
  const local = options?.local ?? false;
  const format = options?.format ?? DATE_ONLY_ISO_FORMAT;
  return dayjs(date).tz(PCT_TIMEZONE, local).format(format);
};

/**
 * Convert the date to (PCT: UTC-07:00).
 * @param date date to be converted to PCT.
 * @param local, if local is set to true,
 * then the offset will be directly append to the date without
 * converting to the timezone actual date,
 * if set to false, the date will be converted
 * to the actual timezone time with offset.
 * @returns date in PCT (UTC-07:00) in YYYY-MM-DD HH:mm:ss format.
 */
export const getPCTDateTime = (date: string | Date, local = false): string => {
  return dayjs(new Date(date)).tz(PCT_TIMEZONE, local).format(DATE_TIME_FORMAT);
};

/**
 * Convert the date to (PCT: UTC-07:00) including the time zone acronym,
 * for eg, 2027-01-15 12:00:00 PCT.
 * @param date date to be converted, if not provided, the current date will be used.
 * @returns date in PCT (UTC-07:00) in YYYY-MM-DD HH:mm:ss PCT format.
 */
export const getPCTDateTimeWithTimezone = (
  date: string | Date = new Date(),
): string => {
  return dayjs(date).tz(PCT_TIMEZONE).format(DATE_TIME_WITH_TIMEZONE_FORMAT);
};

/***
 * Parse a new string in the expected format YYYY-MM-DD and returns
 * a new Date object with the local time defined as 00:00:00.
 */
export function getDateOnly(stringDate: string): Date | null {
  if (stringDate) {
    return new Date(`${stringDate}T00:00:00`);
  }
  return null;
}

/**
 * Get date from date-string in the given format.
 * @param stringDate date string.
 * @param stringDateFormat date format.
 * @returns parsed date.
 */
export function getDateOnlyFromFormat(
  stringDate: string,
  stringDateFormat: string,
): Date;
/**
 * Get date from date-string in the given format.
 * @param stringDate date string.
 * @param stringDateFormat date format.
 * @param validateFormat validate the date string against date format.
 * @returns parsed date, or null if the date string is not valid
 * against the date format.
 */
export function getDateOnlyFromFormat(
  stringDate: string,
  stringDateFormat: string,
  validateFormat: boolean,
): Date | null;
/**
 * Get date from date-string in the given format.
 * @param stringDate date string.
 * @param stringDateFormat date format.
 * @param validateFormat validate the date string against date format.
 * @returns parsed date, or null if the date string is not valid
 * against the date format.
 */
export function getDateOnlyFromFormat(
  stringDate: string,
  stringDateFormat: string,
  validateFormat = false,
): Date | null {
  const formattedDate = dayjs(stringDate, stringDateFormat, validateFormat);
  if (validateFormat && !formattedDate.isValid()) {
    return null;
  }
  const isoDate = formattedDate.format(DATE_ONLY_ISO_FORMAT);
  return getDateOnly(isoDate);
}

/**
 * Get the date only part of a date/time object.
 * @param date date/time to have the date extracted.
 * @returns date only string in ISO format YYYY-MM-DD.
 */
export function getISODateOnlyString(date: Date | string): string;
/**
 * Get the date only part of a date/time object.
 * If null or undefined is provided, it will return null.
 * @param date date/time to have the date extracted.
 * @returns date only string in ISO format YYYY-MM-DD, or null if no date provided.
 */
export function getISODateOnlyString(date?: Date | string): null;
/**
 * Get the date only part of a date/time object.
 * If null or undefined is provided, it will return null.
 * @param date date/time to have the date extracted.
 * @returns date only string in ISO format YYYY-MM-DD, or null if no date provided.
 */
export function getISODateOnlyString(date?: Date | string): string | null {
  if (!date) {
    return null;
  }
  return dayjs(date).format(DATE_ONLY_ISO_FORMAT);
}

/**
 * Get the extended date format(2021 Mar 22) for the date given
 * @param date date to be retrieved as Extended date format
 * @returns extended date format like Mar 22 2021
 */
export function getDateOnlyFormat(date?: string | Date): string | undefined {
  if (date) {
    return dayjs(date).format(DATE_ONLY_FORMAT);
  }
  return undefined;
}

/**
 * Get the abbreviated date format(22-Mar-2021) for the date given
 * @param date date to be formatted.
 * @returns abbreviated date format like 22-Mar-2021
 */
export function getAbbreviatedDateOnlyFormat(
  date?: string | Date,
): string | undefined {
  if (date) {
    return dayjs(date).format(ABBREVIATED_MONTH_DATE_FORMAT);
  }
  return undefined;
}

/**
 * Get the date formatted as date only with the full month.
 * @param date date to be formatted.
 * @returns formatted date.
 */
export function getDateOnlyFullMonthFormat(
  date?: string | Date,
): string | undefined {
  if (date) {
    return dayjs(date).format(DATE_ONLY_FULL_MONTH_FORMAT);
  }
  return undefined;
}

/**
 *
 * @param date Add days to a given date.
 * @param daysToAdd
 * @returns Date.
 */
export const addDays = (daysToAdd: number, date?: Date | string): Date => {
  return dayjs(date ? date : new Date())
    .add(daysToAdd, "day")
    .toDate();
};

/**
 * Add hours to a given date.
 * @param hoursToAdd number of hours to be added.
 * @param date date to be added hours.
 * @returns a new date with hours added.
 */
export const addHours = (hoursToAdd: number, date?: Date | string): Date => {
  return dayjs(date ?? new Date())
    .add(hoursToAdd, "hour")
    .toDate();
};

/**
 * Add units amounts (days, months, years) to a date and returns it as a date only ISO string.
 * @param date date to be incremented (to subtract just provide a negative value).
 * @param toAdd value of the units to be added.
 * @param unit unit type.
 * @returns date only as ISO string (YYYY-MM-DD).
 */
export function addToDateOnlyString(
  date: string | Date,
  toAdd: number,
  unit: dayjs.ManipulateType,
): string | undefined {
  if (date) {
    return getISODateOnlyString(dayjs(date).add(toAdd, unit).toDate());
  }
  return undefined;
}

/**
 * Return a PCT timestamp with date and time in continuous format
 * mainly used to append in filename.
 * @param date date to be converted, if not provided, the current date will be used.
 * @returns timestamp.
 */
export function getFileNameAsCurrentTimestamp(date?: Date): string {
  return dayjs(date ?? new Date())
    .tz(PCT_TIMEZONE)
    .format(TIMESTAMP_CONTINUOUS_FORMAT);
}

/**
 * Return a PCT timestamp with date and time in customized continuous format
 * mainly used to append in filename.
 * @returns timestamp.
 */
export function getFileNameAsExtendedCurrentTimestamp(): string {
  return dayjs(new Date())
    .tz(PCT_TIMEZONE)
    .format(TIMESTAMP_CONTINUOUS_EXTENDED_FORMAT);
}

/**
 * Period defined by a start and end date.
 */
export interface Period {
  startDate: Date | string;
  endDate: Date | string;
}

/**
 * Checks if date is between a period (inclusive check).
 * @param date date to be checked.
 * @param period period to be checked.
 * @returns true if the date belongs to the period.
 */
export function isBetweenPeriod(date: Date | string, period: Period): boolean {
  return dayjs(date).isBetween(period.startDate, period.endDate, "days", "[]");
}

/**
 * Checks if the periodA has any overlap with the periodB.
 * @param periodA first period to be tested.
 * @param periodB second period to be tested.
 * @returns true if the periods have some overlap, otherwise, false.
 */
export function hasPeriodOverlap(periodA: Period, periodB: Period): boolean {
  return (
    // Start date is in between the periodB (inclusive check).
    isBetweenPeriod(periodA.startDate, periodB) ||
    // End date is in between the periodB (inclusive check).
    isBetweenPeriod(periodA.endDate, periodB) ||
    // PeriodA fully contains period B.
    (dayjs(periodA.startDate).isBefore(periodB.startDate) &&
      dayjs(periodA.endDate).isAfter(periodB.endDate))
  );
}

/**
 * Checks if there is any intersection between all the periods provided.
 * @param periods periods to check for intersections.
 * @returns true if any period has a intersection with any other period.
 */
export function hasSomePeriodOverlap(periods: Period[]): boolean {
  for (let i = 0; i < periods.length; i++) {
    // Period to be tested against all the others.
    const currentPeriod = periods[i];
    // All periods but the currentPeriod.
    const testPeriods = periods.filter((_, index) => index !== i);
    const hasSomeIntersection = testPeriods.some((testPeriod) =>
      hasPeriodOverlap(currentPeriod, testPeriod),
    );
    if (hasSomeIntersection) {
      return true;
    }
  }
  return false;
}

/**
 * Validates if the given date is before
 * the date which is expected to be before given date.
 * @param givenDate given date.
 * @param expectedBeforeGivenDate expected before given date.
 * @returns if the given date is before
 * the date which is expected to be before given date.
 */
export function isBeforeDate(
  givenDate: string | Date,
  expectedBeforeGivenDate: string | Date,
): boolean {
  return dayjs(givenDate).isBefore(dayjs.utc(expectedBeforeGivenDate));
}

/**
 * Format date as per the given date format.
 * @param date date
 * @param dateFormat date format.
 * @returns date string as per the given format.
 */
export function formatDate(
  date: Date | string,
  dateFormat: string,
): string | null {
  if (!date) {
    return null;
  }
  return dayjs(date).format(dateFormat);
}

/**
 * Checks if the end date is after or same as the start date.
 * @param startDate start date.
 * @param endDate end date.
 * @returns true if end date is after or same as the start date, otherwise, false.
 */
export const isSameOrAfterDate = (
  startDate: string | Date,
  endDate: string | Date,
): boolean => {
  return dayjs(endDate).isSameOrAfter(startDate);
};

/**
 * Get the last year of the current fiscal year for a given date.
 * The fiscal year starts on April 1st of the current year
 * and it ends on March 31st of the next year, which means
 * it can be referred as 2025-26. This method will return the last
 * year of the current fiscal year, which is 2026 in this case.
 * @param date the date to be checked.
 * @returns fiscal year, for instance, 2026 for 2025-26 fiscal year.
 */
export function getFiscalYear(date: Date): number {
  const referenceYear = date.getFullYear();
  if (date.getMonth() >= 3) {
    // Any date at or after April 1st of the current year is in
    // the next year reference fiscal year convention.
    return referenceYear + 1;
  }
  return referenceYear;
}

/**
 * Checks if the date provided is less than given number of weeks from current date
 * or a reference date.
 * @param date date provided.
 * @param weeks given number of weeks.
 * @param options options.
 * - `referenceDate` alternative date to compare.
 * @returns flag indicating if the date is before given number of weeks.
 */
export function isLessThanGivenWeeks(
  date: string | Date,
  weeks: number,
  options?: { referenceDate?: string | Date },
): boolean {
  const referenceDate = options?.referenceDate ?? new Date();
  return dayjs(date).isBefore(dayjs(referenceDate).add(weeks, "week"));
}

/**
 * Checks if a person has reached the given age on a reference date,
 * that is, if the birthday of the given age happens on or before the reference date.
 * If the date of birth or the reference date is missing, or the date of birth
 * is not a valid date only (YYYY-MM-DD), false is returned.
 * @param dateOfBirth date of birth in the format YYYY-MM-DD.
 * @param age age to be reached.
 * @param referenceDate date to check the age against.
 * @returns true if the person has reached the given age on the reference date,
 * otherwise, false.
 */
export function hasReachedAgeOnDate(
  dateOfBirth: string,
  age: number,
  referenceDate: string | Date,
): boolean {
  if (!dateOfBirth || !referenceDate) {
    return false;
  }
  const birthDate = dayjs(dateOfBirth, DATE_ONLY_ISO_FORMAT, true);
  if (!birthDate.isValid()) {
    return false;
  }
  return birthDate.add(age, "year").isSameOrBefore(dayjs(referenceDate), "day");
}

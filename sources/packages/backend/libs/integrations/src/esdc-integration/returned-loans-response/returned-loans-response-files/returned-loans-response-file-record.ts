import {
  RETURNED_LOANS_RESPONSE_DATE_FORMAT,
  ReturnedLoansResponseRecordType,
} from "../models/returned-loans-response.model";
import { getDateOnlyFromFormat } from "@sims/utilities";

/**
 * Base class for returned loans response file record.
 */
export abstract class ReturnedLoansResponseFileRecord {
  constructor(readonly line: string) {}

  /**
   * Record type of the record in the file.
   */
  get recordType(): ReturnedLoansResponseRecordType {
    return this.line.substring(0, 2) as ReturnedLoansResponseRecordType;
  }

  /**
   * Converts a date string from the response file to a Date object.
   * @param dateText Date string in the format specified by date format.
   * @returns Date object representing the date or null if the date is invalid.
   */
  protected convertToDateRecord(dateText: string): Date | null {
    return getDateOnlyFromFormat(
      dateText,
      RETURNED_LOANS_RESPONSE_DATE_FORMAT,
      true,
    );
  }

  /**
   * Validates the record.
   * @param params validation parameters to be used for validating the record.
   * @returns Validation errors as an array of strings.
   */
  abstract validate(params?: Record<string, unknown>): string[];
}

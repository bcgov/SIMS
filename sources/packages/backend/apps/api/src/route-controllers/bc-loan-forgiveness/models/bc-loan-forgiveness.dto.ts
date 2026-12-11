import { NOTE_DESCRIPTION_MAX_LENGTH } from "@sims/sims-db";
import { Transform } from "class-transformer";
import { IsNotEmpty, MaxLength } from "class-validator";

/**
 * Note to be created for the BC Loan Forgiveness of a student.
 */
export class BCLoanForgivenessNoteAPIInDTO {
  /**
   * Note description. Leading and trailing whitespaces are removed to
   * ensure that a note with only whitespaces is considered empty.
   */
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsNotEmpty()
  @MaxLength(NOTE_DESCRIPTION_MAX_LENGTH)
  description: string;
}

/**
 * Note created for the BC Loan Forgiveness of a student.
 */
export class BCLoanForgivenessNoteAPIOutDTO {
  id: number;
  description: string;
  createdBy: string;
  createdAt: Date;
}

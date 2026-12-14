/**
 * Note created for the BC Loan Forgiveness of a student.
 */
export interface BCLoanForgivenessNoteAPIOutDTO {
  id: number;
  description: string;
  createdBy: string;
  createdAt: Date;
}

/**
 * Note to be created for the BC Loan Forgiveness of a student.
 */
export interface BCLoanForgivenessNoteAPIInDTO {
  description: string;
}

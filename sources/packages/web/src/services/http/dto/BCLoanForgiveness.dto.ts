/**
 * Note created on the BC Loan Forgiveness management page.
 */
export interface BCLoanForgivenessNoteAPIOutDTO {
  id: number;
  description: string;
  createdBy: string;
  createdAt: Date;
}

/**
 * Note to be created on the BC Loan Forgiveness management page.
 */
export interface BCLoanForgivenessNoteAPIInDTO {
  description: string;
}

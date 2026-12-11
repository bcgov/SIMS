import HttpBaseClient from "@/services/http/common/HttpBaseClient";
import {
  BCLoanForgivenessNoteAPIInDTO,
  BCLoanForgivenessNoteAPIOutDTO,
  PrimaryIdentifierAPIOutDTO,
} from "@/services/http/dto";

/**
 * Http API client for BC Loan Forgiveness.
 */
export class BCLoanForgivenessApi extends HttpBaseClient {
  /**
   * Gets the BC Loan Forgiveness notes of a student, most recent first.
   * @param studentId ID of the student.
   * @returns BC Loan Forgiveness notes.
   */
  async getNotes(studentId: number): Promise<BCLoanForgivenessNoteAPIOutDTO[]> {
    return this.getCall(
      this.addClientRoot(`bc-loan-forgiveness/student/${studentId}/notes`),
    );
  }

  /**
   * Adds a BC Loan Forgiveness note to a student.
   * @param studentId ID of the student.
   * @param payload note to be created.
   * @returns created note ID.
   */
  async addNote(
    studentId: number,
    payload: BCLoanForgivenessNoteAPIInDTO,
  ): Promise<PrimaryIdentifierAPIOutDTO> {
    return this.postCall(
      this.addClientRoot(`bc-loan-forgiveness/student/${studentId}/notes`),
      payload,
    );
  }
}

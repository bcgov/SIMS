import ApiClient from "@/services/http/ApiClient";
import {
  BCLoanForgivenessNoteAPIInDTO,
  BCLoanForgivenessNoteAPIOutDTO,
  PrimaryIdentifierAPIOutDTO,
} from "@/services/http/dto";

export class BCLoanForgivenessService {
  // Shared Instance
  private static instance: BCLoanForgivenessService;

  static get shared(): BCLoanForgivenessService {
    return this.instance || (this.instance = new this());
  }

  /**
   * Gets the BC Loan Forgiveness notes of a student, most recent first.
   * @param studentId ID of the student.
   * @returns BC Loan Forgiveness notes.
   */
  async getNotes(studentId: number): Promise<BCLoanForgivenessNoteAPIOutDTO[]> {
    return ApiClient.BCLoanForgivenessApi.getNotes(studentId);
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
    return ApiClient.BCLoanForgivenessApi.addNote(studentId, payload);
  }
}

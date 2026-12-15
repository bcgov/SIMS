import HttpBaseClient from "@/services/http/common/HttpBaseClient";
import {
  BCLoanForgivenessNoteAPIInDTO,
  BCLoanForgivenessNoteAPIOutDTO,
  NoteAPIInDTO,
  PrimaryIdentifierAPIOutDTO,
} from "@/services/http/dto";
import { NoteItemModel, NoteType } from "@/types";

/**
 * Http API client for Notes.
 */
export class NoteApi extends HttpBaseClient {
  async addInstitutionNote(
    institutionId: number,
    note: NoteAPIInDTO,
  ): Promise<void> {
    await this.postCall(
      this.addClientRoot(`note/institution/${institutionId}`),
      note,
    );
  }

  async addStudentNote(studentId: number, note: NoteAPIInDTO): Promise<void> {
    await this.postCall(this.addClientRoot(`note/student/${studentId}`), note);
  }

  /**
   * Gets notes for an Institution.
   * @param institutionId Institution ID.
   * @param noteTypes note types to filter the notes.
   * @returns institution notes.
   */
  async getInstitutionNotes(
    institutionId: number,
    noteTypes?: NoteType[],
  ): Promise<NoteItemModel[]> {
    let url = `note/institution/${institutionId}`;
    if (noteTypes?.length) {
      url += `?noteTypes=${noteTypes.join(",")}`;
    }
    return this.getCall<NoteItemModel[]>(this.addClientRoot(url));
  }

  /**
   * Get notes for a student.
   * @param studentId Student ID.
   * @param noteTypes note types to filter the notes.
   * @returns student notes.
   */
  async getStudentNotes(
    studentId: number,
    noteTypes?: NoteType[],
  ): Promise<NoteItemModel[]> {
    let url = `note/student/${studentId}`;
    if (noteTypes?.length) {
      url += `?noteTypes=${noteTypes.join(",")}`;
    }
    return this.getCall<NoteItemModel[]>(this.addClientRoot(url));
  }

  /**
   * Gets the BC Loan Forgiveness notes of a student, most recent first.
   * @param studentId ID of the student.
   * @returns BC Loan Forgiveness notes.
   */
  async getBCLoanForgivenessNotes(
    studentId: number,
  ): Promise<BCLoanForgivenessNoteAPIOutDTO[]> {
    return this.getCall(
      this.addClientRoot(`note/student/${studentId}/bc-loan-forgiveness`),
    );
  }

  /**
   * Adds a BC Loan Forgiveness note to a student.
   * @param studentId ID of the student.
   * @param payload note to be created.
   * @returns created note ID.
   */
  async addBCLoanForgivenessNote(
    studentId: number,
    payload: BCLoanForgivenessNoteAPIInDTO,
  ): Promise<PrimaryIdentifierAPIOutDTO> {
    return this.postCall(
      this.addClientRoot(`note/student/${studentId}/bc-loan-forgiveness`),
      payload,
    );
  }
}

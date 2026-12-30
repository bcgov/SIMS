import { Injectable } from "@nestjs/common";
import { CreatedStudentNote, StudentNote } from "./note.models";
import { Institution, Note, NoteType, Student, User } from "@sims/sims-db";
import { ColumnNames, TableNames } from "@sims/sims-db/constant";
import { EntityManager } from "typeorm";

/**
 * Shared service layer for Note.
 */
@Injectable()
export class NoteSharedService {
  /**
   * Creates a new note and associate it with the student.
   * This method is most likely to be used alongside with some other
   * DB data changes and must be executed in a DB transaction.
   * @param studentId student to have the note associated.
   * @param noteType note type.
   * @param noteDescription note description.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager transactional entity manager.
   * @param auditDate optional date to be used as the note creation and update date instead of the database default.
   * @returns note created for the student.
   */
  async createStudentNote(
    studentId: number,
    noteType: NoteType,
    noteDescription: string,
    auditUserId: number,
    entityManager: EntityManager,
    auditDate?: Date,
  ): Promise<Note> {
    // Create the note to be associated with the student.
    const savedNote = await this.createNote(
      noteType,
      noteDescription,
      auditUserId,
      entityManager,
      auditDate,
    );
    // Associate the created note with the student.
    await this.createStudentNoteRelation(
      { id: studentId } as Student,
      [savedNote],
      entityManager,
    );
    return savedNote;
  }

  /**
   * Creates multiple notes and associates each one with its respective student.
   * @param studentNotes notes to be created, each one associated with a student.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager transactional entity manager.
   * @returns notes created, each one associated with its respective student.
   */
  async createStudentNotes(
    studentNotes: StudentNote[],
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<CreatedStudentNote[]> {
    if (!studentNotes.length) {
      return [];
    }
    const createdStudentNotes = studentNotes.map((studentNote) => ({
      studentId: studentNote.studentId,
      note: this.buildNote(
        studentNote.noteType,
        studentNote.description,
        auditUserId,
      ),
    }));
    // Single bulk save for all the notes.
    await entityManager
      .getRepository(Note)
      .save(createdStudentNotes.map(({ note }) => note));
    // Single bulk insert for all the student-note associations.
    await entityManager
      .createQueryBuilder()
      .insert()
      .into(TableNames.StudentNotes)
      .values(
        createdStudentNotes.map((createdStudentNote) => ({
          [ColumnNames.StudentId]: createdStudentNote.studentId,
          [ColumnNames.NoteId]: createdStudentNote.note.id,
        })),
      )
      .execute();
    return createdStudentNotes;
  }

  /**
   * Associates an existing note with the student.
   * @param student student to have the note associated.
   * @param notes notes to be associated with the student.
   * @param entityManager transactional entity manager.
   */
  async createStudentNoteRelation(
    student: Student,
    notes: Note[],
    entityManager: EntityManager,
  ): Promise<void> {
    await entityManager
      .getRepository(Student)
      .createQueryBuilder()
      .relation(Student, "notes")
      .of(student)
      .add(notes);
  }

  /**
   * Creates a new BC Loan Forgiveness note and associates it with the student.
   * These notes are associated with the student using a dedicated relation to
   * ensure they are never returned along with the general student notes.
   * @param studentId student to have the note associated.
   * @param noteDescription note description.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager transactional entity manager.
   * @returns note created for the student.
   */
  async createBCLoanForgivenessNote(
    studentId: number,
    noteDescription: string,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<Note> {
    const savedNote = await this.createNote(
      NoteType.BCLoanForgiveness,
      noteDescription,
      auditUserId,
      entityManager,
    );
    await entityManager
      .getRepository(Student)
      .createQueryBuilder()
      .relation(Student, "bcLoanForgivenessNotes")
      .of({ id: studentId } as Student)
      .add(savedNote);
    return savedNote;
  }

  /**
   * Creates a new note and associates it with the institution.
   * This method is most likely to be used alongside with some other
   * DB data changes and must be executed in a DB transaction.
   * @param institutionId institution to have the note associated.
   * @param noteType note type.
   * @param noteDescription note description.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager transactional entity manager.
   * @returns saved Note.
   */
  async createInstitutionNote(
    institutionId: number,
    noteType: NoteType,
    noteDescription: string,
    auditUserId: number,
    entityManager: EntityManager,
  ): Promise<Note> {
    // Create the note to be associated with the institution.
    const savedNote = await this.createNote(
      noteType,
      noteDescription,
      auditUserId,
      entityManager,
    );
    // Associate the created note with the institution.
    await entityManager
      .getRepository(Institution)
      .createQueryBuilder()
      .relation(Institution, "notes")
      .of({ id: institutionId } as Institution)
      .add(savedNote);
    return savedNote;
  }

  /**
   * Creates a new note.
   * This method is most likely to be used alongside with some other
   * DB data changes and must be executed in a DB transaction.
   * @param noteType note type.
   * @param noteDescription note description.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param entityManager transactional entity manager.
   * @param auditDate optional date to be used as the note creation and update date instead of the database default.
   * @returns saved Note.
   */
  private async createNote(
    noteType: NoteType,
    noteDescription: string,
    auditUserId: number,
    entityManager: EntityManager,
    auditDate?: Date,
  ): Promise<Note> {
    // Create the note to be associated with the student or the institution user.
    const newNote = this.buildNote(
      noteType,
      noteDescription,
      auditUserId,
      auditDate,
    );
    return entityManager.getRepository(Note).save(newNote);
  }

  /**
   * Builds a new note to be persisted.
   * @param noteType note type.
   * @param noteDescription note description.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param auditDate optional date to be used as the note creation and update date instead of the database default.
   * @returns note to be saved.
   */
  private buildNote(
    noteType: NoteType,
    noteDescription: string,
    auditUserId: number,
    auditDate?: Date,
  ): Note {
    const newNote = new Note();
    newNote.description = noteDescription;
    newNote.noteType = noteType;
    newNote.creator = { id: auditUserId } as User;
    if (auditDate) {
      newNote.createdAt = auditDate;
      newNote.updatedAt = auditDate;
    }
    return newNote;
  }
}

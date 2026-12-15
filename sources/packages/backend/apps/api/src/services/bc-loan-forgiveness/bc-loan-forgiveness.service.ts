import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, IsNull, Not, Repository } from "typeorm";
import { Note, Student } from "@sims/sims-db";
import { NoteSharedService } from "@sims/services";

/**
 * Manages the BC Loan Forgiveness of a student, including the approval check
 * and the notes, which are kept apart from the general student notes.
 */
@Injectable()
export class BCLoanForgivenessService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Student)
    private readonly studentRepo: Repository<Student>,
    private readonly noteSharedService: NoteSharedService,
  ) {}

  /**
   * Checks if the student has an approved BC Loan Forgiveness application.
   * @param studentId student to be verified.
   * @returns true if the student was found and has an approved BC Loan Forgiveness application, otherwise false.
   */
  hasApproval(studentId: number): Promise<boolean> {
    return this.studentRepo.exists({
      where: {
        id: studentId,
        bcLoanForgivenessFormSubmissionItem: Not(IsNull()),
      },
    });
  }

  /**
   * Gets the BC Loan Forgiveness notes of a student, most recent first.
   * These notes are not part of the general student notes.
   * @param studentId student to have the notes retrieved.
   * @returns student BC Loan Forgiveness notes.
   */
  async getNotes(studentId: number): Promise<Note[]> {
    const student = await this.studentRepo
      .createQueryBuilder("student")
      .select([
        "note.id",
        "student.id",
        "note.description",
        "note.createdAt",
        "user.firstName",
        "user.lastName",
      ])
      .innerJoin("student.bcLoanForgivenessNotes", "note")
      .innerJoin("note.creator", "user")
      .where("student.id = :studentId", { studentId })
      .orderBy("note.id", "DESC")
      .getOne();
    return student?.bcLoanForgivenessNotes ?? [];
  }

  /**
   * Adds a BC Loan Forgiveness note to a student.
   * These notes are not part of the general student notes.
   * @param studentId student to have the note associated.
   * @param noteDescription note description.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @returns saved note.
   */
  addNote(
    studentId: number,
    noteDescription: string,
    auditUserId: number,
  ): Promise<Note> {
    return this.dataSource.transaction(async (transactionalEntityManager) => {
      return this.noteSharedService.createBCLoanForgivenessNote(
        studentId,
        noteDescription,
        auditUserId,
        transactionalEntityManager,
      );
    });
  }
}

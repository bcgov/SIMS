import { Institution, Note, NoteType, Student, User } from "@sims/sims-db";
import { faker } from "@faker-js/faker";
import { DataSource, EntityTarget } from "typeorm";
import { createFakeUser } from "./user";

export function createFakeNote(
  noteType = NoteType.General,
  relations?: {
    creator: User;
  },
): Note {
  const note = new Note();
  note.noteType = noteType;
  note.description = faker.lorem.words(10);
  note.creator = relations?.creator ?? createFakeUser();
  return note;
}

/**
 * Create fake institution notes for the given institution.
 * @param dataSource persistence data source.
 * @param notes notes.
 * @param institutionId institution.
 * @param auditUser user who is creating institution notes.
 * When the value is not provided a user is created to save notes.
 * @returns institution notes.
 */
export function saveFakeInstitutionNotes(
  dataSource: DataSource,
  notes: Note[],
  institutionId: number,
  auditUser?: User,
): Promise<Note[]> {
  return saveFakeNotes(
    dataSource,
    Institution,
    "notes",
    institutionId,
    notes,
    auditUser,
  );
}

/**
 * Create fake student notes for the given student.
 * @param dataSource persistence data source.
 * @param notes notes.
 * @param studentId student.
 * @param auditUser user who is creating student notes.
 * When the value is not provided a user is created to save notes.
 * @returns student notes.
 */
export function saveFakeStudentNotes(
  dataSource: DataSource,
  notes: Note[],
  studentId: number,
  auditUser?: User,
): Promise<Note[]> {
  return saveFakeNotes(
    dataSource,
    Student,
    "notes",
    studentId,
    notes,
    auditUser,
  );
}

/**
 * Create fake BC Loan Forgiveness notes for the given student.
 * @param dataSource persistence data source.
 * @param notes notes.
 * @param studentId student.
 * @param auditUser user who is creating the BC Loan Forgiveness notes.
 * When the value is not provided a user is created to save notes.
 * @returns BC Loan Forgiveness notes.
 */
export function saveFakeBCLoanForgivenessNotes(
  dataSource: DataSource,
  notes: Note[],
  studentId: number,
  auditUser?: User,
): Promise<Note[]> {
  return saveFakeNotes(
    dataSource,
    Student,
    "bcLoanForgivenessNotes",
    studentId,
    notes,
    auditUser,
  );
}

/**
 * Saves the notes and associates them with the owner using the given relation.
 * @param dataSource persistence data source.
 * @param ownerEntity entity that owns the relation with the notes.
 * @param relationName name of the owner relation that holds the notes.
 * @param ownerId ID of the owner to have the notes associated.
 * @param notes notes.
 * @param auditUser user who is creating the notes.
 * When the value is not provided a user is created to save notes.
 * @returns persisted notes.
 */
async function saveFakeNotes<Owner extends Institution | Student>(
  dataSource: DataSource,
  ownerEntity: EntityTarget<Owner>,
  relationName: keyof Owner & string,
  ownerId: number,
  notes: Note[],
  auditUser?: User,
): Promise<Note[]> {
  if (!notes.length) {
    return [];
  }
  const user =
    auditUser ?? (await dataSource.getRepository(User).save(createFakeUser()));
  for (const note of notes) {
    note.creator = user;
  }
  const persistedNotes = await dataSource.getRepository(Note).save(notes);
  await dataSource
    .getRepository(ownerEntity)
    .createQueryBuilder()
    .relation(ownerEntity, relationName)
    .of(ownerId)
    .add(persistedNotes);
  return persistedNotes;
}

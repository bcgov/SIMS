import { HttpStatus, INestApplication } from "@nestjs/common";
import { TestingModule } from "@nestjs/testing";
import request from "supertest";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
  getAESTUser,
  removeJWTUserRoles,
} from "../../../../testHelpers";
import {
  createE2EDataSources,
  E2EDataSources,
  saveFakeStudent,
} from "@sims/test-utils";
import { NoteType, User } from "@sims/sims-db";
import { Role } from "../../../../auth";

describe("NoteAESTController(e2e)-addBCLoanForgivenessNote", () => {
  let app: INestApplication;
  let appModule: TestingModule;
  let db: E2EDataSources;
  let ministryUser: User;

  beforeAll(async () => {
    const { nestApplication, module, dataSource } =
      await createTestingAppModule();
    app = nestApplication;
    appModule = module;
    db = createE2EDataSources(dataSource);
    ministryUser = await getAESTUser(
      dataSource,
      AESTGroups.BusinessAdministrators,
    );
  });

  it("Should create a BC Loan Forgiveness note for the student, without adding it to the student notes, when a valid note is provided.", async () => {
    // Arrange
    const student = await saveFakeStudent(db.dataSource);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act
    let createdNoteId: number;
    await request(app.getHttpServer())
      .post(getEndpoint(student.id))
      .send({ description: "BC Loan Forgiveness note." })
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.CREATED)
      .then((response) => {
        createdNoteId = response.body.id;
      });

    // Assert
    const createdNote = await db.note.findOne({
      select: {
        id: true,
        description: true,
        noteType: true,
        creator: { id: true },
      },
      relations: { creator: true },
      loadEagerRelations: false,
      where: { id: createdNoteId },
    });
    expect(createdNote).toEqual({
      id: createdNoteId,
      description: "BC Loan Forgiveness note.",
      noteType: NoteType.BCLoanForgiveness,
      creator: { id: ministryUser.id },
    });
    const studentWithNotes = await db.student.findOne({
      select: {
        id: true,
        notes: { id: true },
        bcLoanForgivenessNotes: { id: true },
      },
      relations: { notes: true, bcLoanForgivenessNotes: true },
      loadEagerRelations: false,
      where: { id: student.id },
    });
    expect(studentWithNotes.bcLoanForgivenessNotes).toEqual([
      { id: createdNoteId },
    ]);
    expect(studentWithNotes.notes).toEqual([]);
  });

  it("Should throw a not found error when the student does not exist.", async () => {
    // Arrange
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(getEndpoint(999999))
      .send({ description: "BC Loan Forgiveness note." })
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        statusCode: HttpStatus.NOT_FOUND,
        message: "Student not found.",
        error: "Not Found",
      });
  });

  it("Should throw a forbidden error when the Ministry user does not have the BC Loan Forgiveness role.", async () => {
    // Arrange
    const student = await saveFakeStudent(db.dataSource);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    await removeJWTUserRoles(appModule, [Role.StudentEditBCLoanForgiveness]);

    // Act/Assert
    await request(app.getHttpServer())
      .post(getEndpoint(student.id))
      .send({ description: "BC Loan Forgiveness note." })
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.FORBIDDEN);
  });

  afterAll(async () => {
    await app?.close();
  });
});

/**
 * Get the BC Loan Forgiveness notes endpoint for a specific student.
 * @param studentId student identifier.
 * @returns BC Loan Forgiveness notes endpoint.
 */
function getEndpoint(studentId: number): string {
  return `/aest/note/student/${studentId}/bc-loan-forgiveness`;
}

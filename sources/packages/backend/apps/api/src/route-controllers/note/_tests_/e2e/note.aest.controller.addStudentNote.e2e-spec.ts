import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import {
  createE2EDataSources,
  E2EDataSources,
  saveFakeStudent,
} from "@sims/test-utils";
import { NoteType } from "@sims/sims-db";
import { NoteAPIInDTO } from "../../models/note.dto";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  getAESTToken,
  createTestingAppModule,
} from "../../../../testHelpers";

describe("NoteAESTController(e2e)-addStudentNotes", () => {
  let app: INestApplication;
  let db: E2EDataSources;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    db = createE2EDataSources(dataSource);
  });

  it("Should allow create student notes when the user belongs to expected AEST users groups.", async () => {
    // Arrange
    const student = await saveFakeStudent(db.dataSource);
    const endpoint = `/aest/note/student/${student.id}`;
    const note = {
      noteType: NoteType.General,
      description: "Test note.",
    } as NoteAPIInDTO;
    let createdNoteId: number;

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(note)
      .auth(
        await getAESTToken(AESTGroups.BusinessAdministrators),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.CREATED)
      .then((response) => {
        createdNoteId = response.body.id;
      });
    const createdNote = await db.note.findOne({
      select: { noteType: true, description: true },
      where: { id: createdNoteId },
    });
    expect(createdNote.noteType).toBe(note.noteType);
    expect(createdNote.description).toBe(note.description);
  });

  it("Should throw forbidden error when the user does not belong to expected AEST users groups.", async () => {
    // Arrange
    const note = {
      noteType: NoteType.General,
      description: "Test note.",
    } as NoteAPIInDTO;

    // Act/Assert
    await request(app.getHttpServer())
      .post("/aest/note/student/99999")
      .send(note)
      .auth(await getAESTToken(), BEARER_AUTH_TYPE)
      .expect(HttpStatus.FORBIDDEN);
  });

  it("Should throw not found error when student id is not valid.", async () => {
    // Arrange
    const note = {
      noteType: NoteType.General,
      description: "Test note.",
    } as NoteAPIInDTO;

    // Act/Assert
    await request(app.getHttpServer())
      .post("/aest/note/student/99999")
      .send(note)
      .auth(
        await getAESTToken(AESTGroups.BusinessAdministrators),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        statusCode: 404,
        message: "Student not found.",
        error: "Not Found",
      });
  });

  it("Should throw bad request error when note type is not valid.", async () => {
    // Arrange/Act/Assert
    await request(app.getHttpServer())
      .post("/aest/note/student/9999")
      .send({ noteType: "invalid note type", description: "test note." })
      .auth(
        await getAESTToken(AESTGroups.BusinessAdministrators),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        statusCode: HttpStatus.BAD_REQUEST,
        message: [
          "noteType must be one of the following values: General, Application, Student appeal, Student form, Program, Restriction, Designation, Overaward, System Actions, BC Loan Forgiveness",
        ],
        error: "Bad Request",
      });
  });

  [NoteType.StudentAppeal, NoteType.StudentForm].forEach(
    (restrictedNoteType) => {
      it(`Should create a note for category ${restrictedNoteType} when the user has authorization for this note type.`, async () => {
        // Arrange
        const student = await saveFakeStudent(db.dataSource);
        const endpoint = `/aest/note/student/${student.id}`;

        // Act/Assert
        await request(app.getHttpServer())
          .post(endpoint)
          .send({ noteType: restrictedNoteType, description: "test note." })
          .auth(
            await getAESTToken(AESTGroups.BusinessAdministrators),
            BEARER_AUTH_TYPE,
          )
          .expect(HttpStatus.CREATED);
      });
    },
  );

  [NoteType.StudentAppeal, NoteType.StudentForm].forEach(
    (restrictedNoteType) => {
      it(`Should throw forbidden error when trying to create a ${restrictedNoteType} but the user does not have authorization for this note type.`, async () => {
        // Arrange
        const student = await saveFakeStudent(db.dataSource);
        const endpoint = `/aest/note/student/${student.id}`;

        // Act/Assert
        await request(app.getHttpServer())
          .post(endpoint)
          .send({ noteType: restrictedNoteType, description: "test note." })
          .auth(await getAESTToken(AESTGroups.Operations), BEARER_AUTH_TYPE)
          .expect(HttpStatus.FORBIDDEN)
          .expect({
            message: `User does not have authorization to create a note for category ${restrictedNoteType}.`,
            error: "Forbidden",
            statusCode: HttpStatus.FORBIDDEN,
          });
      });
    },
  );

  afterAll(async () => {
    await app?.close();
  });
});

import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import MockDate from "mockdate";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
  getAESTUser,
} from "../../../../testHelpers";
import {
  E2EDataSources,
  createE2EDataSources,
  saveFakeApplication,
} from "@sims/test-utils";
import {
  ApplicationStatus,
  AssessmentTriggerType,
  NoteType,
  NotificationMessageType,
  StudentScholasticStandingChangeType,
  User,
} from "@sims/sims-db";
import { APPLICATION_NOT_FOUND } from "../../../../services";
import { APPLICATION_CHANGE_NOT_ELIGIBLE } from "../../../../constants";

describe("ScholasticStandingAESTController(e2e)-saveScholasticStanding", () => {
  let app: INestApplication;
  let db: E2EDataSources;
  let ministryUser: User;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    db = createE2EDataSources(dataSource);
    ministryUser = await getAESTUser(
      db.dataSource,
      AESTGroups.BusinessAdministrators,
    );
  });

  afterEach(() => {
    MockDate.reset();
  });

  it(
    "Should create a new scholastic standing with a reassessment, a student note, and a student notification" +
      " when the Ministry user reports a school transfer for a completed application.",
    async () => {
      // Arrange
      const application = await saveFakeApplication(db.dataSource, undefined, {
        applicationStatus: ApplicationStatus.Completed,
      });
      const payload = {
        data: {
          scholasticStandingChangeType:
            StudentScholasticStandingChangeType.SchoolTransfer,
          dateOfChange: application.currentAssessment.offering.studyStartDate,
        },
        note: "Ministry reported the change on behalf of the institution.",
      };
      const endpoint = getEndpoint(application.id);
      const token = await getAESTToken(AESTGroups.BusinessAdministrators);
      const now = new Date();
      MockDate.set(now);

      // Act
      let createdScholasticStandingId: number;
      await request(app.getHttpServer())
        .post(endpoint)
        .send(payload)
        .auth(token, BEARER_AUTH_TYPE)
        .expect(HttpStatus.CREATED)
        .expect((response) => {
          expect(response.body.id).toBeGreaterThan(0);
          createdScholasticStandingId = +response.body.id;
        });

      // Assert
      // Assert the scholastic standing was created and the application was reassessed and archived.
      const updatedApplication = await db.application.findOne({
        select: {
          id: true,
          isArchived: true,
          currentAssessment: {
            id: true,
            triggerType: true,
            submittedDate: true,
            submittedBy: { id: true },
            creator: { id: true },
            createdAt: true,
            studentScholasticStanding: {
              id: true,
              changeType: true,
              submittedDate: true,
              submittedBy: { id: true },
              creator: { id: true },
              createdAt: true,
            },
          },
        },
        relations: {
          currentAssessment: {
            submittedBy: true,
            creator: true,
            studentScholasticStanding: { submittedBy: true, creator: true },
          },
        },
        where: { id: application.id },
      });
      expect(updatedApplication).toEqual({
        id: application.id,
        isArchived: true,
        currentAssessment: {
          id: expect.any(Number),
          triggerType: AssessmentTriggerType.ScholasticStandingChange,
          submittedDate: now,
          submittedBy: { id: ministryUser.id },
          creator: { id: ministryUser.id },
          createdAt: now,
          studentScholasticStanding: {
            id: createdScholasticStandingId,
            changeType: StudentScholasticStandingChangeType.SchoolTransfer,
            submittedDate: now,
            submittedBy: { id: ministryUser.id },
            creator: { id: ministryUser.id },
            createdAt: now,
          },
        },
      });
      expect(updatedApplication.currentAssessment.id).not.toBe(
        application.currentAssessment.id,
      );
      // Assert the student note was created with the application note type.
      const studentWithNotes = await db.student.findOne({
        select: {
          id: true,
          notes: { id: true, noteType: true, description: true },
        },
        relations: { notes: true },
        where: { id: application.student.id },
      });
      expect(studentWithNotes.notes).toEqual([
        {
          id: expect.any(Number),
          noteType: NoteType.Application,
          description: payload.note,
        },
      ]);
      // Assert the same student notification sent when the institution reports a change was created.
      const notifications = await db.notification.find({
        select: {
          id: true,
          notificationMessage: { id: true },
        },
        relations: { notificationMessage: true },
        where: { user: { id: application.student.user.id } },
      });
      expect(notifications).toEqual([
        {
          id: expect.any(Number),
          notificationMessage: {
            id: NotificationMessageType.InstitutionReportsChange,
          },
        },
      ]);
    },
  );

  it(
    "Should create a new scholastic standing with the unsuccessful weeks, a student note, and keep the current assessment and the application not archived" +
      ` when the Ministry user reports a ${StudentScholasticStandingChangeType.StudentDidNotCompleteProgram} for a completed application.`,
    async () => {
      // Arrange
      const application = await saveFakeApplication(db.dataSource, undefined, {
        applicationStatus: ApplicationStatus.Completed,
      });
      const payload = {
        data: {
          scholasticStandingChangeType:
            StudentScholasticStandingChangeType.StudentDidNotCompleteProgram,
          numberOfUnsuccessfulWeeks: 5,
          reasonOfIncompletion: { grades: true },
        },
        note: "Ministry reported the unsuccessful completion.",
      };
      const endpoint = getEndpoint(application.id);
      const token = await getAESTToken(AESTGroups.BusinessAdministrators);
      const now = new Date();
      MockDate.set(now);

      // Act
      let createdScholasticStandingId: number;
      await request(app.getHttpServer())
        .post(endpoint)
        .send(payload)
        .auth(token, BEARER_AUTH_TYPE)
        .expect(HttpStatus.CREATED)
        .expect((response) => {
          expect(response.body.id).toBeGreaterThan(0);
          createdScholasticStandingId = +response.body.id;
        });

      // Assert
      // Assert the scholastic standing was created without a reassessment and the application was not archived.
      const scholasticStanding = await db.studentScholasticStanding.findOne({
        select: {
          id: true,
          changeType: true,
          unsuccessfulWeeks: true,
          submittedDate: true,
          submittedBy: { id: true },
          creator: { id: true },
          createdAt: true,
          studentAssessment: { id: true },
          application: {
            id: true,
            isArchived: true,
            currentAssessment: { id: true },
          },
        },
        relations: {
          submittedBy: true,
          creator: true,
          studentAssessment: true,
          application: { currentAssessment: true },
        },
        where: { id: createdScholasticStandingId },
      });
      expect(scholasticStanding).toEqual({
        id: createdScholasticStandingId,
        changeType:
          StudentScholasticStandingChangeType.StudentDidNotCompleteProgram,
        unsuccessfulWeeks: payload.data.numberOfUnsuccessfulWeeks,
        submittedDate: now,
        submittedBy: { id: ministryUser.id },
        creator: { id: ministryUser.id },
        createdAt: now,
        studentAssessment: null,
        application: {
          id: application.id,
          isArchived: false,
          currentAssessment: { id: application.currentAssessment.id },
        },
      });
      // Assert the student note was created with the application note type.
      const studentWithNotes = await db.student.findOne({
        select: {
          id: true,
          notes: { id: true, noteType: true, description: true },
        },
        relations: { notes: true },
        where: { id: application.student.id },
      });
      expect(studentWithNotes.notes).toEqual([
        {
          id: expect.any(Number),
          noteType: NoteType.Application,
          description: payload.note,
        },
      ]);
    },
  );

  it("Should throw bad request exception when the note contains only whitespaces.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      applicationStatus: ApplicationStatus.Completed,
    });
    const payload = {
      data: {
        scholasticStandingChangeType:
          StudentScholasticStandingChangeType.SchoolTransfer,
        dateOfChange: application.currentAssessment.offering.studyStartDate,
      },
      note: "   ",
    };
    const endpoint = getEndpoint(application.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        statusCode: HttpStatus.BAD_REQUEST,
        message: ["note must match /\\S/ regular expression"],
        error: "Bad Request",
      });
  });

  it("Should throw bad request exception when the note is not provided.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      applicationStatus: ApplicationStatus.Completed,
    });
    const payload = {
      data: {
        scholasticStandingChangeType:
          StudentScholasticStandingChangeType.SchoolTransfer,
        dateOfChange: application.currentAssessment.offering.studyStartDate,
      },
    };
    const endpoint = getEndpoint(application.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        statusCode: HttpStatus.BAD_REQUEST,
        message: [
          "note must be shorter than or equal to 1000 characters",
          "note must match /\\S/ regular expression",
          "note should not be empty",
        ],
        error: "Bad Request",
      });
  });

  it("Should throw bad request exception when the payload is invalid for the form.io dry run.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      applicationStatus: ApplicationStatus.Completed,
    });
    const payload = {
      data: {
        booksAndSupplies: 1000,
        scholasticStandingChangeType:
          StudentScholasticStandingChangeType.SchoolTransfer,
      },
      note: "Some note.",
    };
    const endpoint = getEndpoint(application.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        statusCode: HttpStatus.BAD_REQUEST,
        message: "Invalid submission.",
        error: "Bad Request",
      });
  });

  it("Should throw unprocessable entity exception when the application is not completed.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      applicationStatus: ApplicationStatus.Enrolment,
    });
    const payload = {
      data: {
        scholasticStandingChangeType:
          StudentScholasticStandingChangeType.SchoolTransfer,
        dateOfChange: application.currentAssessment.offering.studyStartDate,
      },
      note: "Some note.",
    };
    const endpoint = getEndpoint(application.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY)
      .expect({
        message:
          "Application Not found or invalid current assessment or offering or application status.",
        errorType: APPLICATION_NOT_FOUND,
      });
  });

  it("Should throw unprocessable entity exception when the application is archived.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      applicationStatus: ApplicationStatus.Completed,
      isArchived: true,
    });
    const payload = {
      data: {
        scholasticStandingChangeType:
          StudentScholasticStandingChangeType.SchoolTransfer,
        dateOfChange: application.currentAssessment.offering.studyStartDate,
      },
      note: "Some note.",
    };
    const endpoint = getEndpoint(application.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY)
      .expect({
        message: "This application is no longer eligible to request changes.",
        errorType: APPLICATION_CHANGE_NOT_ELIGIBLE,
      });
  });

  it("Should throw forbidden exception when the user does not have the report a change role.", async () => {
    // Arrange
    const endpoint = getEndpoint(99999999);
    const token = await getAESTToken(AESTGroups.Operations);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send({ data: {}, note: "Some note." })
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.FORBIDDEN)
      .expect({
        statusCode: HttpStatus.FORBIDDEN,
        message: "Forbidden resource",
        error: "Forbidden",
      });
  });

  afterAll(async () => {
    await app?.close();
  });
});

/**
 * Get the endpoint to save a scholastic standing reported by the Ministry.
 * @param applicationId application id.
 * @returns endpoint.
 */
function getEndpoint(applicationId: number): string {
  return `/aest/scholastic-standing/application/${applicationId}`;
}

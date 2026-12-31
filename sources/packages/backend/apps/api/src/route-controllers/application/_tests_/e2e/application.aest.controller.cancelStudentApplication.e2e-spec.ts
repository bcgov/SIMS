import { HttpStatus, INestApplication } from "@nestjs/common";
import { TestingModule } from "@nestjs/testing";
import request from "supertest";
import { IsNull } from "typeorm";
import MockDate from "mockdate";
import {
  createE2EDataSources,
  E2EDataSources,
  saveFakeFormSubmissionFromInputTestData,
  saveFakeApplicationDisbursements,
} from "@sims/test-utils";
import {
  ApplicationStatus,
  ApplicationCancellationReason,
  DisbursementScheduleStatus,
  FormCategory,
  FormSubmissionCancellationReason,
  FormSubmissionDecisionStatus,
  FormSubmissionStatus,
  NotificationMessageType,
  NoteType,
  StudentAssessmentStatus,
  User,
} from "@sims/sims-db";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
  getAESTUser,
  mockJWTToken,
} from "../../../../testHelpers";
import { AuthorizedParties, Role } from "../../../../auth";
import { assertCancelledApplicationScopedFormSubmissions } from "./application-form-submission-utils";
import {
  DynamicConfigurationTestData,
  createFakeFormConfigurations,
} from "../../../form-submission/_tests_/e2e/form-submission-utils";
import {
  GC_NOTIFY_TEMPLATE_IDS,
  NOTIFY_TEMPLATE_IDS,
} from "@sims/test-utils/constants";

describe("ApplicationAESTController(e2e)-cancelStudentApplication", () => {
  let app: INestApplication;
  let appModule: TestingModule;
  let db: E2EDataSources;
  let formConfigs: DynamicConfigurationTestData;
  let sharedMinistryAuditUser: User;

  beforeAll(async () => {
    const { nestApplication, module, dataSource } =
      await createTestingAppModule();
    app = nestApplication;
    appModule = module;
    db = createE2EDataSources(dataSource);
    sharedMinistryAuditUser = await getAESTUser(
      db.dataSource,
      AESTGroups.BusinessAdministrators,
    );
    formConfigs = await createFakeFormConfigurations(app, db);
  });

  const authorizeStudentApplicationCancellation = async () => {
    await mockJWTToken(appModule, (payload) => {
      payload.resource_access[AuthorizedParties.aest]?.roles.push(
        Role.StudentCancelApplication,
      );
    });
  };

  afterEach(() => {
    MockDate.reset();
  });

  it("Should cancel a student application and save an application note when a ministry user cancels the application.", async () => {
    // Arrange
    const application = await saveFakeApplicationDisbursements(
      db.dataSource,
      undefined,
      {
        applicationStatus: ApplicationStatus.Completed,
      },
    );
    const noteDescription = "Cancelled by ministry.";
    const now = new Date();
    MockDate.set(now);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    await authorizeStudentApplicationCancellation();

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(application.id))
      .send({ noteDescription })
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);

    const cancelledApplication = await db.application.findOne({
      select: {
        id: true,
        applicationStatus: true,
        cancellationReason: true,
        applicationStatusUpdatedOn: true,
        modifier: { id: true },
        updatedAt: true,
        currentAssessment: {
          id: true,
          studentAssessmentStatus: true,
          studentAssessmentStatusUpdatedOn: true,
          modifier: { id: true },
          updatedAt: true,
        },
      },
      relations: {
        modifier: true,
        currentAssessment: { modifier: true },
      },
      where: { id: application.id },
      loadEagerRelations: false,
    });
    const auditUser = { id: sharedMinistryAuditUser.id };
    expect(cancelledApplication).toEqual({
      id: application.id,
      applicationStatus: ApplicationStatus.Cancelled,
      cancellationReason: ApplicationCancellationReason.MinistryCancelled,
      applicationStatusUpdatedOn: now,
      modifier: auditUser,
      updatedAt: now,
      currentAssessment: {
        id: application.currentAssessment.id,
        studentAssessmentStatus: StudentAssessmentStatus.CancellationRequested,
        studentAssessmentStatusUpdatedOn: now,
        modifier: auditUser,
        updatedAt: now,
      },
    });

    const cancellationNotification = await db.notification.findOne({
      select: {
        id: true,
        messagePayload: true,
        templateId: true,
        recipients: true,
        messageContent: true,
      },
      where: {
        notificationMessage: {
          id: NotificationMessageType.StudentApplicationCancelledByMinistry,
        },
        user: { id: application.student.user.id },
        dateSent: IsNull(),
      },
    });
    expect(cancellationNotification).toEqual({
      id: expect.any(Number),
      messagePayload: {
        template_id:
          GC_NOTIFY_TEMPLATE_IDS.StudentApplicationCancelledByMinistry,
        email_address: application.student.user.email,
        personalisation: {
          givenNames: application.student.user.firstName ?? "",
          lastName: application.student.user.lastName,
          applicationNumber: application.applicationNumber,
        },
      },
      templateId: NOTIFY_TEMPLATE_IDS.StudentApplicationCancelledByMinistry,
      recipients: [application.student.user.email],
      messageContent: {
        params: {
          givenNames: application.student.user.firstName ?? "",
          lastName: application.student.user.lastName,
          applicationNumber: application.applicationNumber,
        },
      },
    });

    const updatedStudent = await db.student.findOne({
      select: {
        id: true,
        notes: {
          id: true,
          noteType: true,
          description: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      relations: { notes: true },
      where: { id: application.student.id },
    });
    expect(updatedStudent.notes).toEqual([
      {
        id: expect.any(Number),
        noteType: NoteType.Application,
        description: noteDescription,
        updatedAt: expect.any(Date),
        createdAt: expect.any(Date),
      },
    ]);
  });

  it("Should cancel application-scoped form submissions when a ministry user cancels the application.", async () => {
    // Arrange
    const application = await saveFakeApplicationDisbursements(
      db.dataSource,
      undefined,
      {
        applicationStatus: ApplicationStatus.Completed,
      },
    );
    const noteDescription = "Cancelled by ministry.";
    const formSubmission = await saveFakeFormSubmissionFromInputTestData(db, {
      application,
      formCategory: FormCategory.StudentAppeal,
      submissionStatus: FormSubmissionStatus.Pending,
      ministryAuditUser: sharedMinistryAuditUser,
      formSubmissionItems: [
        {
          dynamicFormConfiguration: formConfigs.studentAppealApplicationA,
          decisions: [
            {
              decisionStatus: FormSubmissionDecisionStatus.Approved,
            },
          ],
        },
      ],
    });
    const now = new Date();
    MockDate.set(now);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    await authorizeStudentApplicationCancellation();

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(application.id))
      .send({ noteDescription })
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);

    const cancelledApplication = await db.application.findOne({
      select: {
        id: true,
        applicationStatus: true,
        cancellationReason: true,
        applicationStatusUpdatedOn: true,
        modifier: { id: true },
        updatedAt: true,
        currentAssessment: {
          id: true,
          studentAssessmentStatus: true,
          studentAssessmentStatusUpdatedOn: true,
          modifier: { id: true },
          updatedAt: true,
        },
      },
      relations: {
        modifier: true,
        currentAssessment: { modifier: true },
      },
      where: { id: application.id },
      loadEagerRelations: false,
    });
    const auditUser = { id: sharedMinistryAuditUser.id };
    expect(cancelledApplication).toEqual({
      id: application.id,
      applicationStatus: ApplicationStatus.Cancelled,
      cancellationReason: ApplicationCancellationReason.MinistryCancelled,
      applicationStatusUpdatedOn: now,
      modifier: auditUser,
      updatedAt: now,
      currentAssessment: {
        id: application.currentAssessment.id,
        studentAssessmentStatus: StudentAssessmentStatus.CancellationRequested,
        studentAssessmentStatusUpdatedOn: now,
        modifier: auditUser,
        updatedAt: now,
      },
    });

    const updatedStudent = await db.student.findOne({
      select: {
        notes: {
          id: true,
          noteType: true,
          description: true,
          createdAt: true,
        },
      },
      relations: { notes: true },
      where: { id: application.student.id },
    });
    expect(updatedStudent.notes).toEqual([
      {
        id: expect.any(Number),
        noteType: NoteType.Application,
        description: noteDescription,
        createdAt: expect.any(Date),
      },
    ]);

    await assertCancelledApplicationScopedFormSubmissions(
      db,
      application.id,
      FormSubmissionCancellationReason.ApplicationCancelled,
      [formSubmission.id],
      sharedMinistryAuditUser.id,
      now,
    );
  });

  it("Should not allow canceling a completed application when the first eCert was sent.", async () => {
    // Arrange
    const application = await saveFakeApplicationDisbursements(
      db.dataSource,
      undefined,
      {
        applicationStatus: ApplicationStatus.Completed,
        firstDisbursementInitialValues: {
          disbursementScheduleStatus: DisbursementScheduleStatus.Sent,
        },
      },
    );
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    await authorizeStudentApplicationCancellation();

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(application.id))
      .send({ noteDescription: "Cancellation note." })
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        message:
          "Application not found or it is not in the correct state to be cancelled.",
        error: "Not Found",
        statusCode: HttpStatus.NOT_FOUND,
      });
  });

  it("Should not allow cancelling an application by a ministry user that is not completed.", async () => {
    // Arrange
    const application = await saveFakeApplicationDisbursements(
      db.dataSource,
      undefined,
      {
        applicationStatus: ApplicationStatus.Assessment,
      },
    );
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    await authorizeStudentApplicationCancellation();

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(application.id))
      .send({ noteDescription: "Cancellation note." })
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        message:
          "Application not found or it is not in the correct state to be cancelled.",
        error: "Not Found",
        statusCode: HttpStatus.NOT_FOUND,
      });
  });

  it(`Should throw HTTP Forbidden error (${HttpStatus.FORBIDDEN}) for a ministry user when trying to cancel an application without the cancel application role.`, async () => {
    // Arrange
    const token = await getAESTToken(AESTGroups.OperationsAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(1))
      .send({ noteDescription: "Cancellation note." })
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.FORBIDDEN);
  });

  afterAll(async () => {
    await app?.close();
  });
});

/**
 * Get the endpoint for cancelling a student application from the ministry.
 * @param applicationId Application id to be cancelled.
 * @returns Endpoint for cancelling a student application.
 */
function getEndpoint(applicationId: number): string {
  return `/aest/application/${applicationId}/cancel`;
}

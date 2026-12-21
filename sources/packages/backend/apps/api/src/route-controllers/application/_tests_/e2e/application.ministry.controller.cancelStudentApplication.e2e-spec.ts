import { HttpStatus, INestApplication } from "@nestjs/common";
import { TestingModule } from "@nestjs/testing";
import request from "supertest";
import MockDate from "mockdate";
import {
  createE2EDataSources,
  E2EDataSources,
  createFakeUser,
  saveFakeFormSubmissionFromInputTestData,
  saveFakeApplicationDisbursements,
} from "@sims/test-utils";
import {
  ApplicationStatus,
  ApplicationCancellationReason,
  FormCategory,
  FormSubmissionCancellationReason,
  FormSubmissionDecisionStatus,
  FormSubmissionStatus,
  NotificationMessageType,
  NoteType,
} from "@sims/sims-db";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
  mockJWTToken,
} from "../../../../testHelpers";
import { assertCancelledApplicationScopedFormSubmissions } from "./application-form-submission-utils";
import {
  DynamicConfigurationTestData,
  createFakeFormConfigurations,
} from "../../../form-submission/_tests_/e2e/form-submission-utils";
import {
  GC_NOTIFY_TEMPLATE_IDS,
  NOTIFY_TEMPLATE_IDS,
} from "@sims/test-utils/constants";

describe("ApplicationMinistryController(e2e)-cancelStudentApplication", () => {
  let app: INestApplication;
  let appModule: TestingModule;
  let db: E2EDataSources;
  let formConfigs: DynamicConfigurationTestData;

  beforeAll(async () => {
    const { nestApplication, module, dataSource } =
      await createTestingAppModule();
    app = nestApplication;
    appModule = module;
    db = createE2EDataSources(dataSource);
    formConfigs = await createFakeFormConfigurations(app, db);
  });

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
    const ministryUser = await db.user.save(createFakeUser());
    await mockJWTToken(appModule, (payload) => {
      payload.userName = ministryUser.userName;
    });
    const noteDescription = "Cancelled by ministry.";

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(application.id))
      .send({ noteDescription })
      .auth(
        await getAESTToken(AESTGroups.BusinessAdministrators),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.OK);

    const cancelledApplication = await db.application.findOne({
      select: { id: true, applicationStatus: true, cancellationReason: true },
      where: { id: application.id },
    });
    expect(cancelledApplication.applicationStatus).toBe(
      ApplicationStatus.Cancelled,
    );
    expect(cancelledApplication.cancellationReason).toBe(
      ApplicationCancellationReason.MinistryCancelled,
    );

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
    const ministryUser = await db.user.save(createFakeUser());
    await mockJWTToken(appModule, (payload) => {
      payload.userName = ministryUser.userName;
    });
    const noteDescription = "Cancelled by ministry.";
    const formSubmission = await saveFakeFormSubmissionFromInputTestData(db, {
      application,
      formCategory: FormCategory.StudentAppeal,
      submissionStatus: FormSubmissionStatus.Pending,
      ministryAuditUser: ministryUser,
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

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(application.id))
      .send({ noteDescription })
      .auth(
        await getAESTToken(AESTGroups.BusinessAdministrators),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.OK);

    const cancelledApplication = await db.application.findOne({
      select: { id: true, applicationStatus: true, cancellationReason: true },
      where: { id: application.id },
    });
    expect(cancelledApplication.applicationStatus).toBe(
      ApplicationStatus.Cancelled,
    );
    expect(cancelledApplication.cancellationReason).toBe(
      ApplicationCancellationReason.MinistryCancelled,
    );

    const updatedStudent = await db.student.findOne({
      select: {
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

    await assertCancelledApplicationScopedFormSubmissions(
      db,
      application.id,
      FormSubmissionCancellationReason.ApplicationCancelled,
      [formSubmission.id],
      ministryUser.id,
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
        firstDisbursementInitialValues: { dateSent: new Date() },
      },
    );
    const ministryUser = await db.user.save(createFakeUser());
    await mockJWTToken(appModule, (payload) => {
      payload.userName = ministryUser.userName;
    });

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(application.id))
      .send({ noteDescription: "Cancellation note." })
      .auth(
        await getAESTToken(AESTGroups.BusinessAdministrators),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        message:
          "Application not found or it is not in the correct state to be cancelled.",
        error: "Not Found",
        statusCode: HttpStatus.NOT_FOUND,
      });
  });

  it.each([
    { firstSent: false, expectedStatus: HttpStatus.OK },
    { firstSent: true, expectedStatus: HttpStatus.NOT_FOUND },
  ])(
    "Should use the first schedule when disbursement dates match and firstSent is $firstSent.",
    async ({ firstSent, expectedStatus }) => {
      // Arrange
      const application = await saveFakeApplicationDisbursements(
        db.dataSource,
        undefined,
        {
          applicationStatus: ApplicationStatus.Completed,
          createSecondDisbursement: true,
          firstDisbursementInitialValues: {
            disbursementDate: "2026-01-01",
            dateSent: firstSent ? new Date() : undefined,
          },
          secondDisbursementInitialValues: {
            disbursementDate: "2026-01-01",
            dateSent: firstSent ? undefined : new Date(),
          },
        },
      );
      const ministryUser = await db.user.save(createFakeUser());
      await mockJWTToken(appModule, (payload) => {
        payload.userName = ministryUser.userName;
      });

      // Act/Assert
      await request(app.getHttpServer())
        .patch(getEndpoint(application.id))
        .send({ noteDescription: "Cancellation note." })
        .auth(
          await getAESTToken(AESTGroups.BusinessAdministrators),
          BEARER_AUTH_TYPE,
        )
        .expect(expectedStatus);
    },
  );

  it("Should not allow cancelling an application by a ministry user that is not completed.", async () => {
    // Arrange
    const application = await saveFakeApplicationDisbursements(
      db.dataSource,
      undefined,
      {
        applicationStatus: ApplicationStatus.Assessment,
      },
    );
    const ministryUser = await db.user.save(createFakeUser());
    await mockJWTToken(appModule, (payload) => {
      payload.userName = ministryUser.userName;
    });

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(application.id))
      .send({ noteDescription: "Cancellation note." })
      .auth(
        await getAESTToken(AESTGroups.BusinessAdministrators),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        message:
          "Application not found or it is not in the correct state to be cancelled.",
        error: "Not Found",
        statusCode: HttpStatus.NOT_FOUND,
      });
  });

  it(`Should throw HTTP Forbidden error (${HttpStatus.FORBIDDEN}) for a ministry user when trying to cancel an application without the cancel application role.`, async () => {
    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(1))
      .send({ noteDescription: "Cancellation note." })
      .auth(
        await getAESTToken(AESTGroups.OperationsAdministrators),
        BEARER_AUTH_TYPE,
      )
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

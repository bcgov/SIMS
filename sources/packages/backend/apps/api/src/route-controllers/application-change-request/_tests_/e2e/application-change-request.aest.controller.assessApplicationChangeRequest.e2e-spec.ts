import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import { DataSource, IsNull } from "typeorm";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
  getAESTUser,
} from "../../../../testHelpers";
import {
  ApplicationEditStatus,
  ApplicationStatus,
  FormCategory,
  FormSubmissionCancellationReason,
  FormSubmissionStatus,
  NotificationMessageType,
  SupportingUserType,
  User,
} from "@sims/sims-db";
import { faker } from "@faker-js/faker";
import {
  createE2EDataSources,
  createFakeStudentAppeal,
  createFakeSupportingUser,
  E2EDataSources,
  saveFakeApplication,
  saveFakeFormSubmission,
} from "@sims/test-utils";
import { ZeebeGrpcClient } from "@camunda8/sdk/dist/zeebe";
import MockDate from "mockdate";
import { INVALID_APPLICATION_EDIT_STATUS } from "@sims/services/constants";
import {
  GC_NOTIFY_TEMPLATE_IDS,
  NOTIFY_TEMPLATE_IDS,
} from "@sims/test-utils/constants";
import { getPCTDateTimeWithTimezone } from "@sims/utilities";

describe("ApplicationChangeRequestAESTController(e2e)-assessApplicationChangeRequest", () => {
  let app: INestApplication;
  let appDataSource: DataSource;
  let zbClient: ZeebeGrpcClient;
  let db: E2EDataSources;
  let ministryUser: User;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    appDataSource = dataSource;
    zbClient = app.get(ZeebeGrpcClient);
    db = createE2EDataSources(dataSource);
    const auditUser = await getAESTUser(
      dataSource,
      AESTGroups.BusinessAdministrators,
    );
    ministryUser = { id: auditUser.id } as User;
  });

  beforeEach(async () => {
    MockDate.reset();
    // Mark all existing change request review completed notifications as sent to isolate test assertions.
    await db.notification.update(
      {
        notificationMessage: {
          id: NotificationMessageType.StudentChangeRequestReviewCompleted,
        },
      },
      { dateSent: new Date() },
    );
  });

  it("Should approve a change request and copy the offering and appeal when the application change request is waiting for approval.", async () => {
    // Arrange
    // Application to be replaced by the change request.
    const applicationToBeReplaced = await saveFakeApplication(
      appDataSource,
      undefined,
      {
        initialValues: {
          applicationStatus: ApplicationStatus.Completed,
          applicationEditStatus: ApplicationEditStatus.Original,
        },
      },
    );
    // Create a student appeal and have it associated with the "applicationToBeReplaced".
    const appeal = createFakeStudentAppeal({
      application: applicationToBeReplaced,
    });
    applicationToBeReplaced.currentAssessment.studentAppeal = appeal;
    await db.application.save(applicationToBeReplaced);
    // Change request to be approved replacing the "applicationToBeReplaced".
    const changeRequest = await saveFakeApplication(
      appDataSource,
      { precedingApplication: applicationToBeReplaced },
      {
        initialValues: {
          applicationStatus: ApplicationStatus.Edited,
          applicationEditStatus: ApplicationEditStatus.ChangePendingApproval,
        },
      },
    );
    // Change request with a supporting user.
    const supportingUser = createFakeSupportingUser(
      { application: changeRequest },
      {
        initialValues: {
          isAbleToReport: false,
          supportingUserType: SupportingUserType.Partner,
          fullName: "Partner",
        },
      },
    );
    await db.supportingUser.save(supportingUser);
    // Offering to perform the asserts. Expected to be copied.
    const expectedOffering = {
      id: applicationToBeReplaced.currentAssessment.offering.id,
    };
    // Appeal to perform the asserts. Expected to be copied.
    const expectedAppeal = { id: appeal.id };
    const payload = getPayload(ApplicationEditStatus.ChangedWithApproval);
    const endpoint = getEndpoint(changeRequest.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const now = new Date();
    MockDate.set(now);

    // Act/Assert
    await request(app.getHttpServer())
      .patch(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);
    // Validate workflow message.
    expect(zbClient.publishMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        correlationKey: changeRequest.id.toString(),
        name: "application-change-request-status-message",
        variables: {
          applicationEditStatus: ApplicationEditStatus.ChangedWithApproval,
        },
      }),
    );
    // Validate database changes.
    const applicationChangeRequest = await db.application.findOne({
      select: {
        id: true,
        applicationStatus: true,
        applicationStatusUpdatedOn: true,
        applicationEditStatus: true,
        applicationEditStatusUpdatedBy: { id: true },
        applicationEditStatusUpdatedOn: true,
        currentAssessment: {
          id: true,
          offering: {
            id: true,
          },
          studentAppeal: {
            id: true,
          },
        },
        modifier: {
          id: true,
        },
        updatedAt: true,
        precedingApplication: {
          id: true,
          applicationStatus: true,
          applicationStatusUpdatedOn: true,
          applicationEditStatus: true,
          applicationEditStatusUpdatedOn: true,
          currentAssessment: {
            id: true,
            offering: {
              id: true,
            },
            studentAppeal: {
              id: true,
            },
          },
          modifier: {
            id: true,
          },
          updatedAt: true,
        },
      },
      relations: {
        applicationEditStatusUpdatedBy: true,
        currentAssessment: {
          offering: true,
          studentAppeal: true,
        },
        modifier: true,
        precedingApplication: {
          currentAssessment: {
            offering: true,
            studentAppeal: true,
          },
          modifier: true,
        },
      },
      where: {
        id: changeRequest.id,
      },
      loadEagerRelations: false,
    });
    expect(applicationChangeRequest).toEqual({
      id: changeRequest.id,
      applicationStatus: ApplicationStatus.Completed,
      applicationStatusUpdatedOn: now,
      applicationEditStatus: ApplicationEditStatus.ChangedWithApproval,
      applicationEditStatusUpdatedBy: ministryUser,
      applicationEditStatusUpdatedOn: now,
      currentAssessment: {
        id: expect.any(Number),
        offering: expectedOffering,
        studentAppeal: expectedAppeal,
      },
      modifier: ministryUser,
      updatedAt: now,
      precedingApplication: {
        id: applicationToBeReplaced.id,
        applicationStatus: ApplicationStatus.Edited,
        applicationStatusUpdatedOn: now,
        // Ensure value was not updated.
        applicationEditStatus: applicationToBeReplaced.applicationEditStatus,
        // Ensure value was not updated.
        applicationEditStatusUpdatedOn:
          applicationToBeReplaced.applicationEditStatusUpdatedOn,
        currentAssessment: {
          id: applicationToBeReplaced.currentAssessment.id,
          offering: expectedOffering,
          studentAppeal: expectedAppeal,
        },
        modifier: ministryUser,
        updatedAt: now,
      },
    });
    // Validate created student note.
    const student = await db.student.findOne({
      select: {
        id: true,
        notes: { id: true, description: true, creator: { id: true } },
      },
      relations: {
        notes: { creator: true },
      },
      where: {
        id: changeRequest.student.id,
      },
      loadEagerRelations: false,
    });
    expect(student.notes).toEqual([
      {
        id: expect.any(Number),
        description: payload.note,
        creator: ministryUser,
      },
    ]);
    // Validate notification.
    const createdNotification = await db.notification.findOne({
      select: {
        id: true,
        messagePayload: true,
        templateId: true,
        recipients: true,
        messageContent: true,
      },
      where: {
        notificationMessage: {
          id: NotificationMessageType.StudentChangeRequestReviewCompleted,
        },
        dateSent: IsNull(),
      },
    });
    expect(createdNotification).toEqual({
      id: expect.any(Number),
      messagePayload: {
        template_id: GC_NOTIFY_TEMPLATE_IDS.StudentChangeRequestReviewCompleted,
        email_address: changeRequest.student.user.email,
        personalisation: {
          givenNames: changeRequest.student.user.firstName ?? "",
          lastName: changeRequest.student.user.lastName,
          application: changeRequest.applicationNumber,
          date: getPCTDateTimeWithTimezone(now),
        },
      },
      templateId: NOTIFY_TEMPLATE_IDS.StudentChangeRequestReviewCompleted,
      recipients: [changeRequest.student.user.email],
      messageContent: {
        params: {
          givenNames: changeRequest.student.user.firstName ?? "",
          lastName: changeRequest.student.user.lastName,
          application: changeRequest.applicationNumber,
          date: getPCTDateTimeWithTimezone(now),
        },
      },
    });
  });

  it("Should approve a change request and copy the offering and form submission appeal when the application change request is waiting for approval.", async () => {
    // Arrange
    // Application to be replaced by the change request.
    const applicationToBeReplaced = await saveFakeApplication(
      appDataSource,
      undefined,
      {
        initialValues: {
          applicationStatus: ApplicationStatus.Completed,
          applicationEditStatus: ApplicationEditStatus.Original,
        },
      },
    );
    // Create a completed appeal and have it associated with the "applicationToBeReplaced" current assessment.
    const appeal = await saveFakeFormSubmission(
      db,
      {
        student: applicationToBeReplaced.student,
        application: applicationToBeReplaced,
      },
      {
        initialValues: {
          formCategory: FormCategory.StudentAppeal,
          submissionStatus: FormSubmissionStatus.Completed,
        },
      },
    );
    applicationToBeReplaced.currentAssessment.formSubmission = appeal;
    await db.application.save(applicationToBeReplaced);
    // Change request to be approved replacing the "applicationToBeReplaced".
    const changeRequest = await saveFakeApplication(
      appDataSource,
      { precedingApplication: applicationToBeReplaced },
      {
        initialValues: {
          applicationStatus: ApplicationStatus.Edited,
          applicationEditStatus: ApplicationEditStatus.ChangePendingApproval,
        },
      },
    );
    const payload = getPayload(ApplicationEditStatus.ChangedWithApproval);
    const endpoint = getEndpoint(changeRequest.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .patch(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);
    const applicationChangeRequest = await db.application.findOne({
      select: {
        id: true,
        currentAssessment: {
          id: true,
          offering: { id: true },
          formSubmission: { id: true },
        },
      },
      relations: {
        currentAssessment: { offering: true, formSubmission: true },
      },
      where: { id: changeRequest.id },
      loadEagerRelations: false,
    });
    expect(applicationChangeRequest).toEqual({
      id: changeRequest.id,
      currentAssessment: {
        id: expect.any(Number),
        offering: { id: applicationToBeReplaced.currentAssessment.offering.id },
        formSubmission: { id: appeal.id },
      },
    });
  });

  it("Should cancel the pending appeal of the previous application version when a change request is approved.", async () => {
    // Arrange
    const applicationToBeReplaced = await saveFakeApplication(
      appDataSource,
      undefined,
      {
        initialValues: {
          applicationStatus: ApplicationStatus.Completed,
          applicationEditStatus: ApplicationEditStatus.Original,
        },
      },
    );
    const pendingAppeal = await saveFakeFormSubmission(
      db,
      {
        student: applicationToBeReplaced.student,
        application: applicationToBeReplaced,
      },
      {
        initialValues: {
          formCategory: FormCategory.StudentAppeal,
          submissionStatus: FormSubmissionStatus.Pending,
        },
      },
    );
    const changeRequest = await saveFakeApplication(
      appDataSource,
      { precedingApplication: applicationToBeReplaced },
      {
        initialValues: {
          applicationStatus: ApplicationStatus.Edited,
          applicationEditStatus: ApplicationEditStatus.ChangePendingApproval,
        },
      },
    );
    const payload = getPayload(ApplicationEditStatus.ChangedWithApproval);
    const endpoint = getEndpoint(changeRequest.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const now = new Date();
    MockDate.set(now);

    // Act/Assert
    await request(app.getHttpServer())
      .patch(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);
    const updatedAppeal = await db.formSubmission.findOne({
      select: {
        id: true,
        submissionStatus: true,
        cancellationReason: true,
        submissionStatusUpdatedBy: { id: true },
        submissionStatusUpdatedOn: true,
      },
      relations: { submissionStatusUpdatedBy: true },
      where: { id: pendingAppeal.id },
      loadEagerRelations: false,
    });
    expect(updatedAppeal).toEqual({
      id: pendingAppeal.id,
      submissionStatus: FormSubmissionStatus.Cancelled,
      cancellationReason:
        FormSubmissionCancellationReason.ChangeRequestApproved,
      submissionStatusUpdatedBy: ministryUser,
      submissionStatusUpdatedOn: now,
    });
  });

  it.each([
    FormSubmissionStatus.Completed,
    FormSubmissionStatus.Declined,
    FormSubmissionStatus.Cancelled,
  ])(
    "Should not change the %s appeal of the previous application version when a change request is approved.",
    async (appealStatus) => {
      // Arrange
      const applicationToBeReplaced = await saveFakeApplication(
        appDataSource,
        undefined,
        {
          initialValues: {
            applicationStatus: ApplicationStatus.Completed,
            applicationEditStatus: ApplicationEditStatus.Original,
          },
        },
      );
      const appeal = await saveFakeFormSubmission(
        db,
        {
          student: applicationToBeReplaced.student,
          application: applicationToBeReplaced,
        },
        {
          initialValues: {
            formCategory: FormCategory.StudentAppeal,
            submissionStatus: appealStatus,
          },
        },
      );
      const changeRequest = await saveFakeApplication(
        appDataSource,
        { precedingApplication: applicationToBeReplaced },
        {
          initialValues: {
            applicationStatus: ApplicationStatus.Edited,
            applicationEditStatus: ApplicationEditStatus.ChangePendingApproval,
          },
        },
      );
      const payload = getPayload(ApplicationEditStatus.ChangedWithApproval);
      const endpoint = getEndpoint(changeRequest.id);
      const token = await getAESTToken(AESTGroups.BusinessAdministrators);

      // Act/Assert
      await request(app.getHttpServer())
        .patch(endpoint)
        .send(payload)
        .auth(token, BEARER_AUTH_TYPE)
        .expect(HttpStatus.OK);
      const updatedAppeal = await db.formSubmission.findOne({
        select: {
          id: true,
          submissionStatus: true,
          cancellationReason: true,
          submissionStatusUpdatedOn: true,
        },
        where: { id: appeal.id },
      });
      expect(updatedAppeal).toEqual({
        id: appeal.id,
        submissionStatus: appealStatus,
        cancellationReason: appeal.cancellationReason ?? null,
        submissionStatusUpdatedOn: appeal.submissionStatusUpdatedOn,
      });
    },
  );

  it("Should not cancel the pending appeal of the previous application version when a change request is declined.", async () => {
    // Arrange
    const applicationToBeReplaced = await saveFakeApplication(
      appDataSource,
      undefined,
      {
        initialValues: {
          applicationStatus: ApplicationStatus.Completed,
          applicationEditStatus: ApplicationEditStatus.Original,
        },
      },
    );
    const pendingAppeal = await saveFakeFormSubmission(
      db,
      {
        student: applicationToBeReplaced.student,
        application: applicationToBeReplaced,
      },
      {
        initialValues: {
          formCategory: FormCategory.StudentAppeal,
          submissionStatus: FormSubmissionStatus.Pending,
        },
      },
    );
    const changeRequest = await saveFakeApplication(
      appDataSource,
      { precedingApplication: applicationToBeReplaced },
      {
        initialValues: {
          applicationStatus: ApplicationStatus.Edited,
          applicationEditStatus: ApplicationEditStatus.ChangePendingApproval,
        },
      },
    );
    const payload = getPayload(ApplicationEditStatus.ChangeDeclined);
    const endpoint = getEndpoint(changeRequest.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .patch(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);
    const updatedAppeal = await db.formSubmission.findOne({
      select: { id: true, submissionStatus: true },
      where: { id: pendingAppeal.id },
    });
    expect(updatedAppeal.submissionStatus).toBe(FormSubmissionStatus.Pending);
  });

  it("Should approve a change request and copy the offering and no appeals when the application change request is waiting for approval, and no appeals are present.", async () => {
    // Arrange
    // Application to be replaced by the change request.
    const applicationToBeReplaced = await saveFakeApplication(
      appDataSource,
      undefined,
      {
        initialValues: {
          applicationStatus: ApplicationStatus.Completed,
          applicationEditStatus: ApplicationEditStatus.Original,
        },
      },
    );
    // Change request to be approved replacing the "applicationToBeReplaced".
    const changeRequest = await saveFakeApplication(
      appDataSource,
      { precedingApplication: applicationToBeReplaced },
      {
        initialValues: {
          applicationStatus: ApplicationStatus.Edited,
          applicationEditStatus: ApplicationEditStatus.ChangePendingApproval,
        },
      },
    );
    // Offering to perform the asserts. Expected to be copied.
    const expectedOffering = {
      id: applicationToBeReplaced.currentAssessment.offering.id,
    };
    // Appeal to perform the asserts. Expected to be copied.
    const payload = getPayload(ApplicationEditStatus.ChangedWithApproval);
    const endpoint = getEndpoint(changeRequest.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const now = new Date();
    MockDate.set(now);

    // Act/Assert
    await request(app.getHttpServer())
      .patch(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);
    // Validate database changes (focus on offering and appeal validation only).
    const applicationChangeRequest = await db.application.findOne({
      select: {
        id: true,
        currentAssessment: {
          id: true,
          offering: {
            id: true,
          },
          studentAppeal: {
            id: true,
          },
        },
        precedingApplication: {
          id: true,
          currentAssessment: {
            id: true,
            offering: {
              id: true,
            },
            studentAppeal: {
              id: true,
            },
          },
        },
      },
      relations: {
        currentAssessment: {
          offering: true,
          studentAppeal: true,
        },
        precedingApplication: {
          currentAssessment: {
            offering: true,
            studentAppeal: true,
          },
        },
      },
      where: {
        id: changeRequest.id,
      },
    });
    // Focus on offering and appeal validation only.
    expect(applicationChangeRequest).toEqual({
      id: changeRequest.id,
      currentAssessment: {
        id: expect.any(Number),
        offering: expectedOffering,
        studentAppeal: null,
      },
      precedingApplication: {
        id: applicationToBeReplaced.id,
        currentAssessment: {
          id: applicationToBeReplaced.currentAssessment.id,
          offering: expectedOffering,
          studentAppeal: null,
        },
      },
    });
    // Validate notification.
    const createdNotification = await db.notification.findOne({
      select: {
        id: true,
        messagePayload: true,
        templateId: true,
        recipients: true,
        messageContent: true,
      },
      where: {
        notificationMessage: {
          id: NotificationMessageType.StudentChangeRequestReviewCompleted,
        },
        dateSent: IsNull(),
      },
    });
    expect(createdNotification).toEqual({
      id: expect.any(Number),
      messagePayload: {
        template_id: GC_NOTIFY_TEMPLATE_IDS.StudentChangeRequestReviewCompleted,
        email_address: changeRequest.student.user.email,
        personalisation: {
          givenNames: changeRequest.student.user.firstName ?? "",
          lastName: changeRequest.student.user.lastName,
          application: changeRequest.applicationNumber,
          date: getPCTDateTimeWithTimezone(now),
        },
      },
      templateId: NOTIFY_TEMPLATE_IDS.StudentChangeRequestReviewCompleted,
      recipients: [changeRequest.student.user.email],
      messageContent: {
        params: {
          givenNames: changeRequest.student.user.firstName ?? "",
          lastName: changeRequest.student.user.lastName,
          application: changeRequest.applicationNumber,
          date: getPCTDateTimeWithTimezone(now),
        },
      },
    });
  });

  it("Should be able to decline a change request and create a student note when the application change request is waiting for approval.", async () => {
    // Arrange
    const changeRequest = await saveFakeApplication(appDataSource, undefined, {
      initialValues: {
        applicationStatus: ApplicationStatus.Edited,
        applicationEditStatus: ApplicationEditStatus.ChangePendingApproval,
      },
    });
    const payload = getPayload(ApplicationEditStatus.ChangeDeclined);
    const endpoint = getEndpoint(changeRequest.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const now = new Date();
    MockDate.set(now);

    // Act/Assert
    await request(app.getHttpServer())
      .patch(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);
    // Validate workflow message.
    expect(zbClient.publishMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        correlationKey: changeRequest.id.toString(),
        name: "application-change-request-status-message",
        variables: {
          applicationEditStatus: ApplicationEditStatus.ChangeDeclined,
        },
      }),
    );
    // Validate database changes.
    const applicationChangeRequest = await db.application.findOne({
      select: {
        id: true,
        applicationEditStatus: true,
        applicationEditStatusUpdatedBy: { id: true },
        applicationEditStatusUpdatedOn: true,
        modifier: {
          id: true,
        },
        updatedAt: true,
      },
      relations: {
        applicationEditStatusUpdatedBy: true,
        modifier: true,
      },
      where: {
        id: changeRequest.id,
      },
      loadEagerRelations: false,
    });
    expect(applicationChangeRequest).toEqual({
      id: changeRequest.id,
      applicationEditStatus: ApplicationEditStatus.ChangeDeclined,
      applicationEditStatusUpdatedBy: ministryUser,
      applicationEditStatusUpdatedOn: now,
      modifier: ministryUser,
      updatedAt: now,
    });
    // Validate created student note.
    const student = await db.student.findOne({
      select: {
        id: true,
        notes: { id: true, description: true, creator: { id: true } },
      },
      relations: {
        notes: { creator: true },
      },
      where: {
        id: changeRequest.student.id,
      },
      loadEagerRelations: false,
    });
    expect(student.notes).toEqual([
      {
        id: expect.any(Number),
        description: payload.note,
        creator: ministryUser,
      },
    ]);
    // Validate notification.
    const createdNotification = await db.notification.findOne({
      select: {
        id: true,
        messagePayload: true,
        templateId: true,
        recipients: true,
        messageContent: true,
      },
      where: {
        notificationMessage: {
          id: NotificationMessageType.StudentChangeRequestReviewCompleted,
        },
        dateSent: IsNull(),
      },
    });
    expect(createdNotification).toEqual({
      id: expect.any(Number),
      messagePayload: {
        template_id: GC_NOTIFY_TEMPLATE_IDS.StudentChangeRequestReviewCompleted,
        email_address: changeRequest.student.user.email,
        personalisation: {
          givenNames: changeRequest.student.user.firstName ?? "",
          lastName: changeRequest.student.user.lastName,
          application: changeRequest.applicationNumber,
          date: getPCTDateTimeWithTimezone(now),
        },
      },
      templateId: NOTIFY_TEMPLATE_IDS.StudentChangeRequestReviewCompleted,
      recipients: [changeRequest.student.user.email],
      messageContent: {
        params: {
          givenNames: changeRequest.student.user.firstName ?? "",
          lastName: changeRequest.student.user.lastName,
          application: changeRequest.applicationNumber,
          date: getPCTDateTimeWithTimezone(now),
        },
      },
    });
  });

  it("Should throw a BadRequestException when the application change request approval has an invalid status.", async () => {
    // Arrange
    const payload = getPayload(ApplicationEditStatus.ChangeCancelled);
    const endpoint = getEndpoint(9999999);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .patch(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        message: [
          "applicationEditStatus must be one of the following values: Changed with approval, Change declined",
        ],
        error: "Bad Request",
        statusCode: HttpStatus.BAD_REQUEST,
      });
  });

  it("Should throw UnprocessableEntityException when the application change request was cancelled.", async () => {
    // Arrange
    const changeRequest = await saveFakeApplication(appDataSource, undefined, {
      initialValues: {
        applicationStatus: ApplicationStatus.Edited,
        applicationEditStatus: ApplicationEditStatus.ChangeCancelled,
      },
    });
    const endpoint = getEndpoint(changeRequest.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const payload = getPayload(ApplicationEditStatus.ChangedWithApproval);

    // Act/Assert
    await request(app.getHttpServer())
      .patch(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY)
      .expect({
        message: `Application ${changeRequest.id} to assess change not in valid status to be updated.`,
        errorType: INVALID_APPLICATION_EDIT_STATUS,
      });
  });

  it("Should throw NotFoundException when the application change request does not exist.", async () => {
    // Arrange
    const endpoint = getEndpoint(999999);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const payload = getPayload(ApplicationEditStatus.ChangedWithApproval);

    // Act/Assert
    await request(app.getHttpServer())
      .patch(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        statusCode: HttpStatus.NOT_FOUND,
        message: `Application 999999 to assess change not found.`,
        error: "Not Found",
      });
  });

  afterAll(async () => {
    await app?.close();
  });
});

/**
 * Get the endpoint to assess an application change request.
 * @param applicationId change request application ID.
 * @returns the endpoint to assess the application change request.
 */
function getEndpoint(applicationId: number): string {
  return `/aest/application-change-request/${applicationId}`;
}

/**
 * Get the payload for the request with a random and unique note description.
 * @param applicationEditStatus edit status to be set.
 * @returns payload for the request.
 */
function getPayload(applicationEditStatus: ApplicationEditStatus): {
  note: string;
  applicationEditStatus: ApplicationEditStatus;
} {
  return {
    note: faker.string.uuid(),
    applicationEditStatus,
  };
}

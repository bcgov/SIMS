import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import {
  AESTGroups,
  authorizeDynamicFormConfigurations,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
} from "../../../../testHelpers";
import {
  createE2EDataSources,
  createFakeUser,
  E2EDataSources,
  saveFakeApplication,
  saveFakeFormSubmissionFromInputTestData,
  saveFakeStudent,
} from "@sims/test-utils";
import {
  FormCategory,
  FormSubmissionDecisionStatus,
  FormSubmissionStatus,
  User,
} from "@sims/sims-db";
import { addDays } from "@sims/utilities";
import {
  createFakeFormConfigurations,
  DynamicConfigurationTestData,
} from "./form-submission-utils";
import { FormSubmissionAuthRoles } from "../../../../services";
import { TestingModule } from "@nestjs/testing";

describe("FormSubmissionAESTController(e2e)-getFormSubmissionItems", () => {
  let app: INestApplication;
  let appModule: TestingModule;
  let db: E2EDataSources;
  let ministryUser: User;
  let formConfigs: DynamicConfigurationTestData;

  beforeAll(async () => {
    const { nestApplication, module, dataSource } =
      await createTestingAppModule();
    app = nestApplication;
    appModule = module;
    db = createE2EDataSources(dataSource);
    [ministryUser, formConfigs] = await Promise.all([
      db.user.save(createFakeUser()),
      createFakeFormConfigurations(app, db),
    ]);
  });

  it("Should get the form submission items sorted by submitted date and form type when the student has multiple submissions with multiple items.", async () => {
    // Arrange
    const student = await saveFakeStudent(db.dataSource);
    const application = await saveFakeApplication(db.dataSource, { student });
    // Pending submission with the items added in form type DESC order to
    // assert they are returned in form type ASC order.
    // The item decision is not pending, but it is expected to be returned as pending
    // because the submission is not assessed and the user cannot assess the item decision.
    const pendingStudentAppealPromise = saveFakeFormSubmissionFromInputTestData(
      db,
      {
        now: new Date(),
        application,
        formCategory: FormCategory.StudentAppeal,
        submissionStatus: FormSubmissionStatus.Pending,
        ministryAuditUser: ministryUser,
        formSubmissionItems: [
          {
            dynamicFormConfiguration: formConfigs.studentAppealApplicationB,
            decisions: [
              { decisionStatus: FormSubmissionDecisionStatus.Declined },
            ],
          },
          {
            dynamicFormConfiguration: formConfigs.studentAppealApplicationA,
            decisions: [],
          },
        ],
      },
    );
    // Completed submission expected to be returned with the actual decision status.
    const completedStudentFormPromise = saveFakeFormSubmissionFromInputTestData(
      db,
      {
        now: addDays(-1),
        student,
        formCategory: FormCategory.StudentForm,
        submissionStatus: FormSubmissionStatus.Completed,
        ministryAuditUser: ministryUser,
        formSubmissionItems: [
          {
            dynamicFormConfiguration: formConfigs.studentFormA,
            decisions: [
              { decisionStatus: FormSubmissionDecisionStatus.Approved },
            ],
          },
        ],
      },
    );
    // Cancelled submission expected to be returned without a decision status.
    const cancelledStudentAppealPromise =
      saveFakeFormSubmissionFromInputTestData(db, {
        now: addDays(-2),
        student,
        formCategory: FormCategory.StudentAppeal,
        submissionStatus: FormSubmissionStatus.Cancelled,
        ministryAuditUser: ministryUser,
        formSubmissionItems: [
          {
            dynamicFormConfiguration: formConfigs.studentAppealA,
            decisions: [],
          },
        ],
      });
    const [pendingStudentAppeal, completedStudentForm, cancelledStudentAppeal] =
      await Promise.all([
        pendingStudentAppealPromise,
        completedStudentFormPromise,
        cancelledStudentAppealPromise,
      ]);
    const [pendingItemB, pendingItemA] =
      pendingStudentAppeal.formSubmissionItems;
    const [completedItem] = completedStudentForm.formSubmissionItems;
    const [cancelledItem] = cancelledStudentAppeal.formSubmissionItems;
    const token = await getAESTToken(AESTGroups.Operations);
    await authorizeDynamicFormConfigurations(
      appModule,
      [
        formConfigs.studentAppealApplicationA,
        formConfigs.studentAppealApplicationB,
        formConfigs.studentAppealA,
        formConfigs.studentFormA,
      ],
      [FormSubmissionAuthRoles.ViewFormHistoryList],
    );

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(student.id))
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        items: [
          {
            formSubmissionId: pendingStudentAppeal.id,
            formSubmissionItemId: pendingItemA.id,
            formType: formConfigs.studentAppealApplicationA.formType,
            decisionStatus: FormSubmissionDecisionStatus.Pending,
            assessedDate: null,
            canViewFormSubmittedData: false,
          },
          {
            formSubmissionId: pendingStudentAppeal.id,
            formSubmissionItemId: pendingItemB.id,
            formType: formConfigs.studentAppealApplicationB.formType,
            decisionStatus: FormSubmissionDecisionStatus.Pending,
            assessedDate: null,
            canViewFormSubmittedData: false,
          },
          {
            formSubmissionId: completedStudentForm.id,
            formSubmissionItemId: completedItem.id,
            formType: formConfigs.studentFormA.formType,
            decisionStatus: FormSubmissionDecisionStatus.Approved,
            assessedDate: completedStudentForm.assessedDate.toISOString(),
            canViewFormSubmittedData: false,
          },
          {
            formSubmissionId: cancelledStudentAppeal.id,
            formSubmissionItemId: cancelledItem.id,
            formType: formConfigs.studentAppealA.formType,
            decisionStatus: null,
            assessedDate: null,
            canViewFormSubmittedData: false,
          },
        ],
      });
  });

  it("Should get only the items of the requested form type when a form type is provided.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource);
    const studentAppeal = await saveFakeFormSubmissionFromInputTestData(db, {
      application,
      formCategory: FormCategory.StudentAppeal,
      submissionStatus: FormSubmissionStatus.Pending,
      ministryAuditUser: ministryUser,
      formSubmissionItems: [
        {
          dynamicFormConfiguration: formConfigs.studentAppealApplicationA,
          decisions: [],
        },
        {
          dynamicFormConfiguration: formConfigs.studentAppealApplicationB,
          decisions: [],
        },
      ],
    });
    const [, requestedItem] = studentAppeal.formSubmissionItems;
    const token = await getAESTToken(AESTGroups.Operations);
    await authorizeDynamicFormConfigurations(
      appModule,
      [
        formConfigs.studentAppealApplicationA,
        formConfigs.studentAppealApplicationB,
      ],
      [FormSubmissionAuthRoles.ViewFormHistoryList],
    );

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(studentAppeal.student.id))
      .query({ formType: formConfigs.studentAppealApplicationB.formType })
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        items: [
          {
            formSubmissionId: studentAppeal.id,
            formSubmissionItemId: requestedItem.id,
            formType: formConfigs.studentAppealApplicationB.formType,
            decisionStatus: FormSubmissionDecisionStatus.Pending,
            assessedDate: null,
            canViewFormSubmittedData: false,
          },
        ],
      });
  });

  it("Should not get the items of the forms the user is not authorized to see in the form history when the student has items of other forms.", async () => {
    // Arrange
    const student = await saveFakeStudent(db.dataSource);
    const studentAppeal = await saveFakeFormSubmissionFromInputTestData(db, {
      student,
      formCategory: FormCategory.StudentAppeal,
      submissionStatus: FormSubmissionStatus.Pending,
      ministryAuditUser: ministryUser,
      formSubmissionItems: [
        {
          dynamicFormConfiguration: formConfigs.studentAppealA,
          decisions: [],
        },
        {
          dynamicFormConfiguration: formConfigs.studentAppealB,
          decisions: [],
        },
      ],
    });
    const [authorizedItem] = studentAppeal.formSubmissionItems;
    const token = await getAESTToken(AESTGroups.Operations);
    await authorizeDynamicFormConfigurations(
      appModule,
      [formConfigs.studentAppealA],
      [FormSubmissionAuthRoles.ViewFormHistoryList],
    );

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(student.id))
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        items: [
          {
            formSubmissionId: studentAppeal.id,
            formSubmissionItemId: authorizedItem.id,
            formType: formConfigs.studentAppealA.formType,
            decisionStatus: FormSubmissionDecisionStatus.Pending,
            assessedDate: null,
            canViewFormSubmittedData: false,
          },
        ],
      });
  });

  afterAll(async () => {
    await app?.close();
  });
});

/**
 * Get the form submission items endpoint for a specific student.
 * @param studentId student identifier.
 * @returns form submission items endpoint.
 */
function getEndpoint(studentId: number): string {
  return `/aest/form-submission/student/${studentId}/items`;
}

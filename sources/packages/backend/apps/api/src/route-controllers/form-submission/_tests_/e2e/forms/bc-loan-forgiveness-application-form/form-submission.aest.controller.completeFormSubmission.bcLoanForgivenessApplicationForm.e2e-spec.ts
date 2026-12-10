import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import {
  AESTGroups,
  authorizeDynamicFormConfigurations,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
  getAESTUser,
} from "../../../../../../testHelpers";
import {
  createE2EDataSources,
  createFakeUser,
  E2EDataSources,
  saveFakeFormSubmissionFromInputTestData,
  saveFakeStudent,
} from "@sims/test-utils";
import {
  DynamicFormConfiguration,
  FormCategory,
  FormSubmissionActionType,
  FormSubmissionDecisionStatus,
  FormSubmissionStatus,
  Student,
  User,
} from "@sims/sims-db";
import MockDate from "mockdate";
import { FormSubmissionAuthRoles } from "../../../../../../services";
import { TestingModule } from "@nestjs/testing";
import { FORM_DEFINITION_NAME } from "./form-constants";

describe(`FormSubmissionAESTController(e2e)-completeFormSubmission-${FORM_DEFINITION_NAME}`, () => {
  let app: INestApplication;
  let db: E2EDataSources;
  let ministryAPIUser: User;
  let ministryDecisionUser: User;
  let formConfig: DynamicFormConfiguration;
  let appModule: TestingModule;

  beforeAll(async () => {
    const { nestApplication, dataSource, module } =
      await createTestingAppModule();
    app = nestApplication;
    appModule = module;
    db = createE2EDataSources(dataSource);
    ministryDecisionUser = await db.user.save(createFakeUser());
    ministryAPIUser = await getAESTUser(
      db.dataSource,
      AESTGroups.BusinessAdministrators,
    );
    formConfig = await db.dynamicFormConfiguration.findOneOrFail({
      select: { id: true, authorizationKey: true },
      where: { formDefinitionName: FORM_DEFINITION_NAME },
    });
  });

  beforeEach(async () => {
    MockDate.reset();
  });

  it("Should associate the student with the form submission item when the BC Loan Forgiveness application form is approved.", async () => {
    // Arrange
    const student = await saveFakeStudent(db.dataSource);
    const formSubmission = await saveFakeFormSubmissionFromInputTestData(db, {
      student,
      ministryAuditUser: ministryDecisionUser,
      formCategory: FormCategory.StudentForm,
      submissionStatus: FormSubmissionStatus.Pending,
      formSubmissionItems: [
        {
          dynamicFormConfiguration: formConfig,
          submittedData: {
            actions: [
              FormSubmissionActionType.UpdateBCLoanForgivenessOnDecision,
            ],
          },
          decisions: [
            { decisionStatus: FormSubmissionDecisionStatus.Approved },
          ],
        },
      ],
    });
    const [bcLoanForgivenessItem] = formSubmission.formSubmissionItems;
    const payload = {
      items: [
        {
          submissionItemId: bcLoanForgivenessItem.id,
          lastUpdateDate: bcLoanForgivenessItem.updatedAt,
        },
      ],
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    await authorizeDynamicFormConfigurations(
      appModule,
      [formConfig],
      [FormSubmissionAuthRoles.AssessFinalDecision],
    );
    const now = new Date();
    MockDate.set(now);

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(formSubmission.id))
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);

    const isFormSubmissionCompleted = await db.formSubmission.exists({
      where: {
        id: formSubmission.id,
        submissionStatus: FormSubmissionStatus.Completed,
      },
    });
    expect(isFormSubmissionCompleted).toBe(true);
    const updatedStudent = await getStudentBCLoanForgivenessInfo(
      db,
      student.id,
    );
    expect(updatedStudent).toEqual({
      id: student.id,
      bcLoanForgivenessFormSubmissionItem: { id: bcLoanForgivenessItem.id },
      modifier: { id: ministryAPIUser.id },
      updatedAt: now,
    });
  });

  it("Should not associate the student with the form submission item when the BC Loan Forgiveness application form is declined.", async () => {
    // Arrange
    const student = await saveFakeStudent(db.dataSource);
    const formSubmission = await saveFakeFormSubmissionFromInputTestData(db, {
      student,
      ministryAuditUser: ministryDecisionUser,
      formCategory: FormCategory.StudentForm,
      submissionStatus: FormSubmissionStatus.Pending,
      formSubmissionItems: [
        {
          dynamicFormConfiguration: formConfig,
          submittedData: {
            actions: [
              FormSubmissionActionType.UpdateBCLoanForgivenessOnDecision,
            ],
          },
          decisions: [
            { decisionStatus: FormSubmissionDecisionStatus.Declined },
          ],
        },
      ],
    });
    const [bcLoanForgivenessItem] = formSubmission.formSubmissionItems;
    const payload = {
      items: [
        {
          submissionItemId: bcLoanForgivenessItem.id,
          lastUpdateDate: bcLoanForgivenessItem.updatedAt,
        },
      ],
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    await authorizeDynamicFormConfigurations(
      appModule,
      [formConfig],
      [FormSubmissionAuthRoles.AssessFinalDecision],
    );

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(formSubmission.id))
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);

    const isFormSubmissionDeclined = await db.formSubmission.exists({
      where: {
        id: formSubmission.id,
        submissionStatus: FormSubmissionStatus.Declined,
      },
    });
    expect(isFormSubmissionDeclined).toBe(true);
    const notUpdatedStudent = await getStudentBCLoanForgivenessInfo(
      db,
      student.id,
    );
    expect(notUpdatedStudent.bcLoanForgivenessFormSubmissionItem).toBeNull();
  });

  it("Should keep the original form submission item association when the student already has an approved BC Loan Forgiveness application form and a new one is approved.", async () => {
    // Arrange
    const student = await saveFakeStudent(db.dataSource);
    const previousFormSubmission =
      await saveFakeFormSubmissionFromInputTestData(db, {
        student,
        ministryAuditUser: ministryDecisionUser,
        formCategory: FormCategory.StudentForm,
        submissionStatus: FormSubmissionStatus.Completed,
        formSubmissionItems: [
          {
            dynamicFormConfiguration: formConfig,
            submittedData: {},
            decisions: [
              { decisionStatus: FormSubmissionDecisionStatus.Approved },
            ],
          },
        ],
      });
    const [previousItem] = previousFormSubmission.formSubmissionItems;
    await db.student.update(
      { id: student.id },
      { bcLoanForgivenessFormSubmissionItem: { id: previousItem.id } },
    );
    const formSubmission = await saveFakeFormSubmissionFromInputTestData(db, {
      student,
      ministryAuditUser: ministryDecisionUser,
      formCategory: FormCategory.StudentForm,
      submissionStatus: FormSubmissionStatus.Pending,
      formSubmissionItems: [
        {
          dynamicFormConfiguration: formConfig,
          submittedData: {
            actions: [
              FormSubmissionActionType.UpdateBCLoanForgivenessOnDecision,
            ],
          },
          decisions: [
            { decisionStatus: FormSubmissionDecisionStatus.Approved },
          ],
        },
      ],
    });
    const [newItem] = formSubmission.formSubmissionItems;
    const payload = {
      items: [
        {
          submissionItemId: newItem.id,
          lastUpdateDate: newItem.updatedAt,
        },
      ],
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    await authorizeDynamicFormConfigurations(
      appModule,
      [formConfig],
      [FormSubmissionAuthRoles.AssessFinalDecision],
    );

    // Act/Assert
    await request(app.getHttpServer())
      .patch(getEndpoint(formSubmission.id))
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);

    const isFormSubmissionCompleted = await db.formSubmission.exists({
      where: {
        id: formSubmission.id,
        submissionStatus: FormSubmissionStatus.Completed,
      },
    });
    expect(isFormSubmissionCompleted).toBe(true);
    const unchangedStudent = await getStudentBCLoanForgivenessInfo(
      db,
      student.id,
    );
    expect(unchangedStudent.bcLoanForgivenessFormSubmissionItem.id).toBe(
      previousItem.id,
    );
  });

  afterAll(async () => {
    await app?.close();
  });
});

/**
 * Get the complete form submission endpoint for a specific form submission.
 * @param formSubmissionId form submission identifier.
 * @returns complete form submission endpoint.
 */
function getEndpoint(formSubmissionId: number): string {
  return `/aest/form-submission/${formSubmissionId}/complete`;
}

/**
 * Get student BC Loan Forgiveness form submission item association and audit information.
 * @param db E2EDataSources
 * @param studentId student identifier.
 * @returns student BC Loan Forgiveness association and audit information.
 */
function getStudentBCLoanForgivenessInfo(
  db: E2EDataSources,
  studentId: number,
): Promise<Student> {
  return db.student.findOneOrFail({
    select: {
      id: true,
      bcLoanForgivenessFormSubmissionItem: { id: true },
      modifier: { id: true },
      updatedAt: true,
    },
    relations: { bcLoanForgivenessFormSubmissionItem: true, modifier: true },
    loadEagerRelations: false,
    where: { id: studentId },
  });
}

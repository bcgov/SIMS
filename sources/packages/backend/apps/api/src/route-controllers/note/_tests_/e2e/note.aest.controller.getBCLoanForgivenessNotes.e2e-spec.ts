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
  saveFakeFormSubmissionFromInputTestData,
  saveFakeStudent,
} from "@sims/test-utils";
import {
  createFakeNote,
  saveFakeBCLoanForgivenessNotes,
} from "@sims/test-utils/factories/note";
import {
  FormCategory,
  FormSubmissionDecisionStatus,
  FormSubmissionStatus,
  NoteType,
  Student,
  User,
} from "@sims/sims-db";
import { Role } from "../../../../auth";
import { FORM_DEFINITION_NAME } from "../../../form-submission/_tests_/e2e/forms/bc-loan-forgiveness-application-form/form-constants";
import { getUserFullName } from "../../../../utilities";

describe("NoteAESTController(e2e)-getBCLoanForgivenessNotes", () => {
  let app: INestApplication;
  let appModule: TestingModule;
  let db: E2EDataSources;
  let ministryUser: User;
  let approvedStudentOptions: { initialValue: Partial<Student> };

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
    // Approved BC Loan Forgiveness form submission item used to approve the students for BC Loan Forgiveness.
    const formConfig = await db.dynamicFormConfiguration.findOneOrFail({
      select: { id: true },
      where: { formDefinitionName: FORM_DEFINITION_NAME },
    });
    const approvedFormSubmission =
      await saveFakeFormSubmissionFromInputTestData(db, {
        student: await saveFakeStudent(db.dataSource),
        ministryAuditUser: ministryUser,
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
    approvedStudentOptions = {
      initialValue: {
        bcLoanForgivenessFormSubmissionItem:
          approvedFormSubmission.formSubmissionItems[0],
      },
    };
  });

  it("Should get the notes of the student, most recent first, and not get notes from other students when the student has BC Loan Forgiveness notes.", async () => {
    // Arrange
    const [student, otherStudent] = await Promise.all([
      saveFakeStudent(db.dataSource, undefined, approvedStudentOptions),
      saveFakeStudent(db.dataSource, undefined, approvedStudentOptions),
    ]);
    const olderNote = createFakeNote(NoteType.BCLoanForgiveness);
    const newerNote = createFakeNote(NoteType.BCLoanForgiveness);
    // Note from another student that must not be returned.
    const otherStudentNote = createFakeNote(NoteType.BCLoanForgiveness);
    await saveFakeBCLoanForgivenessNotes(
      db.dataSource,
      [olderNote, newerNote],
      student.id,
      ministryUser,
    );
    await saveFakeBCLoanForgivenessNotes(
      db.dataSource,
      [otherStudentNote],
      otherStudent.id,
      ministryUser,
    );
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(student.id))
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect([
        {
          id: newerNote.id,
          description: newerNote.description,
          createdBy: getUserFullName(ministryUser),
          createdAt: newerNote.createdAt.toISOString(),
        },
        {
          id: olderNote.id,
          description: olderNote.description,
          createdBy: getUserFullName(ministryUser),
          createdAt: olderNote.createdAt.toISOString(),
        },
      ]);
  });

  it("Should return no notes when the student is approved for BC Loan Forgiveness and has no BC Loan Forgiveness notes.", async () => {
    // Arrange
    const student = await saveFakeStudent(
      db.dataSource,
      undefined,
      approvedStudentOptions,
    );
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(student.id))
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect([]);
  });

  it("Should throw a not found error when the student does not exist.", async () => {
    // Arrange
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(999999))
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        statusCode: HttpStatus.NOT_FOUND,
        message: "Student not found or not approved for BC Loan Forgiveness.",
        error: "Not Found",
      });
  });

  it("Should throw a not found error when the student is not approved for BC Loan Forgiveness.", async () => {
    // Arrange
    const student = await saveFakeStudent(db.dataSource);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(student.id))
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        statusCode: HttpStatus.NOT_FOUND,
        message: "Student not found or not approved for BC Loan Forgiveness.",
        error: "Not Found",
      });
  });

  it("Should throw a forbidden error when the Ministry user does not have the BC Loan Forgiveness role.", async () => {
    // Arrange
    const student = await saveFakeStudent(
      db.dataSource,
      undefined,
      approvedStudentOptions,
    );
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    await removeJWTUserRoles(appModule, [Role.StudentEditBCLoanForgiveness]);

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(student.id))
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

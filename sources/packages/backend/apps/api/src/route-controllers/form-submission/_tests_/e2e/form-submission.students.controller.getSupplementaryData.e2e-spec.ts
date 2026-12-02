import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  FakeStudentUsersTypes,
  getAESTUser,
  getStudentByFakeStudentUserType,
  getStudentToken,
  mockJWTUserInfo,
  resetMockJWTUserInfo,
} from "../../../../testHelpers";
import { KnownSupplementaryDataKey } from "../../../../services";
import { SystemLookupEntry } from "../../../../types";
import {
  createE2EDataSources,
  createFakeInstitutionUser,
  createFakeSupportingUser,
  createFakeStudentScholasticStanding,
  E2EDataSources,
  saveFakeApplication,
  saveFakeFormSubmissionFromInputTestData,
  ensureDynamicFormConfigurationExists,
} from "@sims/test-utils";
import { TestingModule } from "@nestjs/testing";
import {
  ApplicationStatus,
  DynamicFormType,
  FormCategory,
  FormSubmissionDecisionStatus,
  FormSubmissionStatus,
  StudentScholasticStandingChangeType,
  SupportingUserType,
  SystemLookupCategory,
  User,
} from "@sims/sims-db";

describe("FormSubmissionStudentsController(e2e)-getSupplementaryData", () => {
  let app: INestApplication;
  let appModule: TestingModule;
  let db: E2EDataSources;
  let auditUser: User;
  let institutionSubmittedByUser: User;

  beforeAll(async () => {
    const { nestApplication, dataSource, module } =
      await createTestingAppModule();
    app = nestApplication;
    appModule = module;
    db = createE2EDataSources(dataSource);
    auditUser = await getAESTUser(
      dataSource,
      AESTGroups.BusinessAdministrators,
    );
    const savedInstitutionUser = await db.institutionUser.save(
      createFakeInstitutionUser(),
    );
    institutionSubmittedByUser = savedInstitutionUser.user;
  });

  beforeEach(async () => {
    await resetMockJWTUserInfo(appModule);
  });

  describe(`Supplementary data validations for ${KnownSupplementaryDataKey.ProgramYear}.`, () => {
    it(`Should get supplementary data for ${KnownSupplementaryDataKey.ProgramYear} when the application exists.`, async () => {
      // Arrange
      const application = await saveFakeApplication(db.dataSource);
      const endpoint = getEndpoint({
        dataKeys: [KnownSupplementaryDataKey.ProgramYear],
        applicationId: application.id,
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );
      // Mock the user received in the token.
      await mockJWTUserInfo(appModule, application.student.user);

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.OK)
        .expect({ formData: { programYear: "2022-2023" } });
    });

    it(`Should throw an unprocessable entity exception when the application is not associated with the student requesting the supplementary data for ${KnownSupplementaryDataKey.ProgramYear}.`, async () => {
      const application = await saveFakeApplication(db.dataSource);

      // Arrange
      const endpoint = getEndpoint({
        dataKeys: [KnownSupplementaryDataKey.ProgramYear],
        applicationId: application.id,
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );
      // Authenticated student is different from the student associated with the application.
      const student = await getStudentByFakeStudentUserType(
        FakeStudentUsersTypes.FakeStudentUserType1,
        db.dataSource,
      );

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY)
        .expect({
          message: `Supplementary data '${KnownSupplementaryDataKey.ProgramYear}' not found. Student ID ${student.id}, application ID ${application.id}.`,
          error: "Unprocessable Entity",
          statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        });
    });

    it(`Should throw an unprocessable entity exception when requesting supplementary data for ${KnownSupplementaryDataKey.ProgramYear} and an application ID was not provided.`, async () => {
      // Arrange
      const endpoint = getEndpoint({
        dataKeys: [KnownSupplementaryDataKey.ProgramYear],
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY)
        .expect({
          message: `Application ID is required to load supplementary data for key '${KnownSupplementaryDataKey.ProgramYear}'.`,
          error: "Unprocessable Entity",
          statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        });
    });
  });

  describe(`Supplementary data validations for ${KnownSupplementaryDataKey.Parents}.`, () => {
    it(`Should get supplementary data for ${KnownSupplementaryDataKey.Parents} when the application has supporting users parents.`, async () => {
      // Arrange
      const application = await saveFakeApplication(db.dataSource);
      // Create supporting users.
      const [parent1, parent2] = Array.from({ length: 2 }, (_, index) =>
        createFakeSupportingUser(
          { application },
          {
            initialValues: {
              supportingUserType: SupportingUserType.Parent,
              fullName: `Parent ${index + 1}`,
            },
          },
        ),
      );
      await db.supportingUser.save([parent1, parent2]);

      const endpoint = getEndpoint({
        dataKeys: [KnownSupplementaryDataKey.Parents],
        applicationId: application.id,
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );
      // Mock the user received in the token.
      await mockJWTUserInfo(appModule, application.student.user);

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.OK)
        .expect({
          formData: {
            parents: [
              { id: parent1.id, fullName: parent1.fullName },
              { id: parent2.id, fullName: parent2.fullName },
            ],
          },
        });
    });

    it(`Should throw an unprocessable entity exception when requesting supplementary data for ${KnownSupplementaryDataKey.Parents} for an application that has no supporting users.`, async () => {
      // Arrange
      const application = await saveFakeApplication(db.dataSource);
      const endpoint = getEndpoint({
        dataKeys: [KnownSupplementaryDataKey.Parents],
        applicationId: application.id,
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );
      // Mock the user received in the token.
      await mockJWTUserInfo(appModule, application.student.user);

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY)
        .expect({
          message: `Supplementary data '${KnownSupplementaryDataKey.Parents}' not found. Student ID ${application.student.id}, application ID ${application.id}.`,
          error: "Unprocessable Entity",
          statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        });
    });

    it(`Should throw an unprocessable entity exception when requesting supplementary data for ${KnownSupplementaryDataKey.Parents} and an application ID was not provided.`, async () => {
      // Arrange
      const endpoint = getEndpoint({
        dataKeys: [KnownSupplementaryDataKey.Parents],
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY)
        .expect({
          message: `Application ID is required to load supplementary data for key '${KnownSupplementaryDataKey.Parents}'.`,
          error: "Unprocessable Entity",
          statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        });
    });
  });

  describe(`Supplementary data validations for ${KnownSupplementaryDataKey.ScholasticStandingWithdrawals}.`, () => {
    it(`Should get supplementary data for ${KnownSupplementaryDataKey.ScholasticStandingWithdrawals} when there is a scholastic standing of change type ${StudentScholasticStandingChangeType.StudentWithdrewFromProgram} that is not reversed and a non-punitive withdrawal form has not been previously submitted for this application.`, async () => {
      // Arrange
      const application = await saveFakeApplication(db.dataSource, undefined, {
        initialValues: {
          applicationStatus: ApplicationStatus.Completed,
        },
      });
      const scholasticStanding = createFakeStudentScholasticStanding(
        { submittedBy: institutionSubmittedByUser, application },
        {
          initialValues: {
            changeType:
              StudentScholasticStandingChangeType.StudentWithdrewFromProgram,
          },
        },
      );
      const savedScholasticStanding =
        await db.studentScholasticStanding.save(scholasticStanding);
      // Link the assessment to the scholastic standing.
      application.currentAssessment.studentScholasticStanding =
        savedScholasticStanding;
      await db.studentAssessment.save(application.currentAssessment);
      const endpoint = getEndpoint({
        dataKeys: [KnownSupplementaryDataKey.ScholasticStandingWithdrawals],
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );
      // Mock the user received in the token.
      await mockJWTUserInfo(appModule, application.student.user);

      // Act/Assert
      const response = await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.OK);
      expect(response.body).toStrictEqual({
        formData: {
          scholasticStandingWithdrawals: [
            {
              applicationNumber: application.applicationNumber,
              scholasticStandingId: savedScholasticStanding.id,
            },
          ],
        },
      });
    });

    it(
      `Should not return supplementary data for ${KnownSupplementaryDataKey.ScholasticStandingWithdrawals} when there is a scholastic standing of change type ${StudentScholasticStandingChangeType.StudentWithdrewFromProgram} ` +
        "that is not reversed and a non-punitive withdrawal form has not been previously submitted for this application but the application has been archived.",
      async () => {
        // Arrange
        const application = await saveFakeApplication(
          db.dataSource,
          undefined,
          {
            isArchived: true,
          },
        );
        const scholasticStanding = createFakeStudentScholasticStanding(
          { submittedBy: institutionSubmittedByUser, application },
          {
            initialValues: {
              changeType:
                StudentScholasticStandingChangeType.StudentWithdrewFromProgram,
            },
          },
        );
        const savedScholasticStanding =
          await db.studentScholasticStanding.save(scholasticStanding);
        // Link the assessment to the scholastic standing.
        application.currentAssessment.studentScholasticStanding =
          savedScholasticStanding;
        await db.studentAssessment.save(application.currentAssessment);
        const endpoint = getEndpoint({
          dataKeys: [KnownSupplementaryDataKey.ScholasticStandingWithdrawals],
        });
        const studentToken = await getStudentToken(
          FakeStudentUsersTypes.FakeStudentUserType1,
        );
        // Mock the user received in the token.
        await mockJWTUserInfo(appModule, application.student.user);

        // Act/Assert
        const response = await request(app.getHttpServer())
          .get(endpoint)
          .auth(studentToken, BEARER_AUTH_TYPE)
          .expect(HttpStatus.OK);
        expect(response.body).toStrictEqual({
          formData: {
            scholasticStandingWithdrawals: [],
          },
        });
      },
    );

    it(`Should not return supplementary data for ${KnownSupplementaryDataKey.ScholasticStandingWithdrawals} when the ${StudentScholasticStandingChangeType.StudentWithdrewFromProgram} scholastic standing is reversed.`, async () => {
      // Arrange
      const application = await saveFakeApplication(db.dataSource);
      const scholasticStanding = createFakeStudentScholasticStanding(
        { submittedBy: institutionSubmittedByUser, application },
        {
          initialValues: {
            changeType:
              StudentScholasticStandingChangeType.StudentWithdrewFromProgram,
            reversalDate: new Date(),
          },
        },
      );
      const savedScholasticStanding =
        await db.studentScholasticStanding.save(scholasticStanding);
      // Link the assessment to the scholastic standing.
      application.currentAssessment.studentScholasticStanding =
        savedScholasticStanding;
      await db.studentAssessment.save(application.currentAssessment);
      const endpoint = getEndpoint({
        dataKeys: [KnownSupplementaryDataKey.ScholasticStandingWithdrawals],
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );
      // Mock the user received in the token.
      await mockJWTUserInfo(appModule, application.student.user);

      // Act/Assert
      const response = await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.OK);
      expect(response.body).toStrictEqual({
        formData: { scholasticStandingWithdrawals: [] },
      });
    });

    it(
      `Should not return supplementary data for ${KnownSupplementaryDataKey.ScholasticStandingWithdrawals} when the ${StudentScholasticStandingChangeType.StudentWithdrewFromProgram} scholastic standing ` +
        "has a non-punitive withdrawal form that is previously submitted for this application.",
      async () => {
        // Arrange
        const application = await saveFakeApplication(db.dataSource);
        // Create a fake FormSubmission to simulate a previously submitted non-punitive withdrawal form.
        const dynamicFormConfiguration =
          await ensureDynamicFormConfigurationExists(
            db,
            DynamicFormType.NonPunitiveWithdrawal,
          );
        const savedFormSubmission =
          await saveFakeFormSubmissionFromInputTestData(db, {
            student: application.student,
            formCategory: FormCategory.StudentForm,
            submissionStatus: FormSubmissionStatus.Completed,
            ministryAuditUser: auditUser,
            formSubmissionItems: [
              {
                dynamicFormConfiguration,
                decisions: [
                  {
                    decisionStatus: FormSubmissionDecisionStatus.Approved,
                  },
                ],
              },
            ],
          });
        const [savedFormSubmissionItem] =
          savedFormSubmission.formSubmissionItems;
        const scholasticStanding = createFakeStudentScholasticStanding(
          { submittedBy: institutionSubmittedByUser, application },
          {
            initialValues: {
              changeType:
                StudentScholasticStandingChangeType.StudentWithdrewFromProgram,
              nonPunitiveFormSubmissionItem: savedFormSubmissionItem,
            },
          },
        );
        const savedScholasticStanding =
          await db.studentScholasticStanding.save(scholasticStanding);
        // Link the assessment to the scholastic standing.
        application.currentAssessment.studentScholasticStanding =
          savedScholasticStanding;
        await db.studentAssessment.save(application.currentAssessment);
        const endpoint = getEndpoint({
          dataKeys: [KnownSupplementaryDataKey.ScholasticStandingWithdrawals],
        });
        const studentToken = await getStudentToken(
          FakeStudentUsersTypes.FakeStudentUserType1,
        );
        // Mock the user received in the token.
        await mockJWTUserInfo(appModule, application.student.user);

        // Act/Assert
        const response = await request(app.getHttpServer())
          .get(endpoint)
          .auth(studentToken, BEARER_AUTH_TYPE)
          .expect(HttpStatus.OK);
        expect(response.body).toStrictEqual({
          formData: { scholasticStandingWithdrawals: [] },
        });
      },
    );
  });

  describe(`Supplementary data for ${KnownSupplementaryDataKey.BCLFUnderservedCommunities}.`, () => {
    it(`Should get supplementary data for ${KnownSupplementaryDataKey.BCLFUnderservedCommunities} when the data key is requested and no application is provided.`, async () => {
      // Arrange
      const expectedEntries = await getSystemLookupEntries(
        db,
        SystemLookupCategory.BCLFUnderservedCommunity,
      );
      const endpoint = getEndpoint({
        dataKeys: [KnownSupplementaryDataKey.BCLFUnderservedCommunities],
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.OK)
        .expect({ formData: { bclfUnderservedCommunities: expectedEntries } });
    });
  });

  describe(`Supplementary data for ${KnownSupplementaryDataKey.BCLFEmployerCategories}.`, () => {
    it(`Should get supplementary data for ${KnownSupplementaryDataKey.BCLFEmployerCategories} ordered by priority when the data key is requested and no application is provided.`, async () => {
      // Arrange
      const expectedEntries = await getSystemLookupEntries(
        db,
        SystemLookupCategory.BCLFEmployerCategory,
      );
      const endpoint = getEndpoint({
        dataKeys: [KnownSupplementaryDataKey.BCLFEmployerCategories],
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.OK)
        .expect({ formData: { bclfEmployerCategories: expectedEntries } });
    });
  });

  describe(`Supplementary data for ${KnownSupplementaryDataKey.BCLFWorksWithChildrenOccupations}.`, () => {
    it(`Should get supplementary data for ${KnownSupplementaryDataKey.BCLFWorksWithChildrenOccupations} when the data key is requested and no application is provided.`, async () => {
      // Arrange
      const expectedEntries = await getSystemLookupEntries(
        db,
        SystemLookupCategory.BCLFWorksWithChildrenOccupation,
      );
      const endpoint = getEndpoint({
        dataKeys: [KnownSupplementaryDataKey.BCLFWorksWithChildrenOccupations],
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.OK)
        .expect({
          formData: { bclfWorksWithChildrenOccupations: expectedEntries },
        });
    });
  });

  describe(`Supplementary data for ${KnownSupplementaryDataKey.BCLFUnderservedCommunityOccupations}.`, () => {
    it(`Should get supplementary data for ${KnownSupplementaryDataKey.BCLFUnderservedCommunityOccupations} when the data key is requested and no application is provided.`, async () => {
      // Arrange
      const expectedEntries = await getSystemLookupEntries(
        db,
        SystemLookupCategory.BCLFUnderservedCommunityOccupation,
      );
      const endpoint = getEndpoint({
        dataKeys: [
          KnownSupplementaryDataKey.BCLFUnderservedCommunityOccupations,
        ],
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.OK)
        .expect({
          formData: { bclfUnderservedCommunityOccupations: expectedEntries },
        });
    });
  });

  describe(`Supplementary data validations common for all data keys.`, () => {
    it("Should get supplementary data for two different data keys when two data keys are provided and the data is available.", async () => {
      // Arrange
      const application = await saveFakeApplication(db.dataSource);
      // Create supporting users.
      const parent = createFakeSupportingUser(
        { application },
        {
          initialValues: {
            supportingUserType: SupportingUserType.Parent,
            fullName: "Parent 1",
          },
        },
      );
      await db.supportingUser.save([parent]);

      const endpoint = getEndpoint({
        dataKeys: [
          KnownSupplementaryDataKey.Parents,
          KnownSupplementaryDataKey.ProgramYear,
        ],
        applicationId: application.id,
      });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );
      // Mock the user received in the token.
      await mockJWTUserInfo(appModule, application.student.user);

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.OK)
        .expect({
          formData: {
            parents: [{ id: parent.id, fullName: parent.fullName }],
            programYear: "2022-2023",
          },
        });
    });

    it("Should throw a bad request exception when no dataKeys are provided.", async () => {
      // Arrange
      const endpoint = getEndpoint({ applicationId: 9999 });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.BAD_REQUEST)
        .expect({
          message: [
            "each value in dataKeys must be one of the following values: programYear, parents, scholasticStandingWithdrawals, bclfUnderservedCommunities, bclfEmployerCategories, bclfWorksWithChildrenOccupations, bclfUnderservedCommunityOccupations",
            "dataKeys must contain no more than 10 elements",
            "dataKeys must contain at least 1 elements",
          ],
          error: "Bad Request",
          statusCode: HttpStatus.BAD_REQUEST,
        });
    });

    it("Should throw a bad request exception when an invalid dataKey is provided.", async () => {
      // Arrange
      const endpoint = getEndpoint({ dataKeys: ["invalidKey"] });
      const studentToken = await getStudentToken(
        FakeStudentUsersTypes.FakeStudentUserType1,
      );

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(studentToken, BEARER_AUTH_TYPE)
        .expect(HttpStatus.BAD_REQUEST)
        .expect({
          message: [
            "each value in dataKeys must be one of the following values: programYear, parents, scholasticStandingWithdrawals, bclfUnderservedCommunities, bclfEmployerCategories, bclfWorksWithChildrenOccupations, bclfUnderservedCommunityOccupations",
          ],
          error: "Bad Request",
          statusCode: HttpStatus.BAD_REQUEST,
        });
    });
  });

  afterAll(async () => {
    await app?.close();
  });
});

/**
 * Gets the endpoint to load the supplementary data for the form submissions.
 * @param options endpoint options.
 * - `dataKeys` supplementary data keys to be loaded.
 * - `applicationId` application associated with the supplementary data.
 * @returns the endpoint with the query string for the provided options.
 */
function getEndpoint(options?: {
  dataKeys?: string[];
  applicationId?: number;
}): string {
  const queryParams: string[] = [];
  if (options?.dataKeys) {
    queryParams.push(`dataKeys=${options.dataKeys.join(",")}`);
  }
  if (options?.applicationId) {
    queryParams.push(`applicationId=${options.applicationId}`);
  }
  return `/students/form-submission/supplementary-data?${queryParams.join("&")}`;
}

/**
 * Gets all the system lookup entries of a category, in the order used by the supplementary data.
 * @param db e2e data sources.
 * @param lookupCategory system lookup category.
 * @returns system lookup entries of the category.
 */
async function getSystemLookupEntries(
  db: E2EDataSources,
  lookupCategory: SystemLookupCategory,
): Promise<SystemLookupEntry[]> {
  const lookups = await db.systemLookupConfiguration.find({
    select: { lookupKey: true, lookupValue: true },
    where: { lookupCategory },
    order: { lookupPriority: "ASC", lookupValue: "ASC" },
  });
  // Ensure the comparison is not made against an empty list.
  expect(lookups).not.toHaveLength(0);
  return lookups.map(({ lookupKey, lookupValue }) => ({
    lookupKey,
    lookupValue,
  }));
}

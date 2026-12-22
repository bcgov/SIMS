import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
  getExpectedOfferingNameAndPeriod,
} from "../../../../testHelpers";
import {
  createE2EDataSources,
  createFakeEducationProgramOffering,
  createFakeStudentAssessment,
  E2EDataSources,
  saveFakeApplication,
  getMostRecentEducationProgramConfiguration,
} from "@sims/test-utils";
import {
  Application,
  ApplicationData,
  ApplicationStatus,
  AssessmentTriggerType,
  EducationProgramConfiguration,
  EducationProgramOffering,
  OfferingIntensity,
  ProgramInfoStatus,
} from "@sims/sims-db";
import { getUserFullName } from "../../../../utilities";
import { addDays, getISODateOnlyString } from "@sims/utilities";

describe("ApplicationAESTController(e2e)-getApplicationDetails", () => {
  let app: INestApplication;
  let db: E2EDataSources;
  let mostRecentProgramConfiguration: EducationProgramConfiguration;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    db = createE2EDataSources(dataSource);
    mostRecentProgramConfiguration =
      await getMostRecentEducationProgramConfiguration({ db });
  });

  it("Should get the student application details when the optional query parameter to load dynamic data is not passed.", async () => {
    // Arrange
    const offeringInitialValues = {
      studyStartDate: getISODateOnlyString(addDays(-10)),
      studyEndDate: getISODateOnlyString(addDays(10)),
      offeringIntensity: OfferingIntensity.fullTime,
    } as EducationProgramOffering;

    const application = await saveFakeApplication(
      db.dataSource,
      {},
      {
        offeringInitialValues: offeringInitialValues,
        offeringIntensity: OfferingIntensity.fullTime,
      },
    );

    await db.application.save(application);

    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    const endpoint = `/aest/application/${application.id}`;

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        data: {},
        id: application.id,
        applicationStatus: application.applicationStatus,
        applicationEditStatus: application.applicationEditStatus,
        applicationNumber: application.applicationNumber,
        isArchived: false,
        applicationFormName: "SFAA2022-23",
        applicationProgramYearID: application.programYear.id,
        studentFullName: getUserFullName(application.student.user),
        applicationOfferingIntensity: offeringInitialValues.offeringIntensity,
        applicationStartDate: offeringInitialValues.studyStartDate,
        applicationEndDate: offeringInitialValues.studyEndDate,
        applicationInstitutionName:
          application.location.institution.legalOperatingName,
        isChangeRequestAllowedForPY: false,
        isEligibleForMinistryCancellation: false,
      });
  });

  it("Should get the student application details without dynamic data when the optional query parameter to load dynamic data is set to false.", async () => {
    // Arrange
    const offeringInitialValues = {
      studyStartDate: getISODateOnlyString(addDays(-10)),
      studyEndDate: getISODateOnlyString(addDays(10)),
      offeringIntensity: OfferingIntensity.fullTime,
    } as EducationProgramOffering;

    const application = await saveFakeApplication(
      db.dataSource,
      {},
      {
        offeringInitialValues: offeringInitialValues,
        offeringIntensity: OfferingIntensity.fullTime,
      },
    );

    await db.application.save(application);

    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    const endpoint = `/aest/application/${application.id}?loadDynamicData=false`;

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        id: application.id,
        applicationStatus: application.applicationStatus,
        applicationEditStatus: application.applicationEditStatus,
        applicationNumber: application.applicationNumber,
        isArchived: false,
        applicationFormName: "SFAA2022-23",
        applicationProgramYearID: application.programYear.id,
        studentFullName: getUserFullName(application.student.user),
        applicationOfferingIntensity: offeringInitialValues.offeringIntensity,
        applicationStartDate: offeringInitialValues.studyStartDate,
        applicationEndDate: offeringInitialValues.studyEndDate,
        applicationInstitutionName:
          application.location.institution.legalOperatingName,
        isChangeRequestAllowedForPY: false,
        isEligibleForMinistryCancellation: false,
      });
  });

  it(
    "Should get the student application details when the application status is edited and " +
      "the optional query parameter to load dynamic data is not passed.",
    async () => {
      // Arrange
      const applicationOfferingIntensity = OfferingIntensity.fullTime;
      const application = await saveFakeApplication(db.dataSource, undefined, {
        applicationStatus: ApplicationStatus.Edited,
        offeringIntensity: applicationOfferingIntensity,
      });

      await db.application.save(application);

      const token = await getAESTToken(AESTGroups.BusinessAdministrators);

      const endpoint = `/aest/application/${application.id}`;

      // Act/Assert
      await request(app.getHttpServer())
        .get(endpoint)
        .auth(token, BEARER_AUTH_TYPE)
        .expect(HttpStatus.OK)
        .expect({
          data: {},
          id: application.id,
          applicationStatus: application.applicationStatus,
          applicationEditStatus: application.applicationEditStatus,
          applicationNumber: application.applicationNumber,
          isArchived: false,
          applicationFormName: "SFAA2022-23",
          applicationProgramYearID: application.programYear.id,
          studentFullName: getUserFullName(application.student.user),
          applicationOfferingIntensity: applicationOfferingIntensity,
          applicationStartDate:
            application.currentAssessment.offering.studyStartDate,
          applicationEndDate:
            application.currentAssessment.offering.studyEndDate,
          applicationInstitutionName:
            application.location.institution.legalOperatingName,
          isChangeRequestAllowedForPY: false,
          isEligibleForMinistryCancellation: false,
        });
    },
  );

  it("Should get the student application changes when the application has a previous version and its dynamic data was changed.", async () => {
    // Arrange
    const previousApplication = await saveFakeApplication(
      db.dataSource,
      {},
      {
        applicationStatus: ApplicationStatus.Edited,
        applicationData: {
          studystartDate: "2000-01-01",
          studyendDate: "2000-01-31",
          selectedOffering: 1,
          studentNumber: "1234567",
          courseDetails: [
            {
              courseName: "courseName",
              courseCode: "courseCode",
            },
          ],
        } as ApplicationData,
      },
    );
    const currentApplication = await saveFakeApplication(
      db.dataSource,
      {
        parentApplication: { id: previousApplication.id } as Application,
        precedingApplication: { id: previousApplication.id } as Application,
      },
      {
        applicationStatus: ApplicationStatus.Completed,
        applicationNumber: previousApplication.applicationNumber,
        applicationData: {
          studystartDate: "2000-12-01",
          studyendDate: "2000-12-31",
          selectedOffering: 4,
          courseDetails: [
            {
              courseName: "courseName updated",
              courseCode: "courseCode",
            },
          ],
        } as ApplicationData,
      },
    );
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const endpoint = `/aest/application/${currentApplication.id}`;

    // Act/Assert
    const response = await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);
    expect(response.body.changes).toStrictEqual([
      {
        changeType: "updated",
        key: "studyendDate",
      },
      {
        changeType: "updated",
        changes: [
          {
            changeType: "updated",
            changes: [
              {
                changeType: "updated",
                key: "courseName",
              },
            ],
            index: 0,
          },
        ],
        key: "courseDetails",
      },
      {
        changeType: "updated",
        key: "studystartDate",
      },
      {
        changeType: "updated",
        key: "selectedOffering",
      },
      {
        changeType: "updated",
        key: "selectedOfferingName",
      },
    ]);
  });

  it("Should return PIR summary in application data when the application has PIR status completed and dynamic data is loaded.", async () => {
    // Arrange
    const application = await saveFakeApplication(
      db.dataSource,
      {},
      {
        applicationStatus: ApplicationStatus.Assessment,
        offeringIntensity: OfferingIntensity.fullTime,
        pirStatus: ProgramInfoStatus.completed,
      },
    );

    const savedOffering = application.currentAssessment!.offering!;
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const endpoint = `/aest/application/${application.id}`;

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect(({ body }) =>
        expect(body).toMatchObject({
          data: {
            pirSummary: {
              programName: savedOffering.educationProgram.name,
              offeringName: getExpectedOfferingNameAndPeriod(savedOffering),
            },
          },
        }),
      );
  });

  it("Should not return PIR summary in application data when the application does not have PIR status completed.", async () => {
    // Arrange
    const application = await saveFakeApplication(
      db.dataSource,
      {},
      {
        applicationStatus: ApplicationStatus.Assessment,
        offeringIntensity: OfferingIntensity.fullTime,
        pirStatus: ProgramInfoStatus.notRequired,
      },
    );
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const endpoint = `/aest/application/${application.id}`;

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect(({ body }) => expect(body.data.pirSummary).toBeUndefined());
  });

  it("Should return the PIR summary from the original assessment offering even when the application has a later reassessment with a different offering.", async () => {
    // Arrange
    // Create an application with PIR completed (original assessment).
    const application = await saveFakeApplication(
      db.dataSource,
      {},
      {
        applicationStatus: ApplicationStatus.Assessment,
        offeringIntensity: OfferingIntensity.fullTime,
        pirStatus: ProgramInfoStatus.completed,
      },
    );
    const originalOffering = application.currentAssessment!.offering!;
    // Create a different offering for the reassessment to confirm that the
    // PIR summary always reflects the original assessment's offering.
    // PIR is assessed once per application (tied to the original assessment),
    // so a subsequent reassessment with a new offering must not affect the PIR summary.
    const differentOffering = createFakeEducationProgramOffering({
      auditUser: application.student.user,
      programConfiguration: mostRecentProgramConfiguration,
    });
    differentOffering.parentOffering = differentOffering;
    const savedDifferentOffering =
      await db.educationProgramOffering.save(differentOffering);
    const reassessment = createFakeStudentAssessment(
      {
        auditUser: application.student.user,
        application,
        offering: savedDifferentOffering,
      },
      {
        initialValue: {
          triggerType: AssessmentTriggerType.StudentAppeal,
        },
      },
    );
    application.currentAssessment = reassessment;
    await db.application.save(application);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const endpoint = `/aest/application/${application.id}`;

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect(({ body }) =>
        expect(body).toMatchObject({
          data: {
            pirSummary: {
              programName: originalOffering.educationProgram.name,
              offeringName: getExpectedOfferingNameAndPeriod(originalOffering),
            },
          },
        }),
      );
  });

  afterAll(async () => {
    await app?.close();
  });
});

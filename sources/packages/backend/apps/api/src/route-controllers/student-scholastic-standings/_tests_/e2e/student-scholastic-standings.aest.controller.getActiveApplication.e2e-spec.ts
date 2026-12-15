import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
} from "../../../../testHelpers";
import {
  E2EDataSources,
  createE2EDataSources,
  saveFakeApplication,
} from "@sims/test-utils";
import { ApplicationStatus } from "@sims/sims-db";
import {
  credentialTypeToDisplay,
  deliveryMethod,
  getUserFullName,
} from "../../../../utilities";

describe("StudentScholasticStandingsAESTController(e2e)-getActiveApplication", () => {
  let app: INestApplication;
  let db: E2EDataSources;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    db = createE2EDataSources(dataSource);
  });

  it("Should get the active application details when the application is completed.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      applicationStatus: ApplicationStatus.Completed,
    });
    const offering = application.currentAssessment.offering;
    const endpoint = getEndpoint(application.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        applicationStatus: ApplicationStatus.Completed,
        applicationNumber: application.applicationNumber,
        applicationOfferingIntensity: offering.offeringIntensity,
        applicationOfferingStartDate: offering.studyStartDate,
        applicationOfferingEndDate: offering.studyEndDate,
        applicationLocationName: offering.institutionLocation.name,
        applicationStudentName: getUserFullName(application.student.user),
        applicationOfferingName: offering.name,
        applicationProgramDescription: offering.educationProgram.description,
        applicationProgramName: offering.educationProgram.name,
        applicationProgramCredential: credentialTypeToDisplay(
          offering.educationProgram.credentialType,
        ),
        applicationProgramDelivery: deliveryMethod(
          offering.educationProgram.deliveredOnline,
          offering.educationProgram.deliveredOnSite,
        ),
        applicationOfferingStudyDelivery: offering.offeringDelivered,
        applicationOfferingTuition: offering.actualTuitionCosts,
        applicationOfferingProgramRelatedCosts: offering.programRelatedCosts,
        applicationOfferingMandatoryFess: offering.mandatoryFees,
        applicationOfferingExceptionalExpenses: offering.exceptionalExpenses,
      });
  });

  it("Should throw not found exception when the application is not completed.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      applicationStatus: ApplicationStatus.Enrolment,
    });
    const endpoint = getEndpoint(application.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        statusCode: HttpStatus.NOT_FOUND,
        message: `Application id ${application.id} was not found.`,
        error: "Not Found",
      });
  });

  it("Should throw forbidden exception when the user does not have the report a change role.", async () => {
    // Arrange
    const endpoint = getEndpoint(99999999);
    const token = await getAESTToken(AESTGroups.Operations);

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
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
 * Get the endpoint to retrieve the active application details.
 * @param applicationId application id.
 * @returns endpoint.
 */
function getEndpoint(applicationId: number): string {
  return `/aest/scholastic-standing/application/${applicationId}`;
}

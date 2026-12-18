import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import {
  authorizeUserTokenForLocation,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAuthRelatedEntities,
  getInstitutionToken,
  InstitutionTokenTypes,
} from "../../../../testHelpers";
import {
  E2EDataSources,
  createE2EDataSources,
  createFakeInstitutionLocation,
  saveFakeApplication,
} from "@sims/test-utils";
import { ApplicationStatus, InstitutionLocation } from "@sims/sims-db";
import {
  credentialTypeToDisplay,
  deliveryMethod,
  getUserFullName,
} from "../../../../utilities";

describe("ScholasticStandingInstitutionsController(e2e)-getActiveApplication", () => {
  let app: INestApplication;
  let db: E2EDataSources;
  let collegeFLocation: InstitutionLocation;
  let collegeFOtherLocation: InstitutionLocation;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    db = createE2EDataSources(dataSource);
    // College F.
    const { institution: collegeF } = await getAuthRelatedEntities(
      db.dataSource,
      InstitutionTokenTypes.CollegeFUser,
    );
    // Location the user is authorized to access and where the applications are expected to be.
    collegeFLocation = createFakeInstitutionLocation({
      institution: collegeF,
    });
    await authorizeUserTokenForLocation(
      db.dataSource,
      InstitutionTokenTypes.CollegeFUser,
      collegeFLocation,
    );
    // Another location the user is also authorized to access, used to ensure
    // that applications from a different location are not returned.
    collegeFOtherLocation = createFakeInstitutionLocation({
      institution: collegeF,
    });
    await authorizeUserTokenForLocation(
      db.dataSource,
      InstitutionTokenTypes.CollegeFUser,
      collegeFOtherLocation,
    );
  });

  it("Should get the active application details when the application is completed and belongs to the requested location.", async () => {
    // Arrange
    const application = await saveFakeApplication(
      db.dataSource,
      { institutionLocation: collegeFLocation },
      { applicationStatus: ApplicationStatus.Completed },
    );
    const offering = application.currentAssessment.offering;
    const endpoint = getEndpoint({
      locationId: collegeFLocation.id,
      applicationId: application.id,
    });
    const token = await getInstitutionToken(InstitutionTokenTypes.CollegeFUser);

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
        applicationLocationName: collegeFLocation.name,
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

  it("Should throw not found exception when the application belongs to a different location than the requested one.", async () => {
    // Arrange
    const application = await saveFakeApplication(
      db.dataSource,
      { institutionLocation: collegeFOtherLocation },
      { applicationStatus: ApplicationStatus.Completed },
    );
    const endpoint = getEndpoint({
      locationId: collegeFLocation.id,
      applicationId: application.id,
    });
    const token = await getInstitutionToken(InstitutionTokenTypes.CollegeFUser);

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

  it("Should throw not found exception when the application is not completed.", async () => {
    // Arrange
    const application = await saveFakeApplication(
      db.dataSource,
      { institutionLocation: collegeFLocation },
      { applicationStatus: ApplicationStatus.Enrolment },
    );
    const endpoint = getEndpoint({
      locationId: collegeFLocation.id,
      applicationId: application.id,
    });
    const token = await getInstitutionToken(InstitutionTokenTypes.CollegeFUser);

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

  it("Should throw forbidden exception when the user does not have access to the requested location.", async () => {
    // Arrange
    const endpoint = getEndpoint({
      locationId: collegeFLocation.id,
      applicationId: 99999999,
    });
    const token = await getInstitutionToken(InstitutionTokenTypes.CollegeDUser);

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
 * @param options endpoint options.
 * - `locationId` location id.
 * - `applicationId` application id.
 * @returns endpoint.
 */
function getEndpoint(options: {
  locationId: number;
  applicationId: number;
}): string {
  return `/institutions/scholastic-standing/location/${options.locationId}/application/${options.applicationId}`;
}

import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  FakeStudentUsersTypes,
  getAESTToken,
  getStudentToken,
} from "../../../../testHelpers";
import { KnownSupplementaryDataKey } from "../../../../services";

describe("FormSubmissionAESTController(e2e)-getSupplementaryData", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const { nestApplication } = await createTestingAppModule();
    app = nestApplication;
  });

  it(`Should get supplementary data for ${KnownSupplementaryDataKey.EmployerCategories} ordered by priority when the data key is requested.`, async () => {
    // Arrange
    const endpoint = getEndpoint({
      dataKeys: [KnownSupplementaryDataKey.EmployerCategories],
    });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        formData: {
          employerCategories: [
            { lookupKey: "healthAuthority", lookupValue: "Health authority" },
            { lookupKey: "publicSchool", lookupValue: "Public school" },
            { lookupKey: "firstNations", lookupValue: "First nations" },
            {
              lookupKey: "privateEmployer",
              lookupValue: "Private employer",
            },
            {
              lookupKey: "healthAuthorityAffiliate",
              lookupValue: "Health authority affiliate",
            },
          ],
        },
      });
  });

  it(`Should get supplementary data for ${KnownSupplementaryDataKey.UnderservedCommunities} when the data key is requested.`, async () => {
    // Arrange
    const endpoint = getEndpoint({
      dataKeys: [KnownSupplementaryDataKey.UnderservedCommunities],
    });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act
    const response = await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);

    // Assert
    expect(response.body.formData.underservedCommunities).toEqual(
      expect.arrayContaining([
        { lookupKey: "100MileHouse", lookupValue: "100 Mile House" },
      ]),
    );
  });

  it(`Should get supplementary data for ${KnownSupplementaryDataKey.WorksWithChildrenOccupations} when the data key is requested.`, async () => {
    // Arrange
    const endpoint = getEndpoint({
      dataKeys: [KnownSupplementaryDataKey.WorksWithChildrenOccupations],
    });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act
    const response = await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);

    // Assert
    const occupations = response.body.formData.worksWithChildrenOccupations;
    expect(occupations).toHaveLength(7);
    expect(occupations).toEqual(
      expect.arrayContaining([
        { lookupKey: "audiologist", lookupValue: "Audiologist" },
      ]),
    );
  });

  it(`Should get supplementary data for ${KnownSupplementaryDataKey.UnderservedCommunityOccupations} when the data key is requested.`, async () => {
    // Arrange
    const endpoint = getEndpoint({
      dataKeys: [KnownSupplementaryDataKey.UnderservedCommunityOccupations],
    });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act
    const response = await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);

    // Assert
    const occupations =
      response.body.formData.worksInUnderservedCommunitiesOccupations;
    expect(occupations).toHaveLength(12);
    expect(occupations).toEqual(
      expect.arrayContaining([
        { lookupKey: "audiologist", lookupValue: "Audiologist" },
      ]),
    );
  });

  it(`Should throw a bad request exception when the data key ${KnownSupplementaryDataKey.Parents} that is specific to a student is requested.`, async () => {
    // Arrange
    const endpoint = getEndpoint({
      dataKeys: [KnownSupplementaryDataKey.Parents],
    });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        message: [
          "each value in dataKeys must be one of the following values: underservedCommunities, employerCategories, worksWithChildrenOccupations, worksInUnderservedCommunitiesOccupations",
        ],
        error: "Bad Request",
        statusCode: HttpStatus.BAD_REQUEST,
      });
  });

  it("Should throw a bad request exception when an invalid data key is provided.", async () => {
    // Arrange
    const endpoint = getEndpoint({ dataKeys: ["invalidKey"] });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        message: [
          "each value in dataKeys must be one of the following values: underservedCommunities, employerCategories, worksWithChildrenOccupations, worksInUnderservedCommunitiesOccupations",
        ],
        error: "Bad Request",
        statusCode: HttpStatus.BAD_REQUEST,
      });
  });

  it("Should throw a bad request exception when no data keys are provided.", async () => {
    // Arrange
    const endpoint = getEndpoint();
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        message: [
          "each value in dataKeys must be one of the following values: underservedCommunities, employerCategories, worksWithChildrenOccupations, worksInUnderservedCommunitiesOccupations",
          "dataKeys must contain no more than 10 elements",
          "dataKeys must contain at least 1 elements",
        ],
        error: "Bad Request",
        statusCode: HttpStatus.BAD_REQUEST,
      });
  });

  it("Should throw a forbidden exception when a student requests the Ministry supplementary data.", async () => {
    // Arrange
    const endpoint = getEndpoint({
      dataKeys: [KnownSupplementaryDataKey.EmployerCategories],
    });
    const studentToken = await getStudentToken(
      FakeStudentUsersTypes.FakeStudentUserType1,
    );

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(studentToken, BEARER_AUTH_TYPE)
      .expect(HttpStatus.FORBIDDEN);
  });

  afterAll(async () => {
    await app?.close();
  });
});

/**
 * Gets the endpoint to load the supplementary data for the Ministry.
 * @param options endpoint options.
 * - `dataKeys` supplementary data keys to be loaded.
 * @returns the endpoint with the query string for the provided options.
 */
function getEndpoint(options?: { dataKeys?: string[] }): string {
  const queryParams: string[] = [];
  if (options?.dataKeys) {
    queryParams.push(`dataKeys=${options.dataKeys.join(",")}`);
  }
  return `/aest/form-submission/supplementary-data?${queryParams.join("&")}`;
}

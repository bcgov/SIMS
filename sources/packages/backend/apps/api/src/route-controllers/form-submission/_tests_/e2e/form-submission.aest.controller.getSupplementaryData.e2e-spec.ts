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

  it("Should get supplementary data for all the system lookup data keys when all the data keys are requested.", async () => {
    // Arrange
    const dataKeys = [
      KnownSupplementaryDataKey.BCLFUnderservedCommunities,
      KnownSupplementaryDataKey.BCLFEmployerCategories,
      KnownSupplementaryDataKey.BCLFWorksWithChildrenOccupations,
      KnownSupplementaryDataKey.BCLFUnderservedCommunityOccupations,
    ];
    const endpoint = getEndpoint({ dataKeys });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act
    const response = await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK);

    // Assert
    // The full data content is verified by the students endpoint tests,
    // so only the count and the first item (to confirm the ordering) are checked here.
    const { formData } = response.body;
    expect(Object.keys(formData)).toHaveLength(dataKeys.length);
    expect(formData.bclfUnderservedCommunities).toHaveLength(168);
    expect(formData.bclfUnderservedCommunities[0]).toEqual({
      lookupKey: "100MileHouse",
      lookupValue: "100 Mile House",
    });
    expect(formData.bclfEmployerCategories).toHaveLength(5);
    expect(formData.bclfEmployerCategories[0]).toEqual({
      lookupKey: "healthAuthority",
      lookupValue: "Health authority",
    });
    expect(formData.bclfWorksWithChildrenOccupations).toHaveLength(7);
    expect(formData.bclfWorksWithChildrenOccupations[0]).toEqual({
      lookupKey: "audiologist",
      lookupValue: "Audiologist",
    });
    expect(formData.bclfUnderservedCommunityOccupations).toHaveLength(12);
    expect(formData.bclfUnderservedCommunityOccupations[0]).toEqual({
      lookupKey: "audiologist",
      lookupValue: "Audiologist",
    });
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
          "each value in dataKeys must be one of the following values: bclfUnderservedCommunities, bclfEmployerCategories, bclfWorksWithChildrenOccupations, bclfUnderservedCommunityOccupations",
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
          "each value in dataKeys must be one of the following values: bclfUnderservedCommunities, bclfEmployerCategories, bclfWorksWithChildrenOccupations, bclfUnderservedCommunityOccupations",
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
          "each value in dataKeys must be one of the following values: bclfUnderservedCommunities, bclfEmployerCategories, bclfWorksWithChildrenOccupations, bclfUnderservedCommunityOccupations",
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
      dataKeys: [KnownSupplementaryDataKey.BCLFEmployerCategories],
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

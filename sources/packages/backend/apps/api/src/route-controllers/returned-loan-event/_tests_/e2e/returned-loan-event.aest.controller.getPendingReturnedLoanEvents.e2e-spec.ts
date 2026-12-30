import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import { faker } from "@faker-js/faker";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
} from "../../../../testHelpers";
import {
  createE2EDataSources,
  E2EDataSources,
  saveFakeReturnedLoanEvent,
} from "@sims/test-utils";
import {
  ReturnedLoanEvent,
  ReturnedLoanEventStatus,
  SystemLookupCategory,
} from "@sims/sims-db";
import { addDays, FieldSortOrder, getISODateOnlyString } from "@sims/utilities";
import { PendingReturnedLoanSummaryAPIOutDTO } from "../../models/returned-loan-event.dto";
import { SystemLookupConfigurationService } from "@sims/services/system-lookup-configuration";
import { PaginationOptions } from "../../../../utilities";

describe("ReturnedLoanEventAESTController(e2e)-getPendingReturnedLoanEvents", () => {
  let app: INestApplication;
  let db: E2EDataSources;
  // Shared search key used in the last names of all the returned loan events created in this test.
  // Kept short as the last name column allows a maximum of 40 characters.
  const sharedSearchKey = faker.string.alphanumeric(20);
  let pendingEvent1: ReturnedLoanEvent;
  let pendingEvent2: ReturnedLoanEvent;
  let pendingEvent3: ReturnedLoanEvent;
  let systemLookupConfigurationService: SystemLookupConfigurationService;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    db = createE2EDataSources(dataSource);
    systemLookupConfigurationService = app.get(
      SystemLookupConfigurationService,
    );
    const today = new Date();
    const returnedLoanEventPromises = [
      {
        lastName: `${sharedSearchKey}-alpha`,
        fileCreationDate: getISODateOnlyString(today),
        eventStatus: ReturnedLoanEventStatus.Pending,
      },
      {
        lastName: `${sharedSearchKey}-alpha-1`,
        fileCreationDate: getISODateOnlyString(addDays(1, today)),
        eventStatus: ReturnedLoanEventStatus.Pending,
      },
      {
        lastName: `${sharedSearchKey}-bravo`,
        fileCreationDate: getISODateOnlyString(addDays(2, today)),
        eventStatus: ReturnedLoanEventStatus.Pending,
      },
      // Completed event that should not be included in the results.
      {
        lastName: `${sharedSearchKey}-alpha-2`,
        fileCreationDate: getISODateOnlyString(addDays(1, today)),
        eventStatus: ReturnedLoanEventStatus.Completed,
      },
    ].map((eventData) =>
      saveFakeReturnedLoanEvent(db, undefined, {
        initialValues: eventData,
      }),
    );
    [pendingEvent1, pendingEvent2, pendingEvent3] = await Promise.all(
      returnedLoanEventPromises,
    );
  });

  it("Should get the pending returned loan events sorted by the date received ascending when the search criteria matches the last names.", async () => {
    // Arrange
    const payload = getPayload({ searchCriteria: sharedSearchKey });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(ENDPOINT)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        count: 3,
        results: [
          getExpectedSummary(pendingEvent1, systemLookupConfigurationService),
          getExpectedSummary(pendingEvent2, systemLookupConfigurationService),
          getExpectedSummary(pendingEvent3, systemLookupConfigurationService),
        ],
      });
  });

  it("Should get the pending returned loan events sorted by the date received descending when the descending sort order is requested.", async () => {
    // Arrange
    const payload = getPayload({
      searchCriteria: sharedSearchKey,
      sortField: "dateReceived",
      sortOrder: FieldSortOrder.DESC,
    });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(ENDPOINT)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        count: 3,
        results: [
          getExpectedSummary(pendingEvent3, systemLookupConfigurationService),
          getExpectedSummary(pendingEvent2, systemLookupConfigurationService),
          getExpectedSummary(pendingEvent1, systemLookupConfigurationService),
        ],
      });
  });

  it("Should get only the pending returned loan events matching the search criteria when the search criteria matches part of the last names.", async () => {
    // Arrange
    const payload = getPayload({
      searchCriteria: `${sharedSearchKey}-alpha`,
    });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(ENDPOINT)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        count: 2,
        results: [
          getExpectedSummary(pendingEvent1, systemLookupConfigurationService),
          getExpectedSummary(pendingEvent2, systemLookupConfigurationService),
        ],
      });
  });

  it("Should get the pending returned loan events paginated when the page limit is lower than the total of records.", async () => {
    // Arrange
    const payload = getPayload({
      searchCriteria: sharedSearchKey,
      page: 0,
      pageLimit: 2,
    });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(ENDPOINT)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        count: 3,
        results: [
          getExpectedSummary(pendingEvent1, systemLookupConfigurationService),
          getExpectedSummary(pendingEvent2, systemLookupConfigurationService),
        ],
      });
  });

  it("Should get the empty results and 0 count when there is no pending returned loans matching the search criteria.", async () => {
    // Arrange
    const payload = getPayload({
      searchCriteria: `${sharedSearchKey}-nonexistent`,
      page: 0,
      pageLimit: 2,
    });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(ENDPOINT)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        count: 0,
        results: [],
      });
  });

  it("Should get the pending returned loan event matching the SIN when the search criteria is the exact SIN.", async () => {
    // Arrange
    const payload = getPayload({ searchCriteria: pendingEvent3.sin });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(ENDPOINT)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        count: 1,
        results: [
          getExpectedSummary(pendingEvent3, systemLookupConfigurationService),
        ],
      });
  });

  it("Should throw a forbidden error when the user does not have the required role.", async () => {
    // Arrange
    const payload = getPayload({ searchCriteria: sharedSearchKey });
    const token = await getAESTToken(AESTGroups.Operations);

    // Act/Assert
    await request(app.getHttpServer())
      .post(ENDPOINT)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.FORBIDDEN)
      .expect({
        statusCode: HttpStatus.FORBIDDEN,
        message: "Forbidden resource",
        error: "Forbidden",
      });
  });

  it("Should throw a bad request error when the sort field is not valid.", async () => {
    // Arrange
    const payload = getPayload({
      searchCriteria: sharedSearchKey,
      sortField: "invalidField",
    });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(ENDPOINT)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        message: [
          "sortField must be one of the following values: dateReceived",
        ],
        error: "Bad Request",
        statusCode: HttpStatus.BAD_REQUEST,
      });
  });

  afterAll(async () => {
    await app?.close();
  });
});

/**
 * Endpoint to get the pending returned loan events.
 */
const ENDPOINT = "/aest/returned-loan-event/pending";

/**
 * Creates the payload to get the pending returned loan events.
 * @param paginationOptions pagination, sort and search options.
 * @returns payload with the default pagination options
 * overridden by the provided options.
 */
function getPayload(
  paginationOptions: Partial<PaginationOptions>,
): Partial<PaginationOptions> {
  return { page: 0, pageLimit: 10, ...paginationOptions };
}

/**
 * Creates the expected API result for a returned loan event.
 * @param returnedLoanEvent returned loan event.
 * @returns expected returned loan event summary.
 */
function getExpectedSummary(
  returnedLoanEvent: ReturnedLoanEvent,
  systemLookupConfigurationService: SystemLookupConfigurationService,
): PendingReturnedLoanSummaryAPIOutDTO {
  return {
    id: returnedLoanEvent.id,
    dateReceived: returnedLoanEvent.fileCreationDate,
    firstName: returnedLoanEvent.firstName,
    lastName: returnedLoanEvent.lastName,
    sin: returnedLoanEvent.sin,
    dateOfBirth: returnedLoanEvent.dateOfBirth,
    returnReason: systemLookupConfigurationService.getSystemLookup(
      SystemLookupCategory.ReturnedLoanReasons,
      returnedLoanEvent.returnReason,
    ).lookupValue,
  };
}

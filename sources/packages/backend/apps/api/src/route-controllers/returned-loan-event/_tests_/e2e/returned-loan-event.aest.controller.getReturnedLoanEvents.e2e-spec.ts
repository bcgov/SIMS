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
  createFakeReturnedLoanEvent,
  createFakeUser,
  E2EDataSources,
} from "@sims/test-utils";
import {
  ReturnedLoanEvent,
  ReturnedLoanEventStatus,
  SystemLookupCategory,
} from "@sims/sims-db";
import { addDays, FieldSortOrder } from "@sims/utilities";
import { SystemLookupConfigurationService } from "@sims/services/system-lookup-configuration";
import { PaginationOptions } from "../../../../utilities";

/**
 * Endpoint to search the returned loan events.
 */
const ENDPOINT = "/aest/returned-loan-event/search";

describe("ReturnedLoanEventAESTController(e2e)-getReturnedLoanEvents", () => {
  let app: INestApplication;
  let db: E2EDataSources;
  const completedEvent1SIN = "114717291";
  // Shared search key used in the last names of all the returned loan events created in this test.
  // Kept short as the last name column allows a maximum of 40 characters.
  const sharedSearchKey = faker.string.alphanumeric(20);
  let completedEvent1: ReturnedLoanEvent;
  let completedEvent2: ReturnedLoanEvent;
  let completedEvent3: ReturnedLoanEvent;
  let systemLookupConfigurationService: SystemLookupConfigurationService;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    db = createE2EDataSources(dataSource);
    systemLookupConfigurationService = app.get(
      SystemLookupConfigurationService,
    );
    const auditUser = await db.user.save(createFakeUser());
    const now = new Date();
    const returnedLoanEvents: Partial<ReturnedLoanEvent>[] = [
      {
        lastName: `${sharedSearchKey}-alpha`,
        eventStatusUpdatedOn: now,
        eventStatus: ReturnedLoanEventStatus.Completed,
        sin: completedEvent1SIN,
      },
      {
        lastName: `${sharedSearchKey}-alpha-1`,
        eventStatusUpdatedOn: addDays(1, now),
        eventStatus: ReturnedLoanEventStatus.Completed,
      },
      {
        lastName: `${sharedSearchKey}-bravo`,
        eventStatusUpdatedOn: addDays(2, now),
        eventStatus: ReturnedLoanEventStatus.Completed,
      },
      {
        lastName: `${sharedSearchKey}-alpha-2`,
        eventStatusUpdatedOn: addDays(1, now),
        eventStatus: ReturnedLoanEventStatus.Pending,
      },
      {
        lastName: `${sharedSearchKey}-alpha-2`,
        eventStatusUpdatedOn: addDays(1, now),
        eventStatus: ReturnedLoanEventStatus.Edited,
      },
    ].map((event) =>
      createFakeReturnedLoanEvent({ auditUser }, { initialValues: event }),
    );
    [completedEvent1, completedEvent2, completedEvent3] =
      await db.returnedLoanEvent.save(returnedLoanEvents);
  });

  it("Should get returned loan events sorted by the status updated date when the search criteria is provided with event status and last name.", async () => {
    // Arrange
    const payload = getPayload({
      eventStatuses: [ReturnedLoanEventStatus.Completed],
      lastName: sharedSearchKey,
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
          getExpectedSummary(completedEvent1, systemLookupConfigurationService),
          getExpectedSummary(completedEvent2, systemLookupConfigurationService),
          getExpectedSummary(completedEvent3, systemLookupConfigurationService),
        ],
      });
  });

  it("Should get returned loan events sorted by the status updated date descending when the descending sort order is requested on the status updated date along with the search criteria.", async () => {
    // Arrange
    const payload = getPayload({
      eventStatuses: [ReturnedLoanEventStatus.Completed],
      lastName: sharedSearchKey,
      sortField: "statusUpdatedDate",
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
          getExpectedSummary(completedEvent3, systemLookupConfigurationService),
          getExpectedSummary(completedEvent2, systemLookupConfigurationService),
          getExpectedSummary(completedEvent1, systemLookupConfigurationService),
        ],
      });
  });

  it("Should get the second page of the returned loan events when the page limit is lower than the total of records.", async () => {
    // Arrange
    const payload = getPayload({
      eventStatuses: [ReturnedLoanEventStatus.Completed],
      lastName: sharedSearchKey,
      page: 1,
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
          getExpectedSummary(completedEvent3, systemLookupConfigurationService),
        ],
      });
  });

  it("Should get the returned loan event matching the SIN when the SIN is provided as search criteria.", async () => {
    // Arrange
    const payload = getPayload({
      eventStatuses: [ReturnedLoanEventStatus.Completed],
      lastName: sharedSearchKey,
      sin: completedEvent1SIN,
    });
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
          getExpectedSummary(completedEvent1, systemLookupConfigurationService),
        ],
      });
  });

  it("Should get the empty results and 0 count when there is no returned loan event matching the search criteria.", async () => {
    // Arrange
    const payload = getPayload({
      eventStatuses: [ReturnedLoanEventStatus.Completed],
      lastName: `${sharedSearchKey}-nonexistent`,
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

  it("Should throw a forbidden error when the user does not have the required role.", async () => {
    // Arrange
    const payload = getPayload({ lastName: sharedSearchKey });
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
      lastName: sharedSearchKey,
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
          "sortField must be one of the following values: statusUpdatedDate",
        ],
        error: "Bad Request",
        statusCode: HttpStatus.BAD_REQUEST,
      });
  });

  it("Should throw a bad request error when the event status is not valid.", async () => {
    // Arrange
    const payload = getPayload({
      eventStatuses: ["InvalidStatus" as ReturnedLoanEventStatus],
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
          "each value in eventStatuses must be one of the following values: Pending, Completed, Edited",
        ],
        error: "Bad Request",
        statusCode: HttpStatus.BAD_REQUEST,
      });
  });

  it("Should throw a bad request error when the SIN is not valid.", async () => {
    // Arrange
    const payload = getPayload({ sin: "123456789" });
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(ENDPOINT)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        message: ["sin is not a valid Social Insurance Number"],
        error: "Bad Request",
        statusCode: HttpStatus.BAD_REQUEST,
      });
  });

  afterAll(async () => {
    await app?.close();
  });
});

/**
 * Search options accepted by the endpoint.
 */
type SearchPayload = Partial<PaginationOptions> & {
  eventStatuses?: ReturnedLoanEventStatus[];
  sin?: string;
  lastName?: string;
  dateOfBirth?: string;
};

/**
 * Creates the payload to search the returned loan events.
 * @param searchOptions pagination, sort and search options.
 * @returns payload with the default pagination options
 * overridden by the provided options.
 */
function getPayload(searchOptions: SearchPayload): SearchPayload {
  return { page: 0, pageLimit: 10, ...searchOptions };
}

/**
 * Creates the expected API result for a returned loan event.
 * @param returnedLoanEvent returned loan event.
 * @param systemLookupConfigurationService service to get the return reason description.
 * @returns expected returned loan event summary.
 */
function getExpectedSummary(
  returnedLoanEvent: ReturnedLoanEvent,
  systemLookupConfigurationService: SystemLookupConfigurationService,
): Record<string, string | number | null> {
  return {
    id: returnedLoanEvent.id,
    // Dates are serialized as ISO strings and the status updated date
    // is null for the events that were not completed.
    statusUpdatedDate:
      returnedLoanEvent.eventStatusUpdatedOn?.toISOString() ?? null,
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

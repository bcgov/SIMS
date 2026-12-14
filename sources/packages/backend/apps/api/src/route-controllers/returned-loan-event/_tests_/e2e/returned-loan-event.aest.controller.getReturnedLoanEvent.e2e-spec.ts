import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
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
import { ReturnedLoanEvent, ReturnedLoanEventStatus } from "@sims/sims-db";
import { ReturnedLoanEventAPIOutDTO } from "../../models/returned-loan-event.dto";

describe("ReturnedLoanEventAESTController(e2e)-getReturnedLoanEvent", () => {
  let app: INestApplication;
  let db: E2EDataSources;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    db = createE2EDataSources(dataSource);
  });

  it("Should get returned loan event when the return loan event exists and the event status is Pending.", async () => {
    // Arrange
    const returnedLoanEvent = await saveFakeReturnedLoanEvent(db, undefined, {
      initialValues: { eventStatus: ReturnedLoanEventStatus.Pending },
    });

    const endpoint = getEndpoint(returnedLoanEvent.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const expectedReturnedLoanEvent =
      getExpectedReturnedLoanEvent(returnedLoanEvent);

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect(({ body }) => {
        expect(body).toEqual(expectedReturnedLoanEvent);
      });
  });

  it("Should get returned loan event when the return loan event exists and the event status is Completed.", async () => {
    // Arrange
    const reviewNoteDescription = "Some review note description.";
    const returnedLoanEvent = await saveFakeReturnedLoanEvent(db, undefined, {
      initialValues: { eventStatus: ReturnedLoanEventStatus.Completed },
      reviewNoteDescription,
    });
    const expectedReturnedLoanEvent = getExpectedReturnedLoanEvent(
      returnedLoanEvent,
      reviewNoteDescription,
    );
    const endpoint = getEndpoint(returnedLoanEvent.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect(({ body }) => {
        expect(body).toEqual(expectedReturnedLoanEvent);
      });
  });

  it("Should throw a not found error when the returned loan with provided id does not exist.", async () => {
    // Arrange
    const endpoint = getEndpoint(999999999);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        statusCode: HttpStatus.NOT_FOUND,
        message: "Returned loan event not found.",
        error: "Not Found",
      });
  });

  it("Should throw a forbidden error when the user does not have the required role.", async () => {
    // Arrange
    const returnedLoanEvent = await saveFakeReturnedLoanEvent(db);
    const endpoint = getEndpoint(returnedLoanEvent.id);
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
 * Returns the endpoint URL to get a returned loan event.
 * @param returnedLoanEventId ID of the returned loan event.
 * @returns the endpoint URL.
 */
function getEndpoint(returnedLoanEventId: number): string {
  return `/aest/returned-loan-event/${returnedLoanEventId}`;
}

/**
 * Creates the expected API result for a returned loan event from the
 * returned loan event saved by the test.
 * Nullable columns not set when the event was saved are undefined in
 * the saved entity, while the API returns them as null.
 * @param returnedLoanEvent saved returned loan event.
 * @param reviewNoteDescription expected review note description, if any.
 * @returns expected returned loan event details.
 */
function getExpectedReturnedLoanEvent(
  returnedLoanEvent: ReturnedLoanEvent,
  reviewNoteDescription?: string,
): ReturnedLoanEventAPIOutDTO {
  const expectedReturnedLoanEvent: ReturnedLoanEventAPIOutDTO = {
    fileName: returnedLoanEvent.fileName,
    fileCreationDate: returnedLoanEvent.fileCreationDate,
    eventStatus: returnedLoanEvent.eventStatus,
    returnReason: returnedLoanEvent.returnReason,
    sin: returnedLoanEvent.sin,
    lastName: returnedLoanEvent.lastName,
    firstName: returnedLoanEvent.firstName,
    middleNames: returnedLoanEvent.middleNames,
    dateOfBirth: returnedLoanEvent.dateOfBirth,
    gender: returnedLoanEvent.gender,
    email: returnedLoanEvent.email,
    addressName: returnedLoanEvent.addressName,
    addressLine1: returnedLoanEvent.addressLine1,
    addressLine2: returnedLoanEvent.addressLine2,
    city: returnedLoanEvent.city,
    country: returnedLoanEvent.country,
    otherCountry: returnedLoanEvent.otherCountry,
    provinceCode: returnedLoanEvent.provinceCode,
    postalZipCode: returnedLoanEvent.postalZipCode,
    homePhone: returnedLoanEvent.homePhone,
    otherPhone: returnedLoanEvent.otherPhone,
    addressEffectiveDate: returnedLoanEvent.addressEffectiveDate ?? undefined,
    addressEndDate: returnedLoanEvent.addressEndDate ?? undefined,
    loanType: returnedLoanEvent.loanType,
    loanAgreementType: returnedLoanEvent.loanAgreementType,
    issuingProvince: returnedLoanEvent.issuingProvince,
    educationInstitutionCode: returnedLoanEvent.educationInstitutionCode,
    loanClass: returnedLoanEvent.loanClass,
    loanIdentificationDivisionCode:
      returnedLoanEvent.loanIdentificationDivisionCode,
    loanIdentificationLoanNumber:
      returnedLoanEvent.loanIdentificationLoanNumber,
    contractNumber: returnedLoanEvent.contractNumber,
    consolidationDate: returnedLoanEvent.consolidationDate ?? undefined,
    eventDate: returnedLoanEvent.eventDate,
    acknowledgmentDate: returnedLoanEvent.acknowledgmentDate ?? undefined,
    calculatedLimitationStartDate:
      returnedLoanEvent.calculatedLimitationStartDate,
    reviewThresholdDate: returnedLoanEvent.reviewThresholdDate,
    originalDueDate: returnedLoanEvent.originalDueDate,
    studyEndMonth: returnedLoanEvent.studyEndMonth,
    originalBalance: returnedLoanEvent.originalBalance,
    totalPrincipalOutstanding: returnedLoanEvent.totalPrincipalOutstanding,
    accruedInterest: returnedLoanEvent.accruedInterest,
    totalReturnedAmount: returnedLoanEvent.totalReturnedAmount,
    interestOwingFromDate: returnedLoanEvent.interestOwingFromDate ?? undefined,
    interestOwingToDate: returnedLoanEvent.interestOwingToDate ?? undefined,
    interestRateType: returnedLoanEvent.interestRateType,
    fixedInterestRate: returnedLoanEvent.fixedInterestRate,
    variableInterestSpread: returnedLoanEvent.variableInterestSpread,
  };
  if (reviewNoteDescription) {
    expectedReturnedLoanEvent.reviewNoteDescription = reviewNoteDescription;
  }

  return expectedReturnedLoanEvent;
}

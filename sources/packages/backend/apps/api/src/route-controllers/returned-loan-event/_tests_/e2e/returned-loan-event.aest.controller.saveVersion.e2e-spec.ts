import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import MockDate from "mockdate";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
  getAESTUser,
} from "../../../../testHelpers";
import {
  createE2EDataSources,
  E2EDataSources,
  saveFakeReturnedLoanEvent,
} from "@sims/test-utils";
import {
  NoteType,
  RETURNED_LOAN_COUNTRY_CANADA,
  RETURNED_LOAN_COUNTRY_OTHER,
  ReturnedLoanEvent,
  ReturnedLoanEventStatus,
  ReturnedLoanInterestRateType,
  User,
} from "@sims/sims-db";
import { getCalculatedLimitationStartDate } from "@sims/utilities";
import { SaveReturnedLoanVersionAPIInDTO } from "../../models/returned-loan-event.dto";

describe("ReturnedLoanEventAESTController(e2e)-saveVersion", () => {
  let app: INestApplication;
  let db: E2EDataSources;
  let sharedMinistryAuditUser: User;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    db = createE2EDataSources(dataSource);
    sharedMinistryAuditUser = await getAESTUser(
      db.dataSource,
      AESTGroups.BusinessAdministrators,
    );
  });

  beforeEach(() => {
    MockDate.reset();
  });

  it("Should save a version of returned loan event from an existing version when the existing returned loan version status is pending, country is Canada and interest rate type is fixed.", async () => {
    // Arrange
    // First version of the event as pending event.
    const existingVersion = await saveFakeReturnedLoanEvent(db, undefined, {
      initialValues: {
        eventStatus: ReturnedLoanEventStatus.Pending,
      },
    });
    const payload = createSaveVersionPayload({
      interestRateType: ReturnedLoanInterestRateType.Fixed,
      fixedInterestRate: 0.2,
      variableInterestSpread: 0.3, // Should be reset to 0 as interest rate type is fixed when saving the version.
    });
    const endpoint = getEndpoint(existingVersion.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const now = new Date();
    MockDate.set(now);

    // Act
    let newVersionId: number;
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.CREATED)
      .then((response) => {
        newVersionId = response.body.id;
        expect(newVersionId).toEqual(expect.any(Number));
      });

    // Assert
    // Validate the new version details and the existing version updates as preceding event.
    const newVersion = await getSavedReturnedLoanEvent(newVersionId, db);
    expect(newVersion).toEqual({
      id: newVersionId,
      eventStatus: ReturnedLoanEventStatus.Completed,
      eventStatusUpdatedOn: now,
      eventStatusUpdatedBy: { id: sharedMinistryAuditUser.id },
      parentEvent: { id: existingVersion.id },
      precedingEvent: {
        id: existingVersion.id,
        eventStatus: ReturnedLoanEventStatus.Edited,
        eventStatusUpdatedOn: now,
        eventStatusUpdatedBy: { id: sharedMinistryAuditUser.id },
        modifier: { id: sharedMinistryAuditUser.id },
        updatedAt: now,
      },
      // Details kept from the existing version.
      fileName: existingVersion.fileName,
      fileSequenceNumber: existingVersion.fileSequenceNumber,
      fileCreationDate: existingVersion.fileCreationDate,
      loanType: existingVersion.loanType,
      loanAgreementType: existingVersion.loanAgreementType,
      issuingProvince: existingVersion.issuingProvince,
      educationInstitutionCode: existingVersion.educationInstitutionCode,
      loanClass: existingVersion.loanClass,
      loanIdentificationDivisionCode:
        existingVersion.loanIdentificationDivisionCode,
      loanIdentificationLoanNumber:
        existingVersion.loanIdentificationLoanNumber,
      contractNumber: existingVersion.contractNumber,
      calculatedLimitationStartDate: getCalculatedLimitationStartDate(
        newVersion.eventDate,
      ),
      reviewThresholdDate: existingVersion.reviewThresholdDate,
      // Details provided for the new version.
      returnReason: payload.returnReason,
      sin: payload.sin,
      lastName: payload.lastName,
      dateOfBirth: payload.dateOfBirth,
      firstName: payload.firstName,
      middleNames: payload.middleNames,
      gender: payload.gender,
      email: payload.email,
      addressName: payload.addressName,
      addressLine1: payload.addressLine1,
      addressLine2: payload.addressLine2,
      country: RETURNED_LOAN_COUNTRY_CANADA,
      otherCountry: null,
      provinceCode: payload.provinceCode,
      city: payload.city,
      postalZipCode: payload.postalZipCode,
      homePhone: payload.homePhone,
      otherPhone: payload.otherPhone,
      addressEffectiveDate: payload.addressEffectiveDate,
      addressEndDate: payload.addressEndDate,
      consolidationDate: payload.consolidationDate,
      eventDate: payload.eventDate,
      acknowledgmentDate: payload.acknowledgmentDate,
      originalDueDate: payload.originalDueDate,
      studyEndMonth: payload.studyEndMonth,
      originalBalance: payload.originalBalance,
      totalPrincipalOutstanding: payload.totalPrincipalOutstanding,
      accruedInterest: payload.accruedInterest,
      totalReturnedAmount:
        payload.totalPrincipalOutstanding + payload.accruedInterest,
      interestRateType: payload.interestRateType,
      fixedInterestRate: 0.2,
      // Variable interest spread is not saved for a fixed interest rate.
      variableInterestSpread: 0,
      interestOwingFromDate: payload.interestOwingFromDate,
      interestOwingToDate: payload.interestOwingToDate,
      reviewNote: {
        id: expect.any(Number),
        noteType: NoteType.General,
        description: payload.reviewNoteDescription,
        creator: { id: sharedMinistryAuditUser.id },
        createdAt: now,
      },
      // Audit.
      creator: { id: sharedMinistryAuditUser.id },
      createdAt: now,
      modifier: null,
    });
  });

  it("Should save a version of returned loan event from an existing version when the existing returned loan version status is pending, country is other and interest rate type is variable.", async () => {
    // Arrange
    // First version of the event as pending event.
    const existingVersion = await saveFakeReturnedLoanEvent(db, undefined, {
      initialValues: { eventStatus: ReturnedLoanEventStatus.Pending },
    });
    const payload = createSaveVersionPayload({
      interestRateType: ReturnedLoanInterestRateType.Variable,
      variableInterestSpread: 0.3,
      fixedInterestRate: 0.2,
      country: RETURNED_LOAN_COUNTRY_OTHER,
      otherCountry: "SomeCountry",
      provinceCode: undefined,
    });
    const endpoint = getEndpoint(existingVersion.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);
    const now = new Date();
    MockDate.set(now);

    // Act
    let newVersionId: number;
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.CREATED)
      .then((response) => {
        newVersionId = response.body.id;
        expect(newVersionId).toEqual(expect.any(Number));
      });

    // Assert
    // Validate the new version details and the existing version updates as preceding event.
    const newVersion = await getSavedReturnedLoanEvent(newVersionId, db);
    expect(newVersion).toEqual({
      id: newVersionId,
      eventStatus: ReturnedLoanEventStatus.Completed,
      eventStatusUpdatedOn: now,
      eventStatusUpdatedBy: { id: sharedMinistryAuditUser.id },
      parentEvent: { id: existingVersion.id },
      precedingEvent: {
        id: existingVersion.id,
        eventStatus: ReturnedLoanEventStatus.Edited,
        eventStatusUpdatedOn: now,
        eventStatusUpdatedBy: { id: sharedMinistryAuditUser.id },
        modifier: { id: sharedMinistryAuditUser.id },
        updatedAt: now,
      },
      // Details kept from the existing version.
      fileName: existingVersion.fileName,
      fileSequenceNumber: existingVersion.fileSequenceNumber,
      fileCreationDate: existingVersion.fileCreationDate,
      loanType: existingVersion.loanType,
      loanAgreementType: existingVersion.loanAgreementType,
      issuingProvince: existingVersion.issuingProvince,
      educationInstitutionCode: existingVersion.educationInstitutionCode,
      loanClass: existingVersion.loanClass,
      loanIdentificationDivisionCode:
        existingVersion.loanIdentificationDivisionCode,
      loanIdentificationLoanNumber:
        existingVersion.loanIdentificationLoanNumber,
      contractNumber: existingVersion.contractNumber,
      calculatedLimitationStartDate: getCalculatedLimitationStartDate(
        newVersion.eventDate,
      ),
      reviewThresholdDate: existingVersion.reviewThresholdDate,
      // Details provided for the new version.
      returnReason: payload.returnReason,
      sin: payload.sin,
      lastName: payload.lastName,
      dateOfBirth: payload.dateOfBirth,
      firstName: payload.firstName,
      middleNames: payload.middleNames,
      gender: payload.gender,
      email: payload.email,
      addressName: payload.addressName,
      addressLine1: payload.addressLine1,
      addressLine2: payload.addressLine2,
      country: RETURNED_LOAN_COUNTRY_OTHER,
      otherCountry: "SomeCountry",
      provinceCode: null,
      city: payload.city,
      postalZipCode: payload.postalZipCode,
      homePhone: payload.homePhone,
      otherPhone: payload.otherPhone,
      addressEffectiveDate: payload.addressEffectiveDate,
      addressEndDate: payload.addressEndDate,
      consolidationDate: payload.consolidationDate,
      eventDate: payload.eventDate,
      acknowledgmentDate: payload.acknowledgmentDate,
      originalDueDate: payload.originalDueDate,
      studyEndMonth: payload.studyEndMonth,
      originalBalance: payload.originalBalance,
      totalPrincipalOutstanding: payload.totalPrincipalOutstanding,
      accruedInterest: payload.accruedInterest,
      totalReturnedAmount:
        payload.totalPrincipalOutstanding + payload.accruedInterest,
      interestRateType: ReturnedLoanInterestRateType.Variable,
      // Fixed interest rate is not saved for a variable interest.
      fixedInterestRate: 0,
      variableInterestSpread: 0.3,
      interestOwingFromDate: payload.interestOwingFromDate,
      interestOwingToDate: payload.interestOwingToDate,
      reviewNote: {
        id: expect.any(Number),
        noteType: NoteType.General,
        description: payload.reviewNoteDescription,
        creator: { id: sharedMinistryAuditUser.id },
        createdAt: now,
      },
      // Audit.
      creator: { id: sharedMinistryAuditUser.id },
      createdAt: now,
      modifier: null,
    });
  });

  it("Should throw unprocessable entity exception when the existing returned loan version status is edited.", async () => {
    // Arrange
    const existingVersion = await saveFakeReturnedLoanEvent(db, undefined, {
      initialValues: { eventStatus: ReturnedLoanEventStatus.Edited },
    });
    const endpoint = getEndpoint(existingVersion.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(createSaveVersionPayload())
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY)
      .expect({
        message:
          "Save version is not allowed for the returned loan event in status Edited.",
        errorType: "RETURNED_LOAN_EVENT_OUTDATED",
      });
  });

  it("Should throw bad request error when the existing returned loan version has invalid value for country.", async () => {
    // Arrange
    const existingVersion = await saveFakeReturnedLoanEvent(db);
    const payload = createSaveVersionPayload({
      country: "INVALID",
      provinceCode: undefined,
    });
    const endpoint = getEndpoint(existingVersion.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        message: [
          `country must be one of the following values: ${RETURNED_LOAN_COUNTRY_CANADA}, ${RETURNED_LOAN_COUNTRY_OTHER}`,
        ],
        error: "Bad Request",
        statusCode: HttpStatus.BAD_REQUEST,
      });
  });

  it("Should throw bad request error when the existing returned loan version has invalid values for return reason, province and gender.", async () => {
    // Arrange
    const existingVersion = await saveFakeReturnedLoanEvent(db);
    const payload = createSaveVersionPayload({
      returnReason: "INVRT",
      provinceCode: "XX",
      gender: "INV",
    });
    const endpoint = getEndpoint(existingVersion.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        message:
          "Validation error(s) found on returned loan event request: Invalid return reason INVRT, Invalid gender INV, Invalid province XX.",
        error: "Bad Request",
        statusCode: HttpStatus.BAD_REQUEST,
      });
  });

  it("Should throw bad request error when the existing returned loan version has invalid value for other country.", async () => {
    // Arrange
    const existingVersion = await saveFakeReturnedLoanEvent(db);
    const payload = createSaveVersionPayload({
      country: RETURNED_LOAN_COUNTRY_OTHER,
      provinceCode: undefined,
      otherCountry: "canada",
    });
    const endpoint = getEndpoint(existingVersion.id);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.BAD_REQUEST)
      .expect({
        message:
          "Validation error(s) found on returned loan event request: Other country cannot be Canada.",
        error: "Bad Request",
        statusCode: HttpStatus.BAD_REQUEST,
      });
  });

  it("Should throw not found error when the returned loan with provided id does not exist.", async () => {
    // Arrange
    const endpoint = getEndpoint(999999999);
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(createSaveVersionPayload())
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
    const existingVersion = await saveFakeReturnedLoanEvent(db);
    const endpoint = getEndpoint(existingVersion.id);
    const token = await getAESTToken(AESTGroups.Operations);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(createSaveVersionPayload())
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
 * Creates a valid payload to save a version of a returned loan event.
 * @param overrides values to override the default payload values.
 * @returns payload to save a version of a returned loan event.
 */
function createSaveVersionPayload(
  overrides?: Partial<SaveReturnedLoanVersionAPIInDTO>,
): SaveReturnedLoanVersionAPIInDTO {
  return {
    returnReason: "S90",
    sin: "046454286",
    lastName: "UPDATED LAST NAME",
    dateOfBirth: "1990-05-15",
    firstName: "UPDATED FIRST",
    middleNames: "UPDATED MIDDLE",
    gender: "F",
    email: "updated.email@test.ca",
    addressName: "In care of someone",
    addressLine1: "100 Updated Street",
    addressLine2: "Unit 2",
    country: RETURNED_LOAN_COUNTRY_CANADA,
    provinceCode: "ON",
    city: "Toronto",
    postalZipCode: "M5V2T6",
    homePhone: "2505550100",
    otherPhone: "2505550101",
    addressEffectiveDate: "2026-01-01",
    addressEndDate: "2027-01-01",
    consolidationDate: "2025-01-01",
    eventDate: "2026-02-01",
    acknowledgmentDate: "2026-02-02",
    originalDueDate: "2026-03-01",
    studyEndMonth: "2025-06-01",
    originalBalance: 1000.5,
    totalPrincipalOutstanding: 900.25,
    accruedInterest: 50.5,
    interestOwingFromDate: "2026-01-01",
    interestOwingToDate: "2026-02-01",
    interestRateType: ReturnedLoanInterestRateType.Fixed,
    fixedInterestRate: 5.5,
    variableInterestSpread: 2,
    reviewNoteDescription: "Updated the customer details.",
    ...overrides,
  };
}

/**
 * Returns the endpoint URL to save a version of a returned loan event.
 * @param returnedLoanEventId ID of the existing returned loan event version.
 * @returns the endpoint URL.
 */
function getEndpoint(returnedLoanEventId: number): string {
  return `/aest/returned-loan-event/${returnedLoanEventId}/save-version`;
}

/**
 * Retrieves the saved returned loan event from the database.
 * @param returnedLoanEventId ID of the returned loan event to retrieve.
 * @param db Database connection to use for the query.
 * @returns the saved returned loan event.
 */
function getSavedReturnedLoanEvent(
  returnedLoanEventId: number,
  db: E2EDataSources,
): Promise<ReturnedLoanEvent> {
  return db.returnedLoanEvent.findOne({
    select: {
      id: true,
      eventStatus: true,
      eventStatusUpdatedOn: true,
      eventStatusUpdatedBy: { id: true },
      parentEvent: { id: true },
      precedingEvent: {
        id: true,
        eventStatus: true,
        eventStatusUpdatedOn: true,
        eventStatusUpdatedBy: { id: true },
        modifier: { id: true },
        updatedAt: true,
      },
      fileName: true,
      fileSequenceNumber: true,
      fileCreationDate: true,
      loanType: true,
      loanAgreementType: true,
      issuingProvince: true,
      educationInstitutionCode: true,
      loanClass: true,
      loanIdentificationDivisionCode: true,
      loanIdentificationLoanNumber: true,
      contractNumber: true,
      calculatedLimitationStartDate: true,
      reviewThresholdDate: true,
      returnReason: true,
      sin: true,
      lastName: true,
      dateOfBirth: true,
      firstName: true,
      middleNames: true,
      gender: true,
      email: true,
      addressName: true,
      addressLine1: true,
      addressLine2: true,
      country: true,
      otherCountry: true,
      provinceCode: true,
      city: true,
      postalZipCode: true,
      homePhone: true,
      otherPhone: true,
      addressEffectiveDate: true,
      addressEndDate: true,
      consolidationDate: true,
      eventDate: true,
      acknowledgmentDate: true,
      originalDueDate: true,
      studyEndMonth: true,
      originalBalance: true,
      totalPrincipalOutstanding: true,
      accruedInterest: true,
      totalReturnedAmount: true,
      interestRateType: true,
      fixedInterestRate: true,
      variableInterestSpread: true,
      interestOwingFromDate: true,
      interestOwingToDate: true,
      reviewNote: {
        id: true,
        noteType: true,
        description: true,
        creator: { id: true },
        createdAt: true,
      },
      creator: { id: true },
      createdAt: true,
      modifier: { id: true },
    },
    relations: {
      eventStatusUpdatedBy: true,
      parentEvent: true,
      precedingEvent: { eventStatusUpdatedBy: true, modifier: true },
      reviewNote: { creator: true },
      creator: true,
      modifier: true,
    },
    where: { id: returnedLoanEventId },
    loadEagerRelations: false,
  });
}

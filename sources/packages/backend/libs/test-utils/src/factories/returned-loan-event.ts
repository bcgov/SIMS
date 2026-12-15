import { faker } from "@faker-js/faker";
import {
  NoteType,
  RETURNED_LOAN_COUNTRY_CANADA,
  ReturnedLoanEvent,
  ReturnedLoanEventStatus,
  ReturnedLoanInterestRateType,
  User,
} from "@sims/sims-db";
import { createFakeUser, E2EDataSources } from "@sims/test-utils";
import { addDays, getISODateOnlyString } from "@sims/utilities";
import { BC_PROVINCE_CODE } from "@sims/sims-db/constant";
import dayjs from "dayjs";
import { createFakeNote } from "@sims/test-utils/factories/note";

const RETURNED_LOAN_GENDER_MALE = "M";
/**
 * Valid return reason keys from the 'Returned loan reasons' system lookup.
 */
const RETURNED_REASONS_A270 = "A270";

/**
 * Creates a fake returned loan event ready to be saved to the database.
 * @param relations dependencies.
 * - `auditUser` the user who creates or updates the returned loan event.
 * - `parentEvent` parent or first version of the returned loan event.
 * - `precedingEvent` immediate previous version of the returned loan event.
 * @param options optional params.
 * - `initialValues` returned loan event initial values, which override the default fake values.
 * @returns a fake returned loan event.
 */
export function createFakeReturnedLoanEvent(
  relations: {
    auditUser: User;
    parentEvent?: ReturnedLoanEvent;
    precedingEvent?: ReturnedLoanEvent;
  },
  options?: {
    initialValues?: Partial<ReturnedLoanEvent>;
    reviewNoteDescription?: string;
  },
): ReturnedLoanEvent {
  const today = getISODateOnlyString(new Date());
  const returnedLoanEvent = new ReturnedLoanEvent();
  const country =
    options?.initialValues?.country ?? RETURNED_LOAN_COUNTRY_CANADA;
  const provinceCode = options?.initialValues?.provinceCode ?? BC_PROVINCE_CODE;
  returnedLoanEvent.eventStatus =
    options?.initialValues?.eventStatus ?? ReturnedLoanEventStatus.Pending;
  returnedLoanEvent.sin =
    options?.initialValues?.sin ??
    faker.number.int({ min: 100000000, max: 899999999 }).toString();
  returnedLoanEvent.lastName =
    options?.initialValues?.lastName ??
    faker.person.lastName().substring(0, 40);
  returnedLoanEvent.firstName = faker.person.firstName().substring(0, 20);
  returnedLoanEvent.dateOfBirth = getISODateOnlyString(
    faker.date.birthdate({ min: 18, max: 60, mode: "age" }),
  );
  returnedLoanEvent.gender = RETURNED_LOAN_GENDER_MALE;
  returnedLoanEvent.addressLine1 = faker.location
    .streetAddress()
    .substring(0, 30);
  returnedLoanEvent.city = faker.location.city().substring(0, 20);
  returnedLoanEvent.country = country;
  returnedLoanEvent.provinceCode =
    country === RETURNED_LOAN_COUNTRY_CANADA ? provinceCode : null;
  returnedLoanEvent.otherCountry = options?.initialValues?.otherCountry ?? null;
  returnedLoanEvent.postalZipCode = faker.location.zipCode().substring(0, 10);
  returnedLoanEvent.homePhone = faker.phone.number().substring(0, 10);
  returnedLoanEvent.returnReason =
    options?.initialValues?.returnReason ?? RETURNED_REASONS_A270;
  returnedLoanEvent.fileName = faker.string.alpha({ length: 10 });
  returnedLoanEvent.fileSequenceNumber =
    options?.initialValues?.fileSequenceNumber ??
    faker.number.int({
      min: 1,
      max: 99999,
    });
  returnedLoanEvent.fileCreationDate =
    options?.initialValues?.fileCreationDate ?? today;
  returnedLoanEvent.addressEffectiveDate = today;
  returnedLoanEvent.loanType = faker.string.alpha({ length: 2 });
  returnedLoanEvent.loanAgreementType = faker.string.alpha({ length: 6 });
  returnedLoanEvent.issuingProvince = BC_PROVINCE_CODE;
  returnedLoanEvent.educationInstitutionCode = faker.string.alpha({
    length: 4,
  });
  returnedLoanEvent.loanClass = "B";
  returnedLoanEvent.loanIdentificationDivisionCode =
    options?.initialValues?.loanIdentificationDivisionCode ??
    faker.string.alpha(1).toUpperCase();
  returnedLoanEvent.loanIdentificationLoanNumber =
    options?.initialValues?.loanIdentificationLoanNumber ??
    faker.number.int({
      min: 1,
      max: 99999,
    });
  returnedLoanEvent.contractNumber =
    options?.initialValues?.contractNumber ??
    faker.number.int({ min: 1, max: 999 });
  returnedLoanEvent.eventDate = today;
  returnedLoanEvent.originalDueDate = today;
  returnedLoanEvent.calculatedLimitationStartDate = today;
  returnedLoanEvent.reviewThresholdDate = today;
  returnedLoanEvent.studyEndMonth = getISODateOnlyString(
    dayjs().startOf("month").toDate(),
  );
  returnedLoanEvent.totalPrincipalOutstanding = 500;
  returnedLoanEvent.accruedInterest = 100;
  returnedLoanEvent.totalReturnedAmount = 600;
  returnedLoanEvent.interestOwingFromDate = getISODateOnlyString(
    addDays(-30, today),
  );
  returnedLoanEvent.interestOwingToDate = today;
  returnedLoanEvent.interestRateType =
    options?.initialValues?.interestRateType ??
    ReturnedLoanInterestRateType.Fixed;
  returnedLoanEvent.fixedInterestRate =
    options?.initialValues?.fixedInterestRate ?? 0;
  returnedLoanEvent.variableInterestSpread =
    options?.initialValues?.variableInterestSpread ?? 0;
  returnedLoanEvent.creator = relations.auditUser;
  // Completed events require the status updated fields (DB check constraint).
  if (returnedLoanEvent.eventStatus === ReturnedLoanEventStatus.Completed) {
    returnedLoanEvent.eventStatusUpdatedOn =
      options?.initialValues?.eventStatusUpdatedOn ?? new Date();
    returnedLoanEvent.eventStatusUpdatedBy =
      options?.initialValues?.eventStatusUpdatedBy ?? relations.auditUser;
  }
  returnedLoanEvent.parentEvent = relations?.parentEvent;
  returnedLoanEvent.precedingEvent = relations?.precedingEvent;
  if (options?.reviewNoteDescription) {
    returnedLoanEvent.reviewNote = createFakeNote(NoteType.General, {
      creator: relations.auditUser,
    });
    returnedLoanEvent.reviewNote.description = options.reviewNoteDescription;
  }
  return returnedLoanEvent;
}

/**
 * Saves a fake returned loan event, always associated with a parent event.
 * When no parent event is provided, the returned loan event is saved as the
 * parent (first version) of itself.
 * @param db E2E data sources.
 * @param relations dependencies.
 * - `parentEvent` parent or first version of the returned loan event.
 * - `precedingEvent` immediate previous version of the returned loan event.
 * - `reviewNote` note, already saved, added by the ministry user during the review.
 * @param options optional params.
 * - `initialValues` returned loan event initial values, which override the default fake values.
 * When no `creator` is provided, a new fake user is saved and used as the creator.
 * @returns the saved returned loan event.
 */
export async function saveFakeReturnedLoanEvent(
  db: E2EDataSources,
  relations?: {
    parentEvent?: ReturnedLoanEvent;
    precedingEvent?: ReturnedLoanEvent;
  },
  options?: {
    initialValues?: Partial<ReturnedLoanEvent>;
    reviewNoteDescription?: string;
  },
): Promise<ReturnedLoanEvent> {
  const auditUser = await db.user.save(createFakeUser());
  const returnedLoanEvent = createFakeReturnedLoanEvent(
    {
      auditUser,
      parentEvent: relations?.parentEvent,
      precedingEvent: relations?.precedingEvent,
    },
    options,
  );
  const savedReturnedLoanEvent =
    await db.returnedLoanEvent.save(returnedLoanEvent);
  if (!savedReturnedLoanEvent.parentEvent) {
    // Associate the saved event as its own parent (first version of the event).
    await db.returnedLoanEvent.update(
      { id: savedReturnedLoanEvent.id },
      { parentEvent: { id: savedReturnedLoanEvent.id } },
    );
    savedReturnedLoanEvent.parentEvent = {
      id: savedReturnedLoanEvent.id,
    } as ReturnedLoanEvent;
  }
  return savedReturnedLoanEvent;
}

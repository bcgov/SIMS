import { Injectable } from "@nestjs/common";
import { Any, DataSource } from "typeorm";
import {
  Note,
  NoteType,
  ReturnedLoanEvent,
  ReturnedLoanEventStatus,
  ReturnedLoanInterestRateType,
  User,
} from "@sims/sims-db";
import {
  CustomNamedError,
  getCalculatedLimitationStartDate,
} from "@sims/utilities";
import { ReturnedLoanEventService } from "./returned-loan-event.service";
import { ReturnedLoanVersion } from "./returned-loan-event.models";
import {
  RETURNED_LOAN_EVENT_NOT_FOUND,
  RETURNED_LOAN_EVENT_OUTDATED,
} from "../../constants";

/**
 * Returned loan event statuses that allow a new version to be created.
 */
const VALID_VERSIONING_STATUSES = [
  ReturnedLoanEventStatus.Pending,
  ReturnedLoanEventStatus.Completed,
];

/**
 * Manages the creation of new versions of returned loan events.
 */
@Injectable()
export class ReturnedLoanEventSaveVersionService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly returnedLoanEventService: ReturnedLoanEventService,
  ) {}

  /**
   * Creates a new version of a returned loan event with the details provided,
   * marking the existing version as edited.
   * The new version keeps the file and loan identification details of the
   * existing version and is created as completed.
   * @param existingVersionId ID of the returned loan event version to be replaced.
   * @param updatedVersionData data to be updated from the existing version in the new version.
   * @param auditUserId ID of the user creating the new version.
   * @returns the new returned loan event version.
   */
  async saveVersion(
    existingVersionId: number,
    updatedVersionData: ReturnedLoanVersion,
    auditUserId: number,
  ): Promise<ReturnedLoanEvent> {
    const existingVersion =
      await this.returnedLoanEventService.getReturnedLoanEvent(
        existingVersionId,
      );
    if (!existingVersion) {
      throw new CustomNamedError(
        "Returned loan event not found.",
        RETURNED_LOAN_EVENT_NOT_FOUND,
      );
    }
    if (!VALID_VERSIONING_STATUSES.includes(existingVersion.eventStatus)) {
      throw new CustomNamedError(
        `Save version is not allowed for the returned loan event in status ${existingVersion.eventStatus}.`,
        RETURNED_LOAN_EVENT_OUTDATED,
      );
    }
    return this.dataSource.transaction(async (entityManager) => {
      const returnedLoanEventRepo =
        entityManager.getRepository(ReturnedLoanEvent);
      const auditUser = { id: auditUserId } as User;
      const now = new Date();
      const updateResult = await returnedLoanEventRepo.update(
        {
          id: existingVersionId,
          eventStatus: Any(VALID_VERSIONING_STATUSES),
        },
        {
          eventStatus: ReturnedLoanEventStatus.Edited,
          eventStatusUpdatedBy: auditUser,
          eventStatusUpdatedOn: now,
          modifier: auditUser,
          updatedAt: now,
        },
      );
      if (updateResult.affected !== 1) {
        throw new CustomNamedError(
          "The returned loan event version is outdated and cannot be updated.",
          RETURNED_LOAN_EVENT_OUTDATED,
        );
      }
      const reviewNote = await entityManager.getRepository(Note).save({
        noteType: NoteType.General,
        description: updatedVersionData.reviewNoteDescription,
        creator: auditUser,
        createdAt: now,
      } as Note);
      const newVersion = new ReturnedLoanEvent();
      newVersion.fileName = existingVersion.fileName;
      newVersion.fileSequenceNumber = existingVersion.fileSequenceNumber;
      newVersion.fileCreationDate = existingVersion.fileCreationDate;
      newVersion.loanType = existingVersion.loanType;
      newVersion.loanAgreementType = existingVersion.loanAgreementType;
      newVersion.issuingProvince = existingVersion.issuingProvince;
      newVersion.educationInstitutionCode =
        existingVersion.educationInstitutionCode;
      newVersion.loanClass = existingVersion.loanClass;
      newVersion.loanIdentificationDivisionCode =
        existingVersion.loanIdentificationDivisionCode;
      newVersion.loanIdentificationLoanNumber =
        existingVersion.loanIdentificationLoanNumber;
      newVersion.contractNumber = existingVersion.contractNumber;
      // Re-calculate the limitation start date based on the event date.
      newVersion.calculatedLimitationStartDate =
        getCalculatedLimitationStartDate(updatedVersionData.eventDate);
      newVersion.reviewThresholdDate = existingVersion.reviewThresholdDate;
      newVersion.totalReturnedAmount = existingVersion.totalReturnedAmount;
      newVersion.returnReason = updatedVersionData.returnReason;
      newVersion.sin = updatedVersionData.sin;
      newVersion.lastName = updatedVersionData.lastName;
      newVersion.dateOfBirth = updatedVersionData.dateOfBirth;
      newVersion.firstName = updatedVersionData.firstName || null;
      newVersion.middleNames = updatedVersionData.middleNames || null;
      newVersion.gender = updatedVersionData.gender;
      newVersion.email = updatedVersionData.email || null;
      newVersion.addressName = updatedVersionData.addressName || null;
      newVersion.addressLine1 = updatedVersionData.addressLine1;
      newVersion.addressLine2 = updatedVersionData.addressLine2 || null;
      newVersion.country = updatedVersionData.country;
      newVersion.otherCountry = updatedVersionData.otherCountry || null;
      newVersion.provinceCode = updatedVersionData.provinceCode || null;
      newVersion.city = updatedVersionData.city;
      newVersion.postalZipCode = updatedVersionData.postalZipCode;
      newVersion.homePhone = updatedVersionData.homePhone;
      newVersion.otherPhone = updatedVersionData.otherPhone || null;
      newVersion.addressEffectiveDate = updatedVersionData.addressEffectiveDate;
      newVersion.addressEndDate = updatedVersionData.addressEndDate || null;
      newVersion.consolidationDate = updatedVersionData.consolidationDate;
      newVersion.eventDate = updatedVersionData.eventDate;
      newVersion.acknowledgmentDate = updatedVersionData.acknowledgmentDate;
      newVersion.originalDueDate = updatedVersionData.originalDueDate;
      newVersion.studyEndMonth = updatedVersionData.studyEndMonth;
      newVersion.originalBalance = updatedVersionData.originalBalance;
      newVersion.totalPrincipalOutstanding =
        updatedVersionData.totalPrincipalOutstanding;
      newVersion.accruedInterest = updatedVersionData.accruedInterest;
      newVersion.totalReturnedAmount =
        updatedVersionData.totalPrincipalOutstanding +
        updatedVersionData.accruedInterest;
      newVersion.interestRateType = updatedVersionData.interestRateType;
      newVersion.fixedInterestRate =
        updatedVersionData.interestRateType ===
        ReturnedLoanInterestRateType.Fixed
          ? updatedVersionData.fixedInterestRate
          : 0;
      newVersion.variableInterestSpread =
        updatedVersionData.interestRateType ===
        ReturnedLoanInterestRateType.Variable
          ? updatedVersionData.variableInterestSpread
          : 0;
      newVersion.interestOwingFromDate =
        updatedVersionData.interestOwingFromDate;
      newVersion.interestOwingToDate = updatedVersionData.interestOwingToDate;
      newVersion.reviewNote = reviewNote;
      newVersion.parentEvent = {
        id: existingVersion.parentEvent?.id ?? existingVersion.id,
      } as ReturnedLoanEvent;
      newVersion.precedingEvent = {
        id: existingVersion.id,
      } as ReturnedLoanEvent;
      newVersion.eventStatus = ReturnedLoanEventStatus.Completed;
      newVersion.eventStatusUpdatedBy = auditUser;
      newVersion.eventStatusUpdatedOn = now;
      newVersion.creator = auditUser;
      newVersion.createdAt = now;
      return returnedLoanEventRepo.save(newVersion);
    });
  }
}

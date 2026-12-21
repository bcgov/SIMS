import { Injectable } from "@nestjs/common";
import { basename } from "node:path";
import {
  addDays,
  CustomNamedError,
  getCalculatedLimitationStartDate,
  getISODateOnlyString,
  processInParallel,
  RETURNED_LOANS_DELINQUENT_DAYS,
} from "@sims/utilities";
import { ConfigService, ESDCIntegrationConfig } from "@sims/utilities/config";
import { LoggerService, ProcessSummary } from "@sims/utilities/logger";
import {
  ReturnedLoanUniqueInfo,
  IndividualReturnedLoan,
  ReturnedLoansDownloadResponse,
  ReturnedLoansResponseResult,
  ReturnedLoansResponseValidationLookups,
  ReturnedLoanRecord,
} from "./models/returned-loans-response.model";
import { ReturnedLoansResponseIntegrationService } from "./returned-loans-response.integration.service";
import {
  ReturnedLoansResponseFileHeader,
  ReturnedLoansResponseFileAddressDetail,
  ReturnedLoansResponseFileReturnedLoanDetail,
} from "./returned-loans-response-files";

import { DefaultedStudentLoansProcessingService } from "../../finance";
import { FeatureTogglesService, SystemUsersService } from "@sims/services";
import { SystemLookupConfigurationService } from "@sims/services/system-lookup-configuration";
import {
  FINANCE_REVIEW_RETURN_REASONS,
  RETURNED_LOAN_COUNTRY_CANADA,
  RETURNED_LOAN_COUNTRY_OTHER,
  ReturnedLoanEvent,
  ReturnedLoanEventStatus,
  SystemLookupCategory,
  User,
} from "@sims/sims-db";
import { DEFAULTED_STUDENT_LOANS_FEATURE_TOGGLE } from "@sims/integrations/constants";
import { InjectRepository } from "@nestjs/typeorm";
import { Any, DataSource, Repository } from "typeorm";

/**
 * Processes the returned loans response file(s)
 * which includes both OTH (270 days file) and PDD (Death, Permanent Disability file).
 */
@Injectable()
export class ReturnedLoansResponseProcessingService {
  private readonly esdcConfig: ESDCIntegrationConfig;
  private readonly featureToggles: string[];
  constructor(
    configService: ConfigService,
    private readonly integrationService: ReturnedLoansResponseIntegrationService,
    private readonly defaultedStudentLoansProcessingService: DefaultedStudentLoansProcessingService,
    private readonly logger: LoggerService,
    featureToggleService: FeatureTogglesService,
    private readonly systemLookupConfigurationService: SystemLookupConfigurationService,
    private readonly dataSource: DataSource,
    @InjectRepository(ReturnedLoanEvent)
    private readonly returnedLoanEventRepo: Repository<ReturnedLoanEvent>,
    private readonly systemUsersService: SystemUsersService,
  ) {
    this.esdcConfig = configService.esdcIntegration;
    this.featureToggles = featureToggleService.featureToggles;
  }

  /**
   * Processes the returned loans response file(s).
   * Both OTH (270 days file) and PDD (Death, Permanent Disability file) are processed.
   * @param processSummary process summary.
   * @returns processing result.
   */
  async process(
    processSummary: ProcessSummary,
  ): Promise<ReturnedLoansResponseResult> {
    // Check for the returned loans response file(s) in the SFTP response folder.
    const remoteFilePaths =
      await this.integrationService.getResponseFilesFullPath(
        this.esdcConfig.ftpResponseFolder,
        // The regex pattern to match the returned loans response file for OTH (270 days file) and PDD (Death, Permanent Disability file).
        new RegExp(
          String.raw`^${this.esdcConfig.environmentCode}EDU\.PBC\.RTG\.(OTH|PDD)\.D[0-9]{7}\.[0-9]{3}$`,
          "i",
        ),
      );
    if (!remoteFilePaths.length) {
      const message = "There are no returned loans response files received.";
      this.logger.log(message);
      processSummary.info(message);
      return { receivedFiles: 0 };
    }
    // Using logger to log immediately the received file details.
    this.logger.log(
      `Received returned loans response files: ${remoteFilePaths.join(", ")}`,
    );
    processSummary.info(
      `Received ${remoteFilePaths.length} returned loans response file(s) to process.`,
    );
    // Lookup keys used to validate the records, shared by all the files.
    const validationLookups = this.getValidationLookups();
    // Process all the files in parallel.
    await processInParallel<void, string>(
      (remoteFilePath: string) =>
        this.processFile(remoteFilePath, validationLookups, processSummary),
      remoteFilePaths,
    );
    return { receivedFiles: remoteFilePaths.length };
  }

  /**
   * Processes a returned loans response file.
   * @param remoteFilePath remote file path.
   * @param validationLookups lookup keys used to validate the records.
   * @param processSummary process summary.
   */
  private async processFile(
    remoteFilePath: string,
    validationLookups: ReturnedLoansResponseValidationLookups,
    processSummary: ProcessSummary,
  ): Promise<void> {
    const isDefaultedStudentLoansFeatureEnabled = this.featureToggles?.includes(
      DEFAULTED_STUDENT_LOANS_FEATURE_TOGGLE,
    );
    // Create a child process summary for logging.
    const fileProcessSummary = new ProcessSummary();
    processSummary.children(fileProcessSummary);

    fileProcessSummary.info(
      `Downloading returned loans response file ${remoteFilePath}.`,
    );
    let downloadResponse: ReturnedLoansDownloadResponse;
    try {
      // Download and parse the returned loans response file.
      downloadResponse =
        await this.integrationService.downloadResponseFile(remoteFilePath);
      fileProcessSummary.info(
        `The downloaded file ${remoteFilePath} contains ${downloadResponse.addressDetailRecords.length} address detail records, ${downloadResponse.returnedLoanDetailRecords.length} returned loan detail records, and ${downloadResponse.unknownRecords.length} unknown records.`,
      );
    } catch (error: unknown) {
      // Abort the process nicely not throwing an exception and
      // allowing other response files to be processed.
      if (error instanceof CustomNamedError) {
        fileProcessSummary.error(error.message);
      } else {
        fileProcessSummary.error(
          `Unexpected error downloading the file ${remoteFilePath}.`,
          error,
        );
      }
      return;
    }
    const {
      headerRecord,
      addressDetailRecords,
      returnedLoanDetailRecords,
      unknownRecords,
    } = downloadResponse;
    if (unknownRecords.length) {
      fileProcessSummary.warn(
        `The downloaded file ${remoteFilePath} contains records with unknown record types: ${downloadResponse.unknownRecords.map((r) => r.recordType).join(", ")}.`,
      );
    }
    if (!returnedLoanDetailRecords.length) {
      fileProcessSummary.warn(
        `The downloaded file ${remoteFilePath} contains no returned loan detail records to process.`,
      );
      return;
    }
    // Create a map of returned loan address detail records keyed by SIN to process returned loan detail records.
    const addressDetailRecordsBySIN: Map<
      string,
      ReturnedLoansResponseFileAddressDetail
    > = new Map(addressDetailRecords.map((record) => [record.sin, record]));
    let existingReturnedLoanEventsBySIN: Map<string, ReturnedLoanUniqueInfo[]>;
    try {
      // Returned loan events already persisted for the customers in the file, keyed by SIN.
      existingReturnedLoanEventsBySIN =
        await this.getExistingCustomerReturnedLoansMap(addressDetailRecords);
    } catch (error: unknown) {
      fileProcessSummary.error(
        `Unexpected error retrieving existing returned loan events for the customers in the file ${remoteFilePath}.`,
        error,
      );
      return;
    }

    const individualReturnedLoans: IndividualReturnedLoan[] = [];
    // Records are processed sequentially to allow the returned loan events map to
    // be updated with the events persisted from this same file.
    for (const returnedLoanDetailRecord of returnedLoanDetailRecords) {
      const recordProcessSummary = new ProcessSummary();
      fileProcessSummary.children(recordProcessSummary);

      recordProcessSummary.info(
        `Received returned loan detail record at line ${returnedLoanDetailRecord.lineNumber} for loan number ${returnedLoanDetailRecord.loanIdentificationLoanNumber}.`,
      );
      const addressDetailRecord = addressDetailRecordsBySIN.get(
        returnedLoanDetailRecord.sin,
      );
      const canProcess = this.validateReturnedLoanDetail(
        returnedLoanDetailRecord,
        addressDetailRecord,
        validationLookups,
        recordProcessSummary,
      );
      if (!canProcess) {
        // Skip processing this returned loan detail record if it cannot be processed due to validation errors.
        continue;
      }
      // TODO: this will be removed lated when MAE06 is generated based on database records.
      individualReturnedLoans.push({
        individual: addressDetailRecord,
        returnedLoan: returnedLoanDetailRecord,
      });
      if (isDefaultedStudentLoansFeatureEnabled) {
        // Process the returned loans record.
        await this.processReturnedLoan(
          { headerRecord, returnedLoanDetailRecord, addressDetailRecord },
          existingReturnedLoanEventsBySIN,
          basename(remoteFilePath),
          recordProcessSummary,
        );
      }
    }
    fileProcessSummary.info(
      `Finished processing records for the returned loans response file ${remoteFilePath}.`,
    );
    // Check if the defaulted student loans feature toggle is enabled and process accordingly.
    if (isDefaultedStudentLoansFeatureEnabled) {
      fileProcessSummary.info(
        `Begin defaulted student loans file generation for returned loans response file ${remoteFilePath}.`,
      );
      await this.defaultedStudentLoansProcessingService.processDefaultedStudentLoans(
        individualReturnedLoans,
        fileProcessSummary,
      );
      fileProcessSummary.info(
        "Defaulted student loans file generation completed.",
      );
      await this.archiveFile(remoteFilePath, fileProcessSummary);
    } else {
      fileProcessSummary.info("Defaulted student loans feature is disabled.");
    }
  }

  /**
   * Process a returned loans response record.
   * @param returnedLoanRecord returned loan record consisting of the header, returned loan detail, and address detail record of a returned loan.
   * @param existingReturnedLoanEventsBySIN map of existing returned loan events for a customer and file keyed by the customer's SIN.
   * @param fileName name of the file being processed.
   * @param processSummary process summary for logging the processing steps and errors.
   */
  private async processReturnedLoan(
    returnedLoanRecord: ReturnedLoanRecord,
    existingReturnedLoanEventsBySIN: Map<string, ReturnedLoanUniqueInfo[]>,
    fileName: string,
    processSummary: ProcessSummary,
  ): Promise<void> {
    processSummary.info(
      `Processing returned loan detail record at line ${returnedLoanRecord.returnedLoanDetailRecord.lineNumber}.`,
    );
    const { headerRecord, returnedLoanDetailRecord, addressDetailRecord } =
      returnedLoanRecord;
    try {
      // Check if the returned loan event already exists for the customer and file.
      const isReturnedLoanEventExists = this.isReturnedLoanEventExists(
        returnedLoanRecord,
        existingReturnedLoanEventsBySIN,
      );
      if (isReturnedLoanEventExists) {
        processSummary.info(
          `Returned loan detail record at line ${returnedLoanDetailRecord.lineNumber} for loan number ${returnedLoanDetailRecord.loanIdentificationLoanNumber} already exists for the same customer and loan in the same file.`,
        );
        return;
      }
      // Proceed to insert the returned loan event as it does not already exist.
      const returnedLoanEvent = await this.insertReturnedLoanEvent(
        addressDetailRecord,
        returnedLoanDetailRecord,
        headerRecord,
        fileName,
      );
      processSummary.info(
        `Returned loan detail record at line ${returnedLoanDetailRecord.lineNumber} for loan number ${returnedLoanDetailRecord.loanIdentificationLoanNumber} was successfully inserted.`,
      );
      // Add the newly inserted returned loan event to the map to validate duplicate events within the file.
      this.addReturnedLoanToExistingEventsMap(
        existingReturnedLoanEventsBySIN,
        returnedLoanEvent.sin,
        returnedLoanEvent,
      );
    } catch (error: unknown) {
      processSummary.error(
        `Unexpected error while processing the returned loan detail record at line ${returnedLoanDetailRecord.lineNumber} for loan number ${returnedLoanDetailRecord.loanIdentificationLoanNumber}.`,
        error,
      );
      return;
    }
  }

  /**
   * Checks if a returned loan event already exists for the given customer in a given file.
   * @param returnedLoanRecord returned loan record to check for existing events.
   * @param returnedLoanEventsMap Map of existing returned loan events keyed by customer SIN.
   * @returns true if the returned loan event already exists, otherwise false.
   */
  private isReturnedLoanEventExists(
    returnedLoanRecord: ReturnedLoanRecord,
    returnedLoanEventsMap: Map<string, ReturnedLoanUniqueInfo[]>,
  ): boolean {
    const customerSIN = returnedLoanRecord.addressDetailRecord.sin;
    if (!returnedLoanEventsMap.has(customerSIN)) {
      return false;
    }
    const returnedLoanUniqueInfo = {
      fileCreationDate: getISODateOnlyString(
        returnedLoanRecord.headerRecord.fileCreationDate,
      ),
      fileSequenceNumber: returnedLoanRecord.headerRecord.fileSequenceNumber,
      loanIdentificationDivisionCode:
        returnedLoanRecord.returnedLoanDetailRecord
          .loanIdentificationDivisionCode,
      loanIdentificationLoanNumber:
        returnedLoanRecord.returnedLoanDetailRecord
          .loanIdentificationLoanNumber,
      contractNumber:
        returnedLoanRecord.returnedLoanDetailRecord.contractNumber,
    };
    return returnedLoanEventsMap
      .get(customerSIN)
      .some(
        (existingEvent) =>
          existingEvent.fileCreationDate ===
            returnedLoanUniqueInfo.fileCreationDate &&
          existingEvent.fileSequenceNumber ===
            returnedLoanUniqueInfo.fileSequenceNumber &&
          existingEvent.loanIdentificationDivisionCode ===
            returnedLoanUniqueInfo.loanIdentificationDivisionCode &&
          existingEvent.loanIdentificationLoanNumber ===
            returnedLoanUniqueInfo.loanIdentificationLoanNumber &&
          existingEvent.contractNumber ===
            returnedLoanUniqueInfo.contractNumber,
      );
  }

  /**
   * Inserts the returned loan event, also inserting the customer when
   * there is no customer with the same SIN.
   * @param addressDetailRecord address detail record with the customer details.
   * @param returnedLoanDetailRecord returned loan detail record with the event details.
   * @param headerRecord header record of the file the records belong to.
   * @param fileName name of the file the records belong to.
   * @returns The inserted returned loan event.
   */
  private async insertReturnedLoanEvent(
    addressDetailRecord: ReturnedLoansResponseFileAddressDetail,
    returnedLoanDetailRecord: ReturnedLoansResponseFileReturnedLoanDetail,
    headerRecord: ReturnedLoansResponseFileHeader,
    fileName: string,
  ): Promise<ReturnedLoanEvent> {
    const auditUser = { id: this.systemUsersService.systemUser.id } as User;
    const auditDate = new Date();

    const returnedLoanEvent = new ReturnedLoanEvent();
    const fileCreationDate = getISODateOnlyString(
      headerRecord.fileCreationDate,
    );
    returnedLoanEvent.sin = addressDetailRecord.sin;
    returnedLoanEvent.lastName = addressDetailRecord.lastName;
    returnedLoanEvent.firstName = addressDetailRecord.firstName;
    returnedLoanEvent.dateOfBirth = getISODateOnlyString(
      addressDetailRecord.dateOfBirth,
    );
    if (
      addressDetailRecord.country.toUpperCase() === RETURNED_LOAN_COUNTRY_CANADA
    ) {
      returnedLoanEvent.country = RETURNED_LOAN_COUNTRY_CANADA;
    } else {
      // Countries other than Canada are saved as other, keeping the country received in the file.
      returnedLoanEvent.country = RETURNED_LOAN_COUNTRY_OTHER;
      returnedLoanEvent.otherCountry = addressDetailRecord.country;
    }
    returnedLoanEvent.provinceCode = addressDetailRecord.provinceCode || null;
    returnedLoanEvent.gender = addressDetailRecord.gender;
    returnedLoanEvent.addressLine1 = addressDetailRecord.addressLine1 || null;
    returnedLoanEvent.addressLine2 = addressDetailRecord.addressLine2 || null;
    returnedLoanEvent.city = addressDetailRecord.city || null;
    returnedLoanEvent.postalZipCode = addressDetailRecord.postalCode || null;
    returnedLoanEvent.homePhone = addressDetailRecord.homePhone || null;
    returnedLoanEvent.addressEffectiveDate =
      addressDetailRecord.addressEffectiveDate
        ? getISODateOnlyString(addressDetailRecord.addressEffectiveDate)
        : null;
    returnedLoanEvent.returnReason = returnedLoanDetailRecord.returnReason;
    returnedLoanEvent.fileName = fileName;
    returnedLoanEvent.fileSequenceNumber = headerRecord.fileSequenceNumber;
    returnedLoanEvent.fileCreationDate = fileCreationDate;
    returnedLoanEvent.loanType = returnedLoanDetailRecord.loanType || null;
    returnedLoanEvent.loanAgreementType =
      returnedLoanDetailRecord.loanAgreementType || null;
    returnedLoanEvent.issuingProvince =
      returnedLoanDetailRecord.issuingProvince;
    returnedLoanEvent.educationInstitutionCode =
      returnedLoanDetailRecord.educationInstitutionCode || null;
    returnedLoanEvent.loanClass = returnedLoanDetailRecord.loanClass || null;
    returnedLoanEvent.loanIdentificationDivisionCode =
      returnedLoanDetailRecord.loanIdentificationDivisionCode;
    returnedLoanEvent.loanIdentificationLoanNumber =
      returnedLoanDetailRecord.loanIdentificationLoanNumber;
    returnedLoanEvent.contractNumber = returnedLoanDetailRecord.contractNumber;
    returnedLoanEvent.consolidationDate =
      returnedLoanDetailRecord.consolidationDate
        ? getISODateOnlyString(returnedLoanDetailRecord.consolidationDate)
        : null;
    returnedLoanEvent.eventDate = getISODateOnlyString(
      returnedLoanDetailRecord.returnEventDate,
    );
    returnedLoanEvent.studyEndMonth = returnedLoanDetailRecord.studyEndMonth
      ? getISODateOnlyString(returnedLoanDetailRecord.studyEndMonth)
      : null;
    returnedLoanEvent.acknowledgmentDate =
      returnedLoanDetailRecord.debtAcknowledgementDate
        ? getISODateOnlyString(returnedLoanDetailRecord.debtAcknowledgementDate)
        : null;
    returnedLoanEvent.totalPrincipalOutstanding =
      returnedLoanDetailRecord.totalPrincipalOutstanding;
    returnedLoanEvent.accruedInterest =
      returnedLoanDetailRecord.totalInterestOutstanding;
    returnedLoanEvent.totalReturnedAmount =
      returnedLoanDetailRecord.totalPrincipalOutstanding +
      returnedLoanDetailRecord.totalInterestOutstanding;
    returnedLoanEvent.interestOwingFromDate =
      returnedLoanDetailRecord.interestOwingFromDate
        ? getISODateOnlyString(returnedLoanDetailRecord.interestOwingFromDate)
        : null;
    returnedLoanEvent.interestOwingToDate =
      returnedLoanDetailRecord.interestOwingToDate
        ? getISODateOnlyString(returnedLoanDetailRecord.interestOwingToDate)
        : null;
    returnedLoanEvent.interestRateType =
      returnedLoanDetailRecord.interestRateType;
    returnedLoanEvent.fixedInterestRate =
      returnedLoanDetailRecord.fixedInterestRate;
    returnedLoanEvent.variableInterestSpread =
      returnedLoanDetailRecord.variableInterestSpread;
    const calculatedLimitationStartDate = getCalculatedLimitationStartDate(
      returnedLoanDetailRecord.returnEventDate,
    );
    returnedLoanEvent.calculatedLimitationStartDate =
      calculatedLimitationStartDate;
    returnedLoanEvent.originalDueDate = calculatedLimitationStartDate;
    returnedLoanEvent.reviewThresholdDate = getISODateOnlyString(
      addDays(-RETURNED_LOANS_DELINQUENT_DAYS, fileCreationDate),
    );
    returnedLoanEvent.creator = auditUser;
    returnedLoanEvent.createdAt = auditDate;
    this.setEventStatusByReturnReason(
      returnedLoanDetailRecord.returnReason,
      returnedLoanEvent,
      auditUser,
      auditDate,
    );
    await this.dataSource.transaction(async (entityManager) => {
      const returnedLoanEventRepo =
        entityManager.getRepository(ReturnedLoanEvent);
      const insertResult =
        await returnedLoanEventRepo.insert(returnedLoanEvent);
      const [insertResultIdentifier] = insertResult.identifiers as [
        { id: number },
      ];
      const returnedLoanEventId = insertResultIdentifier.id;
      await returnedLoanEventRepo.update(
        { id: insertResultIdentifier.id },
        { parentEvent: { id: returnedLoanEventId } as ReturnedLoanEvent },
      );
      returnedLoanEvent.id = returnedLoanEventId;
    });
    return returnedLoanEvent;
  }

  /**
   * Validates a returned loan detail and it's associated address detail record to identify if it can be processed.
   * @param returnedLoanDetailRecord returned loan detail record to validate.
   * @param returnedLoanAddressDetailRecordsMap map of returned loan address detail records keyed by SIN.
   * @param validationLookups lookup keys for gender, province code and return reason.
   * @param processSummary process summary for logging the validation steps and errors.
   * @returns true if the returned loan detail record can be processed, false otherwise.
   */
  private validateReturnedLoanDetail(
    returnedLoanDetailRecord: ReturnedLoansResponseFileReturnedLoanDetail,
    addressDetailRecord: ReturnedLoansResponseFileAddressDetail | undefined,
    validationLookups: ReturnedLoansResponseValidationLookups,
    processSummary: ProcessSummary,
  ): boolean {
    processSummary.info(
      `Validating returned loan detail record at line ${returnedLoanDetailRecord.lineNumber}.`,
    );
    if (!addressDetailRecord) {
      processSummary.error(
        `No address detail record found for the returned loan detail record SIN at line ${returnedLoanDetailRecord.lineNumber}.`,
      );
      return false;
    }
    const validationErrors = returnedLoanDetailRecord.validate({
      validReturnReasons: validationLookups.validReturnReasons,
    });
    if (validationErrors.length) {
      processSummary.error(
        `Validation errors for returned loan detail record at line ${returnedLoanDetailRecord.lineNumber}: ${validationErrors.join(", ")}.`,
      );
    }
    const addressValidationErrors = addressDetailRecord.validate({
      genderValues: validationLookups.genderValues,
      provinceCodeValues: validationLookups.provinceCodeValues,
    });
    if (addressValidationErrors.length) {
      processSummary.error(
        `Validation errors for address detail record at line ${addressDetailRecord.lineNumber}: ${addressValidationErrors.join(", ")}.`,
      );
    }
    return !validationErrors.length && !addressValidationErrors.length;
  }

  /**
   * Gets the system lookup keys used to validate the returned loans response records.
   * @returns valid keys for customer gender, province code and return reason.
   */
  private getValidationLookups(): ReturnedLoansResponseValidationLookups {
    const getLookupKeys = (category: SystemLookupCategory): string[] =>
      this.systemLookupConfigurationService
        .getLookupByCategory(category)
        .map((lookup) => lookup.lookupKey);
    return {
      genderValues: getLookupKeys(
        SystemLookupCategory.ReturnedLoanCustomerGender,
      ),
      provinceCodeValues: getLookupKeys(SystemLookupCategory.Province),
      validReturnReasons: getLookupKeys(
        SystemLookupCategory.ReturnedLoanReasons,
      ),
    };
  }

  /**
   * Gets the existing returned loan events for the customers in the address detail records.
   * @param addressDetailRecords address detail records providing the customers SIN.
   * @returns map keyed by customer SIN where each value is the list of the customer's returned loan events.
   */
  private async getExistingCustomerReturnedLoansMap(
    addressDetailRecords: ReturnedLoansResponseFileAddressDetail[],
  ): Promise<Map<string, ReturnedLoanUniqueInfo[]>> {
    const returnedLoanEventsMap = new Map<string, ReturnedLoanUniqueInfo[]>();
    // Unique SINs, ignoring the records with an empty SIN.
    const sins = [
      ...new Set(
        addressDetailRecords
          .map((addressDetailRecord) => addressDetailRecord.sin)
          .filter((sin) => !!sin),
      ),
    ];
    if (!sins.length) {
      return returnedLoanEventsMap;
    }
    const returnedLoanEvents = await this.returnedLoanEventRepo.find({
      select: {
        id: true,
        sin: true,
        returnReason: true,
        fileCreationDate: true,
        fileSequenceNumber: true,
        loanIdentificationDivisionCode: true,
        loanIdentificationLoanNumber: true,
        contractNumber: true,
      },
      where: {
        sin: Any(sins),
      },
    });
    for (const returnedLoanEvent of returnedLoanEvents) {
      const sin = returnedLoanEvent.sin;
      this.addReturnedLoanToExistingEventsMap(
        returnedLoanEventsMap,
        sin,
        returnedLoanEvent,
      );
    }
    return returnedLoanEventsMap;
  }

  /**
   * Adds a returned loan event to the map of existing returned loan events for the provided customer SIN.
   * @param returnedLoanEventsMap Map of existing returned loan events keyed by customer SIN.
   * @param sin Customer SIN.
   * @param returnedLoanEvent Returned loan event to add to the map.
   */
  private addReturnedLoanToExistingEventsMap(
    returnedLoanEventsMap: Map<string, ReturnedLoanUniqueInfo[]>,
    sin: string,
    returnedLoanEvent: ReturnedLoanEvent,
  ): void {
    const customerReturnedLoanEvents = returnedLoanEventsMap.get(sin) ?? [];
    customerReturnedLoanEvents.push(
      this.getReturnedLoanUniqueInfo(returnedLoanEvent),
    );
    returnedLoanEventsMap.set(sin, customerReturnedLoanEvents);
  }

  /**
   * Extracts unique information from a returned loan event record for a customer SIN.
   * @param returnedLoanRecord Returned loan event record to extract unique information from.
   * @returns Unique information of the returned loan event.
   */
  private getReturnedLoanUniqueInfo(
    returnedLoanRecord: ReturnedLoanEvent,
  ): ReturnedLoanUniqueInfo {
    return {
      fileCreationDate: returnedLoanRecord.fileCreationDate,
      fileSequenceNumber: returnedLoanRecord.fileSequenceNumber,
      loanIdentificationDivisionCode:
        returnedLoanRecord.loanIdentificationDivisionCode,
      loanIdentificationLoanNumber:
        returnedLoanRecord.loanIdentificationLoanNumber,
      contractNumber: returnedLoanRecord.contractNumber,
    };
  }

  /**
   * Sets the event status of the returned loan event based on the return reason.
   * @param returnReason The return reason of the returned loan event.
   * @param returnedLoanEvent The returned loan event to set the status for.
   * @param auditUser The user who performed the audit.
   * @param auditDate The date when the audit was performed.
   */
  private setEventStatusByReturnReason(
    returnReason: string,
    returnedLoanEvent: ReturnedLoanEvent,
    auditUser: User,
    auditDate: Date,
  ): void {
    if (FINANCE_REVIEW_RETURN_REASONS.has(returnReason)) {
      returnedLoanEvent.eventStatus = ReturnedLoanEventStatus.Pending;
    } else {
      returnedLoanEvent.eventStatus = ReturnedLoanEventStatus.Completed;
      returnedLoanEvent.eventStatusUpdatedBy = auditUser;
      returnedLoanEvent.eventStatusUpdatedOn = auditDate;
    }
  }

  /**
   * Archive the processed file after successful processing.
   * @param remoteFilePath remote file path to archive.
   * @param processSummary process summary.
   */
  private async archiveFile(
    remoteFilePath: string,
    processSummary: ProcessSummary,
  ): Promise<void> {
    try {
      // Archive the processed file on successful completion.
      if (!processSummary.getLogLevelSum().error) {
        processSummary.info(`Archiving the file ${remoteFilePath}.`);
        await this.integrationService.archiveFile(remoteFilePath);
      } else {
        processSummary.info(
          `Not archiving the file ${remoteFilePath} due to errors.`,
        );
      }
    } catch (error: unknown) {
      // Log the error but do not abort the process, allowing other records to be processed.
      processSummary.error(
        `Error archiving the file ${remoteFilePath}.`,
        error,
      );
    }
  }
}

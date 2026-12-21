import {
  createFileFromStructuredRecords,
  getStructuredRecords,
  mockDownloadFiles,
} from "@sims/test-utils/mocks";
import {
  createTestingAppModule,
  describeQueueProcessorRootTest,
  mockBullMQJob,
} from "../../../../../../test/helpers";
import { INestApplication } from "@nestjs/common";
import { QueueNames } from "@sims/utilities";
import { DeepMocked } from "@golevelup/ts-jest";
import Client from "ssh2-sftp-client";
import { join } from "node:path";
import { ReturnedLoansResponseIntegrationScheduler } from "../returned-loans-response-integration.scheduler";
import { ReturnedLoansResponseRecordType } from "@sims/integrations/esdc-integration";
import { DEFAULTED_STUDENT_LOANS_FEATURE_TOGGLE } from "@sims/integrations/constants";
import {
  createE2EDataSources,
  E2EDataSources,
  saveFakeReturnedLoanEvent,
} from "@sims/test-utils";
import { Any, In } from "typeorm";
import {
  RETURNED_LOAN_COUNTRY_CANADA,
  RETURNED_LOAN_COUNTRY_OTHER,
  ReturnedLoanEvent,
  ReturnedLoanEventStatus,
} from "@sims/sims-db";
import { SystemUsersService } from "@sims/services";
import MockDate from "mockdate";
import {
  ALL_TEST_SINS,
  OTH_RETURNED_LOANS_RESPONSE_FILE,
  OTH_RECORD_1_SIN,
  OTH_RECORD_1,
  OTH_RECORD_2,
  PDD_RETURNED_LOANS_RESPONSE_FILE,
  PDD_RECORD_1_UNIQUE_INFO,
  PDD_RECORD_1_SIN,
  PDD_RECORD_1_RETURN_REASON,
} from "./returned-loans-response-files/returned-loan-file-helpers";

describe(
  describeQueueProcessorRootTest(QueueNames.ReturnedLoansResponseIntegration),
  () => {
    let app: INestApplication;
    let processor: ReturnedLoansResponseIntegrationScheduler;
    let sftpClientMock: DeepMocked<Client>;
    let db: E2EDataSources;
    let systemUsersService: SystemUsersService;

    beforeAll(async () => {
      // Set the ESDC response folder to the mock folder.
      process.env.ESDC_RESPONSE_FOLDER = join(
        __dirname,
        "returned-loans-response-files",
      );
      process.env.FEATURE_TOGGLES = DEFAULTED_STUDENT_LOANS_FEATURE_TOGGLE;
      const { nestApplication, sshClientMock, dataSource } =
        await createTestingAppModule();
      app = nestApplication;
      sftpClientMock = sshClientMock;
      db = createE2EDataSources(dataSource);
      // Processor under test.
      processor = app.get(ReturnedLoansResponseIntegrationScheduler);
      systemUsersService = app.get(SystemUsersService);
    });

    beforeEach(async () => {
      await db.returnedLoanEvent.delete({ sin: In(ALL_TEST_SINS) });
      MockDate.reset();
      jest.clearAllMocks();
    });

    it("Should log error and abort the process when the record type of header is invalid for a returned loans response file.", async () => {
      // Arrange
      const headerRecordTypeSearchSuffix = "67890222";
      const headerRecordTypeSearch = `${ReturnedLoansResponseRecordType.Header}${headerRecordTypeSearchSuffix}`;
      const headerRecordTypeReplace = `77${headerRecordTypeSearchSuffix}`;
      mockDownloadFiles(
        sftpClientMock,
        [OTH_RETURNED_LOANS_RESPONSE_FILE],
        (fileContent: string) => {
          const file = getStructuredRecords(fileContent);
          // Set the record type in header to be wrong.
          // Header record type replaced from 00 to 77.
          file.header = file.header.replace(
            headerRecordTypeSearch,
            headerRecordTypeReplace,
          );
          return createFileFromStructuredRecords(file);
        },
      );
      // Queued job.
      const mockedJob = mockBullMQJob<void>();

      // Act/Assert
      await expect(processor.process(mockedJob.job)).rejects.toThrow(
        "One or more errors were reported during the process, please see logs for details.",
      );
      const downloadedFile = join(
        process.env.ESDC_RESPONSE_FOLDER,
        OTH_RETURNED_LOANS_RESPONSE_FILE,
      );
      // Check for the log messages.
      expect(
        mockedJob.containLogMessages([
          "Received 1 returned loans response file(s) to process.",
          `Header validation failed for file ${downloadedFile}. Errors: Invalid record type 77.`,
        ]),
      ).toBe(true);
      // Assert that the file is not expected to be archived on SFTP.
      expect(sftpClientMock.rename).not.toHaveBeenCalled();
    });

    it("Should log error and abort the process when the record type of footer is invalid for a returned loans response file.", async () => {
      // Arrange
      const footerRecordTypeSearchSuffix = "000004";
      const footerRecordTypeSearch = `${ReturnedLoansResponseRecordType.Footer}${footerRecordTypeSearchSuffix}`;
      const footerRecordTypeReplace = `88${footerRecordTypeSearchSuffix}`;
      mockDownloadFiles(
        sftpClientMock,
        [OTH_RETURNED_LOANS_RESPONSE_FILE],
        (fileContent: string) => {
          const file = getStructuredRecords(fileContent);
          // Set the record type in header to be wrong.
          file.footer = file.footer.replace(
            footerRecordTypeSearch,
            footerRecordTypeReplace,
          );
          return createFileFromStructuredRecords(file);
        },
      );
      // Queued job.
      const mockedJob = mockBullMQJob<void>();

      // Act/Assert
      await expect(processor.process(mockedJob.job)).rejects.toThrow(
        "One or more errors were reported during the process, please see logs for details.",
      );
      const downloadedFile = join(
        process.env.ESDC_RESPONSE_FOLDER,
        OTH_RETURNED_LOANS_RESPONSE_FILE,
      );
      // Check for the log messages.
      expect(
        mockedJob.containLogMessages([
          "Received 1 returned loans response file(s) to process.",
          `Footer validation failed for file ${downloadedFile}. Errors: Invalid record type 88.`,
        ]),
      ).toBe(true);
      // Assert that the file is not expected to be archived on SFTP.
      expect(sftpClientMock.rename).not.toHaveBeenCalled();
    });

    it(
      "Should log error and abort the process when the total record count in footer does not match" +
        " the total detail record count of the file for a returned loans response file.",
      async () => {
        // Arrange
        mockDownloadFiles(
          sftpClientMock,
          [OTH_RETURNED_LOANS_RESPONSE_FILE],
          (fileContent: string) => {
            const file = getStructuredRecords(fileContent);
            // Set the total record count in the footer to be incorrect.
            // Value set to 5 instead of the correct 4.
            file.footer = file.footer.replace("000004", "000005");
            return createFileFromStructuredRecords(file);
          },
        );
        // Queued job.
        const mockedJob = mockBullMQJob<void>();

        // Act/Assert
        await expect(processor.process(mockedJob.job)).rejects.toThrow(
          "One or more errors were reported during the process, please see logs for details.",
        );
        const downloadedFile = join(
          process.env.ESDC_RESPONSE_FOLDER,
          OTH_RETURNED_LOANS_RESPONSE_FILE,
        );
        // Check for the log messages.
        expect(
          mockedJob.containLogMessages([
            "Received 1 returned loans response file(s) to process.",
            `Footer validation failed for file ${downloadedFile}. Errors: Total details records provided 5 do not match the actual total 4.`,
          ]),
        ).toBe(true);
        // Assert that the file is not expected to be archived on SFTP.
        expect(sftpClientMock.rename).not.toHaveBeenCalled();
      },
    );

    it(
      "Should log warning for the unknown detail record and continue to process other detail record(s) when the returned loans response file" +
        " has unknown detail record at line 3.",
      async () => {
        // Arrange
        const loanRecordTypeSearch = `${ReturnedLoansResponseRecordType.ReturnedLoanDetail}${OTH_RECORD_1_SIN}`;
        const loanRecordTypeReplace = `20${OTH_RECORD_1_SIN}`;
        mockDownloadFiles(
          sftpClientMock,
          [OTH_RETURNED_LOANS_RESPONSE_FILE],
          (fileContent: string) => {
            const file = getStructuredRecords(fileContent);
            // Replacing the record type 200 to 400 to simulate a wrong record type.
            file.records[1] = file.records[1].replace(
              loanRecordTypeSearch,
              loanRecordTypeReplace,
            );
            return createFileFromStructuredRecords(file);
          },
        );
        // Queued job.
        const mockedJob = mockBullMQJob<void>();

        // Act
        const result = await processor.process(mockedJob.job);

        // Assert
        expect(result).toStrictEqual([
          "Process finalized with success.",
          "Received files: 1.",
          "Attention, process finalized with success but some errors and/or warnings messages may require some attention.",
          "Error(s): 0, Warning(s): 1, Info: 18",
        ]);
        const downloadedFile = join(
          process.env.ESDC_RESPONSE_FOLDER,
          OTH_RETURNED_LOANS_RESPONSE_FILE,
        );
        // Check for the log messages.
        expect(
          mockedJob.containLogMessages([
            "Received 1 returned loans response file(s) to process.",
            `The downloaded file ${downloadedFile} contains 2 address detail records, 1 returned loan detail records, and 1 unknown records.`,
            `The downloaded file ${downloadedFile} contains records with unknown record types: 20.`,
            "Validating returned loan detail record at line 5.",
            "Processing returned loan detail record at line 5.",
            "Returned loan detail record at line 5 for loan number 1327 was successfully inserted.",
            `Finished processing records for the returned loans response file ${downloadedFile}.`,
            `Begin defaulted student loans file generation for returned loans response file ${downloadedFile}`,
            "Processing 1 returned loan(s) for defaulted student loans file generation.",
            "Defaulted student loans file generation completed.",
          ]),
        ).toBe(true);
        // Assert that the file is not expected to be archived on SFTP.
        expect(sftpClientMock.rename).toHaveBeenCalled();
      },
    );

    it(
      "Should log error and continue to process other detail record(s) when the returned loans response file" +
        " has a detail record at line 3 without a matching address record for the customer.",
      async () => {
        // Arrange
        const loanRecordTypeSearch = `${ReturnedLoansResponseRecordType.AddressDetail}${OTH_RECORD_1_SIN}`;
        // Change the SIN in the address detail record to simulate a missing matching address for the customer.
        const loanRecordTypeReplace = `${ReturnedLoansResponseRecordType.AddressDetail}621604939`;
        mockDownloadFiles(
          sftpClientMock,
          [OTH_RETURNED_LOANS_RESPONSE_FILE],
          (fileContent: string) => {
            const file = getStructuredRecords(fileContent);
            file.records[0] = file.records[0].replace(
              loanRecordTypeSearch,
              loanRecordTypeReplace,
            );
            return createFileFromStructuredRecords(file);
          },
        );
        // Queued job.
        const mockedJob = mockBullMQJob<void>();

        // Act/Assert
        await expect(processor.process(mockedJob.job)).rejects.toThrow(
          "One or more errors were reported during the process, please see logs for details.",
        );

        const downloadedFile = join(
          process.env.ESDC_RESPONSE_FOLDER,
          OTH_RETURNED_LOANS_RESPONSE_FILE,
        );
        // Check for the log messages.
        expect(
          mockedJob.containLogMessages([
            "Received 1 returned loans response file(s) to process.",
            `The downloaded file ${downloadedFile} contains 2 address detail records, 2 returned loan detail records, and 0 unknown records.`,
            "Validating returned loan detail record at line 3.",
            "No address detail record found for the returned loan detail record SIN at line 3.",
            "Validating returned loan detail record at line 5.",
            "Processing returned loan detail record at line 5.",
            "Returned loan detail record at line 5 for loan number 1327 was successfully inserted.",
            `Finished processing records for the returned loans response file ${downloadedFile}.`,
            `Begin defaulted student loans file generation for returned loans response file ${downloadedFile}`,
            "Processing 1 returned loan(s) for defaulted student loans file generation.",
            "Defaulted student loans file generation completed.",
            "No address detail record found for the returned loan detail record SIN at line 3.",
          ]),
        ).toBe(true);
        // Assert that the file is not expected to be archived on SFTP.
        expect(sftpClientMock.rename).not.toHaveBeenCalled();
      },
    );

    it("Should process all the detail record(s) and log the return reason for each returned loan detail record when the OTH returned loans response file is valid.", async () => {
      // Arrange
      mockDownloadFiles(sftpClientMock, [OTH_RETURNED_LOANS_RESPONSE_FILE]);
      // Queued job.
      const mockedJob = mockBullMQJob<void>();

      const auditUserId = systemUsersService.systemUser.id;
      // Set the audit date for the test.
      const auditDate = new Date();
      MockDate.set(auditDate);

      // Act
      const result = await processor.process(mockedJob.job);

      // Assert
      expect(result).toStrictEqual([
        "Process finalized with success.",
        "Received files: 1.",
      ]);
      const downloadedFile = join(
        process.env.ESDC_RESPONSE_FOLDER,
        OTH_RETURNED_LOANS_RESPONSE_FILE,
      );
      // Check for the log messages.
      expect(
        mockedJob.containLogMessages([
          "Received 1 returned loans response file(s) to process.",
          `The downloaded file ${downloadedFile} contains 2 address detail records, 2 returned loan detail records, and 0 unknown records.`,
          "Validating returned loan detail record at line 3.",
          "Processing returned loan detail record at line 3.",
          "Returned loan detail record at line 3 for loan number 917480 was successfully inserted.",
          "Validating returned loan detail record at line 5.",
          "Processing returned loan detail record at line 5.",
          "Returned loan detail record at line 5 for loan number 1327 was successfully inserted.",
          `Finished processing records for the returned loans response file ${downloadedFile}.`,
          `Begin defaulted student loans file generation for returned loans response file ${downloadedFile}.`,
          "Processing 2 returned loan(s) for defaulted student loans file generation.",
          "Defaulted student loans file generation completed.",
        ]),
      ).toBe(true);
      // Assert that the returned loan events are created in the database.
      await assertCreatedReturnedLoanEvent(
        db,
        ReturnedLoanEventStatus.Pending,
        [OTH_RECORD_1, OTH_RECORD_2],
        auditUserId,
        auditDate,
      );
      // Assert that the file is archived on SFTP.
      expect(sftpClientMock.rename).toHaveBeenCalled();
    });

    it("Should process all the detail record(s) and log the return reason for each returned loan detail record when the PDD returned loans response file is valid.", async () => {
      // Arrange
      mockDownloadFiles(sftpClientMock, [PDD_RETURNED_LOANS_RESPONSE_FILE]);
      // Queued job.
      const mockedJob = mockBullMQJob<void>();

      const auditUserId = systemUsersService.systemUser.id;
      // Set the audit date for the test.
      const auditDate = new Date();
      MockDate.set(auditDate);

      // Act
      const result = await processor.process(mockedJob.job);

      // Assert
      expect(result).toStrictEqual([
        "Process finalized with success.",
        "Received files: 1.",
      ]);
      const downloadedFile = join(
        process.env.ESDC_RESPONSE_FOLDER,
        PDD_RETURNED_LOANS_RESPONSE_FILE,
      );
      // Check for the log messages.
      expect(
        mockedJob.containLogMessages([
          "Received 1 returned loans response file(s) to process.",
          `The downloaded file ${downloadedFile} contains 1 address detail records, 1 returned loan detail records, and 0 unknown records.`,
          "Validating returned loan detail record at line 3.",
          "Processing returned loan detail record at line 3.",
          "Returned loan detail record at line 3 for loan number 917480 was successfully inserted.",
          `Finished processing records for the returned loans response file ${downloadedFile}.`,
          `Begin defaulted student loans file generation for returned loans response file ${downloadedFile}.`,
          "No eligible returned loans to process for defaulted student loans file generation.",
        ]),
      ).toBe(true);
      // Assert that the returned loan event was created in expected status.
      const createdEvent = await db.returnedLoanEvent.findOneOrFail({
        select: {
          id: true,
          returnReason: true,
          eventStatus: true,
          eventStatusUpdatedBy: { id: true },
          eventStatusUpdatedOn: true,
        },
        relations: {
          eventStatusUpdatedBy: true,
        },
        where: {
          sin: PDD_RECORD_1_SIN,
        },
      });
      expect(createdEvent).toEqual({
        id: expect.any(Number),
        returnReason: PDD_RECORD_1_RETURN_REASON,
        // When the return reason is not A270 or S90, the event should be imported as Completed.
        eventStatus: ReturnedLoanEventStatus.Completed,
        eventStatusUpdatedBy: { id: auditUserId },
        eventStatusUpdatedOn: auditDate,
      });
      // Assert that the file is archived on SFTP.
      expect(sftpClientMock.rename).toHaveBeenCalled();
    });

    it("Should ignore the returned loan record(s) and log the message when the returned loan record for the same customer and loan in the same file already exists.", async () => {
      // Arrange
      // Create a fake returned loan event to simulate the existing record scenario.
      await saveFakeReturnedLoanEvent(db, undefined, {
        initialValues: PDD_RECORD_1_UNIQUE_INFO,
      });
      mockDownloadFiles(sftpClientMock, [PDD_RETURNED_LOANS_RESPONSE_FILE]);
      // Queued job.
      const mockedJob = mockBullMQJob<void>();

      // Act
      const result = await processor.process(mockedJob.job);

      // Assert
      expect(result).toStrictEqual([
        "Process finalized with success.",
        "Received files: 1.",
      ]);
      const downloadedFile = join(
        process.env.ESDC_RESPONSE_FOLDER,
        PDD_RETURNED_LOANS_RESPONSE_FILE,
      );
      // Check for the log messages.
      expect(
        mockedJob.containLogMessages([
          "Received 1 returned loans response file(s) to process.",
          `The downloaded file ${downloadedFile} contains 1 address detail records, 1 returned loan detail records, and 0 unknown records.`,
          "Validating returned loan detail record at line 3.",
          "Processing returned loan detail record at line 3.",
          "Returned loan detail record at line 3 for loan number 917480 already exists for the same customer and loan in the same file.",
          `Finished processing records for the returned loans response file ${downloadedFile}.`,
          `Begin defaulted student loans file generation for returned loans response file ${downloadedFile}.`,
          "No eligible returned loans to process for defaulted student loans file generation.",
        ]),
      ).toBe(true);
      // Assert that the file is archived on SFTP.
      expect(sftpClientMock.rename).toHaveBeenCalled();
    });

    afterAll(async () => {
      await app?.close();
    });
  },
);

/**
 * Asserts that the returned loan event(s) have been created in the database with the expected status and data.
 * @param db The database connection to use for querying the returned loan event.
 * @param expectedEventStatus The expected status of the returned loan event.
 * @param expectedEventData The expected data of the returned loan event.
 * @param auditUser The user who performed the audit.
 * @param auditDate The date when the audit was performed.
 */
async function assertCreatedReturnedLoanEvent(
  db: E2EDataSources,
  expectedEventStatus: ReturnedLoanEventStatus,
  expectedCreatedEvents: Partial<ReturnedLoanEvent>[],
  auditUserId: number,
  auditDate: Date,
): Promise<void> {
  const createdEvents = await db.returnedLoanEvent.find({
    select: {
      id: true,
      lastName: true,
      firstName: true,
      dateOfBirth: true,
      gender: true,
      country: true,
      otherCountry: true,
      provinceCode: true,
      addressLine1: true,
      addressLine2: true,
      city: true,
      postalZipCode: true,
      homePhone: true,
      otherPhone: true,
      addressEffectiveDate: true,
      loanType: true,
      loanAgreementType: true,
      issuingProvince: true,
      educationInstitutionCode: true,
      studyEndMonth: true,
      loanClass: true,
      consolidationDate: true,
      interestRateType: true,
      fixedInterestRate: true,
      variableInterestSpread: true,
      totalPrincipalOutstanding: true,
      interestOwingFromDate: true,
      accruedInterest: true,
      interestOwingToDate: true,
      returnReason: true,
      eventDate: true,
      acknowledgmentDate: true,
      eventStatus: true,
      eventStatusUpdatedBy: true,
      eventStatusUpdatedOn: true,
      creator: { id: true },
      createdAt: true,
    },
    relations: {
      eventStatusUpdatedBy: true,
      creator: true,
    },
    where: {
      sin: Any(expectedCreatedEvents.map((event) => event.sin)),
    },
    order: { id: "ASC" },
    loadEagerRelations: false,
  });
  const auditUser = { id: auditUserId };
  expect(createdEvents).toEqual(
    expectedCreatedEvents.map((expectedEventData) => ({
      id: expect.any(Number),
      lastName: expectedEventData.lastName,
      firstName: expectedEventData.firstName || null,
      dateOfBirth: expectedEventData.dateOfBirth,
      gender: expectedEventData.gender,
      country:
        expectedEventData.country === RETURNED_LOAN_COUNTRY_CANADA
          ? RETURNED_LOAN_COUNTRY_CANADA
          : RETURNED_LOAN_COUNTRY_OTHER,
      otherCountry:
        expectedEventData.country !== RETURNED_LOAN_COUNTRY_CANADA
          ? expectedEventData.otherCountry
          : null,
      provinceCode: expectedEventData.provinceCode || null,
      addressLine1: expectedEventData.addressLine1 || null,
      addressLine2: expectedEventData.addressLine2 || null,
      city: expectedEventData.city || null,
      postalZipCode: expectedEventData.postalZipCode || null,
      homePhone: expectedEventData.homePhone || null,
      otherPhone: expectedEventData.otherPhone || null,
      addressEffectiveDate: expectedEventData.addressEffectiveDate || null,
      loanType: expectedEventData.loanType || null,
      loanAgreementType: expectedEventData.loanAgreementType || null,
      issuingProvince: expectedEventData.issuingProvince || null,
      educationInstitutionCode:
        expectedEventData.educationInstitutionCode || null,
      studyEndMonth: expectedEventData.studyEndMonth || null,
      loanClass: expectedEventData.loanClass || null,
      consolidationDate: expectedEventData.consolidationDate || null,
      interestRateType: expectedEventData.interestRateType || null,
      fixedInterestRate: expectedEventData.fixedInterestRate ?? null,
      variableInterestSpread: expectedEventData.variableInterestSpread ?? null,
      totalPrincipalOutstanding: expectedEventData.totalPrincipalOutstanding,
      interestOwingFromDate: expectedEventData.interestOwingFromDate || null,
      accruedInterest: expectedEventData.accruedInterest,
      interestOwingToDate: expectedEventData.interestOwingToDate || null,
      returnReason: expectedEventData.returnReason,
      eventDate: expectedEventData.eventDate,
      acknowledgmentDate: expectedEventData.acknowledgmentDate || null,
      eventStatus: expectedEventStatus,
      eventStatusUpdatedBy:
        expectedEventStatus === ReturnedLoanEventStatus.Completed
          ? auditUser
          : null,
      eventStatusUpdatedOn:
        expectedEventStatus === ReturnedLoanEventStatus.Completed
          ? auditDate
          : null,
      creator: auditUser,
      createdAt: auditDate,
    })),
  );
}

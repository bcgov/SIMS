import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import { DataSource } from "typeorm";
import {
  authorizeUserTokenForLocation,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAuthRelatedEntities,
  getInstitutionToken,
  InstitutionTokenTypes,
} from "../../../../testHelpers";
import {
  createE2EDataSources,
  createFakeDisbursementOveraward,
  createFakeDisbursementValue,
  createFakeInstitutionLocation,
  E2EDataSources,
  RestrictionCode,
  saveFakeApplicationDisbursements,
  saveFakeInstitutionRestriction,
  YesNoOptions,
} from "@sims/test-utils";
import { getDateOnlyFormat } from "@sims/utilities";
import { deliveryMethod, getUserFullName } from "../../../../utilities";
import { COEApprovalPeriodStatus } from "../../../../services";
import {
  ApplicationStatus,
  COEStatus,
  DisabilityStatus,
  DisbursementValueType,
  Institution,
  InstitutionLocation,
  Restriction,
} from "@sims/sims-db";

describe("ConfirmationOfEnrollmentInstitutionsController(e2e)-getApplicationForCOE", () => {
  let app: INestApplication;
  let appDataSource: DataSource;
  let collegeC: Institution;
  let collegeCLocation: InstitutionLocation;
  let db: E2EDataSources;
  let remitRestriction: Restriction;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    appDataSource = dataSource;
    db = createE2EDataSources(dataSource);

    const { institution } = await getAuthRelatedEntities(
      appDataSource,
      InstitutionTokenTypes.CollegeCUser,
    );
    collegeC = institution;
    collegeCLocation = createFakeInstitutionLocation({ institution: collegeC });
    await authorizeUserTokenForLocation(
      appDataSource,
      InstitutionTokenTypes.CollegeCUser,
      collegeCLocation,
    );
    remitRestriction = await db.restriction.findOne({
      select: { id: true },
      where: { restrictionCode: RestrictionCode.REMIT },
    });
  });

  it("Should throw NotFoundException when COE was not found under the location", async () => {
    // Arrange
    const disbursementScheduleId = 9999;
    const endpoint = `/institutions/location/${collegeCLocation.id}/confirmation-of-enrollment/disbursement-schedule/${disbursementScheduleId}`;
    // Act/Assert
    return request(app.getHttpServer())
      .get(endpoint)
      .auth(
        await getInstitutionToken(InstitutionTokenTypes.CollegeCUser),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        statusCode: 404,
        message:
          "Confirmation of enrollment not found or application status not valid.",
        error: "Not Found",
      });
  });

  it.each([COEStatus.completed, COEStatus.declined])(
    "Should allow viewing a %s COE after the application is cancelled.",
    async (coeStatus) => {
      // Arrange
      const application = await saveFakeApplicationDisbursements(
        appDataSource,
        { institution: collegeC, institutionLocation: collegeCLocation },
        {
          applicationStatus: ApplicationStatus.Completed,
          createSecondDisbursement: true,
          firstDisbursementInitialValues: { coeStatus },
          secondDisbursementInitialValues: { coeStatus: COEStatus.required },
        },
      );
      const [actionedSchedule] =
        application.currentAssessment.disbursementSchedules;
      await db.application.update(application.id, {
        applicationStatus: ApplicationStatus.Cancelled,
      });
      const endpoint = `/institutions/location/${collegeCLocation.id}/confirmation-of-enrollment/disbursement-schedule/${actionedSchedule.id}`;

      // Act/Assert
      const response = await request(app.getHttpServer())
        .get(endpoint)
        .auth(
          await getInstitutionToken(InstitutionTokenTypes.CollegeCUser),
          BEARER_AUTH_TYPE,
        )
        .expect(HttpStatus.OK);
      expect(response.body).toMatchObject({
        applicationId: application.id,
        applicationStatus: ApplicationStatus.Cancelled,
        applicationCOEStatus: coeStatus,
      });
    },
  );

  it("Should not allow viewing a required COE after the application is cancelled.", async () => {
    // Arrange
    const application = await saveFakeApplicationDisbursements(
      appDataSource,
      { institution: collegeC, institutionLocation: collegeCLocation },
      {
        applicationStatus: ApplicationStatus.Completed,
        createSecondDisbursement: true,
        firstDisbursementInitialValues: { coeStatus: COEStatus.completed },
        secondDisbursementInitialValues: { coeStatus: COEStatus.required },
      },
    );
    const [, requiredSchedule] =
      application.currentAssessment.disbursementSchedules;
    await db.application.update(application.id, {
      applicationStatus: ApplicationStatus.Cancelled,
    });
    const endpoint = `/institutions/location/${collegeCLocation.id}/confirmation-of-enrollment/disbursement-schedule/${requiredSchedule.id}`;

    // Act/Assert
    await request(app.getHttpServer())
      .get(endpoint)
      .auth(
        await getInstitutionToken(InstitutionTokenTypes.CollegeCUser),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.NOT_FOUND);
  });

  it("Should get the COE with calculated maxTuitionRemittanceAllowed when the COE exists under the location", async () => {
    // Arrange
    const application = await saveFakeApplicationDisbursements(
      appDataSource,
      {
        institution: collegeC,
        institutionLocation: collegeCLocation,
        disbursementValues: [
          createFakeDisbursementValue(
            DisbursementValueType.CanadaLoan,
            "CSLF",
            1000,
            { disbursedAmountSubtracted: 100 },
          ),
        ],
      },
      { applicationStatus: ApplicationStatus.Enrolment },
    );
    application.data = {
      workflowName: "test",
      applicationPDPPDStatus: YesNoOptions.No,
    };
    await db.application.save(application);
    // Adjust offering values for maxTuitionRemittanceAllowed.
    application.currentAssessment.offering.actualTuitionCosts = 500;
    application.currentAssessment.offering.programRelatedCosts = 500;
    await db.educationProgramOffering.save(
      application.currentAssessment.offering,
    );
    const [firstDisbursementSchedule] =
      application.currentAssessment.disbursementSchedules;
    const offering = application.currentAssessment.offering;
    const program = offering.educationProgram;
    const user = application.currentAssessment.application.student.user;
    const endpoint = `/institutions/location/${collegeCLocation.id}/confirmation-of-enrollment/disbursement-schedule/${firstDisbursementSchedule.id}`;
    // Act/Assert
    return request(app.getHttpServer())
      .get(endpoint)
      .auth(
        await getInstitutionToken(InstitutionTokenTypes.CollegeCUser),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.OK)
      .expect({
        applicationProgramName: program.name,
        applicationProgramDescription: program.description,
        applicationOfferingName: offering.name,
        applicationOfferingIntensity: offering.offeringIntensity,
        applicationOfferingStartDate: getDateOnlyFormat(
          offering.studyStartDate,
        ),
        applicationOfferingEndDate: getDateOnlyFormat(offering.studyEndDate),
        applicationOfferingHasStudyBreak: offering.lacksStudyBreaks,
        applicationOfferingActualTuition: offering.actualTuitionCosts,
        applicationOfferingProgramRelatedCost: offering.programRelatedCosts,
        applicationOfferingMandatoryCost: offering.mandatoryFees,
        applicationOfferingExceptionalExpenses: offering.exceptionalExpenses,
        applicationOfferingStudyDelivered: offering.offeringDelivered,
        applicationStudentName: getUserFullName(user),
        applicationNumber: application.applicationNumber,
        applicationLocationName: collegeCLocation.name,
        applicationStatus: application.applicationStatus,
        applicationCOEStatus: COEStatus.required,
        applicationId: application.id,
        coeApprovalPeriodStatus: COEApprovalPeriodStatus.WithinApprovalPeriod,
        applicationLocationId: collegeCLocation.id,
        applicationPIRStatus: null,
        disbursementDate: firstDisbursementSchedule.disbursementDate,
        applicationProgramCredential: program.credentialType,
        applicationProgramDelivery: deliveryMethod(
          program.deliveredOnline,
          program.deliveredOnSite,
        ),
        maxTuitionRemittanceAllowed: 900,
        hasOverawardBalance: false,
        disabilityProfileStatus: DisabilityStatus.NotRequested,
        disabilityApplicationStatus: YesNoOptions.No,
        canRequestTuitionRemittance: true,
      });
  });

  it("Should return hasOverawardBalance as true when there is an overaward balance on the student account", async () => {
    // Arrange
    const application = await saveFakeApplicationDisbursements(
      appDataSource,
      {
        institution: collegeC,
        institutionLocation: collegeCLocation,
      },
      { applicationStatus: ApplicationStatus.Enrolment },
    );
    const [firstDisbursementSchedule] =
      application.currentAssessment.disbursementSchedules;
    // Add a student overaward.
    const overaward = createFakeDisbursementOveraward({
      student: application.student,
      disbursementSchedule: firstDisbursementSchedule,
      studentAssessment: application.currentAssessment,
    });
    await db.disbursementOveraward.save(overaward);
    const endpoint = `/institutions/location/${collegeCLocation.id}/confirmation-of-enrollment/disbursement-schedule/${firstDisbursementSchedule.id}`;
    // Act/Assert
    return request(app.getHttpServer())
      .get(endpoint)
      .auth(
        await getInstitutionToken(InstitutionTokenTypes.CollegeCUser),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.OK)
      .expect((response) => {
        expect(response.body.hasOverawardBalance).toBe(true);
      });
  });

  it("Should discount previous tuition remittance amount when there is a previous tuition remittance requested amount.", async () => {
    // Arrange
    const application = await saveFakeApplicationDisbursements(
      appDataSource,
      {
        institution: collegeC,
        institutionLocation: collegeCLocation,
        disbursementValues: [
          createFakeDisbursementValue(
            DisbursementValueType.CanadaLoan,
            "CSLF",
            1000,
          ),
        ],
        secondDisbursementValues: [
          createFakeDisbursementValue(
            DisbursementValueType.CanadaLoan,
            "CSLF",
            1000,
          ),
        ],
      },
      {
        applicationStatus: ApplicationStatus.Enrolment,
        createSecondDisbursement: true,
        firstDisbursementInitialValues: {
          tuitionRemittanceRequestedAmount: 300,
        },
      },
    );
    const [, secondDisbursementSchedule] =
      application.currentAssessment.disbursementSchedules;
    // Adjust offering values for maxTuitionRemittanceAllowed.
    application.currentAssessment.offering.actualTuitionCosts = 500;
    application.currentAssessment.offering.programRelatedCosts = 500;
    application.currentAssessment.offering.mandatoryFees = 100;
    await db.educationProgramOffering.save(
      application.currentAssessment.offering,
    );
    const endpoint = `/institutions/location/${collegeCLocation.id}/confirmation-of-enrollment/disbursement-schedule/${secondDisbursementSchedule.id}`;
    // Act/Assert
    return request(app.getHttpServer())
      .get(endpoint)
      .auth(
        await getInstitutionToken(InstitutionTokenTypes.CollegeCUser),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.OK)
      .expect((response) => {
        expect(response.body.maxTuitionRemittanceAllowed).toBe(800);
      });
  });

  it("Should discount previous tuition remittance amount when there is a previous tuition remittance effective amount.", async () => {
    // Arrange
    const application = await saveFakeApplicationDisbursements(
      appDataSource,
      {
        institution: collegeC,
        institutionLocation: collegeCLocation,
        disbursementValues: [
          createFakeDisbursementValue(
            DisbursementValueType.CanadaLoan,
            "CSLF",
            1000,
          ),
        ],
        secondDisbursementValues: [
          createFakeDisbursementValue(
            DisbursementValueType.CanadaLoan,
            "CSLF",
            1000,
          ),
        ],
      },
      {
        applicationStatus: ApplicationStatus.Enrolment,
        createSecondDisbursement: true,
        firstDisbursementInitialValues: {
          tuitionRemittanceRequestedAmount: 300,
          tuitionRemittanceEffectiveAmount: 200,
        },
      },
    );
    const [, secondDisbursementSchedule] =
      application.currentAssessment.disbursementSchedules;
    // Adjust offering values for maxTuitionRemittanceAllowed.
    application.currentAssessment.offering.actualTuitionCosts = 500;
    application.currentAssessment.offering.programRelatedCosts = 500;
    application.currentAssessment.offering.mandatoryFees = 100;
    await db.educationProgramOffering.save(
      application.currentAssessment.offering,
    );
    const endpoint = `/institutions/location/${collegeCLocation.id}/confirmation-of-enrollment/disbursement-schedule/${secondDisbursementSchedule.id}`;
    // Act/Assert
    return request(app.getHttpServer())
      .get(endpoint)
      .auth(
        await getInstitutionToken(InstitutionTokenTypes.CollegeCUser),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.OK)
      .expect((response) => {
        expect(response.body.maxTuitionRemittanceAllowed).toBe(900);
      });
  });

  it("Should get the COE details with canRequestTuitionRemittance as false and calculated maxTuitionRemittanceAllowed as 0 when the application has an effective REMIT restriction.", async () => {
    // Arrange
    // Create a new institution location to add REMIT restriction.
    const institutionLocation = await db.institutionLocation.save(
      createFakeInstitutionLocation({ institution: collegeC }),
    );
    // Authorize the new institution location.
    await authorizeUserTokenForLocation(
      appDataSource,
      InstitutionTokenTypes.CollegeCUser,
      institutionLocation,
    );
    const application = await saveFakeApplicationDisbursements(
      appDataSource,
      {
        institution: collegeC,
        institutionLocation,
        disbursementValues: [
          createFakeDisbursementValue(
            DisbursementValueType.CanadaLoan,
            "CSLF",
            1000,
            { disbursedAmountSubtracted: 100 },
          ),
        ],
      },
      { applicationStatus: ApplicationStatus.Enrolment },
    );
    application.data = {
      workflowName: "test",
      applicationPDPPDStatus: YesNoOptions.No,
    };
    await db.application.save(application);
    // Adjust offering values for actual calculated maxTuitionRemittanceAllowed to be more than 0.
    application.currentAssessment.offering.actualTuitionCosts = 500;
    application.currentAssessment.offering.programRelatedCosts = 500;
    await db.educationProgramOffering.save(
      application.currentAssessment.offering,
    );
    // Add REMIT restriction to the application institution location.
    await saveFakeInstitutionRestriction(db, {
      restriction: remitRestriction,
      institution: collegeC,
      location: institutionLocation,
    });
    const [firstDisbursementSchedule] =
      application.currentAssessment.disbursementSchedules;
    const endpoint = `/institutions/location/${institutionLocation.id}/confirmation-of-enrollment/disbursement-schedule/${firstDisbursementSchedule.id}`;
    // Act/Assert
    return request(app.getHttpServer())
      .get(endpoint)
      .auth(
        await getInstitutionToken(InstitutionTokenTypes.CollegeCUser),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.OK)
      .expect((response) => {
        // With effective REMIT restriction, maxTuitionRemittanceAllowed should be 0.
        expect(response.body.maxTuitionRemittanceAllowed).toBe(0);
        expect(response.body.canRequestTuitionRemittance).toBe(false);
      });
  });

  it("Should get the COE details with canRequestTuitionRemittance as true when the application has an effective REMIT restriction but inactive.", async () => {
    // Arrange
    // Create a new institution location to add REMIT restriction.
    const institutionLocation = await db.institutionLocation.save(
      createFakeInstitutionLocation({ institution: collegeC }),
    );
    // Authorize the new institution location.
    await authorizeUserTokenForLocation(
      appDataSource,
      InstitutionTokenTypes.CollegeCUser,
      institutionLocation,
    );
    const application = await saveFakeApplicationDisbursements(
      appDataSource,
      {
        institution: collegeC,
        institutionLocation: institutionLocation,
        disbursementValues: [
          createFakeDisbursementValue(
            DisbursementValueType.CanadaLoan,
            "CSLF",
            1000,
            { disbursedAmountSubtracted: 100 },
          ),
        ],
      },
      { applicationStatus: ApplicationStatus.Enrolment },
    );
    application.data = {
      workflowName: "test",
      applicationPDPPDStatus: YesNoOptions.No,
    };
    await db.application.save(application);
    // Add REMIT restriction to the application institution location.
    await saveFakeInstitutionRestriction(
      db,
      {
        restriction: remitRestriction,
        institution: collegeC,
        location: institutionLocation,
      },
      { initialValues: { isActive: false } },
    );
    const [firstDisbursementSchedule] =
      application.currentAssessment.disbursementSchedules;
    const endpoint = `/institutions/location/${institutionLocation.id}/confirmation-of-enrollment/disbursement-schedule/${firstDisbursementSchedule.id}`;
    // Act/Assert
    return request(app.getHttpServer())
      .get(endpoint)
      .auth(
        await getInstitutionToken(InstitutionTokenTypes.CollegeCUser),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.OK)
      .expect((response) => {
        expect(response.body.canRequestTuitionRemittance).toBe(true);
      });
  });

  it("Should get the COE details with canRequestTuitionRemittance as true when the application institution has REMIT restriction but for a different location.", async () => {
    // Arrange
    // Create a new institution location to add REMIT restriction.
    const institutionLocation = await db.institutionLocation.save(
      createFakeInstitutionLocation({ institution: collegeC }),
    );
    const application = await saveFakeApplicationDisbursements(
      appDataSource,
      {
        institution: collegeC,
        institutionLocation: collegeCLocation,
        disbursementValues: [
          createFakeDisbursementValue(
            DisbursementValueType.CanadaLoan,
            "CSLF",
            1000,
            { disbursedAmountSubtracted: 100 },
          ),
        ],
      },
      { applicationStatus: ApplicationStatus.Enrolment },
    );
    application.data = {
      workflowName: "test",
      applicationPDPPDStatus: YesNoOptions.No,
    };
    await db.application.save(application);
    // Add REMIT restriction to the application institution location.
    await saveFakeInstitutionRestriction(db, {
      restriction: remitRestriction,
      institution: collegeC,
      location: institutionLocation,
    });
    const [firstDisbursementSchedule] =
      application.currentAssessment.disbursementSchedules;
    const endpoint = `/institutions/location/${collegeCLocation.id}/confirmation-of-enrollment/disbursement-schedule/${firstDisbursementSchedule.id}`;
    // Act/Assert
    return request(app.getHttpServer())
      .get(endpoint)
      .auth(
        await getInstitutionToken(InstitutionTokenTypes.CollegeCUser),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.OK)
      .expect((response) => {
        expect(response.body.canRequestTuitionRemittance).toBe(true);
      });
  });

  it("Should throw NotFoundException when COE doesn't have estimated awards.", async () => {
    // Arrange
    const application = await saveFakeApplicationDisbursements(
      appDataSource,
      {
        institution: collegeC,
        institutionLocation: collegeCLocation,
      },
      {
        applicationStatus: ApplicationStatus.Enrolment,
        firstDisbursementInitialValues: { hasEstimatedAwards: false },
      },
    );
    const [firstDisbursementSchedule] =
      application.currentAssessment.disbursementSchedules;
    const endpoint = `/institutions/location/${collegeCLocation.id}/confirmation-of-enrollment/disbursement-schedule/${firstDisbursementSchedule.id}`;

    // Act/Assert
    return request(app.getHttpServer())
      .get(endpoint)
      .auth(
        await getInstitutionToken(InstitutionTokenTypes.CollegeCUser),
        BEARER_AUTH_TYPE,
      )
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        statusCode: 404,
        message:
          "Confirmation of enrollment not found or application status not valid.",
        error: "Not Found",
      });
  });

  afterAll(async () => {
    await app?.close();
  });
});

import { HttpStatus, INestApplication } from "@nestjs/common";
import {
  E2EDataSources,
  RestrictionCode,
  createE2EDataSources,
  createFakeRestriction,
  createFakeUser,
  saveFakeApplication,
  saveFakeApplicationRestrictionBypass,
  saveFakeInstitutionRestriction,
  saveFakeStudentRestriction,
} from "@sims/test-utils";
import {
  AESTGroups,
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  getAESTToken,
  getAESTUser,
} from "../../../../testHelpers";
import request from "supertest";
import {
  ApplicationStatus,
  NoteType,
  OfferingIntensity,
  Restriction,
  RestrictionActionType,
  RestrictionBypassBehaviors,
  RestrictionType,
  User,
} from "@sims/sims-db";
import {
  ACTIVE_BYPASS_FOR_RESTRICTED_PARTY_ALREADY_EXISTS,
  APPLICATION_IN_INVALID_STATE_FOR_APPLICATION_RESTRICTION_BYPASS_CREATION,
  RESTRICTION_IS_NOT_ACTIVE,
} from "../../../../constants";
import { RestrictedParty } from "@sims/services";

describe("ApplicationRestrictionBypassAESTController(e2e)-bypassRestriction", () => {
  let app: INestApplication;
  let db: E2EDataSources;
  let sharedMinistryUser: User;
  let ptssrRestriction: Restriction;
  let endpoint: string;
  let susRestriction: Restriction,
    stopPartTimeInstitutionRestriction: Restriction;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    db = createE2EDataSources(dataSource);
    sharedMinistryUser = await db.user.save(createFakeUser());
    ptssrRestriction = await db.restriction.findOneBy({
      restrictionCode: RestrictionCode.PTSSR,
    });
    endpoint = "/aest/application-restriction-bypass";
    susRestriction = await db.restriction.findOne({
      where: { restrictionCode: RestrictionCode.SUS },
    });
    stopPartTimeInstitutionRestriction = await db.restriction.save(
      createFakeRestriction({
        initialValues: {
          restrictionCode: "ZZZ",
          restrictionType: RestrictionType.Institution,
          actionType: [RestrictionActionType.StopPartTimeDisbursement],
        },
      }),
    );
  });

  it("Should be able to create a bypass when there is not an active bypass for the same student restriction.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      offeringIntensity: OfferingIntensity.partTime,
    });

    const studentRestriction = await saveFakeStudentRestriction(db.dataSource, {
      student: application.student,
      restriction: ptssrRestriction,
      resolutionNote: null,
      creator: sharedMinistryUser,
    });

    const payload = {
      applicationId: application.id,
      restrictionId: studentRestriction.id,
      restrictedParty: RestrictedParty.Student,
      bypassBehavior: RestrictionBypassBehaviors.NextDisbursementOnly,
      note: "test note",
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    let applicationRestrictionBypassId: number;
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.CREATED)
      .then((response) => {
        expect(response.body.id).toBeGreaterThan(0);
        applicationRestrictionBypassId = response.body.id;
      });

    const applicationRestrictionBypass =
      await db.applicationRestrictionBypass.findOne({
        select: {
          id: true,
          application: { id: true },
          studentRestriction: { id: true },
          bypassBehavior: true,
          creationNote: { noteType: true, description: true },
          bypassCreatedDate: true,
          bypassCreatedBy: { id: true },
          bypassRemovedDate: true,
          createdAt: true,
          isActive: true,
        },
        relations: {
          application: true,
          studentRestriction: true,
          creationNote: true,
          bypassCreatedBy: true,
        },
        where: { id: applicationRestrictionBypassId },
      });

    expect(applicationRestrictionBypass).toMatchObject({
      id: applicationRestrictionBypassId,
      application: { id: application.id },
      studentRestriction: { id: studentRestriction.id },
      bypassBehavior: payload.bypassBehavior,
      creationNote: {
        noteType: NoteType.Application,
        description: payload.note,
      },
      bypassCreatedDate: expect.any(Date),
      bypassCreatedBy: { id: expect.any(Number) },
      bypassRemovedDate: null,
      createdAt: expect.any(Date),
      isActive: true,
    });
  });

  it("Should be able to create a bypass when the same student restriction already has an active bypass on another application of the same student.", async () => {
    // Arrange
    const previousApplication = await saveFakeApplication(
      db.dataSource,
      undefined,
      { offeringIntensity: OfferingIntensity.partTime },
    );
    const student = previousApplication.student;
    const studentRestriction = await saveFakeStudentRestriction(db.dataSource, {
      student,
      restriction: ptssrRestriction,
      resolutionNote: null,
      creator: sharedMinistryUser,
    });
    // Student restriction actively bypassed on the previous application.
    await saveFakeApplicationRestrictionBypass(db, {
      application: previousApplication,
      studentRestriction,
      bypassCreatedBy: sharedMinistryUser,
      creator: sharedMinistryUser,
    });
    // New application for the same student blocked by the same student restriction.
    const newApplication = await saveFakeApplication(
      db.dataSource,
      { student },
      { offeringIntensity: OfferingIntensity.partTime },
    );
    const payload = {
      applicationId: newApplication.id,
      restrictionId: studentRestriction.id,
      restrictedParty: RestrictedParty.Student,
      bypassBehavior: RestrictionBypassBehaviors.NextDisbursementOnly,
      note: "test note",
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    let applicationRestrictionBypassId: number;
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.CREATED)
      .then((response) => {
        expect(response.body.id).toBeGreaterThan(0);
        applicationRestrictionBypassId = response.body.id;
      });

    const applicationRestrictionBypass =
      await db.applicationRestrictionBypass.findOne({
        select: {
          id: true,
          application: { id: true },
          studentRestriction: { id: true },
          isActive: true,
        },
        relations: {
          application: true,
          studentRestriction: true,
        },
        where: { id: applicationRestrictionBypassId },
      });
    expect(applicationRestrictionBypass).toEqual({
      id: applicationRestrictionBypassId,
      application: { id: newApplication.id },
      studentRestriction: { id: studentRestriction.id },
      isActive: true,
    });
  });

  it("Should be able to create a bypass when there is not an active bypass for the same institution restriction.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      offeringIntensity: OfferingIntensity.partTime,
    });
    const institutionRestriction = await saveFakeInstitutionRestriction(db, {
      institution:
        application.currentAssessment.offering.institutionLocation.institution,
      restriction: stopPartTimeInstitutionRestriction,
      creator: sharedMinistryUser,
      program: application.currentAssessment.offering.educationProgram,
      location: application.currentAssessment.offering.institutionLocation,
    });

    const payload = {
      applicationId: application.id,
      restrictionId: institutionRestriction.id,
      restrictedParty: RestrictedParty.Institution,
      bypassBehavior: RestrictionBypassBehaviors.NextDisbursementOnly,
      note: "institution restriction test note",
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    let applicationRestrictionBypassId: number;
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.CREATED)
      .then((response) => {
        expect(response.body.id).toBeGreaterThan(0);
        applicationRestrictionBypassId = response.body.id;
      });

    const applicationRestrictionBypass =
      await db.applicationRestrictionBypass.findOne({
        select: {
          id: true,
          application: { id: true },
          institutionRestriction: { id: true },
          bypassBehavior: true,
          creationNote: { noteType: true, description: true },
          bypassCreatedDate: true,
          bypassCreatedBy: { id: true },
          bypassRemovedDate: true,
          createdAt: true,
          isActive: true,
        },
        relations: {
          application: true,
          institutionRestriction: true,
          creationNote: true,
          bypassCreatedBy: true,
        },
        where: { id: applicationRestrictionBypassId },
      });
    const auditUser = await getAESTUser(
      db.dataSource,
      AESTGroups.BusinessAdministrators,
    );

    expect(applicationRestrictionBypass).toEqual({
      id: applicationRestrictionBypassId,
      application: { id: application.id },
      institutionRestriction: { id: institutionRestriction.id },
      bypassBehavior: payload.bypassBehavior,
      creationNote: {
        noteType: NoteType.Application,
        description: payload.note,
      },
      bypassCreatedDate: expect.any(Date),
      bypassCreatedBy: { id: auditUser.id },
      bypassRemovedDate: null,
      createdAt: expect.any(Date),
      isActive: true,
    });
  });

  it("Should be able to create a bypass for an institution restriction when an accept assessment action type is provided.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      offeringIntensity: OfferingIntensity.fullTime,
    });
    const acceptAssessmentInstitutionRestriction = await db.restriction.save(
      createFakeRestriction({
        initialValues: {
          restrictionCode: "IUR-TEST",
          restrictionType: RestrictionType.Institution,
          actionType: [RestrictionActionType.StopFullTimeAcceptAssessment],
        },
      }),
    );
    const institutionRestriction = await saveFakeInstitutionRestriction(db, {
      institution:
        application.currentAssessment.offering.institutionLocation.institution,
      restriction: acceptAssessmentInstitutionRestriction,
      creator: sharedMinistryUser,
      program: application.currentAssessment.offering.educationProgram,
      location: application.currentAssessment.offering.institutionLocation,
    });

    const payload = {
      applicationId: application.id,
      restrictionId: institutionRestriction.id,
      restrictedParty: RestrictedParty.Institution,
      note: "accept assessment bypass test note",
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    const response = await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.CREATED);
    expect(response.body.id).toBeGreaterThan(0);
    const applicationRestrictionBypassId = response.body.id;

    const applicationRestrictionBypass =
      await db.applicationRestrictionBypass.findOne({
        select: {
          id: true,
          application: { id: true },
          institutionRestriction: { id: true },
          isActive: true,
        },
        relations: {
          application: true,
          institutionRestriction: true,
        },
        where: { id: applicationRestrictionBypassId },
      });

    expect(applicationRestrictionBypass).toEqual({
      id: applicationRestrictionBypassId,
      application: { id: application.id },
      institutionRestriction: { id: institutionRestriction.id },
      isActive: true,
    });
  });

  it("Should throw an HTTP error while creating a bypass when there is an active bypass for the same active student restriction.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      offeringIntensity: OfferingIntensity.partTime,
    });
    const restrictionBypass = await saveFakeApplicationRestrictionBypass(
      db,
      {
        application,
        bypassCreatedBy: sharedMinistryUser,
        creator: sharedMinistryUser,
      },
      {
        restrictionActionType: RestrictionActionType.StopPartTimeDisbursement,
        restrictionCode: RestrictionCode.PTSSR,
      },
    );
    const payload = {
      applicationId: application.id,
      restrictionId: restrictionBypass.studentRestriction.id,
      restrictedParty: RestrictedParty.Student,
      bypassBehavior: RestrictionBypassBehaviors.NextDisbursementOnly,
      note: "test note",
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY)
      .expect({
        message:
          "Cannot create a bypass when there is an active bypass for the same active restriction.",
        errorType: ACTIVE_BYPASS_FOR_RESTRICTED_PARTY_ALREADY_EXISTS,
      });
  });

  it("Should throw an HTTP error while creating a bypass when there is an active bypass for the same active institution restriction.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      offeringIntensity: OfferingIntensity.partTime,
    });
    const susInstitutionRestriction = await saveFakeInstitutionRestriction(db, {
      institution:
        application.currentAssessment.offering.institutionLocation.institution,
      restriction: susRestriction,
      program: application.currentAssessment.offering.educationProgram,
      location: application.currentAssessment.offering.institutionLocation,
    });
    await saveFakeApplicationRestrictionBypass(db, {
      application,
      bypassCreatedBy: sharedMinistryUser,
      creator: sharedMinistryUser,
      institutionRestriction: susInstitutionRestriction,
    });
    const restrictionBypass = await saveFakeApplicationRestrictionBypass(db, {
      application,
      bypassCreatedBy: sharedMinistryUser,
      creator: sharedMinistryUser,
      institutionRestriction: susInstitutionRestriction,
    });
    const payload = {
      applicationId: application.id,
      restrictionId: restrictionBypass.institutionRestriction.id,
      restrictedParty: RestrictedParty.Institution,
      bypassBehavior: RestrictionBypassBehaviors.NextDisbursementOnly,
      note: "test note",
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY)
      .expect({
        message:
          "Cannot create a bypass when there is an active bypass for the same active restriction.",
        errorType: ACTIVE_BYPASS_FOR_RESTRICTED_PARTY_ALREADY_EXISTS,
      });
  });

  it("Should throw an HTTP error while creating a bypass when student restriction is not active.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      offeringIntensity: OfferingIntensity.partTime,
    });

    const studentRestriction = await saveFakeStudentRestriction(
      db.dataSource,
      {
        student: application.student,
        restriction: ptssrRestriction,
        resolutionNote: null,
        creator: sharedMinistryUser,
      },
      {
        isActive: false,
      },
    );

    const payload = {
      applicationId: application.id,
      restrictionId: studentRestriction.id,
      restrictedParty: RestrictedParty.Student,
      bypassBehavior: RestrictionBypassBehaviors.NextDisbursementOnly,
      note: "test note",
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY)
      .expect({
        message:
          "Cannot create a bypass when student restriction is not active.",
        errorType: RESTRICTION_IS_NOT_ACTIVE,
      });
  });

  it("Should throw an HTTP error while creating a bypass when institution restriction is not active.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      offeringIntensity: OfferingIntensity.partTime,
    });
    const institutionRestriction = await saveFakeInstitutionRestriction(
      db,
      {
        institution:
          application.currentAssessment.offering.institutionLocation
            .institution,
        restriction: susRestriction,
        program: application.currentAssessment.offering.educationProgram,
        location: application.currentAssessment.offering.institutionLocation,
      },
      {
        initialValues: { isActive: false },
      },
    );
    const payload = {
      applicationId: application.id,
      restrictionId: institutionRestriction.id,
      restrictedParty: RestrictedParty.Institution,
      bypassBehavior: RestrictionBypassBehaviors.NextDisbursementOnly,
      note: "test note",
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY)
      .expect({
        message:
          "Cannot create a bypass when institution restriction is not active.",
        errorType: RESTRICTION_IS_NOT_ACTIVE,
      });
  });

  it("Should throw an HTTP error while creating a bypass for a student restriction when the student application is draft.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      offeringIntensity: OfferingIntensity.partTime,
      applicationStatus: ApplicationStatus.Draft,
    });

    const studentRestriction = await saveFakeStudentRestriction(db.dataSource, {
      student: application.student,
      restriction: ptssrRestriction,
      resolutionNote: null,
      creator: sharedMinistryUser,
    });

    const payload = {
      applicationId: application.id,
      restrictionId: studentRestriction.id,
      restrictedParty: RestrictedParty.Student,
      bypassBehavior: RestrictionBypassBehaviors.NextDisbursementOnly,
      note: "test note",
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY)
      .expect({
        message: "Cannot create a bypass when application is in invalid state.",
        errorType:
          APPLICATION_IN_INVALID_STATE_FOR_APPLICATION_RESTRICTION_BYPASS_CREATION,
      });
  });

  it("Should throw an HTTP error while creating a bypass when the student application is cancelled.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      offeringIntensity: OfferingIntensity.partTime,
      applicationStatus: ApplicationStatus.Cancelled,
    });

    const studentRestriction = await saveFakeStudentRestriction(db.dataSource, {
      student: application.student,
      restriction: ptssrRestriction,
      resolutionNote: null,
      creator: sharedMinistryUser,
    });

    const payload = {
      applicationId: application.id,
      restrictionId: studentRestriction.id,
      restrictedParty: RestrictedParty.Student,
      bypassBehavior: RestrictionBypassBehaviors.NextDisbursementOnly,
      note: "test note",
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY)
      .expect({
        message: "Cannot create a bypass when application is in invalid state.",
        errorType:
          APPLICATION_IN_INVALID_STATE_FOR_APPLICATION_RESTRICTION_BYPASS_CREATION,
      });
  });

  it("Should throw an HTTP error while creating a bypass when a restriction other than accept assessment type restriction is bypassed and bypass behavior is not provided.", async () => {
    // Arrange
    const application = await saveFakeApplication(db.dataSource, undefined, {
      offeringIntensity: OfferingIntensity.fullTime,
    });
    const nonIURRestriction = await db.restriction.save(
      createFakeRestriction({
        initialValues: {
          restrictionCode: "NON-AA-RES",
          restrictionType: RestrictionType.Institution,
          actionType: [RestrictionActionType.StopFullTimeDisbursement],
        },
      }),
    );
    const nonIURInstitutionRestriction = await saveFakeInstitutionRestriction(
      db,
      {
        institution:
          application.currentAssessment.offering.institutionLocation
            .institution,
        restriction: nonIURRestriction,
        creator: sharedMinistryUser,
        program: application.currentAssessment.offering.educationProgram,
        location: application.currentAssessment.offering.institutionLocation,
      },
    );

    const payload = {
      applicationId: application.id,
      restrictionId: nonIURInstitutionRestriction.id,
      restrictedParty: RestrictedParty.Institution,
      note: "note to stop full-time disbursement",
    };
    const token = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .post(endpoint)
      .send(payload)
      .auth(token, BEARER_AUTH_TYPE)
      .expect(HttpStatus.UNPROCESSABLE_ENTITY)
      .expect({
        message:
          "Bypass behavior is required for non-accept assessment type restrictions.",
        error: "Unprocessable Entity",
        statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      });
  });

  afterAll(async () => {
    await app?.close();
  });
});

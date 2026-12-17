import { HttpStatus, INestApplication } from "@nestjs/common";
import request from "supertest";
import {
  BEARER_AUTH_TYPE,
  createTestingAppModule,
  AESTGroups,
  getAESTToken,
} from "../../../../testHelpers";
import {
  createE2EDataSources,
  createFakeSFASIndividual,
  createFakeUser,
  E2EDataSources,
  saveFakeFormSubmissionFromInputTestData,
  saveFakeSFASIndividual,
  saveFakeStudent,
} from "@sims/test-utils";
import { getUserFullName } from "../../../../utilities";
import { FORM_DEFINITION_NAME } from "../../../form-submission/_tests_/e2e/forms/bc-loan-forgiveness-application-form/form-constants";
import { addDays, getISODateOnlyString } from "@sims/utilities";
import {
  FormCategory,
  FormSubmissionDecisionStatus,
  FormSubmissionStatus,
  IdentityProviders,
  ModifiedIndependentStatus,
} from "@sims/sims-db";

describe("StudentAESTController(e2e)-getStudentProfile", () => {
  let app: INestApplication;
  let db: E2EDataSources;

  beforeAll(async () => {
    const { nestApplication, dataSource } = await createTestingAppModule();
    app = nestApplication;
    db = createE2EDataSources(dataSource);
  });

  it("Should get the student profile when the student exists and no legacy profile is associated.", async () => {
    // Arrange
    const user = createFakeUser();
    user.identityProviderType = IdentityProviders.BCSC;
    const student = await saveFakeStudent(db.dataSource, { user });
    const aestUserToken = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(student.id))
      .auth(aestUserToken, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        firstName: student.user.firstName,
        lastName: student.user.lastName,
        fullName: getUserFullName(student.user),
        email: student.user.email,
        gender: student.gender,
        dateOfBirth: getISODateOnlyString(student.birthDate),
        contact: {
          address: {
            addressLine1: student.contactInfo.address.addressLine1,
            provinceState: student.contactInfo.address.provinceState,
            country: student.contactInfo.address.country,
            city: student.contactInfo.address.city,
            postalCode: student.contactInfo.address.postalCode,
            canadaPostalCode: student.contactInfo.address.postalCode,
            selectedCountry: student.contactInfo.address.selectedCountry,
          },
          phone: student.contactInfo.phone,
        },
        disabilityStatus: student.disabilityStatus,
        modifiedIndependentStatus: ModifiedIndependentStatus.NotRequested,
        validSin: student.sinValidation.isValidSIN,
        hasRestriction: false,
        hasBCLoanForgivenessApproval: false,
        identityProviderType: IdentityProviders.BCSC,
        sin: student.sinValidation.sin,
      });
  });

  it("Should get the student profile when the student exists and one legacy profile is associated.", async () => {
    // Arrange
    const user = createFakeUser();
    user.identityProviderType = IdentityProviders.BCSC;
    const student = await saveFakeStudent(db.dataSource, { user });
    const legacyProfile = await saveFakeSFASIndividual(db.dataSource, {
      initialValues: { student },
    });
    const aestUserToken = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(student.id))
      .auth(aestUserToken, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        firstName: student.user.firstName,
        lastName: student.user.lastName,
        fullName: getUserFullName(student.user),
        email: student.user.email,
        gender: student.gender,
        dateOfBirth: getISODateOnlyString(student.birthDate),
        contact: {
          address: {
            addressLine1: student.contactInfo.address.addressLine1,
            provinceState: student.contactInfo.address.provinceState,
            country: student.contactInfo.address.country,
            city: student.contactInfo.address.city,
            postalCode: student.contactInfo.address.postalCode,
            canadaPostalCode: student.contactInfo.address.postalCode,
            selectedCountry: student.contactInfo.address.selectedCountry,
          },
          phone: student.contactInfo.phone,
        },
        disabilityStatus: student.disabilityStatus,
        modifiedIndependentStatus: ModifiedIndependentStatus.NotRequested,
        validSin: student.sinValidation.isValidSIN,
        hasRestriction: false,
        hasBCLoanForgivenessApproval: false,
        identityProviderType: IdentityProviders.BCSC,
        sin: student.sinValidation.sin,
        legacyProfile: {
          id: legacyProfile.id,
          firstName: legacyProfile.firstName,
          lastName: legacyProfile.lastName,
          dateOfBirth: legacyProfile.birthDate,
          sin: legacyProfile.sin,
          hasMultipleProfiles: false,
        },
      });
  });

  it("Should get the student profile when the student exists and multiple legacy profiles are associated.", async () => {
    // Arrange
    const user = createFakeUser();
    user.identityProviderType = IdentityProviders.BCSC;
    const student = await saveFakeStudent(db.dataSource, { user });
    // Create two legacy profiles for the same student.
    const oldLegacyProfile = createFakeSFASIndividual({
      initialValues: { student, updatedAt: addDays(-1) },
    });
    const recentLegacyProfile = createFakeSFASIndividual({
      initialValues: { student, updatedAt: new Date() },
    });
    await db.sfasIndividual.save([oldLegacyProfile, recentLegacyProfile]);

    const aestUserToken = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(student.id))
      .auth(aestUserToken, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        firstName: student.user.firstName,
        lastName: student.user.lastName,
        fullName: getUserFullName(student.user),
        email: student.user.email,
        gender: student.gender,
        dateOfBirth: getISODateOnlyString(student.birthDate),
        contact: {
          address: {
            addressLine1: student.contactInfo.address.addressLine1,
            provinceState: student.contactInfo.address.provinceState,
            country: student.contactInfo.address.country,
            city: student.contactInfo.address.city,
            postalCode: student.contactInfo.address.postalCode,
            canadaPostalCode: student.contactInfo.address.postalCode,
            selectedCountry: student.contactInfo.address.selectedCountry,
          },
          phone: student.contactInfo.phone,
        },
        disabilityStatus: student.disabilityStatus,
        modifiedIndependentStatus: ModifiedIndependentStatus.NotRequested,
        validSin: student.sinValidation.isValidSIN,
        hasRestriction: false,
        hasBCLoanForgivenessApproval: false,
        identityProviderType: IdentityProviders.BCSC,
        sin: student.sinValidation.sin,
        legacyProfile: {
          id: recentLegacyProfile.id,
          firstName: recentLegacyProfile.firstName,
          lastName: recentLegacyProfile.lastName,
          dateOfBirth: recentLegacyProfile.birthDate,
          sin: recentLegacyProfile.sin,
          hasMultipleProfiles: true,
        },
      });
  });

  it(`Should get the student profile with modified independent status when the student exist and the student has a modified independent status ${ModifiedIndependentStatus.Approved}.`, async () => {
    // Arrange
    const user = createFakeUser();
    user.identityProviderType = IdentityProviders.BCSC;
    const student = await saveFakeStudent(
      db.dataSource,
      { user },
      {
        initialValue: {
          modifiedIndependentStatus: ModifiedIndependentStatus.Approved,
        },
      },
    );
    const aestUserToken = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(student.id))
      .auth(aestUserToken, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect({
        firstName: student.user.firstName,
        lastName: student.user.lastName,
        fullName: getUserFullName(student.user),
        email: student.user.email,
        gender: student.gender,
        dateOfBirth: getISODateOnlyString(student.birthDate),
        contact: {
          address: {
            addressLine1: student.contactInfo.address.addressLine1,
            provinceState: student.contactInfo.address.provinceState,
            country: student.contactInfo.address.country,
            city: student.contactInfo.address.city,
            postalCode: student.contactInfo.address.postalCode,
            canadaPostalCode: student.contactInfo.address.postalCode,
            selectedCountry: student.contactInfo.address.selectedCountry,
          },
          phone: student.contactInfo.phone,
        },
        disabilityStatus: student.disabilityStatus,
        modifiedIndependentStatus: ModifiedIndependentStatus.Approved,
        validSin: student.sinValidation.isValidSIN,
        hasRestriction: false,
        hasBCLoanForgivenessApproval: false,
        identityProviderType: IdentityProviders.BCSC,
        sin: student.sinValidation.sin,
      });
  });

  it("Should get the student profile with BC Loan Forgiveness approval when the student is associated with an approved BC Loan Forgiveness form submission item.", async () => {
    // Arrange
    const user = createFakeUser();
    user.identityProviderType = IdentityProviders.BCSC;
    const student = await saveFakeStudent(db.dataSource, { user });
    const formConfig = await db.dynamicFormConfiguration.findOneOrFail({
      select: { id: true },
      where: { formDefinitionName: FORM_DEFINITION_NAME },
    });
    const ministryUser = await db.user.save(createFakeUser());
    const formSubmission = await saveFakeFormSubmissionFromInputTestData(db, {
      student,
      ministryAuditUser: ministryUser,
      formCategory: FormCategory.StudentForm,
      submissionStatus: FormSubmissionStatus.Completed,
      formSubmissionItems: [
        {
          dynamicFormConfiguration: formConfig,
          submittedData: {},
          decisions: [
            { decisionStatus: FormSubmissionDecisionStatus.Approved },
          ],
        },
      ],
    });
    const [bcLoanForgivenessItem] = formSubmission.formSubmissionItems;
    await db.student.update(
      { id: student.id },
      { bcLoanForgivenessFormSubmissionItem: { id: bcLoanForgivenessItem.id } },
    );
    const aestUserToken = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(student.id))
      .auth(aestUserToken, BEARER_AUTH_TYPE)
      .expect(HttpStatus.OK)
      .expect((response) => {
        expect(response.body.hasBCLoanForgivenessApproval).toBe(true);
      });
  });

  it("Should throw a NotFoundException when the student was not found.", async () => {
    // Arrange
    const aestUserToken = await getAESTToken(AESTGroups.BusinessAdministrators);

    // Act/Assert
    await request(app.getHttpServer())
      .get(getEndpoint(999999))
      .auth(aestUserToken, BEARER_AUTH_TYPE)
      .expect(HttpStatus.NOT_FOUND)
      .expect({
        message: "Student not found.",
        error: "Not Found",
        statusCode: HttpStatus.NOT_FOUND,
      });
  });

  afterAll(async () => {
    await app?.close();
  });
});

/**
 * Get the student profile endpoint for a specific student.
 * @param studentId student identifier.
 * @returns student profile endpoint.
 */
function getEndpoint(studentId: number): string {
  return `/aest/student/${studentId}`;
}

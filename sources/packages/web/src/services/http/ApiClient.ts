import { ConfigApi } from "@/services/http/ConfigApi";
import { StudentApi } from "@/services/http/StudentApi";
import { ProgramYearApi } from "@/services/http/ProgramYearApi";
import { UserApi } from "@/services/http/UserApi";
import { InstitutionApi } from "@/services/http/InstitutionApi";
import { DynamicFormsApi } from "@/services/http/DynamicForms";
import { ApplicationApi } from "@/services/http/ApplicationApi";
import { InstitutionLocationApi } from "@/services/http/InstitutionLocation";
import { EducationProgramApi } from "@/services/http/EducationProgramApi";
import { EducationProgramOfferingApi } from "@/services/http/EducationProgramOfferingApi";
import { FileUploadApi } from "@/services/http/FileUploadApi";
import { ProgramInfoRequestApi } from "@/services/http/ProgramInfoRequestApi";
import { ConfirmationOfEnrollmentApi } from "@/services/http/ConfirmationOfEnrollmentApi";
import { SupportingUserApi } from "@/services/http/SupportingUserApi";
import { NoteApi } from "@/services/http/NoteApi";
import { RestrictionApi } from "@/services/http/RestrictionApi";
import { DesignationAgreementApi } from "@/services/http/DesignationAgreementApi";
import { StudentAppealApi } from "@/services/http/StudentAppealApi";
import { StudentAssessmentApi } from "@/services/http/StudentAssessmentApi";
import { ReportApi } from "@/services/http/ReportApi";
import { ApplicationExceptionApi } from "@/services/http/ApplicationExceptionApi";
import { ScholasticStandingApi } from "@/services/http/ScholasticStandingApi";
import { InstitutionUserApi } from "@/services/http/InstitutionUserApi";
import { StudentAccountApplicationApi } from "@/services/http/StudentAccountApplicationApi";
import { OverawardApi } from "@/services/http/OverawardApi";
import { ApplicationOfferingChangeRequestApi } from "./ApplicationOfferingChangeRequestApi";
import { StudentLoanBalanceApi } from "./StudentLoanBalanceApi";
import { AnnouncementApi } from "@/services/http/AnnouncementApi";
import { CASSupplierApi } from "@/services/http/CASSupplier";
import { AuditApi } from "@/services/http/AuditApi";
import { ApplicationRestrictionBypassApi } from "@/services/http/ApplicationRestrictionBypassApi";
import { CASInvoiceBatchApi } from "@/services/http/CASInvoiceBatchApi";
import { CASInvoiceApi } from "@/services/http/CASInvoiceApi";
import { DynamicFormConfigurationApi } from "@/services/http/DynamicFormConfigurationApi";
import { ApplicationChangeRequestApi } from "@/services/http/ApplicationChangeRequestApi";
import { DisbursementScheduleApi } from "@/services/http/DisbursementScheduleApi";
import { SystemLookupConfigurationApi } from "@/services/http/SystemLookupConfigurationApi";
import { FormSubmissionApi } from "@/services/http/FormSubmissionApi";
import { MSFAANumberApi } from "@/services/http/MSFAANumberApi";
import { DisabilityProfileApi } from "@/services/http/DisabilityProfileApi";
import { BCLoanForgivenessApi } from "@/services/http/BCLoanForgivenessApi";
import { BatchReassessmentApi } from "@/services/http/BatchReassessmentApi";
import { BatchRestrictionApi } from "@/services/http/BatchRestrictionApi";
import { ReturnedLoanEventApi } from "@/services/http/ReturnedLoanEventApi";

const ApiClient = {
  AuditApi: new AuditApi(),
  Configs: new ConfigApi(),
  CASSupplier: new CASSupplierApi(),
  Students: new StudentApi(),
  ProgramYear: new ProgramYearApi(),
  User: new UserApi(),
  Institution: new InstitutionApi(),
  DynamicForms: new DynamicFormsApi(),
  Application: new ApplicationApi(),
  InstitutionLocation: new InstitutionLocationApi(),
  EducationProgram: new EducationProgramApi(),
  EducationProgramOffering: new EducationProgramOfferingApi(),
  FileUpload: new FileUploadApi(),
  ProgramInfoRequest: new ProgramInfoRequestApi(),
  ConfirmationOfEnrollment: new ConfirmationOfEnrollmentApi(),
  SupportingUserApi: new SupportingUserApi(),
  NoteApi: new NoteApi(),
  RestrictionApi: new RestrictionApi(),
  DesignationAgreement: new DesignationAgreementApi(),
  StudentAppealApi: new StudentAppealApi(),
  StudentAssessmentApi: new StudentAssessmentApi(),
  ReportApi: new ReportApi(),
  ApplicationExceptionApi: new ApplicationExceptionApi(),
  ScholasticStandingApi: new ScholasticStandingApi(),
  InstitutionUserApi: new InstitutionUserApi(),
  StudentAccountApplicationApi: new StudentAccountApplicationApi(),
  OverawardApi: new OverawardApi(),
  ApplicationOfferingChangeRequestApi:
    new ApplicationOfferingChangeRequestApi(),
  StudentLoanBalanceApi: new StudentLoanBalanceApi(),
  AnnouncementApi: new AnnouncementApi(),
  ApplicationRestrictionBypassApi: new ApplicationRestrictionBypassApi(),
  CASInvoiceBatchApi: new CASInvoiceBatchApi(),
  CASInvoiceApi: new CASInvoiceApi(),
  DynamicFormConfigurationApi: new DynamicFormConfigurationApi(),
  ApplicationChangeRequestApi: new ApplicationChangeRequestApi(),
  DisbursementSchedule: new DisbursementScheduleApi(),
  SystemLookupConfigurationApi: new SystemLookupConfigurationApi(),
  FormSubmissionApi: new FormSubmissionApi(),
  MSFAANumberApi: new MSFAANumberApi(),
  DisabilityProfileApi: new DisabilityProfileApi(),
  BCLoanForgivenessApi: new BCLoanForgivenessApi(),
  BatchReassessmentApi: new BatchReassessmentApi(),
  BatchRestrictionApi: new BatchRestrictionApi(),
  ReturnedLoanEvent: new ReturnedLoanEventApi(),
};

export default ApiClient;

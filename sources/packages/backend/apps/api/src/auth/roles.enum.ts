/**
 * Ministry user roles to control the access of ministry API endpoints.
 */
export enum Role {
  /**
   * AEST roles.
   */
  AESTManualTriggerReassessment = "aest-manual-trigger-reassessment",
  AESTBatchReassessment = "aest-batch-reassessment",
  AESTBatchRestriction = "aest-batch-restriction",
  AESTReports = "aest-reports",
  AESTCreateInstitution = "aest-create-institution",
  AESTEditCASSupplierInfo = "aest-edit-cas-supplier-info",
  AESTCASInvoicing = "aest-cas-invoicing",
  AESTCASExpenseAuthority = "aest-cas-expense-authority",
  AESTBypassStudentRestriction = "aest-bypass-student-restriction",
  AESTQueueDashboardAdmin = "aest-queue-dashboard-admin",
  AESTFormEditor = "aest-form-editor",
  AESTFinance = "aest-finance",
  AESTFinanceEditReturnedLoan = "aest-finance-edit-returned-loan",
  StudentCancelApplication = "student-cancel-application",
  StudentLinkLegacyProfile = "student-link-legacy-profile",
  StudentAddRestriction = "student-add-restriction",
  StudentResolveRestriction = "student-resolve-restriction",
  StudentUploadFile = "student-upload-file",
  StudentDeleteUploadedFile = "student-delete-uploaded-file",
  StudentApproveDeclineAccountRequests = "student-approve-decline-account-requests",
  StudentEditProfile = "student-edit-profile",
  StudentApproveDeclineExceptions = "student-approve-decline-exceptions",
  StudentApproveDeclineAppeals = "student-approve-decline-appeals",
  StudentApproveDeclineForms = "student-approve-decline-forms",
  StudentAddSINExpiry = "student-add-sin-expiry",
  StudentAddNewSIN = "student-add-new-sin",
  StudentCreateNote = "student-create-note",
  StudentConfirmEnrolment = "student-confirm-enrolment",
  StudentCancelDisbursementSchedule = "student-cancel-disbursement-schedule",
  StudentAddOverawardManual = "student-add-overaward-manual",
  InstitutionEditProfile = "institution-edit-profile",
  InstitutionApproveDeclineProgram = "institution-approve-decline-program",
  InstitutionApproveDeclineOffering = "institution-approve-decline-offering",
  InstitutionEditLocationDetails = "institution-edit-location-details",
  InstitutionAddNewUser = "institution-add-new-user",
  InstitutionEditUser = "institution-edit-user",
  InstitutionEnableDisableUser = "institution-enable-disable-user",
  InstitutionAddRestriction = "institution-add-restriction",
  InstitutionResolveRestriction = "institution-resolve-restriction",
  InstitutionCreateNote = "institution-create-note",
  InstitutionApproveDeclineDesignation = "institution-approve-decline-designation",
  InstitutionApproveDeclineOfferingChanges = "institution-approve-decline-offering-changes",
  InstitutionApproveDeclineApplicationOfferingChangeRequest = "institution-approve-decline-application-offering-change-request",
  InstitutionDeactivateEducationProgram = "institution-deactivate-education-program",
  StudentReissueMSFAA = "student-reissue-msfaa",
  StudentCancelMSFAA = "student-cancel-msfaa",
  StudentUpdateDisabilityStatus = "student-update-disability-status",
  StudentUpdateModifiedIndependentStatus = "student-update-modified-independent-status",
  StudentReverseScholasticStanding = "student-reverse-scholastic-standing",
  StudentViewScholasticStandingHistory = "student-view-scholastic-standing-history",
  StudentReportAChange = "student-report-a-change",
  StudentDeleteRestriction = "student-delete-restriction",
  StudentEditDisabilityProfile = "student-edit-disability-profile",
  StudentEditBCLoanForgiveness = "student-edit-bc-loan-forgiveness",
}

/**
 * External user roles to control the access of external API endpoints.
 */
export enum ExternalRole {
  StudentActiveSINs = "student-active-sins",
  StudentDetailsSearch = "student-details-search",
  StudentDisabilityProfiles = "student-disability-profiles",
}

/**
 * Client role is the combination of all the roles including the ministry user roles and external user roles.
 */
export type ClientRole = Role | ExternalRole;

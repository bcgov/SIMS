import { RouteRecordRaw } from "vue-router";
import AppAEST from "@/views/aest/AppAEST.vue";
import Login from "@/views/aest/Login.vue";
import AESTDashboard from "@/views/aest/AESTDashboard.vue";
import SearchStudents from "@/views/aest/SearchStudents.vue";
import StudentDetails from "@/views/aest/student/StudentDetails.vue";
import StudentProfile from "@/views/aest/student/Profile.vue";
import DisabilityProfile from "@/views/aest/student/DisabilityProfile.vue";
import DisabilityProfileDisabilityEdit from "@/views/aest/student/DisabilityProfileDisabilityEdit.vue";
import DisabilityProfileDisabilityView from "@/views/aest/student/DisabilityProfileDisabilityView.vue";
import StudentApplications from "@/views/aest/student/Applications.vue";
import ProgramDetails from "@/views/aest/institution/ProgramDetails.vue";
import SearchInstitutions from "@/views/aest/SearchInstitutions.vue";
import InstitutionDetails from "@/views/aest/institution/InstitutionDetails.vue";
import Profile from "@/views/aest/institution/Profile.vue";
import ProfileEdit from "@/views/aest/institution/ProfileEdit.vue";
import ProfileCreate from "@/views/aest/institution/ProfileCreate.vue";
import Programs from "@/views/aest/institution/Programs.vue";
import Locations from "@/views/aest/institution/Locations.vue";
import Users from "@/views/aest/institution/Users.vue";
import Designation from "@/views/aest/institution/Designation.vue";
import Restrictions from "@/views/aest/institution/Restrictions.vue";
import FileUploads from "@/views/aest/student/FileUploads.vue";
import InstitutionNotes from "@/views/aest/institution/InstitutionNotes.vue";
import ApplicationDetails from "@/views/aest/ApplicationDetails.vue";
import StudentApplicationView from "@/views/aest/student/applicationDetails/StudentApplicationView.vue";
import AESTHomeSideBar from "@/components/layouts/aest/AESTHomeSideBar.vue";
import StudentNotes from "@/views/aest/student/StudentNotes.vue";
import StudentRestrictions from "@/views/aest/student/StudentRestrictions.vue";
import InstitutionLocationEdit from "@/views/aest/institution/InstitutionLocationEdit.vue";
import Reports from "@/views/aest/Reports.vue";
import BatchReassessment from "@/views/aest/BatchReassessment.vue";
import BatchReassessmentOutcome from "@/views/aest/BatchReassessmentOutcome.vue";
import BatchRestriction from "@/views/aest/BatchRestriction.vue";
import BatchRestrictionOutcome from "@/views/aest/BatchRestrictionOutcome.vue";
import FormioEditor from "@/views/aest/FormioEditor.vue";
import ViewOffering from "@/views/aest/institution/ViewOffering.vue";
import CASInvoices from "@/views/aest/CASInvoices.vue";
import {
  AESTRoutesConst,
  SharedRouteConst,
} from "@/constants/routes/RouteConstants";
import { AppRoutes, AuthStatus } from "@/types";
import { ClientIdType } from "@/types/contracts/ConfigContract";
import { RouteHelper } from "@/helpers";
import { AuthService } from "@/services/AuthService";
import ViewProgram from "@/views/aest/institution/ViewProgram.vue";
import AESTApplicationSideBar from "@/components/layouts/aest/AESTApplicationSideBar.vue";
import SupportingUser from "@/views/aest/SupportingUser.vue";
import PendingDesignations from "@/views/aest/institution/PendingDesignation.vue";
import DesignationAESTView from "@/views/aest/institution/DesignationAESTView.vue";
import AssessmentsSummary from "@/views/aest/student/applicationDetails/AssessmentsSummary.vue";
import StudentAppealRequestsApproval from "@/views/aest/student/StudentAppealRequestsApproval.vue";
import StudentApplicationAppealRequestsApproval from "@/views/aest/student/applicationDetails/StudentAppealRequestsApproval.vue";
import NoticeOfAssessment from "@/views/aest/student/applicationDetails/NoticeOfAssessment.vue";
import ApplicationExceptionsApproval from "@/views/aest/student/applicationDetails/ApplicationExceptionsApproval.vue";
import ViewScholasticStanding from "@/views/aest/student/applicationDetails/ViewScholasticStanding.vue";
import ApplicationReportAChange from "@/views/aest/student/applicationDetails/ApplicationReportAChange.vue";
import SINManagement from "@/views/aest/student/SINManagement.vue";
import CASSupplierInformation from "@/views/aest/student/CASSupplierInformation.vue";
import Balances from "@/views/aest/student/Balances.vue";
import BCLoanForgiveness from "@/views/aest/student/BCLoanForgiveness.vue";
import StudentMSFAAActivity from "@/views/aest/student/StudentMSFAAActivity.vue";
import StudentApplicationExceptions from "@/views/aest/student/StudentApplicationExceptions.vue";
import OfferingChangeRequests from "@/views/aest/institution/OfferingChangeRequests.vue";
import ViewOfferingChangeRequest from "@/views/aest/institution/ViewOfferingChangeRequest.vue";
import ViewPendingOfferingChangeRequests from "@/views/aest/institution/ViewPendingOfferingChangeRequests.vue";
import LegacyChangeRequests from "@/views/aest/student/LegacyChangeRequests.vue";
import ApplicationChangeRequests from "@/views/aest/student/ApplicationChangeRequests.vue";
import LegacyStudentAppeals from "@/views/aest/student/LegacyStudentAppeals.vue";
import ApplicationOfferingChangeRequestForm from "@/views/aest/student/applicationDetails/ApplicationOfferingChangeRequestForm.vue";
import StudentAccountApplications from "@/views/aest/student/StudentAccountApplications.vue";
import StudentAccountApplicationsApproval from "@/views/aest/student/StudentAccountApplicationsApproval.vue";
import AssessmentAward from "@/views/aest/student/applicationDetails/AssessmentAward.vue";
import ApplicationRestrictionsManagement from "@/views/aest/student/applicationDetails/ApplicationRestrictionsManagement.vue";
import ApplicationStatusTracker from "@/views/aest/student/applicationDetails/ApplicationStatusTracker.vue";
import { AESTRoutesApplicationVersionsDetails } from "@/router/AESTRoutesApplicationVersionsDetails";
import ViewPendingOfferings from "@/views/aest/institution/ViewPendingOfferings.vue";
import ViewPendingPrograms from "@/views/aest/institution/ViewPendingPrograms.vue";
import ViewPendingReturnedLoanEvents from "@/views/aest/finance/ViewPendingReturnedLoanEvents.vue";
import ViewReturnedLoanEvents from "@/views/aest/finance/ViewReturnedLoanEvents.vue";
import ViewReturnedLoanEvent from "@/views/aest/finance/ViewReturnedLoanEvent.vue";
import EditReturnedLoanEvent from "@/views/aest/finance/EditReturnedLoanEvent.vue";
import ViewReturnedLoanEventHistory from "@/views/aest/finance/ViewReturnedLoanEventHistory.vue";
import StudentFormSubmissionApproval from "@/views/aest/student/StudentFormSubmissionApproval.vue";
import StudentFormSubmissionHistory from "@/views/aest/student/StudentFormSubmissionHistory.vue";
import StudentFormSubmissionPendingForms from "@/views/aest/student/StudentFormSubmissionPendingForms.vue";
import StudentFormSubmissionPendingAppeals from "@/views/aest/student/StudentFormSubmissionPendingAppeals.vue";

export const aestRoutes: Array<RouteRecordRaw> = [
  {
    path: AppRoutes.AESTRoot,
    name: AESTRoutesConst.APP_AEST,
    component: AppAEST,
    children: [
      {
        path: AppRoutes.Login,
        name: AESTRoutesConst.LOGIN,
        component: Login,
        meta: {
          requiresAuth: false,
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.NotAllowedUser,
        name: AESTRoutesConst.LOGIN_WITH_NOT_ALLOWED_USER,
        component: Login,
        props: {
          showNotAllowedUser: true,
        },
        meta: {
          requiresAuth: false,
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.AESTDashboard,
        name: AESTRoutesConst.AEST_DASHBOARD,
        components: {
          default: AESTDashboard,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.StudentDetail,
        name: AESTRoutesConst.STUDENT_DETAILS,
        props: true,
        components: {
          default: StudentDetails,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
        children: [
          {
            path: AppRoutes.StudentProfile,
            name: AESTRoutesConst.STUDENT_PROFILE,
            props: true,
            component: StudentProfile,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.StudentDisabilityProfile,
            name: AESTRoutesConst.STUDENT_DISABILITY_PROFILE,
            props: (route) => ({
              studentId: Number.parseInt(route.params.studentId as string),
            }),
            component: DisabilityProfile,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.Applications,
            name: AESTRoutesConst.STUDENT_APPLICATIONS,
            props: true,
            component: StudentApplications,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.FormSubmissionHistory,
            name: AESTRoutesConst.STUDENT_FORM_SUBMISSION_HISTORY,
            component: StudentFormSubmissionHistory,
            props: (route) => ({
              studentId: Number.parseInt(route.params.studentId as string),
            }),
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.Restrictions,
            name: AESTRoutesConst.STUDENT_RESTRICTION,
            props: true,
            component: StudentRestrictions,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.FileUploads,
            name: AESTRoutesConst.STUDENT_FILE_UPLOADS,
            props: true,
            component: FileUploads,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.Notes,
            name: AESTRoutesConst.STUDENT_NOTES,
            props: true,
            component: StudentNotes,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.SINManagement,
            name: AESTRoutesConst.SIN_MANAGEMENT,
            props: true,
            component: SINManagement,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.CASSupplierManagement,
            name: AESTRoutesConst.CAS_SUPPLIER_MANAGEMENT,
            props: (route) => ({
              studentId: Number.parseInt(route.params.studentId as string),
            }),
            component: CASSupplierInformation,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.Balances,
            name: AESTRoutesConst.STUDENT_BALANCES,
            props: true,
            component: Balances,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.BCLoanForgiveness,
            name: AESTRoutesConst.STUDENT_BC_LOAN_FORGIVENESS,
            props: (route) => ({
              studentId: Number.parseInt(route.params.studentId as string),
            }),
            component: BCLoanForgiveness,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.MSFAAActivity,
            name: AESTRoutesConst.STUDENT_MSFAA,
            props: (route) => ({
              studentId: Number.parseInt(route.params.studentId as string),
            }),
            component: StudentMSFAAActivity,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
        ],
      },
      {
        path: AppRoutes.StudentDisabilityProfileDisabilityEdit,
        name: AESTRoutesConst.STUDENT_DISABILITY_PROFILE_DISABILITY_EDIT,
        props: (route) => ({
          studentId: Number.parseInt(route.params.studentId as string),
          disabilityProfileId: route.params.disabilityProfileId
            ? Number.parseInt(route.params.disabilityProfileId as string)
            : undefined,
        }),
        component: DisabilityProfileDisabilityEdit,
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.StudentDisabilityProfileDisabilityDraft,
        name: AESTRoutesConst.STUDENT_DISABILITY_PROFILE_DISABILITY_DRAFT,
        props: (route) => ({
          studentId: Number.parseInt(route.params.studentId as string),
          disabilityProfileId: route.params.disabilityProfileId
            ? Number.parseInt(route.params.disabilityProfileId as string)
            : undefined,
          isDraft: true,
        }),
        component: DisabilityProfileDisabilityEdit,
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.StudentDisabilityProfileDisabilityView,
        name: AESTRoutesConst.STUDENT_DISABILITY_PROFILE_DISABILITY_VIEW,
        props: (route) => ({
          studentId: Number.parseInt(route.params.studentId as string),
          disabilityProfileId: Number.parseInt(
            route.params.disabilityProfileId as string,
          ),
        }),
        component: DisabilityProfileDisabilityView,
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.StudentAppealRequest,
        name: AESTRoutesConst.STUDENT_APPEAL_REQUESTS_APPROVAL,
        props: true,
        component: StudentAppealRequestsApproval,
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.ApplicationDetail,
        redirect: { name: AESTRoutesConst.APPLICATION_DETAILS },
        props: {
          default: (route) => ({
            studentId: Number.parseInt(route.params.studentId as string),
            applicationId: Number.parseInt(
              route.params.applicationId as string,
            ),
          }),
          sidebar: (route) => ({
            studentId: Number.parseInt(route.params.studentId as string),
            applicationId: Number.parseInt(
              route.params.applicationId as string,
            ),
          }),
        },
        components: {
          default: ApplicationDetails,
          sidebar: AESTApplicationSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
        children: [
          {
            path: AppRoutes.ApplicationView,
            name: AESTRoutesConst.APPLICATION_DETAILS,
            props: true,
            component: StudentApplicationView,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.ApplicationReportAChange,
            name: AESTRoutesConst.APPLICATION_REPORT_A_CHANGE,
            props: (route) => ({
              studentId: Number.parseInt(route.params.studentId as string),
              applicationId: Number.parseInt(
                route.params.applicationId as string,
              ),
            }),
            component: ApplicationReportAChange,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.SupportingUserDetail,
            name: AESTRoutesConst.SUPPORTING_USER_DETAILS,
            props: true,
            component: SupportingUser,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.AssessmentSummary,
            name: AESTRoutesConst.ASSESSMENTS_SUMMARY,
            props: (route) => ({
              studentId: Number.parseInt(route.params.studentId as string),
              applicationId: Number.parseInt(
                route.params.applicationId as string,
              ),
              // When navigating from the batch manual reassessment outcome,
              // allow the user to navigate back to the batch.
              backTarget: route.query.batchReassessmentId
                ? {
                    name: "Batch manual reassessment outcome",
                    to: {
                      name: AESTRoutesConst.BATCH_REASSESSMENT_OUTCOME,
                      params: {
                        batchReassessmentId: route.query.batchReassessmentId,
                      },
                    },
                  }
                : undefined,
            }),
            component: AssessmentsSummary,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.ScholasticStandingView,
            name: AESTRoutesConst.SCHOLASTIC_STANDING_VIEW,
            props: true,
            component: ViewScholasticStanding,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.ScholasticStandingView,
            name: AESTRoutesConst.SCHOLASTIC_STANDING_VIEW_FROM_RESTRICTIONS,
            props: (route) => ({
              studentId: Number.parseInt(route.params.studentId as string),
              applicationId: Number.parseInt(
                route.params.applicationId as string,
              ),
              scholasticStandingId: Number.parseInt(
                route.params.scholasticStandingId as string,
              ),
              backTarget: {
                name: "Student restrictions",
                to: {
                  name: AESTRoutesConst.STUDENT_RESTRICTION,
                  params: {
                    studentId: route.params.studentId,
                  },
                },
              },
            }),
            component: ViewScholasticStanding,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.StudentAppealRequest,
            name: AESTRoutesConst.STUDENT_APPLICATION_APPEAL_REQUESTS_APPROVAL,
            props: true,
            component: StudentApplicationAppealRequestsApproval,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.StudentFormSubmissionApproval,
            name: AESTRoutesConst.STUDENT_APPLICATION_FORM_SUBMISSION_APPROVAL,
            props: (route) => ({
              formSubmissionId: Number.parseInt(
                route.params.formSubmissionId as string,
              ),
              readOnly: false,
              backTarget: {
                name: "Assessments",
                to: {
                  name: AESTRoutesConst.ASSESSMENTS_SUMMARY,
                  params: {
                    studentId: route.params.studentId,
                    applicationId: route.params.applicationId,
                  },
                },
              },
            }),
            component: StudentFormSubmissionApproval,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.StudentAESTApplicationOfferingChangeRequest,
            name: AESTRoutesConst.STUDENT_APPLICATION_OFFERING_CHANGE_REQUEST,
            component: ApplicationOfferingChangeRequestForm,
            props: (route) => ({
              applicationOfferingChangeRequestId: Number.parseInt(
                route.params.applicationOfferingChangeRequestId as string,
              ),
              applicationId: Number.parseInt(
                route.params.applicationId as string,
              ),
              studentId: Number.parseInt(route.params.studentId as string),
            }),
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.NoticeOfAssessmentView,
            name: AESTRoutesConst.NOTICE_OF_ASSESSMENT_VIEW,
            props: true,
            component: NoticeOfAssessment,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.ApplicationException,
            name: AESTRoutesConst.APPLICATION_EXCEPTIONS_APPROVAL,
            props: true,
            component: ApplicationExceptionsApproval,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.AssessmentAwardView,
            name: AESTRoutesConst.ASSESSMENT_AWARD_VIEW,
            props: true,
            component: AssessmentAward,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.ApplicationRestrictionsManagement,
            name: AESTRoutesConst.APPLICATION_RESTRICTIONS_MANAGEMENT,
            props: true,
            component: ApplicationRestrictionsManagement,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.ApplicationStatusTracker,
            name: AESTRoutesConst.APPLICATION_STATUS_TRACKER,
            props: (route) => ({
              applicationId: Number.parseInt(
                route.params.applicationId as string,
              ),
            }),
            component: ApplicationStatusTracker,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          ...AESTRoutesApplicationVersionsDetails,
        ],
      },
      {
        path: AppRoutes.StudentFormSubmissionApproval,
        name: AESTRoutesConst.FORM_SUBMISSION_APPROVAL_FROM_HISTORY,
        props: (route) => ({
          formSubmissionId: Number.parseInt(
            route.params.formSubmissionId as string,
          ),
          readOnly: false,
          backTarget: route.query?.studentId
            ? {
                name: "Student details",
                to: {
                  name: AESTRoutesConst.STUDENT_FORM_SUBMISSION_HISTORY,
                  params: {
                    studentId: route.query.studentId,
                  },
                },
              }
            : undefined,
        }),
        component: StudentFormSubmissionApproval,
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.StudentFormSubmissionApproval,
        name: AESTRoutesConst.FORM_SUBMISSION_APPROVAL_FROM_BC_LOAN_FORGIVENESS,
        props: (route) => ({
          formSubmissionId: Number.parseInt(
            route.params.formSubmissionId as string,
          ),
          readOnly: false,
          backTarget: {
            name: "BC Loan Forgiveness Profile",
            to: {
              name: AESTRoutesConst.STUDENT_BC_LOAN_FORGIVENESS,
              params: {
                studentId: route.query.studentId,
              },
            },
          },
        }),
        component: StudentFormSubmissionApproval,
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.StudentFormSubmissionApproval,
        name: AESTRoutesConst.FORM_SUBMISSION_APPROVAL_FROM_PENDING_APPEALS,
        props: (route) => ({
          formSubmissionId: Number.parseInt(
            route.params.formSubmissionId as string,
          ),
          readOnly: false,
          backTarget: {
            name: "Appeals",
            to: {
              name: AESTRoutesConst.STUDENT_FORM_SUBMISSION_PENDING_APPEALS,
            },
          },
        }),
        component: StudentFormSubmissionApproval,
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.StudentFormSubmissionApproval,
        name: AESTRoutesConst.FORM_SUBMISSION_APPROVAL_FROM_PENDING_FORMS,
        props: (route) => ({
          formSubmissionId: Number.parseInt(
            route.params.formSubmissionId as string,
          ),
          readOnly: false,
          backTarget: {
            name: "Forms",
            to: {
              name: AESTRoutesConst.STUDENT_FORM_SUBMISSION_PENDING_FORMS,
            },
          },
        }),
        component: StudentFormSubmissionApproval,
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.SearchStudents,
        name: AESTRoutesConst.SEARCH_STUDENTS,
        components: {
          default: SearchStudents,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.SearchInstitutions,
        name: AESTRoutesConst.SEARCH_INSTITUTIONS,
        components: {
          default: SearchInstitutions,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.ProgramDetail,
        name: AESTRoutesConst.PROGRAM_DETAILS,
        props: {
          default: (route) => ({
            programId: Number.parseInt(route.params.programId as string),
            locationId: Number.parseInt(route.params.locationId as string),
            institutionId: Number.parseInt(
              route.params.institutionId as string,
            ),
          }),
        },
        components: {
          default: ProgramDetails,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.ViewProgram,
        name: AESTRoutesConst.VIEW_PROGRAM,
        props: {
          default: (route) => ({
            locationId: Number.parseInt(route.params.locationId as string),
            programId: Number.parseInt(route.params.programId as string),
            institutionId: Number.parseInt(
              route.params.institutionId as string,
            ),
            backTarget: {
              name: "Programs",
              to: {
                name: AESTRoutesConst.PROGRAM_DETAILS,
                params: {
                  programId: Number.parseInt(route.params.programId as string),
                  locationId: Number.parseInt(
                    route.params.locationId as string,
                  ),
                  institutionId: Number.parseInt(
                    route.params.institutionId as string,
                  ),
                },
              },
            },
          }),
        },
        components: {
          default: ViewProgram,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.ViewOffering,
        name: AESTRoutesConst.VIEW_OFFERING,
        props: true,
        components: {
          default: ViewOffering,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.AESTEditInstitutionLocation,
        name: AESTRoutesConst.EDIT_INSTITUTION_LOCATION,
        component: InstitutionLocationEdit,
        props: true,
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.InstitutionDetail,
        name: AESTRoutesConst.INSTITUTION_DETAILS,
        props: {
          default: (route) => ({
            institutionId: Number.parseInt(
              route.params.institutionId as string,
            ),
          }),
        },
        components: {
          default: InstitutionDetails,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
        children: [
          {
            path: AppRoutes.AESTInstitutionProfile,
            name: AESTRoutesConst.INSTITUTION_PROFILE,
            props: true,
            component: Profile,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.Programs,
            name: AESTRoutesConst.INSTITUTION_PROGRAMS,
            props: true,
            component: Programs,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.Locations,
            name: AESTRoutesConst.INSTITUTION_LOCATIONS,
            props: true,
            component: Locations,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.Users,
            name: AESTRoutesConst.INSTITUTION_USERS,
            props: true,
            component: Users,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.Designation,
            name: AESTRoutesConst.INSTITUTION_DESIGNATION,
            props: true,
            component: Designation,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.Restrictions,
            name: AESTRoutesConst.INSTITUTION_RESTRICTIONS,
            props: (route) => ({
              institutionId: Number.parseInt(
                route.params.institutionId as string,
              ),
            }),
            component: Restrictions,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
          {
            path: AppRoutes.Notes,
            name: AESTRoutesConst.INSTITUTION_NOTES,
            props: true,
            component: InstitutionNotes,
            meta: {
              clientType: ClientIdType.AEST,
            },
          },
        ],
      },
      {
        path: AppRoutes.PendingDesignations,
        name: AESTRoutesConst.PENDING_DESIGNATIONS,
        components: {
          default: PendingDesignations,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.DesignationAESTView,
        name: AESTRoutesConst.DESIGNATION_VIEW,
        components: {
          default: DesignationAESTView,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
        props: true,
      },
      {
        path: AppRoutes.AESTInstitutionProfileEdit,
        name: AESTRoutesConst.INSTITUTION_PROFILE_EDIT,
        props: true,
        component: ProfileEdit,
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.AESTInstitutionProfileCreate,
        name: AESTRoutesConst.INSTITUTION_PROFILE_CREATE,
        components: {
          default: ProfileCreate,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.CASInvoices,
        name: AESTRoutesConst.CAS_INVOICES,
        components: {
          default: CASInvoices,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.Reports,
        name: AESTRoutesConst.REPORTS,
        components: {
          default: Reports,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.BatchReassessment,
        name: AESTRoutesConst.BATCH_REASSESSMENT,
        components: {
          default: BatchReassessment,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.BatchReassessmentOutcome,
        name: AESTRoutesConst.BATCH_REASSESSMENT_OUTCOME,
        components: {
          default: BatchReassessmentOutcome,
          sidebar: AESTHomeSideBar,
        },
        props: {
          default: (route) => ({
            batchReassessmentId: Number.parseInt(
              route.params.batchReassessmentId as string,
            ),
          }),
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.BatchRestriction,
        name: AESTRoutesConst.BATCH_RESTRICTION,
        components: {
          default: BatchRestriction,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.BatchRestrictionOutcome,
        name: AESTRoutesConst.BATCH_RESTRICTION_OUTCOME,
        components: {
          default: BatchRestrictionOutcome,
          sidebar: AESTHomeSideBar,
        },
        props: {
          default: (route) => ({
            batchRestrictionId: Number.parseInt(
              route.params.batchRestrictionId as string,
            ),
          }),
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.DynamicFormEditor,
        name: AESTRoutesConst.DYNAMIC_FORM_EDITOR,
        components: {
          default: FormioEditor,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.StudentAccountApplications,
        name: AESTRoutesConst.STUDENT_ACCOUNT_APPLICATIONS,
        components: {
          default: StudentAccountApplications,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.StudentAccountApplicationsApproval,
        name: AESTRoutesConst.STUDENT_ACCOUNT_APPLICATIONS_APPROVAL,
        props: true,
        components: {
          default: StudentAccountApplicationsApproval,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.Exceptions,
        name: AESTRoutesConst.APPLICATION_EXCEPTIONS_PENDING,
        components: {
          default: StudentApplicationExceptions,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.LegacyChangeRequests,
        name: AESTRoutesConst.LEGACY_CHANGE_REQUESTS,
        components: {
          default: LegacyChangeRequests,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.LegacyStudentAppeals,
        name: AESTRoutesConst.LEGACY_STUDENT_APPEALS,
        components: {
          default: LegacyStudentAppeals,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.FormSubmissionPendingAppeals,
        name: AESTRoutesConst.STUDENT_FORM_SUBMISSION_PENDING_APPEALS,
        components: {
          default: StudentFormSubmissionPendingAppeals,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.FormSubmissionPendingForms,
        name: AESTRoutesConst.STUDENT_FORM_SUBMISSION_PENDING_FORMS,
        components: {
          default: StudentFormSubmissionPendingForms,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.ApplicationChangeRequests,
        name: AESTRoutesConst.APPLICATION_CHANGE_REQUESTS_PENDING,
        components: {
          default: ApplicationChangeRequests,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.OfferingChangeRequests,
        name: AESTRoutesConst.OFFERING_CHANGE_REQUESTS,
        components: {
          default: OfferingChangeRequests,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.ViewOfferingChangeRequest,
        name: AESTRoutesConst.OFFERING_CHANGE_REQUEST_VIEW,
        props: true,
        components: {
          default: ViewOfferingChangeRequest,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.PendingApplicationOfferingChangeRequests,
        name: AESTRoutesConst.REQUEST_CHANGE_OFFERINGS,
        components: {
          default: ViewPendingOfferingChangeRequests,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.PendingOfferings,
        name: AESTRoutesConst.PENDING_OFFERINGS,
        components: {
          default: ViewPendingOfferings,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.PendingPrograms,
        name: AESTRoutesConst.PENDING_PROGRAMS,
        components: {
          default: ViewPendingPrograms,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.PendingReturnedLoanEvents,
        name: AESTRoutesConst.PENDING_RETURNED_LOAN_EVENTS,
        components: {
          default: ViewPendingReturnedLoanEvents,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.ViewReturnedLoanEvents,
        name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENTS,
        components: {
          default: ViewReturnedLoanEvents,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.ReviewReturnedLoanEvent,
        name: AESTRoutesConst.REVIEW_RETURNED_LOAN_EVENT,
        props: {
          default: (route) => ({
            name: "View returned loan event",
            returnedLoanEventId: Number.parseInt(
              route.params.returnedLoanEventId as string,
            ),
            backTarget: {
              name: "Returned to government",
              to: { name: AESTRoutesConst.PENDING_RETURNED_LOAN_EVENTS },
            },
          }),
        },
        components: {
          default: ViewReturnedLoanEvent,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.ViewReturnedLoanEvent,
        name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENT,
        props: {
          default: (route) => ({
            name: "View returned loan event",
            returnedLoanEventId: Number.parseInt(
              route.params.returnedLoanEventId as string,
            ),
            backTarget: {
              name: "Event history",
              to: { name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENTS },
            },
          }),
        },
        components: {
          default: ViewReturnedLoanEvent,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.ViewReturnedLoanEventHistory,
        name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENT_HISTORY,
        props: {
          default: (route) => ({
            returnedLoanEventId: Number.parseInt(
              route.params.returnedLoanEventId as string,
            ),
            backTarget: {
              name: "Event history",
              to: { name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENTS },
            },
          }),
        },
        components: {
          default: ViewReturnedLoanEventHistory,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.EditReturnedLoanEvent,
        name: AESTRoutesConst.EDIT_RETURNED_LOAN_EVENT,
        props: {
          default: (route) => ({
            name: "Edit returned loan event",
            returnedLoanEventId: Number.parseInt(
              route.params.returnedLoanEventId as string,
            ),
            backTarget: {
              name: "Returned loan event history",
              to: { name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENT_HISTORY },
            },
          }),
        },
        components: {
          default: EditReturnedLoanEvent,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
      {
        path: AppRoutes.ViewReturnedLoanEventVersion,
        name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENT_VERSION,
        props: {
          default: (route) => ({
            returnedLoanEventId: Number.parseInt(
              route.params.returnedLoanEventId as string,
            ),
            currentVersionId: Number.parseInt(
              route.params.currentVersionId as string,
            ),
            name: "Returned loan event version",
            backTarget: {
              name: "Returned loan event history",
              to: {
                name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENT_HISTORY,
                params: {
                  returnedLoanEventId: Number.parseInt(
                    route.params.currentVersionId as string,
                  ),
                },
              },
            },
          }),
        },
        components: {
          default: ViewReturnedLoanEvent,
          sidebar: AESTHomeSideBar,
        },
        meta: {
          clientType: ClientIdType.AEST,
        },
      },
    ],
    beforeEnter: (to, _from, next) => {
      AuthService.shared
        .initialize(ClientIdType.AEST)
        .then(() => {
          const status = RouteHelper.getNavigationAuthStatus(
            ClientIdType.AEST,
            to.path,
          );
          switch (status) {
            case AuthStatus.Continue:
              next();
              break;
            case AuthStatus.RequiredLogin:
              next({
                name: AESTRoutesConst.LOGIN,
              });
              break;
            case AuthStatus.RedirectHome:
              next({
                name: AESTRoutesConst.AEST_DASHBOARD,
              });
              break;
            default:
              next({
                name: SharedRouteConst.FORBIDDEN_USER,
              });
          }
        })
        .catch((error: unknown) => {
          console.error(error);
          throw error;
        });
    },
  },
];

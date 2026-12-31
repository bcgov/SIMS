import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import {
  ApplicationEditStatus,
  ApplicationOfferingChangeRequest,
  ApplicationRestrictionBypass,
  CRAIncomeVerification,
  EducationProgram,
  FormSubmission,
  InstitutionLocation,
  Note,
  OfferingIntensity,
  PIRDeniedReason,
  RelationshipStatus,
  StudentScholasticStanding,
  SupportingUser,
  User,
} from ".";
import { ColumnNames, TableNames } from "../constant";
import { ApplicationStudentFile } from "./application-student-file.model";
import { ProgramInfoStatus } from "./program-info-status.type";
import { ApplicationStatus } from "./application-status.type";
import { ApplicationCancellationReason } from "./application-cancellation-reason.type";
import { RecordDataModel } from "./record.model";
import { Student } from "./student.model";
import { ProgramYear } from "./program-year.model";
import { StudentAssessment } from "./student-assessment.model";
import { ApplicationException } from "./application-exceptions.model";
import { YesNoOptions } from "@sims/test-utils";

export const APPLICATION_NUMBER_LENGTH = 10;
export const SIN_NUMBER_LENGTH = 9;

@Entity({ name: TableNames.Applications })
export class Application extends RecordDataModel {
  @PrimaryGeneratedColumn()
  id: number;
  /**
   * Dynamic data entered by the student while answering the
   * questions to apply for a loan/grant. This is one of
   * the main inputs to execute the assessment workflow.
   */
  @Column({
    name: "data",
    type: "jsonb",
    nullable: false,
  })
  data: ApplicationData;
  /**
   * Application number generated once the application is submitted.
   * Draft applications will not have this number associated until
   * they are submitted.
   */
  @Column({
    name: "application_number",
    length: APPLICATION_NUMBER_LENGTH,
  })
  applicationNumber: string;
  /**
   * Offering intensity of the application.
   */
  @Column({
    name: "offering_intensity",
    type: "enum",
    enum: OfferingIntensity,
    enumName: "OfferingIntensity",
    nullable: false,
  })
  offeringIntensity: OfferingIntensity;
  /**
   * Student associated with this application.
   */
  @OneToOne(() => Student, { eager: false, cascade: false })
  @JoinColumn({
    name: "student_id",
    referencedColumnName: ColumnNames.ID,
  })
  student: Student;
  /**
   * References the location related to the application
   * at the moment it was submitted by the student.
   * For applications that do not have an offering
   * defined yet (need a PIR) this is the way to figure
   * out what location must be processing the PIR.
   * Once the PIR is finished and an offering in present
   * on the sims.student_assessments table the location
   * should be retrieved directly from the offering id.
   */
  @ManyToOne(() => InstitutionLocation, { eager: false, cascade: true })
  @JoinColumn({
    name: "location_id",
    referencedColumnName: ColumnNames.ID,
  })
  location: InstitutionLocation;
  /**
   * References the program related to the application
   * at the moment it was submitted by the student.
   * For applications that do not have an offering
   * defined yet (need a PIR) this is the way to figure
   * out the related program.
   */
  @ManyToOne(() => EducationProgram, {
    eager: false,
    cascade: false,
  })
  @JoinColumn({
    name: "pir_education_program_id",
    referencedColumnName: ColumnNames.ID,
  })
  pirProgram?: EducationProgram;

  /**
   * References the program year related to the application.
   * This will be populated only when an active program year application is Submitted
   */
  @ManyToOne(() => ProgramYear, {
    eager: false,
    cascade: false,
  })
  @JoinColumn({
    name: "program_year_id",
    referencedColumnName: ColumnNames.ID,
  })
  programYear: ProgramYear;
  /**
   * Defines if the applications needs a PIR and keeps
   * the status of the PIR process.
   */
  @Column({
    name: "pir_status",
    type: "enum",
    enum: ProgramInfoStatus,
    enumName: "ProgramInfoStatus",
    nullable: true,
  })
  pirStatus?: ProgramInfoStatus;
  /**
   * List of all files currently associated with the application.
   */
  @OneToMany(
    () => ApplicationStudentFile,
    (applicationStudentFile) => applicationStudentFile.application,
    {
      eager: false,
      cascade: true,
      onDelete: "CASCADE",
    },
  )
  studentFiles: ApplicationStudentFile[];
  /**
   * Overall status of the application.
   */
  @Column({
    name: "application_status",
    type: "enum",
    enum: ApplicationStatus,
    enumName: "ApplicationStatus",
  })
  applicationStatus: ApplicationStatus;
  /**
   * Reason the application was cancelled.
   */
  @Column({
    name: "cancellation_reason",
    type: "enum",
    enum: ApplicationCancellationReason,
    enumName: "application_cancellation_reasons",
    nullable: true,
  })
  cancellationReason?: ApplicationCancellationReason;
  /**
   * Date and time that the status was updated.
   */
  @Column({
    name: "application_status_updated_on",
    nullable: false,
  })
  applicationStatusUpdatedOn: Date;
  /**
   * Reason why a Program Information Request (PIR) was denied.
   */
  @ManyToOne(() => PIRDeniedReason, {
    eager: false,
    cascade: false,
  })
  @JoinColumn({
    name: "pir_denied_id",
    referencedColumnName: ColumnNames.ID,
  })
  pirDeniedReasonId?: PIRDeniedReason;
  /**
   * Other reason why a Program Information Request (PIR) was denied.
   */
  @Column({
    name: "pir_denied_other_desc",
  })
  pirDeniedOtherDesc?: string;
  /**
   * Relationship status given by the student in the application.
   * This will be the relationship considered to be used while
   * generating e-Cert files.
   */
  @Column({
    name: "relationship_status",
    nullable: true,
  })
  relationshipStatus?: RelationshipStatus;
  /**
   * Student number given by the student in the application.
   */
  @Column({
    name: "student_number",
    nullable: true,
  })
  studentNumber?: string;
  /**
   * All assessments related to this application.
   * The first assessment will be created upon submission, so
   * draft applications do not have assessments associated with.
   */
  @OneToMany(
    () => StudentAssessment,
    (studentAssessment) => studentAssessment.application,
    {
      eager: false,
      cascade: true,
      nullable: true,
    },
  )
  studentAssessments?: StudentAssessment[];
  /**
   * Represents the assessment that holds the current information
   * for this application. The application could have many assessments
   * but only one should be considered as the 'current/active' at
   * one point in time.
   */
  @ManyToOne(() => StudentAssessment, {
    eager: false,
    cascade: ["insert", "update"],
    nullable: true,
  })
  @JoinColumn({
    name: "current_assessment_id",
    referencedColumnName: ColumnNames.ID,
  })
  currentAssessment?: StudentAssessment;
  /**
   * Represents the student assessment that is being processed currently.
   * Differently from the current_assessment column, which points to the
   * most recently created record, this column indicates the assessment
   * currently being processed.
   */
  @ManyToOne(() => StudentAssessment, {
    eager: false,
    cascade: ["update"],
    nullable: true,
  })
  @JoinColumn({
    name: "current_processing_assessment_id",
    referencedColumnName: ColumnNames.ID,
  })
  currentProcessingAssessment?: StudentAssessment;
  /**
   * All supporting users related to the application.
   * These users (parents/partner) will be created as needed during
   * the execution of the original assessment workflow processing.
   */
  @OneToMany(
    () => SupportingUser,
    (supportingUser) => supportingUser.application,
    {
      eager: false,
      cascade: false,
      nullable: true,
    },
  )
  supportingUsers?: SupportingUser[];
  /**
   * CRA income verifications associated with this application.
   * The records are created once the student submits the application
   * and the workflow is executed for the first time (Original Assessment)
   * and also when supporting users submits its data.
   */
  @OneToMany(
    () => CRAIncomeVerification,
    (craIncomeVerification) => craIncomeVerification.application,
    { eager: false, cascade: false, nullable: true },
  )
  craIncomeVerifications?: CRAIncomeVerification[];
  /**
   * Flag to represent when an application is archived.
   */
  @Column({
    name: "is_archived",
    nullable: false,
  })
  isArchived: boolean;
  /**
   * Possible application exception associated with this application,
   * for instance, when a file uploaded must be reviewed.
   */
  @ManyToOne(
    () => ApplicationException,
    (applicationException) => applicationException.application,
    {
      eager: false,
      cascade: false,
      nullable: true,
    },
  )
  @JoinColumn({
    name: "application_exception_id",
    referencedColumnName: ColumnNames.ID,
  })
  applicationException?: ApplicationException;
  /**
   * Application submitted date.
   */
  @Column({
    name: "submitted_date",
    type: "timestamptz",
    nullable: true,
  })
  submittedDate?: Date;
  /**
   * Scholastic standings changes associated with this application.
   */
  @OneToMany(
    () => StudentScholasticStanding,
    (studentScholasticStanding) => studentScholasticStanding.application,
    {
      eager: false,
      cascade: false,
      nullable: true,
    },
  )
  studentScholasticStandings?: StudentScholasticStanding[];
  /**
   * Application offering change request associated with this application.
   */
  @OneToMany(
    () => ApplicationOfferingChangeRequest,
    (applicationOfferingChangeRequest) =>
      applicationOfferingChangeRequest.application,
    {
      eager: false,
      cascade: false,
      nullable: true,
    },
  )
  applicationOfferingChangeRequest?: ApplicationOfferingChangeRequest[];
  /**
   * Restrictions bypasses that allow awards to be disbursed ignoring
   * restrictions at the student application level.
   */
  @OneToMany(
    () => ApplicationRestrictionBypass,
    (applicationRestrictionBypass) => applicationRestrictionBypass.application,
    {
      eager: false,
      cascade: false,
      nullable: true,
    },
  )
  restrictionBypasses?: ApplicationRestrictionBypass[];

  /**
   * The parent application from which the current application was created.
   */
  @ManyToOne(() => Application, { eager: false, nullable: true })
  @JoinColumn({
    name: "parent_application_id",
    referencedColumnName: ColumnNames.ID,
  })
  parentApplication?: Application;

  /**
   * The immediate previous application from which the current application was created.
   */
  @ManyToOne(() => Application, {
    eager: false,
    nullable: true,
    cascade: ["update"],
  })
  @JoinColumn({
    name: "preceding_application_id",
    referencedColumnName: ColumnNames.ID,
  })
  precedingApplication?: Application;

  /**
   * Status of the application related to possible editions that resulted in
   * different versions of the same application.
   */
  @Column({
    name: "application_edit_status",
    type: "enum",
    enum: ApplicationEditStatus,
    enumName: "ApplicationEditStatus",
  })
  applicationEditStatus: ApplicationEditStatus;

  /**
   * Last date and time when the edit status changed.
   */
  @Column({
    name: "application_edit_status_updated_on",
    type: "timestamptz",
  })
  applicationEditStatusUpdatedOn: Date;

  /**
   * User that changed the edit status last time.
   */
  @ManyToOne(() => User)
  @JoinColumn({
    name: "application_edit_status_updated_by",
    referencedColumnName: ColumnNames.ID,
  })
  applicationEditStatusUpdatedBy: User;

  /**
   * Note added by the Ministry while approving or declining the edited application.
   */
  @OneToOne(() => Note, { nullable: true })
  @JoinColumn({
    name: "application_edit_status_note_id",
    referencedColumnName: ColumnNames.ID,
  })
  applicationEditStatusNote?: Note;

  /**
   * Application versions that were created from this application
   * if the application is the parent application.
   */
  @OneToMany(
    () => Application,
    (versionApplication) => versionApplication.parentApplication,
    {
      nullable: false,
    },
  )
  versions: Application[];

  /**
   * Hash of the program information request (PIR) data.
   */
  @Column({
    name: "pir_hash",
    type: "char",
    nullable: true,
  })
  pirHash?: string;

  /**
   * Application that approved this PIR previously, if any.
   */
  @OneToOne(() => Application, { nullable: true })
  @JoinColumn({
    name: "pir_approval_reference_id",
    referencedColumnName: ColumnNames.ID,
  })
  pirApprovalReference?: Application;

  /**
   * Date when the PIR was assessed (completed or denied).
   */
  @Column({
    name: "pir_assessed_date",
    type: "timestamptz",
    nullable: true,
  })
  pirAssessedDate?: Date;

  /**
   * User who assessed the PIR.
   */
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({
    name: "pir_assessed_by",
    referencedColumnName: ColumnNames.ID,
  })
  pirAssessedBy?: User;

  /**
   * Form submissions associated with this application.
   */
  @OneToMany(
    () => FormSubmission,
    (formSubmission) => formSubmission.application,
    {
      nullable: false,
    },
  )
  formSubmissions: FormSubmission[];
}

/**
 * Represents the application dynamic data that in some way is used
 * by the API, hence not anymore dynamic and required to be present.
 * ! This is a subset of all possible properties that could be part
 * ! of the application data payload.
 */
export interface ApplicationData {
  /**
   * The workflow name is defined in the form data to allow, for instance,
   * different program years to call different assessment workflows.
   * For instance, the assessment workflow for the program year 2020/21
   * can be called assessment_v1 and the same for for 2021/22 can be called
   * assessment_v2.
   */
  workflowName: string;
  /**
   * Program year start date.
   */
  programYearStartDate?: string;
  /**
   * Program year end date.
   */
  programYearEndDate?: string;
  /**
   * While submitting a Student Application it is possible that the student
   * did not find the program in the list. In this situation the student will
   * provide the name that he would be looking for and the API need this value
   * to be returned sometimes before the PIR (Program Info Request) is completed.
   */
  programName?: string;
  /**
   * While submitting a Student Application it is possible that the student
   * did not find the program in the list. In this situation the student will
   * provide the description that he would be looking for and the API need this value
   * to be returned sometimes before the PIR (Program Info Request) is completed.
   */
  programDescription?: string;
  /**
   * Study start date provided by the student when the desired option was not found.
   */
  studystartDate?: string;
  /**
   * Study end date provided by the student when the desired option was not found.
   */
  studyendDate?: string;
  /**
   * Defines if the Student will take a full-time or part-time course.
   */
  howWillYouBeAttendingTheProgram?: OfferingIntensity;
  /**
   * Offering id selected by the student.
   */
  selectedOffering?: number;
  /**
   * Offering start date.
   */
  selectedOfferingDate?: string;
  /**
   * Offering end date.
   */
  selectedOfferingEndDate?: string;
  /**
   * Relationship status declared by the student.
   */
  relationshipStatus?: RelationshipStatus;
  /**
   * Student number.
   */
  studentNumber?: string;
  /**
   * Program id selected by the student.
   */
  selectedProgram?: number;
  /**
   * Location id selected by the student.
   */
  selectedLocation?: number;
  /**
   * Course Details is present only for Part Time course intensity.
   */
  courseDetails?: CourseDetails[];
  /**
   * Application PD/PPD Status.
   */
  applicationPDPPDStatus?: YesNoOptions;
  /**
   * Indigenous person status.
   */
  indigenousStatus?: string;
  /**
   * Citizenship Status.
   */
  citizenship?: string;
  /**
   * Youth in care.
   */
  youthInCare?: string;
  /**
   * Custody of child welfare.
   */
  custodyOfChildWelfare?: string;
  /**
   * Dependant Status.
   */
  dependantstatus?: string;
  /**
   * Dependant details.
   */
  dependants?: unknown[];
  /**
   *
   * Indicates if the application is submitted for change request.
   */
  isChangeRequestApplication?: boolean;
  /**
   * Program properties that are required to be copied during the change request.
   */
  programPersistentProperties?: string[];
  /**
   * Student restriction codes.
   */
  restrictions?: string[];
}

/**
 * Course details is populated when the offering intensity is Part Time.
 * This contains the course code, name the start and the end date.
 */
export interface CourseDetails {
  courseName: string;
  courseCode: string;
  courseStartDate: string;
  courseEndDate: string;
}

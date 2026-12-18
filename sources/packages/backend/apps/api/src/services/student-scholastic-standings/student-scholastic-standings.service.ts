import { Injectable } from "@nestjs/common";
import { DataSource, EntityManager } from "typeorm";
import {
  RecordDataModelService,
  StudentScholasticStanding,
  Application,
  AssessmentTriggerType,
  EducationProgramOffering,
  OfferingIntensity,
  OfferingTypes,
  StudentAssessment,
  StudentRestriction,
  User,
  StudentScholasticStandingChangeType,
  StudentAppeal,
  FormSubmission,
  NoteType,
} from "@sims/sims-db";
import {
  ScholasticStanding,
  ScholasticStandingSummary,
  ScholasticStandingSummaryDetails,
} from "./student-scholastic-standings.models";
import { StudentRestrictionService } from "../restriction/student-restriction.service";
import {
  PART_TIME_WITHDRAWAL_RESTRICTIONS,
  SCHOLASTIC_STANDING_MINIMUM_UNSUCCESSFUL_WEEKS,
} from "../../utilities";
import {
  NoteSharedService,
  NotificationActionsService,
  RestrictionCode,
  SFASIndividualService,
  StudentRestrictionSharedService,
} from "@sims/services";
import { EducationProgramOfferingService } from "../education-program-offering/education-program-offering.service";
import {
  APPLICATION_NOT_FOUND,
  ApplicationService,
} from "../application/application.service";
import { FormService } from "../form/form.service";
import { FormNames } from "../form/constants";
import { CustomNamedError } from "@sims/utilities";
import {
  APPLICATION_CHANGE_NOT_ELIGIBLE,
  INVALID_UNSUCCESSFUL_COMPLETION_WEEKS,
  SCHOLASTIC_STANDING_INVALID_SUBMISSION,
} from "../../constants";

/**
 * Scholastic standing restrictions that are applied to the student
 * when a scholastic standing is submitted and the student already had
 * previous scholastic standing restrictions applied.
 */
const SCHOLASTIC_ESCALATION_RESTRICTIONS = [
  RestrictionCode.SSR,
  RestrictionCode.SSRN,
];
/**
 * Full-time scholastic standing change types that will
 * apply restrictions to the student.
 */
const SCHOLASTIC_RESTRICTION_TYPES_FULL_TIME = [
  StudentScholasticStandingChangeType.StudentDidNotCompleteProgram,
  StudentScholasticStandingChangeType.StudentWithdrewFromProgram,
];

/**
 * Manages the student scholastic standings related operations.
 */
@Injectable()
export class StudentScholasticStandingsService extends RecordDataModelService<StudentScholasticStanding> {
  constructor(
    private readonly dataSource: DataSource,
    private readonly studentRestrictionService: StudentRestrictionService,
    private readonly notificationActionsService: NotificationActionsService,
    private readonly studentRestrictionSharedService: StudentRestrictionSharedService,
    private readonly sfasIndividualService: SFASIndividualService,
    private readonly noteSharedService: NoteSharedService,
    private readonly applicationService: ApplicationService,
    private readonly formService: FormService,
  ) {
    super(dataSource.getRepository(StudentScholasticStanding));
  }

  /**
   * Validate and save a scholastic standing change, creating a new assessment when applicable.
   * The entire process is executed in a transaction holding a lock on the application to
   * ensure no concurrent application operations (e.g. another scholastic standing or a
   * reassessment) happen while the change is being validated and saved.
   * @param applicationId application id.
   * @param scholasticStandingData scholastic standing data to be validated and saved.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param options save options.
   * - `locationId` when provided, restricts the application to the given location.
   * - `note` when provided, creates a student note of type application
   * with the reason for the change (e.g., when the change is reported by the Ministry).
   * @returns Student scholastic standing.
   */
  async saveScholasticStanding(
    applicationId: number,
    scholasticStandingData: ScholasticStanding,
    auditUserId: number,
    options?: { locationId?: number; note?: string },
  ): Promise<StudentScholasticStanding> {
    return this.dataSource.transaction(async (transactionalEntityManager) => {
      // Prevents other changes in the application while the
      // scholastic standing change is being validated and saved.
      await this.applicationService.getApplicationLock(
        transactionalEntityManager,
        applicationId,
      );
      const { application, scholasticStanding } =
        await this.validateScholasticStanding(
          applicationId,
          scholasticStandingData,
          transactionalEntityManager,
          { locationId: options?.locationId },
        );
      return this.saveScholasticStandingCreateReassessment(
        auditUserId,
        application,
        scholasticStanding,
        transactionalEntityManager,
        { note: options?.note },
      );
    });
  }

  /**
   * Validate a scholastic standing change to be saved, ensuring the application is active
   * and not archived and the submitted data is valid as per the form.io dry run.
   * The same validations are applied regardless of the client reporting the change
   * (institution or Ministry).
   * @param applicationId application id.
   * @param scholasticStandingData scholastic standing data to be validated.
   * @param entityManager entity manager of the transaction that holds the lock on the application.
   * @param options validation options.
   * - `locationId` when provided, restricts the application to the given location.
   * @returns the active application and the validated scholastic standing data.
   */
  private async validateScholasticStanding(
    applicationId: number,
    scholasticStandingData: ScholasticStanding,
    entityManager: EntityManager,
    options?: { locationId?: number },
  ): Promise<{
    application: Application;
    scholasticStanding: ScholasticStanding;
  }> {
    const application = await this.applicationService.getActiveApplication(
      applicationId,
      { locationId: options?.locationId, entityManager },
    );
    if (!application) {
      throw new CustomNamedError(
        "Application Not found or invalid current assessment or offering or application status.",
        APPLICATION_NOT_FOUND,
      );
    }
    if (application.isArchived) {
      throw new CustomNamedError(
        "This application is no longer eligible to request changes.",
        APPLICATION_CHANGE_NOT_ELIGIBLE,
      );
    }
    // The study period dates are required by the form.io validations.
    const offering = application.currentAssessment.offering;
    const submissionResult =
      await this.formService.dryRunSubmission<ScholasticStanding>(
        FormNames.ReportScholasticStandingChange,
        {
          ...scholasticStandingData,
          studyStartDate: offering.studyStartDate,
          studyEndDate: offering.studyEndDate,
        },
      );
    if (!submissionResult.valid) {
      throw new CustomNamedError(
        "Invalid submission.",
        SCHOLASTIC_STANDING_INVALID_SUBMISSION,
      );
    }
    const totalOfferingWeeks = Math.ceil(offering.studyBreaks.totalDays / 7);
    // Unsuccessful completion weeks is part of scholastic standing type "Student did not complete program" only.
    // Validate that the number of unsuccessful weeks is not greater than the total offering weeks.
    if (
      submissionResult.data.data.scholasticStandingChangeType ===
        StudentScholasticStandingChangeType.StudentDidNotCompleteProgram &&
      submissionResult.data.data.numberOfUnsuccessfulWeeks > totalOfferingWeeks
    ) {
      throw new CustomNamedError(
        "Number of unsuccessful weeks cannot exceed the number of offering weeks.",
        INVALID_UNSUCCESSFUL_COMPLETION_WEEKS,
      );
    }
    return { application, scholasticStanding: submissionResult.data.data };
  }

  /**
   * Save scholastic standing and create new assessment
   * for an application.
   * This method must be executed within a transaction that holds a lock on the
   * application to prevent concurrent operations from changing the application
   * while the scholastic standing change is being saved.
   * @param auditUserId user that should be considered the one that is
   * causing the changes.
   * @param application application object.
   * @param scholasticStandingData scholastic standing data to be saved.
   * @param transactionalEntityManager entity manager of the transaction that
   * holds the lock on the application.
   * @param options save options.
   * - `note` when provided, creates a student note of type application
   * with the reason for the change (e.g., when the change is reported by the Ministry).
   * @returns Student scholastic standing.
   */
  private async saveScholasticStandingCreateReassessment(
    auditUserId: number,
    application: Application,
    scholasticStandingData: ScholasticStanding,
    transactionalEntityManager: EntityManager,
    options?: { note?: string },
  ): Promise<StudentScholasticStanding> {
    const now = new Date();
    const auditUser = { id: auditUserId } as User;

    // Get existing offering.
    const existingOffering = await transactionalEntityManager
      .getRepository(EducationProgramOffering)
      .createQueryBuilder("offering")
      .select([
        "offering",
        "educationProgram.id",
        "institutionLocation.id",
        "parentOffering.id",
      ])
      .where("offering.id = :offeringId", {
        offeringId: application.currentAssessment.offering.id,
      })
      .innerJoin("offering.educationProgram", "educationProgram")
      .innerJoin("offering.institutionLocation", "institutionLocation")
      .innerJoin("offering.parentOffering", "parentOffering")
      .getOne();

    // Check for restrictions and apply if any.
    const studentRestrictions = await this.getScholasticStandingRestrictions(
      scholasticStandingData,
      existingOffering.offeringIntensity,
      application.student.id,
      auditUserId,
      application.id,
    );
    let createdRestrictions: StudentRestriction[];
    if (studentRestrictions.length) {
      // Used later to send the notification at the end of the process.
      createdRestrictions = await transactionalEntityManager
        .getRepository(StudentRestriction)
        .save(studentRestrictions);
    }

    // Create StudentScholasticStanding.
    const scholasticStanding = new StudentScholasticStanding();
    scholasticStanding.changeType =
      scholasticStandingData.scholasticStandingChangeType;
    scholasticStanding.application = { id: application.id } as Application;
    scholasticStanding.submittedData = scholasticStandingData;
    scholasticStanding.submittedDate = now;
    scholasticStanding.submittedBy = auditUser;
    scholasticStanding.creator = auditUser;
    scholasticStanding.createdAt = now;

    // Reference offering id.
    scholasticStanding.referenceOffering = existingOffering;

    if (
      scholasticStandingData.scholasticStandingChangeType !==
      StudentScholasticStandingChangeType.StudentDidNotCompleteProgram
    ) {
      // If not unsuccessful weeks, then clone new offering and create re-assessment.
      const offering: EducationProgramOffering = { ...existingOffering };

      // Assigning id and audit fields as undefined, so that when its saved its considered as a new EducationProgramOffering object.
      offering.id = undefined;
      offering.modifier = undefined;
      offering.updatedAt = undefined;
      offering.creator = auditUser;
      offering.createdAt = now;
      offering.submittedBy = auditUser;

      const newStudyEndDate =
        scholasticStandingData.dateOfChange ??
        scholasticStandingData.dateOfCompletion ??
        scholasticStandingData.dateOfWithdrawal;

      offering.studyEndDate = newStudyEndDate;

      offering.actualTuitionCosts =
        scholasticStandingData.tuition ?? existingOffering.actualTuitionCosts;
      offering.programRelatedCosts =
        scholasticStandingData.booksAndSupplies ??
        existingOffering.programRelatedCosts;
      offering.mandatoryFees =
        scholasticStandingData.mandatoryFees ?? existingOffering.mandatoryFees;
      offering.exceptionalExpenses =
        scholasticStandingData.exceptionalCosts ??
        existingOffering.exceptionalExpenses;

      offering.offeringType = OfferingTypes.ScholasticStanding;
      if (offering.studyBreaks?.studyBreaks) {
        // Study Breaks calculation.
        const adjustedStudyBreak =
          EducationProgramOfferingService.adjustStudyBreaks(
            offering.studyBreaks.studyBreaks,
            offering.studyEndDate,
          );
        // Assigning newly adjusted study breaks to the offering.
        offering.studyBreaks = {
          ...offering.studyBreaks,
          studyBreaks: adjustedStudyBreak,
        };
      }
      const calculatedBreaks =
        EducationProgramOfferingService.getCalculatedStudyBreaksAndWeeks({
          studyEndDate: offering.studyEndDate,
          studyStartDate: offering.studyStartDate,
          studyBreaks: offering.studyBreaks.studyBreaks,
        });
      offering.studyBreaks =
        EducationProgramOfferingService.assignStudyBreaks(calculatedBreaks);
      // Save new offering.
      const savedOffering = await transactionalEntityManager
        .getRepository(EducationProgramOffering)
        .save(offering);

      // Create the new assessment to be processed.
      scholasticStanding.studentAssessment = {
        application: { id: application.id } as Application,
        triggerType: AssessmentTriggerType.ScholasticStandingChange,
        creator: auditUser,
        createdAt: now,
        submittedBy: auditUser,
        submittedDate: now,
        offering: { id: savedOffering.id } as EducationProgramOffering,
      } as StudentAssessment;
      // Update the student appeal record for the student assessment if it exists.
      if (application.currentAssessment.studentAppeal) {
        scholasticStanding.studentAssessment.studentAppeal = {
          id: application.currentAssessment.studentAppeal.id,
        } as StudentAppeal;
      }
      // Update the form submission record for the student assessment if it exists.
      if (application.currentAssessment.formSubmission) {
        scholasticStanding.studentAssessment.formSubmission = {
          id: application.currentAssessment.formSubmission.id,
        } as FormSubmission;
      }
    } else {
      // If unsuccessful weeks, then add to the column.
      // * No cloning of offering and re-assessment is required in this scenario.
      scholasticStanding.unsuccessfulWeeks =
        scholasticStandingData.numberOfUnsuccessfulWeeks;
    }

    const studentScholasticStanding = await transactionalEntityManager
      .getRepository(StudentScholasticStanding)
      .save(scholasticStanding);

    // Update the application audit fields and, when a reassessment was created,
    // set the new current assessment and archive the application.
    await transactionalEntityManager.getRepository(Application).update(
      { id: application.id },
      scholasticStanding.studentAssessment
        ? {
            modifier: auditUser,
            updatedAt: now,
            currentAssessment: {
              id: scholasticStanding.studentAssessment.id,
            } as StudentAssessment,
            // Set archive to true only when the scholastic standing change type is not 'Student did not complete program'.
            isArchived: true,
          }
        : { modifier: auditUser, updatedAt: now },
    );

    if (options?.note) {
      // Create the student note with the reason for the change.
      await this.noteSharedService.createStudentNote(
        application.student.id,
        NoteType.Application,
        options.note,
        auditUserId,
        transactionalEntityManager,
      );
    }

    // Case a restriction was created, send a notification to the student.
    // Left as the last step to ensure that everything else was processed with
    // success and the notification will not be generated otherwise.
    if (createdRestrictions?.length) {
      const restrictionIds = createdRestrictions.map(
        (createdRestriction) => createdRestriction.id,
      );
      await this.studentRestrictionSharedService.createNotifications(
        restrictionIds,
        auditUserId,
        transactionalEntityManager,
      );
    }

    // Create a student notification when institution reports a change.
    await this.notificationActionsService.saveInstitutionReportChangeNotification(
      {
        givenNames: application.student.user.firstName,
        lastName: application.student.user.lastName,
        toAddress: application.student.user.email,
        userId: application.student.user.id,
      },
      auditUserId,
      transactionalEntityManager,
    );

    return studentScholasticStanding;
  }

  /**
   * Process the payload data and checks for certain restriction,
   * and add new restrictions, if required.
   * @param scholasticStandingData scholastic standing data.
   * @param offeringIntensity offering intensity.
   * @param studentId student id.
   * @param auditUserId user that should be considered the one that is
   * causing the changes.
   * @param applicationId application id.
   * @returns new student restriction(s), that need to be saved.
   */
  async getScholasticStandingRestrictions(
    scholasticStandingData: ScholasticStanding,
    offeringIntensity: OfferingIntensity,
    studentId: number,
    auditUserId: number,
    applicationId: number,
  ): Promise<StudentRestriction[]> {
    if (offeringIntensity === OfferingIntensity.fullTime) {
      return this.getFullTimeStudentRestrictions(
        scholasticStandingData,
        studentId,
        auditUserId,
        applicationId,
      );
    }
    if (offeringIntensity === OfferingIntensity.partTime) {
      return this.getPartTimeStudentRestrictions(
        scholasticStandingData,
        studentId,
        auditUserId,
        applicationId,
      );
    }
  }

  /**
   * Get full-time related restrictions for scholastic standing.
   * Evaluates the scholastic standing change type and
   * creates the appropriate restrictions based on the type.
   * If the scholastic standing change type is not related to withdrawal
   * or unsuccessful completion, then no restrictions are created.
   * Once SSR or SSRN are present in the student account, any of the
   * above mentioned restrictions will create a new SSRN restriction
   * (if one is not present or active yet).
   * 'Student withdrew from program' will always create a new WTHD restriction.
   * @param scholasticStandingData scholastic standing data.
   * @param studentId student id.
   * @param auditUserId user that should be considered the one that is
   * causing the changes.
   * @param applicationId application id.
   * @returns new student restriction(s), that need to be saved.
   */
  private async getFullTimeStudentRestrictions(
    scholasticStandingData: ScholasticStanding,
    studentId: number,
    auditUserId: number,
    applicationId: number,
  ): Promise<StudentRestriction[]> {
    const newRestrictions: StudentRestriction[] = [];
    if (
      !SCHOLASTIC_RESTRICTION_TYPES_FULL_TIME.includes(
        scholasticStandingData.scholasticStandingChangeType,
      )
    ) {
      // If the scholastic standing change type is not related to withdrawal
      // or unsuccessful completion then no restrictions are required.
      return newRestrictions;
    }
    // Get all existing restrictions for the student that potentially will be required
    // to determine the new restriction(s) to be created.
    const existingRestrictions =
      await this.studentRestrictionService.getRestrictionByCodes(studentId, [
        RestrictionCode.SSR,
        RestrictionCode.SSRN,
        RestrictionCode.WTHD,
      ]);
    const hasEscalationRestrictions = existingRestrictions.some(
      (studentRestriction) =>
        SCHOLASTIC_ESCALATION_RESTRICTIONS.includes(
          studentRestriction.restriction.restrictionCode as RestrictionCode,
        ),
    );
    // Check for SSR and SSRN pre-existing restrictions.
    if (hasEscalationRestrictions) {
      // A SSRN needs to be created if an active one does not exist.
      const hasActiveSSRN = existingRestrictions.some(
        (studentRestriction) =>
          studentRestriction.restriction.restrictionCode ===
            RestrictionCode.SSRN && studentRestriction.isActive,
      );
      if (!hasActiveSSRN) {
        const ssrnRestriction =
          await this.studentRestrictionSharedService.createRestrictionToSave(
            studentId,
            RestrictionCode.SSRN,
            auditUserId,
            applicationId,
          );
        newRestrictions.push(ssrnRestriction);
      }
    } else if (
      scholasticStandingData.scholasticStandingChangeType ===
      StudentScholasticStandingChangeType.StudentDidNotCompleteProgram
    ) {
      // Only check for SSR if SSR or SSRN are not present.
      if (!scholasticStandingData.numberOfUnsuccessfulWeeks) {
        throw new Error("Number of unsuccessful weeks is empty.");
      }
      const {
        fullTimeUnsuccessfulCompletionWeeks: totalExistingUnsuccessfulWeeks,
      } = await this.getScholasticStandingSummary(studentId);
      // When total number of unsuccessful weeks hits minimum 68, add SSR restriction.
      if (
        totalExistingUnsuccessfulWeeks +
          scholasticStandingData.numberOfUnsuccessfulWeeks >=
        SCHOLASTIC_STANDING_MINIMUM_UNSUCCESSFUL_WEEKS
      ) {
        const ssrRestriction =
          await this.studentRestrictionSharedService.createRestrictionToSave(
            studentId,
            RestrictionCode.SSR,
            auditUserId,
            applicationId,
          );
        newRestrictions.push(ssrRestriction);
        return newRestrictions;
      }
    }
    if (
      scholasticStandingData.scholasticStandingChangeType ===
      StudentScholasticStandingChangeType.StudentWithdrewFromProgram
    ) {
      // Check for "WTHD" restriction since it affects SSR/SSRN creation.
      const hasActiveWTHD = existingRestrictions.some(
        (studentRestriction) =>
          studentRestriction.restriction.restrictionCode ===
            RestrictionCode.WTHD && studentRestriction.isActive,
      );
      // Check if an SSR or SSRN was created for the student.
      const createdSSROrSSRN = newRestrictions.some((studentRestriction) =>
        SCHOLASTIC_ESCALATION_RESTRICTIONS.includes(
          studentRestriction.restriction.restrictionCode as RestrictionCode,
        ),
      );
      if (hasActiveWTHD && !createdSSROrSSRN) {
        // If the student does not have SSR or SSRN restriction created yet and there was
        // already an active WTHD, then create a new SSR restriction.
        const ssrRestriction =
          await this.studentRestrictionSharedService.createRestrictionToSave(
            studentId,
            RestrictionCode.SSR,
            auditUserId,
            applicationId,
          );
        newRestrictions.push(ssrRestriction);
      }
      // Always create a new "WTHD" restriction.
      const wthdRestriction =
        await this.studentRestrictionSharedService.createRestrictionToSave(
          studentId,
          RestrictionCode.WTHD,
          auditUserId,
          applicationId,
        );
      newRestrictions.push(wthdRestriction);
    }
    return newRestrictions;
  }

  /**
   * Get part time related restrictions for scholastic standing.
   * When institution report Withdrawal OR unsuccessful for a PT course application,
   * add PTSSR restriction to student.
   * If a ministry user resolves the PTSSR restriction, and new withdrawal/unsuccessful
   * is reported, re add the above restrictions.
   * * If an active PTSSR restriction exists already for the student and the student withdrawal
   * * again or or unsuccessful weeks is reported again, then add another PTSSR restriction.
   * @param scholasticStandingData scholastic standing data.
   * @param studentId student id.
   * @param auditUserId user that should be considered the one that is
   * causing the changes.
   * @param applicationId application id.
   * @returns new student restriction(s), that need to be saved.
   */
  private async getPartTimeStudentRestrictions(
    scholasticStandingData: ScholasticStanding,
    studentId: number,
    auditUserId: number,
    applicationId: number,
  ): Promise<StudentRestriction[]> {
    // If the scholastic standing change type does not create restrictions then return empty array.
    if (
      ![
        StudentScholasticStandingChangeType.StudentDidNotCompleteProgram,
        StudentScholasticStandingChangeType.StudentWithdrewFromProgram,
      ].includes(scholasticStandingData.scholasticStandingChangeType)
    ) {
      return [];
    }
    // Create an array to hold the restriction promises.
    const restrictionCodes =
      scholasticStandingData.scholasticStandingChangeType ===
      StudentScholasticStandingChangeType.StudentWithdrewFromProgram
        ? PART_TIME_WITHDRAWAL_RESTRICTIONS
        : [RestrictionCode.PTSSR];
    const restrictionPromises = restrictionCodes.map((restrictionCode) =>
      this.studentRestrictionSharedService.createRestrictionToSave(
        studentId,
        restrictionCode,
        auditUserId,
        applicationId,
      ),
    );
    const restrictions = await Promise.all(restrictionPromises);
    return restrictions;
  }

  /**
   * Get unsuccessful scholastic standings of a student application.
   * @param applicationId application id.
   * @param studentId student id.
   * @return student scholastic standing.
   */
  async getUnsuccessfulScholasticStandings(
    applicationId: number,
    studentId?: number,
  ): Promise<StudentScholasticStanding[]> {
    const unsuccessfulScholasticStandings = this.repo
      .createQueryBuilder("studentScholasticStanding")
      .select([
        "studentScholasticStanding.id",
        "studentScholasticStanding.submittedDate",
        "studentScholasticStanding.changeType",
        "studentScholasticStanding.reversalDate",
      ])
      .innerJoin("studentScholasticStanding.application", "application")
      .where("application.id = :applicationId", { applicationId })
      .andWhere("studentScholasticStanding.unsuccessfulWeeks IS NOT NULL");

    if (studentId) {
      unsuccessfulScholasticStandings
        .innerJoin("application.student", "student")
        .andWhere("student.id = :studentId", { studentId });
    }

    return unsuccessfulScholasticStandings.getMany();
  }

  /**
   * Get scholastic standing submitted details.
   * @param scholasticStandingId scholastic standing id.
   * @param options options for the scholastic standing details.
   * - `studentId` student id to retrieve the scholastic standing details.
   * - `locationIds` location ids to filter the scholastic standing.
   * @return student scholastic standing.
   */
  async getScholasticStanding(
    scholasticStandingId: number,
    options?: {
      studentId?: number;
      locationIds?: number[];
    },
  ): Promise<StudentScholasticStanding> {
    const studentScholasticStanding = this.repo
      .createQueryBuilder("studentScholasticStanding")
      .select([
        "studentScholasticStanding.id",
        "studentScholasticStanding.submittedData",
        "studentScholasticStanding.reversalDate",
        "nonPunitiveFormSubmissionItem.id",
        "application.applicationStatus",
        "application.applicationNumber",
        "offering.offeringIntensity",
        "offering.studyStartDate",
        "offering.studyEndDate",
        "institutionLocation.name",
        "student.id",
        "application.id",
        "currentAssessment.id",
        "currentAssessment.triggerType",
        "user.firstName",
        "user.lastName",
        "offering.name",
        "educationProgram.description",
        "educationProgram.name",
        "educationProgram.credentialType",
        "educationProgram.deliveredOnline",
        "educationProgram.deliveredOnSite",
        "offering.offeringDelivered",
        "offering.studyBreaks",
        "offering.actualTuitionCosts",
        "offering.programRelatedCosts",
        "offering.mandatoryFees",
        "offering.exceptionalExpenses",
      ])
      .innerJoin("studentScholasticStanding.referenceOffering", "offering")
      .innerJoin("offering.institutionLocation", "institutionLocation")
      .innerJoin("offering.educationProgram", "educationProgram")
      .innerJoin("studentScholasticStanding.application", "application")
      .innerJoin("application.currentAssessment", "currentAssessment")
      .innerJoin("application.student", "student")
      .innerJoin("student.user", "user")
      .leftJoin(
        "studentScholasticStanding.nonPunitiveFormSubmissionItem",
        "nonPunitiveFormSubmissionItem",
      )
      .where("studentScholasticStanding.id = :scholasticStandingId", {
        scholasticStandingId,
      });
    if (options?.studentId) {
      studentScholasticStanding.andWhere("student.id = :studentId", {
        studentId: options.studentId,
      });
    }
    if (options?.locationIds && options?.locationIds.length > 0) {
      studentScholasticStanding.andWhere(
        "institutionLocation.id IN (:...locationIds)",
        {
          locationIds: options.locationIds,
        },
      );
    }
    return studentScholasticStanding.getOne();
  }

  /**
   * Get scholastic standing unsuccessful completion weeks summary details.
   * @param studentId student id to retrieve the scholastic standing summary details.
   * @return student scholastic standing unsuccessful completion weeks summary details.
   */
  async getScholasticStandingSummary(
    studentId: number,
  ): Promise<ScholasticStandingSummaryDetails> {
    const scholasticStandingSummaryPromise = this.repo
      .createQueryBuilder("studentScholasticStanding")
      .select(
        "SUM(studentScholasticStanding.unsuccessfulWeeks)::int",
        "totalUnsuccessfulWeeks",
      )
      .addSelect("application.offeringIntensity", "offeringIntensity")
      .innerJoin("studentScholasticStanding.application", "application")
      .innerJoin("application.student", "student")
      // Only consider scholastic standings that were not reversed.
      .where("studentScholasticStanding.reversalDate IS NULL")
      .andWhere("student.id = :studentId", {
        studentId,
      })
      .groupBy("application.offeringIntensity")
      .getRawMany<ScholasticStandingSummary>();
    const sfasUnsuccessfulCompletionWeeksPromise =
      this.sfasIndividualService.getSFASTotalUnsuccessfulCompletionWeeks(
        studentId,
      );
    const [scholasticStandingSummary, sfasUnsuccessfulCompletionWeeks] =
      await Promise.all([
        scholasticStandingSummaryPromise,
        sfasUnsuccessfulCompletionWeeksPromise,
      ]);
    const scholasticStandingSummaryPartTime = scholasticStandingSummary.find(
      (summary) => summary.offeringIntensity === OfferingIntensity.partTime,
    );
    const scholasticStandingSummaryFullTime = scholasticStandingSummary.find(
      (summary) => summary.offeringIntensity === OfferingIntensity.fullTime,
    );
    return {
      partTimeUnsuccessfulCompletionWeeks:
        scholasticStandingSummaryPartTime?.totalUnsuccessfulWeeks ?? 0,
      fullTimeUnsuccessfulCompletionWeeks:
        sfasUnsuccessfulCompletionWeeks +
        (scholasticStandingSummaryFullTime?.totalUnsuccessfulWeeks ?? 0),
    };
  }

  /**
   * Get scholastic standing details for a student.
   * @param studentId student id to retrieve scholastic standing details.
   * @returns scholastic standing details for the student.
   */
  async getScholasticStandings(
    studentId: number,
  ): Promise<StudentScholasticStanding[]> {
    return this.repo.find({
      select: {
        id: true,
        submittedDate: true,
        changeType: true,
        reversalDate: true,
        submittedData: true,
        nonPunitiveFormSubmissionItem: {
          id: true,
        },
        application: {
          id: true,
          applicationNumber: true,
        },
      },
      relations: {
        application: true,
        nonPunitiveFormSubmissionItem: true,
      },
      where: {
        application: {
          student: {
            id: studentId,
          },
        },
      },
      order: {
        submittedDate: "DESC",
      },
    });
  }
}

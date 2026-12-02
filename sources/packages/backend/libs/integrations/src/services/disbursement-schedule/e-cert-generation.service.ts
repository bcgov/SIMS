import { Injectable } from "@nestjs/common";
import { DISBURSEMENT_FILE_GENERATION_ANTICIPATION_DAYS } from "../../constants";
import { addDays, getISODateOnlyString } from "@sims/utilities";
import { EntityManager, Repository } from "typeorm";
import {
  ApplicationStatus,
  DisbursementSchedule,
  OfferingIntensity,
  DisbursementScheduleStatus,
  Application,
  StudentRestriction,
  COEStatus,
  StudentAssessment,
} from "@sims/sims-db";
import { InjectRepository } from "@nestjs/typeorm";
import {
  ApplicationActiveRestrictionBypass,
  DisabilityDetails,
  EligibleECertDisbursement,
  InstitutionActiveRestriction,
  ModifiedIndependentDetails,
  StudentActiveRestriction,
  mapInstitutionActiveRestrictions,
  mapStudentActiveRestrictions,
} from "./disbursement-schedule.models";
import { ConfigService } from "@sims/utilities/config";

interface GroupedStudentActiveRestrictions {
  [studentId: number]: StudentActiveRestriction[];
}

/**
 * Manages all the preparation of the disbursements data needed to
 * generate the e-Cert. Check and execute possible overawards deductions
 * and calculate the awards effective values to be used to generate the e-Cert.
 * All methods are prepared to be executed on a single transaction.
 */
@Injectable()
export class ECertGenerationService {
  constructor(
    @InjectRepository(Application)
    private readonly applicationRepo: Repository<Application>,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Get eligible disbursements that must have calculations executed prior
   * to be part of an e-Cert. The data returned will contain the disbursement
   * entity model to be updated and all supporting information needed to
   * execute all calculations steps.
   * @param options query options.
   * - `offeringIntensity`: offering intensity to retrieve the disbursements.
   * - `applicationIds`: restricts the query to specific applications.
   * - `checkDisbursementMinDate`: check only for disbursements that are close
   * to the date to be disbursed and can already be part of an e-Cert.
   * - `allowNonCompleted`: only select completed applications or allow any status.
   * @returns eligible disbursements to be potentially added to an e-Cert.
   */
  async getEligibleDisbursements(options: {
    offeringIntensity?: OfferingIntensity;
    applicationIds?: number[];
    checkDisbursementMinDate?: boolean;
    allowNonCompleted?: boolean;
  }): Promise<EligibleECertDisbursement[]> {
    // Applications with offerings end dates beyond the archive limit will no longer be disbursed.
    const offeringEndDateMinDate = addDays(
      -this.configService.applicationArchiveDays,
    );
    const eligibleApplicationsQuery = this.applicationRepo
      .createQueryBuilder("application")
      .select([
        "application.id",
        "application.applicationNumber",
        "currentAssessment.id",
        "currentAssessment.workflowData",
        "disbursementSchedule.id",
        "disbursementSchedule.disbursementDate",
        "disbursementSchedule.tuitionRemittanceRequestedAmount",
        "disbursementSchedule.coeStatus",
        "disbursementSchedule.hasEstimatedAwards",
        "disbursementValue.id",
        "disbursementValue.valueType",
        "disbursementValue.valueCode",
        "disbursementValue.valueAmount",
        "disbursementValue.disbursedAmountSubtracted",
        "msfaaNumber.id",
        "msfaaNumber.dateSigned",
        "msfaaNumber.cancelledDate",
        "offering.id",
        "offering.offeringIntensity",
        "offering.actualTuitionCosts",
        "offering.programRelatedCosts",
        "offering.mandatoryFees",
        "offering.aviationCredentialType",
        "educationProgram.id",
        "institutionLocation.id",
        "institution.id",
        "institution.classification",
        "institutionRestriction.id",
        "institutionRestrictionProgram.id",
        "institutionRestrictionLocation.id",
        // The property restrictionInstitution is the restriction added to the institution account.
        "restrictionInstitution.id",
        "restrictionInstitution.restrictionCode",
        "restrictionInstitution.actionType",
        "restrictionInstitution.actionEffectiveConditions",
        "restrictionInstitution.metadata",
        "student.id",
        "student.disabilityStatus",
        "student.modifiedIndependentStatus",
        "sinValidation.id",
        "sinValidation.isValidSIN",
        // The student active restrictions are initially loaded along side all the student data but they can
        // be potentially refreshed along the e-Cert calculations using the method getStudentActiveRestrictions.
        // In case the amount of data returned need to be changed please ensure that the method also get updated.
        "studentRestriction.id",
        "restriction.id",
        "restriction.restrictionCode",
        "restriction.actionType",
        "restriction.actionEffectiveConditions",
        "restrictionBypass.id",
        "restrictionBypass.bypassBehavior",
        "restrictionBypassStudentRestriction.id",
        "restrictionBypassInstitutionRestriction.id",
        "restrictionBypassStudentRestrictionRestriction.id",
        "restrictionBypassInstitutionRestrictionRestriction.id",
        "restrictionBypassStudentRestrictionRestriction.restrictionCode",
        "restrictionBypassInstitutionRestrictionRestriction.restrictionCode",
        "programYear.id",
        "programYear.maxLifetimeBCLoanAmount",
        "studentScholasticStanding.id",
        "studentScholasticStanding.changeType",
      ])
      .innerJoin("application.currentAssessment", "currentAssessment")
      .innerJoin(
        "currentAssessment.disbursementSchedules",
        "disbursementSchedule",
      )
      .leftJoin("disbursementSchedule.disbursementValues", "disbursementValue")
      .leftJoin("disbursementSchedule.msfaaNumber", "msfaaNumber")
      .innerJoin("currentAssessment.offering", "offering")
      .innerJoin("offering.educationProgram", "educationProgram")
      .innerJoin("offering.institutionLocation", "institutionLocation")
      .innerJoin("institutionLocation.institution", "institution")
      .innerJoin("application.programYear", "programYear")
      .innerJoin("application.student", "student")
      .innerJoin("student.sinValidation", "sinValidation")
      .leftJoin(
        "student.studentRestrictions",
        "studentRestriction",
        "studentRestriction.isActive = true",
      )
      .leftJoin("studentRestriction.restriction", "restriction")
      .leftJoin(
        "application.restrictionBypasses",
        "restrictionBypass",
        "restrictionBypass.isActive = true",
      )
      .leftJoin(
        "restrictionBypass.studentRestriction",
        "restrictionBypassStudentRestriction",
      )
      .leftJoin(
        "restrictionBypassStudentRestriction.restriction",
        "restrictionBypassStudentRestrictionRestriction",
      )
      .leftJoin(
        "institution.restrictions",
        "institutionRestriction",
        "institutionRestriction.isActive = true",
      )
      .leftJoin("institutionRestriction.restriction", "restrictionInstitution")
      .leftJoin(
        "restrictionBypass.institutionRestriction",
        "restrictionBypassInstitutionRestriction",
      )
      .leftJoin(
        "restrictionBypassInstitutionRestriction.restriction",
        "restrictionBypassInstitutionRestrictionRestriction",
      )
      .leftJoin(
        "institutionRestriction.program",
        "institutionRestrictionProgram",
      )
      .leftJoin(
        "institutionRestriction.location",
        "institutionRestrictionLocation",
      )
      .leftJoin(
        "application.studentScholasticStandings",
        "studentScholasticStanding",
        "studentScholasticStanding.reversalDate IS NULL",
      )
      .where(
        "disbursementSchedule.disbursementScheduleStatus = :disbursementScheduleStatus",
        { disbursementScheduleStatus: DisbursementScheduleStatus.Pending },
      )
      .andWhere("disbursementSchedule.coeStatus != :coeStatus", {
        coeStatus: COEStatus.declined,
      })
      .orderBy("disbursementSchedule.disbursementDate", "ASC")
      .addOrderBy("disbursementSchedule.createdAt", "ASC");
    // Add optional constraints as needed.
    if (!options.allowNonCompleted) {
      eligibleApplicationsQuery.andWhere(
        "application.applicationStatus = :applicationStatus",
        {
          applicationStatus: ApplicationStatus.Completed,
        },
      );
      eligibleApplicationsQuery.andWhere(
        "offering.studyEndDate >= :offeringEndDateMinDate",
        {
          offeringEndDateMinDate,
        },
      );
    }
    if (options.applicationIds?.length) {
      eligibleApplicationsQuery.andWhere(
        "application.id IN (:...applicationIds)",
        {
          applicationIds: options.applicationIds,
        },
      );
    }
    if (options.offeringIntensity) {
      eligibleApplicationsQuery.andWhere(
        "offering.offeringIntensity = :offeringIntensity",
        {
          offeringIntensity: options.offeringIntensity,
        },
      );
    }
    if (options.checkDisbursementMinDate) {
      // Define the minimum date to send a disbursement.
      const disbursementMinDate = getISODateOnlyString(
        addDays(DISBURSEMENT_FILE_GENERATION_ANTICIPATION_DAYS),
      );
      eligibleApplicationsQuery.andWhere(
        "disbursementSchedule.disbursementDate <= :disbursementDate",
        {
          disbursementDate: disbursementMinDate,
        },
      );
    }
    // Execute the query to get eligible disbursements.
    const eligibleApplications = await eligibleApplicationsQuery.getMany();

    // Creates a unique array of active restrictions per student to be shared
    // across all disbursements.
    const groupedStudentRestrictions =
      this.getGroupedStudentRestrictions(eligibleApplications);
    // Grouped institution restrictions grouped by institution id.
    const groupedInstitutionRestrictions: Record<
      number,
      InstitutionActiveRestriction[]
    > = {};
    // Convert the application records to be returned as disbursements to allow
    // easier processing along the calculation steps.
    return this.buildEligibleECertDisbursements(
      eligibleApplications,
      groupedStudentRestrictions,
      groupedInstitutionRestrictions,
    );
  }

  /**
   * Group student restriction for each student.
   * @param eligibleApplications applications with student restrictions.
   * @returns grouped student restrictions.
   */
  private getGroupedStudentRestrictions(
    eligibleApplications: Application[],
  ): GroupedStudentActiveRestrictions {
    return eligibleApplications.reduce(
      (group: GroupedStudentActiveRestrictions, application) => {
        const studentId = application.student.id;
        if (!group[studentId]) {
          // Populates a new student only once.
          group[studentId] = mapStudentActiveRestrictions(
            application.student.studentRestrictions,
          );
        }
        return group;
      },
      {},
    );
  }

  /**
   * Get active student restrictions to support the e-Cert calculations.
   * These data is also loaded in bulk by the method {@link getEligibleDisbursements}.
   * Case new data is retrieve here please ensure that the method will also be updated.
   * @param studentId student to have the active restrictions updated.
   * @param entityManager: EntityManager,
   * @returns student active restrictions.
   */
  async getStudentActiveRestrictions(
    studentId: number,
    entityManager: EntityManager,
  ): Promise<StudentActiveRestriction[]> {
    const studentRestrictions = await entityManager
      .getRepository(StudentRestriction)
      .find({
        select: {
          id: true,
          restriction: {
            id: true,
            restrictionCode: true,
            actionType: true,
          },
        },
        relations: {
          restriction: true,
        },
        where: {
          student: { id: studentId },
          isActive: true,
        },
      });
    return mapStudentActiveRestrictions(studentRestrictions);
  }

  /**
   * Get all records that must be part of the e-Cert files and that were not sent yet.
   * @param offeringIntensity disbursement offering intensity.
   * @param entityManager used to execute the commands in the same transaction.
   * @returns records that must be part of the e-Cert.
   */
  async getReadyToSendDisbursements(
    offeringIntensity: OfferingIntensity,
    entityManager: EntityManager,
  ): Promise<DisbursementSchedule[]> {
    return entityManager.getRepository(DisbursementSchedule).find({
      select: {
        id: true,
        documentNumber: true,
        negotiatedExpiryDate: true,
        disbursementDate: true,
        coeUpdatedAt: true,
        tuitionRemittanceEffectiveAmount: true,
        studentAssessment: {
          id: true,
          assessmentData: true as unknown,
          application: {
            id: true,
            applicationNumber: true,
            data: true as unknown,
            relationshipStatus: true,
            studentNumber: true,
            student: {
              id: true,
              birthDate: true,
              gender: true,
              contactInfo: true as unknown,
              user: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
              sinValidation: {
                id: true,
                sin: true,
              },
            },
          },
          offering: {
            id: true,
            courseLoad: true,
            studyStartDate: true,
            studyEndDate: true,
            yearOfStudy: true,
            educationProgram: {
              id: true,
              fieldOfStudyCode: true,
              completionYears: true,
            },
            institutionLocation: {
              id: true,
              institutionCode: true,
            },
          },
          workflowData: true as unknown,
        },
        disbursementValues: {
          id: true,
          valueType: true,
          valueCode: true,
          valueAmount: true,
          effectiveAmount: true,
        },
      },
      relations: {
        studentAssessment: {
          application: {
            student: { user: true, sinValidation: true },
          },
          offering: {
            educationProgram: true,
            institutionLocation: true,
          },
        },
        disbursementValues: true,
      },
      where: {
        disbursementScheduleStatus: DisbursementScheduleStatus.ReadyToSend,
        studentAssessment: {
          offering: {
            offeringIntensity,
          },
        },
      },
      order: {
        disbursementDate: "ASC",
        createdAt: "ASC",
      },
    });
  }

  /**
   * Get the lifetime maximums of CSLP of the student which is used in the e-Cert generation.
   * @param assessmentId disbursement assessment id.
   * @param entityManager used to execute the commands in the same transaction.
   * @returns lifetime maximums of CSLP.
   */
  async getCSLPLifetimeMaximums(
    assessmentId: number,
    entityManager: EntityManager,
  ): Promise<number> {
    const studentAssessmentRepo =
      entityManager.getRepository(StudentAssessment);
    const queryResult = await studentAssessmentRepo
      .createQueryBuilder("studentAssessment")
      .select(
        "studentAssessment.workflowData -> 'dmnValues' ->> 'lifetimeMaximumCSLP'",
        "lifetimeMaximumCSLP",
      )
      .where("studentAssessment.id = :assessmentId", { assessmentId })
      .getRawOne();
    return queryResult?.lifetimeMaximumCSLP ?? 0;
  }

  /**
   * Builds eligible disbursements from applications to be used in the e-Cert generation/validation.
   * @param eligibleApplications eligible applications to be considered for e-Cert generation.
   * @param groupedStudentRestrictions grouped student restrictions to be used in the e-Cert calculations.
   * @param groupedInstitutionRestrictions grouped institution restrictions to be used in the e-Cert calculations.
   * @returns eligible disbursement to be used in the e-Cert generation/validation.
   */
  private buildEligibleECertDisbursements(
    eligibleApplications: Application[],
    groupedStudentRestrictions: GroupedStudentActiveRestrictions,
    groupedInstitutionRestrictions: Record<
      number,
      InstitutionActiveRestriction[]
    >,
  ): EligibleECertDisbursement[] {
    return eligibleApplications.flatMap<EligibleECertDisbursement>(
      (application) => {
        const workflowData = application.currentAssessment.workflowData;
        return application.currentAssessment.disbursementSchedules.map(
          (disbursement, index) => {
            const student = application.student;
            const institution =
              application.currentAssessment.offering.institutionLocation
                .institution;
            const institutionId = institution.id;
            if (!groupedInstitutionRestrictions[institutionId]) {
              const institutionRestrictions =
                application.currentAssessment.offering.institutionLocation
                  .institution.restrictions;
              groupedInstitutionRestrictions[institutionId] =
                mapInstitutionActiveRestrictions(institutionRestrictions);
            }
            const disabilityDetails: DisabilityDetails = {
              calculatedPDPPDStatus: workflowData.calculatedData.pdppdStatus,
              studentProfileDisabilityStatus: student.disabilityStatus,
            };
            const modifiedIndependentDetails: ModifiedIndependentDetails = {
              estrangedFromParents:
                workflowData.studentData.estrangedFromParents,
              studentProfileModifiedIndependent:
                student.modifiedIndependentStatus,
            };
            const restrictionBypasses =
              application.restrictionBypasses.map<ApplicationActiveRestrictionBypass>(
                (bypass) => new ApplicationActiveRestrictionBypass(bypass),
              );
            return new EligibleECertDisbursement(
              student.id,
              !!student.sinValidation.isValidSIN,
              institutionId,
              institution.classification,
              application.currentAssessment.id,
              application.id,
              application.applicationNumber,
              disbursement,
              application.currentAssessment.offering,
              application.programYear.maxLifetimeBCLoanAmount,
              disabilityDetails,
              modifiedIndependentDetails,
              (index + 1) as 1 | 2,
              groupedStudentRestrictions[student.id],
              restrictionBypasses,
              groupedInstitutionRestrictions[institutionId],
              application.studentScholasticStandings,
            );
          },
        );
      },
    );
  }
}

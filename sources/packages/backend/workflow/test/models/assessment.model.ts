import {
  ApplicationEditStatus,
  AssessmentTriggerType,
  InstitutionClassification,
  InstitutionOrganizationStatus,
  OfferingIntensity,
} from "@sims/sims-db";
import {
  Provinces,
  YesNoOptions,
  OfferingDeliveryOptions,
  DependantRelationship,
} from "@sims/test-utils";
import { JSONDoc } from "@camunda8/sdk/dist/zeebe/types";

export interface StudentDependent extends JSONDoc {
  dateOfBirth: string;
  attendingPostSecondarySchool: YesNoOptions;
  declaredOnTaxes: YesNoOptions;
  relationship?: DependantRelationship;
}

export interface StudentDependantAppealData extends JSONDoc {
  hasDependents: YesNoOptions;
  dependants: StudentDependent[];
}
export interface StudentFinancialInformationAppealData extends JSONDoc {
  taxReturnIncome: number;
  currentYearIncome?: number;
  daycareCosts12YearsOrOver?: number;
  daycareCosts11YearsOrUnder?: number;
  currentYearPartnerIncome?: number;
}

export interface StudentRoomAndBoardAppealData extends JSONDoc {
  roomAndBoardAmount: number;
}

export interface StepParentWaiverAppealData extends JSONDoc {
  selectedParent: number;
}

export interface ParentCurrentYearIncomeAppealData extends JSONDoc {
  currentYearParentIncome?: number;
}

export interface TrainOutEligibilityAppealData extends JSONDoc {
  isEligibilityRequested: boolean;
}

export interface DisbursementScheduleAward extends JSONDoc {
  valueType: string;
  valueCode: string;
  valueAmount: number;
  awardEligibility: boolean;
}

export interface DisbursementSchedule extends JSONDoc {
  disbursementDate: string;
  negotiatedExpiryDate: string;
  disbursements?: DisbursementScheduleAward[];
}

export enum TransportationCostSituation {
  NoLimit = "noLimit",
  EducationPlacement = "educationPlacement",
  Special = "special",
}

export interface StudentAdditionalTransportationAppealData extends JSONDoc {
  additionalTransportRequested: YesNoOptions;
  additionalTransportListedDriver?: YesNoOptions;
  transportationCostSituation?: TransportationCostSituation;
  additionalTransportOwner?: YesNoOptions;
  additionalTransportKm?: number;
  additionalTransportWeeks?: number;
  additionalTransportPlacement?: YesNoOptions;
}

export type RelationshipStatusType =
  "single" | "other" | "married" | "marriedUnable";

export type DependantStatusType = "independant" | "dependant";

export interface PartnerInformationAndIncomeAppealData extends JSONDoc {
  relationshipStatus: RelationshipStatusType;
  partnerEstimatedIncome?: number;
  currentYearPartnerIncome?: number;
}

export enum CredentialType {
  UnderGraduateCertificate = "undergraduateCertificate",
  UnderGraduateCitation = "undergraduateCitation",
  UnderGraduateDiploma = "undergraduateDiploma",
  UnderGraduateDegree = "undergraduateDegree",
  GraduateCertificate = "graduateCertificate",
  GraduateDiploma = "graduateDiploma",
  GraduateDegreeOrMasters = "graduateDegreeOrMasters",
  PostGraduateOrDoctorate = "postGraduateOrDoctorate",
  QualifyingStudies = "qualifyingStudies",
}

export enum ProgramLengthOptions {
  TwelveWeeksToFiftyTwoWeeks = "12WeeksTo52Weeks",
  FiftyThreeWeeksToFiftyNineWeeks = "53WeeksTo59Weeks",
  SixtyWeeksToTwoYears = "60WeeksToLessThan2Years",
  TwoToThreeYears = "2YearsToLessThan3Years",
  ThreeToFourYears = "3YearsToLessThan4Years",
  FourToFiveYears = "4YearsToLessThan5Years",
  FiveOrMoreYears = "5YearsOrMore",
}

export enum InstitutionTypes {
  BCPublic = "BC Public",
  BCPrivate = "BC Private",
  OutOfProvincePublic = "Out of Province Public",
  UnitedStates = "United States",
  International = "International",
  InternationalMedical = "International Medical",
  OutOfProvincePrivate = "Out of Province Private",
}

/**
 * Data required to calculate the assessment data of an application.
 */
export interface AssessmentConsolidatedData extends JSONDoc {
  studentDataDependantstatus: DependantStatusType;
  programYear: string;
  programYearStartDate: string;
  studentDataRelationshipStatus: RelationshipStatusType;
  studentDataTaxReturnIncome: number;
  studentDataIndigenousStatus: YesNoOptions;
  studentDataHasDependents: YesNoOptions;
  studentDataLivingAtHome: YesNoOptions;
  studentDataSelfContainedSuite: YesNoOptions;
  studentDataYouthInCare: YesNoOptions | "preferNotToAnswer";
  studentTaxYear: number;
  institutionLocationProvince: Provinces;
  institutionType: InstitutionTypes;
  institutionCountry?: string;
  institutionProvince?: Provinces;
  institutionClassification?: InstitutionClassification;
  institutionOrganizationStatus?: InstitutionOrganizationStatus;
  programLength: ProgramLengthOptions;
  programCredentialType: CredentialType;
  offeringDelivered: OfferingDeliveryOptions;
  offeringProgramRelatedCosts: number;
  offeringActualTuitionCosts: number;
  offeringMandatoryFees: number;
  offeringExceptionalExpenses: number;
  offeringWeeks: number;
  offeringIntensity?: OfferingIntensity;
  offeringStudyEndDate?: string;
  offeringStudyStartDate?: string;
  assessmentTriggerType?: AssessmentTriggerType;
  appealsStudentIncomeAppealData?: JSONDoc;
  appealsPartnerIncomeAppealData?: JSONDoc;
  appealsStudentDisabilityAppealData?: JSONDoc;
  appealsStudentFinancialInformationAppealData?: StudentFinancialInformationAppealData;
  appealsStudentAdditionalTransportationAppealData?: StudentAdditionalTransportationAppealData;
  appealsPartnerInformationAndIncomeAppealData?: PartnerInformationAndIncomeAppealData;
  appealsRoomAndBoardCostsAppealData?: StudentRoomAndBoardAppealData;
  appealsStepParentWaiverAppealData?: StepParentWaiverAppealData;
  appealsStudentDependantsAppealData?: StudentDependent[];
  appealsStudentHasDependentsAppealData?: YesNoOptions;
  // TODO: The following appeals are placeholders while work is done on the exception to appeal conversions.
  // Update any data types or structures as needed when the appeals are fully implemented.
  appealsStudentCurrentYearIncomeAppealData?: JSONDoc;
  appealsPartnerCurrentYearIncomeAppealData?: JSONDoc;
  appealsParentCurrentYearIncomeAppealData?: ParentCurrentYearIncomeAppealData[];
  appealsExceptionalExpenseAppealData?: JSONDoc;
  appealsFTAccessibilityGrantEligibilityAppealData?: TrainOutEligibilityAppealData;
  appealsPTAccessibilityGrantEligibilityAppealData?: TrainOutEligibilityAppealData;
  studentDataIsYourPartnerAbleToReport?: boolean; // No longer used in PY 26/27 and beyond.
  studentDataParentValidSinNumber?: YesNoOptions;
  studentDataNumberOfParents?: 1 | 2;
  studentDataEstimatedSpouseIncome?: number; // No longer used in PY 26/27 and beyond.
  studentDataCurrentYearPartnerIncome?: number; // No longer used in PY 26/27 and beyond.
  studentDataLivingWithPartner?: YesNoOptions;
  studentDataCRAReportedIncome?: number;
  studentDataDependants?: StudentDependent[];
  studentDataGovernmentFundingCosts?: number;
  studentDataNonGovernmentFundingCosts?: number;
  studentDataParentVoluntaryContributionsCosts?: number;
  studentDataPartnerStudyWeeks?: number; // No longer used in PY 26/27 and beyond.
  studentDataPartnerEmploymentInsurance?: YesNoOptions; // No longer used in PY 26/27 and beyond.
  studentDataPartnerFedralProvincialPDReceiptCost?: number; // No longer used in PY 26/27 and beyond.
  studentDataPartnerChildSupportCosts?: number; // No longer used in PY 26/27 and beyond.
  studentDataPartnerCaringForDependant?: YesNoOptions; // No longer used in PY 26/27 and beyond.
  studentDataPartnerTotalIncomeAssistance?: number; // No longer used in PY 26/27 and beyond.
  studentDataVoluntaryContributions?: number;
  studentDataScholarshipAmount?: number;
  studentDataStudentParentsTotalIncome?: number;
  studentDataChildSupportAndOrSpousalSupport?: number;
  studentDataDaycareCosts11YearsOrUnder?: number;
  studentDataDaycareCosts12YearsOrOver?: number;
  studentDataLivingAtHomeRent?: YesNoOptions;
  studentDataCurrentYearIncome?: number; // No longer used in PY 26/27 and beyond.
  studentDataReturnTripHomeCost?: number;
  studentDataIncomeAssistanceAmount?: number;
  offeringCourseLoad?: number;
  parent1SupportingUserId?: number;
  parent1Contributions?: number;
  parent1Ei?: number;
  parent1NetAssets?: number;
  parent1Tax?: number;
  parent1TotalIncome?: number;
  parent1DependentTable?: StudentDependent[];
  parent1CRAReportedIncome?: number;
  parent1CppEmployment?: number;
  parent1CppSelfemploymentOther?: number;
  parent2SupportingUserId?: number;
  parent2Contributions?: number;
  parent2CppSelfemploymentOther?: number;
  parent2DependentTable?: StudentDependent[];
  parent2Ei?: number;
  parent2NetAssets?: number;
  parent2Tax?: number;
  parent2TotalIncome?: number;
  parent2CRAReportedIncome?: number;
  parent2CppEmployment?: number;
  partner1SocialAssistance?: number;
  partner1EmploymentInsuranceBenefits?: number;
  partner1TotalStudentLoan?: number;
  partner1PermanentDisabilityBenefits?: number;
  partner1StudentStudyWeeks?: number;
  partner1CRAReportedIncome?: number;
  partner1TotalIncome?: number;
  partner1PartnerCaringForDependant?: YesNoOptions;
  partner1BCEAIncomeAssistanceAmount?: number;
  assessmentId?: number;
  studentDataSelectedOffering: number;
  studentDataApplicationPDPPDStatus: string;
  studentDataAdditionalTransportRequested: YesNoOptions;
  studentDataAdditionalTransportListedDriver: YesNoOptions;
  studentDataAdditionalTransportOwner: YesNoOptions;
  studentDataAdditionalTransportKm: number;
  studentDataAdditionalTransportWeeks: number;
  studentDataAdditionalTransportPlacement: YesNoOptions;
  programYearTotalPartTimeCSGD: number;
  programYearTotalPartTimeSBSD: number;
  programYearTotalFullTimeSBSD: number;
  programYearTotalPartTimeCSGP: number;
  programYearTotalFullTimeCSGP: number;
  latestCSLPBalance: number;
  applicationId: number;
  applicationStatus: string;
  applicationEditStatus: ApplicationEditStatus;
  applicationHasNOAApproval: boolean;
  studentDataPartnerHasEmploymentInsuranceBenefits?: YesNoOptions; // No longer used in PY 26/27 and beyond.
  studentDataPartnerHasFedralProvincialPDReceipt?: YesNoOptions; // No longer used in PY 26/27 and beyond.
  studentDataPartnerHasTotalIncomeAssistance?: YesNoOptions; // No longer used in PY 26/27 and beyond.
  studentDataPartnerBCEAIncomeAssistanceAmount?: number; // No longer used in PY 26/27 and beyond.
  studentDataPartnerIsAbleToReport?: YesNoOptions;
  partner1HasEmploymentInsuranceBenefits?: YesNoOptions;
  partner1HasFedralProvincialPDReceipt?: YesNoOptions;
  partner1HasTotalIncomeAssistance?: YesNoOptions;
  studentDataExceptionalExpense?: number;
  programYearTotalPartTimeScholarshipsBursaries: number;
  programYearTotalFullTimeScholarshipsBursaries: number;
  programYearTotalPartTimeSpouseContributionWeeks: number;
  programYearTotalFullTimeSpouseContributionWeeks: number;
  programYearTotalPartTimeFederalFSC: number;
  programYearTotalFullTimeFederalFSC: number;
  programYearTotalPartTimeProvincialFSC: number;
  programYearTotalFullTimeProvincialFSC: number;
  programYearTotalPartTimeBooksAndSuppliesCost: number;
  programYearTotalFullTimeBooksAndSuppliesCost: number;
  programYearTotalPartTimeReturnTransportationCost: number;
  programYearTotalFullTimeReturnTransportationCost: number;
  studentDataParents?: IdentifiableParentData[];
}

/**
 * Data required to configure the disbursements.
 * Common data for both full-time and part-time.
 */
interface ConfigureDisbursementData extends JSONDoc {
  offeringStudyStartDate: string;
  offeringStudyEndDate: string;
  offeringWeeks: number;
  // Shared awards.
  awardEligibilityCSGP: boolean;
  awardEligibilityCSGD: boolean;
  awardEligibilityBCAG: boolean;
  awardEligibilitySBSD: boolean;
  // Shared final award amounts.
  finalFederalAwardNetCSGPAmount: number;
  finalFederalAwardNetCSGDAmount: number;
  finalProvincialAwardNetBCAGAmount: number;
  finalProvincialAwardNetSBSDAmount: number;
}

/**
 * Data required to configure the disbursements for full-time students.
 */
export interface ConfigureDisbursementDataFullTime extends ConfigureDisbursementData {
  awardEligibilityBCSL?: boolean;
  awardEligibilityCSLF?: boolean;
  awardEligibilityCSGF?: boolean;
  awardEligibilityBCAG2Year?: boolean;
  awardEligibilityBGPD?: boolean;
  finalFederalAwardNetCSGFAmount?: number;
  finalFederalAwardNetCSLFAmount?: number;
  finalProvincialAwardNetBGPDAmount?: number;
  finalProvincialAwardNetBCSLAmount?: number;
}

/**
 * Data required to configure the disbursements for part-time students.
 */
export interface ConfigureDisbursementDataPartTime extends ConfigureDisbursementData {
  awardEligibilityCSLP?: boolean;
  awardEligibilityCSPT?: boolean;
  finalFederalAwardNetCSLPAmount?: number;
  finalFederalAwardNetCSPTAmount?: number;
}

export interface IdentifiableParentData extends JSONDoc {
  parentIsAbleToReport: YesNoOptions;
  currentYearParentIncome?: number; // No longer used in PY 26/27 and beyond.
}

export interface AssessmentModel {
  weeks: number;
  tuitionCost: number;
  childcareCost: number;
  livingAllowance: number;
  totalAssessedCost: number;
  totalFamilyIncome: number;
  totalFederalAward: number;
  otherAllowableCost: number;
  returnTripHomeCost: number;
  returnTransportationCost: number;
  secondResidenceCost: number;
  totalAssessmentNeed: number;
  booksAndSuppliesCost: number;
  booksAndSuppliesRemainingLimit: number;
  totalProvincialAward: number;
  alimonyOrChildSupport: number;
  federalAssessmentNeed: number;
  exceptionalEducationCost: number;
  provincialAssessmentNeed: number;
  parentAssessedContribution: number;
  partnerAssessedContribution: number;
  studentTotalFederalContribution: number;
  studentTotalProvincialContribution: number;
}

export interface CalculatedAssessmentModel {
  calculatedDataRemainingScholarshipsBursariesLimit: number;
  calculatedDataRemainingReturnTransportation: number;
  calculatedDataRelationshipStatus: RelationshipStatusType;
  calculatedDataPartner1TotalIncome: number;
  calculatedDataAdditionalTransportRequested: YesNoOptions;
  calculatedDataAdditionalTransportListedDriver: YesNoOptions;
  calculatedDataAdditionalTransportOwner: YesNoOptions;
  calculatedDataAdditionalTransportKm: number;
  calculatedDataAdditionalTransportWeeks: number;
  calculatedDataAdditionalTransportPlacement: YesNoOptions;
  offeringWeeks: number;
  calculatedDataTotalTutionCost: number;
  calculatedDataExceptionalExpenses: number;
  calculatedDataDaycareCosts11YearsOrUnder: number;
  calculatedDataDaycareCosts12YearsOrOver: number;
  calculatedDataDependantTotalMSOLAllowance: number;
  calculatedDataChildCareCost: number;
  calculatedDataTotalChildCareCost: number;
  calculatedDataChildSpousalSupport: number;
  calculatedDataTotalChildSpousalSupport: number;
  calculatedMSOLProvince: Provinces;
  calculatedDataTotalMSOLAllowance: number;
  calculatedDataExceptionalCosts: number;
  calculatedDataTotalCosts: number;
  calculatedDataTotalFamilyIncome: number;
  awardNetFederalTotalAward: number;
  calculatedDataTotalTransportationCost: number;
  calculatedDataReturnTransportationCost: number;
  calculatedDataTotalSecondResidence: number;
  calculatedDataTotalAssessedNeed: number;
  calculatedDataProgramRelatedCosts: number;
  calculatedDataTotalBookCost: number;
  calculatedDataPartnerStudentLoans: number;
  awardNetProvincialTotalAward: number;
  calculatedDataFederalAssessedNeed: number;
  offeringExceptionalExpenses: number;
  calculatedDataProvincialAssessedNeed: number;
  calculatedDataParentalContribution?: number;
  calculatedDataTotalParentalContribution: number;
  calculatedDataSpousalContributionExempt?: boolean;
  calculatedDataSpouseContributionWeeks?: number;
  calculatedDataRemainingSpouseContributionWeeks?: number;
  calculatedDataTotalSpouseContribution: number;
  calculatedDataProvincialFSCExempt: boolean;
  calculatedDataFederalFSCExempt: boolean;
  calculatedDataTotalFederalFSC: number;
  calculatedDataTotalProvincialFSC: number;
  calculatedDataTotalFederalContribution: number;
  calculatedDataTotalProvincialContribution: number;
  calculatedDataTotalTargetedResources: number;
  calculatedDataTotalEligibleDependants: number;
  calculatedDataTotalScholarshipsBursaries: number;
  calculatedDataExemptScholarshipsBursaries: number;
  calculatedDataTotalNonEducationalCost: number;
  calculatedDataDependants11YearsOrUnder: number;
  calculatedDataDependants12YearsOverOnTaxes: number;
  calculatedDataTotalEligibleDependentsForChildCare: number;
  calculatedDataTotalChildcareDependants: number;
  calculatedDataDependantInfantQuantity: number;
  calculatedDataDependantChildInDaycareQuantity: number;
  calculatedDataTotalRoomAndBoardAmount: number;
  calculatedDataTotalEligibleParent1Dependants?: number;
  calculatedDataTotalEligibleParent2Dependants?: number;
  calculatedDataTotalParentEligibleDependants?: number;
  calculatedDataTotalEligibleParent1ContributionDependants?: number;
  calculatedDataTotalEligibleParent2ContributionDependants?: number;
  calculatedDataTotalParentEligibleContributionDependants?: number;
  calculatedDataFamilySize: number;
  totalFederalContribution: number;
  totalProvincialContribution: number;
  calculatedDataPDPPDStatus: boolean;
  calculatedDataTaxReturnIncome: number;
  calculatedDataCurrentYearIncome: number;
  calculatedDataStudentTotalIncome: number;
  calculatedDataCurrentYearPartnerIncome: number;
  partner1CRAReportedIncome?: number;
  studentDataCurrentYearPartnerIncome?: number; // No longer used in PY 26/27 and beyond.
  studentDataGovernmentFundingCosts?: number;
  calculatedDataPartnerBCEAIncomeAssistanceAmount?: number;
  calculatedDataInterfacePolicyApplies: boolean;
  calculatedDataInterfaceEducationCosts?: number;
  calculatedDataInterfaceNeed?: number;
  calculatedDataInterfaceChildCareCosts?: number;
  calculatedDataInterfaceTransportationAmount?: number;
  calculatedDataInterfaceNonEducationCosts?: number;
  calculatedDataInterfaceAdditionalTransportationAmount?: number;
  calculatedDataTotalParentIncome: number;
  calculatedDataParent1IncomeDeductions?: number;
  calculatedDataParent2IncomeDeductions?: number;
  calculatedDataParentalDiscretionaryContribution?: number;
  calculatedDataParentalAssetContribution?: number;
  calculatedDataTotalParentDeductions?: number;
  calculatedDataTotalDiscretionaryIncome?: number;
  calculatedDataTotalNetFamilyIncome?: number;
  dmnFullTimeLivingCategory: string;
  isEligibleForRoomAndBoardAppeal?: boolean;
  isEligibleForStepParentWaiverAppeal?: boolean;
  isEligibleForStudentCurrentYearIncomeAppeal?: boolean;
  isEligibleForPartnerCurrentYearIncomeAppeal?: boolean;
  isEligibleForParentCurrentYearIncomeAppeal?: boolean;
  isEligibleForExceptionalExpenseAppeal?: boolean;
  isEligibleForFTAccessibilityGrantEligibilityAppeal?: boolean;
  isEligibleForFTOOPPrivateGrantEligibilityAppeal?: boolean;
  isEligibleForFTSFAInternationalInstitutionsEligibilityAppeal?: boolean;
  isEligibleForFTCanadaStudentGrantEligibilityAppeal?: boolean;
  calculatedDataWaivedParent?: number;
  isEligibleForPTAccessibilityGrantEligibilityAppeal?: boolean;
  isEligibleForPTSFAInternationalInstitutionsEligibilityAppeal?: boolean;
  calculatedDataParent1TotalIncome?: number;
  calculatedDataParent2TotalIncome?: number;
  // Common variables used in both full-time and part-time.
  // CSGP
  assessmentEligibilityCSGP: boolean;
  awardEligibilityCSGP: boolean;
  // CSGD
  assessmentEligibilityCSGD: boolean;
  awardEligibilityCSGD: boolean;
  // BCAG
  assessmentEligibilityBCAG: boolean;
  awardEligibilityBCAG: boolean;
  // SBSD
  assessmentEligibilitySBSD: boolean;
  awardEligibilitySBSD: boolean;

  // Full time.
  // CSGP
  programYearTotalCSGP: number;
  federalAwardNetCSGPAmount: number;
  provincialAwardNetCSGPAmount: number;
  // CSGD
  federalAwardCSGDAmount: number;
  federalAwardMaxCSGDAmount: number;
  federalAwardNetCSGDAmount: number;
  provincialAwardNetCSGDAmount: number;
  // CSGF
  assessmentEligibilityCSGF: boolean;
  awardEligibilityCSGF: number;
  federalAwardCSGFAmount: number;
  federalAwardNetCSGFAmount: number;
  provincialAwardNetCSGFAmount: number;
  // BCAG
  federalAwardNetBCAGAmount: number;
  provincialAwardWeeklyBCAGMax: number;
  provincialAwardNetBCAGAmount: number;
  // BCAG2Year
  assessmentEligibilityBCAG2Year: boolean;
  awardEligibilityBCAG2Year: number;
  // BGPD
  assessmentEligibilityBGPD: boolean;
  awardEligibilityBGPD: boolean;
  federalAwardNetBGPDAmount: number;
  provincialAwardNetBGPDAmount: number;
  // SBSD
  programYearTotalSBSD: number;
  federalAwardNetSBSDAmount: number;
  provincialAwardNetSBSDAmount: number;
  // Loans
  assessmentEligibilityBCSL: boolean;
  awardEligibilityBCSL: boolean;
  finalProvincialAwardNetBCSLAmount: number;
  assessmentEligibilityBCTopUp: boolean;
  awardEligibilityBCTopUp: boolean;
  assessmentEligibilityCSLF: boolean;
  awardEligibilityCSLF: boolean;
  federalAwardNetCSLFAmount: number;
  finalFederalAwardNetCSLFAmount: number;
  // Calculated Data / Intermediate Award Variables
  calculatedDataPotentialBCSL: number;
  calculatedDataBCTopup: number;
  calculatedDataPotentialCSLF: number;

  // Part time.
  // CSLP
  assessmentEligibilityCSLP: boolean;
  awardEligibilityCSLP: boolean;
  federalAwardNetCSLPAmount: number;
  limitAwardCSLPRemaining: number;
  latestCSLPBalance: number;
  finalFederalAwardNetCSLPAmount: number;
  // CSPT
  assessmentEligibilityCSPT: boolean;
  awardEligibilityCSPT: boolean;
  federalAwardCSPTAmount: number;
  federalAwardNetCSPTAmount: number;
  limitAwardCSPTRemaining: number;
  finalFederalAwardNetCSPTAmount: number;
  // CSGP
  finalFederalAwardNetCSGPAmount: number;
  // CSGD
  finalFederalAwardNetCSGDAmount: number;
  // BCAG
  provincialAwardBCAGAmount: number;
  limitAwardBCAGRemaining: number;
  finalProvincialAwardNetBCAGAmount: number;
  // SBSD
  finalProvincialAwardNetSBSDAmount: number;
  // Calculated Data
  calculatedDataTotalRemainingNeed1: number;
  calculatedDataTotalRemainingNeed2: number;
  calculatedDataTotalRemainingNeed3: number;
  calculatedDataTotalRemainingNeed4: number;
  calculatedDataAdditionalTransportationMax: number;
  calculatedDataNetWeeklyAdditionalTransportCost: number;
  calculatedDataTotalAdditionalTransportationAllowance: number;
  calculatedDataTotalTransportationAllowance: number;
  // DMN Part-time Award Allowable Limits
  dmnPartTimeAwardAllowableLimits?: {
    limitAwardBCAGAmount: number;
    limitAwardCSPTAmount: number;
    limitAwardCSGDAmount: number;
    limitAwardCSGD3OrMoreChildAmount: number;
    limitAwardCSGD2OrLessChildAmount: number;
    limitAwardSBSDUnder40CourseLoadAmount: number;
    limitAwardSBSD40AndUpCourseLoadAmount: number;
    limitAwardCSLPAmount: number;
  };
  // DMN Part-time Award Family Size Variables
  dmnPartTimeAwardFamilySizeVariables?: {
    limitAwardBCAGIncomeCap: number;
    limitAwardBCAGSlope: number;
    limitAwardBCAGThresholdIncome: number;
    limitAwardCSPTIncomeCap: number;
    limitAwardCSPTSlope: number;
    limitAwardCSPTThresholdIncome: number;
    limitAwardCSGDIncomeCap: number;
    limitAwardCSGD3OrMoreChildSlope: number;
    limitAwardCSGD2OrLessChildSlope: number;
    limitAwardCSGDThresholdIncome: number;
    limitAwardCSGPThresholdIncome: number;
    limitAwardCSLPThresholdIncome: number;
    limitAwardSBSDThresholdIncome: number;
  };
  // DMN Part-time Program Year Maximums
  dmnPartTimeProgramYearMaximums?: {
    limitTransportationAllowance: number;
  };
  // DMN Full-time Program Year Maximums
  dmnFullTimeProgramYearMaximums?: {
    limitWeeklyTransportationAllowance: number;
  };
  // DMN Part-time Award Institution Eligibility
  dmnPartTimeAwardInstitutionEligibility?: {
    isEligibleSBSD: boolean;
    isEligibleBCAG: boolean;
    isEligibleCSPT: boolean;
    isEligibleCSGP: boolean;
    isEligibleCSGD: boolean;
    isEligibleCSLP: boolean;
  };
  // DMN Full-time Award Institution Eligibility
  dmnFullTimeAwardInstitutionEligibility?: {
    isEligibleBCSL: boolean;
    isEligibleCSLF: boolean;
    isEligibleCSGP: boolean;
    isEligibleCSGD: boolean;
    isEligibleCSGF: boolean;
    isEligibleBCAG: boolean; // Applies to both 2 year and regular BCAG.
    isEligibleSBSD: boolean;
    isEligibleBGPD: boolean;
  };
  // DMN Full-time Parents MSOL
  dmnFullTimeParentsMSOL?: {
    limitDiscretionaryIncome: number;
  };
  // DMN Full-time Parents Discretionary Contribution
  dmnFullTimeParentsDiscretionary?: {
    limitAnnualFlatAmount: number;
    limitAnnualRate: number;
    limitIncomeReduction: number;
  };
  // Disbursement schedules
  disbursementSchedules: DisbursementSchedule[];
  calculatedDataTotalAcademicExpenses: number;
  calculatedDataRemainingBookLimit: number;
}

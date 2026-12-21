/**
 * Canadian provinces.
 */
export enum Provinces {
  Alberta = "AB",
  BritishColumbia = "BC",
  Manitoba = "MB",
  NewBrunswick = "NB",
  NewFoundlandAndLabrador = "NL",
  NovaScotia = "NS",
  Ontario = "ON",
  PrinceEdwardIsland = "PE",
  Quebec = "QC",
  Saskatchewan = "SK",
  Yukon = "YT",
  NorthernTerritories = "NT",
  Nunavut = "NU",
}

export enum YesNoOptions {
  Yes = "yes",
  No = "no",
}

/**
 * Dependant relationship with student.
 */
export enum DependantRelationship {
  Child = "child",
  Spouse = "spouse",
  ElderlyRelative = "elderlyRelative",
  Other = "other",
}

/**
 * Offering delivery options.
 */
export enum OfferingDeliveryOptions {
  Onsite = "onsite",
  Online = "online",
  Blended = "blended",
}

/**
 * The load consolidated assessment data can be happen for three different scenarios:
 * 1. When the application is submitted for the first time ever;
 * 2. After the data collection happens (PIR, parents, partner, income);
 * 3. During a reassessment.
 * For the scenario 1, the load assessment will return less data, since the collection phase
 * did not happen yet.
 * For the scenarios 2 and 3, the data is fully acquired and the assessment calculation can happen.
 * This enum defines the 2 different moments for the 3 different scenarios where there is a
 * difference between the data returned.
 */
export enum AssessmentDataType {
  /**
   * PIR, parents, partner, income, etc. did not happen yet and the assessment consolidated
   * data is pretty much the data reported by the student on the application form.
   */
  Submit,
  /**
   * All data needed was acquired and the assessment is ready to be calculated.
   */
  PreAssessment,
}

/**
 * Restriction codes.
 */
export enum RestrictionCode {
  /**
   * When an institution reports a withdrawal for a full-time course application,
   * "WTHD" restriction is added to student account if one is not already present.
   */
  WTHD = "WTHD",
  /**
   * When an institution reports a withdrawal for a full-time course on a
   * student WITH a "WTHD" restriction, then "SSR" restriction
   * is added to the student account.
   */
  SSR = "SSR",
  /**
   * When an institution reports a withdrawal for a full-time course and
   * the student already has or had an "SSR" restriction, an "SSRN" restriction
   * is added to the student's account.
   */
  SSRN = "SSRN",
  /**
   * Legacy Restriction.
   */
  LGCY = "LGCY",
  /**
   * Restriction for Bankruptcy with no student loans included.
   */
  B6B = "B6B",
  /**
   * Restriction for False/Misleading Information.
   */
  AF = "AF",
  /**
   * Dual Funding.
   */
  AF4 = "AF4",
  /**
   * Part-time scholastic standing restrictions - Student withdrew or was unsuccesful from Part Time studies.
   */
  PTWTHD = "PTWTHD",
  /**
   * Part-time scholastic standing restrictions - Not eligible for part time funding due to scholastic standing must self fund or appeal.
   */
  PTSSR = "PTSSR",
  /**
   * School reported early completion of studies.
   */
  ECRS = "ECRS",
  /**
   * BC lifetime maximum reached.
   */
  BCLM = "BCLM",
  /**
   * B6A restriction.
   */
  B6A = "B6A",
  /**
   * Legacy restriction added during DB seeding.
   * Notification type as no effect.
   */
  LGCYAAAA = "LGCY_AAAA",
  /**
   * Legacy restriction added during DB seeding.
   * Notification type as warning.
   */
  LGCYBBBB = "LGCY_BBBB",
  /**
   * Legacy restriction added during DB seeding.
   * Notification type as error.
   */
  LGCYCCCC = "LGCY_CCCC",
  /**
   * Student has declared bankruptcy on their application.
   */
  E2 = "E2",
  /**
   * Bankruptcy has been filed and there is a hold on federal and BC funding.
   */
  RB = "RB",
  /**
   * Aviation restriction which prevents a student from being funded
   * for the credential commercial pilot program again in the future.
   */
  AVCP = "AVCP",
  /**
   * Aviation restriction prevents a student from being funded
   * for the credential instructor's rating again in the future.
   */
  AVIR = "AVIR",
  /**
   * Aviation restriction prevents a student from being funded
   * for the credential endorsements again in the future.
   */
  AVEN = "AVEN",
  /**
   * Institution suspension restriction.
   */
  SUS = "SUS",
  /**
   * Location suspended restriction.
   */
  LSC = "LSC",
  /**
   * Institution block remittance request restriction.
   */
  REMIT = "REMIT",
  /**
   * Institution under review restriction.
   */
  IUR = "IUR",
  /**
   * Institution location under review restriction.
   */
  ILUR = "ILUR",
  /**
   * Institution activity suspended restriction.
   */
  ISR = "ISR",
  /**
   * SIN restriction.
   */
  SINR = "SINR",
  /**
   * Hold restriction.
   */
  HOLD = "HOLD",
  /**
   * SFAS aviation restriction.
   */
  SFAS_AV = "SFAS_AV",
}

import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ColumnNames, TableNames } from "../constant";
import { RecordDataModel } from "./record.model";
import { User } from "./user.model";
import { Note } from "./note.model";
import { ReturnedLoanEventStatus } from "./returned-loan-event-status.type";
import { numericTransformer } from "../transformers/numeric.transformer";

/**
 * Value for returned loan event country Canada.
 */
export const RETURNED_LOAN_COUNTRY_CANADA = "CANADA";
/**
 * Value for returned loan event country other.
 */
export const RETURNED_LOAN_COUNTRY_OTHER = "OTHER";
/**
 * Return reason 270 days in arrears.
 */
export const RETURN_REASON_A270 = "A270";
/**
 * Return reason 90 days no contact.
 */
export const RETURN_REASON_S90 = "S90";
/**
 * Return reasons that require finance review.
 */
export const FINANCE_REVIEW_RETURN_REASONS = new Set([
  RETURN_REASON_A270,
  RETURN_REASON_S90,
]);

/**
 * Returned loan events.
 */
@Entity({ name: TableNames.ReturnedLoanEvents })
export class ReturnedLoanEvent extends RecordDataModel {
  /**
   * Auto-generated sequential primary key column.
   */
  @PrimaryGeneratedColumn()
  id: number;
  /**
   * Event status of the returned loan event.
   */
  @Column({
    name: "event_status",
    type: "enum",
    enum: ReturnedLoanEventStatus,
    enumName: "ReturnedLoanEventStatus",
  })
  eventStatus: ReturnedLoanEventStatus;
  /**
   * The immediate previous version of the returned loan event.
   */
  @ManyToOne(() => ReturnedLoanEvent, { nullable: true })
  @JoinColumn({
    name: "preceding_event",
    referencedColumnName: ColumnNames.ID,
  })
  precedingEvent?: ReturnedLoanEvent;
  /**
   * The parent or first version of the returned loan event.
   */
  @ManyToOne(() => ReturnedLoanEvent, { nullable: true })
  @JoinColumn({
    name: "parent_event",
    referencedColumnName: ColumnNames.ID,
  })
  parentEvent?: ReturnedLoanEvent;
  /**
   * User who updated the event status.
   */
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({
    name: "event_status_updated_by",
    referencedColumnName: ColumnNames.ID,
  })
  eventStatusUpdatedBy?: User;
  /**
   * Timestamp when the event status was updated.
   */
  @Column({
    name: "event_status_updated_on",
    type: "timestamptz",
    nullable: true,
  })
  eventStatusUpdatedOn?: Date;
  /**
   * Returned loan file name.
   */
  @Column({
    name: "file_name",
  })
  fileName: string;
  /**
   * Returned loan file sequence number.
   */
  @Column({
    name: "file_sequence_number",
  })
  fileSequenceNumber: number;
  /**
   * Returned loan file creation date.
   */
  @Column({
    name: "file_creation_date",
    type: "date",
  })
  fileCreationDate: string;
  /**
   * Customer number (Social Insurance Number).
   */
  @Column({
    name: "sin",
    type: "char",
  })
  sin: string;
  /**
   * Customer last name.
   */
  @Column({
    name: "last_name",
  })
  lastName: string;
  /**
   * Customer first name.
   */
  @Column({
    name: "first_name",
    nullable: true,
  })
  firstName?: string;
  /**
   * Customer middle names.
   */
  @Column({
    name: "middle_names",
    nullable: true,
  })
  middleNames?: string;
  /**
   * Customer birth date.
   */
  @Column({
    name: "date_of_birth",
    type: "date",
  })
  dateOfBirth: string;
  /**
   * Customer gender, validated against the system lookup
   * configuration for returned loan customer gender.
   */
  @Column({
    name: "gender",
  })
  gender: string;
  /**
   * Customer email.
   */
  @Column({
    name: "email",
    nullable: true,
  })
  email?: string;
  /**
   * The name that should appear on mail outs for this address.
   * This includes 'In Care Of' addresses.
   */
  @Column({
    name: "address_name",
    nullable: true,
  })
  addressName?: string;
  /**
   * Customer address line 1.
   */
  @Column({
    name: "address_line_1",
    nullable: true,
  })
  addressLine1?: string;
  /**
   * Customer address line 2.
   */
  @Column({
    name: "address_line_2",
    nullable: true,
  })
  addressLine2?: string;
  /**
   * Customer address city.
   */
  @Column({
    name: "city",
    nullable: true,
  })
  city?: string;
  /**
   * Customer address country code.
   */
  @Column({
    name: "country",
    nullable: true,
  })
  country?: string;
  /**
   * Country other than Canada.
   */
  @Column({
    name: "other_country",
    nullable: true,
  })
  otherCountry?: string;
  /**
   * Customer address province code, validated against the system lookup
   * configuration for province. Applicable to Canadian address only.
   */
  @Column({
    name: "province_code",
    nullable: true,
  })
  provinceCode?: string;
  /**
   * Customer address postal code.
   */
  @Column({
    name: "postal_zip_code",
    nullable: true,
  })
  postalZipCode?: string;
  /**
   * Customer home phone number.
   */
  @Column({
    name: "home_phone",
    nullable: true,
  })
  homePhone?: string;
  /**
   * Customer other phone number (Business or overseas).
   */
  @Column({
    name: "other_phone",
    nullable: true,
  })
  otherPhone?: string;
  /**
   * Date that the address information was last updated.
   */
  @Column({
    name: "address_effective_date",
    type: "date",
    nullable: true,
  })
  addressEffectiveDate?: string;
  /**
   * The date when the address is no longer valid.
   */
  @Column({
    name: "address_end_date",
    type: "date",
    nullable: true,
  })
  addressEndDate?: string;
  /**
   * Return reason, validated against the system lookup
   * configuration for returned loan reasons.
   */
  @Column({
    name: "return_reason",
  })
  returnReason: string;
  /**
   * Type of loan. FS - full-time loan, PS - part-time loan.
   */
  @Column({
    name: "loan_type",
    nullable: true,
  })
  loanType?: string;
  /**
   * Type of loan agreement.
   */
  @Column({
    name: "loan_agreement_type",
    nullable: true,
  })
  loanAgreementType?: string;
  /**
   * Issuing province.
   */
  @Column({
    name: "issuing_province",
    type: "char",
    nullable: true,
  })
  issuingProvince?: string;
  /**
   * Education institution code.
   */
  @Column({
    name: "education_institution_code",
    type: "char",
    nullable: true,
  })
  educationInstitutionCode?: string;
  /**
   * Loan class.
   */
  @Column({
    name: "loan_class",
    type: "char",
    nullable: true,
  })
  loanClass?: string;
  /**
   * Service Provider loan identification number - division code.
   */
  @Column({
    name: "loan_identification_division_code",
    type: "char",
    nullable: false,
  })
  loanIdentificationDivisionCode: string;
  /**
   * Service Provider loan identification number - loan number.
   */
  @Column({
    name: "loan_identification_loan_number",
  })
  loanIdentificationLoanNumber: number;
  /**
   * Contract number.
   */
  @Column({
    name: "contract_number",
  })
  contractNumber: number;
  /**
   * Consolidation date.
   */
  @Column({
    name: "consolidation_date",
    type: "date",
    nullable: true,
  })
  consolidationDate?: string;
  /**
   * Date of 'Return to Government' event.
   */
  @Column({
    name: "event_date",
    type: "date",
  })
  eventDate: string;
  /**
   * Date the borrower last acknowledged the debt in writing.
   */
  @Column({
    name: "acknowledgment_date",
    type: "date",
    nullable: true,
  })
  acknowledgmentDate?: string;
  /**
   * The final limitation start date provided by ministry user.
   */
  @Column({
    name: "original_due_date",
    type: "date",
  })
  originalDueDate: string;
  /**
   * The limitation start date calculated based on event date.
   */
  @Column({
    name: "calculated_limitation_start_date",
    type: "date",
  })
  calculatedLimitationStartDate: string;
  /**
   * Threshold date which is calculated based on file creation date to identify
   * if calculated limitation start date falls within this date.
   */
  @Column({
    name: "review_threshold_date",
    type: "date",
  })
  reviewThresholdDate: string;
  /**
   * Study end month stored as a date using first day of the month
   * (e.g. 2026-10 is stored as 2026-10-01).
   */
  @Column({
    name: "study_end_month",
    type: "date",
    nullable: true,
  })
  studyEndMonth?: string;
  /**
   * Original debt from this account.
   */
  @Column({
    name: "original_balance",
    type: "numeric",
    nullable: true,
    transformer: numericTransformer,
  })
  originalBalance?: number;
  /**
   * Total principal outstanding of the loan at time of return.
   */
  @Column({
    name: "total_principal_outstanding",
    type: "numeric",
    transformer: numericTransformer,
  })
  totalPrincipalOutstanding: number;
  /**
   * Accrued interest calculating from interest owing from date up to interest owing to date.
   */
  @Column({
    name: "accrued_interest",
    type: "numeric",
    transformer: numericTransformer,
  })
  accruedInterest: number;
  /**
   * Total returned amount.
   */
  @Column({
    name: "total_returned_amount",
    type: "numeric",
    transformer: numericTransformer,
  })
  totalReturnedAmount: number;
  /**
   * Interest owing from date.
   */
  @Column({
    name: "interest_owing_from_date",
    type: "date",
    nullable: true,
  })
  interestOwingFromDate?: string;
  /**
   * Interest owing to date.
   */
  @Column({
    name: "interest_owing_to_date",
    type: "date",
    nullable: true,
  })
  interestOwingToDate?: string;
  /**
   * Interest rate type. F - fixed interest rate, V - variable interest spread.
   */
  @Column({
    name: "interest_rate_type",
    type: "char",
    nullable: true,
  })
  interestRateType?: ReturnedLoanInterestRateType;
  /**
   * Interest rate (fixed rate).
   */
  @Column({
    name: "fixed_interest_rate",
    type: "numeric",
    nullable: true,
    transformer: numericTransformer,
  })
  fixedInterestRate?: number;
  /**
   * Interest spread for floating rate.
   */
  @Column({
    name: "variable_interest_spread",
    type: "numeric",
    nullable: true,
    transformer: numericTransformer,
  })
  variableInterestSpread?: number;
  /**
   * Note associated with ministry user review.
   */
  @OneToOne(() => Note, { nullable: true, cascade: ["insert", "update"] })
  @JoinColumn({
    name: "review_note_id",
    referencedColumnName: ColumnNames.ID,
  })
  reviewNote?: Note;

  /**
   * Versions of the returned loan event associated with the parent event.
   */
  @OneToMany(
    () => ReturnedLoanEvent,
    (versionApplication) => versionApplication.parentEvent,
    {
      nullable: false,
    },
  )
  versions: ReturnedLoanEvent[];
}

/**
 * Interest rate type of a returned loan.
 */
export enum ReturnedLoanInterestRateType {
  /**
   * Fixed interest rate.
   */
  Fixed = "F",
  /**
   * Variable interest rate.
   */
  Variable = "V",
}

/**
 * Maximum lengths of the returned loan event fields.
 */
export const ReturnedLoanFieldConstants = {
  lastNameMaxLength: 40,
  firstNameMaxLength: 20,
  middleNamesMaxLength: 40,
  addressNameMaxLength: 65,
  addressLine1MaxLength: 50,
  addressLine2MaxLength: 50,
  cityMaxLength: 30,
  otherCountryMaxLength: 28,
  postalCodeMaxLength: 15,
  phoneNumberRegex: /^\d{10}$/,
  emailMaxLength: 300,
} as const;

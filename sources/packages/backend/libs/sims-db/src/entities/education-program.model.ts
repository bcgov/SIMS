import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ColumnNames, TableNames } from "../constant";
import { RecordDataModel } from "./record.model";
import {
  Institution,
  Note,
  User,
  ProgramStatus,
  EducationProgramConfiguration,
} from ".";
import { ProgramIntensity } from "./program-intensity.type";

export const CREDENTIAL_TYPE_MAX_LENGTH = 50;
export const CIP_CODE_MAX_LENGTH = 50;
export const PROGRAM_NAME_MAX_LENGTH = 300;
export const PROGRAM_DESCRIPTION_MAX_LENGTH = 500;
export const INSTITUTION_PROGRAM_CODE_MAX_LENGTH = 50;
export const INSTITUTION_REGULATORY_BODY_MAX_LENGTH = 100;
export const PROGRAM_COMPLETION_YEARS_MAX_LENGTH = 50;

/**
 * The main resource table to store education programs related information.
 * Tombstone information to education programs shared across institution locations.
 */
@Entity({ name: TableNames.EducationPrograms })
export class EducationProgram extends RecordDataModel {
  /**
   * Auto-generated sequential primary key column.
   */
  @PrimaryGeneratedColumn()
  id: number;
  /**
   * Program name.
   */
  @Column({
    name: "program_name",
  })
  name: string;
  /**
   * Program description.
   */
  @Column({
    name: "program_description",
  })
  description?: string;
  /**
   * Credential types like: Diploma, Certificate, Degree, Masters, Doctorate, Other.
   */
  @Column({
    name: "credential_type",
    length: CREDENTIAL_TYPE_MAX_LENGTH,
  })
  credentialType: string;
  /**
   * Classification of Instructional Programs (CIP) Code.
   */
  @Column({
    name: "cip_code",
    length: CIP_CODE_MAX_LENGTH,
  })
  cipCode: string;
  /**
   * National Occupational Classification (NOC).
   */
  @Column({
    name: "noc_code",
  })
  nocCode: string;
  /**
   * SABC institution code, if this program has been approved for SABC funding before.
   */
  @Column({
    name: "sabc_code",
  })
  sabcCode: string;
  /**
   * Regulatory body code. Which regulatory body has approved your delivery of this program.
   */
  @Column({
    name: "regulatory_body",
  })
  regulatoryBody: string;
  /**
   * How will this Program be delivered - On site.
   */
  @Column({
    name: "delivered_on_site",
  })
  deliveredOnSite: boolean;
  /**
   * How will this Program be delivered - Online.
   */
  @Column({
    name: "delivered_online",
  })
  deliveredOnline: boolean;
  /**
   * Program course load calculation options like "Credit based" or "Hours based".
   */
  @Column({
    name: "course_load_calculation",
  })
  courseLoadCalculation: string;
  /**
   * Code for years required to complete this program.
   */
  @Column({
    name: "completion_years",
  })
  completionYears: string;
  /**
   * Approval status of the program like pending or approved.
   */
  @Column({
    name: "program_status",
    nullable: false,
    type: "enum",
    enum: ProgramStatus,
    enumName: "ProgramStatus",
  })
  programStatus: ProgramStatus;
  /**
   * Related institution.
   */
  @OneToOne(() => Institution, { eager: false, cascade: true })
  @JoinColumn({
    name: "institution_id",
    referencedColumnName: ColumnNames.ID,
  })
  institution: Institution;
  /**
   * If program_intensity is yes, then the program is both Full-Time and Part-Time,
   * if program_intensity is no, then the program is only Full-Time basis.
   */
  @Column({
    name: "program_intensity",
    nullable: false,
    type: "enum",
    enum: ProgramIntensity,
    enumName: "ProgramIntensity",
  })
  programIntensity: ProgramIntensity;

  /**
   * Institution program code of the given program
   */
  @Column({
    name: "institution_program_code",
  })
  institutionProgramCode?: string;

  /**
   * Identifier for aviation program.
   */
  @Column({
    name: "is_aviation_program",
  })
  isAviationProgram?: string;

  /**
   * Aviation program credential types.
   */
  @Column({
    name: "credential_types_aviation",
    type: "jsonb",
    nullable: true,
  })
  credentialTypesAviation?: AviationProgramCredentialTypes;

  /**
   * Identifier for Work Integrated(WIL) Learning component.
   */
  @Column({
    name: "has_wil_component",
  })
  hasWILComponent: string;

  /**
   * Education program submitted date.
   */
  @Column({
    name: "submitted_date",
    type: "timestamptz",
    nullable: false,
  })
  submittedDate: Date;

  /**
   * Education program assessed date.
   */
  @Column({
    name: "assessed_date",
    type: "timestamptz",
    nullable: true,
  })
  assessedDate?: Date;

  /**
   * Education program note.
   */
  @OneToOne(() => Note, { eager: false, cascade: true, nullable: true })
  @JoinColumn({
    name: "program_note",
    referencedColumnName: ColumnNames.ID,
  })
  programNote?: Note;

  /**
   * Education program assessed by.
   */
  @ManyToOne(() => User, { eager: false, nullable: true })
  @JoinColumn({
    name: "assessed_by",
    referencedColumnName: "id",
  })
  assessedBy?: User;

  /**
   * Education program submitted by.
   */
  @ManyToOne(() => User, { eager: false, nullable: true })
  @JoinColumn({
    name: "submitted_by",
    referencedColumnName: "id",
  })
  submittedBy: User;

  /**
   * Federal field of study code calculated based on the CIP code and the credential type.
   */
  @Column({
    name: "field_of_study_code",
  })
  fieldOfStudyCode: number;

  /**
   * Indicates if an education program is active and should be available, for instance,
   * for students creating new applications or institutions completing PIRs.
   */
  @Column({
    name: "is_active",
    nullable: false,
  })
  isActive: boolean;

  /**
   * Last user id that updated the {@link isActive} column value on DB.
   * If null, the {@link isActive} value has never changed since its creation.
   */
  @ManyToOne(() => User, { eager: false, nullable: true })
  @JoinColumn({
    name: "is_active_updated_by",
    referencedColumnName: ColumnNames.ID,
  })
  isActiveUpdatedBy?: User;

  /**
   * Last date and time the {@link isActive} column value was updated on DB.
   * If null, the {@link isActive} value has never changed since its creation.
   */
  @Column({
    name: "is_active_updated_on",
    type: "timestamptz",
    nullable: true,
  })
  isActiveUpdatedOn?: Date;

  /**
   * Dynamic program data captured based on the associated {@link programConfiguration}.
   */
  @Column({
    name: "program_data",
    type: "jsonb",
  })
  programData: Record<string, unknown>;

  /**
   * Dynamic form configuration used to create and validate this education program.
   */
  @ManyToOne(() => EducationProgramConfiguration, {
    nullable: false,
  })
  @JoinColumn({
    name: "program_configuration_id",
    referencedColumnName: ColumnNames.ID,
  })
  programConfiguration: EducationProgramConfiguration;

  /**
   * The immediate previous program, from the previous program year,
   * from which the current program was renewed.
   */
  @OneToOne(
    () => EducationProgram,
    (educationProgram) => educationProgram.renewedProgram,
  )
  @JoinColumn({
    name: "preceding_program_id",
    referencedColumnName: ColumnNames.ID,
  })
  precedingProgram?: EducationProgram;

  /**
   * The first program in the renewal chain from which
   * the current program was renewed.
   */
  @ManyToOne(() => EducationProgram)
  @JoinColumn({
    name: "parent_program_id",
    referencedColumnName: ColumnNames.ID,
  })
  parentProgram?: EducationProgram;

  /**
   * The program, from the next program year, created when
   * the current program was renewed.
   * Inverse side of {@link precedingProgram}.
   */
  @OneToOne(
    () => EducationProgram,
    (educationProgram) => educationProgram.precedingProgram,
  )
  renewedProgram?: EducationProgram;
}

/**
 * Aviation program credential types.
 */
export interface AviationProgramCredentialTypes {
  commercialPilotTraining: boolean;
  instructorsRating: boolean;
  endorsements: boolean;
  privatePilotTraining: boolean;
}

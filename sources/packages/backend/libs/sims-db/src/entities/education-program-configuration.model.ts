import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ColumnNames, TableNames } from "../constant";
import { BaseModel } from "./base.model";
import { ProgramYear } from "./program-year.model";

/**
 * Dynamic form configuration used to create and validate an education program
 * for a particular program year.
 */
@Entity({ name: TableNames.EducationProgramsConfigurations })
export class EducationProgramConfiguration extends BaseModel {
  /**
   * Auto-generated sequential primary key column.
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Visual schema used to render the dynamic education program form.
   */
  @Column({
    name: "visual_schema",
    type: "jsonb",
  })
  visualSchema: unknown;

  /**
   * Validation schema used to validate the dynamic education program form.
   */
  @Column({
    name: "validation_schema",
    type: "jsonb",
  })
  validationSchema: unknown;

  /**
   * Adaptation applied to program data saved with another configuration
   * before the data is used with this configuration.
   * Currently, it adapts program data from a previous configuration, which
   * is not necessarily the immediately preceding one.
   * An empty object means no adaptation.
   */
  @Column({
    name: "program_data_adaptation",
    type: "jsonb",
  })
  programDataAdaptation: ProgramDataAdaptation;

  /**
   * Program year associated with this configuration.
   */
  @ManyToOne(() => ProgramYear, { eager: false, nullable: false })
  @JoinColumn({
    name: "program_year_id",
    referencedColumnName: ColumnNames.ID,
  })
  programYear: ProgramYear;

  /**
   * Indicates if the configuration is the active one for the program year.
   */
  @Column({
    name: "is_active",
  })
  isActive: boolean;
}

/**
 * Adaptation applied to the program data saved with another configuration.
 * Each key is a top-level program data property and each value is a JSONata
 * expression evaluated against the original program data, or null to remove
 * the property. The results are merged over the original program data, and an
 * expression resulting in undefined also removes the property.
 * An empty object means no adaptation.
 */
export type ProgramDataAdaptation = Record<string, string | null>;

import jsonata from "jsonata";
import { EducationProgramDynamicConfiguration } from "../education-program-save.models";

/**
 * Program configuration properties required to adapt the program data.
 */
export type ProgramDataAdaptationConfiguration = Pick<
  EducationProgramDynamicConfiguration,
  "configurationId" | "updatedAt" | "programDataAdaptation"
>;

/**
 * Adaptation expression compiled for a program data property.
 */
export interface CompiledPropertyAdaptation {
  /**
   * Top-level program data property to be adapted.
   */
  property: string;
  /**
   * Compiled JSONata expression, or null when the property must be removed.
   */
  expression: jsonata.Expression | null;
}

/**
 * Compiled adaptation of a specific version of a program configuration.
 */
export interface CompiledProgramDataAdaptation {
  /**
   * Version of the configuration (updatedAt time) the adaptation was compiled from.
   */
  updatedAt: number;
  /**
   * Compiled adaptation for each program data property.
   */
  properties: CompiledPropertyAdaptation[];
}

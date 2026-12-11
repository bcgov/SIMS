import { ProgramStatus } from "@sims/sims-db";

export interface ProgramDeliveryTypes {
  deliveredOnSite: boolean;
  deliveredOnline: boolean;
}

/**
 * Education Program Summary.
 * Includes the count of total offerings and location information.
 */
export interface EducationProgramSummary {
  programId: number;
  programName: string;
  programStatus: ProgramStatus;
  isActive: boolean;
  submittedDate: Date;
  totalOfferings: number;
  locationId: number;
  locationName: string;
  cipCode: string;
  sabcCode?: string;
  credentialType: string;
}

/**
 * Education Program with selected location for pending programs queue.
 */
export class PendingEducationProgram {
  id: number;
  name: string;
  submittedDate: Date;
  institution: {
    id: number;
    operatingName: string;
  };
  selectedLocationId: number;
}

/**
 * Keys of calculated data for education programs.
 */
export enum ProgramCalculatedDataKey {
  FieldOfStudyCode = "fieldOfStudyCode",
}

/**
 * Evaluation result for calculated data of education programs.
 */
export interface ProgramEvaluationResult {
  [ProgramCalculatedDataKey.FieldOfStudyCode]?: number;
}

export interface ProgramEvaluationContext {
  isBCPublic: boolean;
  isBCPrivate: boolean;
}

import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";
import {
  EducationProgramService,
  InstitutionUserAuthorizations,
  EducationProgramConfigurationRetrievalService,
  EducationProgramDataAdaptationService,
  ProgramConfigurationCriteria,
  RequiredProgramConfiguration,
} from "../../services";
import {
  EducationProgramAPIOutDTO,
  EducationProgramConfigurationAPIOutDTO,
  ProgramRenewalStatus,
} from "./models/education-program.dto";
import { EducationProgram } from "@sims/sims-db";
import { credentialTypeToDisplay, getUserFullName } from "../../utilities";
import { CustomNamedError } from "@sims/utilities";
import {
  EDUCATION_PROGRAM_NOT_FOUND,
  EDUCATION_PROGRAM_INVALID_OPERATION,
} from "../../constants";
import { InstitutionService } from "../../services/institution/institution.service";
import { InstitutionUserTypes } from "../../auth";
import { OptionItemAPIOutDTO } from "../models/common.dto";

@Injectable()
export class EducationProgramControllerService {
  constructor(
    private readonly programService: EducationProgramService,
    private readonly educationProgramConfigurationRetrievalService: EducationProgramConfigurationRetrievalService,
    private readonly institutionService: InstitutionService,
    private readonly educationProgramDataAdaptationService: EducationProgramDataAdaptationService,
  ) {}

  /**
   * Education program information shared between the Ministry and the Institution.
   * @param programId program id.
   * @param institutionId when provided, ensures the proper authorization
   * checking if the institution has access to the program.
   * @returns programs information.
   * */
  async getEducationProgram(
    programId: number,
    institutionId?: number,
  ): Promise<EducationProgramAPIOutDTO> {
    const program = await this.programService.getEducationProgramDetails(
      programId,
      institutionId,
    );
    if (!program) {
      throw new NotFoundException("Not able to find the requested program.");
    }
    if (!program.programConfiguration?.id) {
      throw new Error("Program configuration not found.");
    }
    // Ensure the program configuration is retrieved from the same place
    // for creation, edit, and renewal operations.
    const programConfiguration = await this.getEducationProgramConfiguration(
      program.institution.id,
      {
        requiredConfiguration:
          RequiredProgramConfiguration.ProgramAssociatedConfiguration,
        programId,
      },
      { programDataSource: { programData: program.programData } },
    );
    return {
      id: program.id,
      institutionId: program.institution.id,
      institutionName: program.institution.operatingName,
      submittedDate: program.submittedDate,
      submittedBy: getUserFullName(program.submittedBy),
      assessedDate: program.assessedDate,
      assessedBy: getUserFullName(program.assessedBy),
      // Program attributes persisted in dedicated columns, independent
      // of the dynamic program data shape defined by the configuration.
      // Kept for backward compatibility.
      name: program.name,
      description: program.description,
      programStatus: program.programStatus,
      credentialType: program.credentialType,
      credentialTypeToDisplay: credentialTypeToDisplay(program.credentialType),
      cipCode: program.cipCode,
      nocCode: program.nocCode,
      sabcCode: program.sabcCode,
      institutionProgramCode: program.institutionProgramCode,
      programIntensity: program.programIntensity,
      isActive: program.isActive,
      ...programConfiguration,
    };
  }

  /**
   * Retrieves the configuration for an education program, including the dynamic
   * program data, visual schema, and validation schema.
   * Allows ensuring the program configuration is retrieved consistently from the same place
   * for creation, renewal, view, and update operations.
   * @param institutionId the ID of the institution for which the configuration is being retrieved.
   * @param programConfigurationCriteria the criteria to retrieve the program configuration,
   * based on the required configuration.
   * @param options additional options for retrieving the configuration.
   * - `programDataSource` optional program data to be returned with the configuration.
   *   - `programData` program data to be returned.
   *   - `programConfigurationId` ID of the configuration the program data was saved with.
   *   Required only when the retrieved configuration can be different from the one the
   *   program data was saved with (e.g. renewal or update). When provided and different
   *   from the retrieved configuration, the program data is adapted to the retrieved
   *   configuration using its program data adaptation. When not provided, the program
   *   data is returned as is.
   * @returns the education program configuration, including dynamic program data, visual schema, and validation schema.
   */
  async getEducationProgramConfiguration(
    institutionId: number,
    programConfigurationCriteria: ProgramConfigurationCriteria,
    options?: {
      programDataSource?: {
        programData: Record<string, unknown>;
        programConfigurationId?: number;
      };
    },
  ): Promise<EducationProgramConfigurationAPIOutDTO> {
    const configuration =
      await this.educationProgramConfigurationRetrievalService.getEducationProgramConfiguration(
        institutionId,
        programConfigurationCriteria,
      );
    let programData = options?.programDataSource?.programData;
    const sourceConfigurationId =
      options?.programDataSource?.programConfigurationId;
    if (
      programData &&
      sourceConfigurationId &&
      sourceConfigurationId !== configuration.configurationId
    ) {
      programData =
        await this.educationProgramDataAdaptationService.adaptProgramData(
          configuration,
          programData,
        );
    }
    return {
      configurationId: configuration.configurationId,
      programYearId: configuration.programYearId,
      programYearName: configuration.programYearName,
      hasActiveProgramYearConfiguration:
        configuration.hasActiveProgramYearConfiguration,
      programData: {
        ...programData,
        context: {
          isFullUpdateRestricted: configuration.context.isFullUpdateRestricted,
          isBCPrivate: configuration.context.isBCPrivate,
          isBCInstitution: configuration.context.isBCInstitution,
        },
      },
      visualSchema: configuration.visualSchema,
      validationSchema: configuration.validationSchema,
    };
  }

  /**
   * Allows a program to be deactivated by an Institution.
   * @param programId program to be updated.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param options method options.
   * - `institutionId` institution used for authorization.
   */
  async deactivateProgram(
    programId: number,
    auditUserId: number,
    options: {
      institutionId: number;
    },
  ): Promise<void>;
  /**
   * Allows a program to be deactivated by the Ministry providing additional notes.
   * @param programId program to be updated.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param options method options.
   * - `notes` notes associated with the change.
   */
  async deactivateProgram(
    programId: number,
    auditUserId: number,
    options: {
      notes: string;
    },
  ): Promise<void>;
  /**
   * Allows a program to be deactivated.
   * @param programId program to be updated.
   * @param auditUserId user that should be considered the one that is causing the changes.
   * @param options method options.
   * - `institutionId` institution used for authorization.
   * - `notes` notes associated with the change.
   */
  async deactivateProgram(
    programId: number,
    auditUserId: number,
    options?: {
      institutionId?: number;
      notes?: string;
    },
  ): Promise<void> {
    try {
      await this.programService.updateEducationProgramIsActive(
        programId,
        auditUserId,
        false,
        options,
      );
    } catch (error: unknown) {
      if (error instanceof CustomNamedError) {
        if (error.name === EDUCATION_PROGRAM_NOT_FOUND) {
          throw new NotFoundException(error.message);
        }
        if (error.name === EDUCATION_PROGRAM_INVALID_OPERATION) {
          throw new UnprocessableEntityException(error.message);
        }
      }
      throw error;
    }
  }

  /**
   * Checks if the user is authorized to create or modify programs for the institution.
   * User should have a user type different from read-only user.
   * @param userToken user token.
   * @throws ForbiddenException if the user is not authorized.
   */
  checkInstitutionAuthorization(
    institutionUserAuthorizations: InstitutionUserAuthorizations,
  ): void {
    const isAuthorized = institutionUserAuthorizations.hasUserTypeAtAnyLocation(
      InstitutionUserTypes.user,
    );
    if (!isAuthorized) {
      throw new ForbiddenException(
        "You are not authorized to create or modify a program.",
      );
    }
  }

  /**
   * Get programs for a particular institution.
   * @param institutionId ID of the institution.
   * @param options Method options:
   * - `isIncludeInActiveProgram`: If isIncludeInActiveProgram, then both active
   * and not active education program is considered.
   * @returns Programs under the specified institution.
   */
  async getProgramsListForInstitutions(
    institutionId: number,
    options?: { isIncludeInActiveProgram?: boolean },
  ): Promise<OptionItemAPIOutDTO[]> {
    const institutionExists =
      await this.institutionService.institutionExists(institutionId);
    if (!institutionExists) {
      throw new NotFoundException(`Institution ID ${institutionId} not found.`);
    }
    const programs = await this.programService.getPrograms(
      institutionId,
      options,
    );
    return programs.map((program) => ({
      id: program.id,
      description: program.name,
    }));
  }

  /**
   * Gets the status of an education program's renewal into the next program year.
   * Only active programs can be renewed.
   * @param program education program to get the renewal status for.
   * @param hasNextProgramConfigurationForRenewal indicates if the next program
   * year has an active configuration for the renewal.
   * @returns renewal status of the education program.
   */
  getProgramRenewalStatus(
    program: Pick<EducationProgram, "isActive" | "renewedProgram">,
    hasNextProgramConfigurationForRenewal: boolean,
  ): ProgramRenewalStatus {
    if (program.renewedProgram) {
      return ProgramRenewalStatus.Renewed;
    }
    if (program.isActive && hasNextProgramConfigurationForRenewal) {
      return ProgramRenewalStatus.Available;
    }
    return ProgramRenewalStatus.NotAvailable;
  }
}

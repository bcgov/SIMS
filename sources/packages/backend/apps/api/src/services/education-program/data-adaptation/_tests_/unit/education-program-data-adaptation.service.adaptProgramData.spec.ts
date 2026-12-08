import { ProgramDataAdaptation } from "@sims/sims-db";
import { EducationProgramDataAdaptationService } from "../../education-program-data-adaptation.service";
import { ProgramDataAdaptationConfiguration } from "../../education-program-data-adaptation.models";

describe("EducationProgramDataAdaptationService-adaptProgramData", () => {
  const PROGRAM_DATA = {
    programName: "Program name",
    cipCode: "11.1111",
    completionYears: "12WeeksTo52Weeks",
    eslEligibility: "lessThan20",
    isAviationProgram: "yes",
    credentialTypesAviation: ["commercialPilotTraining"],
    minHoursWeekAvi: "yes",
  };
  let service: EducationProgramDataAdaptationService;

  beforeEach(() => {
    service = new EducationProgramDataAdaptationService();
  });

  it("Should return the same program data when the configuration has an empty program data adaptation.", async () => {
    // Act
    const result = await service.adaptProgramData(
      createConfiguration({}),
      PROGRAM_DATA,
    );

    // Assert
    expect(result).toBe(PROGRAM_DATA);
  });

  it("Should change, reset, restructure, and remove the properties when the configuration has a program data adaptation.", async () => {
    // Arrange
    const configuration = createConfiguration({
      // Value change.
      completionYears:
        "completionYears = '12WeeksTo52Weeks' ? '53WeeksTo59Weeks' : completionYears",
      // Reset.
      eslEligibility: null,
      // Restructure, using properties removed by the adaptation.
      aviation:
        "isAviationProgram = 'yes' ? { 'credentialTypes': credentialTypesAviation, 'minHoursWeek': minHoursWeekAvi }",
      credentialTypesAviation: null,
      minHoursWeekAvi: null,
      // Expression resulting in undefined.
      cipCode: "nonExistingProperty",
      // Expression resulting in null.
      programName: "null",
    });

    // Act
    const result = await service.adaptProgramData(configuration, PROGRAM_DATA);

    // Assert
    expect(result).toStrictEqual({
      programName: null,
      completionYears: "53WeeksTo59Weeks",
      isAviationProgram: PROGRAM_DATA.isAviationProgram,
      aviation: {
        credentialTypes: PROGRAM_DATA.credentialTypesAviation,
        minHoursWeek: PROGRAM_DATA.minHoursWeekAvi,
      },
    });
    // The original program data is not changed.
    expect(PROGRAM_DATA.eslEligibility).toBe("lessThan20");
  });

  it("Should evaluate all the expressions against the original program data when an expression uses a property changed by a previous expression.", async () => {
    // Arrange
    const configuration = createConfiguration({
      programName: "'Changed name'",
      originalProgramName: "programName",
    });

    // Act
    const result = await service.adaptProgramData(configuration, PROGRAM_DATA);

    // Assert
    expect(result.programName).toBe("Changed name");
    expect(result.originalProgramName).toBe(PROGRAM_DATA.programName);
  });

  it("Should throw an error naming the property when an expression is invalid.", async () => {
    // Arrange
    const configuration = createConfiguration(
      { programName: "$uppercase(" },
      { configurationId: 123 },
    );

    // Act/Assert
    await expect(
      service.adaptProgramData(configuration, PROGRAM_DATA),
    ).rejects.toThrow(
      "There was an error while compiling the program data adaptation for the property 'programName' of the program configuration 123.",
    );
  });

  it("Should use the updated program data adaptation when the configuration was changed.", async () => {
    // Arrange
    const firstVersion = createConfiguration(
      { programName: "'First version'" },
      { updatedAt: new Date("2026-01-01T00:00:00Z") },
    );
    const secondVersion = createConfiguration(
      { programName: "'Second version'" },
      { updatedAt: new Date("2026-02-01T00:00:00Z") },
    );

    // Act
    const firstResult = await service.adaptProgramData(
      firstVersion,
      PROGRAM_DATA,
    );
    const secondResult = await service.adaptProgramData(
      secondVersion,
      PROGRAM_DATA,
    );

    // Assert
    expect(firstResult.programName).toBe("First version");
    expect(secondResult.programName).toBe("Second version");
  });

  /**
   * Creates the configuration defining the program data adaptation.
   * @param programDataAdaptation program data adaptation.
   * @param options configuration options.
   * - `configurationId` configuration ID. Defaults to 1.
   * - `updatedAt` configuration version. Defaults to a fixed date.
   * @returns configuration defining the program data adaptation.
   */
  function createConfiguration(
    programDataAdaptation: ProgramDataAdaptation,
    options?: { configurationId?: number; updatedAt?: Date },
  ): ProgramDataAdaptationConfiguration {
    return {
      configurationId: options?.configurationId ?? 1,
      updatedAt: options?.updatedAt ?? new Date("2026-01-01T00:00:00Z"),
      programDataAdaptation,
    };
  }
});

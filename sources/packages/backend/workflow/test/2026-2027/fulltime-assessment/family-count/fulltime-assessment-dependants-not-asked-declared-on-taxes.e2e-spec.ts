import { YesNoOptions } from "@sims/test-utils";
import { addToDateOnlyString } from "@sims/utilities";
import { PROGRAM_YEAR } from "../../constants/program-year.constants";
import {
  createFakeConsolidatedFulltimeData,
  executeFullTimeAssessmentForProgramYear,
  ZeebeMockedClient,
} from "../../../test-utils";
import { StudentDependent } from "../../../models";

/**
 * The form does not ask the "Declared on taxes due to a disability" question for
 * dependants who are under 12 years old on the offering study start date. For these
 * dependants the application data has no declaredOnTaxes value.
 */
describe(`E2E Test Workflow fulltime-assessment-${PROGRAM_YEAR}-dependants-not-asked-declared-on-taxes.`, () => {
  it("Should count an infant dependant in the infant quantity when the declared on taxes answer is not present.", async () => {
    // Arrange
    const assessmentConsolidatedData =
      createFakeConsolidatedFulltimeData(PROGRAM_YEAR);
    assessmentConsolidatedData.studentDataDependants = [
      {
        dateOfBirth: addToDateOnlyString(
          assessmentConsolidatedData.offeringStudyStartDate,
          -6,
          "months",
        ),
        attendingPostSecondarySchool: YesNoOptions.No,
      } as StudentDependent,
    ];

    // Act
    const calculatedAssessment = await executeFullTimeAssessmentForProgramYear(
      PROGRAM_YEAR,
      assessmentConsolidatedData,
    );

    // Assert
    expect(
      calculatedAssessment.variables.calculatedDataDependantInfantQuantity,
    ).toBe(1);
    expect(
      calculatedAssessment.variables
        .calculatedDataDependantChildInDaycareQuantity,
    ).toBe(0);
  });

  it("Should count a dependant under 12 years old in the daycare quantity when the declared on taxes answer is not present.", async () => {
    // Arrange
    const assessmentConsolidatedData =
      createFakeConsolidatedFulltimeData(PROGRAM_YEAR);
    assessmentConsolidatedData.studentDataDependants = [
      {
        dateOfBirth: addToDateOnlyString(
          assessmentConsolidatedData.offeringStudyStartDate,
          -5,
          "years",
        ),
        attendingPostSecondarySchool: YesNoOptions.No,
      } as StudentDependent,
    ];

    // Act
    const calculatedAssessment = await executeFullTimeAssessmentForProgramYear(
      PROGRAM_YEAR,
      assessmentConsolidatedData,
    );

    // Assert
    expect(
      calculatedAssessment.variables
        .calculatedDataDependantChildInDaycareQuantity,
    ).toBe(1);
    expect(
      calculatedAssessment.variables.calculatedDataDependantInfantQuantity,
    ).toBe(0);
  });

  it("Should count dependants under 12 years old with and without the declared on taxes answer and not count dependants declared on taxes.", async () => {
    // Arrange
    const assessmentConsolidatedData =
      createFakeConsolidatedFulltimeData(PROGRAM_YEAR);
    const studyStartDate = assessmentConsolidatedData.offeringStudyStartDate;
    assessmentConsolidatedData.studentDataDependants = [
      // Infant without the declared on taxes answer.
      {
        dateOfBirth: addToDateOnlyString(studyStartDate, -6, "months"),
        attendingPostSecondarySchool: YesNoOptions.No,
      } as StudentDependent,
      // Child under 12 years old without the declared on taxes answer.
      {
        dateOfBirth: addToDateOnlyString(studyStartDate, -5, "years"),
        attendingPostSecondarySchool: YesNoOptions.No,
      } as StudentDependent,
      // Child under 12 years old with the declared on taxes answer as "no".
      {
        dateOfBirth: addToDateOnlyString(studyStartDate, -8, "years"),
        attendingPostSecondarySchool: YesNoOptions.No,
        declaredOnTaxes: YesNoOptions.No,
      },
      // Child 12 years old declared on taxes due to a disability.
      {
        dateOfBirth: addToDateOnlyString(studyStartDate, -12, "years"),
        attendingPostSecondarySchool: YesNoOptions.No,
        declaredOnTaxes: YesNoOptions.Yes,
      },
    ];

    // Act
    const calculatedAssessment = await executeFullTimeAssessmentForProgramYear(
      PROGRAM_YEAR,
      assessmentConsolidatedData,
    );

    // Assert
    expect(
      calculatedAssessment.variables.calculatedDataDependantInfantQuantity,
    ).toBe(1);
    expect(
      calculatedAssessment.variables
        .calculatedDataDependantChildInDaycareQuantity,
    ).toBe(2);
  });

  afterAll(async () => {
    // Closes the singleton instance created during test executions.
    await ZeebeMockedClient.getMockedZeebeInstance().close();
  });
});

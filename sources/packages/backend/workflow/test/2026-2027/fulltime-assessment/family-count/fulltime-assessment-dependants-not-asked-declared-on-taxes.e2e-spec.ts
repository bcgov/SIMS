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
 * On the PIR path the question is asked based on the program year end date, so a
 * dependant who turns 12 after the study start date may still be declared on taxes.
 */
describe(`E2E Test Workflow fulltime-assessment-${PROGRAM_YEAR}-dependants-not-asked-declared-on-taxes.`, () => {
  it("Should count dependants under 12 years old who were not asked or answered no to the declared on taxes question and not count dependants under 12 years old declared on taxes.", async () => {
    // Arrange
    const assessmentConsolidatedData =
      createFakeConsolidatedFulltimeData(PROGRAM_YEAR);
    const studyStartDate = assessmentConsolidatedData.offeringStudyStartDate;
    assessmentConsolidatedData.studentDataDependants = [
      // Infant not asked the declared on taxes question.
      {
        dateOfBirth: addToDateOnlyString(studyStartDate, -6, "months"),
        attendingPostSecondarySchool: YesNoOptions.No,
      } as StudentDependent,
      // Child under 12 years old not asked the declared on taxes question.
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
      // Child under 12 years old on the study start date declared on taxes due to a
      // disability, which is possible when the question was answered during the PIR.
      {
        dateOfBirth: addToDateOnlyString(studyStartDate, -11, "years"),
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

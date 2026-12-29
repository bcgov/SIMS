import { IsNotEmpty, Matches, MaxLength } from "class-validator";

/**
 * Payload required to set up the CRA income verification release load test.
 */
export class SetupCRAIncomeVerificationReleaseAPIInDTO {
  /**
   * Identifier of the execution, appended to the fake students user names so
   * different executions do not share students and their assessments sequencing.
   */
  @IsNotEmpty()
  @MaxLength(30)
  @Matches(/^[a-zA-Z0-9]+$/)
  runId: string;
}

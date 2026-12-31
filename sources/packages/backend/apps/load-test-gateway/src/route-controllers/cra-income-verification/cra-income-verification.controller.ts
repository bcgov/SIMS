import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
} from "@nestjs/common";
import {
  CRAIncomeVerificationLoadTestService,
  CRAReleaseResponse,
  CRAReleaseSetupResponse,
  CRAReleaseStatusResponse,
} from "../../services";
import { SetupCRAIncomeVerificationReleaseAPIInDTO } from "./models/cra-income-verification.dto";

/**
 * Load test endpoints to reproduce the release of multiple assessment workflows
 * when the CRA income verification responses are received.
 */
@Controller("cra-income-verification")
export class CRAIncomeVerificationController {
  constructor(
    private readonly craIncomeVerificationLoadTestService: CRAIncomeVerificationLoadTestService,
  ) {}

  /**
   * Creates submitted applications (one per fake student) and starts their assessment
   * workflows. With the CRA income verification bypass disabled on the workers, the
   * workflows park waiting for the CRA response.
   * @param iterations number of applications to create and workflows to start.
   * @param payload setup payload with the run id.
   * @returns setup summary.
   */
  @Post("setup/:iterations")
  @HttpCode(200)
  async setup(
    @Param("iterations", ParseIntPipe) iterations: number,
    @Body() payload: SetupCRAIncomeVerificationReleaseAPIInDTO,
  ): Promise<CRAReleaseSetupResponse> {
    return this.craIncomeVerificationLoadTestService.setup(
      iterations,
      payload.runId,
    );
  }

  /**
   * Gets the status of the run to allow waiting for all workflows to park
   * waiting for CRA and, after the release, for all assessments to be completed.
   * @param runId run id provided during the setup.
   * @returns run status.
   */
  @Get("status/:runId")
  async status(
    @Param("runId") runId: string,
  ): Promise<CRAReleaseStatusResponse> {
    return this.craIncomeVerificationLoadTestService.getStatus(runId);
  }

  /**
   * Releases all income verifications of the run waiting for the CRA response,
   * mirroring the CRA response integration job behavior.
   * @param runId run id provided during the setup.
   * @returns release summary.
   */
  @Post("release/:runId")
  @HttpCode(200)
  async release(@Param("runId") runId: string): Promise<CRAReleaseResponse> {
    return this.craIncomeVerificationLoadTestService.release(runId);
  }
}

import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UnprocessableEntityException,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from "@nestjs/swagger";
import { UserGroups } from "../../auth/user-groups.enum";
import { AuthorizedParties } from "../../auth/authorized-parties.enum";
import {
  AllowAuthorizedParty,
  Groups,
  Roles,
  UserToken,
} from "../../auth/decorators";
import BaseController from "../BaseController";
import { ClientTypeBaseRoute } from "../../types";
import {
  AESTScholasticStandingAPIInDTO,
  ReverseScholasticStandingAPIInDTO,
  ScholasticStandingDetailsAPIOutDTO,
  ScholasticStandingSubmittedDetailsAPIOutDTO,
  ScholasticStandingSummaryDetailsAPIOutDTO,
} from "./models/student-scholastic-standings.dto";
import { ScholasticStandingControllerService } from "..";
import {
  ScholasticStandingReversalService,
  StudentScholasticStandingsService,
  StudentService,
} from "../../services";
import { IUserToken, Role } from "../../auth";
import { CustomNamedError } from "@sims/utilities";
import {
  SCHOLASTIC_STANDING_NOT_FOUND,
  SCHOLASTIC_STANDING_REVERSAL_NOT_ALLOWED,
  SCHOLASTIC_STANDING_REVERSAL_NOT_UPDATED,
} from "../../constants";
import { SCHOLASTIC_STANDING_REVERSAL_ALLOWED_TRIGGER_TYPES } from "../../utilities";
import { ActiveApplicationDataAPIOutDTO } from "../institution-locations/models/application.dto";
import { PrimaryIdentifierAPIOutDTO } from "../models/primary.identifier.dto";

/**
 * Scholastic standing controller for AEST Client.
 */
@AllowAuthorizedParty(AuthorizedParties.aest)
@Groups(UserGroups.AESTUser)
@Controller("scholastic-standing")
@ApiTags(`${ClientTypeBaseRoute.AEST}-scholastic-standing`)
export class ScholasticStandingAESTController extends BaseController {
  constructor(
    private readonly scholasticStandingControllerService: ScholasticStandingControllerService,
    private readonly scholasticStandingReversalService: ScholasticStandingReversalService,
    private readonly studentScholasticStandingsService: StudentScholasticStandingsService,
    private readonly studentService: StudentService,
  ) {
    super();
  }

  /**
   * Get Scholastic Standing submitted details.
   * @param scholasticStandingId scholastic standing id.
   * @returns Scholastic Standing.
   */
  @Get(":scholasticStandingId")
  @ApiNotFoundResponse({
    description: "Scholastic Standing not found.",
  })
  async getScholasticStanding(
    @Param("scholasticStandingId", ParseIntPipe) scholasticStandingId: number,
  ): Promise<ScholasticStandingSubmittedDetailsAPIOutDTO> {
    return this.scholasticStandingControllerService.getScholasticStanding(
      scholasticStandingId,
    );
  }

  /**
   * Get the active application details required for the Ministry
   * to report a scholastic standing change on behalf of an institution.
   * @param applicationId application id.
   * @returns active application details.
   */
  @Roles(Role.StudentReportAChange)
  @Get("application/:applicationId")
  @ApiNotFoundResponse({ description: "Application not found." })
  async getActiveApplication(
    @Param("applicationId", ParseIntPipe) applicationId: number,
  ): Promise<ActiveApplicationDataAPIOutDTO> {
    return this.scholasticStandingControllerService.getActiveApplication(
      applicationId,
    );
  }

  /**
   * Save a scholastic standing change reported by the Ministry on behalf of an institution,
   * creating a new assessment when applicable and a student note with the reason for the change.
   * @param applicationId application id.
   * @param payload scholastic standing data and the note for the change.
   * @param userToken user token.
   * @returns created scholastic standing id.
   */
  @Roles(Role.StudentReportAChange)
  @Post("application/:applicationId")
  @ApiBadRequestResponse({ description: "Invalid form data." })
  @ApiUnprocessableEntityResponse({
    description:
      "Application not found or invalid current assessment or offering or application status," +
      " or application is archived and no longer eligible to request changes," +
      " or number of unsuccessful weeks cannot exceed the number of offering weeks.",
  })
  async saveScholasticStanding(
    @Param("applicationId", ParseIntPipe) applicationId: number,
    @Body() payload: AESTScholasticStandingAPIInDTO,
    @UserToken() userToken: IUserToken,
  ): Promise<PrimaryIdentifierAPIOutDTO> {
    return this.scholasticStandingControllerService.saveScholasticStanding(
      applicationId,
      payload.data,
      userToken.userId,
      { note: payload.note },
    );
  }

  /**
   * Get Scholastic Standing summary details.
   * @param studentId student id to retrieve the scholastic standing summary details.
   * @returns Scholastic Standing Summary details.
   */
  @Get("summary/student/:studentId")
  @ApiNotFoundResponse({ description: "Student does not exist." })
  async getScholasticStandingSummary(
    @Param("studentId", ParseIntPipe) studentId: number,
  ): Promise<ScholasticStandingSummaryDetailsAPIOutDTO> {
    return this.scholasticStandingControllerService.getScholasticStandingSummary(
      studentId,
    );
  }

  /**
   * Get scholastic standing details.
   * @param studentId student id to retrieve scholastic standing details.
   * @returns Scholastic standing details.
   */
  @Roles(Role.StudentViewScholasticStandingHistory)
  @Get("student/:studentId")
  @ApiNotFoundResponse({ description: "Student does not exist." })
  async getScholasticStandings(
    @Param("studentId", ParseIntPipe) studentId: number,
  ): Promise<ScholasticStandingDetailsAPIOutDTO[]> {
    const studentExists = await this.studentService.studentExists(studentId);
    if (!studentExists) {
      throw new NotFoundException("Student does not exist.");
    }
    const scholasticStandings =
      await this.studentScholasticStandingsService.getScholasticStandings(
        studentId,
      );
    return scholasticStandings.map((scholasticStanding) => ({
      scholasticStandingId: scholasticStanding.id,
      applicationId: scholasticStanding.application.id,
      applicationNumber: scholasticStanding.application.applicationNumber,
      submittedDate: scholasticStanding.submittedDate,
      dateOfWithdrawal: scholasticStanding.submittedData?.dateOfWithdrawal,
      scholasticStandingChangeType: scholasticStanding.changeType,
      reversalDate: scholasticStanding.reversalDate,
      nonPunitiveFormSubmissionId:
        scholasticStanding.nonPunitiveFormSubmissionItem?.id,
    }));
  }

  /**
   * Reverse a scholastic standing and create a note for the reversal.
   * Based on the scholastic standing type, there will be additional steps as part of the reversal process.
   * For all the scholastic standing types which creates re-assessment, a new re-assessment will be created
   * during the reversal process to reverse the study period changes.
   * For all the scholastic standing types which archives the application, the archiving will be reversed.
   * @param scholasticStandingId scholastic standing id to reverse.
   * @param payload payload for the scholastic standing reversal.
   */
  @Roles(Role.StudentReverseScholasticStanding)
  @Patch(":scholasticStandingId/reverse")
  @ApiNotFoundResponse({
    description: "Scholastic standing not found.",
  })
  @ApiUnprocessableEntityResponse({
    description:
      "Scholastic standing is already reversed" +
      ` or scholastic standing reversal is not allowed as the current assessment trigger type is not among the allowed trigger types ${SCHOLASTIC_STANDING_REVERSAL_ALLOWED_TRIGGER_TYPES.join(
        ", ",
      )}` +
      " or scholastic standing reversal is not updated.",
  })
  async reverseScholasticStanding(
    @Param("scholasticStandingId", ParseIntPipe) scholasticStandingId: number,
    @Body() payload: ReverseScholasticStandingAPIInDTO,
    @UserToken() userToken: IUserToken,
  ): Promise<void> {
    try {
      await this.scholasticStandingReversalService.reverseScholasticStanding(
        scholasticStandingId,
        payload.note,
        userToken.userId,
      );
    } catch (error: unknown) {
      if (error instanceof CustomNamedError) {
        switch (error.name) {
          case SCHOLASTIC_STANDING_NOT_FOUND:
            throw new NotFoundException(error.message);
          case SCHOLASTIC_STANDING_REVERSAL_NOT_ALLOWED:
          case SCHOLASTIC_STANDING_REVERSAL_NOT_UPDATED:
            throw new UnprocessableEntityException(error.message);
          default:
            throw error;
        }
      }
      throw error;
    }
  }
}

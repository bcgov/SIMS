import {
  Body,
  Controller,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
} from "@nestjs/common";
import {
  ApiNotFoundResponse,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from "@nestjs/swagger";
import { ApplicationService, APPLICATION_NOT_FOUND } from "../../services";
import { AuthorizedParties } from "../../auth/authorized-parties.enum";
import { UserGroups } from "../../auth/user-groups.enum";
import {
  AllowAuthorizedParty,
  Groups,
  Roles,
  UserToken,
} from "../../auth/decorators";
import { Role } from "../../auth";
import { IUserToken } from "../../auth/userToken.interface";
import { ClientTypeBaseRoute } from "../../types";
import { CustomNamedError } from "@sims/utilities";
import BaseController from "../BaseController";
import { CancelStudentApplicationAPIInDTO } from "./models/application.dto";

@AllowAuthorizedParty(AuthorizedParties.aest)
@Groups(UserGroups.AESTUser)
@Controller("application")
@ApiTags(`${ClientTypeBaseRoute.AEST}-application`)
export class ApplicationMinistryController extends BaseController {
  constructor(private readonly applicationService: ApplicationService) {
    super();
  }

  /**
   * Cancels a student application and records the ministry user's reason.
   * @param applicationId Application id to be cancelled.
   * @param payload Payload to cancel the student application.
   * @param userToken Authenticated ministry user.
   */
  @Patch(":applicationId/cancel")
  @Roles(Role.AESTCancelApplication)
  @ApiNotFoundResponse({
    description:
      "Application not found or it is not in the correct state to be cancelled.",
  })
  @ApiUnprocessableEntityResponse({
    description:
      "Application not found or it is not in the correct state to be cancelled.",
  })
  async cancelStudentApplication(
    @Param("applicationId", ParseIntPipe) applicationId: number,
    @Body() payload: CancelStudentApplicationAPIInDTO,
    @UserToken() userToken: IUserToken,
  ): Promise<void> {
    try {
      await this.applicationService.cancelStudentApplication(
        applicationId,
        userToken.userId,
        { noteDescription: payload.noteDescription },
      );
    } catch (error: unknown) {
      if (
        error instanceof CustomNamedError &&
        error.name === APPLICATION_NOT_FOUND
      ) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }
}

import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  NotFoundException,
  Param,
  ParseBoolPipe,
  ParseIntPipe,
  Patch,
  Query,
} from "@nestjs/common";
import {
  APPLICATION_NOT_FOUND,
  ApplicationReassessmentService,
  ApplicationService,
} from "../../services";
import BaseController from "../BaseController";
import {
  ApplicationAssessmentStatusDetailsAPIOutDTO,
  ApplicationSupplementalDataAPIOutDTO,
  ApplicationProgressDetailsAPIOutDTO,
  CompletedApplicationDetailsAPIOutDTO,
  EnrolmentApplicationDetailsAPIOutDTO,
  InProgressApplicationDetailsAPIOutDTO,
  ApplicationOverallDetailsAPIOutDTO,
  ApplicationFormData,
  CancelStudentApplicationAPIInDTO,
} from "./models/application.dto";
import {
  AllowAuthorizedParty,
  Groups,
  Roles,
  UserToken,
} from "../../auth/decorators";
import { Role } from "../../auth";
import { IUserToken } from "../../auth/userToken.interface";
import { AuthorizedParties } from "../../auth/authorized-parties.enum";
import { UserGroups } from "../../auth/user-groups.enum";
import {
  ApiNotFoundResponse,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from "@nestjs/swagger";
import { ClientTypeBaseRoute } from "../../types";
import { ApplicationControllerService } from "./application.controller.service";
import { ApplicationStatus } from "@sims/sims-db";
import { CustomNamedError } from "@sims/utilities";

@AllowAuthorizedParty(AuthorizedParties.aest)
@Groups(UserGroups.AESTUser)
@Controller("application")
@ApiTags(`${ClientTypeBaseRoute.AEST}-application`)
export class ApplicationAESTController extends BaseController {
  constructor(
    private readonly applicationService: ApplicationService,
    private readonly applicationReassessmentService: ApplicationReassessmentService,
    private readonly applicationControllerService: ApplicationControllerService,
  ) {
    super();
  }

  /**
   * Cancels a student application and records the ministry user's reason.
   * @param applicationId Application id to be cancelled.
   * @param payload Payload to cancel the student application.
   * @param userToken Authenticated ministry user.
   */
  @Patch(":applicationId/cancel")
  @Roles(Role.StudentCancelApplication)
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
        {
          noteDescription: payload.noteDescription,
          cancelCompletedApplication: true,
        },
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

  /**
   * API to fetch application details by applicationId.
   * This API will be used by ministry users.
   * @param applicationId application id.
   * @param loadDynamicData flag for if dynamic data should be loaded.
   * @returns Application details
   */
  @Get(":applicationId")
  @ApiNotFoundResponse({
    description: "Application not found.",
  })
  @ApiUnprocessableEntityResponse({
    description: "Dynamic form configuration not found.",
  })
  async getApplication(
    @Param("applicationId", ParseIntPipe) applicationId: number,
    @Query("loadDynamicData", new DefaultValuePipe(true), ParseBoolPipe)
    loadDynamicData: boolean,
  ): Promise<ApplicationSupplementalDataAPIOutDTO> {
    const application = await this.applicationService.getApplicationById(
      applicationId,
      { loadDynamicData },
    );
    if (!application) {
      throw new NotFoundException(
        `Application id ${applicationId} was not found.`,
      );
    }
    let currentReadOnlyData: ApplicationFormData;
    let previousReadOnlyData: ApplicationFormData;
    if (loadDynamicData) {
      // Check if a previous application exists and get its data.
      const previousApplicationVersion =
        application.id !== application.precedingApplication.id &&
        (await this.applicationService.getApplicationData(
          application.precedingApplication.id,
        ));
      const currentReadOnlyDataPromise =
        this.applicationControllerService.generateApplicationFormData(
          application,
        );
      // If there is a previous application, generate its read-only data.
      const previousReadOnlyDataPromise =
        previousApplicationVersion &&
        this.applicationControllerService.generateApplicationFormData(
          previousApplicationVersion,
        );
      // Wait for both promises to resolve.
      [currentReadOnlyData, previousReadOnlyData] = await Promise.all([
        currentReadOnlyDataPromise,
        previousReadOnlyDataPromise,
      ]);
      application.data = currentReadOnlyData;
    }
    const isEligibleForMinistryCancellation =
      await this.applicationService.isApplicationEligibleForCancellation(
        application.id,
        { cancelCompletedApplication: true },
      );
    return {
      ...this.applicationControllerService.transformToApplicationDTO(
        application,
        { previousData: previousReadOnlyData },
      ),
      isEligibleForMinistryCancellation,
    };
  }

  /**
   * Gets application and assessment status details.
   * @param applicationId application id.
   * @returns application and assessment status details.
   */
  @Get(":applicationId/assessment-details")
  @ApiNotFoundResponse({ description: "Application not found." })
  async getApplicationAssessmentStatusDetails(
    @Param("applicationId", ParseIntPipe) applicationId: number,
  ): Promise<ApplicationAssessmentStatusDetailsAPIOutDTO> {
    const application =
      await this.applicationReassessmentService.getApplicationAssessmentStatusDetails(
        applicationId,
      );
    if (!application) {
      throw new NotFoundException("Application not found.");
    }
    const [originalAssessment] = application.studentAssessments;
    return {
      applicationId: application.id,
      originalAssessmentStatus: originalAssessment.studentAssessmentStatus,
      isApplicationArchived: application.isArchived,
      applicationStatus: application.applicationStatus,
      assessmentDate: application.currentAssessment.assessmentDate,
    };
  }

  /**
   * Get details for an application at 'InProgress' status.
   * @param applicationId application id.
   * @returns application details.
   */
  @Get(":applicationId/in-progress")
  @ApiNotFoundResponse({
    description: "Application id not found.",
  })
  @ApiUnprocessableEntityResponse({
    description: `Application not in ${ApplicationStatus.InProgress} status.`,
  })
  async getInProgressApplicationDetails(
    @Param("applicationId", ParseIntPipe) applicationId: number,
  ): Promise<InProgressApplicationDetailsAPIOutDTO> {
    return this.applicationControllerService.getInProgressApplicationDetails(
      applicationId,
    );
  }

  /**
   * Get status of all requests and confirmations in student application (Exception, PIR and COE).
   * @param applicationId application id.
   * @returns application progress details.
   */
  @ApiNotFoundResponse({
    description: "Application not found.",
  })
  @Get(":applicationId/progress-details")
  async getApplicationProgressDetails(
    @Param("applicationId", ParseIntPipe) applicationId: number,
  ): Promise<ApplicationProgressDetailsAPIOutDTO> {
    return this.applicationControllerService.getApplicationProgressDetails(
      applicationId,
    );
  }

  /**
   * Get details for an application at 'Enrolment' status.
   * @param applicationId student application id.
   * @returns details for the application enrolment status.
   */
  @ApiNotFoundResponse({
    description:
      "Application not found or not in relevant status to get enrolment details.",
  })
  @Get(":applicationId/enrolment")
  async getEnrolmentApplicationDetails(
    @Param("applicationId", ParseIntPipe) applicationId: number,
  ): Promise<EnrolmentApplicationDetailsAPIOutDTO> {
    return this.applicationControllerService.getEnrolmentApplicationDetails(
      applicationId,
    );
  }

  /**
   * Get details for an application at 'Completed' status.
   * @param applicationId application id.
   * @returns details for an application on at completed status.
   */
  @ApiNotFoundResponse({
    description: `Application not found or not on ${ApplicationStatus.Completed} status.`,
  })
  @Get(":applicationId/completed")
  async getCompletedApplicationDetails(
    @Param("applicationId", ParseIntPipe) applicationId: number,
  ): Promise<CompletedApplicationDetailsAPIOutDTO> {
    return this.applicationControllerService.getCompletedApplicationDetails(
      applicationId,
    );
  }

  /**
   * Get application overall details for the given application.
   * @param applicationId application Id.
   * @returns application overall details.
   */
  @ApiNotFoundResponse({
    description: "Application not found.",
  })
  @Get(":applicationId/overall-details")
  async getApplicationOverallDetails(
    @Param("applicationId", ParseIntPipe) applicationId: number,
  ): Promise<ApplicationOverallDetailsAPIOutDTO> {
    return this.applicationControllerService.getApplicationOverallDetails(
      applicationId,
      { includeChangeRequest: true },
    );
  }
}

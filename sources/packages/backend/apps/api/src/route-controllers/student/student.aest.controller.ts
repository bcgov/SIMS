import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
  UnprocessableEntityException,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from "@nestjs/swagger";
import {
  SINValidationService,
  StudentFileService,
  StudentService,
} from "../../services";
import { NotificationActionsService } from "@sims/services/notifications";
import { ApiProcessError, ClientTypeBaseRoute } from "../../types";
import { AuthorizedParties } from "../../auth/authorized-parties.enum";
import {
  AllowAuthorizedParty,
  Groups,
  Roles,
  UserToken,
} from "../../auth/decorators";
import { UserGroups } from "../../auth/user-groups.enum";
import BaseController from "../BaseController";
import {
  AESTFileUploadToStudentAPIInDTO,
  AESTStudentProfileAPIOutDTO,
  DeleteStudentFileAPIInDTO,
  StudentSearchAPIInDTO,
  ApplicationSummaryAPIOutDTO,
  CreateSINValidationAPIInDTO,
  SearchStudentAPIOutDTO,
  SINValidationsAPIOutDTO,
  UniqueFileNameParamAPIInDTO,
  UpdateSINValidationAPIInDTO,
  UpdateDisabilityStatusAPIInDTO,
  UpdateStudentDetailsAPIInDTO,
  AESTStudentFileDetailsAPIOutDTO,
  LegacyStudentMatchesAPIOutDTO,
  LegacyStudentMatchesAPIInDTO,
  UpdateModifiedIndependentStatusAPIInDTO,
} from "./models/student.dto";
import { Response } from "express";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  defaultFileFilter,
  MAX_UPLOAD_FILES,
  MAX_UPLOAD_PARTS,
  MinFileSizeValidator,
  MINISTRY_FILE_UPLOAD_GROUP_NAME,
  uploadLimits,
} from "../../utilities";
import { CustomNamedError } from "@sims/utilities";
import { IUserToken } from "../../auth/userToken.interface";
import { StudentControllerService } from "..";
import { FileOriginType, IdentityProviders } from "@sims/sims-db";
import { FileCreateAPIOutDTO } from "../models/common.dto";
import {
  ApplicationPaginationOptionsAPIInDTO,
  PaginatedResultsAPIOutDTO,
} from "../models/pagination.dto";
import { PrimaryIdentifierAPIOutDTO } from "../models/primary.identifier.dto";
import {
  MODIFIED_INDEPENDENT_STATUS_NOT_UPDATED,
  STUDENT_FILE_IS_DELETED,
  STUDENT_FILE_NOT_FOUND,
  SIN_DUPLICATE_NOT_CONFIRMED,
  SIN_VALIDATION_RECORD_INVALID_OPERATION,
  SIN_VALIDATION_RECORD_NOT_FOUND,
} from "../../constants";
import { Role } from "../../auth/roles.enum";
import { EntityManager } from "typeorm";
import { SFASIndividualService } from "@sims/services";

/**
 * Student controller for AEST Client.
 */
@AllowAuthorizedParty(AuthorizedParties.aest)
@Groups(UserGroups.AESTUser)
@Controller("student")
@ApiTags(`${ClientTypeBaseRoute.AEST}-student`)
export class StudentAESTController extends BaseController {
  constructor(
    private readonly fileService: StudentFileService,
    private readonly studentService: StudentService,
    private readonly studentControllerService: StudentControllerService,
    private readonly notificationActionsService: NotificationActionsService,
    private readonly sinValidationService: SINValidationService,
    private readonly sfasIndividualService: SFASIndividualService,
  ) {
    super();
  }

  /**
   * This controller returns all student documents uploaded
   * by student uploader.
   * @param studentId student id.
   * @returns list of student documents.
   */
  @Get(":studentId/documents")
  async getAESTStudentFiles(
    @Param("studentId", ParseIntPipe) studentId: number,
  ): Promise<AESTStudentFileDetailsAPIOutDTO[]> {
    return this.studentControllerService.getStudentUploadedFiles(studentId, {
      extendedDetails: true,
      auditUserDetails: true,
    }) as Promise<AESTStudentFileDetailsAPIOutDTO[]>;
  }

  /**
   * Gets a student file and writes it to the HTTP response.
   * @param uniqueFileName unique file name (name+guid).
   * @param response file content.
   */
  @Get("files/:uniqueFileName")
  @ApiNotFoundResponse({
    description:
      "Requested file was not found or the user does not have access to it.",
  })
  @ApiForbiddenResponse({
    description:
      "This file has not been scanned and will be available to view once it is determined to be safe or " +
      "the original file was deleted due to security rules.",
  })
  async getUploadedFile(
    @Param() uniqueFileNameParam: UniqueFileNameParamAPIInDTO,
    @Res() response: Response,
  ): Promise<void> {
    await this.studentControllerService.writeFileToResponse(
      response,
      uniqueFileNameParam.uniqueFileName,
    );
  }

  /**
   * Allow files uploads to a particular student.
   * @param userToken authentication token.
   * @param studentId student to receive the uploaded file.
   * @param file file content.
   * @param uniqueFileName unique file name (name+guid).
   * @param groupName friendly name to group files. Currently using
   * the value from 'Directory' property from form.IO file component.
   * @returns created file information.
   */
  @Roles(Role.StudentUploadFile)
  @Post(":studentId/files")
  @ApiNotFoundResponse({ description: "Student was not found." })
  @ApiInternalServerErrorResponse({
    description:
      "The file upload service is currently unavailable " +
      "or there was an unexpected error while uploading the file.",
  })
  @UseInterceptors(
    FileInterceptor("file", {
      limits: uploadLimits(MAX_UPLOAD_FILES, MAX_UPLOAD_PARTS),
      fileFilter: defaultFileFilter,
    }),
  )
  async uploadFile(
    @UserToken() userToken: IUserToken,
    @Param("studentId", ParseIntPipe) studentId: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MinFileSizeValidator()],
        errorHttpStatusCode: HttpStatus.BAD_REQUEST,
      }),
    )
    file: Express.Multer.File,
    @Body("uniqueFileName") uniqueFileName: string,
    @Body("group") groupName: string,
  ): Promise<FileCreateAPIOutDTO> {
    const studentExists = await this.studentService.studentExists(studentId);
    if (!studentExists) {
      throw new NotFoundException("Student was not found.");
    }

    return this.studentControllerService.uploadFile(
      studentId,
      file,
      uniqueFileName,
      groupName,
      userToken.userId,
    );
  }

  /**
   * Saves the files submitted by the Ministry to the student.
   * All the files uploaded are first saved as temporary file in
   * the DB. When this endpoint is called, the temporary
   * files (saved during the upload) are updated to its proper
   * group and file origin.
   * @param userToken user authentication.
   * @param studentId student to have the file saved.
   * @param payload list of files to be saved.
   */
  @Roles(Role.StudentUploadFile)
  @Patch(":studentId/save-uploaded-files")
  @ApiNotFoundResponse({ description: "Student not found." })
  async saveStudentUploadedFiles(
    @UserToken() userToken: IUserToken,
    @Param("studentId", ParseIntPipe) studentId: number,
    @Body() payload: AESTFileUploadToStudentAPIInDTO,
  ): Promise<void> {
    const student = await this.studentService.getStudentById(studentId);
    if (!student) {
      throw new NotFoundException("Student not found.");
    }

    // This method will be executed alongside with the transaction during the
    // execution of the method updateStudentFiles.
    const saveFileUploadNotification = (
      entityManager: EntityManager,
    ): Promise<void> =>
      this.notificationActionsService.saveMinistryFileUploadNotification(
        {
          firstName: student.user.firstName,
          lastName: student.user.lastName,
          toAddress: student.user.email,
          userId: student.user.id,
        },
        userToken.userId,
        entityManager,
      );
    // Updates the previously temporary uploaded files.
    await this.fileService.updateStudentFiles(
      studentId,
      userToken.userId,
      payload.associatedFiles,
      FileOriginType.Ministry,
      {
        saveFileUploadNotification,
        groupName: MINISTRY_FILE_UPLOAD_GROUP_NAME,
      },
    );
  }

  /**
   * Soft deletes an uploaded student file.
   * @param userToken user authentication token.
   * @param uniqueFileNameParam unique file name (name+guid).
   * @param payload delete file details.
   */
  @Roles(Role.StudentDeleteUploadedFile)
  @ApiNotFoundResponse({
    description: "Student file not found.",
  })
  @ApiUnprocessableEntityResponse({
    description: "Student file is already set as deleted.",
  })
  @Delete("file/:uniqueFileName")
  async deleteStudentUploadedFile(
    @UserToken() userToken: IUserToken,
    @Param() uniqueFileNameParam: UniqueFileNameParamAPIInDTO,
    @Body() payload: DeleteStudentFileAPIInDTO,
  ): Promise<void> {
    try {
      await this.fileService.deleteStudentUploadedFile(
        uniqueFileNameParam.uniqueFileName,
        userToken.userId,
        payload.noteDescription,
      );
    } catch (error: unknown) {
      if (error instanceof CustomNamedError) {
        switch (error.name) {
          case STUDENT_FILE_NOT_FOUND:
            throw new NotFoundException(error.message);
          case STUDENT_FILE_IS_DELETED:
            throw new UnprocessableEntityException(
              new ApiProcessError(error.message, error.name),
            );
        }
      }
      throw error;
    }
  }

  /**
   * Search students based on the search criteria.
   * Returns a 200 HTTP status instead of 201 to indicate that the operation
   * was completed with success but no resource was created.
   * @param searchCriteria criteria to be used in the search.
   * @returns searched student details.
   */
  @Post("search")
  @HttpCode(HttpStatus.OK)
  async searchStudents(
    @Body() searchCriteria: StudentSearchAPIInDTO,
  ): Promise<SearchStudentAPIOutDTO[]> {
    const students = await this.studentService.searchStudent(searchCriteria);
    return this.studentControllerService.transformStudentsToSearchStudentDetails(
      students,
    );
  }

  /**
   * Get the student information that represents the profile.
   * @param studentId student id to retrieve the data.
   * @returns student profile details.
   */
  @Get(":studentId")
  @ApiNotFoundResponse({ description: "Student not found." })
  async getStudentProfile(
    @Param("studentId", ParseIntPipe) studentId: number,
  ): Promise<AESTStudentProfileAPIOutDTO> {
    return this.studentControllerService.getStudentProfile(studentId, {
      withSensitiveData: true,
      withAdditionalSpecificData: true,
    });
  }

  /**
   * Get the list of applications that belongs to a student on a summary view format.
   * @param studentId student id to retrieve the application summary.
   * @param pagination options to execute the pagination.
   * @returns student application list with total count.
   */
  @Get(":studentId/application-summary")
  @ApiNotFoundResponse({ description: "Student does not exists." })
  async getStudentApplicationSummary(
    @Param("studentId", ParseIntPipe) studentId: number,
    @Query() pagination: ApplicationPaginationOptionsAPIInDTO,
  ): Promise<PaginatedResultsAPIOutDTO<ApplicationSummaryAPIOutDTO>> {
    const studentExists = await this.studentService.studentExists(studentId);
    if (!studentExists) {
      throw new NotFoundException("Student does not exists.");
    }
    return this.studentControllerService.getStudentApplicationSummary(
      studentId,
      pagination,
      { includeFirstDisbursementDateSent: true },
    );
  }

  /**
   * Get the SIN validations associated with the student user.
   * @param studentId student to retrieve the SIN validations.
   * @returns the history of SIN validations associated with the student user.
   */
  @Get(":studentId/sin-validations")
  @ApiNotFoundResponse({ description: "Student does not exists." })
  async getStudentSINValidations(
    @Param("studentId", ParseIntPipe) studentId: number,
  ): Promise<SINValidationsAPIOutDTO[]> {
    const student = await this.studentService.getStudentById(studentId);
    if (!student) {
      throw new NotFoundException("Student does not exists.");
    }
    const sinValidations =
      await this.sinValidationService.getSINValidationsByStudentId(student.id);

    return sinValidations?.map((sinValidation) => ({
      id: sinValidation.id,
      sin: sinValidation.sin,
      createdAt: sinValidation.createdAt,
      isValidSIN: sinValidation.isValidSIN,
      sinStatus: sinValidation.sinStatus,
      validSINCheck: sinValidation.validSINCheck,
      validBirthdateCheck: sinValidation.validBirthdateCheck,
      validFirstNameCheck: sinValidation.validFirstNameCheck,
      validLastNameCheck: sinValidation.validLastNameCheck,
      validGenderCheck: sinValidation.validGenderCheck,
      temporarySIN: sinValidation.temporarySIN,
      sinExpiryDate: sinValidation.sinExpiryDate,
    }));
  }

  /**
   * Creates a new SIN validation entry associated with the student user.
   * This entry will be updated in the student record as the one that represents
   * the current state of the SIN validation.
   * @param studentId student to have the SIN validation created.
   * @returns newly created record id.
   */
  @Roles(Role.StudentAddNewSIN)
  @Post(":studentId/sin-validations")
  @ApiNotFoundResponse({ description: "Student does not exists." })
  @ApiUnprocessableEntityResponse({
    description:
      "This SIN is currently associated with another student profile. Please confirm to proceed.",
  })
  async createStudentSINValidation(
    @Param("studentId", ParseIntPipe) studentId: number,
    @Body() payload: CreateSINValidationAPIInDTO,
    @UserToken() userToken: IUserToken,
  ): Promise<PrimaryIdentifierAPIOutDTO> {
    const studentExists = await this.studentService.studentExists(studentId);
    if (!studentExists) {
      throw new NotFoundException("Student does not exists.");
    }

    if (!payload.confirmDuplicateSIN) {
      // Check for duplicate SIN if confirmation is not provided.
      const isDuplicate = await this.sinValidationService.checkDuplicateSIN(
        studentId,
        payload.sin,
      );

      if (isDuplicate) {
        throw new UnprocessableEntityException(
          new ApiProcessError(
            "This SIN is currently associated with another student profile and confirmation to allow duplication SIN is missing.",
            SIN_DUPLICATE_NOT_CONFIRMED,
          ),
        );
      }
    }
    const createdSINValidation =
      await this.sinValidationService.createSINValidation(
        studentId,
        payload.sin,
        payload.skipValidations,
        payload.noteDescription,
        userToken.userId,
      );
    return { id: createdSINValidation.id };
  }

  /**
   * Updates the SIN validation expiry date for temporary SIN.
   * @param studentId student to have the SIN validation updated.
   * @param sinValidationId SIN validation record to be updated.
   * @param payload data to be updated.
   */
  @Roles(Role.StudentAddSINExpiry)
  @Patch(":studentId/sin-validations/:sinValidationId")
  @ApiNotFoundResponse({
    description:
      "Student does not exists or SIN validation record not found or it does not belong to the student.",
  })
  @ApiUnprocessableEntityResponse({
    description:
      "Not a temporary SIN or the expiry date is already set and cannot be updated again.",
  })
  async updateStudentSINValidation(
    @Param("studentId", ParseIntPipe) studentId: number,
    @Param("sinValidationId", ParseIntPipe) sinValidationId: number,
    @Body() payload: UpdateSINValidationAPIInDTO,
    @UserToken() userToken: IUserToken,
  ): Promise<void> {
    const studentExists = await this.studentService.studentExists(studentId);
    if (!studentExists) {
      throw new NotFoundException("Student does not exists.");
    }
    try {
      await this.sinValidationService.updateSINValidation(
        sinValidationId,
        studentId,
        payload.expiryDate,
        payload.noteDescription,
        userToken.userId,
      );
    } catch (error: unknown) {
      if (error instanceof CustomNamedError) {
        switch (error.name) {
          case SIN_VALIDATION_RECORD_NOT_FOUND:
            throw new NotFoundException(error.message);
          case SIN_VALIDATION_RECORD_INVALID_OPERATION:
            throw new UnprocessableEntityException(error.message);
          default:
            throw error;
        }
      }
      throw error;
    }
  }

  /**
   * Update student disability status with note.
   * @param studentId student id.
   * @param payload update disability status payload.
   */
  @Roles(Role.StudentUpdateDisabilityStatus)
  @Patch(":studentId/disability-status")
  @ApiNotFoundResponse({ description: "Student does not exists." })
  async updateDisabilityStatus(
    @Param("studentId", ParseIntPipe) studentId: number,
    @Body() payload: UpdateDisabilityStatusAPIInDTO,
    @UserToken() userToken: IUserToken,
  ): Promise<void> {
    const studentExists = await this.studentService.studentExists(studentId);
    if (!studentExists) {
      throw new NotFoundException("Student does not exists.");
    }
    await this.studentService.updateDisabilityStatus(
      studentId,
      payload.disabilityStatus,
      payload.noteDescription,
      userToken.userId,
    );
  }

  /**
   * Updates the student info (lastname, givenNames, dob, email)
   * for a basic BCeID student.
   * @param studentId related student id.
   * @param payload payload to be updated.
   */
  @Roles(Role.StudentEditProfile)
  @Patch(":studentId")
  @ApiNotFoundResponse({ description: "Student does not exist." })
  @ApiUnprocessableEntityResponse({
    description:
      "Not possible to update a non-basic-BCeID student or no profile data updated because no changes were detected.",
  })
  async updateProfileInformation(
    @Param("studentId", ParseIntPipe) studentId: number,
    @Body() payload: UpdateStudentDetailsAPIInDTO,
    @UserToken() userToken: IUserToken,
  ): Promise<void> {
    const student = await this.studentService.getStudentById(studentId);
    if (!student) {
      throw new NotFoundException("Student does not exist.");
    }
    if (student.user.identityProviderType !== IdentityProviders.BCeIDBasic) {
      throw new UnprocessableEntityException(
        "Not possible to update a non-basic-BCeID student.",
      );
    }
    const updated = await this.studentService.updateStudentUserData(
      {
        studentId,
        ...payload,
      },
      userToken.userId,
    );
    if (!updated) {
      throw new UnprocessableEntityException(
        "No profile data updated because no changes were detected.",
      );
    }
  }

  /**
   * Get possible matches for the student from the legacy system.
   * @param studentId student ID to retrieve the data.
   * @returns student legacy profile details.
   */
  @Roles(Role.StudentLinkLegacyProfile)
  @Get(":studentId/legacy-match")
  @ApiNotFoundResponse({ description: "Student not found." })
  @ApiUnprocessableEntityResponse({
    description: "Student already has a legacy profile associated.",
  })
  async getStudentLegacyMatches(
    @Param("studentId", ParseIntPipe) studentId: number,
  ): Promise<LegacyStudentMatchesAPIOutDTO> {
    const possibleIndividualsForAssociation =
      await this.studentControllerService.validateAndGetStudentLegacyMatches(
        studentId,
      );
    return {
      matches: possibleIndividualsForAssociation.map((sfasIndividual) => ({
        individualId: sfasIndividual.id,
        firstName: sfasIndividual.firstName,
        lastName: sfasIndividual.lastName,
        birthDate: sfasIndividual.birthDate,
        sin: sfasIndividual.sin,
      })),
    };
  }

  /**
   * Associates a student with a legacy profile.
   * @param studentId student ID to be associated with the legacy profile.
   * @param payload legacy profile to be associated.
   */
  @Roles(Role.StudentLinkLegacyProfile)
  @Patch(":studentId/legacy-match")
  @ApiNotFoundResponse({ description: "Student not found." })
  @ApiUnprocessableEntityResponse({
    description:
      "Student already has a legacy profile associated " +
      "or provided individual is not listed as a potential profile match.",
  })
  async associateLegacyStudent(
    @Param("studentId", ParseIntPipe) studentId: number,
    @Body() payload: LegacyStudentMatchesAPIInDTO,
    @UserToken() userToken: IUserToken,
  ): Promise<void> {
    const possibleIndividualsForAssociation =
      await this.studentControllerService.validateAndGetStudentLegacyMatches(
        studentId,
      );
    const hasPotentialIndividualMatch = possibleIndividualsForAssociation.some(
      (possibleIndividual) => possibleIndividual.id === payload.individualId,
    );
    if (!hasPotentialIndividualMatch) {
      throw new UnprocessableEntityException(
        "Provided individual is not listed as a potential profile match.",
      );
    }
    await this.sfasIndividualService.associateStudentProfile(
      payload.individualId,
      studentId,
      payload.noteDescription,
      userToken.userId,
    );
  }

  /**
   * Update student modified independent status.
   * @param studentId student id.
   * @param payload payload to update modified independent status.
   */
  @Roles(Role.StudentUpdateModifiedIndependentStatus)
  @Patch(":studentId/modified-independent-status")
  @ApiNotFoundResponse({ description: "Student not found." })
  @ApiUnprocessableEntityResponse({
    description:
      "Modified independent status provided is not different from the current status.",
  })
  async updateModifiedIndependentStatus(
    @Param("studentId", ParseIntPipe) studentId: number,
    @Body() payload: UpdateModifiedIndependentStatusAPIInDTO,
    @UserToken() userToken: IUserToken,
  ): Promise<void> {
    const studentExist = await this.studentService.studentExists(studentId);
    if (!studentExist) {
      throw new NotFoundException(`Student ${studentId} not found.`);
    }
    try {
      await this.studentService.updateModifiedIndependentStatus(
        studentId,
        payload.modifiedIndependentStatus,
        payload.noteDescription,
        userToken.userId,
      );
    } catch (error: unknown) {
      if (
        error instanceof CustomNamedError &&
        error.name === MODIFIED_INDEPENDENT_STATUS_NOT_UPDATED
      ) {
        throw new UnprocessableEntityException(
          new ApiProcessError(error.message, error.name),
        );
      }
      throw error;
    }
  }
}

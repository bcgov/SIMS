import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
} from "@nestjs/common";
import { ApiNotFoundResponse, ApiTags } from "@nestjs/swagger";
import {
  AllowAuthorizedParty,
  Groups,
  Roles,
  UserToken,
} from "../../auth/decorators";
import { AuthorizedParties, IUserToken, Role, UserGroups } from "../../auth";
import { ClientTypeBaseRoute } from "../../types";
import { BCLoanForgivenessService } from "../../services";
import { getUserFullName } from "../../utilities";
import BaseController from "../BaseController";
import { PrimaryIdentifierAPIOutDTO } from "../models/primary.identifier.dto";
import {
  BCLoanForgivenessNoteAPIInDTO,
  BCLoanForgivenessNoteAPIOutDTO,
} from "./models/bc-loan-forgiveness.dto";

/**
 * Controller for the BC Loan Forgiveness management of a student.
 * Available only for students approved for BC Loan Forgiveness.
 */
@AllowAuthorizedParty(AuthorizedParties.aest)
@Groups(UserGroups.AESTUser)
@Roles(Role.StudentEditBCLoanForgiveness)
@Controller("bc-loan-forgiveness")
@ApiTags(`${ClientTypeBaseRoute.AEST}-bc-loan-forgiveness`)
export class BCLoanForgivenessAESTController extends BaseController {
  constructor(
    private readonly bcLoanForgivenessService: BCLoanForgivenessService,
  ) {
    super();
  }

  /**
   * Gets the BC Loan Forgiveness notes of a student, most recent first.
   * These notes are not part of the general student notes.
   * @param studentId ID of the student.
   * @returns BC Loan Forgiveness notes.
   */
  @ApiNotFoundResponse({
    description: "Student not found or not approved for BC Loan Forgiveness.",
  })
  @Get("student/:studentId/notes")
  async getNotes(
    @Param("studentId", ParseIntPipe) studentId: number,
  ): Promise<BCLoanForgivenessNoteAPIOutDTO[]> {
    await this.validateStudent(studentId);
    const notes = await this.bcLoanForgivenessService.getNotes(studentId);
    return notes.map((note) => ({
      id: note.id,
      description: note.description,
      createdBy: getUserFullName(note.creator),
      createdAt: note.createdAt,
    }));
  }

  /**
   * Adds a BC Loan Forgiveness note to a student.
   * These notes are not part of the general student notes.
   * @param studentId ID of the student.
   * @param payload note to be created.
   * @returns created note ID.
   */
  @ApiNotFoundResponse({
    description: "Student not found or not approved for BC Loan Forgiveness.",
  })
  @Post("student/:studentId/notes")
  async addNote(
    @UserToken() userToken: IUserToken,
    @Param("studentId", ParseIntPipe) studentId: number,
    @Body() payload: BCLoanForgivenessNoteAPIInDTO,
  ): Promise<PrimaryIdentifierAPIOutDTO> {
    await this.validateStudent(studentId);
    const note = await this.bcLoanForgivenessService.addNote(
      studentId,
      payload.description,
      userToken.userId,
    );
    return { id: note.id };
  }

  /**
   * Ensures the student exists and has an approved BC Loan Forgiveness application.
   * @param studentId ID of the student.
   * @throws NotFoundException when the student is not found or is not approved for BC Loan Forgiveness.
   */
  private async validateStudent(studentId: number): Promise<void> {
    const hasApproval =
      await this.bcLoanForgivenessService.hasApproval(studentId);
    if (!hasApproval) {
      throw new NotFoundException(
        "Student not found or not approved for BC Loan Forgiveness.",
      );
    }
  }
}

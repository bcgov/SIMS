import { Injectable } from "@nestjs/common";
import {
  Any,
  Brackets,
  EntityManager,
  FindOptionsWhere,
  In,
  IsNull,
  Repository,
} from "typeorm";
import {
  DynamicFormType,
  FormCategory,
  FormSubmission,
  FormSubmissionItem,
  FormSubmissionStatus,
  getUserFullNameLikeSearch,
  ModifiedIndependentStatus,
} from "@sims/sims-db";
import {
  FormSubmissionBlockedReason,
  FormSubmissionPendingSummary,
} from "./form-submission.models";
import { CustomNamedError, FieldSortOrder } from "@sims/utilities";
import { InjectRepository } from "@nestjs/typeorm";
import {
  FormSubmissionPendingPaginationOptions,
  PaginatedResults,
} from "../../utilities";
import { Role } from "../../auth";
import {
  FORM_SUBMISSION_NOT_FOUND,
  FormNames,
  FormSubmissionAuthorizationService,
  FormSubmissionAuthRoles,
  StudentService,
} from "../../services";

/**
 * Manages how the form submissions are processed, including the validations,
 * ensuring the necessary supplementary data is loaded, and how the form
 * submission and related items are saved in the database.
 */
@Injectable()
export class FormSubmissionService {
  constructor(
    @InjectRepository(FormSubmission)
    private readonly formSubmissionRepo: Repository<FormSubmission>,
    @InjectRepository(FormSubmissionItem)
    private readonly formSubmissionItemRepo: Repository<FormSubmissionItem>,
    private readonly formSubmissionAuthorizationService: FormSubmissionAuthorizationService,
    private readonly studentService: StudentService,
  ) {}

  /**
   * Gets all non-completed form submissions for a given application.
   * Pending or fully declined form submissions are considered non-completed, and are
   * usually displayed separated from the completed ones that potentially generated
   * assessment.
   * @param applicationId the application ID to filter the form submissions.
   * @param studentId optional student ID for data access authorization.
   * @returns a list of non-completed form submissions for the given application.
   */
  async getNonCompletedStudentAppeals(
    applicationId: number,
    studentId?: number,
  ): Promise<FormSubmission[]> {
    return this.formSubmissionRepo.find({
      select: {
        id: true,
        submissionStatus: true,
        submittedDate: true,
      },
      where: {
        application: { id: applicationId },
        student: { id: studentId },
        formCategory: FormCategory.StudentAppeal,
        submissionStatus: In([
          FormSubmissionStatus.Pending,
          FormSubmissionStatus.Declined,
        ]),
      },
    });
  }

  /**
   * Gets all pending student form submissions awaiting ministry review.
   * Each result represents a single {@link FormSubmission} and can include
   * multiple forms through an array of form names when a submission has more
   * than one associated form.
   * Only submissions with the specified category and status
   * {@link FormSubmissionStatus.Pending} are returned, and pagination/count
   * are based on the number of submissions, not the number of individual forms.
   * @param paginationOptions options to control pagination, sorting, and search.
   * @param userRoles roles assigned to the user for authorization checks.
   * @returns paginated list of pending form submissions across all categories, one entry per submission
   * with form names aggregated per submission.
   */
  async getPendingFormSubmissions(
    paginationOptions: FormSubmissionPendingPaginationOptions,
    userRoles: Role[],
  ): Promise<PaginatedResults<FormSubmissionPendingSummary>> {
    // Ensure only forms the user has access to are included in the search.
    const dynamicFormsIDs =
      this.formSubmissionAuthorizationService.getAuthorizedDynamicFormsIDs(
        userRoles,
        FormSubmissionAuthRoles.ViewFormSubmittedData,
      );
    if (!dynamicFormsIDs.length) {
      // If no forms are authorized, refrain from checking the database.
      return {
        results: [],
        count: 0,
      };
    }
    const query = this.formSubmissionRepo
      .createQueryBuilder("formSubmission")
      .select([
        "formSubmission.id",
        "formSubmission.submittedDate",
        "student.id",
        "user.firstName",
        "user.lastName",
        "formSubmissionItem.id",
        "dynamicFormConfiguration.id",
        "dynamicFormConfiguration.formDescription",
        "dynamicFormConfiguration.formType",
        "application.id",
        "application.applicationNumber",
      ])
      .innerJoin("formSubmission.student", "student")
      .innerJoin("student.user", "user")
      .innerJoin("formSubmission.formSubmissionItems", "formSubmissionItem")
      .innerJoin(
        "formSubmissionItem.dynamicFormConfiguration",
        "dynamicFormConfiguration",
      )
      .leftJoin("formSubmission.application", "application")
      .where("formSubmission.submissionStatus = :status", {
        status: FormSubmissionStatus.Pending,
      })
      .andWhere("dynamicFormConfiguration.id IN (:...dynamicFormsIDs)", {
        dynamicFormsIDs,
      });

    if (paginationOptions.hasApplicationScope === true) {
      query.andWhere("application.id IS NOT NULL");
    } else if (paginationOptions.hasApplicationScope === false) {
      query.andWhere("application.id IS NULL");
    }

    if (paginationOptions.formCategory) {
      query.andWhere("formSubmission.formCategory = :formCategory", {
        formCategory: paginationOptions.formCategory,
      });
    }

    if (paginationOptions.searchCriteria) {
      const trimmedSearchCriteria = paginationOptions.searchCriteria.trim();
      query
        .andWhere(
          new Brackets((qb) =>
            qb
              .where(getUserFullNameLikeSearch())
              .orWhere("application.applicationNumber = :applicationNumber"),
          ),
        )
        .setParameter("searchCriteria", `%${trimmedSearchCriteria}%`)
        .setParameter("applicationNumber", trimmedSearchCriteria);
    }

    const sortFieldMapping: Record<string, string> = {
      submittedDate: "formSubmission.submittedDate",
      lastName: "user.lastName",
      applicationNumber: "application.applicationNumber",
    };
    const dbSortField =
      sortFieldMapping[paginationOptions.sortField ?? "submittedDate"] ??
      "formSubmission.submittedDate";

    query
      .orderBy(dbSortField, paginationOptions.sortOrder ?? FieldSortOrder.DESC)
      .skip(paginationOptions.page * paginationOptions.pageLimit)
      .take(paginationOptions.pageLimit);

    const [items, count] = await query.getManyAndCount();

    return {
      results: items.map((item) => ({
        formSubmissionId: item.id,
        studentId: item.student.id,
        submittedDate: item.submittedDate,
        firstName: item.student.user.firstName,
        lastName: item.student.user.lastName,
        formNames: item.formSubmissionItems.map(
          (formSubmissionItem) =>
            formSubmissionItem.dynamicFormConfiguration.formType as string,
        ),
        applicationId: item.application?.id,
        applicationNumber: item.application?.applicationNumber,
      })),
      count,
    };
  }

  /**
   * Get the details of a form submission, including the individual form items and their details.
   * @param options at least one of this options should be provided.
   * - `studentId` ID of the student to have the data retrieved
   * - `formSubmissionId` allow searching for a specific form submission.
   * - `itemId` allow searching for a specific form submission item across all form submissions of the student,
   * and return the form submission details for the form submission that contains the item.
   * @param queryOptions.
   * - `locationIds` restrict forms with an application scope to the provided locations. Used for institutions to have access
   * only to the form submissions related to the locations they have access to.
   * - `includeDecisionHistory` includes the decision history of each form item.
   * - `loadSubmittedData` includes the submitted data of each form item.
   * - `dynamicFormsIDs` used for authorization access to specific forms, restricting the form items to the provided
   * dynamic form configuration IDs.
   * @returns form submission details including individual form items and their details.
   */
  async getFormSubmissions(
    options: {
      studentId?: number;
      formSubmissionId?: number;
      itemId?: number;
    },
    queryOptions?: {
      locationIds?: number[];
      includeDecisionHistory?: boolean;
      loadSubmittedData?: boolean;
      dynamicFormsIDs?: number[];
    },
  ): Promise<FormSubmission[]> {
    if (queryOptions?.dynamicFormsIDs?.length === 0) {
      // If dynamicFormsIDs is provided but empty, it means no forms are authorized,
      // so refrain from checking the database.
      return [];
    }
    return this.formSubmissionRepo.find({
      select: {
        id: true,
        submissionStatus: true,
        submittedDate: true,
        assessedDate: true,
        submissionStatusUpdatedOn: true,
        cancellationReason: true,
        formCategory: true,
        student: { id: true, user: { firstName: true, lastName: true } },
        application: {
          id: true,
          applicationNumber: true,
        },
        formSubmissionItems: {
          id: true,
          dynamicFormConfiguration: {
            id: true,
            formType: true,
            formCategory: true,
            formDefinitionName: true,
          },
          submittedData: !!queryOptions?.loadSubmittedData,
          updatedAt: true,
          currentDecision: {
            id: true,
            decisionStatus: true,
            decisionDate: true,
            decisionBy: { id: true, firstName: true, lastName: true },
            decisionNote: { id: true, description: true },
          },
          decisions: queryOptions?.includeDecisionHistory
            ? {
                id: true,
                decisionStatus: true,
                decisionDate: true,
                decisionBy: { id: true, firstName: true, lastName: true },
                decisionNote: { id: true, description: true },
              }
            : undefined,
        },
      },
      relations: {
        application: true,
        student: { user: true },
        formSubmissionItems: {
          dynamicFormConfiguration: true,
          currentDecision: { decisionBy: true, decisionNote: true },
          decisions: queryOptions?.includeDecisionHistory
            ? {
                decisionBy: true,
                decisionNote: true,
              }
            : undefined,
        },
      },
      where: {
        id: options?.formSubmissionId,
        formSubmissionItems: {
          id: options?.itemId,
          dynamicFormConfiguration: queryOptions?.dynamicFormsIDs
            ? { id: In(queryOptions.dynamicFormsIDs) }
            : undefined,
        },
        student: { id: options?.studentId },
        application: {
          location: queryOptions?.locationIds
            ? [{ id: In(queryOptions.locationIds) }, { id: IsNull() }]
            : undefined,
        },
      },
      order: {
        submittedDate: "DESC",
        formSubmissionItems: {
          dynamicFormConfiguration: { formType: "ASC" },
          decisions: queryOptions?.includeDecisionHistory
            ? { id: "DESC" }
            : undefined,
        },
      },
    });
  }

  /**
   * Gets the form submission items of a student, each one with the form submission it belongs to.
   * @param studentId student to have the form submission items retrieved.
   * @param userRoles roles assigned to the user, used to restrict the items to the forms
   * the user is authorized to see in the form history.
   * @param options filter options.
   * - `formType` form type of the items to be retrieved.
   * @returns form submission items, most recent form submission first and ordered by form type.
   */
  getFormSubmissionItems(
    studentId: number,
    userRoles: Role[],
    options?: {
      formType?: string;
    },
  ): Promise<FormSubmissionItem[]> {
    // Ensure only forms the user has access to are included in the search.
    const dynamicFormsIDs =
      this.formSubmissionAuthorizationService.getAuthorizedDynamicFormsIDs(
        userRoles,
        FormSubmissionAuthRoles.ViewFormHistoryList,
      );
    if (!dynamicFormsIDs.length) {
      // If no forms are authorized, refrain from checking the database.
      return Promise.resolve([]);
    }
    return this.formSubmissionItemRepo.find({
      select: {
        id: true,
        formSubmission: {
          id: true,
          submissionStatus: true,
          assessedDate: true,
        },
        dynamicFormConfiguration: { id: true, formType: true },
        currentDecision: { decisionStatus: true },
      },
      relations: {
        formSubmission: true,
        dynamicFormConfiguration: true,
        currentDecision: true,
      },
      where: {
        formSubmission: { student: { id: studentId } },
        dynamicFormConfiguration: {
          id: Any(dynamicFormsIDs),
          // Dynamic form types are not limited to the DynamicFormType enum values.
          formType: options?.formType as DynamicFormType,
        },
      },
      order: {
        formSubmission: { submittedDate: "DESC" },
        dynamicFormConfiguration: { formType: "ASC" },
      },
      loadEagerRelations: false,
    });
  }

  /**
   * Acquires a pessimistic write lock on the form submission to prevent concurrent updates.
   * @param entityManager entity manager to execute in transaction.
   * @param findOptions options to identify the form submission to lock.
   * - `submissionId` the ID of the form submission to lock.
   * - `submissionItemId` the ID of a form submission item to lock the parent form submission.
   * At least one of the options must be provided.
   */
  async acquireLockOnFormSubmission(
    entityManager: EntityManager,
    findOptions: { submissionId?: number; submissionItemId?: number },
  ): Promise<void> {
    if (!findOptions.submissionId && !findOptions.submissionItemId) {
      throw new Error(
        "At least one of submissionId or submissionItemId must be provided to acquire a lock on a form submission.",
      );
    }
    const where: FindOptionsWhere<FormSubmission> = findOptions.submissionId
      ? { id: findOptions.submissionId }
      : { formSubmissionItems: { id: findOptions.submissionItemId } };
    // Acquire a DB lock for the form submission item to prevent concurrent updates.
    const formSubmission = await entityManager
      .getRepository(FormSubmission)
      .findOne({
        select: { id: true },
        where,
        lock: { mode: "pessimistic_write" },
      });
    if (!formSubmission) {
      const errorMessage = findOptions.submissionId
        ? `Form submission with ID ${findOptions.submissionId} not found.`
        : `Form submission with submission item ID ${findOptions.submissionItemId} not found.`;
      throw new CustomNamedError(errorMessage, FORM_SUBMISSION_NOT_FOUND);
    }
  }

  /**
   * Determines whether each requested form is blocked for a student.
   * @param formDefinitionNames Form definition names to check.
   * @param studentId The ID of the student submitting the forms.
   * @returns A map of form definition names to their blocked reasons. If a form is not blocked, it will not appear in the map.
   */
  async checkIfFormsBlocked(
    formDefinitionNames: string[],
    studentId: number,
  ): Promise<Map<string, FormSubmissionBlockedReason>> {
    const blockedReasons = new Map<string, FormSubmissionBlockedReason>();

    if (!formDefinitionNames.length) {
      return blockedReasons;
    }

    const student = await this.studentService.getStudentById(studentId);

    formDefinitionNames.forEach((formDefinitionName) => {
      if (
        formDefinitionName === FormNames.ModifiedIndependentAppeal &&
        student.modifiedIndependentStatus === ModifiedIndependentStatus.Approved
      ) {
        blockedReasons.set(
          formDefinitionName,
          FormSubmissionBlockedReason.ModifiedIndependentStatusAlreadyApproved,
        );
      }
    });

    return blockedReasons;
  }
}

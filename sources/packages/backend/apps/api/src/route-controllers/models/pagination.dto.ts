import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";
import { PAGINATION_SEARCH_MAX_LENGTH } from "../../constants";
import { FieldSortOrder } from "@sims/utilities";
import {
  CASInvoiceBatchApprovalStatus,
  CASInvoiceStatus,
  FormCategory,
  OfferingIntensity,
  ProgramStatus,
  ReturnedLoanEventStatus,
  ReturnedLoanFieldConstants,
} from "@sims/sims-db";
import { Transform } from "class-transformer";
import { ToBoolean } from "../../utilities/class-transform";
import {
  AppealType,
  BATCH_RESTRICTION_STUDENT_APPLICATION_NUMBER_SORT_FIELD,
  BatchReassessmentApplicationResult,
  BatchRestrictionStudentResult,
  PROGRAMS_MANAGEMENT_PROGRAM_NAME_SORT_FIELD,
} from "../../services";
import {
  AllowIf,
  IsDateAfter,
  isNonEmptyString,
  IsValidSIN,
} from "../../utilities/class-validation";
/**
 * Common parameters used when an API result
 * must enable pagination and search options.
 */
export abstract class PaginationOptionsAPIInDTO {
  /**
   * Field to be sorted.
   */
  abstract sortField?: string;
  /**
   * Order to be sorted.
   */
  @IsOptional()
  @IsEnum(FieldSortOrder)
  sortOrder?: FieldSortOrder;
  /**
   * Page number.
   */
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  page: number;
  /**
   * Page size or records per page.
   */
  @Min(1)
  @Max(100)
  pageLimit: number;
  /**
   * Criteria to be used to filter the records.
   */
  @IsOptional()
  @MaxLength(PAGINATION_SEARCH_MAX_LENGTH)
  searchCriteria?: string;
}

export class ApplicationPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["status", "applicationNumber"])
  sortField?: string;
}

export class ApplicationStatusPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["applicationNumber", "fullName"])
  sortField?: string;
}

export class ApplicationExceptionPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["submittedDate", "applicationNumber", "givenNames", "lastName"])
  sortField?: string;
}

export class InstitutionUserPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["displayName", "email", "userType", "role", "isActive"])
  sortField?: string;
}

export class ConfirmationOfEnrollmentPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn([
    "fullName",
    "applicationNumber",
    "disbursementDate",
    "coeStatus",
    "studyEndDate",
  ])
  sortField?: string;
  @IsOptional()
  @IsEnum(OfferingIntensity)
  intensityFilter?: OfferingIntensity;
}

export class StudentAppealPendingPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["submittedDate", "applicationNumber", "lastName"])
  sortField?: string;
  @IsEnum(AppealType)
  appealType: AppealType;
}

export class FormSubmissionPendingPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["submittedDate", "lastName", "applicationNumber"])
  sortField?: string;
  @IsOptional()
  @IsBoolean()
  @ToBoolean()
  hasApplicationScope?: boolean;
  @IsOptional()
  @IsEnum(FormCategory)
  formCategory?: FormCategory;
}

export class ApplicationChangeRequestPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["submittedDate", "applicationNumber", "lastName"])
  sortField?: string;
}

export class ProgramsPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["submittedDate", "programName", "locationName", "programStatus"])
  sortField?: string;
  @IsOptional()
  @MaxLength(PAGINATION_SEARCH_MAX_LENGTH)
  programNameSearch?: string;
  @IsOptional()
  @MaxLength(PAGINATION_SEARCH_MAX_LENGTH)
  locationNameSearch?: string;
  @IsArray()
  @IsOptional()
  @Transform(({ value }) => value.split(","))
  @IsEnum(ProgramStatus, { each: true })
  statusSearch?: ProgramStatus[];
  @IsOptional()
  @IsBoolean()
  @ToBoolean()
  inactiveProgramSearch?: boolean;
}

export class ProgramsManagementPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn([
    PROGRAMS_MANAGEMENT_PROGRAM_NAME_SORT_FIELD,
    "credentialType",
    "cipCode",
    "sabcCode",
    "programStatus",
  ])
  sortField?: string;
  @IsArray()
  @IsOptional()
  @Transform(({ value }) => value.split(","))
  @IsEnum(ProgramStatus, { each: true })
  statusSearch?: ProgramStatus[];
  @IsOptional()
  @IsBoolean()
  @ToBoolean()
  inactiveProgramSearch?: boolean;
  /**
   * Include programs already renewed into the next program year.
   */
  @IsOptional()
  @IsBoolean()
  @ToBoolean()
  renewedProgramSearch?: boolean;
  /**
   * Include programs not yet renewed into the next program year.
   */
  @IsOptional()
  @IsBoolean()
  @ToBoolean()
  notRenewedProgramSearch?: boolean;
}

export class OfferingsPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsEnum(OfferingIntensity)
  intensityFilter?: OfferingIntensity;

  @IsOptional()
  @IsDateString()
  @AllowIf(
    (paginationOptions: OfferingsPaginationOptionsAPIInDTO) =>
      !!paginationOptions.studyStartDateToFilter,
    "studyStartDateFromFilter",
  )
  studyStartDateFromFilter?: string;

  @IsOptional()
  @IsDateString()
  @AllowIf(
    (paginationOptions: OfferingsPaginationOptionsAPIInDTO) =>
      !!paginationOptions.studyStartDateFromFilter,
    "studyStartDateToFilter",
  )
  @IsDateAfter(
    (paginationOptions: OfferingsPaginationOptionsAPIInDTO) =>
      paginationOptions.studyStartDateFromFilter,
    "studyStartDateToFilter",
  )
  studyStartDateToFilter?: string;

  @IsOptional()
  @IsIn(["name", "offeringDelivered", "studyStartDate", "studyEndDate"])
  sortField?: string;
}

export class PendingOfferingsPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["submittedDate", "offeringIntensity", "offeringType"])
  sortField?: string;
}

export class PendingProgramsPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["submittedDate", "programName", "institutionOperatingName"])
  sortField?: string;
}

export class CASInvoicePaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["invoiceStatusUpdatedOn"])
  sortField?: string;
  @IsEnum(CASInvoiceStatus)
  invoiceStatusSearch: CASInvoiceStatus;
}

export class CASInvoiceBatchesPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["batchDate"])
  sortField?: string;
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => value.split(","))
  @IsEnum(CASInvoiceBatchApprovalStatus, { each: true })
  approvalStatusSearch?: CASInvoiceBatchApprovalStatus[];
}

/**
 * Program Info Request specific pagination options.
 */
export class PIRPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["pirStatus", "submittedDate", "studyStartPeriod", "studyEndPeriod"])
  sortField?: string;

  @IsOptional()
  search?: string;

  @IsOptional()
  @IsEnum(OfferingIntensity)
  intensityFilter?: OfferingIntensity;
}

/**
 * Batch reassessment application specific pagination options.
 */
export class BatchReassessmentApplicationPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["applicationNumber"])
  sortField?: string;
  @IsOptional()
  @IsEnum(BatchReassessmentApplicationResult)
  result?: BatchReassessmentApplicationResult;
}

/**
 * Batch restriction student specific pagination options.
 */
export class BatchRestrictionStudentPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn([BATCH_RESTRICTION_STUDENT_APPLICATION_NUMBER_SORT_FIELD])
  sortField?: string;
  @IsOptional()
  @IsEnum(BatchRestrictionStudentResult)
  result?: BatchRestrictionStudentResult;
}

export class PendingReturnedLoanPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @IsOptional()
  @IsIn(["dateReceived"])
  sortField?: string;
}

export class ReturnedLoanPaginationOptionsAPIInDTO extends PaginationOptionsAPIInDTO {
  @ValidateIf(isNonEmptyString)
  @IsIn(["statusUpdatedDate"])
  sortField?: string;
  @IsOptional()
  @IsEnum(ReturnedLoanEventStatus, { each: true })
  eventStatuses?: ReturnedLoanEventStatus[];
  @ValidateIf(isNonEmptyString)
  @IsValidSIN()
  sin?: string;
  @IsOptional()
  @MaxLength(ReturnedLoanFieldConstants.lastNameMaxLength)
  lastName?: string;
  @IsOptional()
  @IsDateString({ strict: true })
  dateOfBirth?: string;
}

/**
 * Common DTO result used when an API endpoint
 * must enable pagination and search options.
 */
export class PaginatedResultsAPIOutDTO<T> {
  results: T[];
  count: number;
}

import {
  DataTableSortByOrder,
  FieldSortOrder,
  PaginationOptions,
  PaginationPayloadOptions,
} from "@/types";

export function getPaginationPayloadOptions(
  paginationOptions: PaginationOptions,
): PaginationPayloadOptions {
  const payload = {
    page: paginationOptions.page - 1,
    pageLimit: paginationOptions.pageLimit,
  } as PaginationPayloadOptions;
  if (paginationOptions.sortField && paginationOptions.sortOrder) {
    payload.sortField = paginationOptions.sortField;
    payload.sortOrder =
      paginationOptions.sortOrder === DataTableSortByOrder.DESC
        ? FieldSortOrder.DESC
        : FieldSortOrder.ASC;
  }
  if (
    paginationOptions.searchCriteria &&
    typeof paginationOptions.searchCriteria === "object"
  ) {
    Object.entries(paginationOptions.searchCriteria).forEach(([key, value]) => {
      payload[key] = value;
    });
  } else {
    payload.searchCriteria = paginationOptions.searchCriteria;
  }
  return payload;
}

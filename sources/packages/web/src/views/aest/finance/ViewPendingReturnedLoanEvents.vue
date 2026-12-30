<template>
  <full-page-container :full-width="true">
    <template #header>
      <header-navigator title="Finance" sub-title="Return to government" />
    </template>
    <body-header-container
      title="Pending returned loans"
      sub-title="Returned loan events that require ministry review."
      :records-count="returnedLoanEventsAndCount?.count"
    >
      <search-table
        v-model="searchCriteria"
        search-label="Search by name or SIN"
        :loading="loading"
        @search="searchReturnedLoanEvents"
      >
        <toggle-content
          :toggled="!returnedLoanEventsAndCount?.count && !loading"
          message="No pending returned loan events found."
        >
          <v-data-table-server
            :headers="PendingReturnedLoanEventsHeaders"
            :items="returnedLoanEventsAndCount?.results"
            :items-length="returnedLoanEventsAndCount?.count"
            v-model:page="tablePage"
            :loading="loading"
            item-value="id"
            :items-per-page="DEFAULT_PAGE_LIMIT"
            :items-per-page-options="ITEMS_PER_PAGE"
            :mobile="isMobile"
            @update:options="pageSortEvent"
          >
            <template #loading>
              <v-skeleton-loader type="table-row@5"></v-skeleton-loader>
            </template>
            <template #[`item.dateReceived`]="{ item }">
              {{ dateOnlyLongString(item.dateReceived) }}
            </template>
            <template #[`item.firstName`]="{ item }">
              {{ emptyStringFiller(item.firstName) }}
            </template>
            <template #[`item.lastName`]="{ item }">
              {{ item.lastName }}
            </template>
            <template #[`item.sin`]="{ item }">
              {{ sinDisplayFormat(item.sin) }}
            </template>
            <template #[`item.dateOfBirth`]="{ item }">
              {{ dateOnlyLongString(item.dateOfBirth) }}
            </template>
            <template #[`item.returnReason`]="{ item }">
              {{ item.returnReason }}
            </template>
            <template #[`item.actions`]="{ item }">
              <v-btn
                color="primary"
                :to="{
                  name: AESTRoutesConst.REVIEW_RETURNED_LOAN_EVENT,
                  params: { returnedLoanEventId: item.id },
                }"
                >View</v-btn
              >
            </template>
          </v-data-table-server>
        </toggle-content>
      </search-table>
    </body-header-container>
  </full-page-container>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useDisplay } from "vuetify";
import { useFormatters, useSnackBar } from "@/composables";
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
import { ReturnedLoanEventService } from "@/services/ReturnedLoanEventService";
import type { PendingReturnedLoanSummaryAPIOutDTO } from "@/services/http/dto";
import type {
  DataTableOptions,
  PaginatedResults,
  PaginationOptions,
} from "@/types";
import {
  DEFAULT_DATATABLE_PAGE_NUMBER,
  DEFAULT_PAGE_LIMIT,
  DataTableSortByOrder,
  ITEMS_PER_PAGE,
  PendingReturnedLoanEventsHeaders,
} from "@/types";

const DEFAULT_SORT_FIELD = "dateReceived";

const loading = ref(false);
const searchCriteria = ref("");
// Page currently displayed by the data table.
const tablePage = ref(DEFAULT_DATATABLE_PAGE_NUMBER);
const { dateOnlyLongString, sinDisplayFormat, emptyStringFiller } =
  useFormatters();
const { mobile: isMobile } = useDisplay();
const snackBar = useSnackBar();

const returnedLoanEventsAndCount = ref(
  {} as PaginatedResults<PendingReturnedLoanSummaryAPIOutDTO>,
);

/**
 * Current state of the pagination.
 */
const currentPagination: PaginationOptions = {
  page: DEFAULT_DATATABLE_PAGE_NUMBER,
  pageLimit: DEFAULT_PAGE_LIMIT,
  sortField: DEFAULT_SORT_FIELD,
  sortOrder: DataTableSortByOrder.ASC,
};

/**
 * Loads the pending returned loan events.
 */
const getReturnedLoanEvents = async () => {
  try {
    loading.value = true;
    returnedLoanEventsAndCount.value =
      await ReturnedLoanEventService.shared.getPendingReturnedLoanEvents({
        searchCriteria: searchCriteria.value,
        ...currentPagination,
      });
  } catch {
    snackBar.error("Unexpected error while loading returned loans.");
  } finally {
    loading.value = false;
  }
};

onMounted(getReturnedLoanEvents);

/**
 * Page/Sort event handler.
 * @param event The data table page/sort event.
 */
const pageSortEvent = async (event: DataTableOptions) => {
  currentPagination.page = event.page;
  currentPagination.pageLimit = event.itemsPerPage;
  if (event.sortBy.length) {
    const [sortBy] = event.sortBy;
    currentPagination.sortField = sortBy.key;
    currentPagination.sortOrder = sortBy.order;
  }
  await getReturnedLoanEvents();
};

/**
 * Searches the returned loan events, always starting from the first page.
 */
const searchReturnedLoanEvents = async () => {
  if (tablePage.value !== DEFAULT_DATATABLE_PAGE_NUMBER) {
    // Moving the table back to the first page triggers the page event,
    // which reloads the data with the current search criteria.
    tablePage.value = DEFAULT_DATATABLE_PAGE_NUMBER;
    return;
  }
  await getReturnedLoanEvents();
};
</script>

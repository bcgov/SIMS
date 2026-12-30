<template>
  <full-page-container :full-width="true">
    <template #header>
      <header-navigator title="Finance" sub-title="Event history" />
    </template>
    <body-header-container
      title="Returned loan events"
      sub-title="View returned loan events."
      :records-count="returnedLoanEventsAndCount?.count"
    >
      <search-table>
        <template #search>
          <v-form ref="searchReturnedLoanForm">
            <v-row density="compact" align="start">
              <v-col cols="12" md="3">
                <v-text-field
                  density="compact"
                  clearable
                  label="SIN"
                  variant="outlined"
                  v-model="searchModel.sin"
                  hide-details="auto"
                  @keyup.enter="searchReturnedLoanEvents"
                  :rules="[(v: string) => checkValidSINRule(v, 'SIN', false)]"
                />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field
                  density="compact"
                  label="Last name"
                  variant="outlined"
                  clearable
                  v-model="searchModel.lastName"
                  hide-details="auto"
                  @keyup.enter="searchReturnedLoanEvents"
                  :rules="[
                    (v: string) =>
                      checkLengthRule(
                        v,
                        ReturnedLoanFormConstants.lastNameMaxLength,
                        'Last name',
                        false,
                      ),
                  ]"
                />
              </v-col>
              <v-col cols="12" md="3">
                <v-date-input
                  density="compact"
                  label="Date of birth"
                  variant="outlined"
                  clearable
                  v-model="searchModel.dateOfBirth"
                  hide-details="auto"
                  :input-format="DATE_ONLY_ISO_FORMAT"
                  prepend-icon=""
                  append-inner-icon="mdi-calendar"
                />
              </v-col>
              <v-col cols="12" md="3" class="d-flex ga-2">
                <v-btn
                  color="primary"
                  :loading="loading"
                  @click="searchReturnedLoanEvents"
                  >Search</v-btn
                >
                <v-btn
                  variant="flat"
                  color="secondary"
                  prepend-icon="mdi-filter-off"
                  :disabled="loading || Object.keys(searchModel).length === 0"
                  @click="clearAllFilters"
                  >Clear all</v-btn
                >
              </v-col>
            </v-row>
          </v-form>
        </template>
        <toggle-content
          :toggled="!returnedLoanEventsAndCount?.count && !loading"
          message="No returned loan events found."
        >
          <v-data-table-server
            :headers="ReturnedLoanEventsHeaders"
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
            <template #[`item.statusUpdatedDate`]="{ item }">
              {{ dateOnlyLongString(item.statusUpdatedDate) }}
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
                  name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENT_HISTORY,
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
import {
  DATE_ONLY_ISO_FORMAT,
  useFormatters,
  useSnackBar,
  useRules,
} from "@/composables";
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
import { ReturnedLoanEventService } from "@/services/ReturnedLoanEventService";
import type { ReturnedLoanEventSummaryAPIOutDTO } from "@/services/http/dto";
import type {
  DataTableOptions,
  PaginatedResults,
  PaginationOptions,
  VForm,
} from "@/types";
import {
  DataTableSortByOrder,
  DEFAULT_DATATABLE_PAGE_NUMBER,
  DEFAULT_PAGE_LIMIT,
  ITEMS_PER_PAGE,
  ReturnedLoanEventsHeaders,
  ReturnedLoanEventStatus,
} from "@/types";
import { ReturnedLoanFormConstants } from "@/constants";

const DEFAULT_SORT_FIELD = "statusUpdatedDate";
const searchReturnedLoanForm = ref({} as VForm);

const loading = ref(false);
const searchModel = ref(
  {} as { sin?: string; dateOfBirth?: string; lastName?: string },
);
// Page currently displayed by the data table.
const tablePage = ref(DEFAULT_DATATABLE_PAGE_NUMBER);
const { dateOnlyLongString, sinDisplayFormat, emptyStringFiller } =
  useFormatters();
const { checkValidSINRule, checkLengthRule } = useRules();
const { mobile: isMobile } = useDisplay();
const snackBar = useSnackBar();

const returnedLoanEventsAndCount = ref(
  {} as PaginatedResults<ReturnedLoanEventSummaryAPIOutDTO>,
);

/**
 * Current state of the pagination.
 */
const currentPagination: PaginationOptions = {
  page: DEFAULT_DATATABLE_PAGE_NUMBER,
  pageLimit: DEFAULT_PAGE_LIMIT,
  sortField: DEFAULT_SORT_FIELD,
  sortOrder: DataTableSortByOrder.DESC,
};

/**
 * Loads the pending returned loan events.
 */
const getReturnedLoanEvents = async () => {
  try {
    loading.value = true;
    currentPagination.searchCriteria = {
      ...searchModel.value,
      eventStatuses: [ReturnedLoanEventStatus.Completed],
    };
    returnedLoanEventsAndCount.value =
      await ReturnedLoanEventService.shared.getReturnedLoanEvents(
        currentPagination,
      );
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
  const validationResult = await searchReturnedLoanForm.value.validate();
  if (!validationResult.valid) {
    return;
  }
  if (tablePage.value !== DEFAULT_DATATABLE_PAGE_NUMBER) {
    // Moving the table back to the first page triggers the page event,
    // which reloads the data with the current search criteria.
    tablePage.value = DEFAULT_DATATABLE_PAGE_NUMBER;
    return;
  }
  await getReturnedLoanEvents();
};

/**
 * Clears all the search filters and searches again
 * from the first page, keeping the current sort and page size.
 */
const clearAllFilters = async () => {
  searchModel.value = {};
  await searchReturnedLoanEvents();
};
</script>

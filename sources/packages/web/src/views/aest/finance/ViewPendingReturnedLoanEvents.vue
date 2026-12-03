<template>
  <full-page-container :full-width="true">
    <template #header>
      <header-navigator title="Finance" sub-title="Return to government" />
    </template>
    <body-header-container>
      <template #header>
        <body-header
          title="Pending returned loans"
          :records-count="returnedLoanEventsAndCount?.count"
        >
          <template #actions>
            <v-text-field
              density="compact"
              label="Search by name or SIN"
              variant="outlined"
              v-model="searchCriteria"
              @keyup.enter="searchReturnedLoanEvents"
              prepend-inner-icon="mdi-magnify"
              hide-details="auto"
            >
            </v-text-field>
          </template>
        </body-header>
      </template>
      <content-group>
        <toggle-content
          :toggled="!returnedLoanEventsAndCount?.count && !loading"
        >
          <v-data-table-server
            :headers="PendingReturnedLoanEventsHeaders"
            :items="returnedLoanEventsAndCount?.results"
            :items-length="returnedLoanEventsAndCount?.count"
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
            <template #[`item.name`]="{ item }">
              {{ getFullName(item) }}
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
          </v-data-table-server>
        </toggle-content>
      </content-group>
    </body-header-container>
  </full-page-container>
</template>

<script lang="ts">
import { useFormatters, useSnackBar } from "@/composables";
import { ReturnedLoanEventService } from "@/services/ReturnedLoanEventService";
import { ReturnedLoanEventSummaryAPIOutDTO } from "@/services/http/dto";
import {
  PaginatedResults,
  DEFAULT_DATATABLE_PAGE_NUMBER,
  DEFAULT_PAGE_LIMIT,
  DataTableSortByOrder,
  DataTableOptions,
  ITEMS_PER_PAGE,
  PendingReturnedLoanEventsHeaders,
  PaginationOptions,
} from "@/types";
import { defineComponent, onMounted, ref } from "vue";
import { useDisplay } from "vuetify";

const DEFAULT_SORT_FIELD = "dateReceived";

export default defineComponent({
  setup() {
    const loading = ref(false);
    const searchCriteria = ref("");
    const { dateOnlyLongString, sinDisplayFormat } = useFormatters();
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

    onMounted(async () => {
      await getReturnedLoanEvents();
    });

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
      } else {
        // Sorting was removed, reset to default.
        currentPagination.sortField = DEFAULT_SORT_FIELD;
        currentPagination.sortOrder = DataTableSortByOrder.ASC;
      }
      await getReturnedLoanEvents();
    };

    // Search returned loan events table.
    const searchReturnedLoanEvents = async () => {
      await getReturnedLoanEvents();
    };

    /**
     * Gets the customer full name, ignoring the first name when not present.
     * @param item returned loan event.
     * @returns customer full name.
     */
    const getFullName = (item: ReturnedLoanEventSummaryAPIOutDTO): string =>
      [item.firstName, item.lastName].filter(Boolean).join(" ");

    return {
      DEFAULT_PAGE_LIMIT,
      ITEMS_PER_PAGE,
      PendingReturnedLoanEventsHeaders,
      dateOnlyLongString,
      sinDisplayFormat,
      getFullName,
      pageSortEvent,
      returnedLoanEventsAndCount,
      loading,
      searchCriteria,
      searchReturnedLoanEvents,
      isMobile,
    };
  },
});
</script>

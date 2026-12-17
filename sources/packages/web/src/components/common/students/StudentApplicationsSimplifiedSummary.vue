<!-- This component is shared between ministry and institution users. -->
<template>
  <body-header-container
    title="Applications"
    :records-count="applicationsAndCount.count"
  >
    <content-group>
      <toggle-content
        :toggled="!applicationsAndCount.count"
        message="No applications are currently available."
      >
        <v-data-table-server
          :headers="StudentApplicationsSimplifiedSummaryHeaders"
          :items="applicationsAndCount.results"
          :items-per-page="DEFAULT_PAGE_LIMIT"
          :items-per-page-options="ITEMS_PER_PAGE"
          :items-length="applicationsAndCount.count"
          :loading="loading"
          :mobile="isMobile"
          @update:options="paginationAndSortEvent"
        >
          <template #[`item.applicationNumber`]="{ item }">
            {{ item.applicationNumber }}
          </template>
          <template #[`item.submitted`]="{ item }">
            {{
              emptyStringFiller(getISODateHourMinuteString(item.submittedDate))
            }}
          </template>
          <template #[`item.lastSubmitted`]="{ item }">
            {{
              emptyStringFiller(
                getISODateHourMinuteString(item.lastSubmittedDate),
              )
            }}
          </template>
          <template #[`item.offeringIntensity`]="{ item }">
            {{ mapOfferingIntensity(item.offeringIntensity) }}
          </template>
          <template #[`item.studyStartPeriod`]="{ item }">
            {{
              dateOnlyLongPeriodString(
                item.studyStartPeriod,
                item.studyEndPeriod,
              )
            }}
          </template>
          <template #[`item.status`]="{ item }">
            <status-chip-application :status="item.status" />
          </template>
          <template #[`item.actions`]="{ item }">
            <div class="d-flex ga-2" :class="{ 'flex-column': isMobile }">
              <v-btn
                color="primary"
                variant="outlined"
                @click="$emit('goToApplication', item.id)"
                >View</v-btn
              >
              <check-permission-role
                v-if="
                  allowCancellation &&
                  item.status === ApplicationStatus.Completed &&
                  item.firstDisbursementDateSent === null
                "
                :role="Role.AESTCancelApplication"
              >
                <template #="{ isAllowed }">
                  <v-btn
                    v-if="isAllowed"
                    color="primary"
                    variant="outlined"
                    @click="emitCancel(item.id)"
                    >Cancel</v-btn
                  >
                </template>
              </check-permission-role>
            </div>
          </template>
        </v-data-table-server>
      </toggle-content>
    </content-group>
  </body-header-container>
</template>

<script lang="ts">
import { onMounted, ref, defineComponent } from "vue";
import {
  ApplicationStatus,
  DEFAULT_PAGE_LIMIT,
  Role,
  StudentApplicationFields,
  StudentApplicationsSimplifiedSummaryHeaders,
  ITEMS_PER_PAGE,
  DataTableOptions,
  PaginationOptions,
  DEFAULT_DATATABLE_PAGE_NUMBER,
  DataTableSortByOrder,
} from "@/types";
import { ApplicationService } from "@/services/ApplicationService";
import { useFormatters, useOffering } from "@/composables";
import StatusChipApplication from "@/components/generic/StatusChipApplication.vue";
import CheckPermissionRole from "@/components/generic/CheckPermissionRole.vue";
import {
  ApplicationSummaryAPIOutDTO,
  PaginatedResultsAPIOutDTO,
} from "@/services/http/dto";
import { useDisplay } from "vuetify";

export default defineComponent({
  components: { StatusChipApplication, CheckPermissionRole },
  emits: {
    goToApplication: (applicationId: number) => {
      return !!applicationId && applicationId > 0;
    },
    openConfirmCancel: (
      applicationId: number,
      reloadApplications: () => Promise<void>,
    ) => !!applicationId && typeof reloadApplications === "function",
  },
  props: {
    studentId: {
      type: Number,
      required: false,
      default: undefined,
    },
    allowCancellation: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { emit }) {
    const loading = ref(false);
    const { mobile: isMobile } = useDisplay();
    const { mapOfferingIntensity } = useOffering();
    const applicationsAndCount = ref(
      {} as PaginatedResultsAPIOutDTO<ApplicationSummaryAPIOutDTO>,
    );
    const {
      getISODateHourMinuteString,
      dateOnlyLongPeriodString,
      emptyStringFiller,
    } = useFormatters();
    const DEFAULT_SORT_FIELD = StudentApplicationFields.Status;
    const currentPagination: PaginationOptions = {
      page: DEFAULT_DATATABLE_PAGE_NUMBER,
      pageLimit: DEFAULT_PAGE_LIMIT,
      sortField: DEFAULT_SORT_FIELD,
      sortOrder: DataTableSortByOrder.ASC,
    };

    const getStudentApplications = async () => {
      try {
        loading.value = true;
        applicationsAndCount.value =
          await ApplicationService.shared.getStudentApplicationSummary(
            currentPagination,
            props.studentId,
          );
      } finally {
        loading.value = false;
      }
    };

    onMounted(getStudentApplications);

    const emitCancel = (applicationId: number) => {
      emit("openConfirmCancel", applicationId, getStudentApplications);
    };

    /**
     * Page/Sort event handler.
     * @param event The data table page/sort event.
     */
    const paginationAndSortEvent = async (event: DataTableOptions) => {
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
      await getStudentApplications();
    };

    return {
      getISODateHourMinuteString,
      emptyStringFiller,
      dateOnlyLongPeriodString,
      applicationsAndCount,
      DEFAULT_PAGE_LIMIT,
      ITEMS_PER_PAGE,
      loading,
      StudentApplicationFields,
      StudentApplicationsSimplifiedSummaryHeaders,
      isMobile,
      paginationAndSortEvent,
      mapOfferingIntensity,
      Role,
      ApplicationStatus,
      emitCancel,
    };
  },
});
</script>

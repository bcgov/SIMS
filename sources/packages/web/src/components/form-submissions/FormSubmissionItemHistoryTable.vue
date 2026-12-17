<template>
  <body-header-container :enable-card-view="true">
    <template #header>
      <body-header title="Form History" />
    </template>
    <content-group>
      <toggle-content
        :toggled="!formSubmissionItems.length && !loadingFormSubmissionItems"
        message="No form submissions found."
      >
        <v-data-table
          :headers="FormSubmissionItemHistoryHeaders"
          :items="formSubmissionItems"
          item-value="formSubmissionItemId"
          :loading="loadingFormSubmissionItems"
          :items-per-page="DEFAULT_PAGE_LIMIT"
          :items-per-page-options="ITEMS_PER_PAGE"
          :hide-default-footer="
            formSubmissionItems.length <= DEFAULT_PAGE_LIMIT
          "
          :mobile="isMobile"
        >
          <template #loading>
            <v-skeleton-loader type="table-row@5"></v-skeleton-loader>
          </template>
          <template #[`item.decisionStatus`]="{ item }">
            <status-chip-form-submission-decision
              :status="item.decisionStatus"
            />
          </template>
          <template #[`item.assessedDate`]="{ item }">
            {{ emptyStringFiller(dateOnlyLongString(item.assessedDate)) }}
          </template>
          <template #[`item.actions`]="{ item }">
            <v-btn
              color="primary"
              :disabled="!item.canViewFormSubmittedData"
              :to="formSubmissionRoute(item.formSubmissionId)"
              >View</v-btn
            >
          </template>
        </v-data-table>
      </toggle-content>
    </content-group>
  </body-header-container>
</template>

<script setup lang="ts">
import { ref, watchEffect } from "vue";
import { useDisplay } from "vuetify";
import type { RouteLocationRaw } from "vue-router";
import { useFormatters, useSnackBar } from "@/composables";
import {
  DEFAULT_PAGE_LIMIT,
  FormSubmissionItemHistoryHeaders,
  ITEMS_PER_PAGE,
} from "@/types";
import type { FormSubmissionItemSummaryAPIOutDTO } from "@/services/http/dto";
import { FormSubmissionService } from "@/services/FormSubmissionService";
import StatusChipFormSubmissionDecision from "@/components/generic/StatusChipFormSubmissionDecision.vue";

interface Props {
  studentId: number;
  formType: string;
  /**
   * Gets the route to open a form submission. It's custom per call because
   * the back navigation needs to return to the correct student view.
   */
  formSubmissionRoute: (formSubmissionId: number) => RouteLocationRaw;
}

const props = defineProps<Props>();

const { mobile: isMobile } = useDisplay();
const snackBar = useSnackBar();
const { emptyStringFiller, dateOnlyLongString } = useFormatters();
const formSubmissionItems = ref<FormSubmissionItemSummaryAPIOutDTO[]>([]);
const loadingFormSubmissionItems = ref(false);

/**
 * Loads the form submission items of the student for the form type,
 * most recent form submission first.
 */
const loadFormSubmissionItems = async (): Promise<void> => {
  try {
    loadingFormSubmissionItems.value = true;
    const { items } = await FormSubmissionService.shared.getFormSubmissionItems(
      props.studentId,
      { formType: props.formType },
    );
    formSubmissionItems.value = items;
  } catch {
    snackBar.error("Unexpected error while loading the form history.");
  } finally {
    loadingFormSubmissionItems.value = false;
  }
};

watchEffect(async () => {
  await loadFormSubmissionItems();
});
</script>

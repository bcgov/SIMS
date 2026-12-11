<template>
  <body-header-container :enable-card-view="true">
    <template #header>
      <body-header title="Form History" />
    </template>
    <content-group>
      <v-data-table
        :headers="FormSubmissionHistoryHeaders"
        :items="formHistory"
        item-value="key"
        :loading="loadingFormHistory"
        :items-per-page="DEFAULT_PAGE_LIMIT"
        :hide-default-footer="formHistory.length <= DEFAULT_PAGE_LIMIT"
      >
        <template #[`item.decisionStatus`]="{ item }">
          <status-chip-form-submission-decision :status="item.decisionStatus" />
        </template>
        <template #[`item.decisionDate`]="{ item }">
          {{ emptyStringFiller(dateOnlyLongString(item.decisionDate)) }}
        </template>
        <template #[`item.actions`]="{ item }">
          <v-btn
            color="primary"
            :disabled="!item.canViewFormSubmittedData"
            @click="emit('goToSubmission', item.id)"
            >View</v-btn
          >
        </template>
      </v-data-table>
    </content-group>
  </body-header-container>
</template>

<script setup lang="ts">
import { ref, watchEffect } from "vue";
import { useFormatters, useSnackBar } from "@/composables";
import {
  DEFAULT_PAGE_LIMIT,
  FormSubmissionHistoryHeaders,
  FormSubmissionStatus,
} from "@/types";
import type { FormSubmissionDecisionStatus } from "@/types";
import { FormSubmissionService } from "@/services/FormSubmissionService";
import StatusChipFormSubmissionDecision from "@/components/generic/StatusChipFormSubmissionDecision.vue";

interface Props {
  studentId: number;
  formTypes: string[];
}

/**
 * Form submission history record of a single form of a submission.
 * A null decision status represents a form cancelled by the student.
 */
interface FormHistory {
  /**
   * Unique key of the record, since a submission can have multiple forms.
   */
  key: string;
  /**
   * Form submission id.
   */
  id: number;
  formName: string;
  decisionStatus: FormSubmissionDecisionStatus | null;
  decisionDate?: Date;
  canViewFormSubmittedData: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  goToSubmission: [formSubmissionId: number];
}>();

const snackBar = useSnackBar();
const { emptyStringFiller, dateOnlyLongString } = useFormatters();
const formHistory = ref<FormHistory[]>([]);
const loadingFormHistory = ref(false);

/**
 * Loads the student form submissions and keeps one record for each form
 * of the form types, most recent submission first.
 */
const loadFormHistory = async (): Promise<void> => {
  const formTypes = props.formTypes;
  try {
    loadingFormHistory.value = true;
    const { submissions } =
      await FormSubmissionService.shared.getFormSubmissionHistory(
        props.studentId,
      );
    formHistory.value = [...submissions]
      .sort(
        (a, b) =>
          new Date(b.submittedDate).getTime() -
          new Date(a.submittedDate).getTime(),
      )
      .flatMap((submission) => {
        const isCancelled =
          submission.status === FormSubmissionStatus.Cancelled;
        return submission.submissionItems
          .filter((item) => formTypes.includes(item.formType))
          .map((item) => ({
            key: `${submission.id}-${item.formType}`,
            id: submission.id,
            formName: item.formType,
            decisionStatus: isCancelled
              ? null
              : item.currentDecision.decisionStatus,
            // Pending and cancelled submissions do not have a decision date.
            decisionDate: isCancelled ? undefined : submission.assessedDate,
            canViewFormSubmittedData:
              submission.canViewFormSubmittedData !== false,
          }));
      });
  } catch {
    snackBar.error("Unexpected error while loading the form history.");
  } finally {
    loadingFormHistory.value = false;
  }
};

watchEffect(async () => {
  await loadFormHistory();
});
</script>

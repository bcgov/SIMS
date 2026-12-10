<template>
  <tab-container :enable-card-view="false">
    <body-header-container :enable-card-view="true">
      <template #header>
        <body-header title="BC Loan Forgiveness profile">
          <template #actions>
            <!-- Profile creation will be implemented in a future ticket. -->
            <v-btn
              class="float-right"
              color="primary"
              prepend-icon="fa:fa fa-edit"
              >Create profile</v-btn
            >
          </template>
        </body-header>
      </template>
      <content-group>
        <toggle-content
          :toggled="true"
          message="No BC Loan Forgiveness profile set."
        />
      </content-group>
    </body-header-container>
    <body-header-container :enable-card-view="true">
      <template #header>
        <body-header title="Form History" />
      </template>
      <content-group>
        <v-data-table
          :headers="FormHistoryHeaders"
          :items="formHistory"
          :loading="loadingFormHistory"
          :items-per-page="DEFAULT_PAGE_LIMIT"
          :hide-default-footer="formHistory.length <= DEFAULT_PAGE_LIMIT"
        >
          <template #[`item.decisionStatus`]="{ item }">
            <status-chip-form-submission-decision
              :status="item.decisionStatus"
            />
          </template>
          <template #[`item.decisionDate`]="{ item }">
            {{ emptyStringFiller(dateOnlyLongString(item.decisionDate)) }}
          </template>
          <template #[`item.actions`]="{ item }">
            <v-btn
              color="primary"
              :disabled="!item.canViewFormSubmittedData"
              @click="viewForm(item.id)"
              >View</v-btn
            >
          </template>
        </v-data-table>
      </content-group>
    </body-header-container>
    <body-header-container :enable-card-view="true">
      <template #header>
        <body-header title="Notes">
          <template #actions>
            <v-btn
              class="float-right"
              color="primary"
              prepend-icon="fa:far fa-edit"
              @click="addNewNote"
              >Create new note</v-btn
            >
          </template>
        </body-header>
      </template>
      <content-group>
        <toggle-content :toggled="!notes.length" message="No notes found.">
          <v-timeline density="compact" side="end">
            <v-timeline-item
              v-for="note in notes"
              :key="note.id"
              dot-color="primary"
              size="x-small"
            >
              <v-sheet
                color="grey-lighten-4 p-2"
                rounded
                class="content-footer"
              >
                <h4 class="text-body-medium my-0">
                  <strong class="secondary-color-light">
                    Added on
                    {{ getISODateHourMinuteString(note.createdAt) }}
                    by
                    {{ note.createdBy }}
                  </strong>
                </h4>
                <p class="secondary-color-light">
                  {{ note.description }}
                </p>
              </v-sheet>
            </v-timeline-item>
          </v-timeline>
        </toggle-content>
      </content-group>
    </body-header-container>
    <CreateBCLoanForgivenessNoteModal ref="createNoteModal" />
  </tab-container>
</template>

<script setup lang="ts">
import { ref, watchEffect } from "vue";
import { useRouter } from "vue-router";
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
import { useFormatters, useSnackBar } from "@/composables";
import type { ModalDialog } from "@/composables";
import { BC_LOAN_FORGIVENESS_FORM_TYPE } from "@/constants";
import { DEFAULT_PAGE_LIMIT, FormSubmissionStatus } from "@/types";
import type { FormSubmissionDecisionStatus } from "@/types";
import { FormSubmissionService } from "@/services/FormSubmissionService";
import StatusChipFormSubmissionDecision from "@/components/generic/StatusChipFormSubmissionDecision.vue";
import CreateBCLoanForgivenessNoteModal from "@/components/aest/students/modals/CreateBCLoanForgivenessNoteModal.vue";

interface Props {
  studentId: number;
}

/**
 * BC Loan Forgiveness application form history record.
 * A null decision status represents a form cancelled by the student.
 */
interface FormHistory {
  id: number;
  formName: string;
  decisionStatus: FormSubmissionDecisionStatus | null;
  decisionDate?: Date;
  canViewFormSubmittedData: boolean;
}

interface MockedNote {
  id: number;
  description: string;
  createdBy: string;
  createdAt: Date;
}

const props = defineProps<Props>();

const router = useRouter();
const snackBar = useSnackBar();
const { emptyStringFiller, dateOnlyLongString, getISODateHourMinuteString } =
  useFormatters();
const createNoteModal = ref({} as ModalDialog<string | false>);
const formHistory = ref<FormHistory[]>([]);
const loadingFormHistory = ref(false);

const FormHistoryHeaders = [
  { title: "Form name", key: "formName", sortable: false },
  { title: "Decision status", key: "decisionStatus", sortable: false },
  { title: "Decision date", key: "decisionDate", sortable: false },
  { title: "Actions", key: "actions", sortable: false },
];

/**
 * Loads the student form submissions and keeps only the
 * BC Loan Forgiveness applications, most recent submission first.
 */
const loadFormHistory = async (): Promise<void> => {
  try {
    loadingFormHistory.value = true;
    const { submissions } =
      await FormSubmissionService.shared.getFormSubmissionHistory(
        props.studentId,
      );
    formHistory.value = submissions
      .map((submission) => ({
        submission,
        item: submission.submissionItems.find(
          (submissionItem) =>
            submissionItem.formType === BC_LOAN_FORGIVENESS_FORM_TYPE,
        ),
      }))
      .filter(({ item }) => !!item)
      .sort(
        (a, b) =>
          new Date(b.submission.submittedDate).getTime() -
          new Date(a.submission.submittedDate).getTime(),
      )
      .map(({ submission, item }) => {
        const isCancelled =
          submission.status === FormSubmissionStatus.Cancelled;
        return {
          id: submission.id,
          formName: item!.formType,
          decisionStatus: isCancelled
            ? null
            : item!.currentDecision.decisionStatus,
          // Pending and cancelled submissions do not have a decision date.
          decisionDate: isCancelled ? undefined : submission.assessedDate,
          canViewFormSubmittedData:
            submission.canViewFormSubmittedData !== false,
        };
      });
  } catch {
    snackBar.error(
      "Unexpected error while loading the BC Loan Forgiveness form history.",
    );
  } finally {
    loadingFormHistory.value = false;
  }
};

// Most recent note first.
const notes = ref<MockedNote[]>([
  {
    id: 2,
    description:
      "Student confirmed the updated employment information by phone.",
    createdBy: "Jane Ministry",
    createdAt: new Date("2026-02-03T14:05:00"),
  },
  {
    id: 1,
    description: "Application approved. Student is eligible for the program.",
    createdBy: "John Ministry",
    createdAt: new Date("2026-01-12T10:25:00"),
  },
]);

const viewForm = async (formSubmissionId: number): Promise<void> => {
  await router.push({
    name: AESTRoutesConst.FORM_SUBMISSION_APPROVAL_FROM_BC_LOAN_FORGIVENESS,
    params: { formSubmissionId },
    query: { studentId: props.studentId },
  });
};

const addNewNote = async (): Promise<void> => {
  const description = await createNoteModal.value.showModal();
  if (!description) {
    return;
  }
  notes.value.unshift({
    id: Date.now(),
    description,
    createdBy: "Current User",
    createdAt: new Date(),
  });
  snackBar.success("The note has been added");
};

watchEffect(async () => {
  await loadFormHistory();
});
</script>

<template>
  <tab-container :enable-card-view="false">
    <body-header-container :enable-card-view="true">
      <template #header>
        <body-header title="BC Loan Forgiveness Profile">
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
    <form-submission-item-history-table
      :student-id="studentId"
      :form-type="DynamicFormType.BCLoanForgivenessApplication"
      @go-to-submission="goToSubmission"
    />
    <body-header-container :enable-card-view="true">
      <template #header>
        <body-header title="Notes">
          <template #actions>
            <v-btn
              class="float-right"
              color="primary"
              prepend-icon="fa:fa fa-edit"
              @click="addNewNote"
              >Create new note</v-btn
            >
          </template>
        </body-header>
      </template>
      <content-group>
        <v-skeleton-loader :loading="loadingNotes" type="list-item-three-line">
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
        </v-skeleton-loader>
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
import { DynamicFormType } from "@/types";
import type { BCLoanForgivenessNoteAPIOutDTO } from "@/services/http/dto";
import { BCLoanForgivenessService } from "@/services/BCLoanForgivenessService";
import FormSubmissionItemHistoryTable from "@/components/form-submissions/FormSubmissionItemHistoryTable.vue";
import CreateBCLoanForgivenessNoteModal from "@/components/aest/students/modals/CreateBCLoanForgivenessNoteModal.vue";

interface Props {
  studentId: number;
}

const props = defineProps<Props>();

const router = useRouter();
const snackBar = useSnackBar();
const { getISODateHourMinuteString } = useFormatters();
const createNoteModal = ref({} as ModalDialog<string | false>);
const notes = ref<BCLoanForgivenessNoteAPIOutDTO[]>([]);
const loadingNotes = ref(false);

/**
 * Loads the BC Loan Forgiveness notes of the student, most recent first.
 * These notes are distinct from the general student notes.
 */
const loadNotes = async (): Promise<void> => {
  try {
    loadingNotes.value = true;
    notes.value = await BCLoanForgivenessService.shared.getNotes(
      props.studentId,
    );
  } catch {
    snackBar.error(
      "Unexpected error while loading the BC Loan Forgiveness notes.",
    );
  } finally {
    loadingNotes.value = false;
  }
};

/**
 * Opens the form submission, keeping the student as the return target.
 * @param formSubmissionId form submission to be opened.
 */
const goToSubmission = async (formSubmissionId: number): Promise<void> => {
  await router.push({
    name: AESTRoutesConst.FORM_SUBMISSION_APPROVAL_FROM_BC_LOAN_FORGIVENESS,
    params: { formSubmissionId },
    query: { studentId: props.studentId },
  });
};

/**
 * Saves the BC Loan Forgiveness note.
 * @param description note to be saved.
 * @returns true if the note was saved and the modal can be closed,
 * otherwise keeps the modal open to preserve the note.
 */
const saveNote = async (description: string | false): Promise<boolean> => {
  try {
    await BCLoanForgivenessService.shared.addNote(props.studentId, {
      description: description as string,
    });
    return true;
  } catch {
    snackBar.error("Unexpected error while adding the note.");
    return false;
  }
};

/**
 * Opens the modal to create a BC Loan Forgiveness note and,
 * once it is saved, reloads the notes.
 */
const addNewNote = async (): Promise<void> => {
  const description = await createNoteModal.value.showModal(
    undefined,
    saveNote,
  );
  if (!description) {
    return;
  }
  snackBar.success("The note has been added.");
  await loadNotes();
};

watchEffect(async () => {
  await loadNotes();
});
</script>

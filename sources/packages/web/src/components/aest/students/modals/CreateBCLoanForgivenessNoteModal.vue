<template>
  <v-form ref="addNewNoteForm">
    <modal-dialog-base title="Create new note" :show-dialog="showDialog">
      <template #content>
        <error-summary :errors="addNewNoteForm.errors" />
        <p class="mt-0">
          Add a note with relevant decisions or actions taken for this student.
        </p>
        <v-textarea
          label="Note"
          v-model="description"
          variant="outlined"
          :rules="[(v) => checkNotesLengthRule(v?.trim())]"
          hide-details="auto"
        />
      </template>
      <template #footer>
        <footer-buttons
          :processing="loading"
          primary-label="Add note"
          @secondary-click="cancel"
          @primary-click="submit"
        />
      </template>
    </modal-dialog-base>
  </v-form>
</template>

<script setup lang="ts">
import { ref } from "vue";
import ModalDialogBase from "@/components/generic/ModalDialogBase.vue";
import ErrorSummary from "@/components/generic/ErrorSummary.vue";
import { useModalDialog, useRules } from "@/composables";
import type { VForm } from "@/types";

const { checkNotesLengthRule } = useRules();
const { showDialog, showModal, resolvePromise, loading } = useModalDialog<
  string | false
>();
const addNewNoteForm = ref({} as VForm);
const description = ref<string>();

const submit = async (): Promise<void> => {
  const validationResult = await addNewNoteForm.value.validate();
  if (!validationResult.valid) {
    return;
  }
  if (await resolvePromise(description.value!)) {
    addNewNoteForm.value.reset();
  }
};

const cancel = async (): Promise<void> => {
  addNewNoteForm.value.reset();
  addNewNoteForm.value.resetValidation();
  await resolvePromise(false);
};

defineExpose({ showModal });
</script>

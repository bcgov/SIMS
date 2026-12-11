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
          placeholder="Note"
          v-model="description"
          variant="outlined"
          :rules="[checkNoteRule]"
          hide-details="auto"
        />
      </template>
      <template #footer>
        <footer-buttons
          primary-label="Add note"
          @secondary-click="cancel"
          @primary-click="submit"
        />
      </template>
    </modal-dialog-base>
  </v-form>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import ModalDialogBase from "@/components/generic/ModalDialogBase.vue";
import ErrorSummary from "@/components/generic/ErrorSummary.vue";
import { useModalDialog, useRules } from "@/composables";
import type { VForm } from "@/types";

const { checkNotesLengthRule } = useRules();
const { showDialog, showModal, resolvePromise } = useModalDialog<
  string | false
>();
const addNewNoteForm = ref({} as VForm);
const description = ref<string>();

/**
 * Validates the note, rejecting notes with only whitespace.
 * @param value note text.
 * @returns true if valid, otherwise the validation message.
 */
const checkNoteRule = (value?: string): boolean | string =>
  checkNotesLengthRule(value?.trim() ?? "");

const submit = async (): Promise<void> => {
  const validationResult = await addNewNoteForm.value.validate();
  if (!validationResult.valid) {
    return;
  }
  const note = description.value!.trim();
  addNewNoteForm.value.reset();
  await resolvePromise(note);
};

const cancel = async (): Promise<void> => {
  addNewNoteForm.value.reset();
  addNewNoteForm.value.resetValidation();
  await resolvePromise(false);
};

defineExpose({ showModal });
</script>

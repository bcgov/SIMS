<template>
  <v-form ref="reportAChangeForm">
    <modal-dialog-base :show-dialog="showDialog" title="Report a change">
      <template #content>
        <error-summary :errors="reportAChangeForm.errors" />
        <p>Are you sure you want to report a change?</p>
        <v-textarea
          label="Notes"
          variant="outlined"
          hide-details="auto"
          v-model="note"
          :rules="[checkNotesLengthRule, checkNotEmptyNoteRule]"
          required
        />
      </template>
      <template #footer>
        <check-permission-role :role="Role.AESTReportAChange">
          <template #="{ notAllowed }">
            <footer-buttons
              :processing="loading"
              primary-label="Report change"
              @secondary-click="cancel"
              @primary-click="reportChange"
              :disable-primary-button="notAllowed"
            />
          </template>
        </check-permission-role>
      </template>
    </modal-dialog-base>
  </v-form>
</template>
<script lang="ts">
import { ref, defineComponent } from "vue";
import { useModalDialog, useRules } from "@/composables";
import { VForm, Role } from "@/types";
import ModalDialogBase from "@/components/generic/ModalDialogBase.vue";
import ErrorSummary from "@/components/generic/ErrorSummary.vue";
import CheckPermissionRole from "@/components/generic/CheckPermissionRole.vue";

export default defineComponent({
  components: {
    ModalDialogBase,
    ErrorSummary,
    CheckPermissionRole,
  },
  setup() {
    const { showDialog, showModal, resolvePromise, loading } = useModalDialog<
      string | false
    >();
    const reportAChangeForm = ref({} as VForm);
    const { checkNotesLengthRule } = useRules();
    const note = ref<string>("");
    /**
     * Ensures the note has at least one non-whitespace character,
     * matching the API validation for the same field.
     * @param value note value.
     * @returns true if valid, otherwise the validation message.
     */
    const checkNotEmptyNoteRule = (value: string) =>
      /\S/.test(value ?? "") || "Note is required.";
    const cancel = async () => {
      reportAChangeForm.value.reset();
      await resolvePromise(false);
    };
    const reportChange = async () => {
      const validationResult = await reportAChangeForm.value.validate();
      if (!validationResult.valid) {
        return;
      }
      const resolved = await resolvePromise(note.value);
      if (resolved) {
        reportAChangeForm.value.reset();
      }
    };
    return {
      Role,
      showDialog,
      showModal,
      loading,
      reportAChangeForm,
      reportChange,
      cancel,
      checkNotesLengthRule,
      checkNotEmptyNoteRule,
      note,
    };
  },
});
</script>

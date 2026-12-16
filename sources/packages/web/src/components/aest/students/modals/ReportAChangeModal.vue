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
          :rules="[checkNotesLengthRule]"
          required
        />
      </template>
      <template #footer>
        <footer-buttons
          :processing="loading"
          primary-label="Report change"
          @secondary-click="cancel"
          @primary-click="reportChange"
        />
      </template>
    </modal-dialog-base>
  </v-form>
</template>
<script lang="ts">
import { ref, defineComponent } from "vue";
import { useModalDialog, useRules } from "@/composables";
import { VForm } from "@/types";
import ModalDialogBase from "@/components/generic/ModalDialogBase.vue";
import ErrorSummary from "@/components/generic/ErrorSummary.vue";

export default defineComponent({
  components: {
    ModalDialogBase,
    ErrorSummary,
  },
  setup() {
    const { showDialog, showModal, resolvePromise, loading } = useModalDialog<
      string | false
    >();
    const reportAChangeForm = ref({} as VForm);
    const { checkNotesLengthRule } = useRules();
    const note = ref<string>("");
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
      showDialog,
      showModal,
      loading,
      reportAChangeForm,
      reportChange,
      cancel,
      checkNotesLengthRule,
      note,
    };
  },
});
</script>

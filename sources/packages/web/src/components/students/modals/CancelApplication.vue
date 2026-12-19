<template>
  <v-form ref="cancelApplicationForm">
    <modal-dialog-base title="Cancel application" :show-dialog="showDialog">
      <template #content>
        <template v-if="ministry">
          Cancelling an application will stop financial aid disbursement and
          cannot be reversed.
          <strong>Are you sure you want to proceed?</strong>
          <v-textarea
            v-model="noteDescription"
            class="mt-4"
            label="Note"
            variant="outlined"
            :rules="[(value: string) => checkNotesLengthRule(value.trim())]"
            hide-details="auto"
            required
          />
        </template>
        <template v-else>
          Cancelling your application will stop your application from going
          forward. After cancelling, you can still view your application but
          will not be able to make further edits to it.
          <strong>Are you sure you want to proceed?</strong>
        </template>
      </template>
      <template #footer>
        <footer-buttons
          primary-label="Cancel application now"
          secondary-label="Cancel"
          :processing="processing"
          @primary-click="cancelApplication"
          @secondary-click="dialogClosed"
        />
      </template>
    </modal-dialog-base>
  </v-form>
</template>

<script lang="ts">
import ModalDialogBase from "@/components/generic/ModalDialogBase.vue";
import { useModalDialog, useRules, useSnackBar } from "@/composables";
import { ApplicationService } from "@/services/ApplicationService";
import { VForm } from "@/types";
import { defineComponent, ref } from "vue";

export default defineComponent({
  components: {
    ModalDialogBase,
  },
  props: {
    ministry: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    const {
      showDialog,
      resolvePromise,
      showModal: showModalInternal,
    } = useModalDialog<boolean>();
    const snackBar = useSnackBar();
    const { checkNotesLengthRule } = useRules();
    const cancelApplicationForm = ref<VForm>();
    const noteDescription = ref("");
    const processing = ref(false);

    const dialogClosed = async () => {
      await resolvePromise(false);
    };

    let applicationId = 0;

    // Show the modal and loads the user information.
    const showModal = async (id: number): Promise<boolean> => {
      applicationId = id;
      noteDescription.value = "";
      cancelApplicationForm.value?.resetValidation();

      // Call the modal method to show the modal.
      return showModalInternal();
    };

    const cancelApplication = async () => {
      if (processing.value) {
        return;
      }
      processing.value = true;
      try {
        if (props.ministry) {
          const validationResult =
            await cancelApplicationForm.value!.validate();
          if (!validationResult.valid) {
            return;
          }
          await ApplicationService.shared.cancelStudentApplicationByMinistry(
            applicationId,
            { noteDescription: noteDescription.value.trim() },
          );
        } else {
          await ApplicationService.shared.cancelStudentApplication(
            applicationId,
          );
        }
        await resolvePromise(true);
        snackBar.success(
          props.ministry
            ? "The application is now cancelled."
            : "Your application is now cancelled!",
        );
      } catch {
        snackBar.error("An error happened while cancelling the Application.");
        await resolvePromise(false);
      } finally {
        processing.value = false;
      }
    };

    return {
      showDialog,
      showModal,
      dialogClosed,
      cancelApplication,
      cancelApplicationForm,
      checkNotesLengthRule,
      noteDescription,
      processing,
    };
  },
});
</script>

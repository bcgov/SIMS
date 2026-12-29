<template>
  <!-- The component is responsible to view or edit a returned loan event. -->
  <returned-loan-event-form
    :returned-loan-event-id="returnedLoanEventId"
    :read-only="false"
    :editable-status="editableStatus"
    :processing="processing"
    @submit="submitEvent"
    @cancel="emit('cancel')"
  />
  <confirm-modal
    :title="confirmModalDetails.title"
    ref="confirmModal"
    :ok-label="confirmModalDetails.okLabel"
    :text="confirmModalDetails.text"
  />
</template>

<script setup lang="ts">
import { useSnackBar, ModalDialog } from "@/composables";
import { SaveReturnedLoanVersionAPIInDTO } from "@/services/http/dto";
import { ReturnedLoanEventService } from "@/services/ReturnedLoanEventService";
import { computed, ref } from "vue";
import ConfirmModal from "@/components/common/modals/ConfirmModal.vue";
import ReturnedLoanEventForm from "@/components/aest/finance/ReturnedLoanEventForm.vue";
import { RETURNED_LOAN_EVENT_OUTDATED } from "@/constants";
import { ApiProcessError, ReturnedLoanEventStatus } from "@/types";

const snackBar = useSnackBar();
const processing = ref(false);
interface Props {
  returnedLoanEventId: number;
  editableStatus: ReturnedLoanEventStatus;
}
const props = defineProps<Props>();
const emit = defineEmits<{
  cancel: [];
  onEdit: [newVersionId: number];
}>();
const confirmModal = ref({} as ModalDialog<boolean>);
const confirmModalDetails = computed<{
  title: string;
  okLabel?: string;
  text?: string;
}>(() => {
  switch (props.editableStatus) {
    // For pending events, the user is completing the review.
    // For completed events, the user is editing the event.
    case ReturnedLoanEventStatus.Pending:
      return {
        title: "Complete review",
        okLabel: "Submit review",
        text: "Please confirm the submission to complete the review.",
      };
    case ReturnedLoanEventStatus.Completed:
      return {
        title: "Complete edit",
        okLabel: "Submit edit",
        text: "Please confirm the submission to complete the edit.",
      };
    default:
      return { title: "" };
  }
});
const submitEvent = async (data: SaveReturnedLoanVersionAPIInDTO) => {
  processing.value = true;
  try {
    const confirm = await confirmModal.value.showModal();
    if (!confirm) {
      return;
    }
    processing.value = true;
    try {
      const { id: newVersionId } =
        await ReturnedLoanEventService.shared.saveVersion(
          props.returnedLoanEventId,
          data,
        );
      snackBar.success("Returned loan event record saved successfully.");
      emit("onEdit", newVersionId);
    } catch (error: unknown) {
      if (
        error instanceof ApiProcessError &&
        error.errorType === RETURNED_LOAN_EVENT_OUTDATED
      ) {
        snackBar.warn(
          "The returned loan event information is outdated. Please reload the page.",
        );
        return;
      }
      snackBar.error(
        "Unexpected error occurred when saving the returned loan event.",
      );
    }
  } finally {
    processing.value = false;
  }
};
</script>

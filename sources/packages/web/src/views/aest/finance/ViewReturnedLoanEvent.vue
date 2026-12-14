<template>
  <full-page-container :full-width="true">
    <template #header>
      <header-navigator
        ref="pageHeader"
        title="Return to government"
        sub-title="View returned loan event"
        :route-location="{ name: AESTRoutesConst.PENDING_RETURNED_LOAN_EVENTS }"
      />
    </template>
    <returned-loan-event-form
      :returned-loan-event-id="returnedLoanEventId"
      :read-only="false"
      :processing="processing"
      @submit="submitEvent"
      @cancel="
        router.push({ name: AESTRoutesConst.PENDING_RETURNED_LOAN_EVENTS })
      "
    />
    <confirm-modal
      title="Complete review"
      ref="completeReviewModal"
      ok-label="Submit event"
      text="Please confirm the submission to complete the review."
    />
  </full-page-container>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
import { useSnackBar, ModalDialog } from "@/composables";
import { SaveReturnedLoanVersionAPIInDTO } from "@/services/http/dto";
import { ReturnedLoanEventService } from "@/services/ReturnedLoanEventService";
import { ref } from "vue";
import ConfirmModal from "@/components/common/modals/ConfirmModal.vue";
import ReturnedLoanEventForm from "@/components/aest/finance/ReturnedLoanEventForm.vue";
import HeaderNavigator from "@/components/generic/HeaderNavigator.vue";
import { RETURNED_LOAN_EVENT_OUTDATED } from "@/constants";
import { ApiProcessError } from "@/types";

const snackBar = useSnackBar();
const router = useRouter();
const processing = ref(false);
interface Props {
  returnedLoanEventId: number;
}
const props = defineProps<Props>();
const completeReviewModal = ref({} as ModalDialog<boolean>);
const pageHeader = ref<InstanceType<typeof HeaderNavigator>>();
const submitEvent = async (data: SaveReturnedLoanVersionAPIInDTO) => {
  processing.value = true;
  try {
    const confirm = await completeReviewModal.value.showModal();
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
      // Point the route to the new version. The form watches the ID and reloads it.
      await router.replace({
        name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENT,
        params: { returnedLoanEventId: newVersionId },
      });
      pageHeader.value?.$el?.scrollIntoView?.({
        behavior: "smooth",
        block: "center",
      });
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

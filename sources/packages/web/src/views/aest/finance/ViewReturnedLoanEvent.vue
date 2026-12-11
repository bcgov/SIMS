<template>
  <full-page-container :full-width="true">
    <template #header>
      <header-navigator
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
import {
  ReturnedLoanEventAPIOutDTO,
  SaveReturnedLoanVersionAPIInDTO,
} from "@/services/http/dto";
import { ReturnedLoanEventService } from "@/services/ReturnedLoanEventService";
import { ref } from "vue";
import ConfirmModal from "@/components/common/modals/ConfirmModal.vue";
import ReturnedLoanEventForm from "@/components/aest/finance/ReturnedLoanEventForm.vue";
type ReturnedLoanFormModel = ReturnedLoanEventAPIOutDTO & {
  studyEndMonthValue?: string;
};
const snackBar = useSnackBar();
const router = useRouter();
const processing = ref(false);
interface Props {
  returnedLoanEventId: number;
}
const props = defineProps<Props>();
const completeReviewModal = ref({} as ModalDialog<boolean>);

const submitEvent = async (data: ReturnedLoanFormModel) => {
  processing.value = true;
  try {
    const confirm = await completeReviewModal.value.showModal();
    if (!confirm) {
      return;
    }
    processing.value = true;
    const payload: SaveReturnedLoanVersionAPIInDTO = {
      returnReason: data.returnReason,
      sin: data.sin,
      lastName: data.lastName,
      dateOfBirth: data.dateOfBirth,
      firstName: data.firstName,
      middleNames: data.middleNames,
      gender: data.gender,
      email: data.email,
      addressName: data.addressName,
      addressLine1: data.addressLine1!,
      addressLine2: data.addressLine2,
      country: data.country!,
      provinceCode: data.provinceCode,
      otherCountry: data.otherCountry,
      city: data.city!,
      postalZipCode: data.postalZipCode!,
      homePhone: data.homePhone,
      otherPhone: data.otherPhone,
      addressEffectiveDate: data.addressEffectiveDate!,
      addressEndDate: data.addressEndDate,
      consolidationDate: data.consolidationDate,
      eventDate: data.eventDate,
      acknowledgmentDate: data.acknowledgmentDate,
      originalDueDate: data.originalDueDate,
      studyEndMonth: data.studyEndMonth!,
      originalBalance: data.originalBalance,
      totalPrincipalOutstanding: data.totalPrincipalOutstanding,
      accruedInterest: data.accruedInterest,
      interestOwingFromDate: data.interestOwingFromDate!,
      interestOwingToDate: data.interestOwingToDate!,
      interestRateType: data.interestRateType,
      fixedInterestRate: data.fixedInterestRate!,
      variableInterestSpread: data.variableInterestSpread!,
      reviewNoteDescription: data.reviewNoteDescription!,
    };
    try {
      const { id: newVersionId } =
        await ReturnedLoanEventService.shared.saveVersion(
          props.returnedLoanEventId,
          payload,
        );
      snackBar.success("Returned loan version saved successfully.");
      // Point the route to the new version. The form watches the ID and reloads it.
      await router.replace({
        name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENT,
        params: { returnedLoanEventId: newVersionId },
      });
    } catch {
      snackBar.error("Unexpected error occurred.");
    }
  } finally {
    processing.value = false;
  }
};
</script>

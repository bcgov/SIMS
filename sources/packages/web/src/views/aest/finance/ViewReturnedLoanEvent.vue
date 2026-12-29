<template>
  <full-page-container :full-width="true">
    <template #header>
      <header-navigator
        ref="pageHeader"
        title="Returned to government"
        sub-title="View returned loan event"
        :back-target="backTarget"
      />
    </template>
    <returned-loan-event
      :returned-loan-event-id="returnedLoanEventId"
      :editable-status="ReturnedLoanEventStatus.Pending"
      @on-edit="onEventEdit"
      @cancel="router.push(backTarget.to)"
    />
  </full-page-container>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
import { ref } from "vue";
import ReturnedLoanEvent from "@/components/aest/finance/ReturnedLoanEvent.vue";
import HeaderNavigator from "@/components/generic/HeaderNavigator.vue";
import { BackTarget, ReturnedLoanEventStatus } from "@/types";
const router = useRouter();
interface Props {
  returnedLoanEventId: number;
  backTarget: BackTarget;
}
defineProps<Props>();
const pageHeader = ref<InstanceType<typeof HeaderNavigator>>();
const onEventEdit = async (newVersionId: number) => {
  // Point the route to the new version. The form watches the ID and reloads it.
  await router.replace({
    name: AESTRoutesConst.REVIEW_RETURNED_LOAN_EVENT,
    params: { returnedLoanEventId: newVersionId },
  });
  pageHeader.value?.$el?.scrollIntoView?.({
    behavior: "smooth",
    block: "center",
  });
};
</script>

<template>
  <p class="mt-4 mb-0 secondary-color-light" v-if="canShowAudit">
    {{ `${status} on` }}
    <b>{{ getISODateHourMinuteString(statusUpdatedDate) }}</b>
    by
    <b>{{ statusUpdatedBy }}</b>
  </p>
</template>
<script setup lang="ts">
import { computed } from "vue";
import { ReturnedLoanEventStatus } from "@/types";
import { useFormatters } from "@/composables";

interface Props {
  status: ReturnedLoanEventStatus;
  statusUpdatedBy?: string;
  statusUpdatedDate?: Date;
}

const props = defineProps<Props>();
const { getISODateHourMinuteString } = useFormatters();
const canShowAudit = computed(() => {
  return (
    !!props.statusUpdatedBy &&
    !!props.statusUpdatedDate &&
    props.status !== ReturnedLoanEventStatus.Pending
  );
});
</script>

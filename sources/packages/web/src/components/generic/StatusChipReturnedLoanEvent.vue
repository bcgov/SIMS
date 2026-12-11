<template>
  <chip-status :status="statusChipType" :label="status" />
</template>
<script setup lang="ts">
import { computed } from "vue";
import { ReturnedLoanEventStatus, StatusChipTypes } from "@/types";

interface Props {
  status: ReturnedLoanEventStatus;
}

const props = defineProps<Props>();

// Not named chipStatus, as script setup would resolve the <chip-status>
// tag to that local binding instead of the global ChipStatus component.
const statusChipType = computed(() => {
  switch (props.status) {
    case ReturnedLoanEventStatus.Pending:
      return StatusChipTypes.Warning;
    case ReturnedLoanEventStatus.Completed:
      return StatusChipTypes.Success;
    default:
      return StatusChipTypes.Inactive;
  }
});
</script>

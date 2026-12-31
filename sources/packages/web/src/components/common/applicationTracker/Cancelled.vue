<template>
  <application-status-tracker-banner
    label="Your application was cancelled"
    icon="fa:fas fa-exclamation-circle"
    icon-color="danger"
    background-color="error-bg"
    ><template #content>
      <template
        v-if="
          cancellationReason === ApplicationCancellationReason.MinistryCancelled
        "
      >
        StudentAid BC cancelled your application and all disbursements
        associated with it on {{ formattedCancelledDate }}. If you have any
        questions regarding the cancellation of your application, please contact
        StudentAidBC.
      </template>
      <template v-else>
        Your application was cancelled on
        {{ formattedCancelledDate }}. However you can still view your
        application by clicking on the "Application actions" button. If you did
        not cancel your application, it means that your application has been
        cancelled due to changes in the study period made by your institution.
        Please contact the Financial Aid Officer from your institution if you
        require more information about the change. You'll need to submit a new
        application with the updated study period information to proceed.
      </template>
    </template>
  </application-status-tracker-banner>
</template>
<script setup lang="ts">
import ApplicationStatusTrackerBanner from "@/components/common/applicationTracker/generic/ApplicationStatusTrackerBanner.vue";
import { useFormatters } from "@/composables";
import { ApplicationCancellationReason } from "@/types";
import { computed } from "vue";

const props = defineProps<{
  applicationId: number;
  cancelledDate: Date;
  cancellationReason?: ApplicationCancellationReason;
}>();

const { dateOnlyLongString } = useFormatters();
const formattedCancelledDate = computed(() =>
  dateOnlyLongString(props.cancelledDate),
);
</script>

<template>
  <toggle-content
    :toggled="!assessmentAwardData"
    message="Assessment details not available yet."
  >
    <body-header-container>
      <template #header>
        <body-header
          :title="fundingTitle"
          sub-title="Below is the summary from your assessment. To view your Notice of Assessment, click on view assessment."
        >
          <template #actions>
            <v-btn
              class="float-right"
              color="primary"
              prepend-icon="fa:far fa-file-lines"
              @click="goToNoticeOfAssessment"
              >View assessment</v-btn
            >
          </template>
        </body-header>
      </template>
      <assessment-award-details
        :assessment-award-data="assessmentAwardData"
        :allow-confirm-enrolment="allowConfirmEnrolment"
        :allow-disbursement-cancellation="allowDisbursementCancellation"
        :allow-final-award-extended-information="
          allowFinalAwardExtendedInformation
        "
        @confirm-enrolment="$emit('confirmEnrolment', $event)"
        @disbursement-cancelled="$emit('disbursementCancelled')"
      />
      <div class="mt-4">
        <assessment-award-legend />
      </div>
    </body-header-container>
  </toggle-content>
</template>

<script setup lang="ts">
import { RouteLocationRaw, useRouter } from "vue-router";
import { computed } from "vue";
import { AwardDetailsAPIOutDTO } from "@/services/http/dto";
import { AssessmentStatus } from "@/types";
import AssessmentAwardDetails from "@/components/common/AssessmentAwardDetails.vue";
import AssessmentAwardLegend from "@/components/common/students/applicationDetails/AssessmentAwardLegend.vue";

interface Props {
  assessmentAwardData?: AwardDetailsAPIOutDTO;
  noticeOfAssessmentRoute: RouteLocationRaw;
  allowConfirmEnrolment?: boolean;
  allowDisbursementCancellation?: boolean;
  allowFinalAwardExtendedInformation?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  assessmentAwardData: undefined,
  allowConfirmEnrolment: false,
  allowDisbursementCancellation: false,
  allowFinalAwardExtendedInformation: false,
});

defineEmits<{
  confirmEnrolment: [disbursementId: number];
  disbursementCancelled: [];
}>();

const router = useRouter();

const goToNoticeOfAssessment = () => {
  return router.push(props.noticeOfAssessmentRoute);
};

/**
 * While the application is waiting for the student to accept the assessment,
 * the awards are only estimates and there is no guarantee of funds.
 */
const fundingTitle = computed(() =>
  props.assessmentAwardData?.noaApprovalStatus === AssessmentStatus.required
    ? "Estimated Funding Summary"
    : "Funding Summary",
);
</script>

<template>
  <full-page-container>
    <template #header>
      <header-navigator
        title="Student application"
        :route-location="goBackRouteParams"
        sub-title="Report a Change"
      />
    </template>
    <scholastic-standing-form
      :initial-data="initialData"
      :show-footer="true"
      :show-complete-info="true"
      :processing="processing"
      :read-only="false"
      :is-parent-data-ready="isDataReady"
      @submit="submit"
      @cancel="goBack"
    />
    <report-a-change-modal ref="reportAChangeModal" />
  </full-page-container>
</template>
<script lang="ts">
import { RouteLocationRaw, useRouter } from "vue-router";
import { ref, onMounted, computed, defineComponent } from "vue";
import { ApiProcessError } from "@/types";
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
import {
  APPLICATION_NOT_FOUND,
  INVALID_OPERATION_IN_THE_CURRENT_STATUS,
  INVALID_UNSUCCESSFUL_COMPLETION_WEEKS,
  ScholasticStandingDataAPIInDTO,
} from "@/services/http/dto/ScholasticStanding.dto";
import { ModalDialog, useSnackBar } from "@/composables";
import { ASSESSMENT_ALREADY_IN_PROGRESS } from "@/services/http/dto/Assessment.dto";
import { APPLICATION_CHANGE_NOT_ELIGIBLE } from "@/constants";
import { ScholasticStandingService } from "@/services/ScholasticStandingService";
import { ActiveApplicationDataAPIOutDTO } from "@/services/http/dto";
import ScholasticStandingForm from "@/components/common/ScholasticStandingForm.vue";
import ReportAChangeModal from "@/components/aest/students/modals/ReportAChangeModal.vue";

export default defineComponent({
  components: {
    ScholasticStandingForm,
    ReportAChangeModal,
  },
  props: {
    studentId: {
      type: Number,
      required: true,
    },
    applicationId: {
      type: Number,
      required: true,
    },
  },
  setup(props) {
    const router = useRouter();
    const initialData = ref({} as ActiveApplicationDataAPIOutDTO);
    const snackBar = useSnackBar();
    const processing = ref(false);
    const isDataReady = ref(false);
    const reportAChangeModal = ref({} as ModalDialog<string | false>);

    onMounted(async () => {
      initialData.value =
        await ScholasticStandingService.shared.getApplicationForReportAChange(
          props.applicationId,
        );
      isDataReady.value = true;
    });

    const goBackRouteParams = computed(
      () =>
        ({
          name: AESTRoutesConst.APPLICATION_DETAILS,
          params: {
            studentId: props.studentId,
            applicationId: props.applicationId,
          },
        }) as RouteLocationRaw,
    );

    const goBack = () => {
      router.push(goBackRouteParams.value);
    };

    /**
     * Submit the scholastic standing change reported by the Ministry.
     * @param data scholastic standing data.
     * @param note mandatory note that justifies the change.
     * @returns true if the submission succeeded and the modal can be closed,
     * otherwise false to keep the modal open.
     */
    const processReportAChange = async (
      data: ScholasticStandingDataAPIInDTO,
      note: string,
    ): Promise<boolean> => {
      try {
        processing.value = true;
        await ScholasticStandingService.shared.reportScholasticStandingChange(
          props.applicationId,
          { data, note },
        );
        snackBar.success("Report a change submitted");
        router.push(goBackRouteParams.value);
        return true;
      } catch (error: unknown) {
        if (
          error instanceof ApiProcessError &&
          [
            APPLICATION_NOT_FOUND,
            INVALID_OPERATION_IN_THE_CURRENT_STATUS,
            ASSESSMENT_ALREADY_IN_PROGRESS,
            APPLICATION_CHANGE_NOT_ELIGIBLE,
            INVALID_UNSUCCESSFUL_COMPLETION_WEEKS,
          ].includes(error.errorType)
        ) {
          snackBar.warn(`Not able to submit. ${error.message}`);
        } else {
          snackBar.error("An unexpected error happened during the submission.");
        }
        return false;
      } finally {
        processing.value = false;
      }
    };

    /**
     * Show the confirmation modal to collect the mandatory note
     * before submitting the reported change.
     * @param data scholastic standing data submitted in the form.
     */
    const submit = async (data: ScholasticStandingDataAPIInDTO) => {
      await reportAChangeModal.value.showModal(undefined, (note) =>
        processReportAChange(data, note as string),
      );
    };

    return {
      initialData,
      submit,
      goBackRouteParams,
      processing,
      goBack,
      isDataReady,
      reportAChangeModal,
    };
  },
});
</script>

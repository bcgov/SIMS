<template>
  <tab-container>
    <student-applications-simplified-summary
      :student-id="studentId"
      allow-cancellation
      @go-to-application="goToApplication"
      @open-confirm-cancel="confirmCancelApplication"
    />
  </tab-container>
  <cancel-application ref="cancelApplicationModal" ministry />
</template>

<script lang="ts">
import { defineComponent, ref } from "vue";
import StudentApplicationsSimplifiedSummary from "@/components/common/students/StudentApplicationsSimplifiedSummary.vue";
import CancelApplication from "@/components/students/modals/CancelApplication.vue";
import { useRouter } from "vue-router";
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
import { ModalDialog, useSnackBar } from "@/composables";

export default defineComponent({
  components: { StudentApplicationsSimplifiedSummary, CancelApplication },
  props: {
    studentId: {
      type: Number,
      required: true,
    },
  },
  setup(props) {
    const router = useRouter();
    const cancelApplicationModal = ref({} as ModalDialog<boolean>);
    const snackBar = useSnackBar();

    const confirmCancelApplication = async (
      applicationId: number,
      reloadApplications: () => Promise<void>,
    ) => {
      if (await cancelApplicationModal.value.showModal(applicationId)) {
        try {
          await reloadApplications();
        } catch {
          snackBar.error("Unable to refresh the application list.");
        }
      }
    };

    const goToApplication = (id: number) => {
      return router.push({
        name: AESTRoutesConst.APPLICATION_DETAILS,
        params: {
          applicationId: id,
          studentId: props.studentId,
        },
      });
    };
    return {
      goToApplication,
      cancelApplicationModal,
      confirmCancelApplication,
    };
  },
});
</script>

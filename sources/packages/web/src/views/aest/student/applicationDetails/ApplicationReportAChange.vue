<template>
  <full-page-container>
    <template #header>
      <header-navigator
        title="Student application"
        :route-location="goBackRouteParams"
        sub-title="Report a change"
      />
    </template>
    <check-permission-role :role="Role.StudentReportAChange">
      <template #="{ notAllowed }">
        <scholastic-standing-form
          :initial-data="initialData"
          :show-footer="true"
          :show-complete-info="true"
          :processing="processing"
          :read-only="notAllowed"
          :is-parent-data-ready="isDataReady"
          @submit="submit"
          @cancel="goBack"
        />
      </template>
    </check-permission-role>
    <user-note-confirm-modal
      ref="reportAChangeModal"
      title="Report a change"
      text="Are you sure you want to report a change?"
      ok-label="Report change"
      cancel-label="Cancel"
    />
  </full-page-container>
</template>
<script setup lang="ts">
import { RouteLocationRaw, useRouter } from "vue-router";
import { ref, computed, watchEffect } from "vue";
import { ApiProcessError, Role } from "@/types";
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
import { ScholasticStandingDataAPIInDTO } from "@/services/http/dto/ScholasticStanding.dto";
import { ModalDialog, useSnackBar } from "@/composables";
import { ScholasticStandingService } from "@/services/ScholasticStandingService";
import { ActiveApplicationDataAPIOutDTO } from "@/services/http/dto";
import ScholasticStandingForm from "@/components/common/ScholasticStandingForm.vue";
import UserNoteConfirmModal, {
  UserNoteModal,
} from "@/components/common/modals/UserNoteConfirmModal.vue";
import CheckPermissionRole from "@/components/generic/CheckPermissionRole.vue";

interface Props {
  studentId: number;
  applicationId: number;
}
const props = defineProps<Props>();

const router = useRouter();
const snackBar = useSnackBar();
const initialData = ref({} as ActiveApplicationDataAPIOutDTO);
const processing = ref(false);
const isDataReady = ref(false);
const reportAChangeModal = ref({} as ModalDialog<UserNoteModal<undefined>>);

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

// Reload the application data when the application changes.
watchEffect(async () => {
  if (!props.applicationId) {
    return;
  }
  isDataReady.value = false;
  try {
    initialData.value =
      await ScholasticStandingService.shared.getActiveApplication(
        props.applicationId,
      );
    isDataReady.value = true;
  } catch {
    snackBar.error(
      "Unexpected error while loading the application to report a change.",
    );
    goBack();
  }
});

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
    await ScholasticStandingService.shared.saveScholasticStanding(
      props.applicationId,
      { data, note },
    );
    snackBar.success("Report a change submitted.");
    goBack();
    return true;
  } catch (error: unknown) {
    if (error instanceof ApiProcessError) {
      snackBar.warn(`Not able to submit. ${error.message}`);
      return false;
    }
    snackBar.error("An unexpected error happened during the submission.");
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
  await reportAChangeModal.value.showModal(
    undefined,
    (modalResult: UserNoteModal<undefined>) =>
      processReportAChange(data, modalResult.note),
  );
};
</script>

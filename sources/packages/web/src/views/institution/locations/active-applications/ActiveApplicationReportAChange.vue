<template>
  <full-page-container>
    <template #header>
      <header-navigator
        title="Report a change"
        :route-location="goBackRouteParams"
        sub-title="View Application"
      />
    </template>
    <scholastic-standing-form
      :initial-data="initialData"
      :show-footer="true"
      :show-complete-info="true"
      :processing="processing"
      :read-only="isReadOnlyUser(locationId)"
      :is-parent-data-ready="isDataReady"
      @submit="submit"
      @cancel="goBack"
    />
  </full-page-container>
</template>
<script lang="ts">
import { RouteLocationRaw, useRouter } from "vue-router";
import { ref, onMounted, computed, defineComponent } from "vue";
import { ApiProcessError } from "@/types";
import { InstitutionRoutesConst } from "@/constants/routes/RouteConstants";
import { ScholasticStandingDataAPIInDTO } from "@/services/http/dto/ScholasticStanding.dto";
import { useInstitutionAuth, useSnackBar } from "@/composables";
import { ScholasticStandingService } from "@/services/ScholasticStandingService";
import { ActiveApplicationDataAPIOutDTO } from "@/services/http/dto";
import ScholasticStandingForm from "@/components/common/ScholasticStandingForm.vue";

export default defineComponent({
  components: {
    ScholasticStandingForm,
  },
  props: {
    applicationId: {
      type: Number,
      required: true,
    },
    locationId: {
      type: Number,
      required: true,
    },
  },
  setup(props) {
    const router = useRouter();
    const { isReadOnlyUser } = useInstitutionAuth();
    const initialData = ref({} as ActiveApplicationDataAPIOutDTO);
    const snackBar = useSnackBar();
    const processing = ref(false);
    const isDataReady = ref(false);
    const loadInitialData = async () => {
      isDataReady.value = false;
      initialData.value =
        await ScholasticStandingService.shared.getActiveApplication(
          props.applicationId,
          { locationId: props.locationId },
        );
      isDataReady.value = true;
    };

    onMounted(async () => {
      await loadInitialData();
    });

    const goBackRouteParams = computed(
      () =>
        ({
          name: InstitutionRoutesConst.ACTIVE_APPLICATIONS_SUMMARY,
          params: {
            locationId: props.locationId,
          },
        }) as RouteLocationRaw,
    );

    const goBack = () => {
      router.push(goBackRouteParams.value);
    };

    const submit = async (data: ScholasticStandingDataAPIInDTO) => {
      try {
        processing.value = true;
        await ScholasticStandingService.shared.saveScholasticStanding(
          props.applicationId,
          { data },
          { locationId: props.locationId },
        );
        snackBar.success("Report a change submitted");
        router.push(goBackRouteParams.value);
      } catch (error: unknown) {
        if (error instanceof ApiProcessError) {
          snackBar.warn(`Not able to submit. ${error.message}`);
          return;
        }
        snackBar.error("An unexpected error happened during the submission.");
      } finally {
        processing.value = false;
      }
    };

    return {
      initialData,
      submit,
      goBackRouteParams,
      processing,
      goBack,
      isReadOnlyUser,
      isDataReady,
    };
  },
});
</script>

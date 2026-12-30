<template>
  <full-page-container
    :full-width="true"
    :layout-template="LayoutTemplates.Centered"
  >
    <template #header>
      <header-navigator
        ref="pageHeader"
        :title="backTarget.name"
        sub-title="Returned loan event history"
        :back-target="backTarget"
      >
        <template #buttons v-if="canEditReturnedLoan">
          <check-permission-role :role="Role.AESTFinanceEditReturnedLoan">
            <template #="{ notAllowed }">
              <v-btn
                color="primary"
                :disabled="notAllowed"
                :to="{
                  name: AESTRoutesConst.EDIT_RETURNED_LOAN_EVENT,
                  params: { returnedLoanEventId },
                }"
                >Edit event</v-btn
              >
            </template>
          </check-permission-role>
        </template>
      </header-navigator>
    </template>
    <body-header-container :enable-card-view="true"
      ><returned-loan-event-form
        :returned-loan-event-id="returnedLoanEventId"
        sub-title="Current version of the returned loan event."
        :read-only="true"
        @on-event-load="onEventLoad"
    /></body-header-container>

    <body-header-container
      v-if="returnedLoadEvent.previousVersions?.length"
      :enable-card-view="true"
      title="History"
      sub-title="Previous versions of the returned loan event."
    >
      <content-group>
        <v-data-table
          :headers="ReturnedLoanEventVersionsHeaders"
          :items="returnedLoadEvent.previousVersions"
          :hide-default-footer="returnedLoadEvent.previousVersions.length <= 10"
        >
          <template #[`item.statusUpdatedDate`]="{ item }">
            <span class="text-nowrap">{{
              getISODateHourMinuteString(item.statusUpdatedDate)
            }}</span>
          </template>
          <template #[`item.statusUpdatedBy`]="{ item }">
            {{ item.statusUpdatedBy }}
          </template>
          <template #[`item.returnReason`]="{ item }">
            {{ item.returnReason }}
          </template>
          <template #[`item.actions`]="{ item }">
            <v-btn
              color="primary"
              :to="{
                name: AESTRoutesConst.VIEW_RETURNED_LOAN_EVENT_VERSION,
                params: {
                  returnedLoanEventId: item.id,
                  currentVersionId: returnedLoanEventId,
                },
              }"
              >View</v-btn
            >
          </template>
        </v-data-table>
      </content-group>
    </body-header-container>
  </full-page-container>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import ReturnedLoanEventForm from "@/components/aest/finance/ReturnedLoanEventForm.vue";
import HeaderNavigator from "@/components/generic/HeaderNavigator.vue";
import CheckPermissionRole from "@/components/generic/CheckPermissionRole.vue";
import {
  BackTarget,
  LayoutTemplates,
  ReturnedLoanEventModel,
  ReturnedLoanEventStatus,
  ReturnedLoanEventVersionsHeaders,
  Role,
} from "@/types";
import { useFormatters } from "@/composables";
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
interface Props {
  returnedLoanEventId: number;
  backTarget: BackTarget;
}
defineProps<Props>();
const { getISODateHourMinuteString } = useFormatters();
const returnedLoadEvent = ref({} as ReturnedLoanEventModel);
const canEditReturnedLoan = computed(
  () =>
    returnedLoadEvent.value.eventStatus === ReturnedLoanEventStatus.Completed,
);
const onEventLoad = (returnedLoanEvent: ReturnedLoanEventModel) => {
  returnedLoadEvent.value = returnedLoanEvent;
};
</script>

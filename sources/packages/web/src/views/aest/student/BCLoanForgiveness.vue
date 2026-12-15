<template>
  <tab-container :enable-card-view="false">
    <body-header-container :enable-card-view="true">
      <template #header>
        <body-header title="BC Loan Forgiveness Profile">
          <template #actions>
            <!-- Profile creation will be implemented in a future ticket. -->
            <v-btn
              class="float-right"
              color="primary"
              prepend-icon="fa:fa fa-edit"
              >Create profile</v-btn
            >
          </template>
        </body-header>
      </template>
      <content-group>
        <toggle-content
          :toggled="true"
          message="No BC Loan Forgiveness profile set."
        />
      </content-group>
    </body-header-container>
    <form-submission-item-history-table
      :student-id="studentId"
      :form-type="DynamicFormType.BCLoanForgivenessApplication"
      @go-to-submission="goToSubmission"
    />
    <BCLoanForgivenessNotes :student-id="studentId" />
  </tab-container>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
import { DynamicFormType } from "@/types";
import FormSubmissionItemHistoryTable from "@/components/form-submissions/FormSubmissionItemHistoryTable.vue";
import BCLoanForgivenessNotes from "@/components/aest/students/BCLoanForgivenessNotes.vue";

interface Props {
  studentId: number;
}

const props = defineProps<Props>();

const router = useRouter();

/**
 * Opens the form submission, keeping the student as the return target.
 * @param formSubmissionId form submission to be opened.
 */
const goToSubmission = async (formSubmissionId: number): Promise<void> => {
  await router.push({
    name: AESTRoutesConst.FORM_SUBMISSION_APPROVAL_FROM_BC_LOAN_FORGIVENESS,
    params: { formSubmissionId },
    query: { studentId: props.studentId },
  });
};
</script>

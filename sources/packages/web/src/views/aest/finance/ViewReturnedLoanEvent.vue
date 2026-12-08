<template>
  <full-page-container :full-width="true">
    <template #header>
      <header-navigator
        title="Return to government"
        sub-title="View returned loan event"
        :route-location="{ name: AESTRoutesConst.PENDING_RETURNED_LOAN_EVENTS }"
      />
    </template>
    <v-form ref="returnedLoanEventForm" :readonly="props.readOnly">
      <body-header-container
        header-size="medium"
        header-color="primary"
        title="Event information"
        ><content-group
          ><v-row density="compact"
            ><v-col cols="12" md="4">
              <v-select
                :readonly="readOnly"
                v-model="formModel.returnReason"
                :items="returnReasonLookup"
                label="Return reason"
                item-title="lookupValue"
                item-value="lookupKey"
                density="compact"
                variant="outlined"
                hide-details="auto"
                :rules="[
                  (v: string) => checkNullOrEmptyRule(v, 'Return reason'),
                ]"
              />
            </v-col>
            <v-col cols="12" md="4"
              ><v-text-field
                :readonly="true"
                density="compact"
                label="File name"
                variant="outlined"
                v-model="formModel.fileName"
                hide-details
              >
              </v-text-field
            ></v-col>
            <v-col cols="12" md="4"
              ><v-date-input
                :readonly="true"
                density="compact"
                variant="outlined"
                label="File creation date"
                :input-format="DATE_ONLY_ISO_FORMAT"
                hide-details="auto"
                prepend-icon=""
                append-inner-icon="mdi-calendar"
                v-model="formModel.fileCreationDate"
            /></v-col> </v-row></content-group
      ></body-header-container>
      <!-- Student information -->
      <body-header-container
        header-size="medium"
        header-color="primary"
        title="Student information"
        ><content-group
          ><v-row density="compact"
            ><v-col cols="12" md="3">
              <v-text-field
                density="compact"
                label="Social insurance number(SIN)"
                variant="outlined"
                v-model="formModel.sin"
                :rules="[
                  (v: string) =>
                    checkNullOrEmptyRule(v, 'Social insurance number(SIN)'),
                ]"
                hide-details="auto"
              />
            </v-col>
            <v-col cols="12" md="3"
              ><v-text-field
                density="compact"
                label="Last name"
                variant="outlined"
                v-model="formModel.lastName"
                :rules="[(v: string) => checkNullOrEmptyRule(v, 'Last name')]"
                hide-details="auto"
              />
            </v-col>
            <v-col cols="12" md="3"
              ><v-text-field
                density="compact"
                label="Given names"
                variant="outlined"
                v-model="formModel.firstName"
                hide-details="auto"
            /></v-col>
            <v-col cols="12" md="3"
              ><v-text-field
                density="compact"
                label="Middle name(s)"
                variant="outlined"
                v-model="formModel.middleNames"
                hide-details="auto"
            /></v-col>
          </v-row>
          <v-row density="compact"
            ><v-col cols="12" md="3">
              <v-date-input
                density="compact"
                variant="outlined"
                label="Date of birth"
                :input-format="DATE_ONLY_ISO_FORMAT"
                hide-details="auto"
                prepend-icon=""
                append-inner-icon="mdi-calendar"
                v-model="formModel.dateOfBirth"
                :rules="[
                  (v: string) => checkNullOrEmptyRule(v, 'Date of birth'),
                ]"
              />
            </v-col>
            <v-col cols="12" md="3"
              ><v-select
                :readonly="readOnly"
                v-model="formModel.gender"
                :items="genderLookup"
                label="Gender"
                item-title="lookupValue"
                item-value="lookupKey"
                density="compact"
                variant="outlined"
                hide-details="auto"
                :rules="[(v: string) => checkNullOrEmptyRule(v, 'Gender')]"
              />
            </v-col>
            <v-col cols="12" md="3"
              ><v-text-field
                density="compact"
                label="Email address"
                variant="outlined"
                v-model="formModel.email"
                hide-details="auto"
                :rules="[
                  (v: string) =>
                    checkEmailValidationRule(v, 'Email address', false),
                ]"
            /></v-col>
          </v-row> </content-group
      ></body-header-container>
      <!-- Contact information -->
      <body-header-container
        header-size="medium"
        header-color="primary"
        title="Contact information"
        ><content-group>
          <v-row density="compact"
            ><v-col>
              <v-text-field
                density="compact"
                label="Address name"
                variant="outlined"
                v-model="formModel.addressName"
                hide-details
              />
            </v-col>
            <v-col
              ><v-text-field
                density="compact"
                label="Address line 1"
                variant="outlined"
                v-model="formModel.addressLine1"
                :rules="[
                  (v: string) => checkLengthRule(v, 50, 'Address line 1'),
                ]"
                hide-details="auto"
              />
            </v-col>
            <v-col
              ><v-text-field
                density="compact"
                label="Address line 2"
                variant="outlined"
                v-model="formModel.addressLine2"
                :rules="[
                  (v: string) =>
                    checkLengthRule(v, 50, 'Address line 2', false),
                ]"
                hide-details="auto"
            /></v-col>
          </v-row>
          <v-row density="compact"
            ><v-col>
              <v-select
                density="compact"
                label="Country"
                variant="outlined"
                :items="SELECTED_COUNTRY_OPTIONS"
                v-model="formModel.selectedCountry"
                hide-details
              />
            </v-col>
            <v-col
              ><v-select
                v-if="isCountryCanada"
                :readonly="readOnly"
                v-model="formModel.provinceCode"
                :items="provinceLookup"
                label="Province"
                item-title="lookupValue"
                item-value="lookupKey"
                density="compact"
                variant="outlined"
                hide-details="auto"
                :rules="[(v: string) => checkNullOrEmptyRule(v, 'Province')]"
              />
              <v-text-field
                v-else
                density="compact"
                label="Other country"
                variant="outlined"
                v-model="formModel.otherSelectedCountry"
                :rules="[
                  (v: string) => checkNullOrEmptyRule(v, 'Other country'),
                ]"
                hide-details="auto"
              />
            </v-col>
            <v-col
              ><v-text-field
                density="compact"
                label="City"
                variant="outlined"
                v-model="formModel.city"
                hide-details="auto"
            /></v-col>
            <v-col
              ><v-text-field
                density="compact"
                label="Postal code"
                variant="outlined"
                v-model="formModel.postalZipCode"
                hide-details="auto"
            /></v-col>
          </v-row>
          <v-row density="compact"
            ><v-col>
              <v-text-field
                density="compact"
                label="Phone number(home)"
                variant="outlined"
                v-model="formModel.homePhone"
                hide-details="auto"
              />
            </v-col>
            <v-col
              ><v-text-field
                density="compact"
                label="Phone number(business/other)"
                variant="outlined"
                v-model="formModel.otherPhone"
                hide-details="auto"
              />
            </v-col>
            <v-col
              ><v-date-input
                density="compact"
                variant="outlined"
                label="Address effective date"
                :input-format="DATE_ONLY_ISO_FORMAT"
                hide-details="auto"
                prepend-icon=""
                append-inner-icon="mdi-calendar"
                v-model="formModel.addressEffectiveDate"
                :rules="[
                  (v: string) =>
                    checkNullOrEmptyRule(v, 'Address effective date'),
                ]"
            /></v-col>
            <v-col
              ><v-date-input
                density="compact"
                variant="outlined"
                label="Address end date"
                :input-format="DATE_ONLY_ISO_FORMAT"
                hide-details="auto"
                prepend-icon=""
                append-inner-icon="mdi-calendar"
                v-model="formModel.addressEndDate"
            /></v-col>
          </v-row> </content-group
      ></body-header-container>
      <!-- Loan information -->
      <body-header-container
        header-size="medium"
        header-color="primary"
        title="Loan information"
        ><content-group
          ><v-row density="compact"
            ><v-col cols="12" md="3">
              <v-text-field
                :readonly="true"
                density="compact"
                label="Loan type"
                variant="outlined"
                v-model="formModel.loanType"
                hide-details
              />
            </v-col>
            <v-col cols="12" md="3"
              ><v-text-field
                :readonly="true"
                density="compact"
                label="Loan agreement"
                variant="outlined"
                v-model="formModel.loanAgreementType"
                hide-details
              />
            </v-col>
            <v-col cols="12" md="3"
              ><v-text-field
                :readonly="true"
                density="compact"
                label="Issuing province"
                variant="outlined"
                v-model="formModel.issuingProvince"
                hide-details="auto"
            /></v-col>
            <v-col cols="12" md="3"
              ><v-text-field
                :readonly="true"
                density="compact"
                label="Educational institution"
                variant="outlined"
                v-model="formModel.educationInstitutionCode"
                hide-details="auto"
            /></v-col>
          </v-row>
          <v-row density="compact"
            ><v-col cols="12" md="3">
              <v-text-field
                :readonly="true"
                density="compact"
                label="Loan class"
                variant="outlined"
                :model-value="formModel.loanClass"
                hide-details="auto"
              />
            </v-col>
            <v-col cols="12" md="3"
              ><v-text-field
                :readonly="true"
                density="compact"
                label="Service provider loan number"
                variant="outlined"
                :model-value="`${formModel.loanIdentificationDivisionCode}-${formModel.loanIdentificationLoanNumber}`"
                hide-details="auto"
              />
            </v-col>
            <v-col cols="12" md="3"
              ><v-text-field
                :readonly="true"
                density="compact"
                label="Contract number"
                variant="outlined"
                v-model="formModel.contractNumber"
                hide-details="auto"
            /></v-col>
          </v-row> </content-group
      ></body-header-container>
      <!-- Key dates -->
      <body-header-container
        header-size="medium"
        header-color="primary"
        title="Key dates"
        ><content-group
          ><v-row density="compact"
            ><v-col cols="12" md="3">
              <v-date-input
                density="compact"
                variant="outlined"
                label="Consolidation date"
                :input-format="DATE_ONLY_ISO_FORMAT"
                hide-details="auto"
                prepend-icon=""
                append-inner-icon="mdi-calendar"
                v-model="formModel.consolidationDate"
              />
            </v-col>
            <v-col cols="12" md="3"
              ><v-date-input
                density="compact"
                variant="outlined"
                label="Event date"
                :input-format="DATE_ONLY_ISO_FORMAT"
                hide-details="auto"
                prepend-icon=""
                append-inner-icon="mdi-calendar"
                v-model="formModel.eventDate"
            /></v-col>
            <v-col cols="12" md="3"
              ><v-date-input
                density="compact"
                variant="outlined"
                label="Acknowledgement date"
                :input-format="DATE_ONLY_ISO_FORMAT"
                hide-details="auto"
                prepend-icon=""
                append-inner-icon="mdi-calendar"
                v-model="formModel.acknowledgmentDate"
            /></v-col>
            <v-col cols="12" md="3"
              ><month-picker v-model="formModel.studyEndMonthValue"
            /></v-col> </v-row></content-group
      ></body-header-container>
    </v-form>
  </full-page-container>
</template>

<script setup lang="ts">
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
import {
  useRules,
  useSnackBar,
  DATE_ONLY_ISO_FORMAT,
  useFormatters,
} from "@/composables";
import {
  ReturnedLoanEventAPIOutDTO,
  SystemLookupEntryAPIOutDTO,
} from "@/services/http/dto";
import { ReturnedLoanEventService } from "@/services/ReturnedLoanEventService";
import { SystemLookupConfigurationService } from "@/services/SystemLookupConfigurationService";
import { SystemLookupCategory } from "@/types";
import { computed, ref, watch } from "vue";
import { VForm } from "vuetify/components";
import MonthPicker from "@/components/generic/MonthPicker.vue";
const returnedLoanEventForm = ref({} as VForm);
enum SelectedCountry {
  CANADA = "CANADA",
  OTHER = "Other",
}
const SELECTED_COUNTRY_OPTIONS = [
  { title: "Canada", value: SelectedCountry.CANADA },
  { title: "Other", value: SelectedCountry.OTHER },
];
const formModel = ref(
  {} as ReturnedLoanEventAPIOutDTO & {
    selectedCountry?: string;
    otherSelectedCountry?: string;
    studyEndMonthValue?: string;
  },
);
const snackBar = useSnackBar();
const { checkNullOrEmptyRule, checkEmailValidationRule, checkLengthRule } =
  useRules();
const { getYearAndMonth } = useFormatters();
const loading = ref(false);
interface Props {
  returnedLoanEventId: number;
  readOnly?: boolean;
}
const props = withDefaults(defineProps<Props>(), {
  readOnly: false,
});
const returnReasonLookup = ref<SystemLookupEntryAPIOutDTO[]>([]);
const genderLookup = ref<SystemLookupEntryAPIOutDTO[]>([]);
const provinceLookup = ref<SystemLookupEntryAPIOutDTO[]>([]);
const isLookupLoaded = ref(false);
const isCountryCanada = computed(
  () => formModel.value.selectedCountry === SelectedCountry.CANADA,
);

/**
 * Load lookup values for returned loan reasons and customer gender.
 */
const loadLookup = async (): Promise<void> => {
  try {
    const [returnReasonValues, genderValues, provinceValues] =
      await Promise.all([
        SystemLookupConfigurationService.shared.getSystemLookupEntriesByCategory(
          SystemLookupCategory.ReturnedLoanReasons,
        ),
        SystemLookupConfigurationService.shared.getSystemLookupEntriesByCategory(
          SystemLookupCategory.ReturnedLoanCustomerGender,
        ),
        SystemLookupConfigurationService.shared.getSystemLookupEntriesByCategory(
          SystemLookupCategory.Province,
        ),
      ]);
    returnReasonLookup.value = returnReasonValues.items;
    genderLookup.value = genderValues.items;
    provinceLookup.value = provinceValues.items;
    isLookupLoaded.value = true;
  } catch {
    snackBar.error("Unexpected error while loading data.");
  }
};

/**
 * Load the returned loan event details.
 */
const loadReturnedLoanEvent = async (): Promise<void> => {
  try {
    const returnedLoanEvent =
      await ReturnedLoanEventService.shared.getReturnedLoanEvent(
        props.returnedLoanEventId,
      );

    formModel.value = {
      ...returnedLoanEvent,
      ...getSelectedCountryValues(returnedLoanEvent.country),
      studyEndMonthValue: returnedLoanEvent.studyEndMonth
        ? getYearAndMonth(returnedLoanEvent.studyEndMonth)
        : undefined,
    };
  } catch {
    snackBar.error("Unexpected error while loading program data.");
  } finally {
    loading.value = false;
  }
};

/**
 * Get the selected country based on the provided country string.
 * @param country The country string to determine the selected country.
 */
const getSelectedCountryValues = (
  country?: string,
): { selectedCountry?: SelectedCountry; otherSelectedCountry?: string } => {
  if (country === SelectedCountry.CANADA) {
    return { selectedCountry: SelectedCountry.CANADA };
  }
  return country
    ? { selectedCountry: SelectedCountry.OTHER, otherSelectedCountry: country }
    : {};
};

watch(
  () => props.returnedLoanEventId,
  async () => {
    if (!isLookupLoaded.value) {
      await loadLookup();
    }
    if (props.returnedLoanEventId) {
      await loadReturnedLoanEvent();
    }
  },
  { immediate: true },
);
</script>

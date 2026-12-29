<template>
  <body-header-container>
    <template #header>
      <body-header
        header-color="primary"
        title="Returned loan event"
        :sub-title="subTitle"
      >
        <template #status-chip>
          <status-chip-returned-loan-event
            v-if="formModel.eventStatus"
            :status="formModel.eventStatus"
          />
        </template>
      </body-header>
    </template>
    <v-form ref="returnedLoanEventForm" :readonly="isReadOnly">
      <v-skeleton-loader :loading="loading" type="article, text@5">
        <error-summary :form="returnedLoanEventForm" />
        <content-group>
          <body-header-container
            header-size="medium"
            header-color="primary"
            title="Event details"
            ><content-group
              ><v-row density="comfortable"
                ><v-col cols="12" md="8">
                  <v-select
                    v-model="formModel.returnReason"
                    :items="returnReasonLookup"
                    label="Category"
                    item-title="lookupValue"
                    item-value="lookupKey"
                    density="compact"
                    variant="outlined"
                    hide-details="auto"
                    :rules="[
                      (v: string) => checkNullOrEmptyRule(v, 'Category'),
                    ]"
                  /> </v-col
              ></v-row>
              <v-row density="comfortable">
                <v-col cols="12" md="4"
                  ><v-text-field
                    readonly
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
                    readonly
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
              ><v-row density="comfortable"
                ><v-col cols="12" md="4">
                  <v-text-field
                    density="compact"
                    label="Social insurance number(SIN)"
                    variant="outlined"
                    v-model="formModel.sin"
                    :rules="[
                      (v: string) =>
                        checkValidSINRule(v, 'Social insurance number'),
                    ]"
                    hide-details="auto"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-text-field
                    density="compact"
                    label="Last name"
                    variant="outlined"
                    v-model="formModel.lastName"
                    :rules="[
                      (v: string) =>
                        checkLengthRule(
                          v,
                          ReturnedLoanFormConstants.lastNameMaxLength,
                          'Last name',
                        ),
                    ]"
                    hide-details="auto"
                  />
                </v-col>
                <v-col cols="12" md="4">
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
              </v-row>
              <v-row density="comfortable">
                <v-col cols="12" md="4"
                  ><v-text-field
                    density="compact"
                    label="Given names"
                    variant="outlined"
                    v-model="formModel.firstName"
                    :rules="[
                      (v) =>
                        checkLengthRule(
                          v,
                          ReturnedLoanFormConstants.firstNameMaxLength,
                          'Given names',
                          false,
                        ),
                    ]"
                    hide-details="auto"
                /></v-col>
                <v-col cols="12" md="4"
                  ><v-text-field
                    density="compact"
                    label="Middle name(s)"
                    variant="outlined"
                    v-model="formModel.middleNames"
                    :rules="[
                      (v) =>
                        checkLengthRule(
                          v,
                          ReturnedLoanFormConstants.middleNamesMaxLength,
                          'Middle name(s)',
                          false,
                        ),
                    ]"
                    hide-details="auto"
                /></v-col>
                <v-col cols="12" md="4"
                  ><v-select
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
              </v-row>
              <v-row density="comfortable"
                ><v-col cols="12" md="4"
                  ><v-text-field
                    density="compact"
                    label="Email address"
                    variant="outlined"
                    v-model="formModel.email"
                    hide-details="auto"
                    :rules="[
                      (v: string) =>
                        checkEmailValidationRule(v, 'Email address', false),
                      (v: string) =>
                        checkLengthRule(
                          v,
                          ReturnedLoanFormConstants.emailMaxLength,
                          'Email address',
                          false,
                        ),
                    ]" /></v-col
              ></v-row> </content-group
          ></body-header-container>
          <!-- Contact information -->
          <body-header-container
            header-size="medium"
            header-color="primary"
            title="Contact information"
            ><content-group>
              <v-row density="comfortable"
                ><v-col cols="12" md="4">
                  <v-text-field
                    density="compact"
                    label="Address name"
                    variant="outlined"
                    v-model="formModel.addressName"
                    :rules="[
                      (v) =>
                        checkLengthRule(
                          v,
                          ReturnedLoanFormConstants.addressNameMaxLength,
                          'Address name',
                          false,
                        ),
                    ]"
                    hide-details
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-text-field
                    density="compact"
                    label="Address line 1"
                    variant="outlined"
                    v-model="formModel.addressLine1"
                    :rules="[
                      (v: string) =>
                        checkLengthRule(
                          v,
                          ReturnedLoanFormConstants.addressLine1MaxLength,
                          'Address line 1',
                        ),
                    ]"
                    hide-details="auto"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-text-field
                    density="compact"
                    label="Address line 2"
                    variant="outlined"
                    v-model="formModel.addressLine2"
                    :rules="[
                      (v: string) =>
                        checkLengthRule(
                          v,
                          ReturnedLoanFormConstants.addressLine2MaxLength,
                          'Address line 2',
                          false,
                        ),
                    ]"
                    hide-details="auto"
                /></v-col>
              </v-row>
              <v-row density="comfortable"
                ><v-col cols="12" md="4">
                  <v-select
                    density="compact"
                    label="Country"
                    variant="outlined"
                    :items="SELECTED_COUNTRY_OPTIONS"
                    v-model="formModel.country"
                    :rules="[(v: string) => checkNullOrEmptyRule(v, 'Country')]"
                    hide-details
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-select
                    v-if="componentConditionalProperties.provinceCode.show"
                    v-model="formModel.provinceCode"
                    :items="provinceLookup"
                    label="Province"
                    item-title="lookupValue"
                    item-value="lookupKey"
                    density="compact"
                    variant="outlined"
                    hide-details="auto"
                    :rules="[
                      (v: string) => checkNullOrEmptyRule(v, 'Province'),
                    ]"
                  />
                  <v-text-field
                    v-else
                    density="compact"
                    label="Other country"
                    variant="outlined"
                    v-model="formModel.otherCountry"
                    :rules="[validateOtherCountry]"
                    hide-details="auto"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-text-field
                    density="compact"
                    label="City"
                    variant="outlined"
                    v-model="formModel.city"
                    :rules="[
                      (v: string) =>
                        checkLengthRule(
                          v,
                          ReturnedLoanFormConstants.cityMaxLength,
                          'City',
                        ),
                    ]"
                    hide-details="auto"
                /></v-col>
              </v-row>
              <v-row density="comfortable"
                ><v-col cols="12" md="4"
                  ><v-text-field
                    density="compact"
                    label="Postal code"
                    variant="outlined"
                    v-model="formModel.postalZipCode"
                    hide-details="auto"
                    :rules="[
                      (v: string) =>
                        checkLengthRule(
                          v,
                          ReturnedLoanFormConstants.postalCodeMaxLength,
                          'Postal code',
                        ),
                    ]" /></v-col
                ><v-col cols="12" md="4">
                  <v-text-field
                    density="compact"
                    label="Phone number(home)"
                    variant="outlined"
                    v-model="formModel.homePhone"
                    hint="Enter a 10-digit phone number."
                    persistent-hint
                    :rules="[
                      (v: string) =>
                        checkRegexPattern(
                          v,
                          ReturnedLoanFormConstants.phoneNumberRegex,
                          'Phone number(home)',
                        ),
                    ]"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-text-field
                    density="compact"
                    label="Phone number(business/other)"
                    variant="outlined"
                    v-model="formModel.otherPhone"
                    :rules="[
                      (v: string) =>
                        checkRegexPattern(
                          v,
                          ReturnedLoanFormConstants.phoneNumberRegex,
                          'Phone number(business/other)',
                          false,
                        ),
                    ]"
                    hint="Enter a 10-digit phone number."
                    persistent-hint
                  />
                </v-col>
              </v-row>
              <v-row density="comfortable"
                ><v-col cols="12" md="4"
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
                <v-col cols="12" md="4"
                  ><v-date-input
                    density="compact"
                    variant="outlined"
                    label="Address end date"
                    :input-format="DATE_ONLY_ISO_FORMAT"
                    hide-details="auto"
                    prepend-icon=""
                    append-inner-icon="mdi-calendar"
                    v-model="formModel.addressEndDate" /></v-col
              ></v-row> </content-group
          ></body-header-container>
          <!-- Loan information -->
          <body-header-container
            header-size="medium"
            header-color="primary"
            title="Loan information"
            ><content-group
              ><v-row density="comfortable"
                ><v-col cols="12" md="4">
                  <v-text-field
                    readonly
                    density="compact"
                    label="Loan type"
                    variant="outlined"
                    v-model="formModel.loanType"
                    hide-details
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-text-field
                    readonly
                    density="compact"
                    label="Loan agreement"
                    variant="outlined"
                    v-model="formModel.loanAgreementType"
                    hide-details
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-text-field
                    readonly
                    density="compact"
                    label="Issuing province"
                    variant="outlined"
                    v-model="formModel.issuingProvince"
                    hide-details="auto"
                /></v-col>
              </v-row>
              <v-row density="comfortable"
                ><v-col cols="12" md="4"
                  ><v-text-field
                    readonly
                    density="compact"
                    label="Educational institution"
                    variant="outlined"
                    v-model="formModel.educationInstitutionCode"
                    hide-details="auto" /></v-col
                ><v-col cols="12" md="4">
                  <v-text-field
                    readonly
                    density="compact"
                    label="Loan class"
                    variant="outlined"
                    :model-value="formModel.loanClass"
                    hide-details="auto"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-text-field
                    readonly
                    density="compact"
                    label="Service provider loan number"
                    variant="outlined"
                    :model-value="serviceProviderLoanNumber"
                    hide-details="auto"
                  />
                </v-col>
                <v-row density="comfortable">
                  <v-col cols="12" md="4"
                    ><v-text-field
                      readonly
                      density="compact"
                      label="Contract number"
                      variant="outlined"
                      v-model="formModel.contractNumber"
                      hide-details="auto"
                  /></v-col>
                </v-row>
              </v-row> </content-group
          ></body-header-container>
          <!-- Key dates -->
          <body-header-container
            header-size="medium"
            header-color="primary"
            title="Key dates"
            ><content-group
              ><v-row density="comfortable"
                ><v-col cols="12" md="4">
                  <v-date-input
                    density="compact"
                    variant="outlined"
                    label="Consolidation date"
                    :input-format="DATE_ONLY_ISO_FORMAT"
                    hide-details="auto"
                    prepend-icon=""
                    append-inner-icon="mdi-calendar"
                    v-model="formModel.consolidationDate"
                    :rules="[
                      (v: string) =>
                        checkNullOrEmptyRule(v, 'Consolidation date'),
                    ]"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-date-input
                    density="compact"
                    variant="outlined"
                    label="Event date"
                    :input-format="DATE_ONLY_ISO_FORMAT"
                    hide-details="auto"
                    prepend-icon=""
                    append-inner-icon="mdi-calendar"
                    v-model="formModel.eventDate"
                    :rules="[
                      (v: string) => checkNullOrEmptyRule(v, 'Event date(RTG)'),
                    ]"
                    @update:model-value="refreshCalculatedLimitationStartDate"
                /></v-col>
                <v-col cols="12" md="4"
                  ><v-date-input
                    density="compact"
                    variant="outlined"
                    label="Acknowledgement date"
                    :input-format="DATE_ONLY_ISO_FORMAT"
                    hide-details="auto"
                    prepend-icon=""
                    append-inner-icon="mdi-calendar"
                    v-model="formModel.acknowledgmentDate"
                    :rules="[
                      (v: string) =>
                        checkNullOrEmptyRule(v, 'Acknowledgement date'),
                    ]"
                /></v-col>
              </v-row>
              <v-row density="comfortable"
                ><v-col cols="12" md="4">
                  <v-date-input
                    readonly
                    density="compact"
                    variant="outlined"
                    :label="`Calculated limitation start date(Event date + ${delinquentDaysPlusOne} days)`"
                    :input-format="DATE_ONLY_ISO_FORMAT"
                    hide-details="auto"
                    prepend-icon=""
                    append-inner-icon="mdi-calendar"
                    v-model="formModel.calculatedLimitationStartDate"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-date-input
                    readonly
                    density="compact"
                    variant="outlined"
                    :label="`Review threshold date(File date - ${RETURNED_LOANS_DELINQUENT_DAYS} days)`"
                    :input-format="DATE_ONLY_ISO_FORMAT"
                    hide-details="auto"
                    prepend-icon=""
                    append-inner-icon="mdi-calendar"
                    v-model="formModel.reviewThresholdDate"
                /></v-col>
                <v-col cols="12" md="4"
                  ><v-date-input
                    density="compact"
                    variant="outlined"
                    label="Limitation start date(Original due date)"
                    :input-format="DATE_ONLY_ISO_FORMAT"
                    hide-details="auto"
                    prepend-icon=""
                    append-inner-icon="mdi-calendar"
                    v-model="formModel.originalDueDate"
                    :rules="[
                      (v: string) =>
                        checkNullOrEmptyRule(
                          v,
                          'Limitation start date(Original due date)',
                        ),
                    ]"
                /></v-col> </v-row
              ><v-row density="comfortable"
                ><v-col cols="12" md="4"
                  ><month-picker
                    label="End of study(PSED)"
                    v-model="formModel.studyEndMonthValue"
                    :readonly="isReadOnly"
                    :rules="[
                      (v: string) =>
                        checkRegexPattern(
                          v,
                          ReturnedLoanFormConstants.yearMonthFormatRegex,
                          'End of study(PSED)',
                        ),
                    ]"
                /></v-col>
                <v-col cols="12" md="4"
                  ><v-date-input
                    readonly
                    density="compact"
                    variant="outlined"
                    label="Academic year end(Last day of PSED month)"
                    :input-format="DATE_ONLY_ISO_FORMAT"
                    hide-details="auto"
                    prepend-icon=""
                    append-inner-icon="mdi-calendar"
                    :model-value="
                      lastDayOfStudyEndMonth
                    " /></v-col></v-row></content-group
            ><banner
              v-if="isLimitationStartDateReviewRequired"
              class="mb-4"
              :type="BannerTypes.Warning"
              density="compact"
              header="Limitation start date requires review"
              :summary="`The calculated limitation start date is more than ${RETURNED_LOANS_DELINQUENT_DAYS} days before the file creation date. Review the account information and update the Limitation start date (Original due date) if required.`"
          /></body-header-container>
          <!-- Financial information -->
          <body-header-container
            header-size="medium"
            header-color="primary"
            title="Financial information"
            ><content-group
              ><v-row density="comfortable"
                ><v-col cols="12" md="4">
                  <v-number-input
                    control-variant="hidden"
                    type="number"
                    density="compact"
                    label="Original balance"
                    variant="outlined"
                    v-model="formModel.originalBalance"
                    :precision="2"
                    hide-details="auto"
                    :rules="[
                      (v) =>
                        numberRangeRule(
                          v,
                          0,
                          MAX_NUMERIC_MONEY_VALUE,
                          'Original balance',
                        ),
                    ]"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-number-input
                    control-variant="hidden"
                    type="number"
                    density="compact"
                    label="Principal outstanding"
                    variant="outlined"
                    v-model="formModel.totalPrincipalOutstanding"
                    @update:model-value="refreshTotalReturnedAmount"
                    :precision="2"
                    hide-details="auto"
                    :rules="[
                      (v) =>
                        numberRangeRule(
                          v,
                          0,
                          MAX_NUMERIC_MONEY_VALUE,
                          'Principal outstanding',
                        ),
                    ]"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-number-input
                    control-variant="hidden"
                    type="number"
                    density="compact"
                    label="Accrued interest"
                    variant="outlined"
                    v-model="formModel.accruedInterest"
                    @update:model-value="refreshTotalReturnedAmount"
                    :precision="2"
                    hide-details="auto"
                    :rules="[
                      (v) =>
                        numberRangeRule(
                          v,
                          0,
                          MAX_NUMERIC_MONEY_VALUE,
                          'Accrued interest',
                        ),
                    ]"
                /></v-col>
              </v-row>
              <v-row density="comfortable"
                ><v-col cols="12" md="4"
                  ><v-number-input
                    readonly
                    control-variant="hidden"
                    type="number"
                    density="compact"
                    label="Total returned amount"
                    variant="outlined"
                    v-model="formModel.totalReturnedAmount"
                    :precision="2"
                    hide-details /></v-col
                ><v-col cols="12" md="4">
                  <v-date-input
                    density="compact"
                    variant="outlined"
                    label="Interest owing from date"
                    :input-format="DATE_ONLY_ISO_FORMAT"
                    hide-details="auto"
                    prepend-icon=""
                    append-inner-icon="mdi-calendar"
                    v-model="formModel.interestOwingFromDate"
                    :rules="[
                      (v: string) =>
                        checkNullOrEmptyRule(v, 'Interest owing from date'),
                    ]"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-date-input
                    density="compact"
                    variant="outlined"
                    label="Interest calculated to date"
                    :input-format="DATE_ONLY_ISO_FORMAT"
                    hide-details="auto"
                    prepend-icon=""
                    append-inner-icon="mdi-calendar"
                    v-model="formModel.interestOwingToDate"
                    :rules="[
                      (v: string) =>
                        checkNullOrEmptyRule(v, 'Interest calculated to date'),
                    ]"
                  />
                </v-col>
              </v-row>
              <v-row density="comfortable"
                ><v-col cols="12" md="4"
                  ><v-select
                    v-model="formModel.interestRateType"
                    :items="INTEREST_RATE_TYPE_OPTIONS"
                    label="Interest rate type"
                    density="compact"
                    variant="outlined"
                    hide-details="auto"
                    :rules="[
                      (v: string) =>
                        checkNullOrEmptyRule(v, 'Interest rate type'),
                    ]"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-number-input
                    :readonly="
                      componentConditionalProperties.fixedInterestRate
                        .isReadOnly
                    "
                    control-variant="hidden"
                    :precision="INTEREST_RATE_DECIMAL_PRECISION"
                    density="compact"
                    label="Interest rate"
                    variant="outlined"
                    v-model="formModel.fixedInterestRate"
                    hide-details="auto"
                    :rules="[
                      (v) =>
                        numberRangeRule(
                          v,
                          0,
                          MAX_LOAN_INTEREST_RATE,
                          'Interest rate',
                        ),
                    ]"
                  />
                </v-col>
                <v-col cols="12" md="4"
                  ><v-number-input
                    :readonly="
                      componentConditionalProperties.variableInterestSpread
                        .isReadOnly
                    "
                    control-variant="hidden"
                    :precision="INTEREST_RATE_DECIMAL_PRECISION"
                    density="compact"
                    label="Interest spread (If interest rate is variable)"
                    variant="outlined"
                    v-model="formModel.variableInterestSpread"
                    hide-details="auto"
                    :rules="[
                      (v) =>
                        numberRangeRule(
                          v,
                          0,
                          MAX_LOAN_INTEREST_RATE,
                          'Interest spread',
                        ),
                    ]"
                  /> </v-col
              ></v-row> </content-group
          ></body-header-container>
          <body-header-container
            header-size="medium"
            header-color="primary"
            title="Notes"
          >
            <v-textarea
              label="Review notes"
              v-model="formModel.reviewNoteDescription"
              variant="outlined"
              :rows="isReadOnly ? 1 : undefined"
              auto-grow
              hide-details="auto"
              :rules="[
                (v) => isReadOnly || checkNotesLengthRule(v, 'Review notes'),
              ]"
            />
          </body-header-container>
          <p
            class="mt-4 mb-0 secondary-color-light"
            v-if="formModel.statusUpdatedDate && formModel.statusUpdatedBy"
          >
            Completed on
            <b>{{ getISODateHourMinuteString(formModel.statusUpdatedDate) }}</b>
            by
            <b>{{ formModel.statusUpdatedBy }}</b>
          </p>
        </content-group>
      </v-skeleton-loader></v-form
    >
    <footer-buttons
      primary-label="Submit"
      @primary-click="submit"
      @secondary-click="emit('cancel')"
      :processing="processing"
      :disable-primary-button="!isUserAuthorized"
      v-if="!isFormReadOnly && !loading"
  /></body-header-container>
</template>

<script setup lang="ts">
import {
  useRules,
  useSnackBar,
  DATE_ONLY_ISO_FORMAT,
  useFormatters,
  useAuth,
} from "@/composables";
import {
  ReturnedLoanEventAPIOutDTO,
  SaveReturnedLoanVersionAPIInDTO,
  SystemLookupEntryAPIOutDTO,
} from "@/services/http/dto";
import { ReturnedLoanEventService } from "@/services/ReturnedLoanEventService";
import { SystemLookupConfigurationService } from "@/services/SystemLookupConfigurationService";
import {
  SystemLookupCategory,
  BannerTypes,
  ReturnedLoanInterestRateType,
  ReturnedLoanEventStatus,
  Role,
  ReturnedLoanEventModel,
} from "@/types";
import { computed, ref, watch } from "vue";
import { VForm } from "vuetify/components";
import MonthPicker from "@/components/generic/MonthPicker.vue";
import StatusChipReturnedLoanEvent from "@/components/generic/StatusChipReturnedLoanEvent.vue";
import {
  MAX_LOAN_INTEREST_RATE,
  MAX_NUMERIC_MONEY_VALUE,
  RETURNED_LOAN_COUNTRY_CANADA,
  RETURNED_LOAN_COUNTRY_OTHER,
  RETURNED_LOANS_DELINQUENT_DAYS,
  INTEREST_RATE_DECIMAL_PRECISION,
} from "@/constants";
type ReturnedLoanFormModel = ReturnedLoanEventAPIOutDTO & {
  studyEndMonthValue?: string;
};
/**
 * Constants for the returned loan event form.
 */
const ReturnedLoanFormConstants = {
  lastNameMaxLength: 40,
  firstNameMaxLength: 20,
  middleNamesMaxLength: 40,
  addressNameMaxLength: 65,
  addressLine1MaxLength: 50,
  addressLine2MaxLength: 50,
  cityMaxLength: 30,
  otherCountryMaxLength: 28,
  postalCodeMaxLength: 15,
  emailMaxLength: 300,
  phoneNumberRegex: /^\d{10}$/,
  yearMonthFormatRegex: /^\d{4}-(0[1-9]|1[0-2])$/,
} as const;
const returnedLoanEventForm = ref({} as VForm);
const SELECTED_COUNTRY_OPTIONS = [
  { title: "Canada", value: RETURNED_LOAN_COUNTRY_CANADA },
  { title: "Other", value: RETURNED_LOAN_COUNTRY_OTHER },
];
const INTEREST_RATE_TYPE_OPTIONS = Object.entries(
  ReturnedLoanInterestRateType,
).map(([key, value]) => ({ title: key, value }));
const formModel = ref({} as ReturnedLoanFormModel);
const snackBar = useSnackBar();
const {
  checkNullOrEmptyRule,
  checkEmailValidationRule,
  checkLengthRule,
  checkValidSINRule,
  numberRangeRule,
  checkNotesLengthRule,
  checkRegexPattern,
} = useRules();
const {
  getYearAndMonth,
  getISOLastDayOfMonth,
  isBeforeDateOnly,
  addDays,
  getISODateHourMinuteString,
} = useFormatters();
const { hasRole } = useAuth();
const loading = ref(false);
const isUserAuthorized = hasRole(Role.AESTFinanceEditReturnedLoan);
interface Props {
  returnedLoanEventId: number;
  readOnly?: boolean;
  editableStatus?: ReturnedLoanEventStatus;
  processing?: boolean;
  subTitle?: string;
}
const props = withDefaults(defineProps<Props>(), {
  readOnly: true,
  editableStatus: undefined,
  processing: false,
  subTitle: undefined,
});
const emit = defineEmits<{
  cancel: [];
  submit: [saveReturnedLoanData: SaveReturnedLoanVersionAPIInDTO];
  onEventLoad: [returnedLoanEvent: ReturnedLoanEventModel];
}>();
const isFormReadOnly = computed(
  () => props.readOnly || props.editableStatus !== formModel.value.eventStatus,
);
const isReadOnly = computed(() => !isUserAuthorized || isFormReadOnly.value);
const returnReasonLookup = ref<SystemLookupEntryAPIOutDTO[]>([]);
const genderLookup = ref<SystemLookupEntryAPIOutDTO[]>([]);
const provinceLookup = ref<SystemLookupEntryAPIOutDTO[]>([]);
const isLookupLoaded = ref(false);
const delinquentDaysPlusOne = RETURNED_LOANS_DELINQUENT_DAYS + 1;
const isLimitationStartDateReviewRequired = computed(() => {
  return isBeforeDateOnly(
    formModel.value.calculatedLimitationStartDate,
    formModel.value.reviewThresholdDate,
  );
});
const lastDayOfStudyEndMonth = computed(() => {
  return getISOLastDayOfMonth(`${formModel.value.studyEndMonthValue}-01`);
});
const serviceProviderLoanNumber = computed(() => {
  return `${formModel.value.loanIdentificationDivisionCode}-${formModel.value.loanIdentificationLoanNumber}`;
});
/**
 * Load lookup values for returned loan reasons and customer gender.
 */
const loadLookup = async (): Promise<void> => {
  try {
    loading.value = true;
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
  } finally {
    loading.value = false;
  }
};

/**
 * Load the returned loan event details.
 */
const loadReturnedLoanEvent = async (): Promise<void> => {
  try {
    loading.value = true;
    const returnedLoanEvent =
      await ReturnedLoanEventService.shared.getReturnedLoanEvent(
        props.returnedLoanEventId,
      );

    formModel.value = {
      ...returnedLoanEvent,
      studyEndMonthValue: returnedLoanEvent.studyEndMonth
        ? getYearAndMonth(returnedLoanEvent.studyEndMonth)
        : undefined,
    };
    emit("onEventLoad", {
      eventStatus: formModel.value.eventStatus,
      previousVersions: formModel.value.previousVersions,
    });
  } catch {
    snackBar.error("Unexpected error while loading returned loan data.");
  } finally {
    loading.value = false;
  }
};

/**
 * Validates the other selected country to ensure it is not Canada and meets length requirements.
 * @param otherSelectedCountry The value of the other selected country to validate.
 */
const validateOtherCountry = (
  otherSelectedCountry: string,
): boolean | string => {
  if (
    otherSelectedCountry?.trim().toUpperCase() === RETURNED_LOAN_COUNTRY_CANADA
  ) {
    return "Other country must not be Canada.";
  }
  return checkLengthRule(
    otherSelectedCountry,
    ReturnedLoanFormConstants.otherCountryMaxLength,
    "Other country",
  );
};

/**
 * Refreshes the total returned amount by summing the total principal outstanding and accrued interest.
 * This should be called whenever the principal or interest values are updated.
 */
const refreshTotalReturnedAmount = () => {
  formModel.value.totalReturnedAmount =
    (formModel.value.totalPrincipalOutstanding ?? 0) +
    (formModel.value.accruedInterest ?? 0);
};

/**
 * Refreshes the calculated limitation start date based on the event date.
 */
const refreshCalculatedLimitationStartDate = () => {
  if (!formModel.value.eventDate) {
    return;
  }
  formModel.value.calculatedLimitationStartDate = addDays(
    delinquentDaysPlusOne,
    formModel.value.eventDate,
  );
};

/**
 * Refreshes the component conditional properties based on the current form model values.
 */
const componentConditionalProperties = computed<
  Record<
    keyof Pick<
      ReturnedLoanFormModel,
      | "fixedInterestRate"
      | "variableInterestSpread"
      | "provinceCode"
      | "otherCountry"
    >,
    {
      isReadOnly: boolean;
      show: boolean;
      mustReset: boolean;
      resetValue: string | number | undefined;
    }
  >
>(() => {
  return {
    fixedInterestRate: {
      isReadOnly:
        isReadOnly.value ||
        formModel.value.interestRateType ===
          ReturnedLoanInterestRateType.Variable,
      show: true,
      mustReset:
        formModel.value.interestRateType ===
        ReturnedLoanInterestRateType.Variable,
      resetValue: 0,
    },
    variableInterestSpread: {
      isReadOnly:
        isReadOnly.value ||
        formModel.value.interestRateType === ReturnedLoanInterestRateType.Fixed,
      show: true,
      mustReset:
        formModel.value.interestRateType === ReturnedLoanInterestRateType.Fixed,
      resetValue: 0,
    },
    provinceCode: {
      isReadOnly: false,
      show: formModel.value.country === RETURNED_LOAN_COUNTRY_CANADA,
      mustReset: formModel.value.country !== RETURNED_LOAN_COUNTRY_CANADA,
      resetValue: undefined,
    },
    otherCountry: {
      isReadOnly: false,
      show: formModel.value.country === RETURNED_LOAN_COUNTRY_OTHER,
      mustReset: formModel.value.country !== RETURNED_LOAN_COUNTRY_OTHER,
      resetValue: undefined,
    },
  };
});

const submit = async () => {
  const validationResult = await returnedLoanEventForm.value.validate();
  if (!validationResult.valid) {
    const [errorSummary] = document.getElementsByClassName("error-summary");
    if (errorSummary) {
      errorSummary.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    return;
  }
  const payload: SaveReturnedLoanVersionAPIInDTO = {
    returnReason: formModel.value.returnReason,
    sin: formModel.value.sin,
    lastName: formModel.value.lastName,
    dateOfBirth: formModel.value.dateOfBirth,
    firstName: formModel.value.firstName,
    middleNames: formModel.value.middleNames,
    gender: formModel.value.gender,
    email: formModel.value.email,
    addressName: formModel.value.addressName,
    addressLine1: formModel.value.addressLine1!,
    addressLine2: formModel.value.addressLine2,
    country: formModel.value.country!,
    provinceCode: formModel.value.provinceCode,
    otherCountry: formModel.value.otherCountry,
    city: formModel.value.city!,
    postalZipCode: formModel.value.postalZipCode!,
    homePhone: formModel.value.homePhone!,
    otherPhone: formModel.value.otherPhone,
    addressEffectiveDate: formModel.value.addressEffectiveDate!,
    addressEndDate: formModel.value.addressEndDate,
    consolidationDate: formModel.value.consolidationDate!,
    eventDate: formModel.value.eventDate,
    acknowledgmentDate: formModel.value.acknowledgmentDate!,
    originalDueDate: formModel.value.originalDueDate,
    // Study end month transformed to date using the first day of the month.
    studyEndMonth: `${formModel.value.studyEndMonthValue}-01`,
    originalBalance: formModel.value.originalBalance!,
    totalPrincipalOutstanding: formModel.value.totalPrincipalOutstanding,
    accruedInterest: formModel.value.accruedInterest,
    interestOwingFromDate: formModel.value.interestOwingFromDate!,
    interestOwingToDate: formModel.value.interestOwingToDate!,
    interestRateType: formModel.value.interestRateType,
    fixedInterestRate: formModel.value.fixedInterestRate!,
    variableInterestSpread: formModel.value.variableInterestSpread!,
    reviewNoteDescription: formModel.value.reviewNoteDescription!,
  };
  emit("submit", payload);
};

watch(
  componentConditionalProperties,
  (conditions) => {
    Object.entries(conditions).forEach(([key, value]) => {
      if (value.mustReset && formModel.value[key] !== undefined) {
        // Reset the form model value when the component is hidden.
        formModel.value[key] = value.resetValue;
      }
    });
  },
  { immediate: true },
);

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

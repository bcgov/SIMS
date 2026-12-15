<template>
  <div class="alert alert-danger error-summary" v-if="formErrors?.length">
    <p>Please fix the following errors before submitting.</p>
    <ul class="pl-4">
      <li v-for="(error, index) in formErrors" :key="index">
        <span>{{ error.errorMessages[0] }}</span>
      </li>
    </ul>
  </div>
</template>

<script lang="ts">
import { PropType, computed, defineComponent } from "vue";
import { ErrorMessage } from "@/types";

export default defineComponent({
  props: {
    errors: {
      type: Array as PropType<ErrorMessage[]>,
      required: false,
      default: undefined,
    },
    /**
     * Form whose errors must be displayed. Preferred over errors for
     * large forms: the form errors are read by this component only,
     * so the parent component is not re-rendered while the form
     * is validated (the form errors change once per validated field).
     */
    form: {
      type: Object as PropType<{ errors?: ErrorMessage[] }>,
      required: false,
      default: undefined,
    },
  },
  setup(props) {
    const formErrors = computed(() => props.errors ?? props.form?.errors);
    return { formErrors };
  },
});
</script>

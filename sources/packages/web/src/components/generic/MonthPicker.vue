<template>
  <!-- The picker does not open when the field is readonly. -->
  <v-menu v-model="menu" :close-on-content-click="false" :disabled="!!readonly">
    <template #activator="{ props: activatorProps }">
      <v-text-field
        :label="label"
        density="compact"
        variant="outlined"
        v-model="model"
        v-bind="activatorProps"
        prepend-icon=""
        append-inner-icon="mdi-calendar"
        :rules="rules"
        :readonly="readonly"
      />
    </template>

    <!--
      An empty text (e.g. when the field is cleared) is not a valid month for the
      picker, which would prevent it from rendering, hence undefined is provided.
    -->
    <v-month-picker
      :model-value="model || undefined"
      v-bind="$attrs"
      @update:model-value="monthSelected"
    />
  </v-menu>
</template>
<script setup lang="ts">
import { ref } from "vue";

// Automatically handles the v-model binding.
const model = defineModel<string>();
const menu = ref(false);

/**
 * Updates the model with the month selected in the picker and closes the menu.
 * @param month month selected.
 */
const monthSelected = (month: string): void => {
  model.value = month;
  menu.value = false;
};

withDefaults(
  defineProps<{
    label: string;
    rules?: ((v: string) => boolean | string)[];
    /**
     * Makes the text field readonly and prevents the month picker from opening.
     * When not provided, the text field follows the readonly state of the parent form,
     * but the month picker can still be opened.
     */
    readonly?: boolean;
  }>(),
  // Undefined instead of false allows the text field to inherit the parent form readonly state.
  { rules: undefined, readonly: undefined },
);

// Inherit attributes is false so $attrs binds directly to the group, not a wrapper div
defineOptions({
  inheritAttrs: false,
});
</script>

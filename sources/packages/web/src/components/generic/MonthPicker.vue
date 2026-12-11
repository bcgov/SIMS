<template>
  <v-menu v-model="menu" :close-on-content-click="false">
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
      />
    </template>

    <v-month-picker
      v-model="model"
      v-bind="$attrs"
      @update:model-value="menu = false"
    />
  </v-menu>
</template>
<script setup lang="ts">
import { ref } from "vue";

// Automatically handles the v-model binding.
const model = defineModel<string>();
const menu = ref(false);

defineProps<{
  label: string;
  rules?: ((v: string) => boolean | string)[];
}>();

// Inherit attributes is false so $attrs binds directly to the group, not a wrapper div
defineOptions({
  inheritAttrs: false,
});
</script>

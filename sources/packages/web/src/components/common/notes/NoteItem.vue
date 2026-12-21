<template>
  <v-sheet class="border rounded overflow-hidden mb-2">
    <div class="border-s-lg border-primary border-opacity-100 px-4 py-2">
      <p class="text-body-medium text-pre-wrap my-0">
        {{ note.description }}
      </p>
      <div class="content-footer secondary-color-light d-flex mt-1">
        <span>{{ note.createdBy }}</span>
        <v-divider-vertical-opaque class="mx-2 my-0" />
        <span>{{ getISODateHourMinuteString(note.createdAt) }}</span>
      </div>
    </div>
  </v-sheet>
</template>

<script setup lang="ts">
import "@/assets/css/notes.scss";
import { useFormatters } from "@/composables";

interface Props {
  note: { description: string; createdBy: string; createdAt: Date };
}

defineProps<Props>();

const { getISODateHourMinuteString } = useFormatters();
</script>

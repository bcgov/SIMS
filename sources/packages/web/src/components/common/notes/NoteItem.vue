<template>
  <div class="note-item rounded px-4 py-2 mb-2">
    <p class="text-body-medium text-pre-wrap my-0">
      {{ note.description }}
    </p>
    <div class="content-footer secondary-color-light mt-1">
      <span>{{ note.createdBy }}</span>
      <span class="mx-2">|</span>
      <span>{{ getISODateHourMinuteString(note.createdAt) }}</span>
    </div>
  </div>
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

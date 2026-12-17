<template>
  <body-header-container :enable-card-view="true">
    <template #header>
      <body-header title="Notes">
        <template #actions>
          <v-btn
            class="float-right"
            color="primary"
            prepend-icon="fa:fa fa-edit"
            @click="addNewNote"
            >Create new note</v-btn
          >
        </template>
      </body-header>
    </template>
    <content-group>
      <v-skeleton-loader :loading="loadingNotes" type="list-item-three-line">
        <toggle-content :toggled="!notes.length" message="No notes found.">
          <note-item v-for="note in notes" :key="note.id" :note="note" />
        </toggle-content>
      </v-skeleton-loader>
    </content-group>
    <user-note-confirm-modal
      ref="createNoteModal"
      title="Create new note"
      notes-label="Note"
      ok-label="Add note"
      cancel-label="Cancel"
    >
      <template #content>
        <p>
          Add a note with relevant decisions or actions taken for this student.
        </p>
      </template>
    </user-note-confirm-modal>
  </body-header-container>
</template>

<script setup lang="ts">
import { ref, watchEffect } from "vue";
import { useSnackBar } from "@/composables";
import type { ModalDialog } from "@/composables";
import type { BCLoanForgivenessNoteAPIOutDTO } from "@/services/http/dto";
import { NoteService } from "@/services/NoteService";
import NoteItem from "@/components/common/notes/NoteItem.vue";
import UserNoteConfirmModal, {
  UserNoteModal,
} from "@/components/common/modals/UserNoteConfirmModal.vue";

interface Props {
  studentId: number;
}

const props = defineProps<Props>();

const snackBar = useSnackBar();
const createNoteModal = ref({} as ModalDialog<UserNoteModal<unknown> | false>);
const notes = ref<BCLoanForgivenessNoteAPIOutDTO[]>([]);
const loadingNotes = ref(false);

/**
 * Loads the BC Loan Forgiveness notes of the student, most recent first.
 * These notes are distinct from the general student notes.
 */
const loadNotes = async (): Promise<void> => {
  try {
    loadingNotes.value = true;
    notes.value = await NoteService.shared.getBCLoanForgivenessNotes(
      props.studentId,
    );
  } catch {
    snackBar.error(
      "Unexpected error while loading the BC Loan Forgiveness notes.",
    );
  } finally {
    loadingNotes.value = false;
  }
};

/**
 * Saves the BC Loan Forgiveness note.
 * @param userNoteModalResult note to be saved.
 * @returns true if the note was saved and the modal can be closed,
 * otherwise keeps the modal open to preserve the note.
 */
const saveNote = async (
  userNoteModalResult: UserNoteModal<unknown>,
): Promise<boolean> => {
  try {
    await NoteService.shared.addBCLoanForgivenessNote(props.studentId, {
      description: userNoteModalResult.note,
    });
    return true;
  } catch {
    snackBar.error("Unexpected error while adding the note.");
    return false;
  }
};

/**
 * Opens the modal to create a BC Loan Forgiveness note and,
 * once it is saved, reloads the notes.
 */
const addNewNote = async (): Promise<void> => {
  const result = await createNoteModal.value.showModal(undefined, saveNote);
  if (!result) {
    return;
  }
  snackBar.success("The note has been added.");
  await loadNotes();
};

watchEffect(async () => {
  await loadNotes();
});
</script>

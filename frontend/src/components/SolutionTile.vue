<script setup lang="ts">
import type { Solution } from "@/api";
import { renderMarkdown } from "@/utils/markdown";
import VoteButtons from "@/components/VoteButtons.vue";

defineProps<{ solution: Solution; canEdit?: boolean; deleting?: boolean }>();
const emit = defineEmits<{ edit: []; delete: [] }>();
</script>

<template>
  <div class="tile">
    <div class="meta">
      <span>{{ solution.author.username }}</span>
      <VoteButtons
        :solution-id="solution.id"
        :score="solution.score"
        :user-vote="solution.my_vote"
      />
    </div>

    <div v-if="solution.content" class="markdown" v-html="renderMarkdown(solution.content)" />

    <div v-for="part in solution.parts" :key="part.id" class="markdown part" v-html="renderMarkdown(part.content)" />

    <footer v-if="canEdit" class="solution-footer">
      <div class="solution-actions">
        <button type="button" class="edit-button" @click="emit('edit')">
          <i class="pi pi-pen-to-square" aria-hidden="true" />
          Edytuj rozwiązanie
        </button>
        <button type="button" class="delete-button" :disabled="deleting" @click="emit('delete')">
          <i class="pi pi-trash" aria-hidden="true" />
          {{ deleting ? "Usuwanie…" : "Usuń rozwiązanie" }}
        </button>
      </div>
    </footer>
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

.tile {
  @apply rounded-lg border border-gray-200 p-4 flex flex-col gap-3 mb-5;
}

.meta {
  @apply flex justify-between text-sm text-gray-600;
}

.solution-footer {
  @apply mt-1 border-t border-gray-200 pt-3;
}

.solution-actions {
  @apply flex flex-col items-start gap-1;
}

.edit-button {
  @apply inline-flex items-center gap-2 border-0 bg-transparent px-0 py-1 text-blue-700 shadow-none hover:bg-transparent hover:text-blue-900;
}

.delete-button {
  @apply inline-flex items-center gap-2 border-0 bg-transparent px-0 py-1 text-red-600 shadow-none hover:bg-transparent hover:text-red-800;
}

.part {
  @apply border-l-2 border-blue-400 pl-3;
}

.markdown :deep(ol) {
  @apply list-decimal pl-6;
}

.markdown :deep(ul) {
  @apply list-disc pl-6;
}
</style>
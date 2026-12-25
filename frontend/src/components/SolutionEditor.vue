<script setup lang="ts">
import { computed, ref, watch } from "vue";
import MarkdownEditor from "@/components/MarkdownEditor.vue";
import { ApiError } from "@/api/client.ts";
import { solutionsApi, type CreateSolutionInput, type Solution, type Task } from "@/api";
import { renderMarkdown } from "@/utils/markdown";

const props = defineProps<{
  task: Task;
  solution?: Solution;
}>();

const emit = defineEmits<{
  cancel: [];
  saved: [solution: Solution];
}>();

type DraftPart = { subtask_id: Task["subtasks"][number]["id"]; content: string };
type Draft = { content: string; parts: DraftPart[] };

function makeDraft(): Draft {
  const existingParts = props.solution?.parts ?? [];
  return {
    content: props.solution?.content ?? "",
    parts: props.task.subtasks.map((subtask) => ({
      subtask_id: subtask.id,
      content: existingParts.find((part) => part.subtask_id === subtask.id)?.content ?? "",
    })),
  };
}

const draft = ref<Draft>(makeDraft());
const saving = ref(false);
const error = ref<string | null>(null);
const isEditing = computed(() => !!props.solution);
const canSave = computed(() => {
  const hasRequiredContent = props.task.subtasks.length
    ? draft.value.parts.every((part) => part.content.trim().length > 0)
    : draft.value.content.trim().length > 0;
  return hasRequiredContent && !saving.value;
});

watch(
  () => [props.task, props.solution] as const,
  () => {
    draft.value = makeDraft();
    error.value = null;
  },
);

function getErrorMessage(cause: unknown): string {
  if (cause instanceof ApiError) {
    const body = cause.body;
    if (typeof body === "object" && body !== null && "detail" in body && typeof body.detail === "string")
      return body.detail;
  }
  return "Nie udało się zapisać rozwiązania. Sprawdź, czy każda odpowiedź jest uzupełniona.";
}

async function save() {
  if (!canSave.value) return;

  saving.value = true;
  error.value = null;
  const input: CreateSolutionInput = {
    content: draft.value.content,
    parts: draft.value.parts,
  };

  try {
    const saved = props.solution
      ? await solutionsApi.update(props.solution.id, input)
      : await solutionsApi.create(props.task.id, input);
    emit("saved", saved);
  } catch (cause) {
    error.value = getErrorMessage(cause);
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="solution-editor" aria-labelledby="solution-editor-title">
    <h2 id="solution-editor-title">{{ isEditing ? "Edytuj swoje rozwiązanie" : "Dodaj swoje rozwiązanie" }}</h2>

    <template v-if="task.subtasks.length">
      <label class="field-label" for="solution-notes">Ogólne wyjaśnienie (opcjonalnie)</label>
      <MarkdownEditor id="solution-notes" v-model="draft.content" class="answer-editor" />

      <div v-for="(part, index) in draft.parts" :key="part.subtask_id" class="solution-part">
        <h3>Odpowiedź do podzadania {{ index + 1 }}</h3>
        <div class="subtask-prompt markdown" v-html="renderMarkdown(task.subtasks[index]?.content ?? '')" />
        <MarkdownEditor v-model="part.content" class="answer-editor" />
      </div>
    </template>
    <template v-else>
      <label class="field-label" for="solution-content">Twoje rozwiązanie</label>
      <MarkdownEditor id="solution-content" v-model="draft.content" class="answer-editor" />
    </template>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <div class="editor-actions">
      <button type="button" :disabled="saving" @click="emit('cancel')">Anuluj</button>
      <button type="button" :disabled="!canSave" @click="save">
        {{ saving ? "Zapisywanie…" : isEditing ? "Zapisz zmiany" : "Opublikuj rozwiązanie" }}
      </button>
    </div>
  </section>
</template>

<style scoped>
@reference "@/assets/main.css";

.solution-editor {
  @apply mb-6 rounded-lg border border-gray-200 p-4;
}

.solution-editor h2 {
  @apply mb-4 text-xl font-bold;
}

.field-label,
.solution-part h3 {
  @apply mb-2 block font-semibold;
}

.solution-part {
  @apply mt-5 border-t border-gray-200 pt-4;
}

.subtask-prompt {
  @apply mb-3 rounded bg-gray-50 p-3;
}

.answer-editor {
  @apply mb-4;
}

.markdown :deep(ol) {
  @apply list-decimal pl-6;
}

.markdown :deep(ul) {
  @apply list-disc pl-6;
}

.editor-actions {
  @apply mt-4 flex gap-2;
}

.editor-actions button {
  @apply px-3 py-1;
}

.error {
  @apply mt-3 text-red-600;
}
</style>

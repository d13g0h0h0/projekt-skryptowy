<script setup lang="ts">
import {type CreateTaskInput, type Task, type TaskId, tasksApi} from "@/api";
import { useTasks } from "@/stores/tasks.ts";
import {computed, ref, toRaw, watch} from "vue";
import MarkdownEditor from "@/components/MarkdownEditor.vue";
import {useAuth} from "@/stores/auth.ts";
import {ApiError} from "@/api/client.ts";
import {useRouter} from "vue-router";

const props = defineProps<{
  id?: TaskId
}>();

const tasks = useTasks();
const auth = useAuth();
const router = useRouter();

const isCreate = computed(() => !props.id);
const task = computed(() => props.id ? tasks.cache[props.id] : undefined);

watch(
    () => [props.id, auth.user?.id, task.value] as const,
    ([id, userId, cached]) => {
      if (id && userId && !cached)
        tasks.get(id);
    },
    { immediate: true }
);

function emptyDraft(): CreateTaskInput {
  return { title: "", content: "", subtasks: [] };
}

function toDraft(value: Task): CreateTaskInput {
  return {
    title: value.title,
    content: value.content,
    subtasks: value.subtasks.map(({content}) => ({content})),
  };
}

const draft = ref<CreateTaskInput | null>(isCreate.value ? emptyDraft() : null);
const saving = ref<boolean>(false);
const error = ref<string | null>(null);

function clone<T>(value: T): T {
  return structuredClone(toRaw(value));
}

function resetDraft() {
  draft.value = isCreate.value
      ? emptyDraft()
      : task.value ? clone(toDraft(task.value)) : null;
}

const hasDirtyDraft = computed(
    () => !!draft.value && (isCreate.value
        ? JSON.stringify(draft.value) !== JSON.stringify(emptyDraft())
        : !!task.value && JSON.stringify(draft.value) !== JSON.stringify(toDraft(task.value)))
);


watch(
    () => props.id,
    () => {
      error.value = null;
      resetDraft();
    }
);

watch (
    () => task.value,
    (value) => {
      if (value && (!draft.value || !hasDirtyDraft.value))
        resetDraft();
    },
    { immediate: true }
);

function addSubtask() {
  draft.value?.subtasks.push({
    content: "",
  });
}

function removeSubtask(index: number) {
  draft.value?.subtasks.splice(index, 1);
}

async function save() {
  if (!draft.value || !draft.value.title.trim() || saving.value) return;

  saving.value = true;
  error.value = null;
  try {
    const saved = isCreate.value
        ? await tasksApi.create(draft.value)
        : await tasksApi.update(props.id!, draft.value);
    tasks.set(saved);
    await router.replace({ name: "task", params: { id: saved.id } });
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : "Nie udało się zapisać zadania.";
  } finally {
    saving.value = false;
  }
}

</script>

<template>
  <template v-if="draft">
    <header v-if="isCreate" class="create-banner" aria-labelledby="create-banner-title">
      <i class="pi pi-pen-to-square" aria-hidden="true" />
      <div>
        <h1 id="create-banner-title">Utwórz zadanie, które zaciekawi!</h1>
        <p>Podziel się pomysłem i zachęć uczniów do działania.</p>
      </div>
    </header>
    <h1 v-else>Edytuj zadanie</h1>
    <input v-model="draft.title" :placeholder="isCreate ? 'Tytuł zadania' : ''"/>
    <MarkdownEditor v-model="draft.content" />
    <div class="subtask-editor" v-for="(subtask, n) in draft.subtasks" :key="n">
      <button type="button" class="hover:bg-red-500 hover:text-white" @click="removeSubtask(n)">Usuń podzadanie</button>
      <MarkdownEditor v-model="subtask.content" />
    </div>
    <div class="toolbar">
      <button type="button" @click="addSubtask">Dodaj podzadanie</button>
      <button type="button" :disabled="!hasDirtyDraft || !draft.title.trim() || saving" @click="save">
        {{ saving ? "Zapisywanie..." : isCreate ? "Utwórz zadanie" : "Zapisz" }}
      </button>
      <button type="button" class="hover:bg-red-500 hover:text-white" :disabled="!hasDirtyDraft || saving" @click="resetDraft">
        {{ "Odrzuć zmiany" }}
      </button>
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
  </template>
  <p v-else>
    Coś poszło nie tak, nie udało się załadować zadania do edycji.
    <template v-if="error">{{ error }}</template>
  </p>
</template>

<style scoped>
@reference "@/assets/main.css";

.create-banner {
  @apply my-6 flex items-center gap-4 border-b border-blue-200 pb-5;
}

.create-banner i {
  @apply text-4xl text-blue-600;
}

.create-banner h1 {
  @apply text-3xl font-bold text-black;
}

.create-banner p {
  @apply mt-2 text-gray-600;
}

input {
  @apply text-2xl font-bold text-black mt-2 mb-2;
}

.subtask-editor button {
  @apply mt-1 mb-1 px-3 py-1;
}

.toolbar {
  @apply flex items-stretch mt-1 mb-1;
}

.toolbar button {
  @apply px-3 py-1 mr-2 border-none;
}

.subtask-editor button {
  @apply border-none;
}

</style>
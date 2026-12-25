<script setup lang="ts">
import { type SolutionId, type TaskId, tasksApi, type Solution, solutionsApi } from "@/api";
import { computed, watch,ref } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/stores/auth.ts";
import { useTasks } from "@/stores/tasks.ts";
import SolutionTile from "@/components/SolutionTile.vue";
import SolutionEditor from "@/components/SolutionEditor.vue";
import FullTaskTile from "@/components/FullTaskTile.vue";

const router = useRouter();

const props = defineProps<{
  id: TaskId
}>();

const auth = useAuth();
const tasks = useTasks();

const task = computed(() => tasks.cache[props.id]);

const solutions = ref<Solution[]>([]);
const solutionsLoading = ref(false);
const solutionsError = ref(false);
const solutionActionError = ref<string | null>(null);
const deletingSolutionId = ref<SolutionId | null>(null);
const canWriteSolutions = computed(() => auth.user?.scopes.includes("solutions:write") ?? false);
const solutionEditorOpen = ref(false);
const editingSolution = ref<Solution | null>(null);

async function loadSolutions(id: TaskId) {
  solutionsLoading.value = true;
  solutionsError.value = false;
  try {
    solutions.value = await solutionsApi.getForTask(id);
  } catch (error){
    solutionsError.value = true;
    console.error(error)
  } finally {
    solutionsLoading.value = false;
  }
}

watch(
    () => props.id,
    (id) => {
      solutionEditorOpen.value = false;
      editingSolution.value = null;
      tasks.get(id, true);
      loadSolutions(id);
    },
    { immediate: true }
);

function openSolutionEditor(solution: Solution | null = null) {
  editingSolution.value = solution;
  solutionEditorOpen.value = true;
}

function closeSolutionEditor() {
  solutionEditorOpen.value = false;
  editingSolution.value = null;
}

async function onSolutionSaved() {
  closeSolutionEditor();
  await loadSolutions(props.id);
}

async function deleteSolution(solution: Solution) {
  deletingSolutionId.value = solution.id;
  solutionActionError.value = null;
  try {
    await solutionsApi.remove(solution.id);
    solutions.value = solutions.value.filter(({ id }) => id !== solution.id);
  } catch (error) {
    console.error(error);
    solutionActionError.value = "Nie udało się usunąć rozwiązania.";
  } finally {
    deletingSolutionId.value = null;
  }
}

async function deleteTask() {
  try {
    await tasksApi.remove(props.id);
    tasks.remove(props.id);
    tasks.clear();
  } finally {
    router.replace({ name: 'home' });
  }
}

</script>

<template>
  <template v-if="task">
    <template v-if="task.author.id === auth.user?.id">
      <div class="toolbar">
        <RouterLink class="toolbar-item" :to="{ name: 'taskEdit', params: { id: props.id } }">
          Edytuj
        </RouterLink>
        <button class="toolbar-item" @click="deleteTask">
          Usuń
        </button>
      </div>
    </template>
    <h1>{{ task.title }}</h1>
    
    <FullTaskTile :task="task" class="mb-8" />
    <section class="solutions">
      <button
        v-if="canWriteSolutions"
        type="button"
        class="add-solution"
        @click="openSolutionEditor()"
      >
        <i class="pi pi-pen-to-square" />
        <span class="add-solution-copy">
          <strong>Dodaj swoje rozwiązanie</strong>
          <span>Podziel się swoim pomysłem z innymi.</span>
        </span>
        <i class="pi pi-arrow-right add-solution-arrow" />
      </button>

      <div class="solutions-header">
        <h2>Rozwiązania ({{ solutions.length }})</h2>
      </div>

      <SolutionEditor
        v-if="solutionEditorOpen"
        :key="editingSolution?.id ?? 'new'"
        :task="task"
        :solution="editingSolution ?? undefined"
        @cancel="closeSolutionEditor"
        @saved="onSolutionSaved"
      />

      <p v-if="solutionActionError" role="alert">{{ solutionActionError }}</p>

      <p v-if="solutionsLoading">Ładowanie…</p>
      <p v-else-if="solutionsError">Nie udało się pobrać rozwiązań.</p>
      <p v-else-if="!solutions.length">Brak rozwiązań.</p>

      <div v-else class="solutions-list">
        <SolutionTile
          v-for="s in solutions"
          :key="s.id"
          :solution="s"
          :can-edit="canWriteSolutions && s.author.id === auth.user?.id"
          :deleting="deletingSolutionId === s.id"
          @edit="openSolutionEditor(s)"
          @delete="deleteSolution(s)"
        />
      </div>
    </section>
  </template>

</template>

<style scoped>
@reference "@/assets/main.css";

h1 {
  @apply text-2xl font-bold mt-5;
}

.toolbar {
  @apply py-3 flex items-stretch;
}

.toolbar .toolbar-item {
  @apply py-1 px-3 mr-2 rounded-md border-none text-black bg-blue-200 hover:bg-blue-300;
}

.content :deep(ol) {
  @apply list-decimal pl-6;
}

.content :deep(ul) {
  @apply list-disc pl-6;
}

.content {
  @apply mb-8
}

.solutions h2 { @apply mb-3 font-bold mb-3; }
.solutions p { @apply mb-3; }

.solutions-header {
  @apply mb-3 flex items-center justify-between gap-3;
}

.solutions-header h2 { @apply mb-0; }

.add-solution {
  @apply my-5 flex w-full items-center gap-4 rounded-xl border-0 bg-blue-50 px-4 py-4 text-left shadow-none transition hover:bg-blue-100;
}

.add-solution > i:first-child {
  @apply text-4xl text-blue-600;
}

.add-solution-copy {
  @apply flex flex-col;
}

.add-solution-copy strong {
  @apply text-lg font-semibold text-blue-800;
}

.add-solution-copy > span {
  @apply text-sm text-gray-600;
}

.add-solution .add-solution-arrow {
  @apply ml-auto text-3xl text-blue-600;
}


</style>
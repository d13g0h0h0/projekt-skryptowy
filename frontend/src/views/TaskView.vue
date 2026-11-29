<script setup lang="ts">
import { type TaskId, tasksApi, type Solution, solutionsApi } from "@/api";
import { computed, watch,ref } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/stores/auth.ts";
import { useTasks } from "@/stores/tasks.ts";
import SolutionTile from "@/components/SolutionTile.vue";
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
      tasks.get(id, true);
      loadSolutions(id);
    },
    { immediate: true }
);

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
      <h2>Rozwiązania ({{ solutions.length }})</h2>

      <p v-if="solutionsLoading">Ładowanie…</p>
      <p v-else-if="solutionsError">Nie udało się pobrać rozwiązań.</p>
      <p v-else-if="!solutions.length">Brak rozwiązań.</p>

      <div v-else class="solutions-list">
        <SolutionTile v-for="s in solutions" :key="s.id" :solution="s" />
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



</style>
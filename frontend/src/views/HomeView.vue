<script setup lang="ts">
import { type Task, tasksApi } from '@/api';
import { ref, watch, computed } from "vue";
import TaskTile from "@/components/TaskTile.vue";
import LoadingCircle from "@/components/LoadingCircle.vue";
import { useAuth } from "@/stores/auth.ts";
import { useRouter } from "vue-router";

const router = useRouter();

const auth = useAuth();

const tasks = ref<Task[]>([]);
const isLoading = ref<boolean>(true);
const error = ref<string | null>(null);

let requestId = 0;

const canCreate = computed(() => auth.user?.scopes.includes('tasks:write'))

watch (
    () => auth.isLoggedIn,
    async (isLoggedIn) => {
      const currentRequest = ++requestId;

      tasks.value = [];
      error.value = null;

      if (!isLoggedIn) {
        router.replace("/login");
        return;
      }

      isLoading.value = true;

      try {
        const result = await tasksApi.list();
        if (currentRequest === requestId) {
          tasks.value = result;
        }
      } catch {
        if (currentRequest === requestId) {
          error.value = "Nie udało się pobrać zadań.";
        }
      } finally {
        if (currentRequest === requestId) {
          isLoading.value = false;
        }
      }
    },
    { immediate: true }
)
</script>

<template>
    <header class="banner">
      <h1>{{ canCreate ? 'Przygotuj zadanie dla uczniów' : 'Znajdź zadanie dla siebie' }}</h1>
      <p>
        {{ canCreate
          ? 'Dodaj nowe ćwiczenie lub przejrzyj te, które już są dostępne.'
          : 'Wybierz zadanie, rozwiąż je i zobacz, jak zrobili to inni.' }}
      </p>
      <RouterLink v-if="canCreate" class="create-task" :to="{ name: 'taskCreate' }">
        <i class="pi pi-pen-to-square text-5xl" aria-hidden="true" />
        Dodaj zadanie
      </RouterLink>
    </header>
  <main>
    <LoadingCircle v-if="isLoading"/>
    <p v-else-if="error">{{ error }}</p>
    <template v-else>
      <TaskTile v-for="task in tasks" :task="task" :key="task.id"/>
      <p v-if="!tasks.length">Brak zadań.</p>
    </template>
  </main>
</template>

<style scoped>
@reference "@/assets/main.css";

 
.banner {
  @apply my-6 rounded-xl bg-linear-to-r from-blue-200 to-blue-50 px-8 py-10 text-center;
}
 
h1 {
  @apply text-3xl font-bold text-black;
}
 
.banner p {
  @apply mt-2 text-gray-600;
}

.create-task {
  @apply mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-blue-700 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600;
}
main {
  @apply flex flex-col;
}
</style>
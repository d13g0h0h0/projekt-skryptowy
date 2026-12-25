<script setup lang="ts">
import type { Task } from "@/api";

defineProps<{ task: Task }>();
</script>

<template>
  <div class="tile">
    <div class="meta">
      <span>{{ task.author.username }}</span>
      <span>Ostatnia modyfikacja: {{ new Date(task.updated_at).toLocaleDateString() }}</span>
    </div>

    <RouterLink class="title" :to="{ name: 'task', params: { id: task.id } }">
      {{ task.title }}
    </RouterLink>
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

.title {
  @apply self-start origin-left text-xl text-black transition-transform duration-200 hover:scale-105 hover:text-black;
}
</style>
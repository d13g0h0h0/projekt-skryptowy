<script setup lang="ts">
import { computed } from "vue";
import type { Task } from "@/api";
import { renderMarkdown } from "@/utils/markdown";

const props = defineProps<{
  task: Task
}>();

const html = computed(() => renderMarkdown(props.task.content));

const subtasks = computed(() =>
  [...(props.task.subtasks ?? [])]
    .map(s => ({ id: s.id, html: renderMarkdown(s.content) }))
);
</script>

<template>
  <div class="full-task">
    <div class="markdown" v-html="html" />
    <div v-for="s in subtasks" :key="s.id" class="markdown" v-html="s.html" />
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

.full-task {
  @apply flex flex-col gap-4 mb-8 mt-5;
}

.markdown :deep(ol) {
  @apply list-decimal pl-6;
}

.markdown :deep(ul) {
  @apply list-disc pl-6;
}
</style>
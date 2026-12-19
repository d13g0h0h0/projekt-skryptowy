<script setup lang="ts">
import type { Solution } from "@/api";
import { renderMarkdown } from "@/utils/markdown";
import VoteButtons from "@/components/VoteButtons.vue";

defineProps<{ solution: Solution }>();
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
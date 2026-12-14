<script setup lang="ts">
import { ref } from "vue";
import { solutionsApi, type SolutionId, type VoteValueEnum } from "@/api";

const props = defineProps<{
  solutionId: SolutionId;
  score: number;
  userVote: VoteValueEnum | null;
}>();

const score = ref(props.score);
const vote = ref(props.userVote);

async function toggleVote(value: VoteValueEnum) {
  const next = vote.value === value ? null : value;

  if (next === null) {
    await solutionsApi.remove_vote(props.solutionId);
  } else {
    await solutionsApi.update_vote(props.solutionId, { value: next });
  }

  score.value += (next ?? 0) - (vote.value ?? 0);
  vote.value = next;
}
</script>

<template>
  <div class="votes">
    <button type="button" :class="{ active: vote === 1 }" @click="toggleVote(1)">
      <i class="pi pi-caret-up" />
    </button>

    <span>{{ score }}</span>

    <button type="button" :class="{ active: vote === -1 }" @click="toggleVote(-1)">
      <i class="pi pi-caret-down" />
    </button>
  </div>
</template>

<style scoped>

@reference "@/assets/main.css";
 
.votes {
  @apply flex items-center gap-2 mr-5;
}
 
button {
  @apply bg-transparent border-0 p-0 cursor-pointer text-gray-400;
}
 
button.active {
  @apply text-black;
}
</style>
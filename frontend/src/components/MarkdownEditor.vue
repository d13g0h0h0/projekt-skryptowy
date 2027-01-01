<script setup lang="ts">
import { MdEditor } from "md-editor-v3";
import "md-editor-v3/lib/style.css";

defineProps<{
  modelValue: string;
  id?: string;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();
</script>

<template>
  <MdEditor
    :id="id"
    :model-value="modelValue"
    language="en-US"
    class="markdown-editor"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>

<style scoped>
@reference "@/assets/main.css";

.markdown-editor {
  width: 85%;
  max-height: 70vh;
}
</style>

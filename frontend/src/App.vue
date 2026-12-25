<script setup lang="ts">
import NavBar from "@/components/NavBar.vue";
</script>

<template>
  <NavBar />
  <div id="view">
    <RouterView />
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

#view {
  @apply px-8;
}
</style>
<script setup lang="ts">
import { useRouter } from "vue-router";
import { useAuth } from "@/stores/auth.ts";

const auth = useAuth();
const router = useRouter();


async function logout() {
  try {
    await auth.logout();
  } finally {
    if (router.currentRoute.value.meta.requiresAuth) {
      router.replace({ name: "login", query: { redirect: router.currentRoute.value.fullPath } });
    }
  }
}
</script>

<template>
  <nav>
    <div class="group">
      <RouterLink class="nav-item" to="/">
        <i class="pi pi-home" />
        Zadania
      </RouterLink>
      <!-- placeholder: zamienić na RouterLink, gdy powstanie widok profilu -->
      <button v-if="auth.isLoggedIn" type="button" class="nav-item">
        <i class="pi pi-user" />
        Mój profil
      </button>
    </div>

    <div class="group">
      <button v-if="auth.isLoggedIn" type="button" class="nav-item" @click="logout">
        <i class="pi pi-sign-out" />
        Wyloguj ({{ auth.user?.username }})
      </button>
      <template v-else>
        <RouterLink class="nav-item" to="/login">
          <i class="pi pi-sign-in" />
          Zaloguj
        </RouterLink>
        <RouterLink class="nav-item" to="/register">
          <i class="pi pi-user-plus" />
          Zarejestruj
        </RouterLink>
      </template>
    </div>
  </nav>
</template>

<style scoped>
@reference "@/assets/main.css";

nav {
  @apply flex items-center justify-between border-b border-gray-200 px-6 py-3;
}

.group {
  @apply flex gap-2;
}

.nav-item {
  @apply flex items-center gap-2 bg-transparent border-0 rounded-md px-3 py-1.5 text-sm font-medium text-gray-600 cursor-pointer hover:bg-gray-100 hover:text-black;
}

.nav-item.router-link-active {
  @apply bg-blue-100 text-black;
}
</style>
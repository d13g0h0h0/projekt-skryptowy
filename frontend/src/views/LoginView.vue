<script setup lang="ts">
import { ref } from "vue";
import type { LoginInput } from "@/api";
import { useRoute, useRouter } from "vue-router";
import { ApiError } from "@/api/client.ts";
import { useAuth } from "@/stores/auth.ts";

const router = useRouter();
const route = useRoute();
const auth = useAuth();

const loginInput = ref<LoginInput>({ password: "", username: "" });
const error = ref<string>("");
const loading = ref<boolean>(false);

function getRedirect() : string {
  const raw = Array.isArray(route.query.redirect)
    ? route.query.redirect[0]
    : route.query.redirect;
  if (typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return "/";
}

async function submit() {
  if (loading.value) return;

  error.value = "";
  loading.value = true;
  try {
    await auth.login(loginInput.value);
    router.replace(getRedirect());
  } 
  catch (loginError) {
    if (loginError instanceof ApiError && loginError.status === 403) {
      error.value = "Konto czeka na akceptację administratora";
    } 
    else if (loginError instanceof ApiError && (loginError.status === 400 || loginError.status === 401)) {
      error.value = "Niepoprawna nazwa użytkownika lub hasło";
    } 
    else {
      error.value = "Coś poszło nie tak, spróbuj jeszcze raz";
    }
  } 
  finally {
    loading.value = false;
  }
}


</script>

<template>
  <div class="page">
    <form @submit.prevent="submit">
      <h1>Zaloguj się</h1>

      <input v-model="loginInput.username" placeholder="Nazwa użytkownika" autocomplete="username" :disabled="loading" />
      <input v-model="loginInput.password" type="password" placeholder="Hasło" autocomplete="current-password" :disabled="loading" />

      <p v-if="error" class="error">{{ error }}</p>

      <button :disabled="loading">{{ loading ? "Logowanie..." : "Zaloguj" }}</button>

      <p class="register">
        Nie masz konta?
        <RouterLink to="/register">Zarejestruj się</RouterLink>
      </p>
    </form>
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

.page {
  @apply flex min-h-[75vh] items-center justify-center;
}

form {
  @apply flex w-full max-w-sm flex-col gap-4 rounded-xl border border-gray-200 p-8 shadow-md;
}

h1 {
  @apply text-center text-2xl font-bold text-black;
}

input {
  @apply rounded-md border border-gray-300 px-3 py-2;
}

button {
  @apply cursor-pointer rounded-md border-0 bg-blue-400 px-3 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60;
}

.error {
  @apply text-sm text-red-600;
}

.register {
  @apply text-center text-sm text-gray-600;
}

.register a {
  @apply text-blue-400 hover:underline;
}
</style>
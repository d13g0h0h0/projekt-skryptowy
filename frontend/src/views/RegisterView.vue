<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import type { RegisterInput } from "@/api";
import { ApiError } from "@/api/client.ts";
import { useAuth } from "@/stores/auth.ts";

const router = useRouter();
const auth = useAuth();

const registerInput = ref<RegisterInput>({ username: "", email: "", password: "", role: "student" });
const pendingApproval = ref<boolean>(false);
const passwordRepeat = ref<string>("");
const fieldErrors = ref<Record<string, string[]>>({});
const generalError = ref<string>("");
const loading = ref<boolean>(false);

async function submit() {
  if (loading.value) return;

  fieldErrors.value = {};
  generalError.value = "";

  if (registerInput.value.password !== passwordRepeat.value) {
    generalError.value = "Hasła się nie zgadzają";
    return;
  }

  loading.value = true;
  try {
    const isLoggedIn = await auth.register(registerInput.value);
    if (isLoggedIn) {
      router.replace({ name: "home" });
    } else {
      pendingApproval.value = true;
    }
  } 
  catch (requestError) {
    if (requestError instanceof ApiError && requestError.status === 400 && requestError.body) {
      fieldErrors.value = requestError.body as Record<string, string[]>;
    } 
    else {
      generalError.value = "Coś poszło nie tak, spróbuj jeszcze raz";
    }
  } 
  finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="page">
    <div v-if="pendingApproval" class="notice">
      Konto nauczyciela zostało utworzone i czeka na akceptację administratora.
      Zalogujesz się, gdy zostanie zatwierdzone.
    </div>

    <form v-else @submit.prevent="submit">
      <h1>Zarejestruj się</h1>

      <input v-model="registerInput.username" placeholder="Nazwa użytkownika" autocomplete="username" :disabled="loading" />
      <p v-for="message in fieldErrors.username" :key="message" class="error">{{ message }}</p>

      <input v-model="registerInput.email" type="email" placeholder="E-mail" autocomplete="email" :disabled="loading" />
      <p v-for="message in fieldErrors.email" :key="message" class="error">{{ message }}</p>

      <input v-model="registerInput.password" type="password" placeholder="Hasło" autocomplete="new-password" :disabled="loading" />
      <p v-for="message in fieldErrors.password" :key="message" class="error">{{ message }}</p>

      <input v-model="passwordRepeat" type="password" placeholder="Powtórz hasło" autocomplete="new-password" :disabled="loading" />

      <fieldset :disabled="loading">
        <legend>Rejestruję się jako:</legend>
        <label><input v-model="registerInput.role" type="radio" value="student" /> Student</label>
        <label><input v-model="registerInput.role" type="radio" value="teacher" /> Nauczyciel</label>
      </fieldset>
      <p v-if="registerInput.role === 'teacher'" class="hint">
        Konto nauczyciela wymaga akceptacji administratora.
      </p>

      <p v-if="generalError" class="error">{{ generalError }}</p>

      <button :disabled="loading">{{ loading ? "Rejestracja..." : "Zarejestruj" }}</button>

      <p class="login">
        Masz już konto?
        <RouterLink to="/login">Zaloguj się</RouterLink>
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

input:not([type="radio"]) {
  @apply rounded-md border border-gray-300 px-3 py-2;
}

fieldset {
  @apply flex gap-4 border-0 p-0;
}

legend {
  @apply mb-2;
}

button {
  @apply cursor-pointer rounded-md border-0 bg-blue-400 px-3 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60;
}

.error {
  @apply text-sm text-red-600;
}

.hint {
  @apply text-sm text-gray-500;
}

.login {
  @apply text-center text-sm text-gray-600;
}

.login a {
  @apply text-blue-600 hover:underline;
}

.notice {
  @apply max-w-sm rounded-xl border border-yellow-400 bg-yellow-100 p-8 text-center shadow-md;
}
</style>
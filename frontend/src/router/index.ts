import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import {useAuth} from "@/stores/auth.ts";

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
  },
  {
    path: '/task/create',
    name: 'taskCreate',
    component: () => import('@/views/TaskEditView.vue'),
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/task/:id',
    name: 'task',
    component: () => import('@/views/TaskView.vue'),
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/task/:id/edit',
    name: 'taskEdit',
    component: () => import('@/views/TaskEditView.vue'),
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

/**
 * Ensures that logged-out users don't access views with `meta.requiresAuth`,
 * and that logged-in users don't get sent to `login`.
 */
router.beforeEach(async (to) => {
  const auth = useAuth();
  await auth.initialize();

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: "login", query: { redirect: to.fullPath } };
  }

  if ((to.name === "login" || to.name === "register") && auth.isLoggedIn) {
    return { name: "home" };
  }
});

export default router;
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'welcome',
    component: () => import('../views/Welcome.vue')
  }
];

export const router = createRouter({
  history: createWebHistory(),
  routes
});

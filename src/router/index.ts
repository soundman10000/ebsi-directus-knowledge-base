import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'welcome',
    component: () => import('../views/Welcome.vue')
  },
  {
    path: '/content/:id',
    name: 'content',
    component: () => import('../views/Content.vue'),
    props: true
  }
];

export const router = createRouter({
  history: createWebHistory(),
  routes
});

import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import AnalyticsView from '../views/AnalyticsView.vue'

const router = createRouter({
  history: import.meta.env.BASE_URL === '/'
    ? createWebHistory(import.meta.env.BASE_URL)
    : createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/analytics' },
    {
      path: '/analytics',
      name: 'analytics',
      component: AnalyticsView,
      meta: { title: 'Аналитика' },
    },
  ],
})

export default router

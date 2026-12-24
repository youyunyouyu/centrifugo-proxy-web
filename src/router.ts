import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/views/Dashboard.vue'),
    },
    {
      path: '/routes',
      name: 'routes-list',
      component: () => import('@/views/RoutesList.vue'),
    },
    {
      path: '/routes/new',
      name: 'route-new',
      component: () => import('@/views/RouteForm.vue'),
      props: { mode: 'new' },
    },
    {
      path: '/routes/:name/edit',
      name: 'route-edit',
      component: () => import('@/views/RouteForm.vue'),
      props: (to) => ({ mode: 'edit', routeName: String(to.params.name) }),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFound.vue'),
    },
  ],
})

export default router

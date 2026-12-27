import { createRouter, createWebHistory } from 'vue-router'

import { loadMe, me } from './api'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./pages/Dashboard.vue') },
    { path: '/sales', component: () => import('./pages/Sales.vue') },
    { path: '/orders', component: () => import('./pages/Orders.vue') },
    { path: '/orders/new', component: () => import('./pages/NewOrder.vue') },
    { path: '/orders/:id', component: () => import('./pages/Order.vue') },
    { path: '/approve', component: () => import('./pages/NewOrder.vue') },
    { path: '/products', component: () => import('./pages/Products.vue') },
    { path: '/products/:id', component: () => import('./pages/Product.vue') },
    { path: '/customers', component: () => import('./pages/Customers.vue') },
    { path: '/customers/:id', component: () => import('./pages/Customer.vue') },
    { path: '/categories', component: () => import('./pages/Categories.vue') },
    { path: '/categories/:id', component: () => import('./pages/Category.vue') },
    { path: '/team', component: () => import('./pages/Team.vue') },
    { path: '/team/invite', component: () => import('./pages/Invite.vue') },
    { path: '/password', component: () => import('./pages/Password.vue') },
    { path: '/outbox', component: () => import('./pages/Outbox.vue'), meta: { open: true } },
    { path: '/sign-in', component: () => import('./pages/SignIn.vue'), meta: { open: true, bare: true } },
    { path: '/recover', component: () => import('./pages/Recover.vue'), meta: { open: true, bare: true } },
    { path: '/invitation', component: () => import('./pages/Invitation.vue'), meta: { open: true, bare: true } },
  ],
})

let asked = false
router.beforeEach(async to => {
  if (!asked) {
    asked = true
    await loadMe()
  }
  if (!to.meta.open && !me.value) return { path: '/sign-in', query: { next: to.fullPath } }
})

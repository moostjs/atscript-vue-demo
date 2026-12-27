<script setup lang="ts">
import { usePreferredDark, useStorage } from '@vueuse/core'
import { computed, watchEffect } from 'vue'

import { me, signOut } from '../api'
import { apiDescription, repository } from '../source'

// The server says which tables this user may read; the menu follows.
const pages = [
  { to: '/sales', text: 'Sales', icon: 'i-ph:chart-line-up', table: 'OrderLineRow' },
  { to: '/orders', text: 'Orders', icon: 'i-ph:receipt', table: 'OrderRow' },
  { to: '/products', text: 'Products', icon: 'i-ph:package', table: 'Product' },
  { to: '/customers', text: 'Customers', icon: 'i-ph:storefront', table: 'Customer' },
  { to: '/categories', text: 'Categories', icon: 'i-ph:folders', table: 'Category' },
  { to: '/team', text: 'Team', icon: 'i-ph:users-three', table: 'Member' },
]
const mine = computed(() => pages.filter(page => me.value?.reads.includes(page.table)))

const system = usePreferredDark()
const theme = useStorage<'dark' | 'light' | 'system'>('theme', 'system')
const dark = computed(() => (theme.value === 'system' ? system.value : theme.value === 'dark'))
watchEffect(() => document.documentElement.classList.toggle('dark', dark.value))
</script>

<template>
  <nav class="flex flex-col gap-[0.2em] p-$s w-[14.5em] layer-0 border-r-1 shrink-0 overflow-y-auto">
    <RouterLink to="/" class="flex items-center gap-$s px-$s pt-$s pb-$m mb-$s border-b-1 no-underline text-current">
      <img src="/logo.svg" alt="" class="w-[1.7em] h-[1.7em]" />
      <span class="font-700 tracking-[-0.01em]">Teahouse</span>
    </RouterLink>
    <template v-if="me">
      <RouterLink to="/" class="nav-link" exact-active-class="nav-link-active">
        <span class="i-ph:chart-bar" /><span>Dashboard</span>
      </RouterLink>
      <RouterLink v-for="page in mine" :key="page.to" :to="page.to" class="nav-link" active-class="nav-link-active">
        <span :class="page.icon" /><span>{{ page.text }}</span>
      </RouterLink>
    </template>
    <div class="mt-$m px-$s pb-$xs text-callout text-current/60">Behind the scenes</div>
    <RouterLink to="/outbox" class="nav-link" active-class="nav-link-active">
      <span class="i-ph:envelope-simple" /><span>Outbox</span>
    </RouterLink>
    <a v-if="me" :href="apiDescription" target="_blank" class="nav-link">
      <span class="i-ph:plugs-connected" /><span>API description</span>
    </a>
    <a :href="repository" target="_blank" class="nav-link">
      <span class="i-ph:github-logo" /><span>Source code</span>
    </a>
    <div class="mt-auto pt-$s border-t-1 flex flex-col gap-[0.2em]">
      <button class="nav-link w-full text-left cursor-pointer" @click="theme = dark ? 'light' : 'dark'">
        <span :class="dark ? 'i-ph:sun' : 'i-ph:moon'" /><span>{{ dark ? 'Light' : 'Dark' }}</span>
      </button>
      <template v-if="me">
        <RouterLink to="/password" class="nav-link" active-class="nav-link-active">
          <span class="i-ph:password" /><span>Change password</span>
        </RouterLink>
        <button class="nav-link w-full text-left cursor-pointer" @click="signOut">
          <span class="i-ph:sign-out" /><span>Sign out {{ me.name }}</span>
        </button>
        <div class="px-$s pb-$xs text-callout text-current/60">{{ me.roles.join(', ') }}</div>
      </template>
      <RouterLink v-else to="/sign-in" class="nav-link"><span class="i-ph:sign-in" /><span>Sign in</span></RouterLink>
    </div>
  </nav>
</template>

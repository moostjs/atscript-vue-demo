<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { loadMe, me } from '../api'
import WorkflowForm from '../components/WorkflowForm.vue'

const route = useRoute()
const router = useRouter()

// the server makes them when its database is empty, and its roles say what each may do
const people = [
  { name: 'ann', does: 'Admin', sees: 'everything, approves large orders, invites others. Needs a code from the outbox' },
  { name: 'sam', does: 'Sales, north', sees: 'customers and orders of one region, and enters orders' },
  { name: 'wim', does: 'Warehouse', sees: 'no prices, restocks and ships' },
]
const who = computed(() => String(route.query.username ?? ''))
const as = (name: string) => router.replace({ query: { ...route.query, username: name } })

async function done() {
  await loadMe()
  // without a user the server has sent us on: "Forgot password?" ends this workflow too
  if (me.value) await router.push(typeof route.query.next === 'string' ? route.query.next : '/')
}
</script>

<template>
  <div class="min-h-screen grid place-items-center p-$l">
    <div class="w-full max-w-[860px] grid md:grid-cols-2 gap-$l items-start">
      <div class="card shadow-popup flex flex-col gap-$m">
        <div class="flex items-center gap-$m">
          <img src="/logo.svg" alt="" class="w-[2.6em] h-[2.6em]" />
          <div>
            <h1 class="page-title">Teahouse</h1>
            <p class="hint">Back office of a small tea trader</p>
          </div>
        </div>
        <WorkflowForm
          :key="who"
          path="/api/auth/trigger"
          :values="who ? { username: who } : undefined"
          name="auth/login/flow"
          submit="Sign in"
          fresh
          @finished="done"
        />
      </div>
      <div class="flex flex-col gap-$s">
        <h2 class="m-0 text-[1.15em] font-600">Try it as</h2>
        <button
          v-for="one in people"
          :key="one.name"
          class="card p-$m text-left cursor-pointer hover:border-current-hl/50 scope-primary"
          :class="{ 'border-current-hl/60': who === one.name }"
          @click="as(one.name)"
        >
          <span class="flex items-baseline gap-$s"><strong>{{ one.name }}</strong><span class="text-callout">{{ one.does }}</span></span>
          <span class="hint block">Sees {{ one.sees }}</span>
        </button>
        <p class="hint">
          The password is <code class="font-mono font-600 text-current">teahouse demo</code> for all three. Emails are
          not sent: they are in the <a href="/outbox" target="_blank" class="underline">outbox</a>.
        </p>
      </div>
    </div>
  </div>
</template>

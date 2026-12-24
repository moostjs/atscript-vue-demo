<script setup lang="ts">
import { useRouter } from 'vue-router'

import { loadMe, me } from '../api'
import WorkflowForm from '../components/WorkflowForm.vue'

const router = useRouter()

async function done(answer: { sent?: boolean }) {
  if (answer.sent) return
  await loadMe()
  if (me.value) await router.push('/')
}
</script>

<template>
  <div class="min-h-screen grid place-items-center p-$l">
    <div class="card shadow-popup w-full max-w-[430px] flex flex-col gap-$m">
      <h1 class="page-title">Welcome to the Teahouse</h1>
      <WorkflowForm path="/api/auth/trigger" name="auth/invite/start" submit="Next" @finished="done" />
      <p class="hint">
        <RouterLink to="/sign-in" class="underline">Sign in</RouterLink> ·
        <RouterLink to="/outbox" class="underline">Outbox</RouterLink>, where the emails of this demo are
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import WorkflowForm from '../components/WorkflowForm.vue'
</script>

<template>
  <div class="flex-1 overflow-y-auto">
    <div class="page-narrow">
      <h1 class="page-title">Invite someone</h1>
      <div class="card">
        <WorkflowForm path="/api/auth/trigger" name="auth/invite/start" submit="Invite" />
      </div>
      <p class="hint">
        The link goes to the <RouterLink to="/outbox" class="underline">outbox</RouterLink>. Open it in a private
        window, and choose a password there.
      </p>
    </div>
  </div>
</template>

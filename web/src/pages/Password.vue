<script setup lang="ts">
import WorkflowForm from '../components/WorkflowForm.vue'
</script>

<template>
  <div class="flex-1 overflow-y-auto">
    <div class="page-narrow">
      <h1 class="page-title">Change password</h1>
      <div class="card">
        <WorkflowForm path="/api/auth/change-password" name="auth/change-password/flow" submit="Change it" />
      </div>
    </div>
  </div>
</template>

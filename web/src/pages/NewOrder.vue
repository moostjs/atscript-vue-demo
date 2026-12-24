<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import MadeOf from '../components/MadeOf.vue'
import WorkflowForm from '../components/WorkflowForm.vue'

// This page shows a new order, and the link in the email with which an admin approves one: it is the same
// workflow, which goes on where it waits.
const approving = useRoute().path === '/approve'
const steps = ['Customer', 'Products', 'Confirm']
const context = ref<Record<string, any>>()
const step = computed(() => context.value?.step ?? 1)
</script>

<template>
  <div class="flex-1 overflow-y-auto">
    <div class="page-narrow">
      <div>
        <h1 class="page-title">{{ approving ? 'Approve an order' : 'New order' }}</h1>
        <MadeOf page="newOrder" />
      </div>
      <ol v-if="!approving" class="flex gap-$m list-none p-0 m-0 text-callout">
        <li
          v-for="(name, i) in steps"
          :key="name"
          class="flex-1 border-t-2 pt-$xs scope-primary"
          :class="i < step ? 'border-current-hl text-current' : 'text-current/60'"
          :aria-current="i + 1 === step ? 'step' : undefined"
        >
          {{ i + 1 }}. {{ name }}
        </li>
      </ol>
      <p v-if="context?.customer" class="hint">
        For {{ context.customer }}<template v-if="context.enteredBy">, entered by {{ context.enteredBy }}</template>
      </p>
      <div class="card">
        <WorkflowForm path="/api/workflows" name="orders/new" :fresh="!approving" @form="context = $event">
          <template v-if="context?.needsApproval" #finished>
            <p class="m-0 font-600">Sent to an admin for approval</p>
            <p class="hint mt-$s">
              The order waits for up to three days. In this demo the email is in the
              <RouterLink to="/outbox" class="underline">outbox</RouterLink>: sign in as ann and open its link.
            </p>
          </template>
        </WorkflowForm>
      </div>
    </div>
  </div>
</template>

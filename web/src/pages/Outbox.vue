<script setup lang="ts">
import { ref } from 'vue'

import MadeOf from '../components/MadeOf.vue'

const emails = ref<{ to: string; subject: string; text: string; link: string | null; sentAt: number }[]>()
fetch('/api/outbox')
  .then(answer => answer.json())
  .then(all => (emails.value = all))
</script>

<template>
  <div class="flex-1 overflow-y-auto">
    <div class="page-narrow">
      <div>
        <h1 class="page-title">Outbox</h1>
        <MadeOf page="outbox" />
      </div>
      <p class="hint">
        This demo sends no emails: they are shown here, to everyone. Forget a password, invite someone or enter an order
        over €&nbsp;500, and look again.
      </p>
      <p v-if="emails?.length === 0" class="card text-center text-current/70">No emails yet</p>
      <article v-for="mail in emails" :key="mail.sentAt" class="card flex flex-col gap-$xs">
        <div class="flex justify-between gap-$m text-callout text-current/70">
          <span>To {{ mail.to }}</span><time>{{ new Date(mail.sentAt).toLocaleTimeString() }}</time>
        </div>
        <strong>{{ mail.subject }}</strong>
        <p v-if="mail.text" class="m-0">{{ mail.text }}</p>
        <a v-if="mail.link" :href="mail.link" class="underline scope-primary text-current-hl">Open the link</a>
      </article>
    </div>
  </div>
</template>

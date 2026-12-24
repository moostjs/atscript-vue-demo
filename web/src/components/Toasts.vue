<script setup lang="ts">
import { toasts } from '../toasts'
</script>

<template>
  <div class="fixed bottom-4 right-4 flex flex-col gap-$xs z-50" role="status">
    <div
      v-for="one in toasts"
      :key="one.id"
      class="layer-0 px-$m py-$s rounded-r2 shadow-popup flex items-center gap-$s border-1"
      :class="one.ok ? 'scope-good' : 'scope-error'"
    >
      <span :class="one.ok ? 'i-ph:check-circle' : 'i-ph:warning-circle'" class="text-current-hl text-[1.25em]" />
      <span class="text-current">{{ one.text }}</span>
    </div>
  </div>
</template>

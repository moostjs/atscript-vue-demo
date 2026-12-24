<script setup lang="ts">
import { files, repository, type PageName } from '../source'

/** Which files of the repository a page is made of: for whoever wants to read on. */
defineProps<{ page: PageName }>()
</script>

<template>
  <p class="hint flex flex-wrap gap-x-$s">
    <span>Made of</span>
    <a v-for="file in files[page]" :key="file" :href="`${repository}/blob/main/${file}`" target="_blank" class="font-mono underline decoration-current/30">
      {{ file.split('/').pop() }}
    </a>
  </p>
</template>

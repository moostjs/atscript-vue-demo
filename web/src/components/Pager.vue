<script setup lang="ts">
import { useTableContext } from '@atscript/vue-table'
import { computed } from 'vue'

const { state } = useTableContext()
const page = computed(() => state.pagination.value.page)
const pages = computed(() => Math.max(1, Math.ceil(state.totalCount.value / state.pagination.value.itemsPerPage)))
const go = (to: number) => (state.pagination.value = { ...state.pagination.value, page: to })
</script>

<template>
  <div v-if="pages > 1" class="flex items-center justify-center gap-$m pb-$m text-callout">
    <button class="as-page-toolbar-btn" :disabled="page === 1" @click="go(page - 1)">
      <span class="i-ph:caret-left" /><span>Previous</span>
    </button>
    <span>Page {{ page }} of {{ pages }}</span>
    <button class="as-page-toolbar-btn" :disabled="page === pages" @click="go(page + 1)">
      <span>Next</span><span class="i-ph:caret-right" />
    </button>
  </div>
</template>

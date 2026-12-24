<script setup lang="ts">
import TablePage from '../components/TablePage.vue'
</script>

<template>
  <TablePage title="Categories" url="/api/categories" :filters="[]" made-of="categories" remove>
    <template #actions="{ crud }">
      <RouterLink v-if="crud?.insert" to="/categories/new" class="c8-filled scope-primary h-fingertip-m px-$m rounded-base font-600 inline-flex items-center gap-$xs no-underline">
        <span class="i-ph:plus" />New
      </RouterLink>
    </template>
  </TablePage>
</template>

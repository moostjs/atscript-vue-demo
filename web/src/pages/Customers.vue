<script setup lang="ts">
import TablePage from '../components/TablePage.vue'
</script>

<template>
  <TablePage title="Customers" url="/api/customers" :filters="['region', 'address.country']" made-of="customers" remove>
    <template #actions="{ crud }">
      <RouterLink v-if="crud?.insert" to="/customers/new" class="c8-filled scope-primary h-fingertip-m px-$m rounded-base font-600 inline-flex items-center gap-$xs no-underline">
        <span class="i-ph:plus" />New
      </RouterLink>
    </template>
  </TablePage>
</template>

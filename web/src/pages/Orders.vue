<script setup lang="ts">
import { me } from '../api'
import TablePage from '../components/TablePage.vue'
</script>

<template>
  <TablePage
    title="Orders"
    url="/api/orders"
    newest="createdAt"
    :filters="['status', 'customerName', 'createdAt']"
    made-of="orders"
  >
    <template v-if="me?.orders" #actions>
      <RouterLink to="/orders/new" class="c8-filled scope-primary h-fingertip-m px-$m rounded-base font-600 inline-flex items-center gap-$xs no-underline">
        <span class="i-ph:plus" />New order
      </RouterLink>
    </template>
  </TablePage>
</template>

<script setup lang="ts">
import { AsTable, AsTableRoot, createDefaultCellTypes } from '@atscript/vue-table'
import { ref } from 'vue'
import { useRoute } from 'vue-router'

import { clientOf } from '../api'
import MadeOf from '../components/MadeOf.vue'

const id = Number(useRoute().params.id)
const types = createDefaultCellTypes()
const order = ref<Record<string, any> | null>()
const euro = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' })
clientOf('/api/orders')
  .one(id as never)
  .then(row => (order.value = row as any))
</script>

<template>
  <div class="flex-1 overflow-y-auto">
    <div class="page-narrow max-w-[860px]">
      <RouterLink to="/orders" class="hint no-underline"><span class="i-ph:arrow-left inline-block align-middle mr-$xs" />Orders</RouterLink>
      <p v-if="order === null">There is no such order, or it is not for you to see.</p>
      <template v-if="order">
        <div>
          <h1 class="page-title">Order {{ id }}</h1>
          <MadeOf page="order" />
        </div>
        <dl class="card grid grid-cols-[auto_1fr] gap-x-$l gap-y-$xs m-0">
          <dt class="text-current/70">Customer</dt>
          <dd class="m-0">{{ order.customerName }}</dd>
          <dt class="text-current/70">Status</dt>
          <dd class="m-0">{{ order.status }}</dd>
          <template v-if="order.total">
            <dt class="text-current/70">Total</dt>
            <dd class="m-0">{{ euro.format(Number(order.total)) }}</dd>
          </template>
          <dt class="text-current/70">Entered</dt>
          <dd class="m-0">{{ new Date(order.createdAt).toLocaleString() }} by {{ order.enteredBy }}</dd>
          <template v-if="order.approvedBy">
            <dt class="text-current/70">Approved by</dt>
            <dd class="m-0">{{ order.approvedBy }}</dd>
          </template>
        </dl>
        <!-- another table, of which this page asks only for the rows of the order -->
        <AsTableRoot
          url="/api/order-lines"
          :types="types"
          :force-filters="{ orderId: id }"
          :limit="50"
          :preset="{
            url: '/api/presets',
            tableKey: 'order-lines',
            systemPresets: [
              { id: 'standard', label: 'Standard', content: { columns: { columnNames: ['product', 'category', 'quantity', 'price', 'amount'] } } },
            ],
          }"
        >
          <div class="border-1 rounded-r2 layer-0 overflow-hidden"><AsTable :column-menu="{}" /></div>
        </AsTableRoot>
      </template>
    </div>
  </div>
</template>

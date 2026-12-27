<script setup lang="ts">
import { AsChart, AsKpis, AsTableRoot, type GroupingTotal, type KpiTile, type TableGroupingInput } from '@atscript/vue-table'
import { ref } from 'vue'

import { clientOf, me } from '../api'
import MadeOf from '../components/MadeOf.vue'

const plain = new Intl.NumberFormat()
const counts = ref<{ label: string; value: string; to: string }[]>([])

async function count() {
  const of = (url: string, filter: object) => clientOf(url).count({ filter } as never)
  const [open, low] = await Promise.all([of('/api/orders', { status: 'open' }), of('/api/products', { stock: { $lt: 40 } })])
  counts.value = [
    { label: 'Open orders', value: plain.format(open), to: '/orders?status=open' },
    { label: 'Products below 40 packs', value: plain.format(low), to: '/products?stock<40' },
  ]
}
void count()

// The database adds up. A warehouse worker has no amounts: the server says so, and the tile is not there.
const tiles: KpiTile[] = [
  { total: 'amount', label: 'Sales', better: 'more' },
  { total: 'quantity', label: 'Packs sold', better: 'more' },
]
const grouping: TableGroupingInput = { totals: [{ fn: 'sum', field: 'amount' }, { fn: 'sum', field: 'quantity' }] }
const twelveMonths = { createdAt: [{ type: 'bw' as const, value: ['month-11', 'month'] }] }
// a click on a tile chooses what the charts show
const total = ref<string | GroupingTotal>()
</script>

<template>
  <div class="flex-1 overflow-y-auto">
    <div class="page-wide">
      <div>
        <h1 class="page-title">Good day, {{ me?.name }}</h1>
        <MadeOf page="dashboard" />
      </div>
      <div class="grid sm:grid-cols-2 gap-$m">
        <RouterLink v-for="one in counts" :key="one.label" :to="one.to" class="card p-$m no-underline text-current">
          <div class="text-callout text-current/70">{{ one.label }}</div>
          <div class="mt-$xs text-[2em] leading-none font-600">{{ one.value }}</div>
        </RouterLink>
      </div>
      <AsTableRoot
        url="/api/order-lines"
        :grouping="grouping"
        :filters="twelveMonths"
        :force-filters="{ status: { $ne: 'cancelled' } }"
        :query-rows="false"
      >
        <div class="flex flex-col gap-$m">
          <AsKpis v-model:total="total" compare="year" :tiles="tiles" />
          <div class="grid md:grid-cols-2 gap-$m">
            <AsChart by="createdAt" :total="total" />
            <AsChart by="category" :total="total" />
          </div>
        </div>
      </AsTableRoot>
    </div>
  </div>
</template>

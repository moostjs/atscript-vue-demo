<script setup lang="ts">
import { computed, ref } from 'vue'

import { clientOf, me } from '../api'
import MadeOf from '../components/MadeOf.vue'

const lines = clientOf('/api/order-lines')
const euro = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const plain = new Intl.NumberFormat()

const tiles = ref<{ label: string; value: string; to: string }[]>([])
const bars = ref<{ name: string; value: number }[]>([])
const money = ref(true)
const most = computed(() => Math.max(1, ...bars.value.map(bar => bar.value)))
const show = (value: number) => (money.value ? euro.format(value) : `${plain.format(value)} packs`)

async function load() {
  // a warehouse worker has no amounts: the server says so, and the page counts packs instead
  const meta = await lines.meta()
  money.value = 'amount' in meta.fields
  const what = money.value ? 'amount' : 'quantity'

  // the database adds up: one row comes back for each category
  const totals = (await lines.aggregate({
    filter: { status: { $ne: 'cancelled' } },
    controls: { $groupBy: ['category'], $select: ['category', { $fn: 'sum', $field: what, $as: 'total' }], $sort: { total: -1 } },
  } as never)) as { category: string; total: string | number }[]
  bars.value = totals.map(row => ({ name: row.category, value: Number(row.total) }))

  const orders = clientOf('/api/orders')
  const [open, shipped] = await Promise.all(
    ['open', 'shipped'].map(status => orders.count({ filter: { status } } as never))
  )
  const low = await clientOf('/api/products').count({ filter: { stock: { $lt: 40 } } } as never)
  tiles.value = [
    { label: 'Open orders', value: plain.format(open!), to: '/orders?status=open' },
    { label: 'Shipped orders', value: plain.format(shipped!), to: '/orders?status=shipped' },
    { label: 'Products below 40 packs', value: plain.format(low), to: '/products?stock<40' },
  ]
}
void load()
</script>

<template>
  <div class="flex-1 overflow-y-auto">
    <div class="page-narrow max-w-[860px]">
      <div>
        <h1 class="page-title">Good day, {{ me?.name }}</h1>
        <MadeOf page="dashboard" />
      </div>
      <div class="grid sm:grid-cols-3 gap-$m">
        <RouterLink v-for="tile in tiles" :key="tile.label" :to="tile.to" class="card p-$m no-underline text-current">
          <div class="text-callout text-current/70">{{ tile.label }}</div>
          <div class="text-[2em] font-600">{{ tile.value }}</div>
        </RouterLink>
      </div>
      <section v-if="bars.length" class="card">
        <h2 class="m-0 mb-$m text-[1.1em] font-600">{{ money ? 'Sales' : 'Packs sold' }} by category</h2>
        <table class="w-full border-collapse">
          <tbody>
            <tr v-for="bar in bars" :key="bar.name" class="bar" :title="`${bar.name}: ${show(bar.value)}`">
              <th scope="row" class="text-left font-400 pr-$m py-$xs w-[1%] whitespace-nowrap">{{ bar.name }}</th>
              <td class="py-$xs">
                <span class="flex items-center gap-$s">
                  <span class="fill" :style="{ width: `calc((100% - 6em) * ${bar.value / most})` }" />
                  <span class="whitespace-nowrap">{{ show(bar.value) }}</span>
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>
</template>

<style scoped>
.fill {
  height: 18px;
  border-radius: 0 4px 4px 0;
  background: #2a78d6;
}
.bar:hover .fill {
  filter: brightness(1.12);
}
:global(.dark .fill) {
  background: #3987e5;
}
</style>

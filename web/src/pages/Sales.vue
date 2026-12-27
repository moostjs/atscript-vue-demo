<script setup lang="ts">
import {
  AsAnalyticalTable,
  AsChart,
  AsExportButton,
  AsFilters,
  AsKpis,
  AsTableRoot,
  useTableUrlQuery,
  type GroupingTotal,
  type KpiTile,
  type TableGroupingInput,
} from '@atscript/vue-table'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import MadeOf from '../components/MadeOf.vue'

// Tiles, charts and groups stand in one table, so they all follow its filters. The server adds up only what
// this user may see: sam gets the sales of the north, and wim packs without amounts.
const tiles: KpiTile[] = [
  { total: 'amount', label: 'Sales', better: 'more' },
  { total: 'quantity', label: 'Packs sold', better: 'more' },
]
const grouping: TableGroupingInput = {
  by: ['category', 'region', 'createdAt'],
  totals: [{ fn: 'sum', field: 'amount' }, { fn: 'sum', field: 'quantity' }],
}
const twelveMonths = { createdAt: [{ type: 'bw' as const, value: ['month-11', 'month'] }] }
const total = ref<string | GroupingTotal>()
// groups and filters are in the address, so that a link shows the same
const query = useTableUrlQuery(useRoute(), useRouter())
</script>

<template>
  <div class="flex-1 overflow-y-auto">
    <AsTableRoot
      v-model:url-query="query"
      url="/api/order-lines"
      :grouping="grouping"
      :filters="twelveMonths"
      :filter-fields="['createdAt', 'category', 'product', 'customer']"
      :force-filters="{ status: { $ne: 'cancelled' } }"
      :query-rows="false"
    >
      <div class="page-wide">
        <div class="flex flex-wrap items-start justify-between gap-$m">
          <div>
            <h1 class="page-title">Sales</h1>
            <MadeOf page="sales" />
          </div>
          <AsExportButton format="xlsx" filename="sales" totals filters />
        </div>
        <div class="flex flex-wrap gap-$s"><AsFilters /></div>
        <AsKpis v-model:total="total" compare="year" :tiles="tiles" />
        <div class="grid md:grid-cols-2 gap-$m">
          <AsChart by="createdAt" :total="total" />
          <AsChart by="product" :total="total" :limit="8" />
        </div>
        <AsAnalyticalTable label="Sales by group" />
      </div>
    </AsTableRoot>
  </div>
</template>

<script setup lang="ts">
import {
  AsAnalyticalTable,
  AsChart,
  AsExportButton,
  AsFilters,
  AsKpis,
  AsPresetPicker,
  AsTableRoot,
  STANDARD_PRESET_ID,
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
// Saved views keep the filters, the groups and the choice in the second chart. These two are there for everybody.
const filters = ['createdAt', 'category', 'product', 'customer']
const preset = {
  url: '/api/presets',
  tableKey: 'sales',
  systemPresets: [
    { id: STANDARD_PRESET_ID, label: 'Last 12 months', content: { filters, filterOps: twelveMonths, grouping } },
    {
      id: 'customers',
      label: 'By customer',
      content: { filters, filterOps: twelveMonths, grouping: { ...grouping, by: ['customer', 'product'] }, charts: { top: { by: 'customer' } } },
    },
  ],
}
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
      :filter-fields="filters"
      :preset="preset"
      :force-filters="{ status: { $ne: 'cancelled' } }"
      :query-rows="false"
    >
      <div class="page-wide">
        <div class="flex flex-wrap items-start justify-between gap-$m">
          <div>
            <h1 class="page-title">Sales</h1>
            <MadeOf page="sales" />
          </div>
          <div class="flex flex-wrap items-center gap-$s">
            <AsPresetPicker />
            <AsExportButton format="xlsx" filename="sales" totals filters />
          </div>
        </div>
        <div class="flex flex-wrap gap-$s"><AsFilters /></div>
        <AsKpis v-model:total="total" compare="year" :tiles="tiles" />
        <div class="grid md:grid-cols-2 gap-$m">
          <AsChart by="createdAt" :total="total" />
          <AsChart name="top" by="product" :by-choices="['product', 'category', 'customer', 'region']" :total="total" :limit="8" />
        </div>
        <AsAnalyticalTable label="Sales by group" />
      </div>
    </AsTableRoot>
  </div>
</template>

<script setup lang="ts">
import { AsTable, AsTableRoot, createDefaultCellTypes, useTableUrlQuery, type ActionResult } from '@atscript/vue-table'
import { useRoute, useRouter } from 'vue-router'

import { toast } from '../toasts'
import type { PageName } from '../source'
import MadeOf from './MadeOf.vue'
import Pager from './Pager.vue'
import StatusCell from './StatusCell.vue'
import TableToolbar from './TableToolbar.vue'

/**
 * A whole page for any table. It knows only the address: columns, labels, filters and buttons come from the
 * server, and are those this user has.
 */
const props = defineProps<{ title: string; url: string; madeOf: PageName; filters?: string[]; newest?: string; remove?: boolean }>()

const types = createDefaultCellTypes()
const components = { status: StatusCell }
// filters, sorting and page are in the address, so that a link shows the same
const query = useTableUrlQuery(useRoute(), useRouter())
const preset = {
  url: '/api/presets',
  tableKey: props.url,
  systemPresets: [
    {
      id: 'standard',
      label: 'Standard',
      content: { filters: props.filters ?? [], sorters: props.newest ? [{ field: props.newest, direction: 'desc' as const }] : [] },
    },
  ],
}

function onAction(action: { label?: string; name: string }, _ids: unknown[], result: ActionResult) {
  if (result.ok) {
    if (result.kind !== 'navigate') toast(true, `${action.label ?? action.name}: done`)
  } else {
    toast(false, result.error.message)
  }
}
</script>

<template>
  <AsTableRoot
    v-model:url-query="query"
    :url="url"
    :types="types"
    :components="components"
    :preset="preset"
    :limit="25"
    refresh-on-action
    @action="onAction"
  >
    <template #default="{ tableDef }">
      <TableToolbar :title="title" :searchable="tableDef?.searchable">
        <template #files><MadeOf :page="madeOf" /></template>
        <template #actions><slot name="actions" :crud="tableDef?.crud" /></template>
      </TableToolbar>
      <div class="flex flex-col flex-1 mx-$l mb-$m min-h-0 min-w-0 border-1 rounded-r2 layer-0 overflow-hidden">
        <AsTable
          sticky-header
          :row-delete="remove && !!tableDef?.crud?.remove"
          row-actions-column="first"
          :column-menu="{ sort: true, filters: true, hide: true, resetWidth: true }"
        />
      </div>
      <Pager />
    </template>
  </AsTableRoot>
</template>

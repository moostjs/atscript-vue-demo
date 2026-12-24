<script setup lang="ts">
import type { ColumnDef } from '@atscript/ui'
import { getCellValue, useCellText } from '@atscript/vue-table'
import { computed } from 'vue'

/** A cell of its own: a model asks for it with @ui.table.component 'status'. */
const props = defineProps<{ row: Record<string, unknown>; column: ColumnDef }>()

const { cellText } = useCellText()
const text = computed(() => cellText(props.row, props.column))
const scope = computed(
  () =>
    ({ open: 'scope-warn', shipped: 'scope-good', cancelled: 'scope-error' })[
      String(getCellValue(props.row, props.column.path))
    ] ?? 'scope-neutral'
)
</script>

<template>
  <td><span class="as-status-badge" :class="scope">{{ text }}</span></td>
</template>

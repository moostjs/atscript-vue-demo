<script setup lang="ts">
import { AsFilters, AsPresetPicker, AsTableActions, useTableContext } from '@atscript/vue-table'

defineProps<{ title: string; searchable?: boolean }>()

const { state } = useTableContext()
</script>

<template>
  <header class="as-page-header">
    <div class="as-page-header-titles">
      <h1 class="as-page-header-title">{{ title }}</h1>
      <slot name="files" />
    </div>
    <div class="as-page-header-actions">
      <AsPresetPicker />
      <AsTableActions />
      <div class="as-page-toolbar-island">
        <button class="as-page-toolbar-island-btn" title="Columns" @click="state.showConfigDialog('columns')">
          <span class="i-as-columns" />
        </button>
        <button class="as-page-toolbar-island-btn" title="Filters" @click="state.showConfigDialog('filters')">
          <span class="i-as-filter" />
        </button>
        <button class="as-page-toolbar-island-btn" title="Sorting" @click="state.showConfigDialog('sorters')">
          <span class="i-as-sorters" />
        </button>
      </div>
      <slot name="actions" />
    </div>
  </header>
  <div class="as-page-toolbar">
    <div class="as-page-search">
      <template v-if="searchable">
        <span class="as-page-search-icon i-ph:magnifying-glass" />
        <input
          type="search"
          class="as-page-search-input"
          placeholder="Search"
          aria-label="Search"
          :value="state.searchTerm.value"
          @input="state.searchTerm.value = ($event.target as HTMLInputElement).value"
        />
      </template>
    </div>
    <div class="as-page-toolbar-right">
      <span class="as-page-pill">
        <strong class="as-page-pill-strong">{{ state.totalCount.value }}</strong> in all
      </span>
    </div>
    <div class="as-page-filters-row"><AsFilters /></div>
  </div>
</template>

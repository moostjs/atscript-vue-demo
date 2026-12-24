<script setup lang="ts">
import { useRoute } from 'vue-router'

import RecordPage from '../components/RecordPage.vue'

const id = String(useRoute().params.id)
</script>

<template>
  <RecordPage :id="id" :title="id === 'new' ? 'New product' : `Product ${id}`" url="/api/products" back="/products" made-of="product" />
</template>

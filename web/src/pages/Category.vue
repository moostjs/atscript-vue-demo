<script setup lang="ts">
import { useRoute } from 'vue-router'

import RecordPage from '../components/RecordPage.vue'

const id = String(useRoute().params.id)
</script>

<template>
  <RecordPage :id="id" :title="id === 'new' ? 'New category' : `Category ${id}`" url="/api/categories" back="/categories" made-of="categories" />
</template>

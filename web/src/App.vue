<script setup lang="ts">
import { useRoute } from 'vue-router'

import Sidebar from './components/Sidebar.vue'
import Toasts from './components/Toasts.vue'

const route = useRoute()
</script>

<template>
  <div v-if="route.meta.bare" class="min-h-screen layer-1"><RouterView /></div>
  <div v-else class="flex h-screen overflow-hidden layer-1">
    <Sidebar />
    <main class="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden"><RouterView :key="route.path" /></main>
  </div>
  <Toasts />
</template>

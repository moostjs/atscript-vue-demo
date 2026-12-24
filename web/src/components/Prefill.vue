<script setup lang="ts">
/** Puts values into a form that has just come from the server. */
const props = defineProps<{ data: Record<string, unknown>; values: Record<string, unknown> }>()
Object.assign(props.data, props.values)
</script>

<template><slot /></template>

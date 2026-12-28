<script setup lang="ts">
import { withBase } from 'vitepress'

const props = defineProps<{
  file: string
  label?: string
}>()
</script>

<template>
  <a :href="withBase(`/downloads/${props.file}`)" :download="props.file">
    {{ props.label || props.file }}
  </a>
</template>

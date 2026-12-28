<script setup lang="ts">
import { withBase } from 'vitepress'

const props = withDefaults(
  defineProps<{
    file: string
    label?: string
    button?: boolean
  }>(),
  { button: false }
)
</script>

<template>
  <a
    :href="withBase(`/downloads/${props.file}`)"
    :download="props.file"
    :class="props.button ? 'gb-dl-btn' : 'gb-dl-link'"
  >
    <svg class="gb-dl-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
    <span>{{ props.label || props.file }}</span>
  </a>
</template>

<style scoped>
.gb-dl-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-weight: 600;
}

.gb-dl-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none !important;
  color: var(--vp-c-brand-1) !important;
  background: var(--vp-c-brand-soft);
  border: 1px solid rgba(56, 189, 248, 0.28);
  transition: transform 0.14s ease, background-color 0.14s ease;
}

.gb-dl-btn:hover {
  transform: translateY(-1px);
  border-color: var(--vp-c-brand-1);
}

.gb-dl-ico {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}
</style>

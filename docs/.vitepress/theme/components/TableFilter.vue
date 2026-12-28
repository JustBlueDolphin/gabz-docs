<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue'

const props = withDefaults(
  defineProps<{
    placeholder?: string
  }>(),
  {
    placeholder: 'Filter table...'
  }
)

const query = ref('')
const root = ref<HTMLElement | null>(null)
const totalRows = ref(0)
const visibleRows = ref(0)
const copiedText = ref('')
let copiedTimer: ReturnType<typeof setTimeout> | null = null

function applyFilter() {
  if (!root.value) return
  const q = query.value.trim().toLowerCase()
  const tables = Array.from(root.value.querySelectorAll('table'))
  let total = 0
  let visible = 0

  for (const table of tables) {
    const rows = Array.from(table.querySelectorAll('tbody tr'))
    let tableVisible = 0
    for (const row of rows) {
      total++
      const text = (row.textContent || '').toLowerCase()
      const show = !q || text.includes(q)
      ;(row as HTMLElement).style.display = show ? '' : 'none'
      if (show) {
        visible++
        tableVisible++
      }
    }

    // Hide the table (and its preceding heading / hr / callout if multi-section) when 0 matches
    if (tables.length > 1) {
      ;(table as HTMLElement).style.display = tableVisible > 0 ? '' : 'none'
      let prev = table.previousElementSibling as HTMLElement | null
      while (prev && !prev.matches('table') && !prev.classList.contains('tf-bar')) {
        if (prev.matches('h2, h3, hr, .custom-block')) {
          prev.style.display = tableVisible > 0 ? '' : 'none'
          if (prev.matches('h2')) break
        }
        prev = prev.previousElementSibling as HTMLElement | null
      }
    }
  }

  totalRows.value = total
  visibleRows.value = visible
}

function handleClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target) return
  const code = target.closest('td code') as HTMLElement | null
  if (!code) return
  const text = (code.textContent || '').trim()
  if (!text) return

  navigator.clipboard?.writeText(text).then(() => {
    copiedText.value = text
    code.classList.add('tf-copied')
    setTimeout(() => code.classList.remove('tf-copied'), 900)
    if (copiedTimer) clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copiedText.value = ''
    }, 1600)
  })
}

onMounted(() => {
  nextTick(() => {
    applyFilter()
    if (root.value) {
      root.value.querySelectorAll('td code').forEach((el) => {
        ;(el as HTMLElement).title = 'Click to copy'
      })
    }
  })
})

watch(query, () => applyFilter())
</script>

<template>
  <div ref="root" class="tf-wrap" @click="handleClick">
    <div class="tf-bar">
      <input
        v-model="query"
        type="search"
        class="tf-input"
        :placeholder="props.placeholder"
        aria-label="Filter table rows"
      />
      <span class="tf-count">
        <template v-if="query.trim()">
          {{ visibleRows }} / {{ totalRows }}
        </template>
        <template v-else>
          {{ totalRows }} items
        </template>
      </span>
      <span v-if="copiedText" class="tf-toast" role="status">
        Copied <code>{{ copiedText }}</code>
      </span>
    </div>
    <slot />
    <p v-if="query.trim() && visibleRows === 0" class="tf-empty">
      No matches for "<strong>{{ query }}</strong>".
    </p>
  </div>
</template>

<style scoped>
.tf-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 16px 0 12px;
}

.tf-input {
  flex: 1 1 260px;
  padding: 8px 12px;
  font-size: 14px;
  line-height: 1.4;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.tf-input:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.tf-count {
  font-size: 13px;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

.tf-toast {
  font-size: 12px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  padding: 3px 9px;
  border-radius: 999px;
}

.tf-empty {
  color: var(--vp-c-text-2);
  font-size: 14px;
  margin: 16px 0;
}

.tf-wrap :deep(td code) {
  cursor: pointer;
  transition: background-color 0.15s, color 0.15s;
}

.tf-wrap :deep(td code:hover) {
  background-color: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.tf-wrap :deep(td code.tf-copied) {
  background-color: var(--vp-c-brand-1);
  color: #fff;
}
</style>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'

interface SectionChip {
  id: string
  label: string
  count: number
}

const props = withDefaults(
  defineProps<{
    placeholder?: string
    sectionChips?: boolean
    copyPrefix?: string
    copyPrefixLabel?: string
  }>(),
  {
    placeholder: 'Filter table...',
    sectionChips: false,
    copyPrefix: '',
    copyPrefixLabel: ''
  }
)

const query = ref('')
const activeSection = ref('All')
const usePrefix = ref(false)
const root = ref<HTMLElement | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)
const totalRows = ref(0)
const visibleRows = ref(0)
const sections = ref<SectionChip[]>([])
const copiedText = ref('')
let copiedTimer: ReturnType<typeof setTimeout> | null = null

function getSectionHeadingForTable(table: Element): HTMLElement | null {
  let prev = table.previousElementSibling as HTMLElement | null
  while (prev && !prev.matches('table') && !prev.classList.contains('tf-toolbar')) {
    if (prev.matches('h2')) return prev
    prev = prev.previousElementSibling as HTMLElement | null
  }
  return null
}

function headingLabel(h: HTMLElement): string {
  return (h.textContent || '').replace(/#$/, '').trim()
}

function discoverSections() {
  if (!root.value || !props.sectionChips) {
    sections.value = []
    return
  }
  const tables = Array.from(root.value.querySelectorAll('table'))
  const list: SectionChip[] = []
  for (const table of tables) {
    const h2 = getSectionHeadingForTable(table)
    if (!h2) continue
    const label = headingLabel(h2)
    const count = table.querySelectorAll('tbody tr').length
    list.push({ id: h2.id || label, label, count })
  }
  sections.value = list
}

function applyFilter() {
  if (!root.value) return
  const q = query.value.trim().toLowerCase()
  const tables = Array.from(root.value.querySelectorAll('table'))
  let total = 0
  let visible = 0

  for (const table of tables) {
    const h2 = getSectionHeadingForTable(table)
    const secLabel = h2 ? headingLabel(h2) : ''
    const sectionAllowed =
      !props.sectionChips || activeSection.value === 'All' || secLabel === activeSection.value

    const rows = Array.from(table.querySelectorAll('tbody tr'))
    let tableVisible = 0
    for (const row of rows) {
      total++
      const text = (row.textContent || '').toLowerCase()
      const show = sectionAllowed && (!q || text.includes(q))
      ;(row as HTMLElement).style.display = show ? '' : 'none'
      if (show) {
        visible++
        tableVisible++
      }
    }

    if (tables.length > 1) {
      ;(table as HTMLElement).style.display = tableVisible > 0 ? '' : 'none'
      let prev = table.previousElementSibling as HTMLElement | null
      while (prev && !prev.matches('table') && !prev.classList.contains('tf-toolbar')) {
        if (prev.matches('h2, h3, hr, .custom-block, p')) {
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
  const raw = (code.textContent || '').trim()
  if (!raw) return

  const text =
    usePrefix.value && props.copyPrefix && !raw.startsWith('/')
      ? `${props.copyPrefix}${raw}`
      : raw

  navigator.clipboard?.writeText(text).then(() => {
    copiedText.value = text
    code.classList.add('tf-copied')
    setTimeout(() => code.classList.remove('tf-copied'), 900)
    if (copiedTimer) clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copiedText.value = ''
    }, 1800)
  })
}

function onKeyDown(e: KeyboardEvent) {
  if (
    e.key === '/' &&
    document.activeElement?.tagName !== 'INPUT' &&
    document.activeElement?.tagName !== 'TEXTAREA'
  ) {
    e.preventDefault()
    inputEl.value?.focus()
  }
}

onMounted(() => {
  nextTick(() => {
    discoverSections()
    applyFilter()
    if (root.value) {
      root.value.querySelectorAll('td code').forEach((el) => {
        ;(el as HTMLElement).title = 'Click to copy'
      })
    }
  })
  window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
})

watch([query, activeSection], () => applyFilter())
</script>

<template>
  <div ref="root" class="tf-wrap" @click="handleClick">
    <div class="tf-toolbar">
      <div class="tf-bar">
        <div class="tf-input-wrap">
          <svg class="tf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref="inputEl"
            v-model="query"
            type="search"
            class="tf-input"
            :placeholder="props.placeholder"
            aria-label="Filter table rows"
          />
          <button
            v-if="query"
            type="button"
            class="tf-clear"
            aria-label="Clear search"
            @click="query = ''"
          >
            ✕
          </button>
          <kbd v-else class="tf-slash">/</kbd>
        </div>

        <label v-if="props.copyPrefix" class="tf-prefix-toggle" title="Toggle copy format when clicking any code">
          <input v-model="usePrefix" type="checkbox" />
          <span>{{ props.copyPrefixLabel || `Copy with "${props.copyPrefix}"` }}</span>
        </label>

        <span class="tf-count">
          <template v-if="query.trim() || activeSection !== 'All'">
            <strong>{{ visibleRows }}</strong> / {{ totalRows }}
          </template>
          <template v-else>
            <strong>{{ totalRows }}</strong> items
          </template>
        </span>
      </div>

      <div v-if="sections.length > 1" class="tf-chips">
        <button
          type="button"
          class="tf-chip"
          :class="{ active: activeSection === 'All' }"
          @click="activeSection = 'All'"
        >
          All <span class="tf-chip-n">{{ totalRows }}</span>
        </button>
        <button
          v-for="sec in sections"
          :key="sec.id"
          type="button"
          class="tf-chip"
          :class="{ active: activeSection === sec.label }"
          @click="activeSection = sec.label"
        >
          {{ sec.label }} <span class="tf-chip-n">{{ sec.count }}</span>
        </button>
      </div>

      <div v-if="copiedText" class="tf-toast" role="status">
        Copied <code>{{ copiedText }}</code> to clipboard
      </div>
    </div>

    <slot />

    <p v-if="(query.trim() || activeSection !== 'All') && visibleRows === 0" class="tf-empty">
      No matches for "<strong>{{ query }}</strong>"
      <template v-if="activeSection !== 'All'"> in {{ activeSection }}</template>.
      <button type="button" class="tf-reset-btn" @click="query = ''; activeSection = 'All'">
        Reset filters
      </button>
    </p>
  </div>
</template>

<style scoped>
.tf-toolbar {
  position: sticky;
  top: calc(var(--vp-nav-height) + 8px);
  z-index: 10;
  margin: 16px 0 18px;
  padding: 12px 14px;
  border-radius: var(--gabz-radius-lg, 14px);
  background: var(--gabz-card-bg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tf-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.tf-input-wrap {
  position: relative;
  flex: 1 1 260px;
  display: flex;
  align-items: center;
}

.tf-icon {
  position: absolute;
  left: 11px;
  width: 15px;
  height: 15px;
  color: var(--vp-c-text-3);
  pointer-events: none;
}

.tf-input {
  width: 100%;
  padding: 8px 34px 8px 34px;
  font-size: 14px;
  line-height: 1.4;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.tf-input:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.tf-clear,
.tf-slash {
  position: absolute;
  right: 9px;
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.tf-clear {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 2px 5px;
  border-radius: 4px;
}

.tf-clear:hover {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.tf-prefix-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  cursor: pointer;
  user-select: none;
  transition: border-color 0.15s, color 0.15s;
}

.tf-prefix-toggle:has(input:checked) {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.tf-prefix-toggle input {
  accent-color: var(--vp-c-brand-1);
}

.tf-count {
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.tf-count strong {
  color: var(--vp-c-text-1);
}

.tf-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tf-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 999px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.14s ease;
}

.tf-chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.tf-chip.active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 700;
}

.tf-chip-n {
  font-size: 11px;
  opacity: 0.72;
  font-variant-numeric: tabular-nums;
}

.tf-toast {
  font-size: 12px;
  color: var(--gabz-emerald);
  background: var(--gabz-emerald-soft);
  border: 1px solid rgba(52, 211, 153, 0.3);
  padding: 5px 10px;
  border-radius: 8px;
}

.tf-empty {
  color: var(--vp-c-text-2);
  font-size: 14px;
  margin: 18px 0;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.tf-reset-btn {
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 6px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  cursor: pointer;
}

.tf-wrap :deep(td code) {
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s, color 0.15s, transform 0.1s;
}

.tf-wrap :deep(td code:hover) {
  background-color: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.tf-wrap :deep(td code.tf-copied) {
  background-color: var(--gabz-emerald);
  color: #061322;
}
</style>

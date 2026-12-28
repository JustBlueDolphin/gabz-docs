<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue'

interface PoolDefinition {
  name: string
  max: number
  step: number
  description: string
  hint?: string
}

interface PoolState {
  enabled: boolean
  value: number
}

type PoolPresetId = 'mlos-only' | 'mlos-vehicles' | 'heavy-max' | 'clear'

const POOLS: ReadonlyArray<PoolDefinition> = [
  {
    name: 'TxdStore',
    max: 50000,
    step: 500,
    description:
      'Texture dictionaries (.ytd). The #1 fix for crashes with Gabz MLOs, add-on clothing, and custom vehicle packs.',
    hint: "FiveM max 50,000 (not RedM's 26,000)"
  },
  {
    name: 'FragmentStore',
    max: 30000,
    step: 500,
    description:
      'Fragment models (.yft) for add-on vehicles and breakable world props.'
  },
  {
    name: 'InteriorProxy',
    max: 450,
    step: 10,
    description:
      'MLO interior instances registered across the map.'
  },
  {
    name: 'StaticBounds',
    max: 5000,
    step: 100,
    description:
      'Static collision bounds (.ybn) used by custom MLOs and map replacements.'
  },
  {
    name: 'OcclusionInteriorInfo',
    max: 20,
    step: 1,
    description:
      'Interior occlusion metadata that prevents MLO walls from disappearing.'
  },
  {
    name: 'OcclusionPathNode',
    max: 5000,
    step: 100,
    description:
      'Audio and visibility occlusion path nodes inside custom interiors.'
  },
  {
    name: 'OcclusionPortalEntity',
    max: 750,
    step: 25,
    description:
      'Entities linked to MLO doorway and window occlusion portals.'
  },
  {
    name: 'OcclusionPortalInfo',
    max: 750,
    step: 25,
    description:
      'Portal definitions linking MLO rooms and exterior sightlines.'
  },
  {
    name: 'PortalInst',
    max: 225,
    step: 5,
    description:
      'Active MLO portal instances loaded around the player.'
  },
  {
    name: 'fwDynamicArchetypeComponent',
    max: 30000,
    step: 500,
    description:
      'Model archetypes from .ytyp files (heavy custom props, furniture, and large MLO packs).'
  }
]

const PRESET_VALUES: Record<Exclude<PoolPresetId, 'clear'>, Record<string, PoolState>> = {
  'mlos-only': {
    TxdStore: { enabled: true, value: 30000 },
    FragmentStore: { enabled: false, value: 10000 },
    InteriorProxy: { enabled: true, value: 300 },
    StaticBounds: { enabled: true, value: 2500 },
    OcclusionInteriorInfo: { enabled: true, value: 20 },
    OcclusionPathNode: { enabled: true, value: 2500 },
    OcclusionPortalEntity: { enabled: true, value: 400 },
    OcclusionPortalInfo: { enabled: true, value: 400 },
    PortalInst: { enabled: true, value: 150 },
    fwDynamicArchetypeComponent: { enabled: false, value: 10000 }
  },
  'mlos-vehicles': {
    TxdStore: { enabled: true, value: 50000 },
    FragmentStore: { enabled: true, value: 30000 },
    InteriorProxy: { enabled: true, value: 450 },
    StaticBounds: { enabled: true, value: 5000 },
    OcclusionInteriorInfo: { enabled: true, value: 20 },
    OcclusionPathNode: { enabled: true, value: 5000 },
    OcclusionPortalEntity: { enabled: true, value: 750 },
    OcclusionPortalInfo: { enabled: true, value: 750 },
    PortalInst: { enabled: true, value: 225 },
    fwDynamicArchetypeComponent: { enabled: false, value: 15000 }
  },
  'heavy-max': {
    TxdStore: { enabled: true, value: 50000 },
    FragmentStore: { enabled: true, value: 30000 },
    InteriorProxy: { enabled: true, value: 450 },
    StaticBounds: { enabled: true, value: 5000 },
    OcclusionInteriorInfo: { enabled: true, value: 20 },
    OcclusionPathNode: { enabled: true, value: 5000 },
    OcclusionPortalEntity: { enabled: true, value: 750 },
    OcclusionPortalInfo: { enabled: true, value: 750 },
    PortalInst: { enabled: true, value: 225 },
    fwDynamicArchetypeComponent: { enabled: true, value: 30000 }
  }
}

const PRESET_BUTTONS: ReadonlyArray<{ id: PoolPresetId; label: string }> = [
  { id: 'mlos-only', label: 'Gabz MLOs Only' },
  { id: 'mlos-vehicles', label: 'MLOs + Vehicle Pack' },
  { id: 'heavy-max', label: 'Heavy Server (Max Safe)' },
  { id: 'clear', label: 'Clear All' }
]

function clonePreset(id: Exclude<PoolPresetId, 'clear'>): Record<string, PoolState> {
  const src = PRESET_VALUES[id]
  const out: Record<string, PoolState> = {}
  for (const pool of POOLS) {
    const item = src[pool.name]
    out[pool.name] = {
      enabled: item ? item.enabled : false,
      value: item ? clampValue(item.value, pool.max) : 0
    }
  }
  return out
}

function clampValue(raw: number, max: number): number {
  if (!Number.isFinite(raw)) return 0
  const rounded = Math.round(raw)
  if (rounded < 0) return 0
  if (rounded > max) return max
  return rounded
}

// Default: MLOs + Vehicle Pack
const poolStates = ref<Record<string, PoolState>>(clonePreset('mlos-vehicles'))
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})

const activePresetId = computed<PoolPresetId | null>(() => {
  const states = poolStates.value
  const anyEnabled = POOLS.some((p) => states[p.name]?.enabled)
  if (!anyEnabled) return 'clear'

  for (const key of ['mlos-only', 'mlos-vehicles', 'heavy-max'] as const) {
    const preset = PRESET_VALUES[key]
    const matches = POOLS.every((p) => {
      const cur = states[p.name]
      const target = preset[p.name]
      if (cur.enabled !== target.enabled) return false
      return !cur.enabled || cur.value === target.value
    })
    if (matches) return key
  }
  return null
})

function applyPreset(id: PoolPresetId) {
  if (id === 'clear') {
    const next: Record<string, PoolState> = {}
    for (const pool of POOLS) {
      const cur = poolStates.value[pool.name]
      next[pool.name] = {
        enabled: false,
        value: cur ? cur.value : 0
      }
    }
    poolStates.value = next
    return
  }
  poolStates.value = clonePreset(id)
}

function togglePool(name: string) {
  const cur = poolStates.value[name]
  if (!cur) return
  cur.enabled = !cur.enabled
  if (cur.enabled && cur.value === 0) {
    const fallback = PRESET_VALUES['mlos-vehicles'][name]?.value ?? 0
    const pool = POOLS.find((p) => p.name === name)
    cur.value = pool ? clampValue(fallback || pool.max, pool.max) : fallback
  }
}

function onSliderInput(pool: PoolDefinition, e: Event) {
  const target = e.target as HTMLInputElement
  const clamped = clampValue(Number(target.value), pool.max)
  const cur = poolStates.value[pool.name]
  cur.value = clamped
  if (clamped > 0 && !cur.enabled) {
    cur.enabled = true
  }
}

function onNumberInput(pool: PoolDefinition, e: Event) {
  const target = e.target as HTMLInputElement
  const rawStr = target.value.trim()
  const cur = poolStates.value[pool.name]
  if (rawStr === '') {
    cur.value = 0
    return
  }
  const parsed = Number(rawStr)
  const clamped = clampValue(parsed, pool.max)
  cur.value = clamped
  if (String(clamped) !== rawStr && parsed > pool.max) {
    target.value = String(clamped)
  } else if (parsed < 0) {
    target.value = '0'
  }
  if (clamped > 0 && !cur.enabled) {
    cur.enabled = true
  }
}

function onNumberBlur(pool: PoolDefinition, e: Event) {
  const target = e.target as HTMLInputElement
  const cur = poolStates.value[pool.name]
  cur.value = clampValue(cur.value, pool.max)
  target.value = String(cur.value)
}

function setPoolToMax(pool: PoolDefinition) {
  const cur = poolStates.value[pool.name]
  cur.value = pool.max
  cur.enabled = true
}

function formatNum(n: number): string {
  return n.toLocaleString('en-US')
}

function sliderPercent(pool: PoolDefinition): number {
  const cur = poolStates.value[pool.name]
  if (!cur || pool.max <= 0) return 0
  return Math.round((clampValue(cur.value, pool.max) / pool.max) * 100)
}

const activeLines = computed(() =>
  POOLS.filter((p) => {
    const st = poolStates.value[p.name]
    return st && st.enabled && st.value > 0
  }).map((p) => ({
    name: p.name,
    value: clampValue(poolStates.value[p.name].value, p.max)
  }))
)

const generatedCode = computed(() => {
  if (activeLines.value.length === 0) {
    return '# No pools selected. Pick a preset or enable individual pools above.'
  }
  const header = '# --- Pool sizes (place at the TOP of server.cfg) ---'
  const body = activeLines.value
    .map((item) => `increase_pool_size "${item.name}" ${item.value}`)
    .join('\n')
  return `${header}\n${body}`
})

async function copyOutput() {
  if (typeof window === 'undefined' || activeLines.value.length === 0) return
  const text = generatedCode.value
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    // Ignore clipboard rejection
  }
}
</script>

<template>
  <div class="pc-root">
    <!-- Preset Toolbar -->
    <div class="pc-toolbar">
      <div class="pc-toolbar-top">
        <span class="pc-eyebrow">Pool Size Presets</span>
        <span class="pc-count-pill">
          <strong>{{ activeLines.length }}</strong> / {{ POOLS.length }} pools active
        </span>
      </div>
      <div class="pc-presets" role="group" aria-label="Pool size presets">
        <button
          v-for="btn in PRESET_BUTTONS"
          :key="btn.id"
          type="button"
          class="pc-preset-btn"
          :class="{
            active: activePresetId === btn.id,
            clear: btn.id === 'clear'
          }"
          @click="applyPreset(btn.id)"
        >
          {{ btn.label }}
        </button>
      </div>
    </div>

    <!-- Curated 10 Pools Grid -->
    <div class="pc-grid">
      <div
        v-for="pool in POOLS"
        :key="pool.name"
        class="pc-card"
        :class="{ enabled: poolStates[pool.name].enabled }"
      >
        <div class="pc-card-head">
          <label class="pc-pool-toggle">
            <input
              type="checkbox"
              class="pc-checkbox"
              :checked="poolStates[pool.name].enabled"
              @change="togglePool(pool.name)"
            />
            <code class="pc-pool-name">{{ pool.name }}</code>
          </label>

          <button
            type="button"
            class="pc-max-badge"
            :title="`Set ${pool.name} to official FiveM maximum (${formatNum(pool.max)})`"
            @click="setPoolToMax(pool)"
          >
            Max {{ formatNum(pool.max) }}
          </button>
        </div>

        <div v-if="pool.hint" class="pc-hint-badge">
          <svg class="pc-hint-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          <span>{{ pool.hint }}</span>
        </div>

        <p class="pc-desc">{{ pool.description }}</p>

        <div class="pc-controls">
          <div class="pc-slider-wrap">
            <input
              type="range"
              class="pc-slider"
              :min="0"
              :max="pool.max"
              :step="pool.step"
              :value="poolStates[pool.name].value"
              :aria-label="`${pool.name} increase amount`"
              :style="{ '--pc-pct': `${sliderPercent(pool)}%` }"
              @input="onSliderInput(pool, $event)"
            />
            <div class="pc-slider-scale">
              <span>0</span>
              <span class="pc-pct-label">{{ sliderPercent(pool) }}%</span>
              <span>{{ formatNum(pool.max) }}</span>
            </div>
          </div>

          <input
            type="number"
            class="pc-num-input"
            :min="0"
            :max="pool.max"
            :step="pool.step"
            :value="poolStates[pool.name].value"
            :aria-label="`${pool.name} numeric value`"
            @input="onNumberInput(pool, $event)"
            @blur="onNumberBlur(pool, $event)"
          />
        </div>
      </div>
    </div>

    <!-- Live Generated server.cfg Preview -->
    <div class="pc-output-card">
      <div class="pc-output-head">
        <div class="pc-output-title">
          <span class="pc-live-dot" :class="{ muted: activeLines.length === 0 }"></span>
          <span class="pc-output-file">server.cfg</span>
          <span class="pc-output-meta">
            {{ activeLines.length }} {{ activeLines.length === 1 ? 'line' : 'lines' }}
          </span>
        </div>

        <button
          type="button"
          class="pc-copy-btn"
          :class="{ copied }"
          :disabled="activeLines.length === 0"
          @click="copyOutput"
        >
          <svg v-if="!copied" class="pc-copy-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <svg v-else class="pc-copy-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{{ copied ? 'Copied ✓' : 'Copy for server.cfg' }}</span>
        </button>
      </div>

      <pre class="pc-code-pre"><code><template v-if="activeLines.length === 0"><span class="pc-tok-comment"># No pools selected. Pick a preset or enable individual pools above.</span></template><template v-else><span class="pc-tok-comment"># --- Pool sizes (place at the TOP of server.cfg) ---</span>{{ '\n' }}<template v-for="(item, idx) in activeLines" :key="item.name"><span class="pc-tok-kw">increase_pool_size</span> <span class="pc-tok-str">"{{ item.name }}"</span> <span class="pc-tok-num">{{ item.value }}</span><template v-if="idx < activeLines.length - 1">{{ '\n' }}</template></template></template></code></pre>
    </div>
  </div>
</template>

<style scoped>
.pc-root {
  margin: 20px 0 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.pc-eyebrow {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
}

/* --- Toolbar --- */
.pc-toolbar {
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pc-toolbar-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.pc-count-pill {
  font-size: 12px;
  color: var(--vp-c-text-2);
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
  padding: 3px 10px;
  border-radius: 999px;
  font-variant-numeric: tabular-nums;
}

.pc-count-pill strong {
  color: var(--gabz-mint);
}

.pc-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pc-preset-btn {
  padding: 7px 13px;
  font-size: 13px;
  font-weight: 600;
  border-radius: 9px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.15s ease;
}

.pc-preset-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
  transform: translateY(-1px);
}

.pc-preset-btn.active {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
  font-weight: 700;
  box-shadow: 0 0 0 1px var(--gabz-mint-border);
}

.pc-preset-btn.clear:hover {
  border-color: var(--gabz-amber-border);
  color: var(--gabz-amber);
}

.pc-preset-btn.clear.active {
  border-color: var(--gabz-amber-border);
  background: var(--gabz-amber-soft);
  color: var(--gabz-amber);
  box-shadow: none;
}

/* --- Pool Cards Grid (2 balanced columns = 5 even rows, no orphan & no truncated names) --- */
.pc-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 720px) {
  .pc-grid {
    grid-template-columns: 1fr;
  }
}

.pc-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 13px 14px;
  border-radius: 12px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  transition: border-color 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
  opacity: 0.72;
}

.pc-card:hover {
  opacity: 1;
}

.pc-card.enabled {
  opacity: 1;
  border-color: var(--gabz-mint-border);
  box-shadow: 0 4px 18px -10px rgba(25, 245, 178, 0.25);
}

.pc-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.pc-pool-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  cursor: pointer;
  user-select: none;
}

.pc-checkbox {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  accent-color: var(--vp-c-brand-1);
  cursor: pointer;
}

.pc-pool-name {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  background: transparent !important;
  padding: 0 !important;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pc-card.enabled .pc-pool-name {
  color: var(--gabz-mint);
}

.pc-max-badge {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: border-color 0.14s ease, color 0.14s ease, background-color 0.14s ease;
}

.pc-max-badge:hover {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

.pc-hint-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  width: fit-content;
  padding: 3px 9px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 600;
  color: var(--gabz-amber);
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
}

.pc-hint-ico {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
}

.pc-desc {
  margin: 0 !important;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--vp-c-text-2);
  flex: 1;
}

/* --- Slider + Numeric Input --- */
.pc-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 2px;
}

.pc-slider-wrap {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.pc-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 6px;
  border-radius: 999px;
  outline: none;
  cursor: pointer;
  background: linear-gradient(
    to right,
    var(--vp-c-brand-1) 0%,
    var(--vp-c-brand-1) var(--pc-pct, 0%),
    var(--vp-c-border) var(--pc-pct, 0%),
    var(--vp-c-border) 100%
  );
}

.pc-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--gabz-mint);
  border: 2px solid var(--vp-c-bg);
  box-shadow: 0 0 0 1px var(--gabz-mint-border);
  cursor: pointer;
  transition: transform 0.12s ease;
}

.pc-slider::-webkit-slider-thumb:hover {
  transform: scale(1.14);
}

.pc-slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--gabz-mint);
  border: 2px solid var(--vp-c-bg);
  box-shadow: 0 0 0 1px var(--gabz-mint-border);
  cursor: pointer;
  transition: transform 0.12s ease;
}

.pc-slider-scale {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10.5px;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.pc-pct-label {
  font-weight: 700;
  color: var(--vp-c-text-2);
}

.pc-num-input {
  width: 82px;
  flex-shrink: 0;
  padding: 6px 8px;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  font-weight: 700;
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  outline: none;
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}

.pc-num-input:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

/* --- Output Preview Card --- */
.pc-output-card {
  border-radius: 14px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  overflow: hidden;
}

.pc-output-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 11px 14px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.pc-output-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pc-live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--gabz-mint);
  box-shadow: 0 0 8px var(--gabz-mint);
}

.pc-live-dot.muted {
  background: var(--vp-c-text-3);
  box-shadow: none;
}

.pc-output-file {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.pc-output-meta {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.pc-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid transparent;
  font-size: 12.5px;
  font-weight: 700;
  color: #06131c;
  background: linear-gradient(135deg, #19f5b2 0%, #00d696 100%);
  box-shadow: 0 4px 14px -4px rgba(25, 245, 178, 0.45);
  cursor: pointer;
  transition: transform 0.14s ease, filter 0.14s ease;
}

.pc-copy-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.pc-copy-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
}

.pc-copy-btn.copied {
  background: var(--gabz-mint);
}

.pc-copy-ico {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
}

.pc-code-pre {
  margin: 0 !important;
  padding: 14px 16px !important;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.65;
  background: var(--vp-c-bg) !important;
  border: none !important;
  overflow-x: auto;
  white-space: pre;
}

.pc-code-pre code {
  font-family: inherit;
  font-size: inherit;
  background: transparent !important;
  padding: 0 !important;
  color: var(--vp-c-text-1);
}

.pc-tok-comment {
  color: var(--vp-c-text-3);
  font-style: italic;
}

.pc-tok-kw {
  color: var(--gabz-mint);
  font-weight: 600;
}

.pc-tok-str {
  color: var(--gabz-amber);
}

.pc-tok-num {
  color: #38bdf8;
  font-weight: 600;
}
</style>

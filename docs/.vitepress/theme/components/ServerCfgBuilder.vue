<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue'
import { withBase } from 'vitepress'
import mloCatalogRaw from '../../data/mlos-catalog.json'

interface MloEntry {
  resource: string
  name: string
  version: string
  category: string
  requires: string[]
  core: boolean
  sharedDep: boolean
  bob74Conflict: boolean
  pinCount: number
  doors: number
  doorlockFile: string
  defaultJobs: string[]
  notes: string
}

type GameBuildOption = 'off' | '2545' | '2944' | '3095' | '3258'
type PoolFixMode = 'txd' | 'full'
type PresetId = 'full' | 'police' | 'essentials' | 'minimal'

const catalog = mloCatalogRaw as MloEntry[]

const CATEGORY_META: Array<{ name: string; cfgHeader: string; color: string }> = [
  { name: 'Core & Dependencies', cfgHeader: 'Core & shared dependencies (keep at the top)', color: '#19f5b2' },
  { name: 'Police & Civic', cfgHeader: 'Police, EMS & civic', color: '#38bdf8' },
  { name: 'Banks & Heists', cfgHeader: 'Banks & heists', color: '#f59e0b' },
  { name: 'Mechanics & Cars', cfgHeader: 'Mechanics, dealerships & car scene', color: '#fb923c' },
  { name: 'Food & Nightlife', cfgHeader: 'Restaurants, cafes & nightlife', color: '#f472b6' },
  { name: 'Shops & Services', cfgHeader: 'Shops, services & studios', color: '#34d399' },
  { name: 'Gangs & Crime', cfgHeader: 'Gangs & illegal', color: '#f87171' },
  { name: 'Leisure & Housing', cfgHeader: 'Leisure, housing & misc', color: '#a78bfa' }
]

const CATEGORY_ORDER = CATEGORY_META.map((c) => c.name)
const CATEGORY_COLORS: Record<string, string> = Object.fromEntries(
  CATEGORY_META.map((c) => [c.name, c.color])
)
const CATEGORY_CFG_HEADERS: Record<string, string> = Object.fromEntries(
  CATEGORY_META.map((c) => [c.name, c.cfgHeader])
)

const TOP_PRIORITY_RESOURCES = [
  'cfx-gabz-mapdata',
  'cfx-gabz-scenarios',
  'cfx-gabz-pdprops',
  'cfx-gabz-247',
  'cfx-gabz-pizzeria'
] as const

const TOP_PRIORITY_SET = new Set<string>(TOP_PRIORITY_RESOURCES)

const PDPROPS_DEPENDENTS = [
  'cfx-gabz-davispd',
  'cfx-gabz-lamesapd',
  'cfx-gabz-paletopd',
  'cfx-gabz-sandypd',
  'cfx-gabz-pacificbank',
  'cfx-gabz-townhall'
] as const

const FULL_POOL_LINES: ReadonlyArray<{ pool: string; value: number }> = [
  { pool: 'TxdStore', value: 50000 },
  { pool: 'FragmentStore', value: 30000 },
  { pool: 'InteriorProxy', value: 450 },
  { pool: 'StaticBounds', value: 5000 },
  { pool: 'OcclusionInteriorInfo', value: 20 },
  { pool: 'OcclusionPathNode', value: 5000 },
  { pool: 'OcclusionPortalEntity', value: 750 },
  { pool: 'OcclusionPortalInfo', value: 750 },
  { pool: 'PortalInst', value: 225 }
]

const GAME_BUILD_OPTIONS: ReadonlyArray<{ value: GameBuildOption; label: string }> = [
  { value: 'off', label: 'Off' },
  { value: '2545', label: '2545 (Min)' },
  { value: '2944', label: '2944' },
  { value: '3095', label: '3095' },
  { value: '3258', label: '3258 (Rec)' }
]

const PRESETS: ReadonlyArray<{ id: PresetId; label: string; resources: string[] }> = [
  {
    id: 'full',
    label: `Full Pack (All ${catalog.length})`,
    resources: catalog.map((m) => m.resource)
  },
  {
    id: 'police',
    label: 'Core + Police/EMS',
    resources: [
      'cfx-gabz-mapdata',
      'cfx-gabz-scenarios',
      'cfx-gabz-pdprops',
      ...catalog.filter((m) => m.category === 'Police & Civic').map((m) => m.resource)
    ]
  },
  {
    id: 'essentials',
    label: 'City Essentials',
    resources: [
      'cfx-gabz-mapdata',
      'cfx-gabz-scenarios',
      'cfx-gabz-pdprops',
      'cfx-gabz-mrpd',
      'cfx-gabz-pillbox',
      'cfx-gabz-pdm',
      'cfx-gabz-bennys',
      'cfx-gabz-247',
      'cfx-gabz-fleeca',
      'cfx-gabz-ammunation',
      'cfx-gabz-barber',
      'cfx-gabz-binco',
      'cfx-gabz-burgershot',
      'cfx-gabz-pizzeria',
      'cfx-gabz-ottos',
      'cfx-gabz-townhall'
    ]
  },
  {
    id: 'minimal',
    label: 'Minimal (Core Only)',
    resources: ['cfx-gabz-mapdata']
  }
]

// User-toggled resources (default: Full Pack)
const userSelected = ref<Set<string>>(new Set(catalog.map((m) => m.resource)))

// Server options
const gameBuild = ref<GameBuildOption>('3258')
const useBob74 = ref(false)
const includePoolFixes = ref(false)
const poolMode = ref<PoolFixMode>('txd')
const includeVehicles = ref(false)
const includeComments = ref(true)

// Search & category collapse state
const searchQuery = ref('')
const collapsedCategories = ref<Set<string>>(
  new Set(CATEGORY_ORDER.filter((c) => c !== 'Core & Dependencies' && c !== 'Police & Civic'))
)

// Copy & download feedback
const copied = ref(false)
const downloaded = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null
let downloadTimer: ReturnType<typeof setTimeout> | null = null

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
  if (downloadTimer) clearTimeout(downloadTimer)
})

// Automatic dependency resolution
const forcedReasons = computed<Map<string, string>>(() => {
  const map = new Map<string, string>()
  map.set('cfx-gabz-mapdata', 'Core')

  if (userSelected.value.has('cfx-gabz-ottos')) {
    map.set('cfx-gabz-247', 'Required by ottos')
    map.set('cfx-gabz-pizzeria', 'Required by ottos')
  }

  const needsPdProps = PDPROPS_DEPENDENTS.some((res) => userSelected.value.has(res))
  if (needsPdProps) {
    map.set('cfx-gabz-pdprops', 'Required by PDs/Civic')
  }

  return map
})

const effectiveSelected = computed<Set<string>>(() => {
  const next = new Set(userSelected.value)
  for (const res of forcedReasons.value.keys()) {
    next.add(res)
  }
  return next
})

const showPdmBob74Warning = computed(
  () => useBob74.value && effectiveSelected.value.has('cfx-gabz-pdm')
)

const activePresetId = computed<PresetId | null>(() => {
  const eff = effectiveSelected.value
  for (const preset of PRESETS) {
    const target = new Set(preset.resources)
    if (target.size !== eff.size) continue
    let match = true
    for (const r of target) {
      if (!eff.has(r)) {
        match = false
        break
      }
    }
    if (match) return preset.id
  }
  return null
})

function applyPreset(presetId: PresetId) {
  const preset = PRESETS.find((p) => p.id === presetId)
  if (!preset) return
  userSelected.value = new Set(preset.resources)
}

function toggleResource(resource: string) {
  if (forcedReasons.value.has(resource)) return
  const next = new Set(userSelected.value)
  if (next.has(resource)) {
    next.delete(resource)
  } else {
    next.add(resource)
  }
  userSelected.value = next
}

function selectCategoryAll(categoryName: string) {
  const next = new Set(userSelected.value)
  for (const item of catalog) {
    if (item.category === categoryName) {
      next.add(item.resource)
    }
  }
  userSelected.value = next
}

function selectCategoryNone(categoryName: string) {
  const next = new Set(userSelected.value)
  for (const item of catalog) {
    if (item.category === categoryName && !item.core) {
      next.delete(item.resource)
    }
  }
  userSelected.value = next
}

function toggleCategoryCollapse(categoryName: string) {
  const next = new Set(collapsedCategories.value)
  if (next.has(categoryName)) {
    next.delete(categoryName)
  } else {
    next.add(categoryName)
  }
  collapsedCategories.value = next
}

const allExpanded = computed(() => collapsedCategories.value.size === 0)

function toggleExpandAll() {
  if (allExpanded.value) {
    collapsedCategories.value = new Set(CATEGORY_ORDER)
  } else {
    collapsedCategories.value = new Set()
  }
}

interface CategoryGroup {
  name: string
  color: string
  allItems: MloEntry[]
  visibleItems: MloEntry[]
  selectedCount: number
  isCollapsed: boolean
}

const categoryGroups = computed<CategoryGroup[]>(() => {
  const q = searchQuery.value.trim().toLowerCase()
  const eff = effectiveSelected.value

  return CATEGORY_ORDER.map((catName) => {
    const allItems = catalog
      .filter((m) => m.category === catName)
      .sort((a, b) => {
        if (a.core !== b.core) return a.core ? -1 : 1
        return a.resource.localeCompare(b.resource)
      })

    const visibleItems = q
      ? allItems.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.resource.toLowerCase().includes(q) ||
            m.category.toLowerCase().includes(q)
        )
      : allItems

    const selectedCount = allItems.reduce((acc, m) => acc + (eff.has(m.resource) ? 1 : 0), 0)

    return {
      name: catName,
      color: CATEGORY_COLORS[catName] || '#19f5b2',
      allItems,
      visibleItems,
      selectedCount,
      isCollapsed: q ? false : collapsedCategories.value.has(catName)
    }
  }).filter((g) => !searchQuery.value.trim() || g.visibleItems.length > 0)
})

const totalVisibleMatches = computed(() =>
  categoryGroups.value.reduce((acc, g) => acc + g.visibleItems.length, 0)
)

const totalForcedCount = computed(() => {
  let count = 0
  for (const key of forcedReasons.value.keys()) {
    if (key !== 'cfx-gabz-mapdata') count++
  }
  return count
})

// Generated server.cfg output (strict load order)
interface CfgLine {
  kind: 'comment' | 'directive' | 'pool' | 'ensure' | 'blank'
  raw: string
  cmd?: string
  arg?: string
  extra?: string
  highlight?: 'bob74' | 'core' | 'veh'
}

const generatedLines = computed<CfgLine[]>(() => {
  const lines: CfgLine[] = []
  const eff = effectiveSelected.value
  const withComments = includeComments.value

  const pushSpacer = () => {
    if (lines.length > 0 && lines[lines.length - 1].kind !== 'blank') {
      lines.push({ kind: 'blank', raw: '' })
    }
  }

  // 1. Optional sv_enforceGameBuild
  if (gameBuild.value !== 'off') {
    if (withComments) {
      lines.push({
        kind: 'comment',
        raw: '# --- Game build (minimum 2545 required for Gabz MLOs) ---'
      })
    }
    lines.push({
      kind: 'directive',
      raw: `sv_enforceGameBuild ${gameBuild.value}`,
      cmd: 'sv_enforceGameBuild',
      arg: gameBuild.value
    })
  }

  // 2. Optional increase_pool_size lines
  if (includePoolFixes.value) {
    if (withComments || lines.length > 0) pushSpacer()
    if (poolMode.value === 'txd') {
      if (withComments) {
        lines.push({
          kind: 'comment',
          raw: '# --- Pool sizes (stop "TxdStore Pool Full" crashes) ---'
        })
      }
      lines.push({
        kind: 'pool',
        raw: 'increase_pool_size "TxdStore" 50000',
        cmd: 'increase_pool_size',
        arg: '"TxdStore"',
        extra: '50000'
      })
    } else {
      if (withComments) {
        lines.push({
          kind: 'comment',
          raw: '# --- Pool sizes (Full MLO + Vehicle Pools) ---'
        })
      }
      for (const entry of FULL_POOL_LINES) {
        lines.push({
          kind: 'pool',
          raw: `increase_pool_size "${entry.pool}" ${entry.value}`,
          cmd: 'increase_pool_size',
          arg: `"${entry.pool}"`,
          extra: String(entry.value)
        })
      }
    }
  }

  // 3. Optional ensure bob74_ipl (ABOVE cfx-gabz-mapdata)
  if (useBob74.value) {
    pushSpacer()
    if (withComments) {
      lines.push({
        kind: 'comment',
        raw: '# --- bob74_ipl (must start BEFORE cfx-gabz-mapdata) ---'
      })
    }
    lines.push({
      kind: 'ensure',
      raw: 'ensure bob74_ipl',
      cmd: 'ensure',
      arg: 'bob74_ipl',
      highlight: 'bob74'
    })
  }

  // 4. Core & shared dependencies in exact required order
  const topResources = TOP_PRIORITY_RESOURCES.filter((res) => eff.has(res))
  if (topResources.length > 0) {
    if (withComments || (!useBob74.value && lines.length > 0)) {
      pushSpacer()
    }
    if (withComments) {
      lines.push({
        kind: 'comment',
        raw: `# --- ${CATEGORY_CFG_HEADERS['Core & Dependencies']} ---`
      })
    }
    for (const res of topResources) {
      lines.push({
        kind: 'ensure',
        raw: `ensure ${res}`,
        cmd: 'ensure',
        arg: res,
        highlight: res === 'cfx-gabz-mapdata' ? 'core' : undefined
      })
    }
  }

  // 5. Remaining selected MLOs grouped cleanly by category
  for (const catName of CATEGORY_ORDER) {
    if (catName === 'Core & Dependencies') continue
    const items = catalog
      .filter(
        (m) =>
          m.category === catName &&
          eff.has(m.resource) &&
          !TOP_PRIORITY_SET.has(m.resource)
      )
      .sort((a, b) => a.resource.localeCompare(b.resource))

    if (items.length === 0) continue

    if (withComments) {
      pushSpacer()
      lines.push({
        kind: 'comment',
        raw: `# --- ${CATEGORY_CFG_HEADERS[catName] || catName} ---`
      })
    }
    for (const item of items) {
      lines.push({
        kind: 'ensure',
        raw: `ensure ${item.resource}`,
        cmd: 'ensure',
        arg: item.resource
      })
    }
  }

  // 6. Optional Gabz Vehicle Pack
  if (includeVehicles.value) {
    if (withComments) {
      pushSpacer()
      lines.push({
        kind: 'comment',
        raw: '# --- Gabz Vehicle Pack ---'
      })
    }
    lines.push({
      kind: 'ensure',
      raw: 'ensure [gbveh]',
      cmd: 'ensure',
      arg: '[gbveh]',
      highlight: 'veh'
    })
  }

  return lines
})

const generatedCfgText = computed(() =>
  generatedLines.value.map((line) => line.raw).join('\n')
)

const nonEmptyLineCount = computed(
  () => generatedLines.value.filter((l) => l.kind !== 'blank').length
)

async function copyConfig() {
  if (typeof window === 'undefined') return
  const text = generatedCfgText.value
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

function downloadConfig() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const blob = new Blob([generatedCfgText.value + '\n'], {
    type: 'text/plain;charset=utf-8'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'gabz.cfg'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  downloaded.value = true
  if (downloadTimer) clearTimeout(downloadTimer)
  downloadTimer = setTimeout(() => {
    downloaded.value = false
  }, 2000)
}
</script>

<template>
  <div class="scb-root">
    <!-- Top Presets Bar -->
    <div class="scb-presets-bar">
      <div class="scb-presets-label">
        <span class="scb-eyebrow">Quick Presets</span>
        <span class="scb-summary-pill">
          <strong>{{ effectiveSelected.size }}</strong> / {{ catalog.length }} MLOs selected
        </span>
      </div>
      <div class="scb-presets-grid" role="group" aria-label="Server configuration presets">
        <button
          v-for="preset in PRESETS"
          :key="preset.id"
          type="button"
          class="scb-preset-btn"
          :class="{ active: activePresetId === preset.id }"
          @click="applyPreset(preset.id)"
        >
          {{ preset.label }}
        </button>
      </div>
    </div>

    <!-- Server Options Panel -->
    <div class="scb-options-card">
      <div class="scb-options-head">
        <span class="scb-eyebrow">Server Options</span>
      </div>

      <div class="scb-options-row-top">
        <!-- Game Build Selector -->
        <div class="scb-opt-field">
          <label for="scb-game-build" class="scb-opt-label">
            <code>sv_enforceGameBuild</code>
          </label>
          <select id="scb-game-build" v-model="gameBuild" class="scb-select">
            <option v-for="opt in GAME_BUILD_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>

        <!-- Pool Size Fixes Toggle + Mode -->
        <div class="scb-opt-field">
          <label class="scb-toggle-label">
            <input v-model="includePoolFixes" type="checkbox" class="scb-checkbox" />
            <span>Include Pool Size Fixes <small class="scb-opt-hint">(optional — only if streaming other heavy assets)</small></span>
          </label>
          <div
            v-if="includePoolFixes"
            class="scb-seg-group"
            role="radiogroup"
            aria-label="Pool size fix mode"
          >
            <button
              type="button"
              class="scb-seg-btn"
              :class="{ active: poolMode === 'txd' }"
              :aria-pressed="poolMode === 'txd'"
              @click="poolMode = 'txd'"
            >
              TxdStore Only
            </button>
            <button
              type="button"
              class="scb-seg-btn"
              :class="{ active: poolMode === 'full' }"
              :aria-pressed="poolMode === 'full'"
              @click="poolMode = 'full'"
            >
              Full MLO + Vehicle Pools
            </button>
          </div>
        </div>
      </div>

      <div class="scb-options-row-bottom">
        <!-- Using bob74_ipl -->
        <label class="scb-opt-toggle-card" :class="{ active: useBob74 }">
          <input v-model="useBob74" type="checkbox" class="scb-checkbox" />
          <span class="scb-opt-toggle-text">
            <strong>Using <code>bob74_ipl</code></strong>
            <small>Starts <code>bob74_ipl</code> above mapdata</small>
          </span>
        </label>

        <!-- Vehicle Pack -->
        <label class="scb-opt-toggle-card" :class="{ active: includeVehicles }">
          <input v-model="includeVehicles" type="checkbox" class="scb-checkbox" />
          <span class="scb-opt-toggle-text">
            <strong>Gabz Vehicle Pack</strong>
            <small>Adds <code>ensure [gbveh]</code> at bottom</small>
          </span>
        </label>

        <!-- Section Comments -->
        <label class="scb-opt-toggle-card" :class="{ active: includeComments }">
          <input v-model="includeComments" type="checkbox" class="scb-checkbox" />
          <span class="scb-opt-toggle-text">
            <strong>Section comments</strong>
            <small>Group lines with <code>#</code> headers</small>
          </span>
        </label>
      </div>

      <!-- Inline Amber Warning for bob74_ipl + PDM -->
      <div v-if="showPdmBob74Warning" class="scb-amber-banner" role="alert">
        <svg class="scb-amber-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <div class="scb-amber-body">
          <strong>PDM + <code>bob74_ipl</code> conflict detected:</strong>
          Starting <code>bob74_ipl</code> above <code>cfx-gabz-mapdata</code> is required, and you also need to disable Simeon's vanilla IPLs inside <code>bob74_ipl</code> to avoid invisible walls and duplicate props.
          <a :href="withBase('/mlos/pdm-bob74-fix')" class="scb-amber-link">
            Read the PDM / Bob74 IPL Fix Guide →
          </a>
        </div>
      </div>
    </div>

    <!-- Split Pane: Left Checklist | Right Sticky Live Preview -->
    <div class="scb-split">
      <!-- Left Pane: Search + Categorized MLO Checklist -->
      <div class="scb-left">
        <div class="scb-search-bar">
          <div class="scb-search-wrap">
            <svg class="scb-search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              v-model="searchQuery"
              type="search"
              class="scb-search-input"
              placeholder="Filter MLOs by name or resource (e.g. mrpd, ottos, pdm)..."
              aria-label="Filter MLO resources"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="scb-search-clear"
              aria-label="Clear search"
              @click="searchQuery = ''"
            >
              ✕
            </button>
          </div>
          <button
            v-if="!searchQuery.trim()"
            type="button"
            class="scb-expand-btn"
            @click="toggleExpandAll"
          >
            {{ allExpanded ? 'Collapse all' : 'Expand all' }}
          </button>
          <span v-else class="scb-match-count">
            {{ totalVisibleMatches }} match{{ totalVisibleMatches === 1 ? '' : 'es' }}
          </span>
        </div>

        <div v-if="totalForcedCount > 0" class="scb-dep-note">
          <svg class="scb-lock-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>
            Auto-resolved <strong>{{ totalForcedCount }}</strong> shared
            {{ totalForcedCount === 1 ? 'dependency' : 'dependencies' }} and placed them at the top of your config.
          </span>
        </div>

        <div v-if="categoryGroups.length === 0" class="scb-empty">
          No MLOs match "<strong>{{ searchQuery }}</strong>".
          <button type="button" class="scb-empty-reset" @click="searchQuery = ''">
            Clear search
          </button>
        </div>

        <div class="scb-cat-list">
          <section
            v-for="group in categoryGroups"
            :key="group.name"
            class="scb-cat-card"
          >
            <div
              class="scb-cat-header"
              role="button"
              tabindex="0"
              :aria-expanded="!group.isCollapsed"
              @click="toggleCategoryCollapse(group.name)"
              @keydown.enter.prevent="toggleCategoryCollapse(group.name)"
              @keydown.space.prevent="toggleCategoryCollapse(group.name)"
            >
              <div class="scb-cat-title-wrap">
                <svg
                  class="scb-chevron"
                  :class="{ collapsed: group.isCollapsed }"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
                <span class="scb-cat-dot" :style="{ backgroundColor: group.color }"></span>
                <span class="scb-cat-name">{{ group.name }}</span>
                <span
                  class="scb-cat-count"
                  :class="{ full: group.selectedCount === group.allItems.length }"
                >
                  {{ group.selectedCount }}/{{ group.allItems.length }}
                </span>
              </div>

              <div class="scb-cat-actions" @click.stop>
                <button
                  type="button"
                  class="scb-mini-btn"
                  :disabled="group.selectedCount === group.allItems.length"
                  @click="selectCategoryAll(group.name)"
                >
                  All
                </button>
                <button
                  type="button"
                  class="scb-mini-btn"
                  :disabled="
                    group.selectedCount <=
                    group.allItems.filter((i) => forcedReasons.has(i.resource)).length
                  "
                  @click="selectCategoryNone(group.name)"
                >
                  None
                </button>
              </div>
            </div>

            <div v-show="!group.isCollapsed" class="scb-mlo-grid">
              <label
                v-for="mlo in group.visibleItems"
                :key="mlo.resource"
                class="scb-mlo-item"
                :class="{
                  checked: effectiveSelected.has(mlo.resource),
                  locked: forcedReasons.has(mlo.resource)
                }"
                :title="
                  forcedReasons.has(mlo.resource)
                    ? `${mlo.resource} — locked (${forcedReasons.get(mlo.resource)})`
                    : `${mlo.name} (${mlo.resource})`
                "
              >
                <input
                  type="checkbox"
                  class="scb-checkbox"
                  :checked="effectiveSelected.has(mlo.resource)"
                  :disabled="forcedReasons.has(mlo.resource)"
                  @change="toggleResource(mlo.resource)"
                />
                <div class="scb-mlo-info">
                  <div class="scb-mlo-top">
                    <span class="scb-mlo-name">{{ mlo.name }}</span>
                    <span
                      v-if="forcedReasons.has(mlo.resource)"
                      class="scb-lock-badge"
                      :class="{ core: mlo.core }"
                    >
                      <svg class="scb-badge-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                      {{ forcedReasons.get(mlo.resource) }}
                    </span>
                    <span
                      v-else-if="useBob74 && mlo.bob74Conflict && effectiveSelected.has(mlo.resource)"
                      class="scb-warn-badge"
                    >
                      bob74
                    </span>
                  </div>
                  <code class="scb-mlo-res">{{ mlo.resource }}</code>
                </div>
              </label>
            </div>
          </section>
        </div>
      </div>

      <!-- Right Pane: Sticky Live server.cfg Preview -->
      <aside class="scb-right" aria-label="Generated server.cfg preview">
        <div class="scb-preview-card">
          <div class="scb-preview-head">
            <div class="scb-preview-title">
              <span class="scb-live-dot"></span>
              <span class="scb-preview-file">gabz.cfg</span>
              <span class="scb-preview-meta">
                {{ effectiveSelected.size }} MLOs · {{ nonEmptyLineCount }} lines
              </span>
            </div>

            <div class="scb-preview-actions">
              <button
                type="button"
                class="scb-btn-copy"
                :class="{ copied }"
                @click="copyConfig"
              >
                <svg v-if="!copied" class="scb-btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <svg v-else class="scb-btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{{ copied ? 'Copied ✓' : 'Copy' }}</span>
              </button>

              <button
                type="button"
                class="scb-btn-dl"
                :class="{ downloaded }"
                @click="downloadConfig"
              >
                <svg class="scb-btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>{{ downloaded ? 'Saved ✓' : 'Download gabz.cfg' }}</span>
              </button>
            </div>
          </div>

          <div class="scb-code-scroll">
            <pre class="scb-code-pre"><code><template v-for="(line, idx) in generatedLines" :key="idx"><span v-if="line.kind === 'blank'" class="scb-line-blank">{{ '\n' }}</span><span v-else-if="line.kind === 'comment'" class="scb-line scb-tok-comment">{{ line.raw }}{{ '\n' }}</span><span v-else-if="line.kind === 'directive'" class="scb-line"><span class="scb-tok-kw">{{ line.cmd }}</span> <span class="scb-tok-num">{{ line.arg }}</span>{{ '\n' }}</span><span v-else-if="line.kind === 'pool'" class="scb-line"><span class="scb-tok-kw">{{ line.cmd }}</span> <span class="scb-tok-str">{{ line.arg }}</span> <span class="scb-tok-num">{{ line.extra }}</span>{{ '\n' }}</span><span v-else class="scb-line"><span class="scb-tok-ensure">{{ line.cmd }}</span> <span :class="['scb-tok-res', line.highlight ? `hl-${line.highlight}` : '']">{{ line.arg }}</span>{{ '\n' }}</span></template></code></pre>
          </div>

          <div class="scb-preview-foot">
            <span>
              Tip: Place <code>gabz.cfg</code> next to <code>server.cfg</code> and add <code>exec gabz.cfg</code> near the top, or paste directly.
            </span>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.scb-root {
  margin: 20px 0 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.scb-eyebrow {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
}

/* --- Presets Bar --- */
.scb-presets-bar {
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.scb-presets-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.scb-summary-pill {
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
  padding: 3px 10px;
  border-radius: 999px;
  font-variant-numeric: tabular-nums;
}

.scb-summary-pill strong {
  color: var(--gabz-mint);
}

.scb-presets-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.scb-preset-btn {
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

.scb-preset-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
  transform: translateY(-1px);
}

.scb-preset-btn.active {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
  font-weight: 700;
  box-shadow: 0 0 0 1px var(--gabz-mint-border);
}

/* --- Server Options Card --- */
.scb-options-card {
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.scb-options-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.scb-options-row-top {
  display: grid;
  grid-template-columns: minmax(200px, 0.72fr) minmax(0, 1.28fr);
  gap: 10px;
  align-items: stretch;
}

.scb-options-row-bottom {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  align-items: stretch;
}

@media (max-width: 760px) {
  .scb-options-row-top,
  .scb-options-row-bottom {
    grid-template-columns: 1fr;
  }
}

.scb-opt-field {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 7px;
  padding: 10px 12px;
  border-radius: var(--gabz-radius-md, 10px);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
}

.scb-opt-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.scb-opt-label code,
.scb-opt-toggle-text code,
.scb-amber-body code,
.scb-preview-foot code {
  font-family: var(--vp-font-family-mono);
  font-size: 0.9em;
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}

.scb-select {
  width: 100%;
  appearance: none;
  -webkit-appearance: none;
  padding: 7px 32px 7px 10px;
  font-size: 13px;
  font-weight: 600;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
  background-color: var(--vp-c-bg-soft);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  border: 1px solid var(--vp-c-border);
  border-radius: var(--gabz-radius-sm, 8px);
  outline: none;
  cursor: pointer;
  transition: border-color 0.15s ease;
}

.scb-select:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.scb-toggle-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  cursor: pointer;
  user-select: none;
}

.scb-opt-hint {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--vp-c-text-3);
}

.scb-seg-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.scb-seg-btn {
  flex: 1 1 auto;
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 7px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.14s ease;
}

.scb-seg-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.scb-seg-btn.active {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
  font-weight: 700;
}

.scb-opt-toggle-card {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  cursor: pointer;
  user-select: none;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.scb-opt-toggle-card:hover {
  border-color: var(--vp-c-brand-1);
}

.scb-opt-toggle-card.active {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
}

.scb-opt-toggle-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.scb-opt-toggle-text strong {
  font-size: 13px;
  line-height: 1.3;
  color: var(--vp-c-text-1);
}

.scb-opt-toggle-text small {
  font-size: 11.5px;
  line-height: 1.35;
  color: var(--vp-c-text-2);
}

.scb-checkbox {
  width: 16px;
  height: 16px;
  margin-top: 2px;
  flex-shrink: 0;
  accent-color: var(--vp-c-brand-1);
  cursor: pointer;
}

.scb-checkbox:disabled {
  cursor: not-allowed;
  opacity: 0.85;
}

/* --- Amber Conflict Warning Banner --- */
.scb-amber-banner {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding: 12px 14px;
  border-radius: 11px;
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
  color: var(--vp-c-text-1);
  font-size: 13px;
  line-height: 1.5;
}

.scb-amber-icon {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--gabz-amber);
}

.scb-amber-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.scb-amber-body strong {
  color: var(--gabz-amber);
}

.scb-amber-link {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  margin-top: 2px;
  font-weight: 700;
  color: var(--gabz-amber) !important;
  text-decoration: underline !important;
  text-underline-offset: 3px;
}

.scb-amber-link:hover {
  opacity: 0.85;
}

/* --- Split Pane --- */
.scb-split {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  align-items: start;
}

@media (min-width: 960px) {
  .scb-split {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  }
}

.scb-left {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

/* --- Search Bar --- */
.scb-search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.scb-search-wrap {
  position: relative;
  flex: 1 1 220px;
  display: flex;
  align-items: center;
}

.scb-search-ico {
  position: absolute;
  left: 11px;
  width: 15px;
  height: 15px;
  color: var(--vp-c-text-3);
  pointer-events: none;
}

.scb-search-input {
  width: 100%;
  padding: 9px 32px 9px 34px;
  font-size: 13.5px;
  color: var(--vp-c-text-1);
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  border-radius: 10px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.scb-search-input:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.scb-search-clear {
  position: absolute;
  right: 8px;
  border: none;
  background: transparent;
  color: var(--vp-c-text-3);
  font-size: 12px;
  padding: 3px 6px;
  border-radius: 5px;
  cursor: pointer;
}

.scb-search-clear:hover {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.scb-expand-btn {
  padding: 8px 12px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  border-radius: 10px;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.14s ease, color 0.14s ease;
}

.scb-expand-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.scb-match-count {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.scb-dep-note {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 10px;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
}

.scb-dep-note strong {
  color: var(--gabz-mint);
}

.scb-lock-ico {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  color: var(--gabz-mint);
}

.scb-empty {
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  font-size: 13.5px;
  color: var(--vp-c-text-2);
  background: var(--gabz-card-bg);
  border: 1px dashed var(--vp-c-border);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

.scb-empty-reset {
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 700;
  border-radius: 7px;
  border: 1px solid var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
  cursor: pointer;
}

/* --- Category Accordion Cards --- */
.scb-cat-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.scb-cat-card {
  border-radius: 12px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  overflow: hidden;
}

.scb-cat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 13px;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.14s ease;
}

.scb-cat-header:hover {
  background: var(--vp-c-bg-soft);
}

.scb-cat-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.scb-chevron {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  color: var(--vp-c-text-3);
  transition: transform 0.18s ease;
}

.scb-chevron.collapsed {
  transform: rotate(-90deg);
}

.scb-cat-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.scb-cat-name {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scb-cat-count {
  font-size: 11.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  border: 1px solid var(--vp-c-border);
}

.scb-cat-count.full {
  background: var(--gabz-mint-soft);
  border-color: var(--gabz-mint-border);
  color: var(--gabz-mint);
}

.scb-cat-actions {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.scb-mini-btn {
  padding: 3px 8px;
  font-size: 11.5px;
  font-weight: 600;
  border-radius: 6px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: border-color 0.14s ease, color 0.14s ease;
}

.scb-mini-btn:hover:not(:disabled) {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.scb-mini-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* --- MLO Items Grid --- */
.scb-mlo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 7px;
  padding: 10px 12px 12px;
  border-top: 1px solid var(--vp-c-divider);
}

.scb-mlo-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 9px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  cursor: pointer;
  user-select: none;
  transition: border-color 0.14s ease, background-color 0.14s ease;
}

.scb-mlo-item:hover:not(.locked) {
  border-color: var(--vp-c-brand-1);
}

.scb-mlo-item.checked {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
}

.scb-mlo-item.locked {
  cursor: default;
}

.scb-mlo-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.scb-mlo-top {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.scb-mlo-name {
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
  color: var(--vp-c-text-1);
}

.scb-mlo-res {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  line-height: 1.3;
  color: var(--vp-c-text-3);
  background: transparent !important;
  padding: 0 !important;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scb-lock-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: var(--gabz-amber);
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
}

.scb-lock-badge.core {
  color: var(--gabz-mint);
  background: var(--gabz-mint-soft);
  border-color: var(--gabz-mint-border);
}

.scb-badge-lock {
  width: 9px;
  height: 9px;
  flex-shrink: 0;
}

.scb-warn-badge {
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  color: var(--gabz-amber);
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
}

/* --- Right Pane Sticky Preview --- */
.scb-right {
  min-width: 0;
}

@media (min-width: 960px) {
  .scb-right {
    position: sticky;
    top: calc(var(--vp-nav-height) + 16px);
  }
}

.scb-preview-card {
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  overflow: hidden;
}

@media (min-width: 960px) {
  .scb-preview-card {
    max-height: calc(100vh - var(--vp-nav-height) - 34px);
  }
}

.scb-preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 12px 14px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.scb-preview-title {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.scb-live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--gabz-mint);
  box-shadow: 0 0 8px var(--gabz-mint);
  flex-shrink: 0;
}

.scb-preview-file {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.scb-preview-meta {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.scb-preview-actions {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.scb-btn-copy,
.scb-btn-dl {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.14s ease, filter 0.14s ease, border-color 0.14s ease;
}

.scb-btn-copy {
  border: 1px solid transparent;
  color: #06131c;
  background: linear-gradient(135deg, #19f5b2 0%, #00d696 100%);
  box-shadow: 0 4px 14px -4px rgba(25, 245, 178, 0.45);
}

.scb-btn-copy:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.scb-btn-copy.copied {
  background: var(--gabz-mint);
}

.scb-btn-dl {
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

.scb-btn-dl:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  transform: translateY(-1px);
}

.scb-btn-dl.downloaded {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

.scb-btn-ico {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
}

.scb-code-scroll {
  overflow: auto;
  flex: 1 1 auto;
  max-height: 460px;
  background: var(--vp-c-bg);
}

@media (min-width: 960px) {
  .scb-code-scroll {
    max-height: none;
  }
}

.scb-code-pre {
  margin: 0 !important;
  padding: 14px 16px !important;
  font-family: var(--vp-font-family-mono);
  font-size: 12.2px;
  line-height: 1.6;
  background: transparent !important;
  border: none !important;
  color: var(--vp-c-text-1);
  white-space: pre;
  tab-size: 2;
}

.scb-code-pre code {
  font-family: inherit;
  font-size: inherit;
  background: transparent !important;
  padding: 0 !important;
  color: inherit;
}

.scb-tok-comment {
  color: var(--vp-c-text-3);
  font-style: italic;
}

.scb-tok-kw {
  color: var(--gabz-mint);
  font-weight: 600;
}

.scb-tok-str {
  color: var(--gabz-amber);
}

.scb-tok-num {
  color: #38bdf8;
  font-weight: 600;
}

.scb-tok-ensure {
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.scb-tok-res {
  color: var(--vp-c-text-1);
}

.scb-tok-res.hl-core {
  color: var(--gabz-mint);
  font-weight: 700;
}

.scb-tok-res.hl-bob74 {
  color: var(--gabz-amber);
  font-weight: 700;
}

.scb-tok-res.hl-veh {
  color: #a78bfa;
  font-weight: 700;
}

.scb-preview-foot {
  padding: 9px 14px;
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--vp-c-text-2);
}
</style>

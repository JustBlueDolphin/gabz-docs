<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue'
import rawVehicles from '../../data/vehicles-catalog.json'

interface VehicleItem {
  model: string
  brand: string
  name: string
  price: number
  category: string
  categoryLabel: string
  type: string
  emergency: boolean
  liveries: number
  resource: string
  image: string
}

type FrameworkId = 'qbox' | 'esx' | 'qbcore' | 'vmenu' | 'json'
type RoundingMode = '1000' | '5000' | 'exact'

interface FrameworkMeta {
  id: FrameworkId
  label: string
  shortLabel: string
  filename: string
  targetPath: string
  lang: string
  mime: string
  usesPrices: boolean
}

interface CategoryOption {
  key: string
  label: string
  count: number
}

const FRAMEWORKS: FrameworkMeta[] = [
  {
    id: 'qbox',
    label: 'Qbox (Lua)',
    shortLabel: 'Qbox',
    filename: 'qbox_vehicles.lua',
    targetPath: 'qbx_core/shared/vehicles.lua',
    lang: 'LUA',
    mime: 'text/plain;charset=utf-8',
    usesPrices: true
  },
  {
    id: 'esx',
    label: 'ESX Legacy (SQL)',
    shortLabel: 'ESX Legacy',
    filename: 'esx_vehicles.sql',
    targetPath: 'esx_vehicleshop (SQL import)',
    lang: 'SQL',
    mime: 'application/sql;charset=utf-8',
    usesPrices: true
  },
  {
    id: 'qbcore',
    label: 'QBCore (Lua)',
    shortLabel: 'QBCore',
    filename: 'qbcore_vehicles.lua',
    targetPath: 'qb-core/shared/vehicles.lua',
    lang: 'LUA',
    mime: 'text/plain;charset=utf-8',
    usesPrices: true
  },
  {
    id: 'vmenu',
    label: 'vMenu (JSON)',
    shortLabel: 'vMenu',
    filename: 'vmenu_addons.json',
    targetPath: 'vMenu/config/addons.json',
    lang: 'JSON',
    mime: 'application/json;charset=utf-8',
    usesPrices: false
  },
  {
    id: 'json',
    label: 'Raw JSON',
    shortLabel: 'Raw JSON',
    filename: 'gabz_vehicles.json',
    targetPath: 'Custom scripts / APIs',
    lang: 'JSON',
    mime: 'application/json;charset=utf-8',
    usesPrices: true
  }
]

// Matches scripts/gen-vehicle-data.py LABEL dict 100%
const ESX_CATEGORY_LABEL: Record<string, string> = {
  super: 'Super',
  sports: 'Sports',
  sportsclassics: 'Sports Classics',
  muscle: 'Muscle',
  coupes: 'Coupes',
  sedans: 'Sedans',
  compacts: 'Compacts',
  suvs: 'SUVs',
  offroad: 'Offroad',
  vans: 'Vans',
  commercial: 'Commercial',
  industrial: 'Industrial',
  utility: 'Utility',
  service: 'Service',
  emergency: 'Emergency'
}

const NON_EMERGENCY_CATEGORY_KEYS = [
  'super',
  'sports',
  'sportsclassics',
  'muscle',
  'coupes',
  'sedans',
  'compacts',
  'suvs',
  'offroad',
  'vans',
  'commercial',
  'industrial',
  'utility',
  'service'
] as const

const CARS_ONLY_KEYS = new Set<string>([
  'super',
  'sports',
  'sportsclassics',
  'muscle',
  'coupes',
  'sedans',
  'compacts',
  'suvs',
  'offroad'
])

const MULTIPLIER_PRESETS = [
  { value: 0.5, label: '0.5×' },
  { value: 1, label: '1× (Default)' },
  { value: 2, label: '2×' },
  { value: 3, label: '3×' },
  { value: 5, label: '5×' },
  { value: 10, label: '10×' }
]

const PREVIEW_LINE_LIMIT = 35

const allVehicles = rawVehicles as VehicleItem[]
const customerVehicles = allVehicles.filter((v) => !v.emergency)

const categoryOptions: CategoryOption[] = NON_EMERGENCY_CATEGORY_KEYS.map((key) => {
  const matches = customerVehicles.filter((v) => v.category === key)
  return {
    key,
    label: matches[0]?.categoryLabel || ESX_CATEGORY_LABEL[key] || key,
    count: matches.length
  }
})

const activeFramework = ref<FrameworkId>('qbox')
const multiplier = ref<number>(1)
const rounding = ref<RoundingMode>('1000')
const qbShopInput = ref<string>('pdm')
const selectedCategories = ref<string[]>([...NON_EMERGENCY_CATEGORY_KEYS])
const expandedPreview = ref<boolean>(false)

const copied = ref(false)
const downloaded = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null
let downloadTimer: ReturnType<typeof setTimeout> | null = null

const currentFrameworkMeta = computed<FrameworkMeta>(
  () => FRAMEWORKS.find((f) => f.id === activeFramework.value) || FRAMEWORKS[0]
)

const effectiveMultiplier = computed<number>(() => {
  const n = Number(multiplier.value)
  if (!Number.isFinite(n) || n < 0) return 1
  return n
})

function computePrice(basePrice: number): number {
  const raw = basePrice * effectiveMultiplier.value
  if (rounding.value === '1000') {
    return Math.max(0, Math.round(raw / 1000) * 1000)
  }
  if (rounding.value === '5000') {
    return Math.max(0, Math.round(raw / 5000) * 5000)
  }
  return Math.max(0, Math.round(raw))
}

function luaStr(s: string): string {
  return "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"
}

function sqlStr(s: string): string {
  return "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "''") + "'"
}

const qbShopLuaExpr = computed<string>(() => {
  const cleaned = qbShopInput.value.trim().replace(/^\{|\}$/g, '').trim()
  if (!cleaned) return "'pdm'"
  const parts = cleaned
    .split(',')
    .map((token) => token.trim().replace(/^['"]|['"]$/g, '').trim())
    .filter(Boolean)
  if (parts.length === 0) return "'pdm'"
  if (parts.length === 1) return luaStr(parts[0])
  return `{ ${parts.map(luaStr).join(', ')} }`
})

const selectedSet = computed(() => new Set(selectedCategories.value))

interface ExportVehicle {
  model: string
  name: string
  brand: string
  price: number
  category: string
  type: string
}

const exportVehicles = computed<ExportVehicle[]>(() => {
  const allowed = selectedSet.value
  return customerVehicles
    .filter((v) => allowed.has(v.category))
    .map((v) => ({
      model: v.model,
      name: v.name,
      brand: v.brand,
      price: computePrice(v.price),
      category: v.category,
      type: v.type
    }))
})

const priceStats = computed(() => {
  if (exportVehicles.value.length === 0) {
    return { min: 0, max: 0 }
  }
  let min = Infinity
  let max = -Infinity
  for (const v of exportVehicles.value) {
    if (v.price < min) min = v.price
    if (v.price > max) max = v.price
  }
  return { min, max }
})

const generatedContent = computed<string>(() => {
  const cars = exportVehicles.value
  if (cars.length === 0) return ''

  const head = `-- Gabz vehicles (${cars.length} cars). Generated from the customer pack.\n`

  if (activeFramework.value === 'qbox') {
    return (
      head +
      '-- Paste inside the `return { ... }` table in qbx_core/shared/vehicles.lua\n' +
      cars
        .map(
          (c) =>
            `    ${c.model} = {\n` +
            `        name = ${luaStr(c.name)},\n` +
            `        brand = ${luaStr(c.brand)},\n` +
            `        model = '${c.model}',\n` +
            `        price = ${c.price},\n` +
            `        category = '${c.category}',\n` +
            `        type = '${c.type}',\n` +
            `        hash = \`${c.model}\`,\n` +
            `    },\n`
        )
        .join('')
    )
  }

  if (activeFramework.value === 'qbcore') {
    const shopExpr = qbShopLuaExpr.value
    return (
      head +
      '-- Paste inside the `local Vehicles = { ... }` list in qb-core/shared/vehicles.lua\n' +
      cars
        .map(
          (c) =>
            `    { model = '${c.model}', name = ${luaStr(c.name)}, brand = ${luaStr(c.brand)}, price = ${c.price}, ` +
            `category = '${c.category}', type = '${c.type}', shop = ${shopExpr} },\n`
        )
        .join('')
    )
  }

  if (activeFramework.value === 'esx') {
    const used = Array.from(new Set(cars.map((c) => c.category))).sort()
    const catValues = used
      .map((k) => `(${sqlStr(k)}, ${sqlStr(ESX_CATEGORY_LABEL[k] || k)})`)
      .join(',\n')
    const vehValues = cars
      .map((c) => `(${sqlStr(c.name)}, ${sqlStr(c.model)}, ${c.price}, ${sqlStr(c.category)})`)
      .join(',\n')

    return (
      head +
      '-- Import into your ESX database (esx_vehicleshop).\n\n' +
      'INSERT IGNORE INTO `vehicle_categories` (`name`, `label`) VALUES\n' +
      catValues +
      ';\n\n' +
      'INSERT INTO `vehicles` (`name`, `model`, `price`, `category`) VALUES\n' +
      vehValues +
      '\nON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `price` = VALUES(`price`), `category` = VALUES(`category`);\n'
    )
  }

  if (activeFramework.value === 'vmenu') {
    return JSON.stringify({ vehicles: cars.map((c) => c.model) }, null, 2) + '\n'
  }

  // Raw JSON (exact schema of docs/public/downloads/gabz_vehicles.json)
  return JSON.stringify(cars, null, 2) + '\n'
})

const allLines = computed<string[]>(() => {
  if (!generatedContent.value) return []
  const trimmed = generatedContent.value.endsWith('\n')
    ? generatedContent.value.slice(0, -1)
    : generatedContent.value
  return trimmed.split('\n')
})

const totalLineCount = computed(() => allLines.value.length)

const hiddenLineCount = computed(() =>
  expandedPreview.value ? 0 : Math.max(0, totalLineCount.value - PREVIEW_LINE_LIMIT)
)

const previewText = computed(() => {
  if (expandedPreview.value || totalLineCount.value <= PREVIEW_LINE_LIMIT) {
    return generatedContent.value
  }
  return allLines.value.slice(0, PREVIEW_LINE_LIMIT).join('\n')
})

const fileSizeLabel = computed(() => {
  const bytes = generatedContent.value.length
  if (bytes === 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
})

const isAllSelected = computed(
  () => selectedCategories.value.length === NON_EMERGENCY_CATEGORY_KEYS.length
)

const isCarsOnlySelected = computed(
  () =>
    selectedCategories.value.length === CARS_ONLY_KEYS.size &&
    selectedCategories.value.every((k) => CARS_ONLY_KEYS.has(k))
)

function formatUsd(n: number): string {
  return '$' + n.toLocaleString('en-US')
}

function toggleCategory(key: string) {
  if (selectedSet.value.has(key)) {
    selectedCategories.value = selectedCategories.value.filter((k) => k !== key)
  } else {
    selectedCategories.value = [...selectedCategories.value, key]
  }
}

function selectAllCategories() {
  selectedCategories.value = [...NON_EMERGENCY_CATEGORY_KEYS]
}

function selectCarsOnly() {
  selectedCategories.value = NON_EMERGENCY_CATEGORY_KEYS.filter((k) => CARS_ONLY_KEYS.has(k))
}

function clearCategories() {
  selectedCategories.value = []
}

function setMultiplier(val: number) {
  multiplier.value = val
}

function onCustomMultiplierInput(e: Event) {
  const val = parseFloat((e.target as HTMLInputElement).value)
  if (Number.isFinite(val) && val >= 0) {
    multiplier.value = val
  }
}

async function copyFullFile() {
  const content = generatedContent.value
  if (!content) return

  let ok = false
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(content)
      ok = true
    } catch {
      ok = false
    }
  }
  if (!ok && typeof document !== 'undefined') {
    try {
      const ta = document.createElement('textarea')
      ta.value = content
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      ok = document.execCommand('copy')
      document.body.removeChild(ta)
    } catch {
      ok = false
    }
  }

  if (ok) {
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  }
}

function downloadFile() {
  const content = generatedContent.value
  if (!content || typeof window === 'undefined' || typeof document === 'undefined') return

  const meta = currentFrameworkMeta.value
  const blob = new Blob([content], { type: meta.mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = meta.filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)

  downloaded.value = true
  if (downloadTimer) clearTimeout(downloadTimer)
  downloadTimer = setTimeout(() => {
    downloaded.value = false
  }, 2000)
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
  if (downloadTimer) clearTimeout(downloadTimer)
})
</script>

<template>
  <div class="dg-root">
    <!-- Framework Tabs -->
    <div class="dg-tabs" role="tablist" aria-label="Target FiveM framework">
      <button
        v-for="fw in FRAMEWORKS"
        :key="fw.id"
        type="button"
        role="tab"
        :aria-selected="activeFramework === fw.id"
        class="dg-tab"
        :class="{ active: activeFramework === fw.id }"
        @click="activeFramework = fw.id"
      >
        <span>{{ fw.label }}</span>
      </button>
    </div>

    <!-- Controls Panel -->
    <div class="dg-panel">
      <!-- Price Economy Controls -->
      <div class="dg-section">
        <div class="dg-section-head">
          <div class="dg-section-title">
            <span>Economy Price Multiplier</span>
            <span v-if="!currentFrameworkMeta.usesPrices" class="dg-note-pill">
              vMenu uses spawn codes only
            </span>
          </div>
          <span v-if="currentFrameworkMeta.usesPrices" class="dg-example-pill">
            Example: $150,000 → <strong>{{ formatUsd(computePrice(150000)) }}</strong>
          </span>
        </div>

        <div class="dg-price-controls" :class="{ muted: !currentFrameworkMeta.usesPrices }">
          <div class="dg-preset-group">
            <button
              v-for="preset in MULTIPLIER_PRESETS"
              :key="preset.value"
              type="button"
              class="dg-chip"
              :class="{ active: effectiveMultiplier === preset.value }"
              @click="setMultiplier(preset.value)"
            >
              {{ preset.label }}
            </button>

            <label class="dg-custom-mult" title="Custom price multiplier">
              <span class="dg-custom-label">Custom</span>
              <input
                type="number"
                class="dg-mult-input"
                :value="multiplier"
                min="0"
                max="100"
                step="0.1"
                aria-label="Custom price multiplier"
                @input="onCustomMultiplierInput"
              />
              <span class="dg-mult-x">×</span>
            </label>
          </div>

          <div class="dg-round-group" role="radiogroup" aria-label="Price rounding">
            <button
              type="button"
              class="dg-seg-btn"
              :class="{ active: rounding === '1000' }"
              @click="rounding = '1000'"
            >
              Round to $1,000
            </button>
            <button
              type="button"
              class="dg-seg-btn"
              :class="{ active: rounding === '5000' }"
              @click="rounding = '5000'"
            >
              Round to $5,000
            </button>
            <button
              type="button"
              class="dg-seg-btn"
              :class="{ active: rounding === 'exact' }"
              @click="rounding = 'exact'"
            >
              Exact
            </button>
          </div>
        </div>
      </div>

      <!-- QBCore Shop Option -->
      <div v-if="activeFramework === 'qbcore'" class="dg-section dg-qb-section">
        <div class="dg-section-head">
          <div class="dg-section-title">
            <span>QBCore Shop Assignment</span>
            <span class="dg-badge-qb">QBCore Only</span>
          </div>
          <code class="dg-shop-preview">shop = {{ qbShopLuaExpr }}</code>
        </div>

        <div class="dg-qb-row">
          <input
            v-model="qbShopInput"
            type="text"
            class="dg-shop-input"
            placeholder="pdm (or luxury, or 'pdm', 'luxury')"
            aria-label="QBCore dealership shop name"
          />
          <div class="dg-qb-presets">
            <button
              type="button"
              class="dg-mini-pill"
              :class="{ active: qbShopInput.trim() === 'pdm' }"
              @click="qbShopInput = 'pdm'"
            >
              pdm
            </button>
            <button
              type="button"
              class="dg-mini-pill"
              :class="{ active: qbShopInput.trim() === 'luxury' }"
              @click="qbShopInput = 'luxury'"
            >
              luxury
            </button>
            <button
              type="button"
              class="dg-mini-pill"
              :class="{ active: qbShopInput.trim() === `'pdm', 'luxury'` }"
              @click="qbShopInput = `'pdm', 'luxury'`"
            >
              'pdm', 'luxury'
            </button>
          </div>
        </div>
      </div>

      <!-- Category Filter Pills -->
      <div class="dg-section">
        <div class="dg-section-head">
          <div class="dg-section-title">
            <span>Vehicle Categories</span>
            <span class="dg-cat-summary">
              {{ selectedCategories.length }} / {{ categoryOptions.length }} active
            </span>
          </div>

          <div class="dg-cat-quick">
            <button
              type="button"
              class="dg-quick-btn"
              :class="{ active: isAllSelected }"
              @click="selectAllCategories"
            >
              All ({{ customerVehicles.length }})
            </button>
            <button
              type="button"
              class="dg-quick-btn"
              :class="{ active: isCarsOnlySelected }"
              @click="selectCarsOnly"
            >
              Cars Only (No Trucks)
            </button>
            <button
              type="button"
              class="dg-quick-btn"
              :disabled="selectedCategories.length === 0"
              @click="clearCategories"
            >
              None
            </button>
          </div>
        </div>

        <div class="dg-cat-pills">
          <button
            v-for="cat in categoryOptions"
            :key="cat.key"
            type="button"
            class="dg-cat-pill"
            :class="{ checked: selectedSet.has(cat.key) }"
            :aria-pressed="selectedSet.has(cat.key)"
            @click="toggleCategory(cat.key)"
          >
            <span class="dg-cat-check" aria-hidden="true">
              {{ selectedSet.has(cat.key) ? '✓' : '' }}
            </span>
            <span>{{ cat.label }}</span>
            <span class="dg-cat-n">{{ cat.count }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Live Stats Strip -->
    <div class="dg-stats-strip">
      <div class="dg-stat">
        <span class="dg-stat-label">Selected</span>
        <span class="dg-stat-val">
          <strong>{{ exportVehicles.length }}</strong> vehicles selected
        </span>
      </div>

      <div class="dg-stat">
        <span class="dg-stat-label">Price Range</span>
        <span class="dg-stat-val dg-tabular">
          <template v-if="exportVehicles.length > 0">
            {{ formatUsd(priceStats.min) }} – {{ formatUsd(priceStats.max) }}
          </template>
          <template v-else>—</template>
        </span>
      </div>

      <div class="dg-stat dg-stat-path">
        <span class="dg-stat-label">Target File</span>
        <code class="dg-path-code">{{ currentFrameworkMeta.targetPath }}</code>
      </div>
    </div>

    <!-- Live Code Preview & Export -->
    <div class="dg-preview-box">
      <div class="dg-preview-bar">
        <div class="dg-preview-meta">
          <span class="dg-lang-badge">{{ currentFrameworkMeta.lang }}</span>
          <code class="dg-filename">{{ currentFrameworkMeta.filename }}</code>
          <span v-if="exportVehicles.length > 0" class="dg-file-stats">
            {{ totalLineCount.toLocaleString('en-US') }} lines · {{ fileSizeLabel }}
          </span>
        </div>

        <div class="dg-preview-actions">
          <button
            type="button"
            class="dg-action-copy"
            :class="{ done: copied }"
            :disabled="exportVehicles.length === 0"
            @click="copyFullFile"
          >
            <svg v-if="!copied" class="dg-btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <span>{{ copied ? 'Copied Full File ✓' : 'Copy Full File' }}</span>
          </button>

          <button
            type="button"
            class="dg-action-download"
            :class="{ done: downloaded }"
            :disabled="exportVehicles.length === 0"
            @click="downloadFile"
          >
            <svg class="dg-btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>{{ downloaded ? 'Downloaded ✓' : `Download ${currentFrameworkMeta.filename}` }}</span>
          </button>
        </div>
      </div>

      <div v-if="exportVehicles.length > 0" class="dg-code-wrap">
        <pre class="dg-code-pre"><code>{{ previewText }}</code></pre>

        <div v-if="totalLineCount > PREVIEW_LINE_LIMIT" class="dg-more-bar">
          <span v-if="!expandedPreview" class="dg-more-label">
            ... +{{ hiddenLineCount.toLocaleString('en-US') }} more lines
            <span class="dg-more-hint">(Copy &amp; Download always include the complete file)</span>
          </span>
          <span v-else class="dg-more-label">
            Showing all {{ totalLineCount.toLocaleString('en-US') }} lines
          </span>
          <button
            type="button"
            class="dg-expand-btn"
            @click="expandedPreview = !expandedPreview"
          >
            {{ expandedPreview ? 'Collapse to 35 lines' : 'Preview full file' }}
          </button>
        </div>
      </div>

      <div v-else class="dg-empty-preview">
        <p>Select at least one vehicle category above to generate <code>{{ currentFrameworkMeta.filename }}</code>.</p>
        <button type="button" class="dg-action-download" @click="selectAllCategories">
          Select all 14 categories
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dg-root {
  margin: 20px 0 32px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* --- Framework Tabs --- */
.dg-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 6px;
  border-radius: 13px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
}

.dg-tab {
  flex: 1 1 130px;
  padding: 9px 14px;
  border-radius: 9px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
  text-align: center;
}

.dg-tab:hover {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.dg-tab.active {
  color: #06131c;
  background: linear-gradient(135deg, #19f5b2 0%, #00d696 100%);
  box-shadow: 0 6px 18px -6px rgba(25, 245, 178, 0.55);
}

/* --- Controls Panel --- */
.dg-panel {
  border-radius: 14px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dg-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dg-section + .dg-section {
  padding-top: 14px;
  border-top: 1px solid var(--vp-c-divider);
}

.dg-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.dg-section-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.dg-note-pill {
  font-size: 11px;
  font-weight: 600;
  color: var(--gabz-amber);
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
  padding: 2px 8px;
  border-radius: 999px;
}

.dg-example-pill {
  font-size: 12px;
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}

.dg-example-pill strong {
  color: var(--gabz-mint);
}

/* --- Multiplier & Rounding --- */
.dg-price-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  transition: opacity 0.15s ease;
}

.dg-price-controls.muted {
  opacity: 0.52;
}

.dg-preset-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.dg-chip {
  padding: 6px 11px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  font-variant-numeric: tabular-nums;
  transition: all 0.14s ease;
}

.dg-chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.dg-chip.active {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

.dg-custom-mult {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px 3px 10px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
}

.dg-custom-mult:focus-within {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.dg-custom-label {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--vp-c-text-3);
}

.dg-mult-input {
  width: 54px;
  padding: 3px 4px;
  font-size: 12.5px;
  font-weight: 700;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
  background: transparent;
  border: none;
  outline: none;
  text-align: right;
  font-variant-numeric: tabular-nums;
  -moz-appearance: textfield;
}

.dg-mult-input::-webkit-outer-spin-button,
.dg-mult-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.dg-mult-x {
  font-size: 12px;
  font-weight: 700;
  color: var(--vp-c-text-3);
}

.dg-round-group {
  display: inline-flex;
  padding: 3px;
  border-radius: 9px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  gap: 2px;
}

.dg-seg-btn {
  padding: 5px 10px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.14s ease;
  white-space: nowrap;
}

.dg-seg-btn:hover {
  color: var(--vp-c-text-1);
}

.dg-seg-btn.active {
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
  font-weight: 700;
}

/* --- QBCore Shop Section --- */
.dg-badge-qb {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--gabz-mint);
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
  padding: 2px 7px;
  border-radius: 999px;
}

.dg-shop-preview {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--gabz-mint) !important;
  background: var(--gabz-mint-soft) !important;
  padding: 2px 8px !important;
  border-radius: 6px;
}

.dg-qb-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.dg-shop-input {
  flex: 1 1 240px;
  padding: 8px 12px;
  font-size: 13px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.dg-shop-input:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.dg-qb-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.dg-mini-pill {
  padding: 5px 10px;
  font-size: 11.5px;
  font-family: var(--vp-font-family-mono);
  font-weight: 600;
  border-radius: 7px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.14s ease;
}

.dg-mini-pill:hover,
.dg-mini-pill.active {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

/* --- Categories --- */
.dg-cat-summary {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.dg-cat-quick {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.dg-quick-btn {
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.14s ease;
}

.dg-quick-btn:hover:not(:disabled) {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.dg-quick-btn.active {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

.dg-quick-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.dg-cat-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.dg-cat-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-3);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.14s ease;
}

.dg-cat-pill:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.dg-cat-pill.checked {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--vp-c-text-1);
}

.dg-cat-check {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  border: 1px solid var(--vp-c-border);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
}

.dg-cat-pill.checked .dg-cat-check {
  border-color: var(--gabz-mint);
  background: var(--gabz-mint);
  color: #06131c;
}

.dg-cat-n {
  font-size: 11px;
  opacity: 0.72;
  font-variant-numeric: tabular-nums;
}

/* --- Live Stats Strip --- */
.dg-stats-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.dg-stat {
  padding: 11px 14px;
  border-radius: 12px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.dg-stat-label {
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--vp-c-text-3);
}

.dg-stat-val {
  font-size: 14px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.dg-stat-val strong {
  color: var(--gabz-mint);
  font-weight: 800;
}

.dg-tabular {
  font-variant-numeric: tabular-nums;
}

.dg-path-code {
  font-family: var(--vp-font-family-mono);
  font-size: 12px !important;
  font-weight: 600;
  color: var(--vp-c-brand-1) !important;
  background: transparent !important;
  padding: 0 !important;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* --- Code Preview Box --- */
.dg-preview-box {
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--gabz-card-border);
  background: #0a0e1a;
  box-shadow: var(--gabz-card-shadow);
}

.dg-preview-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 11px 14px;
  background: #101627;
  border-bottom: 1px solid rgba(148, 163, 184, 0.15);
}

.dg-preview-meta {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}

.dg-lang-badge {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #19f5b2;
  background: rgba(25, 245, 178, 0.14);
  border: 1px solid rgba(25, 245, 178, 0.34);
  padding: 2px 7px;
  border-radius: 6px;
}

.dg-filename {
  font-family: var(--vp-font-family-mono);
  font-size: 13px !important;
  font-weight: 700;
  color: #f1f5f9 !important;
  background: transparent !important;
  padding: 0 !important;
}

.dg-file-stats {
  font-size: 11.5px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.dg-preview-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dg-btn-ico {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.dg-action-copy {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.dg-action-copy:hover:not(:disabled) {
  border-color: #19f5b2;
  color: #19f5b2;
}

.dg-action-copy.done {
  border-color: rgba(25, 245, 178, 0.45);
  background: rgba(25, 245, 178, 0.16);
  color: #19f5b2;
}

.dg-action-download {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 8px;
  border: none;
  background: linear-gradient(135deg, #19f5b2 0%, #00d696 100%);
  color: #06131c;
  font-size: 12.5px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 6px 18px -6px rgba(25, 245, 178, 0.5);
  transition: transform 0.14s ease, filter 0.14s ease;
}

.dg-action-download:hover:not(:disabled) {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.dg-action-copy:disabled,
.dg-action-download:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
}

.dg-code-wrap {
  position: relative;
}

.dg-code-pre {
  margin: 0 !important;
  padding: 16px 18px !important;
  overflow-x: auto;
  max-height: 540px;
  overflow-y: auto;
  background: #0a0e1a !important;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.6;
  color: #dbeafe;
}

.dg-code-pre code {
  font-family: inherit;
  color: inherit !important;
  background: transparent !important;
  padding: 0 !important;
  white-space: pre;
}

.dg-more-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 16px;
  background: linear-gradient(180deg, rgba(10, 14, 26, 0.92) 0%, #101627 100%);
  border-top: 1px solid rgba(148, 163, 184, 0.14);
}

.dg-more-label {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 600;
  color: #19f5b2;
}

.dg-more-hint {
  font-family: var(--vp-font-family-base);
  font-weight: 500;
  color: #94a3b8;
  margin-left: 6px;
}

.dg-expand-btn {
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(255, 255, 255, 0.04);
  color: #e2e8f0;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.14s ease, color 0.14s ease;
}

.dg-expand-btn:hover {
  border-color: #19f5b2;
  color: #19f5b2;
}

.dg-empty-preview {
  padding: 36px 20px;
  text-align: center;
  color: #94a3b8;
  font-size: 13.5px;
}

.dg-empty-preview p {
  margin: 0 0 14px !important;
}

.dg-empty-preview code {
  color: #19f5b2 !important;
  background: rgba(25, 245, 178, 0.12) !important;
  padding: 2px 6px !important;
  border-radius: 5px;
}

@media (max-width: 720px) {
  .dg-stats-strip {
    grid-template-columns: 1fr;
  }

  .dg-panel {
    padding: 14px;
  }

  .dg-round-group {
    width: 100%;
    justify-content: space-between;
  }

  .dg-seg-btn {
    flex: 1;
    text-align: center;
  }
}
</style>

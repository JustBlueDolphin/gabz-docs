<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { withBase } from 'vitepress'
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

type SortKey = 'default' | 'price-desc' | 'price-asc' | 'name-asc' | 'liveries-desc'

interface CategoryDef {
  key: string
  label: string
}

const BATCH_SIZE = 36

const CATEGORY_ORDER: CategoryDef[] = [
  { key: 'all', label: 'All' },
  { key: 'super', label: 'Super' },
  { key: 'sports', label: 'Sports' },
  { key: 'sportsclassics', label: 'Sports Classic' },
  { key: 'muscle', label: 'Muscle' },
  { key: 'coupes', label: 'Coupes' },
  { key: 'sedans', label: 'Sedans' },
  { key: 'compacts', label: 'Compacts' },
  { key: 'suvs', label: 'SUV' },
  { key: 'offroad', label: 'Offroad' },
  { key: 'vans', label: 'Vans' },
  { key: 'commercial', label: 'Commercial' },
  { key: 'industrial', label: 'Industrial' },
  { key: 'utility', label: 'Utility' },
  { key: 'service', label: 'Service' },
  { key: 'emergency', label: 'Emergency' }
]

const vehicles = rawVehicles as VehicleItem[]

const totalEmergencyCount = vehicles.filter((v) => v.emergency).length
const totalLiveryCount = vehicles.filter((v) => v.liveries > 0).length

const searchQuery = ref('')
const sortBy = ref<SortKey>('default')
const showEmergency = ref(true)
const liveryOnly = ref(false)
const copyAsCommand = ref(false)
const activeCategory = ref<string>('all')
const visibleLimit = ref<number>(BATCH_SIZE)

const searchInputEl = ref<HTMLInputElement | null>(null)
const isClient = ref(false)
const selectedVehicle = ref<VehicleItem | null>(null)
const brokenImages = ref<Record<string, boolean>>({})

// Per-button copy feedback state
const copiedCardModel = ref<string>('')
const copiedModalKey = ref<'' | 'code' | 'cmd'>('')
let cardCopyTimer: ReturnType<typeof setTimeout> | null = null
let modalCopyTimer: ReturnType<typeof setTimeout> | null = null

function matchesSearch(v: VehicleItem, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return true
  const haystack = `${v.model} ${v.brand} ${v.name} ${v.categoryLabel} ${v.resource}`.toLowerCase()
  if (haystack.includes(q)) return true
  const tokens = q.split(/\s+/).filter(Boolean)
  return tokens.length > 1 && tokens.every((t) => haystack.includes(t))
}

// Vehicles after search + emergency + livery toggles (before category pill filter)
const preCategoryVehicles = computed(() => {
  return vehicles.filter((v) => {
    if (!showEmergency.value && v.emergency) return false
    if (liveryOnly.value && v.liveries <= 0) return false
    return matchesSearch(v, searchQuery.value)
  })
})

const categoryCounts = computed<Record<string, number>>(() => {
  const counts: Record<string, number> = { all: preCategoryVehicles.value.length }
  for (const cat of CATEGORY_ORDER) {
    if (cat.key !== 'all') counts[cat.key] = 0
  }
  for (const v of preCategoryVehicles.value) {
    counts[v.category] = (counts[v.category] || 0) + 1
  }
  return counts
})

const filteredVehicles = computed<VehicleItem[]>(() => {
  const list =
    activeCategory.value === 'all'
      ? preCategoryVehicles.value.slice()
      : preCategoryVehicles.value.filter((v) => v.category === activeCategory.value)

  switch (sortBy.value) {
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name))
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name))
    case 'name-asc':
      return list.sort((a, b) => a.name.localeCompare(b.name) || a.brand.localeCompare(b.brand))
    case 'liveries-desc':
      return list.sort((a, b) => b.liveries - a.liveries || a.name.localeCompare(b.name))
    default:
      return list
  }
})

const displayedVehicles = computed(() => filteredVehicles.value.slice(0, visibleLimit.value))
const remainingCount = computed(() => Math.max(0, filteredVehicles.value.length - visibleLimit.value))

const hasActiveFilters = computed(
  () =>
    searchQuery.value.trim() !== '' ||
    activeCategory.value !== 'all' ||
    !showEmergency.value ||
    liveryOnly.value ||
    sortBy.value !== 'default'
)

const selectedIndex = computed(() => {
  if (!selectedVehicle.value) return -1
  return filteredVehicles.value.findIndex((v) => v.model === selectedVehicle.value?.model)
})

function formatPrice(amount: number): string {
  return '$' + amount.toLocaleString('en-US')
}

function getCopyPayload(model: string): string {
  return copyAsCommand.value ? `/car ${model}` : model
}

async function writeToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // fall through to textarea fallback
    }
  }
  if (typeof document === 'undefined') return false
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

async function copyCardSpawn(v: VehicleItem) {
  const ok = await writeToClipboard(getCopyPayload(v.model))
  if (!ok) return
  copiedCardModel.value = v.model
  if (cardCopyTimer) clearTimeout(cardCopyTimer)
  cardCopyTimer = setTimeout(() => {
    copiedCardModel.value = ''
  }, 1600)
}

async function copyModalSpawn(kind: 'code' | 'cmd') {
  if (!selectedVehicle.value) return
  const payload = kind === 'cmd' ? `/car ${selectedVehicle.value.model}` : selectedVehicle.value.model
  const ok = await writeToClipboard(payload)
  if (!ok) return
  copiedModalKey.value = kind
  if (modalCopyTimer) clearTimeout(modalCopyTimer)
  modalCopyTimer = setTimeout(() => {
    copiedModalKey.value = ''
  }, 1600)
}

function selectCategory(key: string) {
  if (key === 'emergency' && !showEmergency.value) {
    showEmergency.value = true
  }
  activeCategory.value = key
}

function resetFilters() {
  searchQuery.value = ''
  sortBy.value = 'default'
  showEmergency.value = true
  liveryOnly.value = false
  activeCategory.value = 'all'
  visibleLimit.value = BATCH_SIZE
}

function showMore() {
  visibleLimit.value += BATCH_SIZE
}

function showAll() {
  visibleLimit.value = filteredVehicles.value.length
}

function openModal(v: VehicleItem) {
  selectedVehicle.value = v
  copiedModalKey.value = ''
}

function closeModal() {
  selectedVehicle.value = null
  copiedModalKey.value = ''
}

function stepModal(delta: number) {
  if (!selectedVehicle.value || filteredVehicles.value.length <= 1) return
  const idx = selectedIndex.value
  if (idx === -1) return
  const nextIdx = (idx + delta + filteredVehicles.value.length) % filteredVehicles.value.length
  selectedVehicle.value = filteredVehicles.value[nextIdx]
  copiedModalKey.value = ''
}

function markImageError(model: string) {
  brokenImages.value = { ...brokenImages.value, [model]: true }
}

function onKeyDown(e: KeyboardEvent) {
  if (selectedVehicle.value) {
    if (e.key === 'Escape') {
      e.preventDefault()
      closeModal()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      stepModal(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      stepModal(-1)
    }
    return
  }

  const tag = (document.activeElement?.tagName || '').toUpperCase()
  if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
    e.preventDefault()
    searchInputEl.value?.focus()
  }
}

watch(showEmergency, (enabled) => {
  if (!enabled && activeCategory.value === 'emergency') {
    activeCategory.value = 'all'
  }
})

watch([searchQuery, sortBy, showEmergency, liveryOnly, activeCategory], () => {
  visibleLimit.value = BATCH_SIZE
})

watch(selectedVehicle, (val) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = val ? 'hidden' : ''
})

onMounted(() => {
  isClient.value = true
  window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeyDown)
  }
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  if (cardCopyTimer) clearTimeout(cardCopyTimer)
  if (modalCopyTimer) clearTimeout(modalCopyTimer)
})
</script>

<template>
  <div class="vg-root">
    <!-- Sticky Glass Toolbar -->
    <div class="vg-toolbar">
      <div class="vg-row-top">
        <div class="vg-search-wrap">
          <svg class="vg-search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref="searchInputEl"
            v-model="searchQuery"
            type="search"
            class="vg-search-input"
            placeholder="Search spawn code, brand, name, class, or resource..."
            aria-label="Search Gabz vehicles"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="vg-clear-btn"
            aria-label="Clear search"
            @click="searchQuery = ''"
          >
            ✕
          </button>
          <kbd v-else class="vg-kbd-hint">/</kbd>
        </div>

        <div class="vg-sort-wrap">
          <label class="vg-sr-only" for="vg-sort-select">Sort vehicles</label>
          <select id="vg-sort-select" v-model="sortBy" class="vg-sort-select">
            <option value="default">Category (Default)</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="name-asc">Name A → Z</option>
            <option value="liveries-desc">Most Liveries</option>
          </select>
        </div>

        <div class="vg-count" aria-live="polite">
          <strong>{{ filteredVehicles.length }}</strong>
          <span class="vg-count-sep">/</span>
          <span>{{ vehicles.length }}</span>
          <span class="vg-count-label">vehicles</span>
        </div>
      </div>

      <!-- Toggle Chips Row -->
      <div class="vg-row-toggles">
        <button
          type="button"
          class="vg-toggle vg-toggle-amber"
          :class="{ active: showEmergency }"
          :aria-pressed="showEmergency"
          @click="showEmergency = !showEmergency"
        >
          <span class="vg-toggle-dot" aria-hidden="true"></span>
          <span>Show Emergency Pack</span>
          <span class="vg-toggle-n">{{ totalEmergencyCount }}</span>
        </button>

        <button
          type="button"
          class="vg-toggle vg-toggle-mint"
          :class="{ active: liveryOnly }"
          :aria-pressed="liveryOnly"
          @click="liveryOnly = !liveryOnly"
        >
          <span class="vg-toggle-dot" aria-hidden="true"></span>
          <span>Livery-Ready Only</span>
          <span class="vg-toggle-n">{{ totalLiveryCount }}</span>
        </button>

        <button
          type="button"
          class="vg-toggle vg-toggle-cmd"
          :class="{ active: copyAsCommand }"
          :aria-pressed="copyAsCommand"
          @click="copyAsCommand = !copyAsCommand"
        >
          <span class="vg-toggle-dot" aria-hidden="true"></span>
          <span>Copy <code>/car</code> command</span>
        </button>

        <button
          v-if="hasActiveFilters"
          type="button"
          class="vg-reset-inline"
          @click="resetFilters"
        >
          Reset filters
        </button>
      </div>

      <!-- Category Filter Pills -->
      <div class="vg-categories" role="tablist" aria-label="Filter by vehicle category">
        <button
          v-for="cat in CATEGORY_ORDER"
          :key="cat.key"
          type="button"
          role="tab"
          :aria-selected="activeCategory === cat.key"
          class="vg-cat-pill"
          :class="{
            active: activeCategory === cat.key,
            'is-emergency': cat.key === 'emergency',
            'is-zero': (categoryCounts[cat.key] || 0) === 0 && cat.key !== 'emergency'
          }"
          @click="selectCategory(cat.key)"
        >
          <span>{{ cat.label }}</span>
          <span class="vg-cat-n">{{ categoryCounts[cat.key] || 0 }}</span>
        </button>
      </div>
    </div>

    <!-- Vehicle Grid -->
    <div v-if="displayedVehicles.length > 0" class="vg-grid">
      <article
        v-for="v in displayedVehicles"
        :key="v.model"
        class="vg-card"
        :class="{ 'is-emergency': v.emergency }"
      >
        <!-- Studio Cutout Stage (opens Lightbox) -->
        <button
          type="button"
          class="vg-stage"
          :aria-label="`Inspect ${v.brand} ${v.name} details`"
          @click="openModal(v)"
        >
          <div class="vg-stage-badges">
            <span class="vg-badge vg-badge-cat">{{ v.categoryLabel }}</span>
            <div class="vg-stage-badges-right">
              <span v-if="v.emergency" class="vg-badge vg-badge-emerg">Emergency Pack</span>
              <span v-if="v.liveries > 0" class="vg-badge vg-badge-livery">
                {{ v.liveries }} {{ v.liveries === 1 ? 'livery' : 'liveries' }}
              </span>
            </div>
          </div>

          <div class="vg-img-frame">
            <img
              v-if="!brokenImages[v.model]"
              :src="v.image"
              :alt="`${v.brand} ${v.name}`"
              class="vg-img"
              loading="lazy"
              decoding="async"
              @error="markImageError(v.model)"
            />
            <div v-else class="vg-img-fallback">
              <span>{{ v.model }}</span>
            </div>
          </div>

          <div class="vg-stage-floor" aria-hidden="true"></div>
          <span class="vg-zoom-hint" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3M11 8v6M8 11h6" />
            </svg>
            Inspect
          </span>
        </button>

        <!-- Card Meta & Copy Button -->
        <div class="vg-card-body">
          <div class="vg-card-meta">
            <div class="vg-card-top">
              <span class="vg-brand">{{ v.brand }}</span>
              <span class="vg-price">{{ formatPrice(v.price) }}</span>
            </div>
            <h3 class="vg-name" :title="`${v.brand} ${v.name}`">{{ v.name }}</h3>
          </div>

          <button
            type="button"
            class="vg-spawn-btn"
            :class="{ copied: copiedCardModel === v.model }"
            :title="`Click to copy ${getCopyPayload(v.model)}`"
            @click.stop="copyCardSpawn(v)"
          >
            <code class="vg-spawn-code">{{ getCopyPayload(v.model) }}</code>
            <span class="vg-spawn-state">
              <template v-if="copiedCardModel === v.model">Copied ✓</template>
              <template v-else>
                <svg class="vg-copy-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Copy
              </template>
            </span>
          </button>
        </div>
      </article>
    </div>

    <!-- Empty State -->
    <div v-else class="vg-empty">
      <div class="vg-empty-title">No vehicles match your current filters</div>
      <p class="vg-empty-desc">
        Try clearing your search query, disabling Livery-Ready Only, or switching back to All categories.
      </p>
      <button type="button" class="vg-btn-primary" @click="resetFilters">
        Reset all filters
      </button>
    </div>

    <!-- Batched Pagination Bar -->
    <div v-if="remainingCount > 0" class="vg-load-bar">
      <span class="vg-load-info">
        Showing <strong>{{ displayedVehicles.length }}</strong> of <strong>{{ filteredVehicles.length }}</strong> matching vehicles
      </span>
      <div class="vg-load-actions">
        <button type="button" class="vg-btn-secondary" @click="showMore">
          Show {{ Math.min(BATCH_SIZE, remainingCount) }} more
        </button>
        <button type="button" class="vg-btn-primary" @click="showAll">
          Show all {{ filteredVehicles.length }} vehicles
        </button>
      </div>
    </div>

    <!-- Detail Modal / Lightbox (Client-only Teleport for 100% SSR safety) -->
    <Teleport v-if="isClient" to="body">
      <Transition name="vg-modal-fade">
        <div
          v-if="selectedVehicle"
          class="vg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          :aria-label="`${selectedVehicle.brand} ${selectedVehicle.name} vehicle details`"
          @click.self="closeModal"
        >
          <div class="vg-modal" :class="{ 'is-emergency': selectedVehicle.emergency }">
            <button
              type="button"
              class="vg-modal-close"
              aria-label="Close modal"
              @click="closeModal"
            >
              ✕
            </button>

            <!-- Large Studio Preview -->
            <div class="vg-modal-stage">
              <div class="vg-modal-badges">
                <span class="vg-badge vg-badge-cat">{{ selectedVehicle.categoryLabel }}</span>
                <span v-if="selectedVehicle.emergency" class="vg-badge vg-badge-emerg">Emergency Pack</span>
                <span v-if="selectedVehicle.liveries > 0" class="vg-badge vg-badge-livery">
                  {{ selectedVehicle.liveries }} {{ selectedVehicle.liveries === 1 ? 'livery' : 'liveries' }}
                </span>
              </div>

              <button
                v-if="filteredVehicles.length > 1"
                type="button"
                class="vg-modal-nav vg-modal-prev"
                aria-label="Previous vehicle"
                @click="stepModal(-1)"
              >
                ‹
              </button>

              <div class="vg-modal-img-wrap">
                <img
                  v-if="!brokenImages[selectedVehicle.model]"
                  :src="selectedVehicle.image"
                  :alt="`${selectedVehicle.brand} ${selectedVehicle.name}`"
                  class="vg-modal-img"
                  decoding="async"
                  @error="markImageError(selectedVehicle.model)"
                />
                <div v-else class="vg-img-fallback">
                  <span>{{ selectedVehicle.model }}</span>
                </div>
              </div>

              <button
                v-if="filteredVehicles.length > 1"
                type="button"
                class="vg-modal-nav vg-modal-next"
                aria-label="Next vehicle"
                @click="stepModal(1)"
              >
                ›
              </button>

              <div v-if="filteredVehicles.length > 1 && selectedIndex >= 0" class="vg-modal-counter">
                {{ selectedIndex + 1 }} / {{ filteredVehicles.length }}
              </div>
            </div>

            <!-- Modal Info Body -->
            <div class="vg-modal-body">
              <div class="vg-modal-header">
                <div>
                  <div class="vg-modal-brand">{{ selectedVehicle.brand }}</div>
                  <h2 class="vg-modal-title">{{ selectedVehicle.name }}</h2>
                </div>
                <div class="vg-modal-price">{{ formatPrice(selectedVehicle.price) }}</div>
              </div>

              <div v-if="selectedVehicle.emergency" class="vg-modal-emerg-note">
                <strong>Separate Emergency Pack:</strong> This vehicle ships in Gabz's Emergency Vehicle Pack rather than the standard 119-car customer pack.
              </div>

              <!-- Spec Tiles -->
              <div class="vg-specs">
                <div class="vg-spec-tile">
                  <span class="vg-spec-label">Spawn Code</span>
                  <code class="vg-spec-code">{{ selectedVehicle.model }}</code>
                </div>
                <div class="vg-spec-tile">
                  <span class="vg-spec-label">Brand</span>
                  <span class="vg-spec-val">{{ selectedVehicle.brand }}</span>
                </div>
                <div class="vg-spec-tile">
                  <span class="vg-spec-label">Class</span>
                  <span class="vg-spec-val">{{ selectedVehicle.categoryLabel }}</span>
                </div>
                <div class="vg-spec-tile">
                  <span class="vg-spec-label">Suggested Price</span>
                  <span class="vg-spec-val vg-tabular">{{ formatPrice(selectedVehicle.price) }}</span>
                </div>
                <div class="vg-spec-tile">
                  <span class="vg-spec-label">Liveries</span>
                  <span class="vg-spec-val" :class="{ 'vg-spec-mint': selectedVehicle.liveries > 0 }">
                    {{
                      selectedVehicle.liveries > 0
                        ? `${selectedVehicle.liveries} built-in`
                        : 'None'
                    }}
                  </span>
                </div>
                <div v-if="selectedVehicle.resource" class="vg-spec-tile">
                  <span class="vg-spec-label">Resource Folder</span>
                  <code class="vg-spec-code">{{ selectedVehicle.resource }}</code>
                </div>
                <div v-else class="vg-spec-tile">
                  <span class="vg-spec-label">Pack</span>
                  <span class="vg-spec-val">
                    {{ selectedVehicle.emergency ? 'Gabz Emergency Pack' : 'Gabz Vehicle Pack' }}
                  </span>
                </div>
              </div>

              <!-- One-Click Copy Buttons -->
              <div class="vg-modal-actions">
                <button
                  type="button"
                  class="vg-modal-copy vg-modal-copy-primary"
                  :class="{ copied: copiedModalKey === 'code' }"
                  @click="copyModalSpawn('code')"
                >
                  <span v-if="copiedModalKey === 'code'">Copied ✓</span>
                  <span v-else>Copy spawn code <code>{{ selectedVehicle.model }}</code></span>
                </button>
                <button
                  type="button"
                  class="vg-modal-copy vg-modal-copy-secondary"
                  :class="{ copied: copiedModalKey === 'cmd' }"
                  @click="copyModalSpawn('cmd')"
                >
                  <span v-if="copiedModalKey === 'cmd'">Copied ✓</span>
                  <span v-else>Copy <code>/car {{ selectedVehicle.model }}</code></span>
                </button>
              </div>

              <!-- Guide Links -->
              <div class="vg-modal-links">
                <a :href="withBase('/vehicles/dealership')" class="vg-modal-link" @click="closeModal">
                  Framework &amp; Dealership Setup →
                </a>
                <a :href="withBase('/vehicles/liveries')" class="vg-modal-link" @click="closeModal">
                  Add-on Liveries Guide →
                </a>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.vg-root {
  margin: 18px 0 32px;
}

.vg-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* --- Sticky Glass Toolbar --- */
.vg-toolbar {
  position: sticky;
  top: calc(var(--vp-nav-height, 64px) + 8px);
  z-index: 15;
  padding: 14px;
  margin-bottom: 20px;
  border-radius: 14px;
  background: var(--gabz-card-bg);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.vg-row-top {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.vg-search-wrap {
  position: relative;
  flex: 1 1 280px;
  display: flex;
  align-items: center;
}

.vg-search-ico {
  position: absolute;
  left: 12px;
  width: 15px;
  height: 15px;
  color: var(--vp-c-text-3);
  pointer-events: none;
}

.vg-search-input {
  width: 100%;
  padding: 9px 36px 9px 36px;
  font-size: 13.5px;
  line-height: 1.4;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 9px;
  outline: none;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.vg-search-input:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.vg-clear-btn,
.vg-kbd-hint {
  position: absolute;
  right: 9px;
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.vg-clear-btn {
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 5px;
}

.vg-clear-btn:hover {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.vg-sort-select {
  appearance: none;
  -webkit-appearance: none;
  padding: 9px 32px 9px 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  background-color: var(--vp-c-bg);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  border: 1px solid var(--vp-c-border);
  border-radius: 9px;
  cursor: pointer;
  outline: none;
  transition: border-color 0.18s ease;
}

.vg-sort-select:focus,
.vg-sort-select:hover {
  border-color: var(--vp-c-brand-1);
}

.vg-count {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  padding: 0 4px;
}

.vg-count strong {
  color: var(--vp-c-text-1);
  font-size: 14px;
  font-weight: 800;
}

.vg-count-sep {
  opacity: 0.45;
}

/* --- Toggle Chips --- */
.vg-row-toggles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.vg-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 11px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 999px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.15s ease;
}

.vg-toggle:hover {
  border-color: var(--vp-c-text-3);
  color: var(--vp-c-text-1);
}

.vg-toggle-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--vp-c-text-3);
  opacity: 0.45;
  transition: all 0.15s ease;
}

.vg-toggle code {
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  padding: 0 !important;
  border: none !important;
  background: transparent !important;
  color: inherit !important;
}

.vg-toggle-n {
  font-size: 11px;
  opacity: 0.78;
  font-variant-numeric: tabular-nums;
}

.vg-toggle-amber.active {
  border-color: var(--gabz-amber-border);
  background: var(--gabz-amber-soft);
  color: var(--gabz-amber);
}

.vg-toggle-amber.active .vg-toggle-dot {
  background: var(--gabz-amber);
  opacity: 1;
  box-shadow: 0 0 8px var(--gabz-amber);
}

.vg-toggle-mint.active,
.vg-toggle-cmd.active {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

.vg-toggle-mint.active .vg-toggle-dot,
.vg-toggle-cmd.active .vg-toggle-dot {
  background: var(--gabz-mint);
  opacity: 1;
  box-shadow: 0 0 8px var(--gabz-mint);
}

.vg-reset-inline {
  margin-left: auto;
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 8px;
  border: 1px solid var(--vp-c-border);
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.15s ease;
}

.vg-reset-inline:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

/* --- Category Pills --- */
.vg-categories {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 2px;
}

.vg-cat-pill {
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

.vg-cat-pill:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.vg-cat-pill.active {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
  font-weight: 700;
}

.vg-cat-pill.is-emergency:hover {
  border-color: var(--gabz-amber-border);
  color: var(--gabz-amber);
}

.vg-cat-pill.is-emergency.active {
  border-color: var(--gabz-amber-border);
  background: var(--gabz-amber-soft);
  color: var(--gabz-amber);
}

.vg-cat-pill.is-zero {
  opacity: 0.45;
}

.vg-cat-n {
  font-size: 11px;
  opacity: 0.72;
  font-variant-numeric: tabular-nums;
}

/* --- Responsive Grid --- */
.vg-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(242px, 1fr));
  gap: 16px;
}

@media (max-width: 540px) {
  .vg-grid {
    grid-template-columns: 1fr;
  }
}

/* --- Vehicle Card --- */
.vg-card {
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  overflow: hidden;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease, box-shadow 0.2s ease;
}

.vg-card:hover {
  transform: translateY(-3px);
  border-color: var(--gabz-mint-border);
  box-shadow: 0 18px 38px -14px rgba(0, 0, 0, 0.45);
}

.vg-card.is-emergency:hover {
  border-color: var(--gabz-amber-border);
}

/* --- Dark Studio Stage --- */
.vg-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  padding: 34px 16px 14px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background:
    radial-gradient(ellipse 82% 68% at 50% 62%, rgba(25, 245, 178, 0.14) 0%, rgba(15, 23, 42, 0.92) 66%, #070b15 100%);
  text-align: left;
}

.vg-card.is-emergency .vg-stage {
  background:
    radial-gradient(ellipse 82% 68% at 50% 62%, rgba(251, 191, 36, 0.16) 0%, rgba(15, 23, 42, 0.92) 66%, #070b15 100%);
}

.vg-stage-floor {
  position: absolute;
  left: 10%;
  right: 10%;
  bottom: 10px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(25, 245, 178, 0.26), transparent);
  pointer-events: none;
}

.vg-card.is-emergency .vg-stage-floor {
  background: linear-gradient(90deg, transparent, rgba(251, 191, 36, 0.3), transparent);
}

.vg-stage-badges {
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 6px;
  z-index: 2;
  pointer-events: none;
}

.vg-stage-badges-right {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 5px;
}

.vg-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.45;
  letter-spacing: 0.01em;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.vg-badge-cat {
  color: #e2e8f0;
  background: rgba(12, 16, 29, 0.76);
  border: 1px solid rgba(148, 163, 184, 0.24);
}

.vg-badge-emerg {
  color: #fbbf24;
  background: rgba(245, 158, 11, 0.18);
  border: 1px solid rgba(251, 191, 36, 0.45);
}

.vg-badge-livery {
  color: #19f5b2;
  background: rgba(25, 245, 178, 0.14);
  border: 1px solid rgba(25, 245, 178, 0.38);
}

.vg-img-frame {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 1;
}

.vg-img {
  max-width: 100%;
  max-height: 100%;
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 12px 16px rgba(0, 0, 0, 0.65));
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.vg-card:hover .vg-img {
  transform: scale(1.06) translateY(-2px);
}

.vg-img-fallback {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: #94a3b8;
  padding: 8px 14px;
  border-radius: 8px;
  border: 1px dashed rgba(148, 163, 184, 0.35);
}

.vg-zoom-hint {
  position: absolute;
  right: 10px;
  bottom: 9px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 700;
  color: #e2e8f0;
  background: rgba(12, 16, 29, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.28);
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 0.18s ease, transform 0.18s ease;
  pointer-events: none;
}

.vg-zoom-hint svg {
  width: 12px;
  height: 12px;
}

.vg-stage:hover .vg-zoom-hint,
.vg-stage:focus-visible .vg-zoom-hint {
  opacity: 1;
  transform: translateY(0);
}

/* --- Card Body --- */
.vg-card-body {
  padding: 12px 14px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
  justify-content: space-between;
}

.vg-card-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.vg-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.vg-brand {
  display: block;
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
  line-height: 1.25;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vg-name {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 15px !important;
  font-weight: 800 !important;
  line-height: 1.28 !important;
  color: var(--vp-c-text-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vg-price {
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 800;
  color: var(--vp-c-brand-1);
  font-variant-numeric: tabular-nums;
}

.vg-card.is-emergency .vg-price {
  color: var(--gabz-amber);
}

/* --- Spawn Code Copy Button --- */
.vg-spawn-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 9px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
}

.vg-spawn-btn:hover {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.vg-spawn-btn.copied {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
}

.vg-spawn-code {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vg-spawn-state {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  color: var(--vp-c-text-2);
}

.vg-spawn-btn:hover .vg-spawn-state {
  color: var(--vp-c-brand-1);
}

.vg-spawn-btn.copied .vg-spawn-state {
  color: var(--gabz-mint);
}

.vg-copy-ico {
  width: 12px;
  height: 12px;
}

/* --- Load More & Empty State --- */
.vg-load-bar {
  margin-top: 22px;
  padding: 14px 18px;
  border-radius: 12px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.vg-load-info {
  font-size: 13px;
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}

.vg-load-info strong {
  color: var(--vp-c-text-1);
}

.vg-load-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.vg-btn-primary {
  padding: 8px 16px;
  border-radius: 9px;
  border: none;
  font-size: 13px;
  font-weight: 800;
  color: #06131c;
  background: linear-gradient(135deg, #19f5b2 0%, #00d696 100%);
  cursor: pointer;
  transition: transform 0.14s ease, filter 0.14s ease;
}

.vg-btn-primary:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.vg-btn-secondary {
  padding: 8px 14px;
  border-radius: 9px;
  border: 1px solid var(--vp-c-border);
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  cursor: pointer;
  transition: border-color 0.14s ease, color 0.14s ease;
}

.vg-btn-secondary:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.vg-empty {
  padding: 44px 20px;
  text-align: center;
  border-radius: 14px;
  background: var(--gabz-card-bg);
  border: 1px dashed var(--vp-c-border);
}

.vg-empty-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--vp-c-text-1);
  margin-bottom: 6px;
}

.vg-empty-desc {
  margin: 0 auto 16px !important;
  max-width: 420px;
  font-size: 13.5px;
  color: var(--vp-c-text-2);
}

/* --- Lightbox Modal --- */
.vg-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  padding: 20px;
  background: rgba(5, 8, 18, 0.78);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
}

.vg-modal {
  position: relative;
  width: 100%;
  max-width: 680px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  border-radius: 18px;
  font-family: var(--vp-font-family-base);
  background: var(--vp-c-bg);
  border: 1px solid var(--gabz-mint-border);
  box-shadow: 0 32px 80px -12px rgba(0, 0, 0, 0.72);
}

.vg-modal.is-emergency {
  border-color: var(--gabz-amber-border);
}

.vg-modal-close {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 5;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.3);
  background: rgba(12, 16, 29, 0.8);
  color: #e2e8f0;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.vg-modal-close:hover {
  background: rgba(25, 245, 178, 0.2);
  border-color: #19f5b2;
  color: #ffffff;
}

.vg-modal-stage {
  position: relative;
  height: 290px;
  padding: 46px 52px 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(ellipse 75% 65% at 50% 60%, rgba(25, 245, 178, 0.18) 0%, rgba(12, 16, 29, 0.94) 68%, #070a14 100%);
}

.vg-modal.is-emergency .vg-modal-stage {
  background:
    radial-gradient(ellipse 75% 65% at 50% 60%, rgba(251, 191, 36, 0.2) 0%, rgba(12, 16, 29, 0.94) 68%, #070a14 100%);
}

.vg-modal-badges {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 54px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.vg-modal-img-wrap {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.vg-modal-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 18px 28px rgba(0, 0, 0, 0.75));
}

.vg-modal-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(12, 16, 29, 0.76);
  color: #e2e8f0;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.vg-modal-nav:hover {
  border-color: #19f5b2;
  color: #19f5b2;
}

.vg-modal-prev {
  left: 12px;
}

.vg-modal-next {
  right: 12px;
}

.vg-modal-counter {
  position: absolute;
  right: 14px;
  bottom: 10px;
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.vg-modal-body {
  padding: 20px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.vg-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.vg-modal-brand {
  font-size: 11.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
}

.vg-modal-title {
  margin: 2px 0 0;
  font-size: 23px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
  line-height: 1.2;
}

.vg-modal-price {
  font-size: 22px;
  font-weight: 800;
  color: var(--vp-c-brand-1);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.vg-modal.is-emergency .vg-modal-price {
  color: var(--gabz-amber);
}

.vg-modal-emerg-note {
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--gabz-amber);
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
}

.vg-specs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.vg-spec-tile {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.vg-spec-label {
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--vp-c-text-3);
}

.vg-spec-val {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vg-spec-mint {
  color: var(--gabz-mint);
}

.vg-tabular {
  font-variant-numeric: tabular-nums;
}

.vg-spec-code {
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vg-modal-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.vg-modal-copy {
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: transform 0.14s ease, filter 0.14s ease, border-color 0.14s ease;
}

.vg-modal-copy code {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  padding: 1px 6px;
  border-radius: 5px;
}

.vg-modal-copy-primary {
  border: none;
  color: #06131c;
  background: linear-gradient(135deg, #19f5b2 0%, #00d696 100%);
}

.vg-modal-copy-primary code {
  background: rgba(6, 19, 28, 0.16);
  color: #06131c;
}

.vg-modal-copy-primary:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.vg-modal-copy-secondary {
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}

.vg-modal-copy-secondary code {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
}

.vg-modal-copy-secondary:hover {
  border-color: var(--vp-c-brand-1);
}

.vg-modal-copy.copied {
  border: 1px solid var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

.vg-modal-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--vp-c-divider);
}

.vg-modal-link {
  flex: 1 1 200px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 700;
  text-decoration: none;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border: 1px solid var(--gabz-mint-border);
  transition: transform 0.14s ease, filter 0.14s ease;
}

.vg-modal-link:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.vg-modal-fade-enter-active,
.vg-modal-fade-leave-active {
  transition: opacity 0.18s ease;
}

.vg-modal-fade-enter-from,
.vg-modal-fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .vg-toolbar {
    padding: 12px;
  }

  .vg-modal-stage {
    height: 220px;
    padding: 44px 40px 20px;
  }

  .vg-modal-body {
    padding: 16px;
  }

  .vg-specs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .vg-modal-actions {
    grid-template-columns: 1fr;
  }
}
</style>

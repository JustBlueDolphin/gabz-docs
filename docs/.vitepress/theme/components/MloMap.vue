<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { withBase } from 'vitepress'
import mloData from '../../data/mlos-map.json'

interface MloLink {
  label: string
  href: string
}

interface MloPin {
  id: string
  resource: string
  name: string
  baseName: string
  version: string
  category: string
  x: number
  y: number
  z: number
  notes: string
  links: MloLink[]
  doors?: number
  doorlockFile?: string
  defaultJobs?: string[]
  requires?: string[]
}

interface WorldCoords {
  x: number
  y: number
}

const CATEGORY_COLORS: Record<string, string> = {
  'Police & Civic': '#38bdf8',
  'Banks & Heists': '#f59e0b',
  'Mechanics & Cars': '#fb923c',
  'Food & Nightlife': '#f472b6',
  'Shops & Services': '#34d399',
  'Gangs & Crime': '#f87171',
  'Leisure & Housing': '#a78bfa'
}

const pins = mloData as MloPin[]
const categories = Object.keys(CATEGORY_COLORS)

// Precompute branch counts per resource so primary-only mode can show branch badges
const resourceBranchCounts: Record<string, number> = {}
for (const p of pins) {
  resourceBranchCounts[p.resource] = (resourceBranchCounts[p.resource] || 0) + 1
}

const primaryPinsCount = Object.keys(resourceBranchCounts).length

const mapEl = ref<HTMLElement | null>(null)
const listEl = ref<HTMLElement | null>(null)
const query = ref('')
const activeCategory = ref<string>('All')
const mapStyle = ref<'atlas' | 'satellite'>('atlas')
const primaryOnly = ref(false)
const isFullscreen = ref(false)
const selectedId = ref<string | null>(null)
const copiedMsg = ref('')
const cursorCoords = ref<WorldCoords | null>(null)
const inspectedCoords = ref<WorldCoords | null>(null)

let L: any = null
let map: any = null
let atlasLayer: any = null
let satelliteLayer: any = null
let markersLayer: any = null
const markerById = new Map<string, any>()
let copyTimer: ReturnType<typeof setTimeout> | null = null
let resizeTimer: ReturnType<typeof setTimeout> | null = null

const basePins = computed(() => {
  if (!primaryOnly.value) return pins
  const seen = new Set<string>()
  return pins.filter((p) => {
    if (seen.has(p.resource)) return false
    seen.add(p.resource)
    return true
  })
})

const filteredPins = computed(() => {
  const q = query.value.trim().toLowerCase()
  return basePins.value.filter((p) => {
    if (activeCategory.value !== 'All' && p.category !== activeCategory.value) return false
    if (!q) return true
    const jobsMatch = (p.defaultJobs ?? []).some((j) => j.toLowerCase().includes(q))
    const reqMatch = (p.requires ?? []).some((r) => r.toLowerCase().includes(q))
    const doorFileMatch = (p.doorlockFile ?? '').toLowerCase().includes(q)
    return (
      p.name.toLowerCase().includes(q) ||
      p.resource.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.notes.toLowerCase().includes(q) ||
      jobsMatch ||
      reqMatch ||
      doorFileMatch
    )
  })
})

const categoryCounts = computed(() => {
  const counts: Record<string, number> = { All: basePins.value.length }
  for (const c of categories) counts[c] = 0
  for (const p of basePins.value) counts[p.category] = (counts[p.category] || 0) + 1
  return counts
})

function hasDefaultJobWarning(pin: MloPin): boolean {
  const jobs = pin.defaultJobs ?? []
  return jobs.some((j) => j.toLowerCase() === 'unemployed' || j === 'Ammunation')
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatInlineCode(text: string): string {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>')
}

function showCopied(text: string) {
  copiedMsg.value = text
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copiedMsg.value = ''
  }, 1900)
}

function copyText(text: string) {
  if (typeof navigator === 'undefined') return
  navigator.clipboard?.writeText(text).then(() => showCopied(text))
}

function buildDeepLink(pinId: string): string {
  const path = `${withBase('/mlos/map')}?mlo=${encodeURIComponent(pinId)}`
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${path}`
  }
  return path
}

const LOCK_SVG_HTML =
  '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-1px;margin-right:4px"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'

function buildDoorlockHtml(pin: MloPin): string {
  const doors = pin.doors ?? 0
  if (doors <= 0) return ''
  const jobs = pin.defaultJobs ?? []
  const doorLabel = `${doors} ${doors === 1 ? 'door' : 'doors'}`
  const warn = hasDefaultJobWarning(pin)

  if (warn) {
    const jobText = jobs.map((j) => escapeHtml(j)).join(', ')
    return `
      <div class="mlo-pop-meta mlo-pop-meta-warn" title="Check and update this default job name to match your framework before going live">
        <span>${LOCK_SVG_HTML}${doorLabel} · default job: <strong>${jobText}</strong></span>
      </div>
    `
  }

  const jobSuffix =
    jobs.length > 0
      ? ` · ${jobs.map((j) => escapeHtml(j)).join(', ')}`
      : ' · no default job'
  return `
    <div class="mlo-pop-meta mlo-pop-meta-doors">
      <span>${LOCK_SVG_HTML}${doorLabel}${jobSuffix}</span>
    </div>
  `
}

function buildRequiresHtml(pin: MloPin): string {
  const reqs = pin.requires ?? []
  if (reqs.length <= 1) return ''
  const extras = reqs.filter((r) => r !== 'cfx-gabz-mapdata')
  const list = extras.length > 0 ? extras : reqs
  const formatted = list.map((r) => `<code>${escapeHtml(r)}</code>`).join(', ')
  return `
    <div class="mlo-pop-meta mlo-pop-meta-deps">
      <span>Needs ${formatted}</span>
    </div>
  `
}

function buildPopupHtml(pin: MloPin): string {
  const color = CATEGORY_COLORS[pin.category] || '#38bdf8'
  const tpCmd = `/tp ${Math.round(pin.x)} ${Math.round(pin.y)} ${Math.round(pin.z)}`
  const vec3 = `vector3(${pin.x}, ${pin.y}, ${pin.z})`
  const deepLink = buildDeepLink(pin.id)
  const doorHtml = buildDoorlockHtml(pin)
  const depsHtml = buildRequiresHtml(pin)
  const notesHtml = pin.notes
    ? `<div class="mlo-pop-notes">${formatInlineCode(pin.notes)}</div>`
    : ''
  const linksHtml = pin.links
    .map(
      (l) =>
        `<a class="mlo-pop-link" href="${escapeHtml(withBase(l.href))}">${escapeHtml(l.label)}</a>`
    )
    .join('')

  return `
    <div class="mlo-pop">
      <div class="mlo-pop-head">
        <span class="mlo-pop-dot" style="background:${color}"></span>
        <strong>${escapeHtml(pin.name)}</strong>
        <span class="mlo-pop-ver">v${escapeHtml(pin.version)}</span>
      </div>
      <div class="mlo-pop-cat">${escapeHtml(pin.category)}</div>
      <div class="mlo-pop-res"><code>${escapeHtml(pin.resource)}</code></div>
      <div class="mlo-pop-coords">X: ${pin.x} · Y: ${pin.y} · Z: ${pin.z}</div>
      ${doorHtml || depsHtml ? `<div class="mlo-pop-badges">${doorHtml}${depsHtml}</div>` : ''}
      ${notesHtml}
      <div class="mlo-pop-actions">
        <button type="button" class="mlo-pop-btn" data-copy="${escapeHtml(tpCmd)}">Copy /tp</button>
        <button type="button" class="mlo-pop-btn" data-copy="${escapeHtml(vec3)}">Copy vector3</button>
        <button type="button" class="mlo-pop-btn" data-copy="${escapeHtml(pin.resource)}">Copy resource</button>
        <button type="button" class="mlo-pop-btn mlo-pop-btn-accent" data-copy="${escapeHtml(deepLink)}">Copy Link</button>
      </div>
      <div class="mlo-pop-links">
        ${linksHtml}
        <a class="mlo-pop-link mlo-pop-tebex" href="https://fivem.gabzv.com/category/subscription" target="_blank" rel="noopener">Gabz Subscription ↗</a>
      </div>
    </div>
  `
}

function syncSelectedMarkerClasses(activeId: string | null) {
  for (const [id, marker] of markerById.entries()) {
    const isSelected = id === activeId
    marker.setZIndexOffset(isSelected ? 1000 : 0)
    const el = marker.getElement?.() as HTMLElement | null
    if (el) {
      el.classList.toggle('mlo-pin-selected', isSelected)
    }
  }
}

function scrollSelectedIntoView(id: string | null) {
  if (!id || !listEl.value) return
  nextTick(() => {
    const container = listEl.value
    if (!container) return
    const items = container.querySelectorAll<HTMLElement>('[data-pin-id]')
    for (const el of items) {
      if (el.dataset.pinId === id) {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        break
      }
    }
  })
}

function renderMarkers() {
  if (!L || !markersLayer) return
  markersLayer.clearLayers()
  markerById.clear()

  for (const pin of filteredPins.value) {
    const color = CATEGORY_COLORS[pin.category] || '#38bdf8'
    const isSelected = selectedId.value === pin.id
    const icon = L.divIcon({
      className: isSelected ? 'mlo-pin-wrap mlo-pin-selected' : 'mlo-pin-wrap',
      html: `<span class="mlo-pin" style="background:${color};--pin-color:${color}"></span>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      popupAnchor: [0, -10]
    })

    const marker = L.marker([pin.y, pin.x], {
      icon,
      zIndexOffset: isSelected ? 1000 : 0
    })
      .bindTooltip(pin.name, { direction: 'top', offset: [0, -8] })
      .bindPopup(buildPopupHtml(pin), { maxWidth: 330 })

    marker.on('click', () => {
      selectedId.value = pin.id
    })

    marker.addTo(markersLayer)
    markerById.set(pin.id, marker)
  }
}

function focusPin(pin: MloPin) {
  selectedId.value = pin.id
  if (!map) return
  map.flyTo([pin.y, pin.x], Math.max(map.getZoom(), 4), { duration: 0.55 })
  const marker = markerById.get(pin.id)
  if (marker) {
    setTimeout(() => marker.openPopup(), 250)
  }
}

function resetView() {
  if (!map) return
  inspectedCoords.value = null
  map.flyTo([600, 100], 2, { duration: 0.5 })
}

function setStyle(style: 'atlas' | 'satellite') {
  mapStyle.value = style
  if (!map || !atlasLayer || !satelliteLayer) return
  if (style === 'atlas') {
    if (map.hasLayer(satelliteLayer)) map.removeLayer(satelliteLayer)
    if (!map.hasLayer(atlasLayer)) atlasLayer.addTo(map)
  } else {
    if (map.hasLayer(atlasLayer)) map.removeLayer(atlasLayer)
    if (!map.hasLayer(satelliteLayer)) satelliteLayer.addTo(map)
  }
}

function togglePrimaryOnly() {
  primaryOnly.value = !primaryOnly.value
}

function setFullscreen(next: boolean) {
  if (isFullscreen.value === next) return
  isFullscreen.value = next
  if (typeof document !== 'undefined') {
    document.body.style.overflow = next ? 'hidden' : ''
  }
  nextTick(() => {
    map?.invalidateSize()
    if (resizeTimer) clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      map?.invalidateSize()
    }, 150)
  })
}

function toggleFullscreen() {
  setFullscreen(!isFullscreen.value)
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isFullscreen.value) {
    setFullscreen(false)
  }
}

function onMapClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  const btn = target?.closest('[data-copy]') as HTMLElement | null
  if (!btn) return
  const val = btn.getAttribute('data-copy')
  if (val) copyText(val)
}

onMounted(async () => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown)
  }
  if (!mapEl.value) return
  const leaflet = await import('leaflet')
  await import('leaflet/dist/leaflet.css')
  L = leaflet.default || leaflet

  const center_x = 117.3
  const center_y = 172.8
  const scale_x = 0.02072
  const scale_y = 0.0205

  const GtaCRS = L.extend({}, L.CRS.Simple, {
    projection: L.Projection.LonLat,
    scale(zoom: number) {
      return Math.pow(2, zoom)
    },
    zoom(sc: number) {
      return Math.log(sc) / 0.6931471805599453
    },
    distance(pos1: any, pos2: any) {
      const dx = pos2.lng - pos1.lng
      const dy = pos2.lat - pos1.lat
      return Math.sqrt(dx * dx + dy * dy)
    },
    transformation: new L.Transformation(scale_x, center_x, -scale_y, center_y),
    infinite: true
  })

  map = L.map(mapEl.value, {
    crs: GtaCRS,
    minZoom: 1,
    maxZoom: 5,
    center: [600, 100],
    zoom: 2,
    preferCanvas: true,
    attributionControl: false
  })

  atlasLayer = L.tileLayer(
    'https://cdn.jsdelivr.net/gh/Trusted-Studios/mapStyles@main/styleAtlas/{z}/{x}/{y}.jpg',
    {
      minZoom: 0,
      maxZoom: 5,
      noWrap: true,
      id: 'styleAtlas'
    }
  ).addTo(map)

  satelliteLayer = L.tileLayer(
    'https://cdn.jsdelivr.net/gh/Trusted-Studios/mapStyles@main/styleSatelite/{z}/{x}/{y}.jpg',
    {
      minZoom: 0,
      maxZoom: 5,
      noWrap: true,
      id: 'styleSatelite'
    }
  )

  markersLayer = L.layerGroup().addTo(map)
  renderMarkers()

  map.on('mousemove', (e: any) => {
    if (!e?.latlng) return
    cursorCoords.value = {
      x: Math.round(e.latlng.lng),
      y: Math.round(e.latlng.lat)
    }
  })

  map.on('mouseout', () => {
    cursorCoords.value = null
  })

  map.on('click', (e: any) => {
    if (!e?.latlng) return
    inspectedCoords.value = {
      x: Math.round(e.latlng.lng),
      y: Math.round(e.latlng.lat)
    }
  })

  // Deep-link support: /mlos/map?mlo=cfx-gabz-mrpd or ?mlo=mrpd
  const params = new URLSearchParams(window.location.search)
  const mloParam = params.get('mlo')?.toLowerCase()
  if (mloParam) {
    const match = pins.find(
      (p) => p.id.toLowerCase() === mloParam || p.resource.toLowerCase() === mloParam
    )
    if (match) focusPin(match)
  }
})

watch([query, activeCategory, primaryOnly], () => {
  renderMarkers()
})

watch(selectedId, (id) => {
  syncSelectedMarkerClasses(id)
  scrollSelectedIntoView(id)
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeyDown)
  }
  if (typeof document !== 'undefined' && isFullscreen.value) {
    document.body.style.overflow = ''
  }
  if (copyTimer) clearTimeout(copyTimer)
  if (resizeTimer) clearTimeout(resizeTimer)
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<template>
  <div class="mlo-map-shell" :class="{ 'is-fullscreen': isFullscreen }">
    <div class="mlo-map-controls">
      <div class="mlo-map-top-row">
        <input
          v-model="query"
          type="search"
          class="mlo-search"
          placeholder="Search MLOs by name, resource (e.g. mrpd), job, or dependency..."
          aria-label="Search MLO locations"
        />
        <div class="mlo-style-toggle" role="group" aria-label="Map controls">
          <button
            type="button"
            :class="{ active: mapStyle === 'atlas' }"
            @click="setStyle('atlas')"
          >
            Atlas
          </button>
          <button
            type="button"
            :class="{ active: mapStyle === 'satellite' }"
            @click="setStyle('satellite')"
          >
            Satellite
          </button>
          <button
            type="button"
            :class="{ active: primaryOnly }"
            :title="
              primaryOnly
                ? 'Showing 1st branch per multi-branch MLO — click to show all 111 pins'
                : 'Collapse multi-branch shops (24/7, Fleeca, etc.) down to 67 primary pins'
            "
            @click="togglePrimaryOnly"
          >
            {{ primaryOnly ? `Primary Only (${primaryPinsCount})` : `All Branches (${pins.length})` }}
          </button>
          <button type="button" @click="resetView" title="Reset map view">Reset</button>
          <button
            type="button"
            class="mlo-btn-icon"
            :class="{ active: isFullscreen }"
            :title="isFullscreen ? 'Exit fullscreen (Esc)' : 'Expand map fullscreen'"
            @click="toggleFullscreen"
          >
            <svg v-if="!isFullscreen" class="mlo-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15 3 21 3 21 9" />
              <polyline points="9 21 3 21 3 15" />
              <line x1="21" y1="3" x2="14" y2="10" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
            <svg v-else class="mlo-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            <span>{{ isFullscreen ? 'Exit' : 'Fullscreen' }}</span>
          </button>
        </div>
      </div>

      <div class="mlo-chips">
        <button
          type="button"
          class="mlo-chip"
          :class="{ active: activeCategory === 'All' }"
          @click="activeCategory = 'All'"
        >
          All ({{ categoryCounts.All }})
        </button>
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="mlo-chip"
          :class="{ active: activeCategory === cat }"
          @click="activeCategory = cat"
        >
          <span class="mlo-chip-dot" :style="{ background: CATEGORY_COLORS[cat] }"></span>
          {{ cat }} ({{ categoryCounts[cat] }})
        </button>
      </div>

      <div v-if="copiedMsg" class="mlo-copied-banner" role="status">
        Copied <code>{{ copiedMsg }}</code> to clipboard
      </div>
    </div>

    <div class="mlo-map-body">
      <aside ref="listEl" class="mlo-list" aria-label="MLO list">
        <div class="mlo-list-count">
          Showing <strong>{{ filteredPins.length }}</strong> of {{ basePins.length }}
          {{ primaryOnly ? 'primary MLOs' : 'locations' }}
        </div>
        <button
          v-for="pin in filteredPins"
          :key="pin.id"
          :data-pin-id="pin.id"
          type="button"
          class="mlo-list-item"
          :class="{ selected: selectedId === pin.id }"
          @click="focusPin(pin)"
        >
          <span
            class="mlo-list-dot"
            :style="{ background: CATEGORY_COLORS[pin.category] }"
          ></span>
          <span class="mlo-list-text">
            <span class="mlo-list-top">
              <span class="mlo-list-name">{{ pin.name }}</span>
              <span class="mlo-list-pills">
                <span
                  v-if="primaryOnly && (resourceBranchCounts[pin.resource] || 0) > 1"
                  class="mlo-branch-pill"
                  :title="`${resourceBranchCounts[pin.resource]} map branches in this resource`"
                >
                  {{ resourceBranchCounts[pin.resource] }}×
                </span>
                <span
                  v-if="(pin.doors ?? 0) > 0"
                  class="mlo-door-pill"
                  :class="{ warn: hasDefaultJobWarning(pin) }"
                  :title="
                    hasDefaultJobWarning(pin)
                      ? `${pin.doors} door locks — default job: ${(pin.defaultJobs ?? []).join(', ')}`
                      : `${pin.doors} door locks`
                  "
                >
                  <svg class="mlo-lock-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  {{ pin.doors }}
                </span>
              </span>
            </span>
            <span class="mlo-list-meta">
              <span class="mlo-list-sub">{{ pin.resource }}</span>
              <span class="mlo-list-coords">
                {{ Math.round(pin.x) }}, {{ Math.round(pin.y) }}, {{ Math.round(pin.z) }}
              </span>
            </span>
          </span>
        </button>
        <div v-if="filteredPins.length === 0" class="mlo-list-empty">
          No MLOs match "{{ query }}".
        </div>
      </aside>

      <div class="mlo-map-stage">
        <div ref="mapEl" class="mlo-map-canvas" @click="onMapClick"></div>

        <div class="mlo-coords-hud" aria-live="polite">
          <div class="mlo-hud-live">
            <span class="mlo-hud-dot"></span>
            <template v-if="cursorCoords">
              <span class="mlo-hud-axis">X:</span>
              <span class="mlo-hud-val">{{ cursorCoords.x }}</span>
              <span class="mlo-hud-axis">Y:</span>
              <span class="mlo-hud-val">{{ cursorCoords.y }}</span>
            </template>
            <span v-else class="mlo-hud-hint">Move cursor for GTA V coords</span>
          </div>

          <div v-if="inspectedCoords" class="mlo-hud-inspect">
            <span class="mlo-hud-tag">Click:</span>
            <span class="mlo-hud-val">{{ inspectedCoords.x }}, {{ inspectedCoords.y }}</span>
            <button
              type="button"
              class="mlo-hud-btn"
              title="Copy /tp command for clicked point"
              @click.stop="copyText(`/tp ${inspectedCoords.x} ${inspectedCoords.y} 35`)"
            >
              Copy /tp
            </button>
            <button
              type="button"
              class="mlo-hud-clear"
              aria-label="Clear inspected coordinates"
              @click.stop="inspectedCoords = null"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mlo-map-shell {
  margin-top: 16px;
  border: 1px solid var(--gabz-card-border);
  border-radius: var(--gabz-radius-lg, 14px);
  overflow: hidden;
  background: var(--vp-c-bg-soft);
  box-shadow: var(--gabz-card-shadow);
}

.mlo-map-shell.is-fullscreen {
  position: fixed;
  inset: 12px;
  z-index: 100;
  margin-top: 0;
  display: flex;
  flex-direction: column;
  border-color: var(--gabz-mint-border);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72);
}

.mlo-map-controls {
  padding: 12px;
  border-bottom: 1px solid var(--vp-c-border);
  background: var(--gabz-card-bg);
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex-shrink: 0;
}

.mlo-map-top-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}

.mlo-search {
  flex: 1 1 220px;
  padding: 8px 12px;
  font-size: 13.5px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.mlo-search:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.mlo-style-toggle {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 5px;
}

.mlo-style-toggle button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 36px;
  padding: 0 11px;
  font-size: 12.5px;
  font-weight: 600;
  border-radius: 8px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;
}

.mlo-ico {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
}

.mlo-style-toggle button:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.mlo-style-toggle button.active {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

.mlo-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mlo-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 999px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.15s ease;
}

.mlo-chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.mlo-chip.active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-text-1);
  font-weight: 700;
}

.mlo-chip-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.mlo-copied-banner {
  font-size: 12px;
  color: var(--gabz-mint);
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
  padding: 6px 10px;
  border-radius: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mlo-map-body {
  display: grid;
  grid-template-columns: 280px 1fr;
  height: 640px;
}

.mlo-map-shell.is-fullscreen .mlo-map-body {
  flex: 1 1 auto;
  height: auto;
  min-height: 0;
}

.mlo-list {
  border-right: 1px solid var(--vp-c-border);
  overflow-y: auto;
  background: var(--vp-c-bg);
  display: flex;
  flex-direction: column;
}

.mlo-list-count {
  padding: 8px 12px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  border-bottom: 1px solid var(--vp-c-border);
  position: sticky;
  top: 0;
  background: var(--vp-c-bg);
  z-index: 2;
  font-variant-numeric: tabular-nums;
}

.mlo-list-count strong {
  color: var(--vp-c-text-1);
}

.mlo-list-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 9px 12px;
  text-align: left;
  background: transparent;
  border: none;
  border-left: 2px solid transparent;
  border-bottom: 1px solid var(--vp-c-divider);
  cursor: pointer;
  width: 100%;
  transition: background-color 0.12s ease, border-color 0.12s ease;
}

.mlo-list-item:hover {
  background: var(--vp-c-brand-soft);
}

.mlo-list-item.selected {
  background: var(--gabz-mint-soft);
  border-left-color: var(--gabz-mint);
}

.mlo-list-dot {
  width: 9px;
  height: 9px;
  margin-top: 5px;
  border-radius: 50%;
  flex-shrink: 0;
}

.mlo-list-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.mlo-list-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.mlo-list-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mlo-list-pills {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.mlo-branch-pill {
  font-size: 10px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}

.mlo-door-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
  line-height: 1.4;
}

.mlo-lock-svg {
  width: 10px;
  height: 10px;
  flex-shrink: 0;
  opacity: 0.82;
}

.mlo-door-pill.warn {
  background: var(--gabz-amber-soft);
  border-color: var(--gabz-amber-border);
  color: var(--gabz-amber);
}

.mlo-list-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mlo-list-sub {
  font-size: 11px;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mlo-list-coords {
  font-size: 10.5px;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex-shrink: 0;
}

.mlo-list-empty {
  padding: 16px 12px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.mlo-map-stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.mlo-map-canvas {
  width: 100%;
  height: 100%;
  background: #0fa8d2;
  z-index: 0;
}

/* Bottom-left Live GTA V Coordinates HUD */
.mlo-coords-hud {
  position: absolute;
  left: 12px;
  bottom: 12px;
  z-index: 450;
  display: flex;
  flex-direction: column;
  gap: 6px;
  pointer-events: none;
}

.mlo-hud-live,
.mlo-hud-inspect {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 9px;
  background: rgba(12, 16, 29, 0.82);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  color: #e2e8f0;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  width: fit-content;
}

.mlo-hud-inspect {
  pointer-events: auto;
  border-color: var(--gabz-mint-border);
}

.mlo-hud-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #19f5b2;
  box-shadow: 0 0 8px #19f5b2;
  flex-shrink: 0;
}

.mlo-hud-axis,
.mlo-hud-tag {
  color: #94a3b8;
  font-size: 11px;
}

.mlo-hud-val {
  color: #f8fafc;
  font-weight: 600;
  margin-right: 4px;
}

.mlo-hud-hint {
  color: #cbd5e1;
  font-family: var(--vp-font-family-base);
  font-size: 11.5px;
}

.mlo-hud-btn {
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid rgba(25, 245, 178, 0.4);
  background: rgba(25, 245, 178, 0.14);
  color: #19f5b2;
  font-family: var(--vp-font-family-base);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.14s ease;
}

.mlo-hud-btn:hover {
  background: rgba(25, 245, 178, 0.25);
}

.mlo-hud-clear {
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 11px;
  padding: 0 3px;
  line-height: 1;
}

.mlo-hud-clear:hover {
  color: #ffffff;
}

@media (max-width: 820px) {
  .mlo-map-body {
    grid-template-columns: 1fr;
    grid-template-rows: 220px 460px;
    height: auto;
  }

  .mlo-map-shell.is-fullscreen .mlo-map-body {
    grid-template-rows: 36% 64%;
  }

  .mlo-list {
    border-right: none;
    border-bottom: 1px solid var(--vp-c-border);
  }
}

/* Dark-themed Leaflet Zoom Controls */
.mlo-map-canvas :deep(.leaflet-bar) {
  border: 1px solid rgba(148, 163, 184, 0.28) !important;
  border-radius: 10px !important;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35) !important;
}

.mlo-map-canvas :deep(.leaflet-bar a) {
  background-color: rgba(12, 16, 29, 0.88) !important;
  color: #e2e8f0 !important;
  border-bottom: 1px solid rgba(148, 163, 184, 0.2) !important;
  width: 32px;
  height: 32px;
  line-height: 32px;
  font-weight: 700;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: background-color 0.14s ease, color 0.14s ease;
}

.mlo-map-canvas :deep(.leaflet-bar a:last-child) {
  border-bottom: none !important;
}

.mlo-map-canvas :deep(.leaflet-bar a:hover) {
  background-color: rgba(25, 245, 178, 0.18) !important;
  color: #19f5b2 !important;
}

/* Leaflet pin, selected halo & popup styles */
.mlo-map-canvas :deep(.mlo-pin-wrap) {
  background: transparent;
  border: none;
  overflow: visible;
}

.mlo-map-canvas :deep(.mlo-pin) {
  position: relative;
  display: block;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid #0c101d;
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.6);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.mlo-map-canvas :deep(.mlo-pin:hover) {
  transform: scale(1.32);
}

.mlo-map-canvas :deep(.mlo-pin-selected .mlo-pin) {
  transform: scale(1.32);
  border-color: #ffffff;
  box-shadow:
    0 0 0 2px #19f5b2,
    0 0 14px rgba(25, 245, 178, 0.85);
}

.mlo-map-canvas :deep(.mlo-pin-selected::after) {
  content: '';
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 2.5px solid #19f5b2;
  box-shadow: 0 0 10px rgba(25, 245, 178, 0.7);
  pointer-events: none;
  animation: mlo-pin-pulse 1.75s cubic-bezier(0.2, 0.8, 0.4, 1) infinite;
}

@keyframes mlo-pin-pulse {
  0% {
    transform: scale(0.75);
    opacity: 0.95;
  }
  70% {
    transform: scale(2.15);
    opacity: 0;
  }
  100% {
    transform: scale(2.15);
    opacity: 0;
  }
}

.mlo-map-canvas :deep(.leaflet-popup-content-wrapper) {
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  border: 1px solid var(--gabz-card-border);
  border-radius: 12px;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.42);
}

.mlo-map-canvas :deep(.leaflet-popup-tip) {
  background: var(--vp-c-bg);
}

.mlo-map-canvas :deep(.mlo-pop) {
  font-family: var(--vp-font-family-base);
  font-size: 13px;
  line-height: 1.45;
  min-width: 230px;
}

.mlo-map-canvas :deep(.mlo-pop-head) {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  margin-bottom: 2px;
}

.mlo-map-canvas :deep(.mlo-pop-dot) {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.mlo-map-canvas :deep(.mlo-pop-ver) {
  margin-left: auto;
  font-size: 11px;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
}

.mlo-map-canvas :deep(.mlo-pop-cat) {
  font-size: 11px;
  color: var(--vp-c-text-2);
  margin-bottom: 6px;
}

.mlo-map-canvas :deep(.mlo-pop-res code) {
  font-size: 12px;
  font-family: var(--vp-font-family-mono);
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
}

.mlo-map-canvas :deep(.mlo-pop-coords) {
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  color: var(--vp-c-text-2);
  margin: 6px 0 8px;
}

.mlo-map-canvas :deep(.mlo-pop-badges) {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 8px;
}

.mlo-map-canvas :deep(.mlo-pop-meta) {
  font-size: 11.5px;
  padding: 4px 8px;
  border-radius: 6px;
  line-height: 1.4;
}

.mlo-map-canvas :deep(.mlo-pop-meta-doors) {
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  color: var(--vp-c-text-2);
}

.mlo-map-canvas :deep(.mlo-pop-meta-warn) {
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
  color: var(--gabz-amber);
}

.mlo-map-canvas :deep(.mlo-pop-meta-deps) {
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
  color: var(--gabz-mint);
  font-weight: 600;
}

.mlo-map-canvas :deep(.mlo-pop-meta-deps code),
.mlo-map-canvas :deep(.mlo-pop-notes code) {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  color: var(--vp-c-text-1);
}

.mlo-map-canvas :deep(.mlo-pop-notes) {
  font-size: 12px;
  color: var(--vp-c-text-2);
  margin-bottom: 8px;
}

.mlo-map-canvas :deep(.mlo-pop-actions) {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 8px;
}

.mlo-map-canvas :deep(.mlo-pop-btn) {
  font-size: 11px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
  transition: border-color 0.14s ease, color 0.14s ease, background-color 0.14s ease;
}

.mlo-map-canvas :deep(.mlo-pop-btn:hover) {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.mlo-map-canvas :deep(.mlo-pop-btn-accent) {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

.mlo-map-canvas :deep(.mlo-pop-btn-accent:hover) {
  filter: brightness(1.08);
}

.mlo-map-canvas :deep(.mlo-pop-links) {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 7px;
  border-top: 1px solid var(--vp-c-divider);
}

.mlo-map-canvas :deep(.mlo-pop-link) {
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.mlo-map-canvas :deep(.mlo-pop-link:hover) {
  text-decoration: underline;
}

.mlo-map-canvas :deep(.mlo-pop-tebex) {
  margin-left: auto;
  color: var(--gabz-mint);
}
</style>

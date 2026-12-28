<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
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

const mapEl = ref<HTMLElement | null>(null)
const query = ref('')
const activeCategory = ref<string>('All')
const mapStyle = ref<'atlas' | 'satellite'>('atlas')
const selectedId = ref<string | null>(null)
const copiedMsg = ref('')

let L: any = null
let map: any = null
let atlasLayer: any = null
let satelliteLayer: any = null
let markersLayer: any = null
const markerById = new Map<string, any>()
let copyTimer: ReturnType<typeof setTimeout> | null = null

const filteredPins = computed(() => {
  const q = query.value.trim().toLowerCase()
  return pins.filter((p) => {
    if (activeCategory.value !== 'All' && p.category !== activeCategory.value) return false
    if (!q) return true
    return (
      p.name.toLowerCase().includes(q) ||
      p.resource.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.notes.toLowerCase().includes(q)
    )
  })
})

const categoryCounts = computed(() => {
  const counts: Record<string, number> = { All: pins.length }
  for (const c of categories) counts[c] = 0
  for (const p of pins) counts[p.category] = (counts[p.category] || 0) + 1
  return counts
})

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function showCopied(text: string) {
  copiedMsg.value = text
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copiedMsg.value = ''
  }, 1800)
}

function copyText(text: string) {
  navigator.clipboard?.writeText(text).then(() => showCopied(text))
}

function buildPopupHtml(pin: MloPin) {
  const color = CATEGORY_COLORS[pin.category] || '#38bdf8'
  const tpCmd = `/tp ${Math.round(pin.x)} ${Math.round(pin.y)} ${Math.round(pin.z)}`
  const vec3 = `vector3(${pin.x}, ${pin.y}, ${pin.z})`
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
      <div class="mlo-pop-coords">${pin.x}, ${pin.y}, ${pin.z}</div>
      ${pin.notes ? `<div class="mlo-pop-notes">${escapeHtml(pin.notes)}</div>` : ''}
      <div class="mlo-pop-actions">
        <button type="button" class="mlo-pop-btn" data-copy="${escapeHtml(tpCmd)}">Copy /tp</button>
        <button type="button" class="mlo-pop-btn" data-copy="${escapeHtml(vec3)}">Copy vector3</button>
        <button type="button" class="mlo-pop-btn" data-copy="${escapeHtml(pin.resource)}">Copy resource</button>
      </div>
      <div class="mlo-pop-links">
        ${linksHtml}
        <a class="mlo-pop-link mlo-pop-tebex" href="https://gabzv.com" target="_blank" rel="noopener">Gabz Tebex ↗</a>
      </div>
    </div>
  `
}

function renderMarkers() {
  if (!L || !markersLayer) return
  markersLayer.clearLayers()
  markerById.clear()

  for (const pin of filteredPins.value) {
    const color = CATEGORY_COLORS[pin.category] || '#38bdf8'
    const icon = L.divIcon({
      className: 'mlo-pin-wrap',
      html: `<span class="mlo-pin" style="background:${color}"></span>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      popupAnchor: [0, -8]
    })

    const marker = L.marker([pin.y, pin.x], { icon })
      .bindTooltip(pin.name, { direction: 'top', offset: [0, -6] })
      .bindPopup(buildPopupHtml(pin), { maxWidth: 300 })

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

function onMapClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  const btn = target?.closest('[data-copy]') as HTMLElement | null
  if (!btn) return
  const val = btn.getAttribute('data-copy')
  if (val) copyText(val)
}

onMounted(async () => {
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

  // Deep-link support: /mlos/map?mlo=cfx-gabz-mrpd
  const params = new URLSearchParams(window.location.search)
  const mloParam = params.get('mlo')?.toLowerCase()
  if (mloParam) {
    const match = pins.find(
      (p) => p.resource.toLowerCase() === mloParam || p.id.toLowerCase() === mloParam
    )
    if (match) focusPin(match)
  }
})

watch([query, activeCategory], () => {
  renderMarkers()
})

onBeforeUnmount(() => {
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<template>
  <div class="mlo-map-shell">
    <div class="mlo-map-controls">
      <div class="mlo-map-top-row">
        <input
          v-model="query"
          type="search"
          class="mlo-search"
          placeholder="Search MLOs by name, resource (e.g. mrpd), or notes..."
          aria-label="Search MLO locations"
        />
        <div class="mlo-style-toggle" role="group" aria-label="Map style">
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
          <button type="button" @click="resetView" title="Reset view">Reset</button>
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
      <aside class="mlo-list" aria-label="MLO list">
        <div class="mlo-list-count">
          Showing {{ filteredPins.length }} of {{ pins.length }} locations
        </div>
        <button
          v-for="pin in filteredPins"
          :key="pin.id"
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
            <span class="mlo-list-name">{{ pin.name }}</span>
            <span class="mlo-list-sub">{{ pin.resource }}</span>
          </span>
        </button>
        <div v-if="filteredPins.length === 0" class="mlo-list-empty">
          No MLOs match "{{ query }}".
        </div>
      </aside>

      <div ref="mapEl" class="mlo-map-canvas" @click="onMapClick"></div>
    </div>
  </div>
</template>

<style scoped>
.mlo-map-shell {
  margin-top: 16px;
  border: 1px solid var(--vp-c-border);
  border-radius: 12px;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
}

.mlo-map-controls {
  padding: 12px;
  border-bottom: 1px solid var(--vp-c-border);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mlo-map-top-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.mlo-search {
  flex: 1 1 240px;
  padding: 8px 12px;
  font-size: 14px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  outline: none;
}

.mlo-search:focus {
  border-color: var(--vp-c-brand-1);
}

.mlo-style-toggle {
  display: inline-flex;
  gap: 4px;
}

.mlo-style-toggle button {
  padding: 6px 12px;
  font-size: 13px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.15s;
}

.mlo-style-toggle button.active,
.mlo-style-toggle button:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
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
  border-radius: 999px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.15s;
}

.mlo-chip.active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-text-1);
  font-weight: 600;
}

.mlo-chip-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.mlo-copied-banner {
  font-size: 12px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  padding: 5px 10px;
  border-radius: 6px;
}

.mlo-map-body {
  display: grid;
  grid-template-columns: 260px 1fr;
  height: 640px;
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
  z-index: 1;
}

.mlo-list-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  text-align: left;
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--vp-c-divider);
  cursor: pointer;
  width: 100%;
  transition: background-color 0.12s;
}

.mlo-list-item:hover,
.mlo-list-item.selected {
  background: var(--vp-c-brand-soft);
}

.mlo-list-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.mlo-list-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.mlo-list-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mlo-list-sub {
  font-size: 11px;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
}

.mlo-list-empty {
  padding: 16px 12px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.mlo-map-canvas {
  width: 100%;
  height: 100%;
  background: #0fa8d2;
  z-index: 0;
}

@media (max-width: 820px) {
  .mlo-map-body {
    grid-template-columns: 1fr;
    grid-template-rows: 220px 460px;
    height: auto;
  }

  .mlo-list {
    border-right: none;
    border-bottom: 1px solid var(--vp-c-border);
  }
}

/* Leaflet pin & popup styles */
.mlo-map-canvas :deep(.mlo-pin-wrap) {
  background: transparent;
  border: none;
}

.mlo-map-canvas :deep(.mlo-pin) {
  display: block;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid #0f172a;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.55);
  transition: transform 0.15s;
}

.mlo-map-canvas :deep(.mlo-pin:hover) {
  transform: scale(1.3);
}

.mlo-map-canvas :deep(.leaflet-popup-content-wrapper) {
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
}

.mlo-map-canvas :deep(.leaflet-popup-tip) {
  background: var(--vp-c-bg);
}

.mlo-map-canvas :deep(.mlo-pop) {
  font-family: var(--vp-font-family-base);
  font-size: 13px;
  line-height: 1.45;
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
  color: var(--vp-c-text-2);
}

.mlo-map-canvas :deep(.mlo-pop-cat) {
  font-size: 11px;
  color: var(--vp-c-text-2);
  margin-bottom: 6px;
}

.mlo-map-canvas :deep(.mlo-pop-res code) {
  font-size: 12px;
  padding: 2px 5px;
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
}

.mlo-map-canvas :deep(.mlo-pop-coords) {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-2);
  margin: 4px 0 6px;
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
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
}

.mlo-map-canvas :deep(.mlo-pop-btn:hover) {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.mlo-map-canvas :deep(.mlo-pop-links) {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 6px;
  border-top: 1px solid var(--vp-c-divider);
}

.mlo-map-canvas :deep(.mlo-pop-link) {
  font-size: 12px;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.mlo-map-canvas :deep(.mlo-pop-link:hover) {
  text-decoration: underline;
}
</style>

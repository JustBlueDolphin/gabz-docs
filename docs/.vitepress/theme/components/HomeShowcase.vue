<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import ShowcaseBanner from './ShowcaseBanner.vue'

interface StatTile {
  value: string
  label: string
  sublabel?: string
  href: string
}

interface FeaturedMlo {
  id: string
  name: string
  resource: string
  category: string
  image: string
  href: string
}

interface FeaturedVehicle {
  model: string
  brand: string
  name: string
  category: string
  meta: string
  image: string
  emergency?: boolean
}

interface EcosystemItem {
  name: string
  desc: string
  href: string
  external?: boolean
  tag: string
}

const metrics: StatTile[] = [
  {
    value: '70',
    label: 'MLO Resources',
    sublabel: 'Full interiors pack',
    href: '/mlos/list'
  },
  {
    value: '111',
    label: 'Mapped Locations',
    sublabel: 'Interactive LS pins',
    href: '/mlos/map'
  },
  {
    value: '151',
    label: 'Vehicles',
    sublabel: '119 Pack + 32 Emergency',
    href: '/vehicles/spawn-codes'
  },
  {
    value: '817',
    label: 'Preset Door Locks',
    sublabel: '66 ready-made configs',
    href: '/mlos/doorlocks'
  },
  {
    value: '97',
    label: 'Livery-Ready Cars',
    sublabel: 'Custom .yft templates',
    href: '/vehicles/liveries'
  }
]

const mloLinks = [
  { label: 'How to Install', href: '/mlos/install' },
  { label: 'Interactive Map', href: '/mlos/map' },
  { label: 'server.cfg Builder', href: '/mlos/server-cfg' },
  { label: 'All 70 MLOs', href: '/mlos/list' },
  { label: 'PDM / Bob74 Fix', href: '/mlos/pdm-bob74-fix' }
]

const vehicleLinks = [
  { label: 'How to Install', href: '/vehicles/install' },
  { label: 'Visual Car Showroom', href: '/vehicles/spawn-codes' },
  { label: 'Framework Exporter', href: '/vehicles/dealership' },
  { label: 'Add-on Liveries', href: '/vehicles/liveries' },
  { label: 'Vehicle Issues', href: '/issues/vehicles' }
]

const featuredMlos: FeaturedMlo[] = [
  {
    id: 'koi',
    name: 'Koi Restaurant',
    resource: 'cfx-gabz-koi',
    category: 'Food & Nightlife',
    image: '/images/mlo-koi.webp',
    href: '/mlos/map?mlo=koi'
  },
  {
    id: 'bahama',
    name: 'Bahama Mamas',
    resource: 'cfx-gabz-bahama',
    category: 'Nightlife',
    image: '/images/mlo-bahama.webp',
    href: '/mlos/map?mlo=bahama'
  },
  {
    id: 'atom',
    name: 'Up-n-Atom',
    resource: 'cfx-gabz-atom',
    category: 'Food & Nightlife',
    image: '/images/mlo-atom.webp',
    href: '/mlos/map?mlo=atom'
  },
  {
    id: 'mba',
    name: 'Maze Bank Arena',
    resource: 'cfx-gabz-mba',
    category: 'Event Venue',
    image: '/images/mlo-update1.webp',
    href: '/mlos/map?mlo=mba'
  }
]

const featuredVehicles: FeaturedVehicle[] = [
  {
    model: 'gb811s2',
    brand: 'Pfister',
    name: '811 S2',
    category: 'Super',
    meta: '25 Liveries',
    image: '/images/veh-811s2.webp'
  },
  {
    model: 'gbascanelli',
    brand: 'Lampadati',
    name: 'Ascanelli V12',
    category: 'Super',
    meta: 'V12 Flagship',
    image: '/images/veh-ascanelli.webp'
  },
  {
    model: 'gbcheetahs',
    brand: 'Grotti',
    name: 'Cheetah S',
    category: 'Super',
    meta: '6 Liveries',
    image: '/images/veh-cheetahs.webp'
  },
  {
    model: 'gbemerus',
    brand: 'Progen',
    name: 'Emerus',
    category: 'Super',
    meta: '11 Liveries',
    image: '/images/veh-emerus.webp'
  },
  {
    model: 'gbbuffalohf',
    brand: 'Bravado',
    name: 'Buffalo Hellfire',
    category: 'Muscle',
    meta: '23 Liveries',
    image: '/images/veh-buffalohf.webp'
  },
  {
    model: 'gbpolbanshees',
    brand: 'Bravado',
    name: 'Banshee S Police',
    category: 'Emergency',
    meta: 'Pursuit Unit',
    image: '/images/veh-polbanshees.webp',
    emergency: true
  }
]

const frameworks: EcosystemItem[] = [
  {
    name: 'Qbox',
    desc: 'qbx_core shared vehicles',
    href: '/vehicles/dealership',
    tag: 'LUA'
  },
  {
    name: 'ESX Legacy',
    desc: 'esx_vehicleshop SQL import',
    href: '/vehicles/dealership',
    tag: 'SQL'
  },
  {
    name: 'QBCore',
    desc: 'qb-core shared vehicles',
    href: '/vehicles/dealership',
    tag: 'LUA'
  },
  {
    name: 'vMenu',
    desc: 'Addon spawner JSON list',
    href: '/vehicles/dealership',
    tag: 'JSON'
  },
  {
    name: 'ox_doorlock',
    desc: '817 preset Gabz doors',
    href: '/mlos/doorlocks',
    tag: 'DOORS'
  },
  {
    name: 'YFT Livery Maker',
    desc: 'Build add-on car liveries',
    href: 'https://github.com/JustBlueDolphin/YftLiveryMaker',
    external: true,
    tag: 'OSS'
  },
  {
    name: 'Modkit-Checker',
    desc: 'Detect modkit ID clashes',
    href: 'https://github.com/JustBlueDolphin/Modkit-Checker',
    external: true,
    tag: 'OSS'
  },
  {
    name: 'Gabz-Traffic',
    desc: 'Spawn Gabz cars in AI traffic',
    href: 'https://github.com/JustBlueDolphin/Gabz-Traffic',
    external: true,
    tag: 'OSS'
  }
]

const copiedSpawn = ref<string | null>(null)
let copyTimer: ReturnType<typeof setTimeout> | null = null

function copySpawnCode(code: string) {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return
  navigator.clipboard.writeText(code).then(() => {
    copiedSpawn.value = code
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copiedSpawn.value = null
    }, 1800)
  })
}
</script>

<template>
  <div class="hs-root">
    <!-- 1. Live Pack Metrics Strip -->
    <section class="hs-section hs-metrics-wrap" aria-label="Pack overview metrics">
      <div class="hs-metrics-grid">
        <a
          v-for="item in metrics"
          :key="item.label"
          :href="withBase(item.href)"
          class="hs-metric-tile"
        >
          <div class="hs-metric-top">
            <span class="hs-metric-value">{{ item.value }}</span>
            <span class="hs-metric-arrow" aria-hidden="true">→</span>
          </div>
          <div class="hs-metric-label">{{ item.label }}</div>
          <div v-if="item.sublabel" class="hs-metric-sub">{{ item.sublabel }}</div>
        </a>
      </div>
    </section>

    <!-- 2. Clear Two-Track Setup Flow (Separate Subscriptions) -->
    <section class="hs-section hs-flow-wrap" aria-label="Choose your subscription install path">
      <div class="hs-section-head">
        <div>
          <div class="hs-eyebrow">TWO SEPARATE SUBSCRIPTIONS</div>
          <h2 class="hs-heading">Pick Your Pack &amp; Follow Its Install Guide</h2>
        </div>
        <a :href="withBase('/getting-started')" class="hs-head-btn">
          Have Both? Combined Guide →
        </a>
      </div>

      <div class="hs-tracks-grid">
        <!-- Track 1: Maps Subscription -->
        <div class="hs-track-card hs-track-mlo">
          <div class="hs-track-head">
            <span class="hs-track-pill hs-track-pill-mint">MAPS SUBSCRIPTION</span>
            <span class="hs-track-meta">70 MLO Resources · <code>cfx-gabz-*</code></span>
          </div>
          <h3 class="hs-track-title">Installing Gabz MLOs</h3>
          <ol class="hs-track-steps">
            <li>Subscribe to <strong>Maps</strong> on Tebex &amp; download from Keymaster into <code>resources/[gabzmaps]</code></li>
            <li>Build dependency-safe load order in the <strong>server.cfg Builder</strong> (raise pools only if needed with other packs)</li>
            <li>Apply the <strong>PDM / Bob74 IPL Fix</strong> (if used), optional <strong>Door Locks</strong>, clear cache &amp; restart</li>
          </ol>
          <div class="hs-track-actions">
            <a :href="withBase('/mlos/install')" class="hs-track-btn-primary">MLO Install Guide →</a>
            <a :href="withBase('/mlos/server-cfg')" class="hs-track-btn-alt">server.cfg Builder</a>
          </div>
        </div>

        <!-- Track 2: Vehicles Subscription -->
        <div class="hs-track-card hs-track-veh">
          <div class="hs-track-head">
            <span class="hs-track-pill hs-track-pill-amber">VEHICLES SUBSCRIPTION</span>
            <span class="hs-track-meta">6 Resources (119 Cars) · <code>gb_*</code></span>
          </div>
          <h3 class="hs-track-title">Installing Gabz Vehicles</h3>
          <ol class="hs-track-steps">
            <li>Subscribe to <strong>Vehicles</strong> on Tebex &amp; drop all 6 <code>gb_*</code> folders into <code>resources/[gbveh]</code></li>
            <li>Add <code>ensure gb_vehicles_audio</code> + <code>ensure [gbveh]</code> to <code>server.cfg</code> (raise pools only if needed with other packs)</li>
            <li>Export dealership files for <strong>Qbox, ESX, QBCore, or vMenu</strong>, clear cache &amp; restart</li>
          </ol>
          <div class="hs-track-actions">
            <a :href="withBase('/vehicles/install')" class="hs-track-btn-amber">Vehicle Install Guide →</a>
            <a :href="withBase('/vehicles/dealership')" class="hs-track-btn-alt">Framework Exporter</a>
          </div>
        </div>
      </div>

      <div class="hs-both-bar">
        <span><strong>Subscribed to both Maps &amp; Vehicles?</strong> Use our combined guide for shared pool sizes and one unified <code>server.cfg</code>.</span>
        <a :href="withBase('/getting-started#installing-both-subscriptions')" class="hs-both-link">
          Combined Install Order →
        </a>
      </div>
    </section>

    <!-- 3. Two Pillars: Gabz MLOs & Gabz Vehicles -->
    <section class="hs-section" aria-label="Gabz MLOs and Vehicles overview">
      <div class="hs-section-head">
        <div>
          <div class="hs-eyebrow">TWO CORE PACKS</div>
          <h2 class="hs-heading">Everything for Gabz MLOs &amp; Vehicles</h2>
        </div>
        <a :href="withBase('/getting-started')" class="hs-head-link">
          Full How-to-Install Guide →
        </a>
      </div>

      <div class="hs-pillars-grid">
        <!-- Left Card: Gabz MLO Pack -->
        <article class="hs-pillar-card">
          <div class="hs-pillar-media hs-pillar-media-mlo">
            <img
              :src="withBase('/images/mlo-showcase.webp')"
              alt="Gabz MLO Pack — Hayes Auto showcase"
              class="hs-pillar-img"
              loading="lazy"
            />
            <div class="hs-pillar-scrim"></div>
            <div class="hs-pillar-overlay-top">
              <span class="hs-pill-mint">
                <img
                  :src="withBase('/images/gabz-logo-mint.png')"
                  alt=""
                  class="hs-pill-icon"
                />
                GABZ MLO PACK
              </span>
              <span class="hs-pill-dark">70 Resources</span>
            </div>
          </div>

          <div class="hs-pillar-body">
            <h3 class="hs-pillar-title">Gabz MLO Pack</h3>
            <p class="hs-pillar-desc">
              Interiors, police stations, banks, mechanics, restaurants, and gang hubs — backed by
              dependency-safe load orders, 817 preset door locks, and verified IPL fixes.
            </p>
            <div class="hs-quick-pills">
              <a
                v-for="link in mloLinks"
                :key="link.href"
                :href="withBase(link.href)"
                class="hs-quick-pill"
              >
                {{ link.label }}
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </article>

        <!-- Right Card: Gabz Vehicle Pack -->
        <article class="hs-pillar-card">
          <div class="hs-pillar-media hs-pillar-media-veh">
            <div class="hs-studio-grid-bg" aria-hidden="true"></div>
            <div class="hs-studio-glow" aria-hidden="true"></div>
            <div class="hs-pillar-overlay-top">
              <span class="hs-pill-amber">GABZ VEHICLE PACK</span>
              <span class="hs-pill-dark">119 + 32 Emergency</span>
            </div>
            <div class="hs-dual-cars">
              <img
                :src="withBase('/images/veh-ascanelli.webp')"
                alt="Lampadati Ascanelli V12"
                class="hs-dual-car hs-dual-car-left"
                loading="lazy"
              />
              <img
                :src="withBase('/images/veh-811s2.webp')"
                alt="Pfister 811 S2"
                class="hs-dual-car hs-dual-car-right"
                loading="lazy"
              />
            </div>
          </div>

          <div class="hs-pillar-body">
            <h3 class="hs-pillar-title">Gabz Vehicle Pack</h3>
            <p class="hs-pillar-desc">
              119 lore-friendly cars plus 32 separate emergency units with custom engine audio,
              Gabz wheels, ready-made framework exports, and 97 livery-ready templates.
            </p>
            <div class="hs-quick-pills">
              <a
                v-for="link in vehicleLinks"
                :key="link.href"
                :href="withBase(link.href)"
                class="hs-quick-pill"
              >
                {{ link.label }}
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- 4. Interactive Server Admin Tools Bento Grid -->
    <section class="hs-section" aria-label="Interactive server admin tools">
      <div class="hs-section-head">
        <div>
          <div class="hs-eyebrow">INTERACTIVE UTILITIES</div>
          <h2 class="hs-heading">Server Admin Tools</h2>
        </div>
      </div>

      <div class="hs-bento-grid">
        <a :href="withBase('/mlos/map')" class="hs-bento-card">
          <div class="hs-bento-top">
            <div class="hs-bento-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                <line x1="9" y1="3" x2="9" y2="18" />
                <line x1="15" y1="6" x2="15" y2="21" />
              </svg>
            </div>
            <span class="hs-bento-badge hs-badge-mint">111 PINS</span>
          </div>
          <h3 class="hs-bento-title">Interactive Los Santos MLO Map</h3>
          <p class="hs-bento-desc">
            Filter every Gabz MLO across Atlas and Satellite map layers, inspect dependencies and
            doorlock jobs, and copy <code>/tp</code> or <code>vector3</code> coordinates in one click.
          </p>
          <span class="hs-bento-cta">Open Interactive Map →</span>
        </a>

        <a :href="withBase('/mlos/server-cfg')" class="hs-bento-card">
          <div class="hs-bento-top">
            <div class="hs-bento-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="4 17 10 11 4 5" />
                <line x1="12" y1="19" x2="20" y2="19" />
                <rect x="2" y="3" width="20" height="18" rx="3" opacity="0.22" />
              </svg>
            </div>
            <span class="hs-bento-badge hs-badge-mint">AUTO-DEPS</span>
          </div>
          <h3 class="hs-bento-title">Smart <code>server.cfg</code> Builder</h3>
          <p class="hs-bento-desc">
            Select your installed MLOs and generate a clean start order that automatically places
            <code>cfx-gabz-mapdata</code>, <code>pdprops</code>, shared deps, and pool sizes first.
          </p>
          <span class="hs-bento-cta">Build server.cfg →</span>
        </a>

        <a :href="withBase('/vehicles/dealership')" class="hs-bento-card">
          <div class="hs-bento-top">
            <div class="hs-bento-icon hs-bento-icon-amber" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
            </div>
            <span class="hs-bento-badge hs-badge-amber">ECONOMY SCALING</span>
          </div>
          <h3 class="hs-bento-title">Dealership File Customizer</h3>
          <p class="hs-bento-desc">
            Download or customize ready-to-import vehicle definitions for Qbox, ESX Legacy, QBCore,
            vMenu, and JSON with tailored pricing and categories.
          </p>
          <span class="hs-bento-cta">Open Framework Setup →</span>
        </a>

        <a :href="withBase('/issues/')" class="hs-bento-card">
          <div class="hs-bento-top">
            <div class="hs-bento-icon hs-bento-icon-amber" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M12 8v4" />
                <path d="M12 16h.01" />
              </svg>
            </div>
            <span class="hs-bento-badge hs-badge-amber">INSTANT FIX</span>
          </div>
          <h3 class="hs-bento-title">Error &amp; Crash Finder</h3>
          <p class="hs-bento-desc">
            Diagnose <code>TxdStore Pool Full</code> crashes, Keymaster entitlement errors, missing
            engine audio, PDM collision glitches, and modkit conflicts in seconds.
          </p>
          <span class="hs-bento-cta">Launch Error Finder →</span>
        </a>
      </div>
    </section>

    <!-- 5. Featured Gabz MLOs Gallery -->
    <section class="hs-section" aria-label="Featured Gabz MLOs">
      <div class="hs-section-head">
        <div>
          <div class="hs-eyebrow">INTERIOR HIGHLIGHTS</div>
          <h2 class="hs-heading">Featured Gabz MLOs</h2>
        </div>
        <a :href="withBase('/mlos/map')" class="hs-head-link">
          Explore All 111 Map Pins →
        </a>
      </div>

      <div class="hs-mlo-grid">
        <a
          v-for="mlo in featuredMlos"
          :key="mlo.id"
          :href="withBase(mlo.href)"
          class="hs-mlo-card"
        >
          <div class="hs-mlo-thumb">
            <img
              :src="withBase(mlo.image)"
              :alt="`${mlo.name} — Gabz MLO interior`"
              class="hs-mlo-img"
              loading="lazy"
            />
            <span class="hs-mlo-cat">{{ mlo.category }}</span>
          </div>
          <div class="hs-mlo-body">
            <h3 class="hs-mlo-name">{{ mlo.name }}</h3>
            <code class="hs-mlo-res">{{ mlo.resource }}</code>
            <span class="hs-mlo-link">Open on Map →</span>
          </div>
        </a>
      </div>
    </section>

    <!-- 6. Featured Vehicles Showroom Strip -->
    <section class="hs-section" aria-label="Featured Gabz Vehicles">
      <div class="hs-section-head">
        <div>
          <div class="hs-eyebrow">VISUAL SHOWROOM</div>
          <h2 class="hs-heading">Featured Gabz Vehicles</h2>
        </div>
        <a :href="withBase('/vehicles/spawn-codes')" class="hs-head-btn">
          Browse All 151 Vehicles →
        </a>
      </div>

      <div class="hs-veh-grid">
        <article
          v-for="veh in featuredVehicles"
          :key="veh.model"
          class="hs-veh-card"
          :class="{ 'is-emergency': veh.emergency }"
        >
          <div class="hs-veh-stage">
            <div class="hs-veh-glow" aria-hidden="true"></div>
            <span
              class="hs-veh-tag"
              :class="veh.emergency ? 'hs-veh-tag-amber' : 'hs-veh-tag-mint'"
            >
              {{ veh.category }}
            </span>
            <img
              :src="withBase(veh.image)"
              :alt="`${veh.brand} ${veh.name}`"
              class="hs-veh-img"
              loading="lazy"
            />
          </div>

          <div class="hs-veh-info">
            <div class="hs-veh-meta-row">
              <span class="hs-veh-brand">{{ veh.brand }}</span>
              <span class="hs-veh-sub">{{ veh.meta }}</span>
            </div>
            <h3 class="hs-veh-name">{{ veh.name }}</h3>

            <button
              type="button"
              class="hs-spawn-chip"
              :class="{ copied: copiedSpawn === veh.model }"
              @click="copySpawnCode(veh.model)"
              :title="`Copy spawn code ${veh.model}`"
            >
              <code class="hs-spawn-code">{{ veh.model }}</code>
              <span class="hs-spawn-status">
                {{ copiedSpawn === veh.model ? 'Copied ✓' : 'Copy' }}
              </span>
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- 7. Subscription & Public Showcase Spotlight -->
    <section class="hs-section" aria-label="Gabz subscription and showcase server">
      <ShowcaseBanner />
    </section>

    <!-- 8. Supported Frameworks & Open-Source Ecosystem Strip -->
    <section class="hs-section hs-eco-section" aria-label="Supported frameworks and open-source tools">
      <div class="hs-section-head">
        <div>
          <div class="hs-eyebrow">ECOSYSTEM &amp; INTEGRATIONS</div>
          <h2 class="hs-heading">Frameworks &amp; Open-Source Tools</h2>
        </div>
      </div>

      <div class="hs-eco-grid">
        <a
          v-for="item in frameworks"
          :key="item.name"
          :href="item.external ? item.href : withBase(item.href)"
          :target="item.external ? '_blank' : undefined"
          :rel="item.external ? 'noopener' : undefined"
          class="hs-eco-card"
        >
          <div class="hs-eco-top">
            <span class="hs-eco-name">{{ item.name }}</span>
            <span class="hs-eco-tag" :class="{ 'is-oss': item.external }">
              {{ item.tag }}<template v-if="item.external"> ↗</template>
            </span>
          </div>
          <span class="hs-eco-desc">{{ item.desc }}</span>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hs-root {
  max-width: 1152px;
  margin: 0 auto;
  padding: 0 24px 64px;
  box-sizing: border-box;
}

.hs-root a,
.hs-root a:hover {
  text-decoration: none !important;
}

.hs-section {
  margin-top: 44px;
}

.hs-metrics-wrap {
  margin-top: 8px;
}

.hs-spotlight-wrap {
  margin-top: 24px;
}

/* Section Headers */
.hs-section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.hs-eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--gabz-mint);
  margin-bottom: 4px;
}

.hs-heading {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.2;
  color: var(--vp-c-text-1);
}

.hs-head-link {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--vp-c-brand-1) !important;
  transition: opacity 0.15s ease, transform 0.15s ease;
  white-space: nowrap;
}

.hs-head-link:hover {
  opacity: 0.85;
  transform: translateX(2px);
}

.hs-head-btn {
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
  color: var(--gabz-mint) !important;
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  white-space: nowrap;
}

.hs-head-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px -6px rgba(25, 245, 178, 0.35);
}

/* ============================================================================
   1. Live Pack Metrics Strip
   ============================================================================ */
.hs-metrics-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
}

.hs-metric-tile {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 16px 18px;
  border-radius: 14px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  overflow: hidden;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.hs-metric-tile::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 2px;
  background: linear-gradient(90deg, var(--gabz-mint), transparent 80%);
  opacity: 0.55;
  transition: opacity 0.18s ease;
}

.hs-metric-tile:hover {
  transform: translateY(-2px);
  border-color: var(--gabz-mint-border);
  box-shadow: 0 12px 28px -10px rgba(0, 168, 117, 0.28);
}

.hs-metric-tile:hover::before {
  opacity: 1;
}

.hs-metric-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.hs-metric-value {
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-1);
}

.hs-metric-arrow {
  font-size: 14px;
  font-weight: 700;
  color: var(--gabz-mint);
  opacity: 0.65;
  transition: transform 0.18s ease, opacity 0.18s ease;
}

.hs-metric-tile:hover .hs-metric-arrow {
  opacity: 1;
  transform: translateX(3px);
}

.hs-metric-label {
  margin-top: 6px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  line-height: 1.25;
}

.hs-metric-sub {
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--vp-c-text-3);
  line-height: 1.3;
}

/* ============================================================================
   2. Two-Track Setup Flow (Separate Subscriptions)
   ============================================================================ */
.hs-flow-wrap {
  margin-top: 34px;
}

.hs-tracks-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.hs-track-card {
  display: flex;
  flex-direction: column;
  padding: 20px 22px;
  border-radius: var(--gabz-radius-lg, 14px);
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  transition: border-color 0.18s ease, transform 0.18s ease;
}

.hs-track-mlo:hover {
  border-color: var(--gabz-mint-border);
  transform: translateY(-2px);
}

.hs-track-veh:hover {
  border-color: var(--gabz-amber-border);
  transform: translateY(-2px);
}

.hs-track-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.hs-track-pill {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  padding: 2px 9px;
  border-radius: 999px;
  white-space: nowrap;
}

.hs-track-pill-mint {
  color: var(--gabz-mint);
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
}

.hs-track-pill-amber {
  color: var(--gabz-amber);
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
}

.hs-track-meta {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

.hs-track-title {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}

.hs-track-steps {
  margin: 12px 0 18px !important;
  padding-left: 18px !important;
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
  flex: 1;
}

.hs-track-steps li::marker {
  color: var(--gabz-mint);
  font-weight: 800;
}

.hs-track-veh .hs-track-steps li::marker {
  color: var(--gabz-amber);
}

.hs-track-meta code,
.hs-track-steps code,
.hs-both-bar code {
  font-family: var(--vp-font-family-mono);
  font-size: 0.88em;
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-1);
}

.hs-track-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.hs-track-btn-primary,
.hs-track-btn-amber,
.hs-track-btn-alt {
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  border-radius: var(--gabz-radius-sm, 8px);
  font-size: 13px;
  font-weight: 700;
  transition: transform 0.14s ease, filter 0.14s ease, border-color 0.14s ease;
  white-space: nowrap;
}

.hs-track-btn-primary {
  color: #06131c !important;
  background: linear-gradient(135deg, #19f5b2 0%, #00d696 100%);
  font-weight: 800;
}

.hs-track-btn-amber {
  color: #0b1120 !important;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  font-weight: 800;
}

.hs-track-btn-primary:hover,
.hs-track-btn-amber:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.hs-track-btn-alt {
  color: var(--vp-c-text-1) !important;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
}

.hs-track-btn-alt:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1) !important;
}

.hs-both-bar {
  margin-top: 12px;
  padding: 12px 16px;
  border-radius: var(--gabz-radius-md, 10px);
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.hs-both-bar strong {
  color: var(--vp-c-text-1);
}

.hs-both-link {
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-brand-1) !important;
  white-space: nowrap;
}

.hs-both-link:hover {
  opacity: 0.85;
}

@media (max-width: 860px) {
  .hs-tracks-grid {
    grid-template-columns: 1fr;
  }
}

/* ============================================================================
   3. Two Pillars Visual Cards
   ============================================================================ */
.hs-pillars-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.hs-pillar-card {
  display: flex;
  flex-direction: column;
  border-radius: var(--gabz-radius-lg, 14px);
  overflow: hidden;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.hs-pillar-card:hover {
  border-color: var(--gabz-mint-border);
  transform: translateY(-2px);
}

.hs-pillar-media {
  position: relative;
  height: 220px;
  overflow: hidden;
  background: #0a0f1d;
}

.hs-pillar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.45s ease;
}

.hs-pillar-card:hover .hs-pillar-img {
  transform: scale(1.04);
}

.hs-pillar-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(6, 11, 22, 0.65) 0%,
    rgba(6, 11, 22, 0.14) 45%,
    rgba(6, 11, 22, 0.78) 100%
  );
}

.hs-pillar-media-veh {
  background: linear-gradient(155deg, #090e1b 0%, #10192d 55%, #08131d 100%);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.hs-studio-grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
  background-size: 28px 28px;
  mask-image: radial-gradient(ellipse at 50% 60%, black 35%, transparent 80%);
  -webkit-mask-image: radial-gradient(ellipse at 50% 60%, black 35%, transparent 80%);
}

.hs-studio-glow {
  position: absolute;
  inset: auto 8% -35px 8%;
  height: 130px;
  background: radial-gradient(
    ellipse at 50% 50%,
    rgba(25, 245, 178, 0.24) 0%,
    rgba(56, 189, 248, 0.12) 45%,
    transparent 74%
  );
  filter: blur(18px);
}

.hs-dual-cars {
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 46px 14px 12px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: end;
  gap: 6px;
}

.hs-dual-car {
  width: 100%;
  max-height: 145px;
  object-fit: contain;
  filter: drop-shadow(0 16px 20px rgba(0, 0, 0, 0.65));
  transition: transform 0.35s ease;
}

.hs-pillar-card:hover .hs-dual-car-left {
  transform: translateY(-4px) scale(1.03);
}

.hs-pillar-card:hover .hs-dual-car-right {
  transform: translateY(-6px) scale(1.04);
}

.hs-pillar-overlay-top {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 14px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.hs-pill-mint,
.hs-pill-amber,
.hs-pill-dark {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.07em;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.hs-pill-mint {
  color: #19f5b2;
  background: rgba(6, 19, 28, 0.78);
  border: 1px solid rgba(25, 245, 178, 0.45);
}

.hs-pill-amber {
  color: #fbbf24;
  background: rgba(15, 20, 34, 0.8);
  border: 1px solid rgba(251, 191, 36, 0.42);
}

.hs-pill-dark {
  color: #e2e8f0;
  background: rgba(8, 12, 22, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.hs-pill-icon {
  width: 14px;
  height: 14px;
  object-fit: contain;
}

.hs-pillar-body {
  padding: 20px 22px 22px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.hs-pillar-title {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}

.hs-pillar-desc {
  margin: 8px 0 18px !important;
  font-size: 14px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
  flex: 1;
}

.hs-quick-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hs-quick-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--vp-c-text-1) !important;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.hs-quick-pill:hover {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint) !important;
}

/* ============================================================================
   4. Interactive Server Admin Tools Bento Grid
   ============================================================================ */
.hs-bento-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.hs-bento-card {
  display: flex;
  flex-direction: column;
  padding: 20px 22px;
  border-radius: var(--gabz-radius-lg, 14px);
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.hs-bento-card:hover {
  transform: translateY(-2px);
  border-color: var(--gabz-mint-border);
  box-shadow: 0 14px 32px -12px rgba(0, 168, 117, 0.25);
}

.hs-bento-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.hs-bento-icon {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
  color: var(--gabz-mint);
}

.hs-bento-icon-amber {
  background: var(--gabz-amber-soft);
  border-color: var(--gabz-amber-border);
  color: var(--gabz-amber);
}

.hs-bento-icon svg {
  width: 20px;
  height: 20px;
}

.hs-bento-badge {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  padding: 3px 9px;
  border-radius: 999px;
}

.hs-badge-mint {
  color: var(--gabz-mint);
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
}

.hs-badge-amber {
  color: var(--gabz-amber);
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
}

.hs-bento-title {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.015em;
  color: var(--vp-c-text-1);
}

.hs-bento-title code,
.hs-bento-desc code {
  font-family: var(--vp-font-family-mono);
  font-size: 0.9em;
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}

.hs-bento-desc {
  margin: 8px 0 14px !important;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
  flex: 1;
}

.hs-bento-cta {
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  transition: transform 0.15s ease;
}

.hs-bento-card:hover .hs-bento-cta {
  transform: translateX(3px);
}

/* ============================================================================
   5. Featured Gabz MLOs Gallery
   ============================================================================ */
.hs-mlo-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.hs-mlo-card {
  display: flex;
  flex-direction: column;
  border-radius: var(--gabz-radius-lg, 14px);
  overflow: hidden;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  transition: transform 0.18s ease, border-color 0.18s ease;
}

.hs-mlo-card:hover {
  transform: translateY(-3px);
  border-color: var(--gabz-mint-border);
}

.hs-mlo-thumb {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #090e1c;
}

.hs-mlo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}

.hs-mlo-card:hover .hs-mlo-img {
  transform: scale(1.06);
}

.hs-mlo-cat {
  position: absolute;
  top: 10px;
  left: 10px;
  font-size: 10.5px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
  color: #f1f5f9;
  background: rgba(8, 12, 22, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.hs-mlo-body {
  padding: 14px 15px 15px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.hs-mlo-name {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 15.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
  line-height: 1.25;
}

.hs-mlo-res {
  display: inline-block;
  align-self: flex-start;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
}

.hs-mlo-link {
  margin-top: auto;
  padding-top: 6px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

/* ============================================================================
   6. Featured Vehicles Showroom Strip
   ============================================================================ */
.hs-veh-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.hs-veh-card {
  display: flex;
  flex-direction: column;
  border-radius: var(--gabz-radius-lg, 14px);
  overflow: hidden;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  transition: transform 0.18s ease, border-color 0.18s ease;
}

.hs-veh-card:hover {
  transform: translateY(-2px);
  border-color: var(--gabz-mint-border);
}

.hs-veh-card.is-emergency:hover {
  border-color: var(--gabz-amber-border);
}

.hs-veh-stage {
  position: relative;
  height: 164px;
  padding: 18px 16px 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: radial-gradient(
    ellipse at 50% 38%,
    #1c2742 0%,
    #11182b 58%,
    #090d18 100%
  );
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
}

.hs-veh-glow {
  position: absolute;
  inset: auto 15% -24px 15%;
  height: 70px;
  background: radial-gradient(
    ellipse at 50% 50%,
    rgba(25, 245, 178, 0.25) 0%,
    transparent 72%
  );
  filter: blur(14px);
  pointer-events: none;
}

.hs-veh-card.is-emergency .hs-veh-glow {
  background: radial-gradient(
    ellipse at 50% 50%,
    rgba(251, 191, 36, 0.24) 0%,
    rgba(56, 189, 248, 0.16) 48%,
    transparent 74%
  );
}

.hs-veh-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 3px 8px;
  border-radius: 999px;
}

.hs-veh-tag-mint {
  color: #19f5b2;
  background: rgba(6, 19, 28, 0.78);
  border: 1px solid rgba(25, 245, 178, 0.36);
}

.hs-veh-tag-amber {
  color: #fbbf24;
  background: rgba(15, 20, 34, 0.82);
  border: 1px solid rgba(251, 191, 36, 0.42);
}

.hs-veh-img {
  position: relative;
  z-index: 1;
  max-width: 92%;
  max-height: 122px;
  object-fit: contain;
  filter: drop-shadow(0 14px 18px rgba(0, 0, 0, 0.65));
  transition: transform 0.3s ease;
}

.hs-veh-card:hover .hs-veh-img {
  transform: scale(1.05) translateY(-2px);
}

.hs-veh-info {
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.hs-veh-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
}

.hs-veh-brand {
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--vp-c-text-3);
}

.hs-veh-sub {
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.hs-veh-name {
  margin: 0 0 10px !important;
  padding: 0 !important;
  border: none !important;
  font-size: 16.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
  letter-spacing: -0.015em;
}

.hs-spawn-chip {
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
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.hs-spawn-chip:hover {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.hs-spawn-chip.copied {
  border-color: var(--gabz-mint-border);
}

.hs-spawn-code {
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  background: transparent !important;
  padding: 0 !important;
}

.hs-spawn-status {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.hs-spawn-chip.copied .hs-spawn-status {
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

.hs-showroom-footer {
  margin-top: 18px;
  display: flex;
  justify-content: center;
}

.hs-showroom-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border-radius: 11px;
  font-size: 14px;
  font-weight: 800;
  color: #06131c !important;
  background: linear-gradient(135deg, #19f5b2 0%, #00d696 100%);
  box-shadow: 0 8px 24px -6px rgba(25, 245, 178, 0.42);
  transition: transform 0.15s ease, filter 0.15s ease;
}

.hs-showroom-cta:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

/* ============================================================================
   7. Supported Frameworks & Open-Source Ecosystem Strip
   ============================================================================ */
.hs-eco-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.hs-eco-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 13px 15px;
  border-radius: 12px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  transition: border-color 0.15s ease, transform 0.15s ease, background-color 0.15s ease;
}

.hs-eco-card:hover {
  transform: translateY(-1px);
  border-color: var(--gabz-mint-border);
}

.hs-eco-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.hs-eco-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.hs-eco-tag {
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

.hs-eco-tag.is-oss {
  background: var(--gabz-mint-soft);
  border-color: var(--gabz-mint-border);
  color: var(--gabz-mint);
}

.hs-eco-desc {
  font-size: 12px;
  color: var(--vp-c-text-2);
  line-height: 1.35;
}

/* ============================================================================
   Responsive Breakpoints
   ============================================================================ */
@media (max-width: 1024px) {
  .hs-metrics-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .hs-mlo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .hs-eco-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 820px) {
  .hs-pillars-grid,
  .hs-bento-grid,
  .hs-veh-grid {
    grid-template-columns: 1fr;
  }

  .hs-veh-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .hs-root {
    padding: 0 0 48px;
  }

  .hs-heading {
    font-size: 20px;
  }

  .hs-metrics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .hs-metrics-grid .hs-metric-tile:last-child {
    grid-column: 1 / -1;
  }

  .hs-mlo-grid,
  .hs-veh-grid,
  .hs-eco-grid {
    grid-template-columns: 1fr;
  }

  .hs-pillar-media {
    height: 195px;
  }
}
</style>

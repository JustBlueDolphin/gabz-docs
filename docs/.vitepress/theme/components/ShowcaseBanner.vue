<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'

const props = withDefaults(
  defineProps<{
    compact?: boolean
  }>(),
  { compact: false }
)

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

function copyConnect() {
  navigator.clipboard?.writeText('connect showcase.gabzv.com').then(() => {
    copied.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
    }, 1800)
  })
}
</script>

<template>
  <div class="gb-banner" :class="{ compact: props.compact }">
    <div class="gb-banner-sub">
      <div class="gb-banner-head">
        <img :src="withBase('/images/gabz-icon.png')" alt="Gabz logo" class="gb-banner-logo" />
        <div class="gb-banner-titles">
          <div class="gb-banner-eyebrow">
            <span class="gb-badge-mint">TWO SEPARATE SUBS</span>
            <span>Official Gabz Tebex Store</span>
          </div>
          <h3>Gabz Maps &amp; Vehicles Subscriptions</h3>
        </div>
      </div>
      <p>
        Gabz offers <strong>separate Tebex subscriptions</strong> for <strong>Maps (70 MLOs)</strong> and <strong>Vehicles (119+ cars)</strong>—subscribe to either or both for instant Cfx.re Keymaster delivery and updates.
      </p>
      <div class="gb-banner-actions">
        <a
          class="gb-cta-primary"
          href="https://fivem.gabzv.com/category/subscription"
          target="_blank"
          rel="noopener"
        >
          Get Gabz Subscription ↗
        </a>
        <a
          class="gb-cta-secondary"
          href="https://fivem.gabzv.com/"
          target="_blank"
          rel="noopener"
        >
          Browse Tebex Store ↗
        </a>
      </div>
    </div>

    <div class="gb-banner-showcase">
      <div class="gb-banner-showcase-top">
        <div class="gb-banner-eyebrow">
          <span class="gb-live-dot"></span>
          <span>Public FiveM Showcase Server</span>
        </div>
        <h4>Preview every MLO &amp; vehicle in-game</h4>
        <p>Press <kbd>F8</kbd> in FiveM and paste this command to walk through interiors and test drive cars live:</p>
      </div>
      <button type="button" class="gb-cmd-box" @click="copyConnect">
        <code>connect showcase.gabzv.com</code>
        <span class="gb-cmd-action" :class="{ copied }">
          {{ copied ? 'Copied ✓' : 'Copy' }}
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.gb-banner {
  display: grid;
  grid-template-columns: 1.28fr 1fr;
  gap: 16px;
  margin: 20px 0 28px;
}

/* Inside narrow doc columns (~688px), stack cleanly so badges & commands never wrap or truncate */
.gb-banner.compact {
  grid-template-columns: 1fr;
  gap: 12px;
  margin: 16px 0 24px;
}

.gb-banner-sub,
.gb-banner-showcase {
  padding: 20px 22px;
  border-radius: var(--gabz-radius-lg, 14px);
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}

.gb-banner.compact .gb-banner-sub,
.gb-banner.compact .gb-banner-showcase {
  padding: 16px 18px;
}

.gb-banner.compact .gb-banner-showcase {
  flex-direction: row;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.gb-banner.compact .gb-banner-showcase-top {
  flex: 1 1 260px;
}

.gb-banner.compact .gb-banner-showcase-top p {
  margin-bottom: 0 !important;
}

.gb-banner.compact .gb-cmd-box {
  flex: 0 1 auto;
  width: auto;
  min-width: 260px;
}

.gb-banner-sub {
  border-color: var(--gabz-mint-border);
  background: linear-gradient(
    145deg,
    var(--gabz-mint-soft) 0%,
    var(--gabz-card-bg) 55%
  );
}

.gb-banner-head {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 10px;
}

.gb-banner-titles {
  min-width: 0;
}

.gb-banner-logo {
  width: 44px;
  height: 44px;
  border-radius: var(--gabz-radius-md, 10px);
  flex-shrink: 0;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.28);
}

.gb-banner-eyebrow {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  margin-bottom: 4px;
}

.gb-badge-mint {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--gabz-mint);
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}

.gb-live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--gabz-mint);
  box-shadow: 0 0 10px var(--gabz-mint);
  flex-shrink: 0;
}

.gb-banner h3,
.gb-banner h4 {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 18px;
  font-weight: 800;
  color: var(--vp-c-text-1);
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.gb-banner h4 {
  font-size: 16px;
  margin-bottom: 6px !important;
}

.gb-banner p {
  margin: 0 0 14px !important;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.gb-banner-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.gb-cta-primary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: var(--gabz-radius-sm, 8px);
  font-size: 13px;
  font-weight: 800;
  text-decoration: none !important;
  color: #06131c !important;
  background: linear-gradient(135deg, #19f5b2 0%, #00d696 100%);
  box-shadow: 0 6px 20px -6px rgba(25, 245, 178, 0.45);
  transition: transform 0.15s ease, filter 0.15s ease;
  white-space: nowrap;
}

.gb-cta-primary:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.gb-cta-secondary {
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  border-radius: var(--gabz-radius-sm, 8px);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none !important;
  color: var(--vp-c-text-1) !important;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  transition: border-color 0.15s ease, color 0.15s ease;
  white-space: nowrap;
}

.gb-cta-secondary:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1) !important;
}

.gb-cmd-box {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 12px;
  border-radius: var(--gabz-radius-md, 10px);
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.gb-cmd-box:hover {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.gb-cmd-box code {
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  color: var(--vp-c-text-1);
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  white-space: nowrap;
}

.gb-cmd-action {
  flex-shrink: 0;
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 6px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.gb-cmd-action.copied {
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

@media (max-width: 820px) {
  .gb-banner {
    grid-template-columns: 1fr;
  }

  .gb-banner.compact .gb-cmd-box {
    width: 100%;
    min-width: 0;
  }
}
</style>

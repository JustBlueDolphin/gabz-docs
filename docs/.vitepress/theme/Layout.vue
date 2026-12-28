<script setup lang="ts">
import { ref } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { withBase } from 'vitepress'

const { Layout } = DefaultTheme
const copiedShowcase = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

function copyShowcase() {
  const cmd = 'connect showcase.gabzv.com'
  navigator.clipboard?.writeText(cmd).then(() => {
    copiedShowcase.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      copiedShowcase.value = false
    }, 1800)
  })
}
</script>

<template>
  <Layout>
    <template #sidebar-nav-after>
      <div class="gb-sidebar-card">
        <div class="gb-sidebar-head">
          <img
            :src="withBase('/images/gabz-icon.png')"
            alt="Gabz logo"
            class="gb-sidebar-logo"
          />
          <div>
            <div class="gb-sidebar-pill">SUBSCRIPTIONS</div>
            <div class="gb-sidebar-title">Gabz Maps &amp; Vehicles</div>
          </div>
        </div>
        <p class="gb-sidebar-desc">
          Separate Tebex subscriptions for 70 MLOs and 119+ Vehicles, delivered via Keymaster.
        </p>
        <a
          class="gb-sidebar-cta"
          href="https://fivem.gabzv.com/category/subscription"
          target="_blank"
          rel="noopener"
        >
          Subscribe on Tebex ↗
        </a>
        <button
          type="button"
          class="gb-sidebar-showcase"
          @click="copyShowcase"
          title="Copy FiveM F8 connect command"
        >
          <span class="gb-dot"></span>
          <span v-if="!copiedShowcase">showcase.gabzv.com</span>
          <span v-else class="gb-copied">Copied F8 command!</span>
        </button>
      </div>
    </template>

    <template #doc-footer-before>
      <div class="gb-doc-helpbar">
        <div class="gb-doc-helpbar-left">
          <img
            :src="withBase('/images/gabz-icon.png')"
            alt="Gabz"
            class="gb-helpbar-logo"
          />
          <div class="gb-doc-helpbar-text">
            <strong>Need quick help?</strong>
            <span>Paste any crash or console error into the finder, or build your load order automatically.</span>
          </div>
        </div>
        <div class="gb-doc-helpbar-actions">
          <a :href="withBase('/issues/')" class="gb-help-btn">Error Finder</a>
          <a :href="withBase('/mlos/server-cfg')" class="gb-help-btn">server.cfg Builder</a>
          <a
            href="https://fivem.gabzv.com/category/subscription"
            target="_blank"
            rel="noopener"
            class="gb-help-btn gb-help-btn-mint"
          >
            Gabz Tebex ↗
          </a>
        </div>
      </div>
    </template>
  </Layout>
</template>

<style scoped>
.gb-sidebar-card {
  margin-top: 20px;
  padding: 14px;
  border-radius: var(--gabz-radius-lg, 14px);
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-mint-border);
  box-shadow: var(--gabz-card-shadow);
}

.gb-sidebar-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.gb-sidebar-logo {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  flex-shrink: 0;
}

.gb-sidebar-pill {
  display: inline-block;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--gabz-mint);
  background: var(--gabz-mint-soft);
  padding: 1px 7px;
  border-radius: 999px;
  margin-bottom: 2px;
  white-space: nowrap;
}

.gb-sidebar-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  line-height: 1.25;
}

.gb-sidebar-desc {
  margin: 8px 0 10px;
  font-size: 12px;
  line-height: 1.45;
  color: var(--vp-c-text-2);
}

.gb-sidebar-cta {
  display: block;
  text-align: center;
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 800;
  text-decoration: none;
  color: #06131c;
  background: linear-gradient(135deg, #19f5b2 0%, #00d696 100%);
  transition: transform 0.15s ease, filter 0.15s ease;
}

.gb-sidebar-cta:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.gb-sidebar-showcase {
  margin-top: 8px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.gb-sidebar-showcase:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.gb-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--gabz-mint);
  box-shadow: 0 0 8px var(--gabz-mint);
  flex-shrink: 0;
}

.gb-copied {
  color: var(--gabz-mint);
  font-weight: 700;
}

.gb-doc-helpbar {
  margin: 28px 0 8px;
  padding: 14px 18px;
  border-radius: var(--gabz-radius-lg, 14px);
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.gb-doc-helpbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.gb-helpbar-logo {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  flex-shrink: 0;
}

.gb-doc-helpbar-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.gb-doc-helpbar-text strong {
  color: var(--vp-c-text-1);
  font-size: 14px;
}

.gb-doc-helpbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.gb-help-btn {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 8px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: all 0.15s ease;
}

.gb-help-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.gb-help-btn-mint {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
  font-weight: 700;
}
</style>

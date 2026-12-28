<script setup lang="ts">
import { withBase } from 'vitepress'
</script>

<template>
  <div class="ip-wrap">
    <div class="ip-notice">
      <svg class="ip-notice-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
      <span>
        <strong>Maps (MLOs)</strong> and <strong>Vehicles</strong> are <strong>two separate Gabz subscriptions</strong> on Tebex. Pick the guide below that matches what you have.
      </span>
    </div>

    <div class="ip-grid">
      <a :href="withBase('/mlos/install')" class="ip-card ip-card-mlo">
        <div class="ip-card-top">
          <span class="ip-badge ip-badge-mint">MAPS SUBSCRIPTION</span>
          <span class="ip-steps">5 steps</span>
        </div>
        <h3>Maps / MLOs Only</h3>
        <p>
          For the <strong>70 Gabz MLOs</strong> (<code>cfx-gabz-*</code>). Covers Keymaster, <code>[gabzmaps]</code>, <code>server.cfg</code> load order, <code>bob74_ipl</code> PDM fix, and door locks.
        </p>
        <span class="ip-cta">Follow MLO Install Guide →</span>
      </a>

      <a :href="withBase('/vehicles/install')" class="ip-card ip-card-veh">
        <div class="ip-card-top">
          <span class="ip-badge ip-badge-amber">VEHICLES SUBSCRIPTION</span>
          <span class="ip-steps">5 steps</span>
        </div>
        <h3>Vehicles Only</h3>
        <p>
          For the <strong>6 Gabz Vehicle resources</strong> (119 cars, <code>gb_vehicles_audio</code>, <code>gb_wheels</code>). Covers <code>[gbveh]</code>, audio priority, pools, and Qbox/ESX/QB/vMenu import.
        </p>
        <span class="ip-cta">Follow Vehicle Install Guide →</span>
      </a>
    </div>

    <a href="#installing-both-subscriptions" class="ip-both-card">
      <div class="ip-both-left">
        <span class="ip-badge ip-badge-neutral">BOTH SUBSCRIPTIONS</span>
        <div class="ip-both-text">
          <strong>Running both Maps &amp; Vehicles on one server?</strong>
          <span>Scroll below for shared pool sizes and one clean combined <code>server.cfg</code> order.</span>
        </div>
      </div>
      <span class="ip-cta">Continue Below ↓</span>
    </a>
  </div>
</template>

<style scoped>
.ip-wrap {
  margin: 18px 0 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ip-notice {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: var(--gabz-radius-md, 10px);
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--vp-c-text-1);
}

.ip-notice-ico {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: var(--gabz-mint);
}

.ip-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.ip-both-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  padding: 14px 18px;
  border-radius: var(--gabz-radius-lg, 14px);
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  text-decoration: none !important;
  transition: border-color 0.16s ease, transform 0.16s ease;
}

.ip-both-card:hover {
  border-color: var(--gabz-mint-border);
  transform: translateY(-1px);
}

.ip-both-left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.ip-both-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.ip-both-text strong {
  color: var(--vp-c-text-1);
  font-size: 14px;
}

.ip-both-text code {
  font-family: var(--vp-font-family-mono);
  font-size: 0.88em;
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-1);
}

.ip-card {
  display: flex;
  flex-direction: column;
  padding: 16px 18px;
  border-radius: var(--gabz-radius-lg, 14px);
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  text-decoration: none !important;
  transition: transform 0.16s ease, border-color 0.16s ease;
}

.ip-card:hover {
  transform: translateY(-2px);
  border-color: var(--gabz-mint-border);
}

.ip-card-veh:hover {
  border-color: var(--gabz-amber-border);
}

.ip-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.ip-badge {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.07em;
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
}

.ip-badge-mint {
  color: var(--gabz-mint);
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
}

.ip-badge-amber {
  color: var(--gabz-amber);
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
}

.ip-badge-neutral {
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
}

.ip-steps {
  font-size: 11px;
  font-weight: 700;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}

.ip-card h3 {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 16px !important;
  font-weight: 800 !important;
  color: var(--vp-c-text-1);
  line-height: 1.25;
}

.ip-card p {
  margin: 8px 0 14px !important;
  font-size: 13px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
  flex: 1;
}

.ip-card p code {
  font-family: var(--vp-font-family-mono);
  font-size: 0.88em;
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-1);
}

.ip-cta {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.ip-card-veh .ip-cta {
  color: var(--gabz-amber);
}

@media (max-width: 680px) {
  .ip-grid {
    grid-template-columns: 1fr;
  }
}
</style>

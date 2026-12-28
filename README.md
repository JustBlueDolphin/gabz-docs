# Gabz Docs

Documentation and interactive FiveM server tools for **Gabz MLOs** (70 resources / 111 locations) and **Gabz Vehicles** (119 customer pack + 32 emergency pack).

- **Live site:** https://justbluedolphin.github.io/gabz-docs/
- **Official Gabz Subscription & Tebex Store:** https://fivem.gabzv.com/category/subscription
- **Public FiveM Showcase Server:** Press `F8` and run `connect showcase.gabzv.com`

## What's Inside

- **Quick Start Guide** (`/getting-started`) — Zero-to-running setup checklist covering MLOs, vehicles, pool sizes, `bob74_ipl`, and door locks.
- **Interactive Los Santos MLO Map** (`/mlos/map`) — Atlas & Satellite map with all 111 MLO locations, live GTA V cursor coordinates, fullscreen mode, preset door counts, `/tp` & `vector3` copy buttons, and `?mlo=` deep links.
- **Smart `server.cfg` Builder** (`/mlos/server-cfg`) — Pick only the MLOs you need with automatic dependency resolution (`mapdata`, `pdprops`, `247`, `pizzeria`), `bob74_ipl` ordering warnings, pool size injection, and 1-click `gabz.cfg` download.
- **Visual 151-Vehicle Showroom & Spawn Codes** (`/vehicles/spawn-codes`) — High-resolution vehicle renders synced with [Gabz-Vehicle-Data](https://github.com/JustBlueDolphin/Gabz-Vehicle-Data), class/livery filtering, lightbox preview, and `/car` copy mode.
- **Interactive Dealership Exporter** (`/vehicles/dealership`) — Scale pricing to your server economy, filter categories, and export files for **Qbox**, **ESX Legacy**, **QBCore**, **vMenu**, or **JSON**.
- **Error & Crash Diagnostic Finder** (`/issues/`) & **Pool Size Calculator** (`/issues/pool-sizes`) — Paste any console error or crash message for an instant fix, or build FiveM-max-clamped `increase_pool_size` blocks.
- **Verified `bob74_ipl` / PDM 3-File Fix** (`/mlos/pdm-bob74-fix`), **Door Locks (`nui_doorlock` & `ox_doorlock`)** (`/mlos/doorlocks`), and **Add-on Liveries** (`/vehicles/liveries`).

## Local Development

Requires Node.js 20+.

```bash
npm install
npm run dev      # Start local VitePress dev server
npm run build    # Build production static site to docs/.vitepress/dist
npm run preview  # Preview the production build locally
```

## Regenerating Default Framework Vehicle Downloads

The 5 default downloadable files in `docs/public/downloads/` (`qbox_vehicles.lua`, `qbcore_vehicles.lua`, `esx_vehicles.sql`, `vmenu_addons.json`, `gabz_vehicles.json`) are generated from `docs/vehicles/spawn-codes.md`:

```bash
# Reuse existing vehicle types from docs/public/downloads/gabz_vehicles.json
python scripts/gen-vehicle-data.py

# Or read vehicle types directly from your local [gbveh] pack's vehicles.meta files
python scripts/gen-vehicle-data.py "D:\path\to\resources\[gbveh]"
```

## Deployment

Pushing to `main` automatically builds and deploys the site to GitHub Pages via `.github/workflows/deploy.yml`.

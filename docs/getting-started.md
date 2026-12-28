---
outline: [2, 3]
---

# Quick Start Guide

Go from a fresh FiveM server to running **all 70 Gabz MLO resources** and **the full Gabz Vehicle pack** cleanly in 7 steps.

<ShowcaseBanner compact />

## Requirements

Before downloading anything, verify your FiveM server meets these baseline requirements:

| Requirement | Minimum | Recommended | Notes |
| --- | --- | --- | --- |
| **FXServer artifact** | `5128+` | Latest recommended | Required for FiveM Asset Escrow support |
| **Game build (`sv_enforceGameBuild`)** | `2545+` | `3258` | Prevents missing props, interiors, and DLC assets |
| **Cfx.re Keymaster ownership** | Active grant | Same account as `sv_licenseKey` | Entitlement is verified automatically on startup |

::: tip Check your versions first
Run `version` and `sv_enforceGameBuild` in your live server console before installing. If either is below minimum, update your FXServer artifact and game build first.
:::

---

## Step 1: Subscribe & Download from Keymaster

1. Start your [Gabz Subscription on Tebex](https://fivem.gabzv.com/category/subscription) for instant access to all **70 MLO resources** and monthly updates, and browse any **Gabz Vehicle packs** on the [Gabz Tebex Store](https://fivem.gabzv.com/).
2. Open [Cfx.re Keymaster → Asset Grants](https://keymaster.fivem.net/asset-grants) using the **exact same Cfx.re account** that owns your server's `sv_licenseKey`.
3. Download your MLO resources (`cfx-gabz-*`) and vehicle resources (`gb_vehicles_*`, `gb_vehicles_audio`, `gb_wheels`).

::: danger Never rename or edit encrypted Gabz folders
Do not rename folders, merge resources, or modify escrowed files inside `cfx-gabz-*` or `gb_*`. Changing folder structure breaks FiveM Asset Escrow verification and future updates.
:::

---

## Step 2: Set Up a Clean Folder Structure

Keep MLOs and vehicles separated into dedicated bracketed resource groups inside `resources/`:

```text
resources/
├── [gabzmaps]/
│   ├── cfx-gabz-mapdata/       # Required FIRST by every Gabz MLO
│   ├── cfx-gabz-scenarios/
│   ├── cfx-gabz-pdprops/       # Required before PD, Pacific Bank & Townhall
│   ├── cfx-gabz-247/           # Required before cfx-gabz-ottos
│   ├── cfx-gabz-pizzeria/      # Required before cfx-gabz-ottos
│   ├── cfx-gabz-pdm/
│   └── cfx-gabz-...            # Remaining Gabz MLOs
└── [gbveh]/
    ├── gb_vehicles_a_to_m/
    ├── gb_vehicles_a_to_m2/
    ├── gb_vehicles_n_to_z/
    ├── gb_vehicles_n_to_z2/
    ├── gb_vehicles_audio/      # Mandatory engine sounds
    └── gb_wheels/              # Mandatory custom Gabz wheels
```

::: warning Keep all 6 vehicle folders
`gb_vehicles_audio` and `gb_wheels` are **not optional**. Leaving them out causes missing or vanilla engine sounds and broken wheels in mod shops.
:::

---

## Step 3: Generate Your `server.cfg` & Pool Sizes

Use the interactive [server.cfg Builder](/mlos/server-cfg) to pick the MLOs you want and copy a dependency-safe load order automatically. Place pool size increases **at the top** of `server.cfg` so players never hit `Pool Full` crashes on join:

```ini
# --- 1. Game build & pool sizes (top of server.cfg) ---
sv_enforceGameBuild 3258
increase_pool_size "TxdStore" 50000
increase_pool_size "FragmentStore" 30000
increase_pool_size "InteriorProxy" 450
increase_pool_size "StaticBounds" 5000

# --- 2. Core Gabz MLO dependencies (must start first) ---
ensure cfx-gabz-mapdata
ensure cfx-gabz-scenarios
ensure cfx-gabz-pdprops
ensure cfx-gabz-247
ensure cfx-gabz-pizzeria

# --- 3. Remaining Gabz MLOs (generated via /mlos/server-cfg) ---
ensure cfx-gabz-pdm
ensure cfx-gabz-mrpd
ensure cfx-gabz-pillbox
# ...

# --- 4. Gabz Vehicles ---
ensure [gbveh]
```

See [Pool Sizes](/issues/pool-sizes) for every FiveM maximum increase and recommended occlusion settings if you run a heavy mod list.

---

## Step 4: Apply the PDM / Bob74 IPL Fix

If your server runs `bob74_ipl` (bundled with most Qbox, ESX, and QBCore recipes) alongside `cfx-gabz-pdm`, disable its three conflicting Simeon IPLs so you don't get invisible walls or overlapping vanilla showroom props:

1. Start `bob74_ipl` **before** `cfx-gabz-mapdata` and `cfx-gabz-pdm` in `server.cfg`.
2. Disable `m23_1_legacy_fixes`, `reh_simeonfix`, and `shr_int` cleanly by following the exact line edits in the [PDM / Bob74 IPL Fix](/mlos/pdm-bob74-fix).

---

## Step 5: Export & Import Your Framework Vehicle List

Streaming `[gbveh]` lets admins spawn cars immediately, but your framework needs the vehicle catalog so players can buy, garage, and insure them. Open [Framework Setup](/vehicles/dealership) to download or customize the file for your server:

| Framework | Ready-Made File | Where It Goes |
| --- | --- | --- |
| **Qbox** | `qbox_vehicles.lua` | `resources/[qbx]/qbx_core/shared/vehicles.lua` |
| **ESX Legacy** | `esx_vehicles.sql` | Run in HeidiSQL / phpMyAdmin (`esx_vehicleshop`) |
| **QBCore** | `qbcore_vehicles.lua` | `resources/[qb]/qb-core/shared/vehicles.lua` |
| **vMenu** | `vmenu_addons.json` | `resources/vMenu/config/addons.json` |

::: info Want custom liveries or AI traffic?
Once your pack is running, check [Add-on Liveries](/vehicles/liveries) for creating custom `.yft` paint jobs on **97 supported cars**, or install [Gabz-Traffic](https://github.com/JustBlueDolphin/Gabz-Traffic) to spawn Gabz vehicles in city traffic.
:::

---

## Step 6: Set Up Door Locks

`cfx-gabz-mapdata/gabz-doorlocks/` ships with **66 preset door configs (817 total doors)** with hashes, coordinates, and default job mappings already filled in.

- **Using `nui_doorlock`:** Copy the `.lua` files for your installed MLOs directly into your `nui_doorlock` config folder.
- **Using `ox_doorlock` (Qbox / modern ESX / QBCore):** Convert the presets via `ox_doorlock`'s `convertdoors` console command, or create doors in-game with `/doorlock` using our reference job list.

Browse all 66 files and default job names on the [Door Locks](/mlos/doorlocks) page (and remember to replace default `unemployed` or `Ammunation` entries with your server's exact job names).

---

## Step 7: Clear Cache, Full Restart & Verify In-Game

1. Stop the server completely.
2. Delete the server's `cache` folder so old manifests and map binaries don't linger.
3. Perform a **full server restart** (never rely on live `ensure` / `refresh` for MLOs, pool sizes, or shared vehicle tables).
4. Join your server and verify both packs:
   - **MLOs:** Copy a `/tp` command from the [Interactive Map](/mlos/map) (for example `/tp -56 -1088 28` for PDM or `/tp -1041 -1477 6` for Koi) and confirm interiors, collisions, and doors load cleanly.
   - **Vehicles:** Open the [Vehicle Showroom](/vehicles/spawn-codes), copy a spawn code, and run `/car gb811s2` or `/car gbascanelli` in-game to confirm the model, custom engine audio, and Gabz wheels in a mod shop.

---

## Quick Verification Commands

Use these quick checks after restarting to confirm your server is healthy:

| Where to Run | Command / Path | What to Confirm |
| --- | --- | --- |
| **Server console** | `version` | FXServer build is **`5128` or newer** |
| **Server console** | `sv_enforceGameBuild` | Returns **`2545`+** (recommended **`3258`**) |
| **FiveM client** | <kbd>F8</kbd> → **Tools → Streaming → Pool Monitor** | `TxdStore`, `FragmentStore`, and `InteriorProxy` have comfortable free headroom |
| **In-game chat** | `/car gb811s2` | Car spawns cleanly with custom `gb_vehicles_audio` engine sound |
| **In-game chat** | `/tp` *(from [Interactive Map](/mlos/map))* | Interior renders with solid floors, no overlapping vanilla props, and working doors |

Hit a console warning, missing texture, or crash? Paste the error into the [Common Issues Quick Finder](/issues/) for an instant fix.

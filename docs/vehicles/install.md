---
outline: [2, 3]
description: Step-by-step installation, framework setup, safe updating, and troubleshooting guide for the Gabz FiveM Vehicle Pack.
---

# How to Install Gabz Vehicles

Install all **6 customer vehicle resources** (119 lore-friendly cars, custom engine audio, and Gabz wheels) cleanly on your FiveM server.

::: info Separate subscription from Maps (MLOs)
This guide is for the **Gabz Vehicles Subscription** (`gb_*`), which is separate from the Maps subscription—you do **not** need `cfx-gabz-mapdata`, `bob74_ipl` edits, or door locks for vehicles. Installing Maps too? See **[How to Install Gabz MLOs](/mlos/install)** or **[Installing Both Subscriptions](/getting-started#installing-both-subscriptions)**.
:::

## Requirements

| What | Minimum | Recommended |
| --- | --- | --- |
| **FXServer artifact** | **5128** | Latest recommended (required for `/assetpacks`) |
| **Game build (`sv_enforceGameBuild`)** | **2545** | **3095** or **3258** |
| **Cfx.re account** | Must own the vehicle pack on [Keymaster](https://keymaster.fivem.net/asset-grants) | Same account as your server's `sv_licenseKey` |

## 1. Download all 6 resources from Keymaster

1. Purchase or subscribe via the [Gabz Tebex Store](https://fivem.gabzv.com/) (or [Gabz Subscription](https://fivem.gabzv.com/category/subscription)).
2. Open [Keymaster → Asset grants](https://keymaster.fivem.net/asset-grants) and download all **6** vehicle pack folders:
   - `gb_vehicles_a_to_m`
   - `gb_vehicles_a_to_m2`
   - `gb_vehicles_n_to_z`
   - `gb_vehicles_n_to_z2`
   - `gb_vehicles_audio` *(mandatory engine sounds)*
   - `gb_wheels` *(mandatory custom rims for mod shops)*

::: danger Never rename or edit inside the `gb_*` folders
All 6 resources are protected by FiveM Asset Escrow. Don't rename folders, merge resources together, or move files inside `sfx/`, `audioconfig/`, or `data/`—doing so breaks engine sounds, display names (`NULL`), and updates.
:::

## 2. Place them in `resources/[gbveh]`

Put all 6 folders inside a single bracketed folder so they stay organized:

```text
resources/
└── [gbveh]/
    ├── gb_vehicles_a_to_m/
    ├── gb_vehicles_a_to_m2/
    ├── gb_vehicles_n_to_z/
    ├── gb_vehicles_n_to_z2/
    ├── gb_vehicles_audio/
    └── gb_wheels/
```

If you also own Gabz's separate **Emergency Vehicle Pack** (32 police, EMS, and fire units), place its folders alongside these in `[gbveh]` or a separate `[gbemergency]` folder.

## 3. Add to `server.cfg`

Make sure `sv_enforceGameBuild` is at least `2545` (recommended `3258`), and start `gb_vehicles_audio` **before** any other third-party vehicle or sound packs so Gabz cars claim audio bank slots first:

```ini
# --- Top of server.cfg ---
sv_enforceGameBuild 3258

# --- Gabz Vehicle Pack ---
ensure gb_vehicles_audio
ensure [gbveh]
```

::: info Optional: raising pool sizes (only if you stream other heavy assets)
The Gabz Vehicle Pack by itself does **not** require custom pool increases. Only add these near the top of `server.cfg` if your server also streams other heavy assets (MLO packs, EUP/clothing, or additional vehicle packs) that fill up the default pools and trigger `TxdStore` or `FragmentStore Pool Full` crashes:

```ini
increase_pool_size "TxdStore" 50000
increase_pool_size "FragmentStore" 30000
```

See the [Pool Size Calculator](/issues/pool-sizes) if a crash names a different pool.
:::

::: tip Running other add-on car packs?
GTA V / FiveM has a hardcoded add-on audio bank limit (~175–190 sounds) that cannot be raised with `increase_pool_size`. Starting `ensure gb_vehicles_audio` above other custom vehicle packs keeps Gabz engine sounds working first. See [No Engine Sound / Add-on Audio Limit](/issues/vehicles#no-engine-sound-wrong-engine-sound) for details.
:::

## 4. Add cars to your framework (dealerships & garages)

Streaming `[gbveh]` lets admins spawn cars with `/car gb811s2`, but players cannot buy or store them in garages until you import the vehicle list into your framework.

Use the interactive [Framework Setup & Exporter](./dealership) to customize economy pricing or download the ready-made files:

| Framework | File | Target Location |
| --- | --- | --- |
| **Qbox** | `qbox_vehicles.lua` | `resources/[qbx]/qbx_core/shared/vehicles.lua` |
| **ESX Legacy** | `esx_vehicles.sql` | Import via HeidiSQL / phpMyAdmin (`esx_vehicleshop`) |
| **QBCore** | `qbcore_vehicles.lua` | `resources/[qb]/qb-core/shared/vehicles.lua` |
| **vMenu / Basic** | `vmenu_addons.json` | `resources/vMenu/config/addons.json` |

## 5. Clear cache, restart & test in-game

1. Stop the server and delete the server's `cache` folder.
2. Perform a **full server restart** (restarting a single resource live won't reload framework vehicle tables or pool sizes).
3. Join the server, open the [Vehicle Showroom & Spawn Codes](./spawn-codes), and test spawning a car (e.g. `/car gb811s2` or `/car gbascanelli`):
   - Confirm the car spawns and shows its real name (not `NULL`).
   - Rev the engine to verify `gb_vehicles_audio` is active.
   - Visit a mechanic/mod shop to verify custom Gabz rims from `gb_wheels` appear in the wheel menu.

## Updating safely

1. **Delete** all 6 existing `gb_*` folders first—never overwrite old folders in place.
2. Delete the server's `cache` folder.
3. Download fresh copies of all 6 folders from [Keymaster](https://keymaster.fivem.net/asset-grants).
4. Re-export or append any newly added vehicles from [Framework Setup & Exporter](./dealership).
5. Perform a **full server restart**.

## Quick troubleshooting

| Problem | Fix |
| --- | --- |
| Car doesn't spawn / "model doesn't exist" | Check exact spawn code in [Showroom & Spawn Codes](./spawn-codes) (folder names differ from spawn codes; `gbpol*`/`gbems*` require the separate Emergency pack). |
| No engine sound or default GTA sound | Verify `gb_vehicles_audio` starts above other sound packs, and check [FiveM's add-on audio limit](/issues/vehicles#no-engine-sound-wrong-engine-sound). |
| Gabz wheels missing from mod shop | Confirm `gb_wheels` is inside `[gbveh]` and started. |
| Car name shows `NULL` | Restore original `vehicle_names.lua` files and do not rename models. |
| Wrong/missing spoilers or tuning parts | Check for duplicate modkit IDs with [Modkit-Checker](/issues/vehicles#mod-shop-parts-missing-or-wrong). |
| Game crashes with `FragmentStore` or `TxdStore Pool Full` | Raise pools near the top of `server.cfg` using the [Pool Size Calculator](/issues/pool-sizes). |

---
outline: [2, 3]
description: First-time installation, folder structure, safe updating, and quick troubleshooting for all 70 Gabz MLO resources on FiveM.
---

# How to Install Gabz MLOs

Install all **70 Gabz MLO resources** cleanly with the right folder layout, load order, pool sizes, and IPL conflict fixes.

::: info Separate subscription from Vehicles
This guide is for the **Gabz Maps / MLOs Subscription** (`cfx-gabz-*`). Installing the **Vehicles Subscription** instead? Go to **[How to Install Gabz Vehicles](/vehicles/install)** — or see **[Installing Both Subscriptions](/getting-started#installing-both-subscriptions)**.
:::

## Requirements

| What | Minimum | Recommended |
| --- | --- | --- |
| **FXServer artifact** | **5128** | Latest recommended |
| **Game build (`sv_enforceGameBuild`)** | **2545** | **3095** or **3258** |
| **Cfx.re account** | Must own the Gabz package on [Keymaster](https://keymaster.fivem.net/asset-grants) | Active [Gabz Subscription](https://fivem.gabzv.com/category/subscription) |

## 1. Download from Keymaster

1. Subscribe via the [Gabz Subscription on Tebex](https://fivem.gabzv.com/category/subscription) (or purchase standalone maps at [fivem.gabzv.com](https://fivem.gabzv.com/)).
2. Open [Keymaster → Asset grants](https://keymaster.fivem.net/asset-grants) on the **same Cfx.re account** that generated your server's `sv_licenseKey` and download your `cfx-gabz-*` folders.

::: danger Don't touch files inside `cfx-gabz-xxx`
Never rename, merge, move, or delete anything inside a `cfx-gabz-xxx` folder. The maps are protected by FiveM Asset Escrow, and modifying folder structure breaks loading and updates.
:::

## 2. Place folders in `resources/[gabzmaps]`

Extract every `cfx-gabz-xxx` folder directly inside a bracketed folder (no extra nested subfolder of the same name):

```text
resources/
└── [gabzmaps]/
    ├── cfx-gabz-mapdata/       # Required FIRST by every Gabz map
    ├── cfx-gabz-scenarios/     # Optional ped scenario cleanup
    ├── cfx-gabz-pdprops/       # Required before PDs, Pacific Bank & Townhall
    ├── cfx-gabz-247/           # Required before cfx-gabz-ottos
    ├── cfx-gabz-pizzeria/      # Required before cfx-gabz-ottos
    ├── cfx-gabz-pdm/
    └── cfx-gabz-...            # Remaining MLOs
```

## 3. Add load order to `server.cfg`

Use the interactive [server.cfg Builder](./server-cfg) to pick only the MLOs you want and generate an exact, dependency-safe config (or download `gabz.cfg` and add `exec gabz.cfg` to `server.cfg`):

```ini
# --- Top of server.cfg ---
sv_enforceGameBuild 3258

# --- Core & shared dependencies (always first) ---
ensure cfx-gabz-mapdata
ensure cfx-gabz-scenarios
ensure cfx-gabz-pdprops
ensure cfx-gabz-247
ensure cfx-gabz-pizzeria

# --- Your selected MLOs ---
ensure cfx-gabz-mrpd
ensure cfx-gabz-pillbox
ensure cfx-gabz-pdm
# ...
```

::: info Optional: raising pool sizes (only if you stream other heavy assets)
Gabz MLOs by themselves do **not** require custom pool increases. Only add `increase_pool_size` near the top of `server.cfg` if your server also streams other heavy assets (clothing/EUP, extra MLOs, or vehicle packs) that fill up the default pools and trigger `TxdStore` or interior `Pool Full` crashes:

```ini
increase_pool_size "TxdStore" 50000
```

See the [Pool Size Calculator](/issues/pool-sizes) if a crash names a different pool (such as `InteriorProxy`, `StaticBounds`, or `FragmentStore`).
:::

## 4. Apply `bob74_ipl` fix & door locks (if used)

- **Using `bob74_ipl` with Gabz PDM?** Start `ensure bob74_ipl` **before** `cfx-gabz-mapdata` and apply the 3-file [PDM / Bob74 IPL Fix](./pdm-bob74-fix).
- **Want locked doors?** `cfx-gabz-mapdata/gabz-doorlocks/` ships 66 preset files (817 doors) for `nui_doorlock` and `ox_doorlock`—see [Door Locks](./doorlocks).

## 5. Clear cache, restart & verify

1. Delete the server's `cache` folder.
2. Perform a **full server restart** (restarting map resources live does not reload collisions or IPLs cleanly).
3. Join your server and use `/tp` commands from the [Interactive MLO Map](./map) to verify interiors loaded properly.

## Updating safely

1. **Delete** all existing `cfx-gabz-xxx` folders. Never overwrite old folders with new ones—leftover `.ymap` or `.ybn` files cause invisible walls and doubled props.
2. Delete the server's `cache` folder.
3. Download a fresh copy from [Keymaster](https://keymaster.fivem.net/asset-grants).
4. Re-check your `server.cfg` with the [server.cfg Builder](./server-cfg) to include any newly added maps.
5. Perform a **full server restart**.

## Quick troubleshooting

Seeing an error in the console or crashing on join? Paste it directly into the [Error & Crash Finder](/issues/).

| Problem | Fix |
| --- | --- |
| `You lack the required entitlement to use cfx-gabz-xxx` | The server license key belongs to a Cfx.re account that doesn't own the pack. Transfer the asset on Keymaster or use the owner's key. |
| Interior is invisible or you fall through the floor | `cfx-gabz-mapdata` isn't running or starts too late. Move it to the top of your Gabz block. |
| PD has missing props | Start `cfx-gabz-pdprops` before the PD maps (`davispd`, `lamesapd`, `paletopd`, `sandypd`, `pacificbank`, `townhall`). |
| Ottos is broken or missing textures | Ottos requires both `cfx-gabz-247` and `cfx-gabz-pizzeria` started before it. |
| PDM has broken collisions, duplicate props, or shows the old building | Follow the full 3-file [PDM / Bob74 IPL Fix](./pdm-bob74-fix). |
| Floors/walls missing or props doubled near another creator's map | See [MLO Conflicts](./conflicts). |
| Game crashes on join with `TxdStore Pool Full` | Add `increase_pool_size "TxdStore" 50000` near the top of `server.cfg`. See [Pool Size Calculator](/issues/pool-sizes). |
| Maps load as old versions | Delete the `cache` folder and perform a full server restart. |

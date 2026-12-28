---
outline: [2, 3]
description: Complete step-by-step installation guide for Gabz MLOs (70 resources) and Gabz Vehicles (119+ cars) on FiveM, organized in exact setup order.
---

# How to Install Gabz Packs

Follow this guide in order to go from a fresh FiveM server to running **all 70 Gabz MLOs** and the **full Gabz Vehicle Pack** with zero crashes or missing props.

::: tip Only installing one pack?
Jump straight to the dedicated **[MLO Install Guide](/mlos/install)** or **[Vehicle Install Guide](/vehicles/install)** — or test everything live first by pressing <kbd>F8</kbd> in FiveM and running `connect showcase.gabzv.com`.
:::

## Phase 1: Requirements & Download

### 1. Check server requirements

Run `version` and `sv_enforceGameBuild` in your FXServer console and confirm you meet the minimums:

| Requirement | Minimum | Recommended | Why |
| --- | --- | --- | --- |
| **FXServer artifact** | `5128+` | Latest recommended | Required for FiveM Asset Escrow (`/assetpacks`) |
| **Game build (`sv_enforceGameBuild`)** | `2545+` | `3258` | Prevents missing props, interiors, and DLC assets |
| **Cfx.re Keymaster** | Active grant | Same account as `sv_licenseKey` | Entitlement is checked automatically on startup |

### 2. Subscribe & download from Keymaster

1. Get the **[Gabz Subscription on Tebex](https://fivem.gabzv.com/category/subscription)** for instant access to all 70 MLOs and updates, and browse vehicle packs on **[fivem.gabzv.com](https://fivem.gabzv.com/)**.
2. Open **[Keymaster → Asset Grants](https://keymaster.fivem.net/asset-grants)** on the **same Cfx.re account** that owns your `sv_licenseKey`.
3. Download your MLO folders (`cfx-gabz-*`) and vehicle folders (`gb_*`).

::: danger Never rename or edit encrypted Gabz folders
Never rename folders, merge resources, or modify files inside `cfx-gabz-*` or `gb_*`. Doing so breaks FiveM Asset Escrow verification and updates.
:::

---

## Phase 2: Install Gabz MLOs

### 3. Extract MLOs into `resources/[gabzmaps]`

```text
resources/
└── [gabzmaps]/
    ├── cfx-gabz-mapdata/       # Required FIRST by every Gabz MLO
    ├── cfx-gabz-scenarios/     # Optional ped scenario cleanup
    ├── cfx-gabz-pdprops/       # Required before PDs, Pacific Bank & Townhall
    ├── cfx-gabz-247/           # Required before cfx-gabz-ottos
    ├── cfx-gabz-pizzeria/      # Required before cfx-gabz-ottos
    ├── cfx-gabz-pdm/
    └── cfx-gabz-...            # Remaining MLOs
```

### 4. Generate your `server.cfg` load order & pool sizes

Open the interactive **[server.cfg Builder](/mlos/server-cfg)** to select the MLOs you want and automatically put dependencies and pool sizes in the exact right order:

```ini
# --- Top of server.cfg (game build + pool sizes) ---
sv_enforceGameBuild 3258
increase_pool_size "TxdStore" 50000
increase_pool_size "FragmentStore" 30000
increase_pool_size "InteriorProxy" 450
increase_pool_size "StaticBounds" 5000

# --- Core Gabz MLO dependencies (always first) ---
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

### 5. Apply the PDM / `bob74_ipl` fix *(if using `bob74_ipl`)*

Most Qbox, ESX, and QBCore recipes bundle `bob74_ipl`. To stop vanilla Simeon walls and duplicate showroom props from overlapping `cfx-gabz-pdm`:

1. Put `ensure bob74_ipl` **above** `cfx-gabz-mapdata` in `server.cfg`.
2. Disable all 3 conflicting Simeon IPLs using the step-by-step **[PDM / Bob74 IPL Fix](/mlos/pdm-bob74-fix)**.

### 6. Set up door locks *(optional)*

`cfx-gabz-mapdata/gabz-doorlocks/` ships **66 preset configs (817 doors)** ready for `nui_doorlock` or conversion to `ox_doorlock`. See **[Door Locks](/mlos/doorlocks)** for conversion steps and default job names.

---

## Phase 3: Install Gabz Vehicles

### 7. Extract all 6 vehicle resources into `resources/[gbveh]`

```text
resources/
└── [gbveh]/
    ├── gb_vehicles_a_to_m/
    ├── gb_vehicles_a_to_m2/
    ├── gb_vehicles_n_to_z/
    ├── gb_vehicles_n_to_z2/
    ├── gb_vehicles_audio/      # Mandatory engine sounds
    └── gb_wheels/              # Mandatory custom Gabz rims
```

Add them to `server.cfg` with `gb_vehicles_audio` prioritized above other third-party sound/car packs:

```ini
ensure gb_vehicles_audio
ensure [gbveh]
```

::: warning Keep all 6 resources running
`gb_vehicles_audio` and `gb_wheels` are required—without them, cars lose their custom engine sounds and Gabz rims disappear from mod shops. Running lots of third-party car sound packs? Read about [FiveM's add-on audio limit](/issues/vehicles#no-engine-sound-wrong-engine-sound).
:::

### 8. Import vehicles into your framework

Open the **[Framework Setup & Exporter](/vehicles/dealership)** to scale prices for your economy or grab the default file for your framework:

| Framework | File | Target Path |
| --- | --- | --- |
| **Qbox** | `qbox_vehicles.lua` | `resources/[qbx]/qbx_core/shared/vehicles.lua` |
| **ESX Legacy** | `esx_vehicles.sql` | Import via HeidiSQL / phpMyAdmin (`esx_vehicleshop`) |
| **QBCore** | `qbcore_vehicles.lua` | `resources/[qb]/qb-core/shared/vehicles.lua` |
| **vMenu / Basic** | `vmenu_addons.json` | `resources/vMenu/config/addons.json` |

---

## Phase 4: Clear Cache, Restart & Verify

1. Stop FXServer completely and delete the server's `cache` folder.
2. Start the server fresh (**full restart** — live `ensure` does not reload IPLs, pools, or framework vehicle tables).
3. Join and run these quick checks:

| Check | Command / Action | Expected Result |
| --- | --- | --- |
| **Server versions** | `version` & `sv_enforceGameBuild` in console | Build `5128+` and game build `2545+` (`3258` rec.) |
| **MLO interiors** | Copy a `/tp` from the **[Interactive Map](/mlos/map)** | Solid floors, no vanilla overlap, working doors |
| **Vehicle spawn & audio** | Copy a code from **[Vehicle Showroom](/vehicles/spawn-codes)** → `/car gb811s2` | Spawns cleanly with custom engine audio & real name |
| **Pool headroom** | Press <kbd>F8</kbd> → **Tools → Streaming → Pool Monitor** | `TxdStore` & `FragmentStore` well below capacity |

## Next Steps

- **Customize vehicle paint jobs:** Create custom `.yft` liveries for 97 Gabz cars with **[Add-on Liveries](/vehicles/liveries)**.
- **Add Gabz cars to AI traffic:** Install **[Gabz-Traffic](https://github.com/JustBlueDolphin/Gabz-Traffic)**.
- **Hit an error or crash?** Paste any console line into the **[Error & Crash Finder](/issues/)**.

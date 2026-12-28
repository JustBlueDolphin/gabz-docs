---
outline: [2, 3]
description: How to install Gabz Maps (MLOs) and Gabz Vehicles on FiveM — separate step-by-step paths for each subscription, plus combined setup order if you run both.
---

# How to Install Gabz Packs

<InstallPathPicker />

## Shared Requirements (Both Subscriptions)

Before installing either subscription, run `version` and `sv_enforceGameBuild` in your FXServer console and verify:

| Requirement | Minimum | Recommended | Why |
| --- | --- | --- | --- |
| **FXServer artifact** | `5128+` | Latest recommended | Required for FiveM Asset Escrow (`/assetpacks`) |
| **Game build (`sv_enforceGameBuild`)** | `2545+` | `3258` | Prevents missing props, interiors, and DLC assets |
| **Cfx.re Keymaster** | Active subscription | Same account as `sv_licenseKey` | Entitlement is checked automatically on startup |

::: danger Never rename or edit inside encrypted Gabz folders
Never rename folders, merge resources, or modify escrowed files inside `cfx-gabz-*` (Maps) or `gb_*` (Vehicles). Changing internal files breaks FiveM Asset Escrow verification and updates.
:::

---

## Installing Both Subscriptions

If you subscribed to **both** the **Gabz Maps Subscription** and the **Gabz Vehicles Subscription**, follow these four phases in order so both packs share one clean `server.cfg`:

### 1. Download both packs from Keymaster

1. Subscribe to the packs you need on **[Gabz Tebex Subscriptions](https://fivem.gabzv.com/category/subscription)** (Maps and Vehicles are separate subscriptions).
2. Open **[Keymaster → Asset Grants](https://keymaster.fivem.net/asset-grants)** on the **same Cfx.re account** that owns your server's `sv_licenseKey`.
3. Extract each subscription into its own bracketed folder inside `resources/`:

```text
resources/
├── [gabzmaps]/                 # Maps Subscription (70 MLO resources)
│   ├── cfx-gabz-mapdata/       # Required FIRST by every Gabz MLO
│   ├── cfx-gabz-scenarios/
│   ├── cfx-gabz-pdprops/       # Required before PDs, Pacific Bank & Townhall
│   ├── cfx-gabz-247/           # Required before cfx-gabz-ottos
│   ├── cfx-gabz-pizzeria/      # Required before cfx-gabz-ottos
│   └── cfx-gabz-...
└── [gbveh]/                    # Vehicles Subscription (6 resources)
    ├── gb_vehicles_a_to_m/
    ├── gb_vehicles_a_to_m2/
    ├── gb_vehicles_n_to_z/
    ├── gb_vehicles_n_to_z2/
    ├── gb_vehicles_audio/      # Mandatory engine sounds
    └── gb_wheels/              # Mandatory custom Gabz rims
```

### 2. Build one combined `server.cfg`

Generate your MLO block automatically in the **[server.cfg Builder](/mlos/server-cfg)** (toggle **Gabz Vehicle Pack** on):

```ini
# --- 1. Top of server.cfg ---
sv_enforceGameBuild 3258

# --- 2. Only if using bob74_ipl (must start BEFORE mapdata) ---
# ensure bob74_ipl

# --- 3. Maps Subscription (core dependencies always first) ---
ensure cfx-gabz-mapdata
ensure cfx-gabz-scenarios
ensure cfx-gabz-pdprops
ensure cfx-gabz-247
ensure cfx-gabz-pizzeria
# ...your selected cfx-gabz-* MLOs

# --- 4. Vehicles Subscription (audio first so Gabz claims sound slots) ---
ensure gb_vehicles_audio
ensure [gbveh]
```

::: info Optional: raising pool sizes (only if you stream other heavy assets)
Only add `increase_pool_size` lines near the top of `server.cfg` if you also run other heavy streamed assets (EUP/clothing, extra MLOs, or third-party vehicle packs) that fill up GTA V's default pools or trigger `Pool Full` crashes:

```ini
increase_pool_size "TxdStore" 50000
increase_pool_size "FragmentStore" 30000
increase_pool_size "InteriorProxy" 450
increase_pool_size "StaticBounds" 5000
```

See the [Pool Size Calculator](/issues/pool-sizes) for all FiveM maximums.
:::

### 3. Complete post-install configuration

- **Maps Subscription:**
  - Running `bob74_ipl` alongside `cfx-gabz-pdm`? Apply the 3-file **[PDM / Bob74 IPL Fix](/mlos/pdm-bob74-fix)**.
  - Need locked doors? Import or convert the 66 preset configs (817 doors) on **[Door Locks](/mlos/doorlocks)**.
- **Vehicles Subscription:**
  - Import the 119 customer cars into Qbox, ESX Legacy, QBCore, or vMenu using the **[Framework Setup & Exporter](/vehicles/dealership)**.
  - Running other third-party car sound packs? Check **[FiveM's add-on audio limit](/issues/vehicles#no-engine-sound-wrong-engine-sound)**.

### 4. Clear cache, full restart & verify

1. Stop FXServer completely and delete the server's `cache` folder.
2. Perform a **full server restart** (live `ensure` does not reload IPLs, pool sizes, or framework vehicle tables).
3. Verify in-game:
   - **Maps:** Copy a `/tp` command from the **[Interactive Map](/mlos/map)** and confirm solid floors, no vanilla overlap, and working doors.
   - **Vehicles:** Copy a spawn code from the **[Vehicle Showroom](/vehicles/spawn-codes)** (e.g. `/car gb811s2`) and confirm engine sound and mod shop wheels.
   - **Pools:** Press <kbd>F8</kbd> → **Tools → Streaming → Pool Monitor** to confirm healthy headroom.

Hit an error or crash? Paste it into the **[Error & Crash Finder](/issues/)**.

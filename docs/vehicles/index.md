---
description: Complete guide to the Gabz FiveM vehicle pack — 119 customer cars + 32 emergency vehicles, audio & wheel resources, framework exports, and add-on liveries.
---

# Vehicles

The **Gabz vehicle pack** includes **119** lore-friendly cars across 14 classes, all using the `gb` spawn code prefix, complete with custom engine audio (`gb_vehicles_audio`), custom rims (`gb_wheels`), and **97** livery-ready models.

::: info Emergency vehicles are a separate Gabz pack
The **32** police, EMS, and fire vehicles (`gbpol…`, `gbems…`, `gbfirevoyager`) belong to Gabz's separate emergency pack, even though `vehicle_spawn_names.txt` lists them. Browse both in the [Visual Showroom & Spawn Codes](./spawn-codes).
:::

## Setup Order & Guides

Follow these in order to get Gabz vehicles running on your server:

1. **[How to Install & Update](./install)** — Keymaster download, `[gbveh]` folder layout, `gb_vehicles_audio` priority, and optional pool tips
2. **[Framework Setup & Exporter](./dealership)** — scale prices for your economy and export files for Qbox, ESX Legacy, QBCore, vMenu, or JSON
3. **[Visual Showroom & Spawn Codes](./spawn-codes)** — browse all 151 vehicle renders visually and 1-click copy spawn codes or `/car` commands
4. **[Add-on Liveries](./liveries)** — paint and build custom `.yft` liveries for 97 Gabz cars with YFT Livery Maker
5. **[Vehicle Issues](/issues/vehicles)** — fix missing sound (including FiveM's add-on audio limit), missing wheels, `NULL` names, and modkit ID conflicts

## What's in the pack

The customer vehicle pack ships as **6 resources**:

| Resource | What it holds |
| --- | --- |
| `gb_vehicles_a_to_m` | Cars A–M (part 1) |
| `gb_vehicles_a_to_m2` | Cars A–M (part 2) |
| `gb_vehicles_n_to_z` | Cars N–Z (part 1) |
| `gb_vehicles_n_to_z2` | Cars N–Z (part 2) |
| `gb_vehicles_audio` | **Engine sounds** for every car |
| `gb_wheels` | The Gabz wheels pack for the mod shop wheel menu |

Each car resource also includes:

- `vehicle_spawn_names.txt`: every spawn code in the pack
- `templates/`: livery templates (`gb_<car>_template.png`). See [Add-on Liveries](./liveries).

## Install

1. Get the pack from the [Gabz Tebex Store](https://fivem.gabzv.com/) (or [Gabz Subscription](https://fivem.gabzv.com/category/subscription)) and download it from [Keymaster → Asset grants](https://keymaster.fivem.net/asset-grants).
2. Drop all 6 folders into one category folder, e.g. `resources/[gbveh]`.
3. Add it to `server.cfg`:

   ```ini
   ensure [gbveh]
   ```

4. Add the cars to your framework so players can buy and store them (see [Framework Setup & Exporter](./dealership)).
5. Raise `FragmentStore` / `TxdStore` pools if needed (see [Pool Size Calculator](/issues/pool-sizes)) and do a **full server restart**.

::: warning Keep all 6 resources running
`gb_vehicles_audio` and `gb_wheels` aren't optional extras. Without them, cars fall back to wrong/silent engine sounds and Gabz rims disappear from the mod shop.
:::

::: tip AI Traffic
Want Gabz cars driving around in AI traffic? Use [Gabz-Traffic](https://github.com/JustBlueDolphin/Gabz-Traffic), which updates `popgroups.ymt` so the pack spawns naturally across Los Santos.
:::

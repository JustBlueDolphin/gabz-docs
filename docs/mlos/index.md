---
description: Complete overview of all 70 Gabz MLO resources, requirements, shared dependencies, interactive Los Santos map, and server.cfg builder.
---

# MLOs

The full **Gabz** map pack ships **70 resources** spanning **111 Los Santos & Blaine County locations**: police stations, hospitals, banks, mechanic shops, restaurants, stores, gang hoods, and leisure venues.

![Gabz Maps Showcase](/images/mlo-showcase.webp)

## Setup Order & Guides

Follow these in order for a clean first-time install:

1. **[How to Install & Update](./install)** — Keymaster download, `[gabzmaps]` folder layout, and safe updating
2. **[server.cfg Builder](./server-cfg)** — pick only the MLOs you want and auto-generate dependency-safe load order & pool sizes
3. **[PDM / Bob74 IPL Fix](./pdm-bob74-fix)** — complete 3-file fix for `bob74_ipl` collisions, duplicate props, and vanilla interior overlap
4. **[Door Locks](./doorlocks)** — all 66 preset configs (817 doors) for `nui_doorlock` and `ox_doorlock`
5. **[Interactive MLO Map](./map)** — browse all 111 locations visually on Atlas & Satellite maps, copy `/tp` or `vector3`, and inspect door counts
6. **[All 70 MLOs](./list)** — searchable table with versions, categories, door counts, `/tp` coordinates, and direct map links
7. **[MLO Conflicts](./conflicts)** & **[Common Issues](/issues/)** — isolate map clashes or paste any console error for an instant fix

## Requirements

| What | Minimum | Recommended |
| --- | --- | --- |
| Server artifact | **5128** | Latest recommended FXServer |
| Game build (`sv_enforceGameBuild`) | **2545** | **3095** or **3258** |
| Cfx.re account | Must own the Gabz package on [Keymaster](https://keymaster.fivem.net/asset-grants) | Active [Gabz Subscription](https://fivem.gabzv.com/category/subscription) |

To check your server's versions, type `version` and `sv_enforceGameBuild` in the FXServer console.

## Shared Dependencies at a Glance

| Resource | Needed by |
| --- | --- |
| `cfx-gabz-mapdata` | **Every** Gabz map. Always start it first |
| `cfx-gabz-pdprops` | `davispd`, `lamesapd`, `paletopd`, `sandypd`, `pacificbank`, `townhall` |
| `cfx-gabz-247` + `cfx-gabz-pizzeria` | `cfx-gabz-ottos` |
| `cfx-gabz-scenarios` | Optional — disables conflicting GTA ped scenarios inside interiors |

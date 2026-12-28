---
description: First-time installation, safe updating, and quick troubleshooting for Gabz MLO packs on FiveM.
---

# Install & Update

## First install

1. Subscribe via the [Gabz Subscription on Tebex](https://fivem.gabzv.com/category/subscription) (or browse packs at [fivem.gabzv.com](https://fivem.gabzv.com/)), then download the maps from [Keymaster → Asset grants](https://keymaster.fivem.net/asset-grants).
2. Drop every `cfx-gabz-xxx` folder into `resources/[gabzmaps]`.
3. Build your exact load order and pool sizes with the [server.cfg Builder](./server-cfg) and paste into `server.cfg`.
4. If your server runs `bob74_ipl`, apply the [PDM / Bob74 IPL Fix](./pdm-bob74-fix) before starting.
5. Delete the server's `cache` folder and do a **full server restart**.

::: danger Don't touch the files inside `cfx-gabz-xxx`
Never rename, move, or delete files inside a `cfx-gabz-xxx` folder. The maps are protected by FiveM Asset Escrow, and editing or renaming them breaks loading and updates.
:::

## Updating safely

1. **Delete** all existing `cfx-gabz-xxx` folders. Never overwrite old folders with new ones—leftover `.ymap` or `.ybn` files cause invisible walls and doubled props.
2. Delete the server's `cache` folder.
3. Download a fresh copy from [Keymaster](https://keymaster.fivem.net/asset-grants).
4. Re-check your `server.cfg` with the [server.cfg Builder](./server-cfg) to include any newly added maps.
5. Do a full server restart.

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

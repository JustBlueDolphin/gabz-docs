---
outline: [2, 3]
description: All 66 preset Gabz door lock configs (817 doors) with default job names and setup guides for nui_doorlock and ox_doorlock.
---

# Door Locks

`cfx-gabz-mapdata/gabz-doorlocks/` ships **66 preset door configs** (**817 doors** total), with coordinates, model hashes and default jobs already filled in.

## Using `nui_doorlock`

The files use the `Config.DoorList` format from **nui_doorlock**, so you can copy any map's `.lua` file straight into that resource:

```lua
-- bennys.lua: front garage door
table.insert(Config.DoorList, {
	objCoords = vector3(-230.812, -1326.999, 30.24859),
	objHash = -48831039,
	objHeading = 270.0,
	maxDistance = 6.0,
	locked = true,
	garage = true,
	slides = true,
	authorizedJobs = { ['bennys'] = 0 },
})
```

## Using `ox_doorlock` (Qbox / ESX / QBCore)

Modern servers (including the **Qbox** txAdmin recipe) use **`ox_doorlock`** instead of `nui_doorlock`. You have two options:

1. **Convert the preset files:** `ox_doorlock` includes a built-in converter command (`convertdoors` in server console) or community converters that import `nui_doorlock` `Config.DoorList` files directly into your `ox_doorlock` SQL table.
2. **Create doors in-game:** Run `/doorlock` as an admin, aim at the door, and set the group/job. Use the table below to check which default job names Gabz expects.

::: warning Check your job names
Several preset files default to `unemployed` (e.g. `arcade.lua`, `catcafe.lua`, `firedept.lua`, `pizzeria.lua`) or `Ammunation` (capital `A`). Update `authorizedJobs` / `groups` to match your framework's actual job names before going live.
:::

## Included files (66 files, 817 doors)

<TableFilter placeholder="Filter doorlock files by map or default job...">

| File | Doors | Default job(s) |
| --- | ---: | --- |
| `247.lua` | 24 | `247` |
| `altruist.lua` | 8 | `altruist` |
| `ammunation.lua` | 28 | `Ammunation` |
| `arcade.lua` | 5 | `unemployed` |
| `aztecas.lua` | 6 | `aztecas` |
| `bahama.lua` | 8 | `bahama` |
| `ballas.lua` | 6 | `ballas` |
| `barber.lua` | 6 | `barber` |
| `beanmachine.lua` | 3 | `beanmachine` |
| `bennys.lua` | 7 | `bennys` |
| `binco.lua` | 14 | `binco` |
| `bobcat.lua` | 7 | `bobcat` |
| `bowling.lua` | 5 | `bowling` |
| `burgershot.lua` | 16 | `burgershot` |
| `carmeet.lua` | 1 | — |
| `casino.lua` | 6 | `casino` |
| `catcafe.lua` | 13 | `unemployed` |
| `davispd.lua` | 24 | `police` |
| `diner.lua` | 2 | `unemployed` |
| `esbltd.lua` | 1 | `unemployed` |
| `families.lua` | 4 | `families` |
| `firedept.lua` | 30 | `unemployed` |
| `fleeca.lua` | 36 | `fleeca` |
| `harmony.lua` | 3 | `mechanic` |
| `haters.lua` | 3 | — |
| `hayes.lua` | 5 | `mechanic` |
| `hornys.lua` | 15 | `hornys` |
| `import.lua` | 3 | `mechanic` |
| `impound.lua` | 4 | `mechanic` |
| `koi.lua` | 11 | `koi` |
| `lamesapd.lua` | 21 | `police` |
| `lost.lua` | 6 | `lost` |
| `lostsc.lua` | 3 | `lost` |
| `lscustoms.lua` | 1 | `mechanic` |
| `marabunta.lua` | 6 | `marabunta` |
| `mazebank_arena.lua` | 66 | `mba` |
| `mirrorpark1.lua` | 9 | — |
| `mirrorpark2.lua` | 6 | — |
| `mrpd.lua` | 31 | `offpolice`, `police` |
| `ottos.lua` | 14 | `ottos` |
| `pacificbank.lua` | 36 | `bank` |
| `paleto247.lua` | 1 | `unemployed` |
| `paletobank.lua` | 10 | `bank` |
| `paletocamp.lua` | 4 | `paleto` |
| `paletoliquor.lua` | 2 | `unemployed` |
| `paletopd.lua` | 27 | `police` |
| `parkranger.lua` | 7 | `police` |
| `pdm.lua` | 6 | `cardealer` |
| `pearls.lua` | 12 | `pearls` |
| `pillbox.lua` | 25 | `ambulance` |
| `pinkcage.lua` | 14 | — |
| `pizzeria.lua` | 14 | `unemployed` |
| `ponsonbys.lua` | 6 | `ponsonbys` |
| `prison.lua` | 54 | `police` |
| `records.lua` | 19 | `records` |
| `sandypd.lua` | 21 | `police` |
| `studio.lua` | 4 | `studio` |
| `suburban.lua` | 4 | `suburban` |
| `tattoo.lua` | 12 | `tattoo` |
| `townhall.lua` | 26 | `townhall` |
| `triads.lua` | 9 | `triads` |
| `tunershop.lua` | 4 | `mechanic` |
| `upnatom.lua` | 17 | `upnatom` |
| `vagos.lua` | 6 | `vagos` |
| `vu.lua` | 6 | `unicorn` |
| `weedcamp.lua` | 4 | `weed` |

</TableFilter>

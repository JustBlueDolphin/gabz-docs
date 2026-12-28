---
aside: false
description: Interactive FiveM increase_pool_size calculator and official maximum reference for Gabz MLO and vehicle servers.
---

# Pool Size Calculator & Reference

Every pool FiveM lets you raise with `increase_pool_size`, along with an interactive generator clamped to FiveM's official maximums. Values above the max are ignored with a server warning and the crash keeps happening.

## Interactive `server.cfg` Pool Generator

<PoolCalculator />

## Official FiveM Pool Maximums

```ini
increase_pool_size "<PoolName>" <amount>
```

| Pool | FiveM max increase | Holds |
| --- | ---: | --- |
| `AnimStore` | **20480** | Animation dictionaries (`.ycd`) |
| `AttachmentExtension` | **430** | Entities attached to other entities |
| `Building` | **500** | Buildings from map files |
| `CDoorSyncData` | **20** | Networked door states (door lock scripts) |
| `CMoveObject` | **600** | Moving objects |
| `CNetObjDoor` | **20** | Networked doors |
| `CWeaponComponentInfo` | **2048** | Weapon attachments (add-on weapons) |
| `EntityDescPool` | **20480** | Entity definitions from map files |
| `fragInstGta` | **2000** | Breakable or fragment objects placed in the world |
| `FragmentStore` | **30000** | Fragment models (`.yft`): vehicles and breakable props |
| `fwDynamicArchetypeComponent` | **30000** | Model archetypes from `.ytyp` files (custom props, MLOs) |
| `InteriorProxy` | **450** | MLO interiors |
| `LightEntity` | **1000** | Lights on props and in MLOs |
| `netGameEvent` | **400** | Queued network game events |
| `Object` | **2000** | Spawned objects and props |
| `ObjectIntelligence` | **512** | Objects running tasks |
| `OcclusionInteriorInfo` | **20** | MLO occlusion |
| `OcclusionPathNode` | **5000** | MLO occlusion paths |
| `OcclusionPortalEntity` | **750** | Entities in MLO portals |
| `OcclusionPortalInfo` | **750** | MLO portals |
| `PortalInst` | **225** | MLO portal instances |
| `ScaleformStore` | **200** | Scaleform UI movies (`.gfx`) |
| `StaticBounds` | **5000** | Static collisions (`.ybn`) |
| `TxdStore` | **50000** | Texture dictionaries (`.ytd`) |

*Limits from the [official FiveM docs](https://docs.fivem.net/docs/server-manual/server-commands/#increase_pool_size-poolname-increase). Cfx.re can change them at any time—the FXServer console tells you if a value is rejected.*

## Good to know

- **Startup only.** Pool sizes are read when the server starts. Put them near the top of `server.cfg` above your `ensure` lines and do a full restart.
- **Players restart once.** The first time someone joins a server with custom pool sizes, their FiveM client restarts once automatically.
- **Pool Monitor.** In-game, press <kbd>F8</kbd> → **Tools → Streaming → Pool Monitor** to inspect live usage per pool.
- **Don't use `set moo 31337` on a live server.** It bypasses limits for local testing only and isn't supported in production.

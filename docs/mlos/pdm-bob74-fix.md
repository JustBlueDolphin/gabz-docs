---
outline: [2, 3]
description: Complete verified 3-file bob74_ipl fix for Gabz PDM collisions, duplicate showroom props, and vanilla interior overlap on FiveM.
---

# PDM / Bob74 IPL Conflict Fixes

`bob74_ipl` loads Rockstar's vanilla Simeon dealership interior and GTA Online DLC map fixes. When running **Gabz PDM (`cfx-gabz-pdm`)**, these IPLs overlap with the custom MLO and cause invisible walls, duplicate props, or the old dealership showing through.

## Why It Conflicts

In current versions of `bob74_ipl` (verified against **v2.6.0**), three separate scripts touch Simeon's dealership:

| File | IPL Loaded | Game Build | Symptom in Gabz PDM |
| --- | --- | --- | --- |
| `dlc_mercenaries/fixes.lua` | `m23_1_legacy_fixes` | `2944+` | Broken collisions and invisible walls blocking doors or showroom areas |
| `gta_mpsum2/simeonfix.lua` | `reh_simeonfix` | `2699+` | Duplicate or floating showroom props overlapping the Gabz interior |
| `gtav/simeon.lua` | `shr_int` | All builds | Default vanilla Simeon interior, glass, or shutters showing through |

All three are triggered on startup from `bob74_ipl/client.lua`.

## Step-by-Step Fix

Instead of deleting files blindly (which can break `client.lua`), disable or unload each conflicting IPL cleanly.

### 1. Disable Mercenaries Map Fixes (Collisions)

Open `bob74_ipl/dlc_mercenaries/fixes.lua` and locate `LoadDefault`. Change `MercenariesFixes.Enable(true)` to `false`:

```lua{9}
MercenariesFixes = {
    ipl = "m23_1_legacy_fixes",

    Enable = function(state)
        EnableIpl(MercenariesFixes.ipl, state)
    end,

    LoadDefault = function()
        MercenariesFixes.Enable(false) -- was true
    end
}
```

Passing `false` tells `bob74_ipl` to call `RemoveIpl("m23_1_legacy_fixes")` if it is active.

### 2. Disable Criminal Enterprises Simeon Fix (Props)

Open `bob74_ipl/gta_mpsum2/simeonfix.lua` and locate `LoadDefault` at the bottom of the file. Change `Load()` to `Remove()` and comment out `Entities.Load()`:

```lua{2-3}
    LoadDefault = function()
        CriminalEnterpriseSmeonFix.Ipl.Remove() -- was Load()
        -- CriminalEnterpriseSmeonFix.Entities.Load()

        RefreshInterior(CriminalEnterpriseSmeonFix.interiorId)
    end
```

::: warning Do not just delete `gta_mpsum2/simeonfix.lua`
If you delete `gta_mpsum2/simeonfix.lua` or remove it from `bob74_ipl/fxmanifest.lua`, you **must** also comment out `CriminalEnterpriseSmeonFix.LoadDefault()` in `bob74_ipl/client.lua`. Otherwise, `client.lua` throws a nil-value error on game build `2699+` and stops loading every DLC IPL listed below it (Drug Wars, Mercenaries, Chop Shop, Bottom Dollar Bounties, Agents of Sabotage, Money Fronts, and Mansions).
:::

### 3. Disable Default Simeon Interior (`shr_int`)

Open `bob74_ipl/client.lua`, find the Simeon block near the top, and comment out `Simeon.LoadDefault()`:

```lua{2}
    -- Simeon: -47.16170 -1115.3327 26.5
    -- Simeon.LoadDefault()
```

If another script on your server might still load `shr_int`, you can alternatively keep `Simeon.LoadDefault()` enabled in `client.lua` and edit `bob74_ipl/gtav/simeon.lua` so `LoadDefault` actively unloads it:

```lua{2-4}
    LoadDefault = function()
        Simeon.Ipl.Interior.Remove() -- was Load()
        -- Simeon.Style.Set(Simeon.Style.normal)
        -- Simeon.Shutter.Set(Simeon.Shutter.opened)

        RefreshInterior(Simeon.interiorId)
    end
```

### 4. Check Load Order, Clear Cache, and Restart

1. In `server.cfg`, make sure `bob74_ipl` starts **before** `cfx-gabz-mapdata` and `cfx-gabz-pdm`:

   ```ini
   ensure bob74_ipl
   ensure cfx-gabz-mapdata
   ensure cfx-gabz-pdm
   ```

2. Clear your server's `cache` folder.
3. Perform a **full server restart** (restarting only `bob74_ipl` or `cfx-gabz-pdm` in-game is not enough for IPL and collision changes to fully clear).

::: info Updating `bob74_ipl` later
Because `bob74_ipl` does not currently have a separate `config.lua`, re-apply these edits whenever you update `bob74_ipl` from GitHub.
:::

## Still Seeing the Default Building?

Another resource is probably still loading the vanilla PDM IPL (`shr_int`). This is commonly caused by dealership or vehicle-shop scripts.

1. In VS Code, open your server's `resources` folder and press <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd>.
2. Search for `shr_int`.
3. For every script that calls `RequestIpl('shr_int')` (or `RequestIpl("shr_int")`), comment out or remove that line.
4. Also check for any script calling `RequestIpl('reh_simeonfix')` or `RequestIpl('m23_1_legacy_fixes')`.

::: tip
Don't forget scripts in `[standalone]` and other subfolders—VS Code's global search covers every folder under `resources`.
:::

## Other Gabz MLOs and `bob74_ipl`

Starting `bob74_ipl` before `cfx-gabz-mapdata` prevents most conflicts with other Gabz maps. If you still see vanilla interiors overlapping other Gabz MLOs (such as Pillbox Hospital with `cfx-gabz-pillbox` or Bahama Mamas with `cfx-gabz-bahama`), open `bob74_ipl/client.lua` and disable the matching loader:

```lua
    -- Pillbox hospital: 307.1680, -590.807, 43.280
    PillboxHospital.Enable(false)

    -- Bahama Mamas: -1388.0013, -618.41967, 30.819599
    BahamaMamas.Enable(false)
```

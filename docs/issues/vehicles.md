---
outline: [2, 3]
description: Fix Gabz FiveM vehicle issues including cars not spawning, missing engine sounds, missing wheels, NULL names, and modkit ID conflicts.
---

# Vehicle Issues

Common problems with the Gabz vehicle pack and how to fix them. For crashes while loading in, see [Game Crashes](./game-crashes).

## Car doesn't spawn

**"Model doesn't exist" / nothing happens when you spawn it.**

1. **Check the spawn code.** Spawn codes aren't always the folder name. For example, the `[gb_811s2]` folder holds `gb811s2`, and the `[gb_nexus]` folder holds `gbnexus1`. Every code is listed in [Spawn Codes](/vehicles/spawn-codes) and in `vehicle_spawn_names.txt` inside each car resource.
2. **Is it an emergency vehicle?** `gbpol…`, `gbems…` and `gbfirevoyager` are in Gabz's separate emergency pack, not this one.
3. **Check the resource is running.** Type `ensure gb_vehicles_a_to_m` (or the right resource) in the server console and look for errors.
4. **Clear the server cache** and restart.

## Could not find dependency /assetpacks

```ansi
Could not find dependency /assetpacks for resource gb_vehicles_a_to_m.
```

All 6 vehicle resources need a server artifact that supports asset packs. Update FXServer to the latest **recommended** artifact. See [Server Errors](./server-errors#could-not-find-dependency-server-4960-or-assetpacks).

## No engine sound / wrong engine sound

Every Gabz car's engine sounds live in **`gb_vehicles_audio`**. Without it—or if your server exceeds FiveM's add-on audio limit—cars fall back to a default GTA sound or go completely silent.

### 1. Check `gb_vehicles_audio` first

- Make sure `gb_vehicles_audio` is in your `[gbveh]` folder and starts (`ensure [gbveh]` covers it).
- Don't rename or edit anything inside `gb_vehicles_audio` (`sfx/` or `audioconfig/`). The resource is protected by FiveM Asset Escrow and sound names are tied to the internal paths.
- Have players fully reconnect after adding or moving it.

### 2. FiveM's hardcoded add-on audio limit

::: warning There is no setting or pool size that raises this limit
GTA V / FiveM has a **hardcoded engine cap** on how many add-on audio banks (`AUDIO_WAVEPACK`, `AUDIO_GAMEDATA`, `AUDIO_SOUNDDATA`, `AUDIO_SYNTHDATA`) can be mounted at the same time across your entire server (roughly **175–190** custom sounds depending on game build).

Unlike `TxdStore` or `FragmentStore`, **there is no `increase_pool_size` command, convar, or config flag** that lets you load more add-on audio. Once you pass the cap, later-loaded sounds simply fail silently with **no error in the server console**.
:::

`gb_vehicles_audio` alone registers **71** `AUDIO_GAMEDATA` / `AUDIO_SOUNDDATA` entries, **59** `AUDIO_WAVEPACK` banks, and **38** `AUDIO_SYNTHDATA` entries. When combined with other add-on car packs, standalone engine sound packs, custom weapon sounds, or server-sided siren packs, servers easily exceed the engine ceiling.

#### How to confirm you hit the audio limit

Move `ensure gb_vehicles_audio` **above** your other add-on vehicle and sound resources in `server.cfg` and restart:

```ini
ensure gb_vehicles_audio
ensure [gbveh]
# ...other add-on vehicle and sound packs below
```

Because FiveM mounts audio banks in start order, if Gabz cars suddenly regain their engine sounds while cars from later-started packs go silent, you have hit the global FiveM add-on audio limit.

#### How to fix it

Because you cannot raise the cap, the fix is to **stay under the limit** by trimming unused and duplicate add-on audio:

1. **Audit how many add-on audio banks your server loads.** Open your `resources` folder in VS Code, press <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd>, and search for `AUDIO_WAVEPACK` and `AUDIO_GAMEDATA`. Every active `data_file` consumes slots—even if nobody is spawning or driving those vehicles.
2. **Remove unused & duplicate sound packs.** Many third-party add-on cars bundle duplicate copies of the same engine sound pack. Delete unused sound packs, keep only **one** copy of any shared sound bank, and point multiple cars to that same `<audioNameHash>` instead of mounting it twice.
3. **Use vanilla GTA V sounds for non-essential third-party cars.** On unencrypted third-party vehicle packs that don't truly need bespoke audio, edit their `vehicles.meta` to point `<audioNameHash>` at a close vanilla GTA V vehicle (for example `jugular`, `coquette4`, `dominator3`, `drafter`, or `elegy`) and remove their `AUDIO_WAVEPACK` / `AUDIO_GAMEDATA` / `AUDIO_SOUNDDATA` entries from `fxmanifest.lua`.
4. **Check custom weapon & siren packs too.** Server-sided weapon sounds and siren packs count toward the same global audio bank limit—disable any packs you aren't actively using.
5. **Keep `gb_vehicles_audio` near the top of your audio/vehicle load order** so Gabz vehicles always claim slots first, then clear `cache` and perform a full server restart.

## Gabz wheels missing from the mod shop

The wheels are in **`gb_wheels`**. If it isn't running, the Gabz rims don't appear in the wheel menu. Make sure it's in `[gbveh]` and started.

## Name shows as NULL or blank

The display names come from `data/[gb_<car>]/vehicle_names.lua` in each car resource. If you get `NULL`:

- Check you didn't delete or move any `vehicle_names.lua` file.
- If you renamed a car's model, its name entry no longer matches. Put the original name back.

## Mod shop parts missing or wrong

**Wrong spoilers or bumpers show up, or a car's mods are missing.** This usually means two vehicle packs use the same **modkit ID**, so one car's parts overwrite the other's.

1. Run [Modkit-Checker](https://github.com/JustBlueDolphin/Modkit-Checker) on your `resources` folder. It lists every modkit ID used more than once.
2. Change the clashing ID in the **other** pack's `carcols.meta` (both the `<kitName>` and `<id value="..."/>`), and in its `carvariations.meta` if the kit is named there.
3. Restart the server.

::: tip Sirens too
Modkit-Checker also reports duplicate **siren IDs**. If an emergency car has the wrong lights or siren pattern, look for a siren ID clash with another emergency pack.
:::

## Not in the dealership / can't store in garage

The car files alone don't add cars to your framework. Your dealership and garages only know about cars in your shared vehicles list or database. See [Framework Setup](/vehicles/dealership). On Qbox, also check the shop sells that car's category.

## Textures missing, blurry or flickering

- **Whole car or parts look blurry or low-res:** your server streams more textures than players' PCs can hold. Remove packs you don't use. See [Game Crashes → Still crashing at the max?](./game-crashes#still-crashing-at-the-max).
- **Game crashes with `FragmentStore Pool Full`:** see [Game Crashes → FragmentStore](./game-crashes#fragmentstore-pool-full).

## Livery problems

See [Add-on Liveries → Troubleshooting](/vehicles/liveries#troubleshooting).

---
aside: false
description: Interactive dealership file exporter and setup guide for all 119 Gabz vehicles across Qbox, ESX Legacy, QBCore, vMenu, and JSON.
---

# Framework Setup & Exporter

Generate customized vehicle files for **all 119** Gabz customer pack cars—scale pricing to match your server's economy, filter out categories you don't want, or grab the ready-made default downloads below.

## Interactive Dealership Exporter

<DealershipGenerator />

## Quick Default Downloads

| txAdmin recipe / Framework | Default File | Target Path |
| --- | --- | --- |
| **Qbox** | <DownloadLink file="qbox_vehicles.lua" button /> | `qbx_core/shared/vehicles.lua` |
| **ESX Legacy** | <DownloadLink file="esx_vehicles.sql" button /> | Your database (`esx_vehicleshop`) |
| **QBCore** *(legacy)* | <DownloadLink file="qbcore_vehicles.lua" button /> | `qb-core/shared/vehicles.lua` |
| **vMenu** | <DownloadLink file="vmenu_addons.json" button /> | `vMenu/config/addons.json` |
| **FiveM Basic Server** | Use the vMenu file | Install vMenu first |
| **Custom / Anything else** | <DownloadLink file="gabz_vehicles.json" button /> | Plain JSON: model, name, brand, price, category, type |

::: info Before you start
Install the 6 vehicle resources first (see [Vehicles → Install](./#install)). These files only register the cars with your framework—they don't contain the 3D vehicle models themselves.
:::

## Qbox

1. Export above or download <DownloadLink file="qbox_vehicles.lua" />.
2. Open `resources/[qbx]/qbx_core/shared/vehicles.lua`.
3. Paste the entries **inside** the `return { ... }` table:

   ```lua
   return {
       gb811s2 = {
           name = '811 S2',
           brand = 'Pfister',
           model = 'gb811s2',
           price = 150000,
           category = 'super',
           type = 'automobile',
           hash = `gb811s2`,
       },
       -- ...the rest of the Gabz cars, then your existing cars
   ```

4. Restart the **server**.

::: warning Super and Sports cars don't show at PDM by default
The default Qbox `qbx_vehicleshop` only sells a subset of categories at PDM. To sell Gabz super, sports, commercial, industrial, utility, and service cars, add their categories to a shop in `qbx_vehicleshop/config/shared.lua`:

```lua
categories = {
    -- ...existing categories
    super = 'Super',
    sports = 'Sports',
},
```
:::

## ESX Legacy

1. Export above or download <DownloadLink file="esx_vehicles.sql" />.
2. Open your server's database in **HeidiSQL** or **phpMyAdmin** (the database named in `mysql_connection_string` in `server.cfg`).
3. Run the SQL file (HeidiSQL: **File → Run SQL file**; phpMyAdmin: **Import**).
4. Restart the **server**.

The script safely inserts any missing categories (`commercial`, `industrial`, `service`, `utility`) with `INSERT IGNORE`, and upserts all 119 vehicles with `ON DUPLICATE KEY UPDATE`, so re-running it after price changes is completely safe.

## QBCore

QBCore is no longer a built-in txAdmin recipe, but many servers still run it.

1. Export above (set your shop name right in the exporter!) or download <DownloadLink file="qbcore_vehicles.lua" />.
2. Open `resources/[qb]/qb-core/shared/vehicles.lua`.
3. Paste the entries **inside** the `local Vehicles = { ... }` list.
4. Change `shop = 'pdm'` if you sell specific classes at another dealership (e.g. `shop = 'luxury'` or `shop = { 'pdm', 'luxury' }`).
5. Restart the **server**.

## vMenu & FiveM Basic Server

vMenu lists add-on cars under **Vehicle Spawner → Addon Vehicles**. The **FiveM Basic Server** recipe has no built-in spawner, so install vMenu first and use this file.

1. Export above or download <DownloadLink file="vmenu_addons.json" />.
2. Open `resources/vMenu/config/addons.json`.
3. Replace or merge its `"vehicles": [ ... ]` list while keeping the other sections (`peds`, `weapons`, etc.).
4. Restart vMenu or the server.

## Not supported

**StreetKings** and **WarfareTactics** are standalone game modes with custom vehicle systems and cannot import standard framework vehicle lists.

## Emergency vehicles

The 32 police, EMS, and fire vehicles aren't included in these files because they ship in Gabz's separate emergency pack. See [Showroom & Spawn Codes → Emergency](./spawn-codes#emergency).

::: tip Restart the server, not just the resource
Shared vehicle tables are cached when the framework boots. A full server restart ensures dealerships and garages pick up every new car.
:::

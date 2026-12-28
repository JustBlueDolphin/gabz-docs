# Gabz Docs

Documentation for setting up and troubleshooting Gabz FiveM **MLOs** and **Vehicles**, built with [VitePress](https://vitepress.dev/).

- **Live site:** https://justbluedolphin.github.io/gabz-docs/

## What's included

- **MLOs** — install/update guide, categorized `server.cfg` load order, all 70 MLOs with `/tp` coordinates, 66 preset doorlock configs (`nui_doorlock` & `ox_doorlock`), PDM / `bob74_ipl` fixes, and conflict troubleshooting.
- **Vehicles** — searchable spawn codes for all 119 customer vehicles (+ 32 emergency pack reference), ready-to-import files for **Qbox**, **ESX Legacy**, **QBCore**, and **vMenu**, and add-on livery instructions.
- **Common Issues** — quick error finder, FiveM pool size reference, game crash fixes, and vehicle troubleshooting.

## Local development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Regenerating vehicle framework files

The downloadable files in `docs/public/downloads/` are generated from `docs/vehicles/spawn-codes.md`:

```bash
# Reuse existing vehicle types from docs/public/downloads/gabz_vehicles.json
python scripts/gen-vehicle-data.py

# Or read vehicle types fresh from your local [gbveh] pack
python scripts/gen-vehicle-data.py "path/to/[gbveh]"
```

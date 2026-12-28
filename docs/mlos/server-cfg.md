---
aside: false
description: Interactive FiveM server.cfg builder for Gabz MLOs with automatic dependency resolution, bob74_ipl ordering, and pool size configuration.
---

# server.cfg Builder & Load Order

Select the Gabz MLOs you want to run and generate a clean, dependency-safe `server.cfg` block automatically. Required dependencies (`cfx-gabz-mapdata`, `cfx-gabz-pdprops`, `cfx-gabz-247`, `cfx-gabz-pizzeria`) and `bob74_ipl` ordering are handled for you.

<ServerCfgBuilder />

---

<details>
<summary>Show static full copy-paste server.cfg (all 70 MLOs)</summary>

```ini
# Optional: uncomment only if you also stream other heavy assets (clothing/cars) or hit "Pool Full" crashes
# increase_pool_size "TxdStore" 50000

# --- Core & shared dependencies (keep at the top) ---
ensure cfx-gabz-mapdata
ensure cfx-gabz-scenarios
ensure cfx-gabz-pdprops
ensure cfx-gabz-247
ensure cfx-gabz-pizzeria

# --- Police, EMS & civic ---
ensure cfx-gabz-davispd
ensure cfx-gabz-firedept
ensure cfx-gabz-lamesapd
ensure cfx-gabz-mrpd
ensure cfx-gabz-paletopd
ensure cfx-gabz-parkranger
ensure cfx-gabz-pillbox
ensure cfx-gabz-prison
ensure cfx-gabz-sandypd
ensure cfx-gabz-townhall

# --- Banks & heists ---
ensure cfx-gabz-bobcat
ensure cfx-gabz-fleeca
ensure cfx-gabz-pacificbank
ensure cfx-gabz-paletobank

# --- Mechanics, dealerships & car scene ---
ensure cfx-gabz-bennys
ensure cfx-gabz-carmeet
ensure cfx-gabz-harmony
ensure cfx-gabz-hayes
ensure cfx-gabz-import
ensure cfx-gabz-impound
ensure cfx-gabz-lscustoms
ensure cfx-gabz-ottos
ensure cfx-gabz-pdm
ensure cfx-gabz-tuners

# --- Restaurants, cafes & nightlife ---
ensure cfx-gabz-atom
ensure cfx-gabz-bahama
ensure cfx-gabz-beanmachine
ensure cfx-gabz-burgershot
ensure cfx-gabz-catcafe
ensure cfx-gabz-diner
ensure cfx-gabz-hornys
ensure cfx-gabz-koi
ensure cfx-gabz-pearls
ensure cfx-gabz-vu

# --- Shops, services & studios ---
ensure cfx-gabz-ammunation
ensure cfx-gabz-barber
ensure cfx-gabz-binco
ensure cfx-gabz-esbltd
ensure cfx-gabz-haters
ensure cfx-gabz-paletoliquor
ensure cfx-gabz-ponsonbys
ensure cfx-gabz-records
ensure cfx-gabz-studio
ensure cfx-gabz-suburban
ensure cfx-gabz-tattoo
ensure cfx-gabz-vbmarket

# --- Gangs & illegal ---
ensure cfx-gabz-altruists
ensure cfx-gabz-aztecas
ensure cfx-gabz-ballas
ensure cfx-gabz-families
ensure cfx-gabz-lost
ensure cfx-gabz-lostsc
ensure cfx-gabz-marabunta
ensure cfx-gabz-paletocamp
ensure cfx-gabz-triads
ensure cfx-gabz-vagos
ensure cfx-gabz-weedcamp

# --- Leisure, housing & misc ---
ensure cfx-gabz-arcade
ensure cfx-gabz-bowling
ensure cfx-gabz-casino
ensure cfx-gabz-mba
ensure cfx-gabz-mirrorpark1
ensure cfx-gabz-mirrorpark2
ensure cfx-gabz-pinkcage
ensure cfx-gabz-yachts
```

</details>

::: tip Using `exec gabz.cfg` or `ensure [gabzmaps]`
- **Cleanest setup:** click **Download `gabz.cfg`** above, place it next to `server.cfg`, and add `exec gabz.cfg` to your main `server.cfg`.
- **`ensure [gabzmaps]`:** starts every folder in `[gabzmaps]` automatically, but you lose explicit load-order control. If PDs have missing props or Ottos breaks, switch to the generated list above.
:::

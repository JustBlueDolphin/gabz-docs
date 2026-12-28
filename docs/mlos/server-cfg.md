# server.cfg Order

Copy this into your `server.cfg`. The order matters: `cfx-gabz-mapdata` goes first, then `cfx-gabz-scenarios`, `cfx-gabz-pdprops`, and shared dependencies (`cfx-gabz-247` and `cfx-gabz-pizzeria` before `cfx-gabz-ottos`). Comment out or remove any maps you don't use.

```ini
# Stop "Pool Full" crashes (see Common Issues -> Pool Sizes)
increase_pool_size "TxdStore" 50000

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

::: tip Shortcut
If all maps sit in a `[gabzmaps]` folder, `ensure [gabzmaps]` starts them all. You lose control of the order, though. If you get missing props or broken PDs, switch to the list above.
:::

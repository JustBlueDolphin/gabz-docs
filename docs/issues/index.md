---
aside: false
description: Interactive FiveM error and crash diagnostic finder for Gabz MLOs and Vehicles — paste any console error or crash to get an instant copy-paste fix.
---

# Common Issues & Error Finder

Paste any FiveM crash message, FXServer console error, or symptom below for an instant root cause and copy-paste fix. You can also press <kbd>Ctrl</kbd>+<kbd>K</kbd> anywhere on the site to search every page.

<IssueFinder />

## First Three Things to Try

Most FiveM MLO and vehicle issues vanish after these three checks:

1. **Clear the server cache.** Delete the `cache` folder and perform a **full server restart** (restarting a single map resource live doesn't reload IPLs/collisions).
2. **Verify your load order.** `bob74_ipl` (if used) → `cfx-gabz-mapdata` → `cfx-gabz-pdprops` → `cfx-gabz-247` + `cfx-gabz-pizzeria` → everything else. Use the [server.cfg Builder](/mlos/server-cfg).
3. **Clean-install fresh files.** Never copy new Gabz downloads over old folders—delete the old folders first so stale `.ymap`/`.ybn` files aren't left behind.

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { withBase } from 'vitepress'

type IssueCategory =
  | 'Game Crashes'
  | 'Console Errors'
  | 'MLOs & Maps'
  | 'Vehicles & Liveries'

type IssueSeverity = 'critical' | 'error' | 'warning' | 'info'

interface DiagnosticIssue {
  id: string
  title: string
  category: IssueCategory
  severity: IssueSeverity
  snippet: string
  cause: string
  fix: string
  copyFix?: string
  copyLabel?: string
  guideHref: string
  exactSignatures: string[]
  keywords: string[]
}

interface ScoredIssue {
  issue: DiagnosticIssue
  score: number
  matchedTerms: string[]
}

const CATEGORIES: Array<'All' | IssueCategory> = [
  'All',
  'Game Crashes',
  'Console Errors',
  'MLOs & Maps',
  'Vehicles & Liveries'
]

const QUICK_EXAMPLES = [
  { label: 'TxdStore', query: 'TxdStore Pool Full' },
  { label: 'pdprops', query: 'Could not find dependency cfx-gabz-pdprops' },
  { label: 'shr_int', query: 'shr_int bob74_ipl' },
  { label: 'entitlement', query: 'You lack the required entitlement' },
  { label: 'FXAP', query: 'FXAP livery locked' },
  { label: 'NULL', query: 'car name shows NULL' }
]

const STOPWORDS = new Set([
  'the',
  'and',
  'for',
  'not',
  'with',
  'from',
  'that',
  'this',
  'into',
  'your',
  'are',
  'was',
  'were',
  'have',
  'has',
  'had',
  'been',
  'being',
  'will',
  'would',
  'can',
  'cant',
  'does',
  'doesnt',
  'dont',
  'when',
  'what',
  'where',
  'while',
  'during',
  'original',
  'error',
  'recursive',
  'exception',
  'occurred',
  'execution',
  'function',
  'terminated',
  'size',
  'line',
  'file',
  'script',
  'server',
  'game',
  'player',
  'fivem',
  'cfx',
  'gabz',
  'resource',
  'could',
  'couldnt',
  'find',
  'start',
  'c-resources-core',
  'citizen-server-impl'
])

const DIAGNOSTICS: DiagnosticIssue[] = [
  {
    id: 'txdstore-pool-full',
    title: 'TxdStore Pool Full (Client Crash on Join)',
    category: 'Game Crashes',
    severity: 'critical',
    snippet: 'Original error: TxdStore Pool Full, Size == 105500',
    cause:
      'Texture dictionaries (`.ytd`) across Gabz maps, vehicle packs, and clothing exceeded GTA V\'s default pool slots.',
    fix: 'Add `increase_pool_size "TxdStore" 50000` at the top of `server.cfg` above your `ensure` lines and restart. (`26000` is the RedM limit; FiveM supports up to `50000`.)',
    copyFix: 'increase_pool_size "TxdStore" 50000',
    copyLabel: 'server.cfg line',
    guideHref: '/issues/game-crashes#txdstore-pool-full',
    exactSignatures: [
      'txdstore',
      'txdstore pool full',
      'cextracontentwrapper',
      'init_session',
      'c0000005',
      '105500',
      '26000'
    ],
    keywords: [
      'pool',
      'full',
      'crash',
      'crashing',
      'texture',
      'textures',
      'ytd',
      'dictionary',
      'join',
      'loading',
      'gta5_b3258',
      'redm'
    ]
  },
  {
    id: 'fragmentstore-pool-full',
    title: 'FragmentStore Pool Full (Vehicle / Prop Crash)',
    category: 'Game Crashes',
    severity: 'critical',
    snippet: 'Original error: FragmentStore Pool Full, Size == ...',
    cause:
      'Fragment models (`.yft`) — mainly large add-on vehicle packs and breakable props — ran out of pool slots.',
    fix: 'Add `increase_pool_size "FragmentStore" 30000` near the top of `server.cfg` (FiveM max is `30000`) and restart the server.',
    copyFix: 'increase_pool_size "FragmentStore" 30000',
    copyLabel: 'server.cfg line',
    guideHref: '/issues/game-crashes#fragmentstore-pool-full',
    exactSignatures: ['fragmentstore', 'fragmentstore pool full', 'fraginstgta'],
    keywords: [
      'pool',
      'full',
      'crash',
      'fragment',
      'yft',
      'vehicles',
      'vehicle',
      'pack',
      'breakable',
      'props'
    ]
  },
  {
    id: 'interior-occlusion-pools',
    title: 'InteriorProxy / StaticBounds / Occlusion Pool Full',
    category: 'Game Crashes',
    severity: 'critical',
    snippet:
      'Original error: InteriorProxy / StaticBounds / Occlusion* / PortalInst Pool Full',
    cause:
      'Running the full Gabz MLO pack alongside other interiors filled GTA V\'s interior, collision bounds, portal, or occlusion pools.',
    fix: 'Raise the MLO interior and occlusion pools near the top of `server.cfg`, then restart the server (players restart once on first join).',
    copyFix: [
      'increase_pool_size "InteriorProxy" 450',
      'increase_pool_size "StaticBounds" 5000',
      'increase_pool_size "OcclusionInteriorInfo" 20',
      'increase_pool_size "OcclusionPathNode" 5000',
      'increase_pool_size "OcclusionPortalEntity" 750',
      'increase_pool_size "OcclusionPortalInfo" 750',
      'increase_pool_size "PortalInst" 225'
    ].join('\n'),
    copyLabel: 'server.cfg block',
    guideHref: '/issues/game-crashes#interior-occlusion-pools',
    exactSignatures: [
      'interiorproxy',
      'staticbounds',
      'occlusioninteriorinfo',
      'occlusionpathnode',
      'occlusionportalentity',
      'occlusionportalinfo',
      'portalinst',
      'entitydescpool',
      'fwdynamicarchetypecomponent',
      'animstore',
      'lightentity',
      'pool full'
    ],
    keywords: [
      'pool',
      'full',
      'interior',
      'occlusion',
      'portal',
      'bounds',
      'collision',
      'crash',
      'mlo',
      'mlos',
      'increase_pool_size'
    ]
  },
  {
    id: 'dep-pdprops',
    title: 'Could not find dependency cfx-gabz-pdprops',
    category: 'Console Errors',
    severity: 'error',
    snippet:
      'Could not find dependency cfx-gabz-pdprops for resource cfx-gabz-pacificbank',
    cause:
      '`davispd`, `lamesapd`, `pacificbank`, `paletopd`, `sandypd`, and `townhall` all depend on `cfx-gabz-pdprops`, which is missing, renamed, or nested.',
    fix: 'Download `cfx-gabz-pdprops` from Keymaster, confirm the folder name is exact (no `-main` or nesting), `ensure` it before those six maps, and run `refresh` or restart.',
    copyFix: 'ensure cfx-gabz-mapdata\nensure cfx-gabz-pdprops',
    copyLabel: 'server.cfg order',
    guideHref: '/issues/server-errors#could-not-find-dependency-cfx-gabz-pdprops',
    exactSignatures: [
      'cfx-gabz-pdprops',
      'pdprops',
      'dependency cfx-gabz-pdprops'
    ],
    keywords: [
      'dependency',
      'davispd',
      'lamesapd',
      'pacificbank',
      'paletopd',
      'sandypd',
      'townhall',
      'police',
      'pd',
      'props',
      'missing',
      'console'
    ]
  },
  {
    id: 'dep-mapdata',
    title: 'Could not find dependency cfx-gabz-mapdata',
    category: 'Console Errors',
    severity: 'error',
    snippet: 'Could not find dependency cfx-gabz-mapdata for resource cfx-gabz-xxx',
    cause:
      'Every Gabz MLO requires `cfx-gabz-mapdata` to exist in `resources` and start before all other Gabz map folders.',
    fix: 'Install `cfx-gabz-mapdata` from Keymaster into `resources/[gabzmaps]/cfx-gabz-mapdata`, place `ensure cfx-gabz-mapdata` first in `server.cfg`, and restart.',
    copyFix: 'ensure cfx-gabz-mapdata',
    copyLabel: 'server.cfg line',
    guideHref: '/issues/server-errors#could-not-find-dependency-cfx-gabz-mapdata',
    exactSignatures: [
      'cfx-gabz-mapdata',
      'mapdata',
      'dependency cfx-gabz-mapdata'
    ],
    keywords: ['dependency', 'missing', 'start', 'order', 'load', 'cfx-gabz', 'mlo']
  },
  {
    id: 'dep-gamebuild',
    title: 'Could not find dependency /gameBuild:2545',
    category: 'Console Errors',
    severity: 'error',
    snippet: 'Could not find dependency /gameBuild:2545 for resource cfx-gabz-xxx',
    cause:
      'Your server is running an older GTA V DLC build than required by Gabz maps.',
    fix: 'Enforce game build `2545` or newer (recommended `3258`) in `server.cfg` and perform a full server restart.',
    copyFix: 'sv_enforceGameBuild 3258',
    copyLabel: 'server.cfg line',
    guideHref: '/issues/server-errors#could-not-find-dependency-gamebuild-2545',
    exactSignatures: [
      '/gamebuild:2545',
      'gamebuild:2545',
      'gamebuild',
      'sv_enforcegamebuild',
      '2545'
    ],
    keywords: ['dependency', 'build', 'dlc', 'outdated', 'enforce', '3258', '3095']
  },
  {
    id: 'dep-server-assetpacks',
    title: 'Could not find dependency /server:4960 or /assetpacks',
    category: 'Console Errors',
    severity: 'error',
    snippet:
      'Could not find dependency /server:4960 or /assetpacks for resource ...',
    cause:
      'Your FXServer artifact is too old to load FiveM Asset Escrow packs (required by Gabz MLOs and all 6 Gabz vehicle resources).',
    fix: 'Update FXServer to the latest recommended artifact (at least build `5128`+; in txAdmin, click the update banner in the console header) and restart.',
    guideHref:
      '/issues/server-errors#could-not-find-dependency-server-4960-or-assetpacks',
    exactSignatures: [
      '/server:4960',
      'server:4960',
      '/assetpacks',
      'assetpacks',
      '4960',
      '5128'
    ],
    keywords: [
      'dependency',
      'artifact',
      'fxserver',
      'txadmin',
      'outdated',
      'escrow',
      'gb_vehicles_a_to_m'
    ]
  },
  {
    id: 'lack-entitlement',
    title: 'You lack the required entitlement',
    category: 'Console Errors',
    severity: 'error',
    snippet: 'You lack the required entitlement to use cfx-gabz-xxx',
    cause:
      'Your `sv_licenseKey` belongs to a Cfx.re account that does not own the Gabz package or subscription.',
    fix: 'Use a license key generated by the Cfx.re account that owns the Gabz assets, or transfer the package via Keymaster → Asset grants, then restart.',
    guideHref: '/issues/server-errors#you-lack-the-required-entitlement',
    exactSignatures: [
      'you lack the required entitlement',
      'lack the required entitlement',
      'entitlement',
      'sv_licensekey'
    ],
    keywords: [
      'keymaster',
      'license',
      'key',
      'account',
      'cfx',
      'escrow',
      'transfer',
      'permission',
      'subscription'
    ]
  },
  {
    id: 'pdm-bob74-ipl',
    title: 'PDM broken collisions / old building / bob74_ipl conflict',
    category: 'MLOs & Maps',
    severity: 'warning',
    snippet: 'shr_int · reh_simeonfix · m23_1_legacy_fixes · bob74_ipl',
    cause:
      '`bob74_ipl` (or a dealership script) loads Rockstar\'s vanilla Simeon dealership IPLs over `cfx-gabz-pdm`, causing invisible walls, floating props, or the old showroom.',
    fix: 'Disable `m23_1_legacy_fixes` (`dlc_mercenaries/fixes.lua`), `reh_simeonfix` (`gta_mpsum2/simeonfix.lua`), and `shr_int` (`client.lua`), start `bob74_ipl` before `cfx-gabz-mapdata`, clear server `cache`, and do a full restart.',
    copyFix: 'ensure bob74_ipl\nensure cfx-gabz-mapdata\nensure cfx-gabz-pdm',
    copyLabel: 'server.cfg order',
    guideHref: '/mlos/pdm-bob74-fix',
    exactSignatures: [
      'shr_int',
      'reh_simeonfix',
      'm23_1_legacy_fixes',
      'bob74_ipl',
      'cfx-gabz-pdm',
      'simeonfix',
      'requestipl'
    ],
    keywords: [
      'pdm',
      'simeon',
      'dealership',
      'ipl',
      'collision',
      'collisions',
      'old',
      'building',
      'vanilla',
      'showroom',
      'shutters',
      'walls',
      'pillbox',
      'bahama'
    ]
  },
  {
    id: 'falling-invisible-interiors',
    title: 'Falling through floors / invisible interiors / missing PD props',
    category: 'MLOs & Maps',
    severity: 'warning',
    snippet: 'Interior invisible · falling through floor · missing PD props',
    cause:
      '`cfx-gabz-mapdata` is not running or starts after your MLOs (or `cfx-gabz-pdprops` starts after your police departments).',
    fix: 'Put `ensure cfx-gabz-mapdata` first and `ensure cfx-gabz-pdprops` second in `server.cfg`, above every other Gabz map. Delete the server `cache` folder and restart.',
    copyFix: 'ensure cfx-gabz-mapdata\nensure cfx-gabz-pdprops',
    copyLabel: 'server.cfg top order',
    guideHref: '/mlos/install#troubleshooting',
    exactSignatures: [
      'falling through',
      'invisible interior',
      'missing pd props',
      'fall through the floor'
    ],
    keywords: [
      'falling',
      'floor',
      'floors',
      'invisible',
      'interior',
      'interiors',
      'void',
      'mapdata',
      'pdprops',
      'load',
      'order',
      'missing',
      'props'
    ]
  },
  {
    id: 'mlo-conflicts',
    title: 'Doubled props / disappearing walls / MLO conflicts',
    category: 'MLOs & Maps',
    severity: 'warning',
    snippet: 'Duplicate YMAP props · occlusion walls disappearing · colliding .ybn',
    cause:
      'Another creator\'s map overlaps the same area or streams conflicting `.ymap`, occlusion, or `.ybn` collision files.',
    fix: 'Disable non-Gabz maps, clear `cache`, and test. Re-enable other maps one by one, or scan your `resources` folder with Springo Duplicate File Finder to spot duplicate `.ybn`/`.ymap` files.',
    guideHref: '/mlos/conflicts',
    exactSignatures: [
      'doubled props',
      'disappearing walls',
      'duplicate file',
      'springo',
      'mlo conflict',
      'mlo conflicts'
    ],
    keywords: [
      'conflict',
      'conflicts',
      'clash',
      'overlapping',
      'duplicate',
      'doubled',
      'props',
      'walls',
      'disappearing',
      'flickering',
      'ymap',
      'ybn',
      'occlusion',
      'collision',
      'sinking',
      'invisible'
    ]
  },
  {
    id: 'ottos-broken',
    title: 'Ottos broken / missing textures or props',
    category: 'MLOs & Maps',
    severity: 'warning',
    snippet: 'cfx-gabz-ottos missing textures / broken interior',
    cause:
      '`cfx-gabz-ottos` shares assets from both `cfx-gabz-247` and `cfx-gabz-pizzeria`. Missing either one breaks Ottos.',
    fix: 'Ensure `cfx-gabz-mapdata`, `cfx-gabz-247`, and `cfx-gabz-pizzeria` before `cfx-gabz-ottos`, clear server `cache`, and restart.',
    copyFix: [
      'ensure cfx-gabz-mapdata',
      'ensure cfx-gabz-247',
      'ensure cfx-gabz-pizzeria',
      'ensure cfx-gabz-ottos'
    ].join('\n'),
    copyLabel: 'server.cfg order',
    guideHref: '/mlos/install#troubleshooting',
    exactSignatures: [
      'cfx-gabz-ottos',
      'ottos',
      'cfx-gabz-pizzeria',
      'cfx-gabz-247'
    ],
    keywords: [
      'otto',
      'broken',
      'textures',
      'missing',
      'pizzeria',
      '247',
      'autos',
      'mechanic'
    ]
  },
  {
    id: 'maps-old-versions',
    title: 'Maps load as old versions after updating',
    category: 'MLOs & Maps',
    severity: 'info',
    snippet: 'Updated Gabz MLO still shows old version / stale cache',
    cause:
      'Stale FiveM server cache or new map files copied on top of old `cfx-gabz-*` folders.',
    fix: 'Delete the old `cfx-gabz-*` folders completely (never overwrite in place), delete the server `cache` folder, drop in the fresh Keymaster files, and restart.',
    guideHref: '/mlos/install#updating',
    exactSignatures: ['old version', 'old versions', 'stale cache', 'clear cache'],
    keywords: [
      'update',
      'updating',
      'updated',
      'old',
      'version',
      'versions',
      'cache',
      'overwrite',
      'outdated',
      'maps'
    ]
  },
  {
    id: 'car-doesnt-spawn',
    title: 'Car doesn\'t spawn / model doesn\'t exist',
    category: 'Vehicles & Liveries',
    severity: 'error',
    snippet: 'Model doesn\'t exist · vehicle fails to spawn',
    cause:
      'Spawn codes often differ from folder names (e.g. `[gb_811s2]` → `gb811s2`, `[gb_nexus]` → `gbnexus1`), the car resource isn\'t started, or it\'s an emergency vehicle (`gbpol*`/`gbems*`) from the separate emergency pack.',
    fix: 'Check the exact spawn code in Spawn Codes or `vehicle_spawn_names.txt`, verify the `[gbveh]` resource started without console errors, clear `cache`, and restart.',
    copyFix: 'ensure [gbveh]',
    copyLabel: 'server.cfg line',
    guideHref: '/issues/vehicles#car-doesn-t-spawn',
    exactSignatures: [
      "model doesn't exist",
      'model does not exist',
      'invalid model',
      'vehicle_spawn_names',
      'gbpol',
      'gbems',
      'gbfirevoyager'
    ],
    keywords: [
      'spawn',
      'spawning',
      'car',
      'vehicle',
      'model',
      'exist',
      'code',
      'gbveh',
      'emergency',
      'police',
      'ems',
      'gb_vehicles_a_to_m',
      'gb_vehicles_n_to_z'
    ]
  },
  {
    id: 'no-engine-sound',
    title: 'No engine sound / wrong engine sound / add-on audio limit',
    category: 'Vehicles & Liveries',
    severity: 'warning',
    snippet: 'Silent vehicle · default GTA sound · gb_vehicles_audio · AUDIO_WAVEPACK limit',
    cause:
      'Either `gb_vehicles_audio` is not running, or your server exceeded FiveM\'s hardcoded add-on audio bank limit (~175–190 custom sounds total). There is no `increase_pool_size` or convar that raises this cap—extra sounds fail silently with no console error.',
    fix: 'Start `ensure gb_vehicles_audio` above other vehicle/sound packs to verify, then search your `resources` folder for `AUDIO_WAVEPACK` / `AUDIO_GAMEDATA` to remove unused or duplicate third-party sound packs and switch non-essential cars to vanilla `<audioNameHash>` sounds.',
    copyFix: 'ensure gb_vehicles_audio\nensure [gbveh]',
    copyLabel: 'server.cfg priority order',
    guideHref: '/issues/vehicles#no-engine-sound-wrong-engine-sound',
    exactSignatures: [
      'gb_vehicles_audio',
      'audioconfig',
      'audio_wavepack',
      'audio_gamedata',
      'audio_sounddata',
      'audionamehash',
      'no engine sound',
      'wrong engine sound',
      'audio limit'
    ],
    keywords: [
      'sound',
      'sounds',
      'audio',
      'engine',
      'silent',
      'mute',
      'limit',
      'cap',
      'max',
      'wavepack',
      'bank',
      'banks',
      'addon',
      'no',
      'wrong',
      'sfx',
      'exhaust',
      'car',
      'vehicle'
    ]
  },
  {
    id: 'wheels-missing',
    title: 'Gabz wheels missing from mod shop',
    category: 'Vehicles & Liveries',
    severity: 'warning',
    snippet: 'Custom Gabz rims missing from wheel menu · gb_wheels',
    cause: 'The separate `gb_wheels` resource is not installed or not started.',
    fix: 'Ensure `gb_wheels` is inside your `[gbveh]` folder and started in `server.cfg`, then restart.',
    copyFix: 'ensure gb_wheels',
    copyLabel: 'server.cfg line',
    guideHref: '/issues/vehicles#gabz-wheels-missing-from-the-mod-shop',
    exactSignatures: ['gb_wheels', 'wheels missing'],
    keywords: ['wheel', 'wheels', 'rim', 'rims', 'tire', 'tires', 'mod', 'shop', 'missing', 'custom']
  },
  {
    id: 'car-name-null',
    title: 'Car name shows NULL or blank',
    category: 'Vehicles & Liveries',
    severity: 'warning',
    snippet: 'Display name shows NULL or blank in HUD / garage / shop',
    cause:
      'Display names come from `data/[gb_<car>]/vehicle_names.lua`. Deleting/moving those files or renaming a car model breaks the name hash.',
    fix: 'Restore all `vehicle_names.lua` files inside each vehicle resource and keep the original model names untouched.',
    guideHref: '/issues/vehicles#name-shows-as-null-or-blank',
    exactSignatures: ['null', 'vehicle_names.lua', 'shows as null', 'shows null'],
    keywords: ['name', 'names', 'blank', 'empty', 'label', 'display', 'car', 'vehicle', 'hash']
  },
  {
    id: 'modkit-id-clash',
    title: 'Mod shop parts missing or wrong / modkit ID clash',
    category: 'Vehicles & Liveries',
    severity: 'warning',
    snippet: 'Wrong spoilers/bumpers · missing tuning parts · duplicate modkit/siren ID',
    cause:
      'Two vehicle packs share the same modkit ID (or siren ID on emergency vehicles), causing one car\'s tuning parts or lights to overwrite another\'s.',
    fix: 'Run Modkit-Checker on your `resources` folder, change the colliding ID in the other pack\'s `carcols.meta` (`<kitName>` and `<id value="..."/>`) and `carvariations.meta`, then restart.',
    guideHref: '/issues/vehicles#mod-shop-parts-missing-or-wrong',
    exactSignatures: [
      'modkit',
      'modkit-checker',
      'carcols.meta',
      'carvariations.meta',
      'siren id',
      'kitname'
    ],
    keywords: [
      'mod',
      'mods',
      'tuning',
      'parts',
      'spoiler',
      'spoilers',
      'bumper',
      'bumpers',
      'clash',
      'duplicate',
      'wrong',
      'missing',
      'siren',
      'lights',
      'shop'
    ]
  },
  {
    id: 'car-not-in-dealership',
    title: 'Car not in dealership / can\'t store in garage',
    category: 'Vehicles & Liveries',
    severity: 'info',
    snippet: 'Vehicle missing from shop list or rejected by garage',
    cause:
      'Streaming the car resources alone does not register them in Qbox, QBCore, or ESX shared vehicle tables/databases.',
    fix: 'Import the ready-made Gabz framework files (`qbox_vehicles.lua`, `qbcore_vehicles.lua`, or `esx_vehicles.sql`). On Qbox, also confirm the dealership sells that vehicle\'s category.',
    guideHref: '/vehicles/dealership',
    exactSignatures: [
      'qbox_vehicles',
      'qbcore_vehicles',
      'esx_vehicles',
      'not in dealership',
      'store in garage'
    ],
    keywords: [
      'dealership',
      'garage',
      'store',
      'park',
      'shop',
      'buy',
      'qbox',
      'qbcore',
      'esx',
      'vmenu',
      'database',
      'sql',
      'shared',
      'category'
    ]
  },
  {
    id: 'livery-fxap-locked',
    title: 'Livery missing / FXAP locked file',
    category: 'Vehicles & Liveries',
    severity: 'warning',
    snippet: 'File starts with FXAP · won\'t open · livery missing from mod shop',
    cause:
      '`FXAP` indicates FiveM Asset Escrow encryption (you opened `model` instead of `liveries`), the car has no livery `.yft` files, or only the resource was restarted instead of the full server.',
    fix: 'Pick the car\'s `liveries` folder (unlocked on the 97 supported cars) in YFT Livery Maker, keep DXT5 + 10 mipmaps with transparent background, check `WHAT_CHANGED.txt`, and do a full server restart.',
    guideHref: '/vehicles/liveries#troubleshooting',
    exactSignatures: [
      'fxap',
      'yftliverymaker',
      'what_changed.txt',
      'vmt_livery_mod',
      'dark outline'
    ],
    keywords: [
      'livery',
      'liveries',
      'locked',
      'encrypted',
      'escrow',
      'yft',
      'open',
      'template',
      'dxt5',
      'mipmap',
      'mipmaps',
      'outline',
      'mod',
      'shop',
      'missing'
    ]
  },
  {
    id: 'blurry-textures',
    title: 'Vehicle textures blurry, low-res, or flickering',
    category: 'Vehicles & Liveries',
    severity: 'warning',
    snippet: 'Blurry / low-res car textures · flickering liveries at distance',
    cause:
      'Your server is streaming more texture memory than players\' GPUs/pools can hold, or a custom livery was exported with too few mipmaps.',
    fix: 'Remove unused map/car packs and shrink oversized 4K `.ytd` files to 2K/1K. For custom liveries, keep size "Same as the car\'s livery" with DXT5 and 10 mipmaps.',
    guideHref: '/issues/vehicles#textures-missing-blurry-or-flickering',
    exactSignatures: ['blurry', 'low-res', 'flickering'],
    keywords: [
      'texture',
      'textures',
      'ytd',
      'memory',
      'vram',
      '4k',
      'mipmap',
      'mipmaps',
      'distance',
      'car',
      'vehicle',
      'missing'
    ]
  }
]

const query = ref('')
const activeCategory = ref<'All' | IssueCategory>('All')
const inputEl = ref<HTMLTextAreaElement | null>(null)
const copiedId = ref<string | null>(null)
let copyTimer: ReturnType<typeof setTimeout> | null = null

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function renderInlineCode(text: string): string {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>')
}

function tokenizeInput(raw: string): string[] {
  const lower = raw.toLowerCase()
  const primary = lower
    .split(/[\s\[\](),"'=<>|;{}]+/)
    .map((t) => t.replace(/^[.,!?]+|[.,!?]+$/g, ''))
    .filter((t) => t.length >= 2)

  const set = new Set<string>()
  for (const tok of primary) {
    if (!STOPWORDS.has(tok)) set.add(tok)
    const parts = tok.split(/[:/._-]+/).filter((p) => p.length >= 2 && !STOPWORDS.has(p))
    for (const p of parts) {
      set.add(p)
    }
  }
  return Array.from(set)
}

function scoreIssue(issue: DiagnosticIssue, rawLower: string, tokens: string[]): ScoredIssue {
  let score = 0
  const matchedSet = new Set<string>()

  const titleLower = issue.title.toLowerCase()
  const snippetLower = issue.snippet.toLowerCase()
  const causeLower = issue.cause.toLowerCase()
  const fixLower = issue.fix.toLowerCase()
  const copyLower = (issue.copyFix ?? '').toLowerCase()

  // 1. Direct exact phrase match for short queries
  if (rawLower.length <= 64) {
    if (issue.exactSignatures.some((sig) => sig === rawLower)) {
      score += 140
      matchedSet.add(rawLower)
    } else if (titleLower.includes(rawLower)) {
      score += 85
    } else if (snippetLower.includes(rawLower)) {
      score += 75
    }
  }

  // 2. High-signal exact signatures detected anywhere inside pasted multi-line dumps
  for (const sig of issue.exactSignatures) {
    if (rawLower.includes(sig)) {
      score += sig.length >= 8 ? 115 : sig.length >= 5 ? 85 : 65
      matchedSet.add(sig)
    }
  }

  // 3. Token-level scoring across signatures, keywords, title, snippet, cause & fix
  let matchedTokenCount = 0
  for (const tok of tokens) {
    let tokScore = 0

    if (issue.exactSignatures.includes(tok)) {
      tokScore = 45
      matchedSet.add(tok)
    } else if (issue.keywords.includes(tok)) {
      tokScore = 30
      matchedSet.add(tok)
    } else if (
      tok.length >= 3 &&
      issue.exactSignatures.some((s) => s.includes(tok) || tok.includes(s))
    ) {
      tokScore = 24
      matchedSet.add(tok)
    } else if (tok.length >= 3 && issue.keywords.some((k) => k.startsWith(tok) || k.includes(tok))) {
      tokScore = 16
    } else if (tok.length >= 3 && (titleLower.includes(tok) || snippetLower.includes(tok))) {
      tokScore = 15
    } else if (
      tok.length >= 3 &&
      (causeLower.includes(tok) || fixLower.includes(tok) || copyLower.includes(tok))
    ) {
      tokScore = 8
    }

    if (tokScore > 0) {
      matchedTokenCount++
      score += tokScore
    }
  }

  // 4. Full-query coverage bonus for focused 1-5 word searches
  if (tokens.length > 0 && tokens.length <= 5 && matchedTokenCount === tokens.length) {
    score += 40
  }

  return {
    issue,
    score,
    matchedTerms: Array.from(matchedSet).slice(0, 4)
  }
}

const hasQuery = computed(() => query.value.trim().length > 0)

const allScoredMatches = computed<ScoredIssue[]>(() => {
  const raw = query.value.trim()
  if (!raw) {
    return DIAGNOSTICS.map((issue) => ({ issue, score: 0, matchedTerms: [] }))
  }
  const rawLower = raw.toLowerCase()
  const tokens = tokenizeInput(raw)

  return DIAGNOSTICS.map((issue) => scoreIssue(issue, rawLower, tokens))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
})

const categoryCounts = computed<Record<string, number>>(() => {
  const counts: Record<string, number> = { All: allScoredMatches.value.length }
  for (const cat of CATEGORIES) {
    if (cat !== 'All') counts[cat] = 0
  }
  for (const entry of allScoredMatches.value) {
    counts[entry.issue.category] = (counts[entry.issue.category] || 0) + 1
  }
  return counts
})

const visibleResults = computed<ScoredIssue[]>(() => {
  if (activeCategory.value === 'All') return allScoredMatches.value
  return allScoredMatches.value.filter((entry) => entry.issue.category === activeCategory.value)
})

function autoResizeInput() {
  const el = inputEl.value
  if (!el) return
  el.style.height = 'auto'
  const nextHeight = Math.min(Math.max(el.scrollHeight, 44), 116)
  el.style.height = `${nextHeight}px`
}

function applyExample(exampleQuery: string) {
  query.value = exampleQuery
  activeCategory.value = 'All'
  if (typeof requestAnimationFrame !== 'undefined') {
    requestAnimationFrame(() => autoResizeInput())
  }
}

function clearSearch() {
  query.value = ''
  if (inputEl.value) {
    inputEl.value.style.height = ''
    inputEl.value.focus()
  }
}

function onInputKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && query.value) {
    e.preventDefault()
    clearSearch()
  } else if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
  }
}

function copyFix(issue: DiagnosticIssue) {
  if (!issue.copyFix || typeof navigator === 'undefined') return
  navigator.clipboard?.writeText(issue.copyFix).then(() => {
    copiedId.value = issue.id
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copiedId.value = null
    }, 1800)
  })
}

function onGlobalKeydown(e: KeyboardEvent) {
  if (
    e.key === '/' &&
    document.activeElement?.tagName !== 'INPUT' &&
    document.activeElement?.tagName !== 'TEXTAREA'
  ) {
    e.preventDefault()
    inputEl.value?.focus()
  }
}

function categoryBadgeClass(category: IssueCategory): string {
  switch (category) {
    case 'Game Crashes':
      return 'if-cat-crash'
    case 'Console Errors':
      return 'if-cat-console'
    case 'MLOs & Maps':
      return 'if-cat-mlo'
    case 'Vehicles & Liveries':
      return 'if-cat-veh'
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onGlobalKeydown)
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onGlobalKeydown)
  }
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <div class="if-shell">
    <div class="if-panel">
      <div class="if-header">
        <div class="if-header-title">
          <span class="if-pulse-dot"></span>
          <span>Instant Error &amp; Crash Diagnostic Finder</span>
        </div>
        <span class="if-count">
          <template v-if="hasQuery || activeCategory !== 'All'">
            <strong>{{ visibleResults.length }}</strong>
            {{ visibleResults.length === 1 ? 'match' : 'matches' }}
          </template>
          <template v-else>
            <strong>{{ DIAGNOSTICS.length }}</strong> known fixes
          </template>
        </span>
      </div>

      <div class="if-search-box">
        <svg
          class="if-search-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <textarea
          ref="inputEl"
          v-model="query"
          rows="1"
          class="if-textarea"
          placeholder="Paste any FiveM console error, crash message, or symptom (e.g. TxdStore, shr_int, pdprops, FXAP, NULL)..."
          aria-label="Paste any FiveM console error, crash message, or symptom"
          @input="autoResizeInput"
          @keydown="onInputKeydown"
        ></textarea>
        <button
          v-if="query"
          type="button"
          class="if-clear-btn"
          aria-label="Clear search"
          @click="clearSearch"
        >
          ✕
        </button>
        <kbd v-else class="if-shortcut">/</kbd>
      </div>

      <div class="if-filters">
        <div class="if-pills" role="tablist" aria-label="Filter issues by category">
          <button
            v-for="cat in CATEGORIES"
            :key="cat"
            type="button"
            role="tab"
            :aria-selected="activeCategory === cat"
            class="if-pill"
            :class="{ active: activeCategory === cat }"
            @click="activeCategory = cat"
          >
            <span>{{ cat }}</span>
            <span class="if-pill-count">{{ categoryCounts[cat] ?? 0 }}</span>
          </button>
        </div>

        <div v-if="!hasQuery" class="if-examples">
          <span class="if-examples-label">Try:</span>
          <button
            v-for="ex in QUICK_EXAMPLES"
            :key="ex.label"
            type="button"
            class="if-example-chip"
            @click="applyExample(ex.query)"
          >
            {{ ex.label }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="visibleResults.length > 0" class="if-results">
      <article
        v-for="(entry, index) in visibleResults"
        :key="entry.issue.id"
        class="if-card"
        :class="{ 'if-card-top': hasQuery && index === 0 }"
      >
        <div class="if-card-head">
          <div class="if-card-badges">
            <span class="if-cat-badge" :class="categoryBadgeClass(entry.issue.category)">
              {{ entry.issue.category }}
            </span>
            <span v-if="entry.issue.severity === 'critical'" class="if-sev-badge if-sev-critical">
              Client Crash
            </span>
            <span v-else-if="entry.issue.severity === 'error'" class="if-sev-badge if-sev-error">
              Startup Error
            </span>
            <span v-if="hasQuery && index === 0" class="if-best-badge">Best Match</span>
          </div>

          <a :href="withBase(entry.issue.guideHref)" class="if-guide-link">
            Read Full Guide →
          </a>
        </div>

        <div class="if-card-title">{{ entry.issue.title }}</div>

        <div class="if-snippet" :class="categoryBadgeClass(entry.issue.category) + '-bar'">
          <code>{{ entry.issue.snippet }}</code>
        </div>

        <div class="if-details">
          <p class="if-detail-row">
            <strong>Cause:</strong>
            <span v-html="renderInlineCode(entry.issue.cause)"></span>
          </p>
          <p class="if-detail-row">
            <strong>Fix:</strong>
            <span v-html="renderInlineCode(entry.issue.fix)"></span>
          </p>
        </div>

        <div v-if="entry.issue.copyFix" class="if-copy-block">
          <div class="if-copy-head">
            <span class="if-copy-label">{{ entry.issue.copyLabel || 'Quick fix' }}</span>
            <button
              type="button"
              class="if-copy-btn"
              :class="{ copied: copiedId === entry.issue.id }"
              @click="copyFix(entry.issue)"
            >
              {{ copiedId === entry.issue.id ? 'Copied ✓' : 'Copy' }}
            </button>
          </div>
          <pre class="if-copy-code"><code>{{ entry.issue.copyFix }}</code></pre>
        </div>

        <div v-if="hasQuery && entry.matchedTerms.length > 0" class="if-matched-row">
          <span class="if-matched-label">Matched:</span>
          <span v-for="term in entry.matchedTerms" :key="term" class="if-matched-term">
            {{ term }}
          </span>
        </div>
      </article>
    </div>

    <div v-else class="if-empty">
      <template v-if="activeCategory !== 'All' && allScoredMatches.length > 0">
        <p>
          No matches in <strong>{{ activeCategory }}</strong>, but found
          <strong>{{ allScoredMatches.length }}</strong>
          {{ allScoredMatches.length === 1 ? 'match' : 'matches' }} in other categories.
        </p>
        <button type="button" class="if-empty-btn" @click="activeCategory = 'All'">
          Show all {{ allScoredMatches.length }} matches
        </button>
      </template>
      <template v-else>
        <p>
          No exact diagnostic match for that text. Try pasting just the pool name (e.g.
          <code>TxdStore</code>), resource name (e.g. <code>cfx-gabz-pdprops</code>), or key
          symptom, or check the <a :href="withBase('/issues/pool-sizes')">Pool Sizes</a> reference.
        </p>
        <button type="button" class="if-empty-btn" @click="clearSearch">Reset search</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.if-shell {
  margin: 18px 0 28px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.if-panel {
  padding: 16px;
  border-radius: 14px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-mint-border);
  box-shadow: var(--gabz-card-shadow);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.if-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.if-header-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.if-pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--gabz-mint);
  box-shadow: 0 0 10px var(--gabz-mint);
  flex-shrink: 0;
}

.if-count {
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}

.if-count strong {
  color: var(--gabz-mint);
}

.if-search-box {
  position: relative;
  display: flex;
  align-items: flex-start;
}

.if-search-icon {
  position: absolute;
  top: 13px;
  left: 13px;
  width: 17px;
  height: 17px;
  color: var(--gabz-mint);
  pointer-events: none;
}

.if-textarea {
  width: 100%;
  min-height: 44px;
  max-height: 116px;
  padding: 10px 38px 10px 38px;
  font-family: var(--vp-font-family-base);
  font-size: 14px;
  line-height: 1.5;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
  resize: none;
  outline: none;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.if-textarea:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}

.if-textarea::placeholder {
  color: var(--vp-c-text-3);
}

.if-clear-btn,
.if-shortcut {
  position: absolute;
  top: 10px;
  right: 10px;
}

.if-clear-btn {
  padding: 2px 7px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
}

.if-clear-btn:hover {
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-brand-1);
}

.if-shortcut {
  font-size: 11px;
  color: var(--vp-c-text-3);
  pointer-events: none;
}

.if-filters {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.if-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.if-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  font-size: 12.5px;
  font-weight: 600;
  border-radius: 999px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.15s ease;
}

.if-pill:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.if-pill.active {
  border-color: var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

.if-pill-count {
  font-size: 11px;
  opacity: 0.78;
  font-variant-numeric: tabular-nums;
}

.if-examples {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.if-examples-label {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--vp-c-text-3);
}

.if-example-chip {
  padding: 2px 8px;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: border-color 0.14s ease, color 0.14s ease, background-color 0.14s ease;
}

.if-example-chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.if-results {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.if-card {
  padding: 16px 18px;
  border-radius: 13px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  box-shadow: var(--gabz-card-shadow);
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color 0.15s ease;
}

.if-card:hover {
  border-color: var(--vp-c-border);
}

.if-card-top {
  border-color: var(--gabz-mint-border);
  background: linear-gradient(155deg, var(--gabz-mint-soft) 0%, var(--gabz-card-bg) 38%);
}

.if-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.if-card-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.if-cat-badge,
.if-sev-badge,
.if-best-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 999px;
  line-height: 1.5;
  letter-spacing: 0.01em;
}

.if-cat-crash {
  color: #f87171;
  background: rgba(248, 113, 113, 0.13);
  border: 1px solid rgba(248, 113, 113, 0.34);
}

.if-cat-console {
  color: var(--gabz-amber);
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
}

.if-cat-mlo {
  color: var(--gabz-mint);
  background: var(--gabz-mint-soft);
  border: 1px solid var(--gabz-mint-border);
}

.if-cat-veh {
  color: #38bdf8;
  background: rgba(56, 189, 248, 0.13);
  border: 1px solid rgba(56, 189, 248, 0.34);
}

.if-sev-critical {
  color: #fca5a5;
  background: rgba(239, 68, 68, 0.16);
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.if-sev-error {
  color: var(--gabz-amber);
  background: var(--gabz-amber-soft);
  border: 1px solid var(--gabz-amber-border);
}

.if-best-badge {
  color: #06131c;
  background: linear-gradient(135deg, #19f5b2 0%, #00d696 100%);
  font-weight: 800;
}

.if-guide-link {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  text-decoration: none !important;
  white-space: nowrap;
}

.if-guide-link:hover {
  text-decoration: underline !important;
}

.if-card-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--vp-c-text-1);
  letter-spacing: -0.015em;
  line-height: 1.3;
}

.if-snippet {
  padding: 7px 11px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-left: 3px solid var(--vp-c-brand-1);
  overflow-x: auto;
}

.if-snippet.if-cat-crash-bar {
  border-left-color: #f87171;
}

.if-snippet.if-cat-console-bar {
  border-left-color: var(--gabz-amber);
}

.if-snippet.if-cat-mlo-bar {
  border-left-color: var(--gabz-mint);
}

.if-snippet.if-cat-veh-bar {
  border-left-color: #38bdf8;
}

.if-snippet code {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-1);
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  white-space: pre-wrap;
  word-break: break-word;
}

.if-details {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.if-detail-row {
  margin: 0 !important;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.if-detail-row strong {
  color: var(--vp-c-text-1);
  margin-right: 4px;
}

.if-detail-row :deep(code) {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-1);
}

.if-copy-block {
  border-radius: 10px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  overflow: hidden;
}

.if-copy-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--vp-c-divider);
}

.if-copy-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--vp-c-text-3);
}

.if-copy-btn {
  padding: 3px 10px;
  border-radius: 6px;
  border: 1px solid var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  transition: filter 0.14s ease, background-color 0.14s ease;
}

.if-copy-btn:hover {
  filter: brightness(1.08);
}

.if-copy-btn.copied {
  color: #06131c;
  background: var(--gabz-mint);
  border-color: var(--gabz-mint);
}

.if-copy-code {
  margin: 0 !important;
  padding: 10px 12px !important;
  overflow-x: auto;
  background: transparent !important;
  border: none !important;
}

.if-copy-code code {
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-1);
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
}

.if-matched-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  padding-top: 4px;
  border-top: 1px dashed var(--vp-c-divider);
}

.if-matched-label {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.if-matched-term {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
}

.if-empty {
  padding: 20px;
  border-radius: 12px;
  background: var(--gabz-card-bg);
  border: 1px solid var(--gabz-card-border);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

.if-empty p {
  margin: 0 !important;
}

.if-empty-btn {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--gabz-mint-border);
  background: var(--gabz-mint-soft);
  color: var(--gabz-mint);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}

.if-empty-btn:hover {
  filter: brightness(1.08);
}

/* Light-mode contrast refinements for crash/vehicle badges */
:root:not(.dark) .if-cat-crash,
:root:not(.dark) .if-sev-critical {
  color: #dc2626;
}

:root:not(.dark) .if-cat-veh {
  color: #0284c7;
}
</style>

import { defineConfig } from 'vitepress'

const siteTitle = 'Gabz Docs'
const siteUrl = 'https://justbluedolphin.github.io/gabz-docs'
const siteDescription =
  'Interactive Los Santos MLO map, visual 151-vehicle showroom, auto-dependency server.cfg builder, dealership exports, and verified FiveM fixes for Gabz MLOs & Vehicles.'
const ogImage = `${siteUrl}/og-image.png`

export default defineConfig({
  title: siteTitle,
  description: siteDescription,
  base: '/gabz-docs/', // must match the GitHub repo name
  cleanUrls: true,
  lastUpdated: true,
  appearance: 'dark',
  sitemap: {
    hostname: `${siteUrl}/`
  },
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/gabz-docs/favicon.png' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap'
      }
    ],
    ['meta', { name: 'theme-color', content: '#19f5b2' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: siteTitle }],
    ['meta', { property: 'og:image', content: ogImage }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: ogImage }]
  ],
  transformHead({ pageData }) {
    const cleanPath = pageData.relativePath
      .replace(/(^|\/)index\.md$/, '$1')
      .replace(/\.md$/, '')
    const canonical = `${siteUrl}/${cleanPath}`.replace(/\/+$/, cleanPath ? '' : '/')
    const pageTitle = pageData.title ? `${pageData.title} | ${siteTitle}` : `${siteTitle} — MLOs & Vehicles`
    const pageDesc = pageData.description || siteDescription
    return [
      ['link', { rel: 'canonical', href: canonical }],
      ['meta', { property: 'og:url', content: canonical }],
      ['meta', { property: 'og:title', content: pageTitle }],
      ['meta', { property: 'og:description', content: pageDesc }],
      ['meta', { name: 'twitter:title', content: pageTitle }],
      ['meta', { name: 'twitter:description', content: pageDesc }]
    ]
  },
  themeConfig: {
    logo: '/images/gabz-icon.png',
    siteTitle: 'Gabz Docs',
    nav: [
      { text: 'How to Install', link: '/getting-started' },
      {
        text: 'MLOs',
        activeMatch: '^/mlos/',
        items: [
          { text: '1. Overview', link: '/mlos/' },
          { text: '2. How to Install MLOs', link: '/mlos/install' },
          { text: '3. server.cfg Builder', link: '/mlos/server-cfg' },
          { text: '4. PDM / Bob74 IPL Fix', link: '/mlos/pdm-bob74-fix' },
          { text: '5. Door Locks (nui & ox)', link: '/mlos/doorlocks' },
          { text: 'Interactive MLO Map', link: '/mlos/map' },
          { text: 'All 70 MLOs', link: '/mlos/list' },
          { text: 'MLO Conflicts', link: '/mlos/conflicts' }
        ]
      },
      {
        text: 'Vehicles',
        activeMatch: '^/vehicles/',
        items: [
          { text: '1. Overview', link: '/vehicles/' },
          { text: '2. How to Install Vehicles', link: '/vehicles/install' },
          { text: '3. Framework Exporter', link: '/vehicles/dealership' },
          { text: 'Showroom & Spawn Codes', link: '/vehicles/spawn-codes' },
          { text: 'Add-on Liveries', link: '/vehicles/liveries' }
        ]
      },
      { text: 'Issues', link: '/issues/', activeMatch: '^/issues/' },
      { text: 'Gabz Tebex', link: 'https://fivem.gabzv.com/category/subscription' }
    ],
    sidebar: {
      '/getting-started': [
        {
          text: 'How to Install',
          items: [
            { text: 'Full Install Guide (MLOs + Vehicles)', link: '/getting-started' },
            { text: 'Install Gabz MLOs', link: '/mlos/install' },
            { text: 'Install Gabz Vehicles', link: '/vehicles/install' }
          ]
        },
        {
          text: 'Configure & Verify',
          items: [
            { text: 'server.cfg Builder', link: '/mlos/server-cfg' },
            { text: 'PDM / Bob74 IPL Fix', link: '/mlos/pdm-bob74-fix' },
            { text: 'Framework Exporter', link: '/vehicles/dealership' },
            { text: 'Interactive MLO Map', link: '/mlos/map' },
            { text: 'Vehicle Showroom', link: '/vehicles/spawn-codes' },
            { text: 'Error & Crash Finder', link: '/issues/' }
          ]
        }
      ],
      '/mlos/': [
        {
          text: '1. Setup & Configuration',
          items: [
            { text: 'Overview', link: '/mlos/' },
            { text: 'How to Install & Update', link: '/mlos/install' },
            { text: 'server.cfg Builder', link: '/mlos/server-cfg' },
            { text: 'PDM / Bob74 IPL Fix', link: '/mlos/pdm-bob74-fix' },
            { text: 'Door Locks', link: '/mlos/doorlocks' }
          ]
        },
        {
          text: '2. Browse & Troubleshoot',
          items: [
            { text: 'Interactive Map', link: '/mlos/map' },
            { text: 'All 70 MLOs', link: '/mlos/list' },
            { text: 'MLO Conflicts', link: '/mlos/conflicts' },
            { text: 'Common Issues ↗', link: '/issues/' }
          ]
        }
      ],
      '/vehicles/': [
        {
          text: '1. Setup & Dealerships',
          items: [
            { text: 'Overview', link: '/vehicles/' },
            { text: 'How to Install & Update', link: '/vehicles/install' },
            { text: 'Framework Setup & Exporter', link: '/vehicles/dealership' }
          ]
        },
        {
          text: '2. Browse & Customize',
          items: [
            { text: 'Showroom & Spawn Codes', link: '/vehicles/spawn-codes' },
            { text: 'Add-on Liveries', link: '/vehicles/liveries' },
            { text: 'Vehicle Issues ↗', link: '/issues/vehicles' }
          ]
        }
      ],
      '/issues/': [
        {
          text: 'Troubleshooting',
          items: [
            { text: 'Error & Crash Finder', link: '/issues/' }
          ]
        },
        {
          text: 'Crashes & Server Console',
          items: [
            { text: 'Game Crashes', link: '/issues/game-crashes' },
            { text: 'Pool Size Calculator', link: '/issues/pool-sizes' },
            { text: 'Server Console Errors', link: '/issues/server-errors' }
          ]
        },
        {
          text: 'MLOs & Vehicles',
          items: [
            { text: 'Vehicle Issues', link: '/issues/vehicles' },
            { text: 'Livery Troubleshooting ↗', link: '/vehicles/liveries#troubleshooting' },
            { text: 'PDM / Bob74 IPL Fix ↗', link: '/mlos/pdm-bob74-fix' },
            { text: 'MLO Conflicts ↗', link: '/mlos/conflicts' }
          ]
        }
      ]
    },
    search: {
      provider: 'local',
      options: {
        detailedView: true
      }
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/JustBlueDolphin/gabz-docs' }],
    editLink: {
      pattern: 'https://github.com/JustBlueDolphin/gabz-docs/edit/main/docs/:path',
      text: 'Edit this page on GitHub'
    },
    footer: {
      message: 'Community documentation for Gabz MLOs & Vehicles · Official store at <a href="https://fivem.gabzv.com/" target="_blank" rel="noopener">fivem.gabzv.com</a>',
      copyright: 'Built with VitePress · Preview live in FiveM: connect showcase.gabzv.com'
    }
  }
})

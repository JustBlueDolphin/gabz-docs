import { defineConfig } from 'vitepress'

const siteTitle = 'Gabz Docs'
const siteDescription =
  'Install guides, server.cfg load order, spawn codes, dealership files and troubleshooting for Gabz FiveM packs.'

export default defineConfig({
  title: siteTitle,
  description: siteDescription,
  base: '/gabz-docs/', // must match the GitHub repo name
  cleanUrls: true,
  lastUpdated: true,
  sitemap: {
    hostname: 'https://justbluedolphin.github.io/gabz-docs/'
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/gabz-docs/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#0284c7' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: siteTitle }],
    ['meta', { property: 'og:title', content: `${siteTitle} — MLOs & Vehicles` }],
    ['meta', { property: 'og:description', content: siteDescription }],
    ['meta', { name: 'twitter:card', content: 'summary' }]
  ],
  themeConfig: {
    logo: '/favicon.svg',
    nav: [
      { text: 'Home', link: '/' },
      { text: 'MLOs', link: '/mlos/' },
      { text: 'Map', link: '/mlos/map' },
      { text: 'Vehicles', link: '/vehicles/' },
      { text: 'Common Issues', link: '/issues/' },
      { text: 'Tebex Store', link: 'https://gabzv.com' }
    ],
    sidebar: {
      '/mlos/': [
        {
          text: 'MLOs',
          items: [
            { text: 'Overview', link: '/mlos/' },
            { text: 'Interactive Map', link: '/mlos/map' },
            { text: 'Install & Update', link: '/mlos/install' },
            { text: 'server.cfg Order', link: '/mlos/server-cfg' },
            { text: 'All MLOs', link: '/mlos/list' },
            { text: 'Door Locks', link: '/mlos/doorlocks' },
            { text: 'PDM / Bob74 IPL Fix', link: '/mlos/pdm-bob74-fix' },
            { text: 'MLO Conflicts', link: '/mlos/conflicts' }
          ]
        }
      ],
      '/issues/': [
        {
          text: 'Common Issues',
          items: [
            { text: 'Quick Finder', link: '/issues/' }
          ]
        },
        {
          text: 'General',
          items: [
            { text: 'Game Crashes', link: '/issues/game-crashes' },
            { text: 'Pool Sizes', link: '/issues/pool-sizes' },
            { text: 'Server Errors', link: '/issues/server-errors' }
          ]
        },
        {
          text: 'Vehicles',
          items: [
            { text: 'Vehicle Issues', link: '/issues/vehicles' },
            { text: 'Livery Problems ↗', link: '/vehicles/liveries#troubleshooting' }
          ]
        },
        {
          text: 'MLOs',
          items: [
            { text: 'MLO Conflicts ↗', link: '/mlos/conflicts' },
            { text: 'PDM / Bob74 IPL Fix ↗', link: '/mlos/pdm-bob74-fix' }
          ]
        }
      ],
      '/vehicles/': [
        {
          text: 'Vehicles',
          items: [
            { text: 'Overview', link: '/vehicles/' },
            { text: 'Spawn Codes', link: '/vehicles/spawn-codes' },
            { text: 'Framework Setup', link: '/vehicles/dealership' },
            { text: 'Add-on Liveries', link: '/vehicles/liveries' }
          ]
        }
      ]
    },
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/JustBlueDolphin/gabz-docs' }],
    editLink: {
      pattern: 'https://github.com/JustBlueDolphin/gabz-docs/edit/main/docs/:path',
      text: 'Edit this page on GitHub'
    },
    footer: { message: 'Built with VitePress' }
  }
})

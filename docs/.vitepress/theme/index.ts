import DefaultTheme from 'vitepress/theme'
import TableFilter from './components/TableFilter.vue'
import DownloadLink from './components/DownloadLink.vue'
import MloMap from './components/MloMap.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('TableFilter', TableFilter)
    app.component('DownloadLink', DownloadLink)
    app.component('MloMap', MloMap)
  }
}

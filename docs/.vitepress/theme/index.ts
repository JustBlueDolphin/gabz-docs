import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import TableFilter from './components/TableFilter.vue'
import DownloadLink from './components/DownloadLink.vue'
import MloMap from './components/MloMap.vue'
import ShowcaseBanner from './components/ShowcaseBanner.vue'
import ServerCfgBuilder from './components/ServerCfgBuilder.vue'
import PoolCalculator from './components/PoolCalculator.vue'
import VehicleGallery from './components/VehicleGallery.vue'
import DealershipGenerator from './components/DealershipGenerator.vue'
import IssueFinder from './components/IssueFinder.vue'
import HomeShowcase from './components/HomeShowcase.vue'
import InstallPathPicker from './components/InstallPathPicker.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('TableFilter', TableFilter)
    app.component('DownloadLink', DownloadLink)
    app.component('MloMap', MloMap)
    app.component('ShowcaseBanner', ShowcaseBanner)
    app.component('ServerCfgBuilder', ServerCfgBuilder)
    app.component('PoolCalculator', PoolCalculator)
    app.component('VehicleGallery', VehicleGallery)
    app.component('DealershipGenerator', DealershipGenerator)
    app.component('IssueFinder', IssueFinder)
    app.component('HomeShowcase', HomeShowcase)
    app.component('InstallPathPicker', InstallPathPicker)
  }
}

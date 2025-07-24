import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createHead } from '@vueuse/head'
import App from './App.vue'
import router from './router'

// Import CoreUI styles
import '@coreui/coreui/dist/css/coreui.min.css'
import 'bootstrap/dist/css/bootstrap.min.css'

// Import Bootstrap JavaScript
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

// Import CoreUI Icons
import '@coreui/icons/css/free.min.css'
import { iconsSet as icons } from './assets/icons'

// Import animations
import 'animate.css'
import AOS from 'aos'
import 'aos/dist/aos.css'

// Import Perfect Scrollbar
import PerfectScrollbar from 'perfect-scrollbar'
import 'perfect-scrollbar/css/perfect-scrollbar.css'

// Import FontAwesome
import '@fortawesome/fontawesome-free/css/all.min.css'

// Import notification libraries
import { Notyf } from 'notyf'
import 'notyf/notyf.min.css'

// Import plugins
// import { authPlugin } from './plugins/auth' // Temporarily disabled
// import { apiPlugin } from './plugins/api' // Temporarily disabled
// import { socketPlugin } from './plugins/socket' // Temporarily disabled
// import { notificationPlugin } from './plugins/notifications' // Temporarily disabled
import i18nPlugin, { initializeLanguage } from './plugins/i18n'
import themePlugin from './plugins/theme'

// Create Vue app
const app = createApp(App)

// Create Pinia store
const pinia = createPinia()

// Create head manager
const head = createHead()

// Use plugins
app.use(pinia)
app.use(router)
app.use(head)

// Provide icons globally
app.provide('icons', icons)

// Install custom plugins
app.use(i18nPlugin)
app.use(themePlugin)
// app.use(authPlugin) // Temporarily disabled
// app.use(apiPlugin) // Temporarily disabled
// app.use(socketPlugin) // Temporarily disabled
// app.use(notificationPlugin) // Temporarily disabled

// Register CoreUI components globally for seamless Vuxy migration
import {
  VuxyFormButton,
  VuxyFormInput,
  VuxyFormSelect,
  VuxyFormCheckbox,
  VuxyFormTextarea,
  VuxyFormRadio
} from '@/components/coreui'

app.component('VuxyFormButton', VuxyFormButton)
app.component('VuxyFormInput', VuxyFormInput)
app.component('VuxyFormSelect', VuxyFormSelect)
app.component('VuxyFormCheckbox', VuxyFormCheckbox)
app.component('VuxyFormTextarea', VuxyFormTextarea)
app.component('VuxyFormRadio', VuxyFormRadio)

// Global properties
app.config.globalProperties.$aos = AOS
app.config.globalProperties.$perfectScrollbar = PerfectScrollbar
app.config.globalProperties.$notyf = new Notyf({
  duration: 4000,
  position: {
    x: 'right',
    y: 'top'
  },
  types: [
    {
      type: 'success',
      background: '#28a745',
      icon: {
        className: 'fas fa-check',
        tagName: 'i',
        color: 'white'
      }
    },
    {
      type: 'error',
      background: '#dc3545',
      icon: {
        className: 'fas fa-times',
        tagName: 'i',
        color: 'white'
      }
    },
    {
      type: 'warning',
      background: '#ffc107',
      icon: {
        className: 'fas fa-exclamation-triangle',
        tagName: 'i',
        color: 'white'
      }
    },
    {
      type: 'info',
      background: '#17a2b8',
      icon: {
        className: 'fas fa-info-circle',
        tagName: 'i',
        color: 'white'
      }
    }
  ]
})

// Initialize AOS
AOS.init({
  duration: 800,
  easing: 'ease-in-out',
  once: true,
  mirror: false
})

// Initialize language and theme
initializeLanguage()

// Mount the app
app.mount('#app')

// Add loaded class after Vue mounts
setTimeout(() => {
  const appElement = document.getElementById('app')
  if (appElement) {
    appElement.classList.add('loaded')
    // App loaded successfully
  }
}, 100)

// Development helpers
if (import.meta.env.DEV) {
  // Development mode configuration loaded
  // API Base URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
  // Socket URL: import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
}

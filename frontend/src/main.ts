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

// Debug logging
console.log('🔍 Main.ts - Starting Vue app initialization')
console.log('🔍 Main.ts - Router imported:', router)

// Create Vue app
const app = createApp(App)
console.log('🔍 Main.ts - Vue app created')

// Create Pinia store
const pinia = createPinia()
console.log('🔍 Main.ts - Pinia store created')

// Create head manager
const head = createHead()
console.log('🔍 Main.ts - Head manager created')

// Use plugins
app.use(pinia)
console.log('🔍 Main.ts - Pinia installed')
app.use(router)
console.log('🔍 Main.ts - Router installed')
app.use(head)
console.log('🔍 Main.ts - Head manager installed')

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
console.log('🔍 Main.ts - Mounting Vue app to #app')
app.mount('#app')
console.log('🔍 Main.ts - Vue app mounted successfully')

// Add loaded class after Vue mounts
setTimeout(() => {
  const appElement = document.getElementById('app')
  if (appElement) {
    appElement.classList.add('loaded')
    console.log('🔍 Main.ts - App loaded class added successfully')
  } else {
    console.error('❌ Main.ts - Could not find #app element')
  }
}, 100)

// Development helpers
if (import.meta.env.DEV) {
  // Development mode configuration loaded
  // API Base URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
  // Socket URL: import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
}



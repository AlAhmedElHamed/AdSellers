<template>
  <div id="app" class="layout-wrapper layout-content-navbar">
    <div class="layout-container">
      <!-- Loading overlay -->
      <div v-if="isLoading" class="loading-overlay">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </div>

      <!-- Main content -->
      <router-view v-slot="{ Component, route }">
        <transition
          :name="route.meta.transition || 'fade'"
          mode="out-in"
          appear
        >
          <component :is="Component" :key="route.path" />
        </transition>
      </router-view>
    </div>

    <!-- Toast notifications container -->
    <div id="toast-container" class="toast-container position-fixed top-0 end-0 p-3"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
// Note: Store imports commented out until stores are implemented
// import { useAuthStore } from '@/stores/auth'
// import { useAppStore } from '@/stores/app'
// import { useSocketStore } from '@/stores/socket'

// Get route for watching
const route = useRoute()

// Stores (commented out until implemented)
// const authStore = useAuthStore()
// const appStore = useAppStore()
// const socketStore = useSocketStore()

// Computed
const isLoading = computed(() => false) // Temporary until store is implemented

// Lifecycle
onMounted(async () => {
  try {
    // Initialize theme
    initializeTheme()
    
    // Initialize perfect scrollbar (commented out until PerfectScrollbar is available)
    // initializePerfectScrollbar()
    
  } catch (error) {
    console.error('App initialization error:', error)
  }
})

onUnmounted(() => {
  // Cleanup will be implemented when stores are available
})

// Methods
const initializeTheme = () => {
  // Get saved theme or default to light
  const savedTheme = localStorage.getItem('theme') || 'light'
  document.documentElement.setAttribute('data-theme', savedTheme)
  
  // Apply theme class to body
  document.body.className = `theme-${savedTheme}`
}

const initializePerfectScrollbar = () => {
  // Initialize perfect scrollbar for main content areas
  // This will be implemented when PerfectScrollbar is available
  console.log('PerfectScrollbar initialization placeholder')
}

// Watch for route changes to update page title
watch(
  () => route.meta?.title,
  (title) => {
    if (title) {
      document.title = `${title} - AdSellers`
    } else {
      document.title = 'AdSellers - AI-Powered Lead Generation'
    }
  },
  { immediate: true }
)

// Watch for authentication changes (commented out until stores are implemented)
// watch(
//   () => authStore.isAuthenticated,
//   (isAuthenticated) => {
//     if (isAuthenticated) {
//       socketStore.connect()
//     } else {
//       socketStore.disconnect()
//     }
//   }
// )
</script>

<style lang="scss">
// Import Tailwind CSS
@import 'tailwindcss/base';
@import 'tailwindcss/components';
@import 'tailwindcss/utilities';

// Global app styles
#app {
  min-height: 100vh;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

// Loading overlay
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  
  .spinner-border {
    width: 3rem;
    height: 3rem;
  }
}

// Transitions
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-left-enter-active,
.slide-left-leave-active {
  transition: all 0.3s ease;
}

.slide-left-enter-from {
  transform: translateX(30px);
  opacity: 0;
}

.slide-left-leave-to {
  transform: translateX(-30px);
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from {
  transform: translateY(30px);
  opacity: 0;
}

.slide-up-leave-to {
  transform: translateY(-30px);
  opacity: 0;
}

// Custom scrollbar
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

// Theme variables
:root {
  --primary-color: #696cff;
  --secondary-color: #8592a3;
  --success-color: #71dd37;
  --info-color: #03c3ec;
  --warning-color: #ffab00;
  --danger-color: #ff3e1d;
  --light-color: #fcfdfd;
  --dark-color: #233446;
}

[data-theme="dark"] {
  --primary-color: #696cff;
  --secondary-color: #8592a3;
  --success-color: #71dd37;
  --info-color: #03c3ec;
  --warning-color: #ffab00;
  --danger-color: #ff3e1d;
  --light-color: #2b2c40;
  --dark-color: #161625;
}

// Utility classes
.cursor-pointer {
  cursor: pointer;
}

.user-select-none {
  user-select: none;
}

.text-truncate-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.text-truncate-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

// Animation classes
.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: .5;
  }
}

.animate-bounce {
  animation: bounce 1s infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(-25%);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  50% {
    transform: none;
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
}

// Responsive utilities
@media (max-width: 768px) {
  .mobile-hidden {
    display: none !important;
  }
}

@media (min-width: 769px) {
  .desktop-hidden {
    display: none !important;
  }
}
</style>

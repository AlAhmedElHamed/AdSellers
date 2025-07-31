<template>
  <div class="dynamic-nav-menu">
    <!-- Mobile Menu Toggle -->
    <button 
      v-if="isMobile" 
      @click="toggleMobileMenu"
      class="mobile-menu-toggle"
      :class="{ 'active': mobileMenuOpen }"
    >
      <span class="hamburger-line"></span>
      <span class="hamburger-line"></span>
      <span class="hamburger-line"></span>
    </button>

    <!-- Navigation Overlay (Mobile) -->
    <div 
      v-if="isMobile && mobileMenuOpen" 
      class="nav-overlay"
      @click="closeMobileMenu"
    ></div>

    <!-- Navigation Sidebar -->
    <aside 
      class="nav-sidebar"
      :class="{ 
        'mobile-open': mobileMenuOpen,
        'collapsed': isCollapsed && !isMobile
      }"
    >
      <!-- Logo/Brand Section -->
      <div class="nav-header">
        <router-link to="/" class="brand-link">
          <img 
            src="/logo.svg" 
            alt="AdSellers" 
            class="brand-logo"
            :class="{ 'collapsed': isCollapsed }"
          >
          <span v-if="!isCollapsed" class="brand-text">AdSellers</span>
        </router-link>
        
        <!-- Collapse Toggle (Desktop) -->
        <button 
          v-if="!isMobile"
          @click="toggleCollapse"
          class="collapse-toggle"
        >
          <i class="fas fa-angle-left" :class="{ 'rotated': isCollapsed }"></i>
        </button>
      </div>

      <!-- Role-Based Navigation Content -->
      <div class="nav-content">
        <RoleBasedNavigation :collapsed="isCollapsed" />
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import RoleBasedNavigation from './RoleBasedNavigation.vue'

interface Props {
  defaultCollapsed?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  defaultCollapsed: false
})

const authStore = useAuthStore()
const isCollapsed = ref(props.defaultCollapsed)
const mobileMenuOpen = ref(false)
const windowWidth = ref(window.innerWidth)

// Responsive breakpoint
const isMobile = computed(() => windowWidth.value < 768)

// Window resize handler
const handleResize = () => {
  windowWidth.value = window.innerWidth
  
  // Auto-close mobile menu on desktop
  if (!isMobile.value && mobileMenuOpen.value) {
    mobileMenuOpen.value = false
  }
}

// Navigation controls
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
  // Save preference to localStorage
  localStorage.setItem('nav-collapsed', isCollapsed.value.toString())
}

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

const closeMobileMenu = () => {
  mobileMenuOpen.value = false
}

// Load saved collapse preference
onMounted(() => {
  const savedCollapsed = localStorage.getItem('nav-collapsed')
  if (savedCollapsed !== null) {
    isCollapsed.value = savedCollapsed === 'true'
  }
  
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

// Expose methods for parent components
defineExpose({
  toggleCollapse,
  closeMobileMenu,
  isCollapsed: computed(() => isCollapsed.value),
  isMobileMenuOpen: computed(() => mobileMenuOpen.value)
})
</script>

<style scoped>
.dynamic-nav-menu {
  @apply relative;
}

/* Mobile Menu Toggle */
.mobile-menu-toggle {
  @apply fixed top-4 left-4 z-50 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700;
  @apply flex flex-col justify-center items-center w-10 h-10 space-y-1;
  @apply transition-all duration-300 ease-in-out;
}

.mobile-menu-toggle:hover {
  @apply bg-gray-50 dark:bg-gray-700;
}

.hamburger-line {
  @apply w-5 h-0.5 bg-gray-600 dark:bg-gray-300 transition-all duration-300 ease-in-out;
}

.mobile-menu-toggle.active .hamburger-line:nth-child(1) {
  @apply transform rotate-45 translate-y-1.5;
}

.mobile-menu-toggle.active .hamburger-line:nth-child(2) {
  @apply opacity-0;
}

.mobile-menu-toggle.active .hamburger-line:nth-child(3) {
  @apply transform -rotate-45 -translate-y-1.5;
}

/* Navigation Overlay */
.nav-overlay {
  @apply fixed inset-0 bg-black bg-opacity-50 z-40;
  @apply transition-opacity duration-300 ease-in-out;
}

/* Navigation Sidebar */
.nav-sidebar {
  @apply fixed left-0 top-0 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700;
  @apply transition-all duration-300 ease-in-out z-50;
  width: 280px;
}

/* Desktop Collapsed State */
.nav-sidebar.collapsed {
  width: 64px;
}

/* Mobile States */
@media (max-width: 767px) {
  .nav-sidebar {
    @apply transform -translate-x-full;
    width: 280px;
  }
  
  .nav-sidebar.mobile-open {
    @apply transform translate-x-0;
  }
}

/* Desktop States */
@media (min-width: 768px) {
  .nav-sidebar {
    @apply relative transform translate-x-0;
  }
}

/* Navigation Header */
.nav-header {
  @apply flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700;
  @apply bg-white dark:bg-gray-800;
}

.brand-link {
  @apply flex items-center space-x-3 text-decoration-none;
}

.brand-logo {
  @apply w-8 h-8 transition-all duration-300;
}

.brand-logo.collapsed {
  @apply w-6 h-6;
}

.brand-text {
  @apply text-xl font-bold text-gray-900 dark:text-white;
  @apply transition-opacity duration-300;
}

.collapse-toggle {
  @apply p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700;
  @apply text-gray-500 dark:text-gray-400 transition-all duration-300;
}

.collapse-toggle i.rotated {
  @apply transform rotate-180;
}

/* Navigation Content */
.nav-content {
  @apply flex-1 overflow-hidden;
}

/* Responsive adjustments */
@media (max-width: 1024px) {
  .nav-sidebar:not(.mobile-open) {
    width: 64px;
  }
  
  .nav-sidebar:not(.mobile-open) .brand-text {
    @apply hidden;
  }
}

/* Animation classes */
.nav-enter-active,
.nav-leave-active {
  @apply transition-transform duration-300 ease-in-out;
}

.nav-enter-from,
.nav-leave-to {
  @apply transform -translate-x-full;
}

/* Focus styles for accessibility */
.mobile-menu-toggle:focus,
.collapse-toggle:focus,
.brand-link:focus {
  @apply outline-none ring-2 ring-blue-500 ring-offset-2 ring-offset-white dark:ring-offset-gray-800;
}

/* Dark mode adjustments */
@media (prefers-color-scheme: dark) {
  .nav-sidebar {
    @apply shadow-xl;
  }
}
</style>



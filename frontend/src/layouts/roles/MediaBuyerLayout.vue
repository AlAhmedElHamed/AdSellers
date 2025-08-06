<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <MediaBuyerHeader 
      :sidebar-collapsed="sidebarCollapsed"
      @toggle-sidebar="toggleSidebar"
    />

    <!-- Sidebar -->
    <MediaBuyerSidebar 
      :collapsed="sidebarCollapsed"
      :mobile-hidden="mobileSidebarHidden"
      @toggle="toggleSidebar"
      @close="closeMobileSidebar"
      @navigate="handleNavigation"
    />

    <!-- Main Content -->
    <main 
      class="transition-all duration-300"
      :class="{
        'ml-64': !sidebarCollapsed,
        'ml-16': sidebarCollapsed
      }"
    >
      <!-- Breadcrumb -->
      <MediaBuyerBreadcrumb class="pt-20 px-6" />
      
      <!-- Page Content -->
      <div class="p-6">
        <router-view />
      </div>
    </main>

    <!-- Footer -->
    <MediaBuyerFooter 
      class="transition-all duration-300"
      :class="{
        'ml-64': !sidebarCollapsed,
        'ml-16': sidebarCollapsed
      }"
    />

    <!-- Mobile Sidebar Overlay -->
    <div 
      v-if="!mobileSidebarHidden"
      class="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
      @click="closeMobileSidebar"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useSidebar } from '@/composables/useSidebar'
import type { NavigationItem } from '@/types/navigation'

// Components
import MediaBuyerHeader from '@/components/navigation/MediaBuyerHeader.vue'
import MediaBuyerSidebar from '@/components/navigation/NavigationMediaBuyerSidebar.vue'
import MediaBuyerBreadcrumb from '@/components/navigation/MediaBuyerBreadcrumb.vue'
import MediaBuyerFooter from '@/components/navigation/MediaBuyerFooter.vue'

// Sidebar state management
const { 
  collapsed: sidebarCollapsed, 
  toggle: toggleSidebar,
  collapse: collapseSidebar,
  expand: expandSidebar
} = useSidebar('media_buyer')

// Mobile sidebar state
const mobileSidebarHidden = ref(true)

// Handle mobile sidebar
const closeMobileSidebar = () => {
  mobileSidebarHidden.value = true
}

// Handle navigation
const handleNavigation = (item: NavigationItem) => {
  // Close mobile sidebar on navigation
  if (window.innerWidth < 1024) {
    closeMobileSidebar()
  }
}

// Handle responsive behavior
const handleResize = () => {
  if (window.innerWidth < 1024) {
    collapseSidebar()
    mobileSidebarHidden.value = true
  } else {
    mobileSidebarHidden.value = true
  }
}

// Lifecycle
onMounted(() => {
  window.addEventListener('resize', handleResize)
  handleResize() // Initial check
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* Layout-specific styles */
.main-content {
  min-height: calc(100vh - 4rem);
}

/* Responsive adjustments */
@media (max-width: 1024px) {
  main {
    margin-left: 0 !important;
  }
}
</style>



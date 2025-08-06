<template>
  <div class="super-admin-layout min-h-screen bg-gray-50">
    <!-- Header -->
    <SuperAdminHeader />
    
    <!-- Main Content Area -->
    <div class="flex">
      <!-- Sidebar -->
      <SuperAdminSidebar 
        :collapsed="sidebarCollapsed"
        @toggle="toggleSidebar"
      />
      
      <!-- Main Content -->
      <main 
        class="flex-1 transition-all duration-300"
        :class="{
          'ml-64': !sidebarCollapsed,
          'ml-16': sidebarCollapsed
        }"
      >
        <div class="p-6">
          <!-- Breadcrumb -->
          <SuperAdminBreadcrumb class="mb-4" />
          
          <!-- Page Content -->
          <div class="bg-white rounded-lg shadow-sm">
            <router-view />
          </div>
        </div>
      </main>
    </div>
    
    <!-- Footer -->
    <SuperAdminFooter />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useSidebar } from '@/composables/useSidebar'
import SuperAdminHeader from '@/components/navigation/NavigationSuperAdminHeader.vue'
import SuperAdminSidebar from '@/components/navigation/SuperAdminSidebar.vue'
import SuperAdminBreadcrumb from '@/components/navigation/SuperAdminBreadcrumb.vue'
import SuperAdminFooter from '@/components/navigation/SuperAdminFooter.vue'

// Sidebar state management
const { collapsed: sidebarCollapsed, toggle: toggleSidebar } = useSidebar('super_admin')
</script>

<style scoped>
.super-admin-layout {
  /* Custom styles for Super Admin layout */
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .super-admin-layout main {
    margin-left: 0 !important;
  }
}
</style>



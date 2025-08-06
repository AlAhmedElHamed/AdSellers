<template>
  <div class="super-admin-dashboard-container">
    <!-- Navigation Tabs -->
    <div class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 mb-6">
      <div class="container mx-auto px-4">
        <nav class="flex space-x-8 overflow-x-auto" aria-label="Dashboard Sections">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            class="py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors"
            :class="[
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-500 dark:text-indigo-500'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600'
            ]"
            :aria-current="activeTab === tab.id ? 'page' : undefined"
          >
            <i :class="[tab.icon, 'mr-2']"></i>
            {{ tab.name }}
          </button>
        </nav>
      </div>
    </div>

    <!-- Dashboard Content -->
    <div class="container mx-auto px-4">
      <!-- Overview Tab -->
      <div v-if="activeTab === 'overview'" class="animate-fadeIn">
        <SystemOverview />
      </div>

      <!-- User Management Tab -->
      <div v-else-if="activeTab === 'users'" class="animate-fadeIn">
        <UserManagement />
      </div>

      <!-- Billing & Revenue Tab -->
      <div v-else-if="activeTab === 'billing'" class="animate-fadeIn">
        <BillingRevenue />
      </div>

      <!-- Security & Compliance Tab -->
      <div v-else-if="activeTab === 'security'" class="animate-fadeIn">
        <SecurityCompliance />
      </div>

      <!-- System Configuration Tab -->
      <div v-else-if="activeTab === 'configuration'" class="animate-fadeIn">
        <SystemConfiguration />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, provide } from 'vue'
import { useDashboardData } from '@/composables/useDashboardData'
import SystemOverview from './SystemOverview.vue'
import UserManagement from './UserManagement.vue'
import BillingRevenue from './BillingRevenue.vue'
import SecurityCompliance from './SecurityCompliance.vue'
import SystemConfiguration from './SystemConfiguration.vue'

// Initialize dashboard data with role-specific options
const dashboardData = useDashboardData({
  role: 'super_admin',
  autoRefresh: true,
  enableRealtime: true
})

// Provide dashboard data to child components
provide('dashboardData', dashboardData)

// Tab navigation
const activeTab = ref('overview')

const tabs = [
  { id: 'overview', name: 'System Overview', icon: 'fas fa-tachometer-alt' },
  { id: 'users', name: 'User Management', icon: 'fas fa-users' },
  { id: 'billing', name: 'Billing & Revenue', icon: 'fas fa-money-bill-wave' },
  { id: 'security', name: 'Security & Compliance', icon: 'fas fa-shield-alt' },
  { id: 'configuration', name: 'System Configuration', icon: 'fas fa-cogs' }
]

// Lifecycle hooks
onMounted(() => {
  // Initialize dashboard data on component mount
  dashboardData.refreshData()
})
</script>

<style scoped>
.animate-fadeIn {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>

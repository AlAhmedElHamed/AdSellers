<template>
  <div class="super-admin-dashboard">
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white">
        Super Admin Dashboard
      </h1>
      <p class="text-gray-600 dark:text-gray-400 mt-2">
        System-wide administration and monitoring
      </p>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <MetricCard
        title="Total Users"
        :value="stats.totalUsers"
        icon="fas fa-users"
        color="blue"
        :loading="isLoading"
      />
      <MetricCard
        title="Active Teams"
        :value="stats.activeTeams"
        icon="fas fa-users-cog"
        color="green"
        :loading="isLoading"
      />
      <MetricCard
        title="System Health"
        :value="stats.systemHealth + '%'"
        icon="fas fa-heartbeat"
        color="red"
        :loading="isLoading"
      />
      <MetricCard
        title="Revenue"
        :value="formatCurrency(stats.totalRevenue)"
        icon="fas fa-dollar-sign"
        color="purple"
        :loading="isLoading"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <!-- System Health Monitor -->
      <div class="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-server mr-2 text-blue-500"></i>
          System Health Monitor
        </h3>
        <p class="text-gray-600 dark:text-gray-400">System monitoring dashboard coming soon...</p>
      </div>

      <!-- Recent Activities -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-clock mr-2 text-green-500"></i>
          Recent Activities
        </h3>
        <p class="text-gray-600 dark:text-gray-400">Activity feed coming soon...</p>
      </div>

      <!-- User Management -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-users-cog mr-2 text-purple-500"></i>
          User Management
        </h3>
        <p class="text-gray-600 dark:text-gray-400">User management tools coming soon...</p>
      </div>

      <!-- Financial Overview -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-chart-line mr-2 text-yellow-500"></i>
          Financial Overview
        </h3>
        <p class="text-gray-600 dark:text-gray-400">Financial analytics coming soon...</p>
      </div>

      <!-- Security Alerts -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-shield-alt mr-2 text-red-500"></i>
          Security Alerts
        </h3>
        <p class="text-gray-600 dark:text-gray-400">Security monitoring coming soon...</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDashboardData } from '@/composables/useDashboardData'
import MetricCard from '@/components/dashboard/MetricCard.vue'

// Initialize dashboard data for super admin
const {
  isLoading,
  metrics,
  roleSpecificData,
  refreshData
} = useDashboardData({
  enableRealtime: true,
  autoRefresh: true,
  refreshInterval: 30000
})

// Computed stats from API data
const stats = computed(() => {
  if (!metrics.value || !roleSpecificData.value) {
    return {
      totalUsers: 0,
      activeTeams: 0,
      systemHealth: 0,
      totalRevenue: 0
    }
  }

  const superAdminData = roleSpecificData.value
  const systemHealth = superAdminData.systemHealth
  
  return {
    totalUsers: superAdminData.userActivity?.length || 0,
    activeTeams: superAdminData.teamPerformance?.length || 0,
    systemHealth: Math.round((systemHealth?.uptime || 0) * 100),
    totalRevenue: metrics.value.totalRevenue || 0
  }
})

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}
</script>

<style scoped>
.super-admin-dashboard {
  @apply p-6;
}
</style>



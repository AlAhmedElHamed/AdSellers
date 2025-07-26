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
      <DashboardCard
        title="Total Users"
        :value="stats.totalUsers"
        icon="users"
        color="blue"
        :loading="isLoading"
      />
      <DashboardCard
        title="Active Teams"
        :value="stats.activeTeams"
        icon="user-group"
        color="green"
        :loading="isLoading"
      />
      <DashboardCard
        title="System Health"
        :value="stats.systemHealth + '%'"
        icon="heart"
        color="red"
        :loading="isLoading"
      />
      <DashboardCard
        title="Revenue"
        :value="formatCurrency(stats.totalRevenue)"
        icon="currency-dollar"
        color="purple"
        :loading="isLoading"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <!-- System Health Monitor -->
      <div class="lg:col-span-2">
        <SystemHealthCard />
      </div>

      <!-- Recent Activities -->
      <div>
        <RecentActivitiesCard />
      </div>

      <!-- User Management -->
      <div>
        <UserManagementCard />
      </div>

      <!-- Financial Overview -->
      <div>
        <FinancialOverviewCard />
      </div>

      <!-- Security Alerts -->
      <div>
        <SecurityAlertsCard />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDashboardData } from '@/composables/useDashboardData'
import DashboardCard from '@/components/dashboard/DashboardCard.vue'
import SystemHealthCard from '@/components/dashboard/SystemHealthCard.vue'
import RecentActivitiesCard from '@/components/dashboard/RecentActivitiesCard.vue'
import UserManagementCard from '@/components/dashboard/UserManagementCard.vue'
import FinancialOverviewCard from '@/components/dashboard/FinancialOverviewCard.vue'
import SecurityAlertsCard from '@/components/dashboard/SecurityAlertsCard.vue'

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

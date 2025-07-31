<template>
  <div class="agency-dashboard">
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white">
        Agency Dashboard
      </h1>
      <p class="text-gray-600 dark:text-gray-400 mt-2">
        Complete agency management and team oversight
      </p>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <MetricCard
        title="Total Revenue"
        :value="formatCurrency(stats.totalRevenue)"
        icon="fas fa-dollar-sign"
        color="green"
        :loading="isLoading"
      />
      <MetricCard
        title="Active Campaigns"
        :value="stats.activeCampaigns"
        icon="fas fa-bullhorn"
        color="blue"
        :loading="isLoading"
      />
      <MetricCard
        title="Team Members"
        :value="stats.teamMembers"
        icon="fas fa-users"
        color="purple"
        :loading="isLoading"
      />
      <MetricCard
        title="Client Accounts"
        :value="stats.clientAccounts"
        icon="fas fa-briefcase"
        color="yellow"
        :loading="isLoading"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <!-- Team Performance -->
      <div class="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-chart-line mr-2"></i>
          Team Performance
        </h3>
        <p class="text-gray-600 dark:text-gray-400">Team performance analytics coming soon...</p>
      </div>

      <!-- Financial Management -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-calculator mr-2"></i>
          Financial Management
        </h3>
        <p class="text-gray-600 dark:text-gray-400">Financial management coming soon...</p>
      </div>

      <!-- AI Intelligence Center -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-brain mr-2"></i>
          AI Intelligence Center
        </h3>
        <p class="text-gray-600 dark:text-gray-400">AI intelligence center coming soon...</p>
      </div>

      <!-- Campaign Strategy -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-chess mr-2"></i>
          Campaign Strategy
        </h3>
        <p class="text-gray-600 dark:text-gray-400">Campaign strategy planning coming soon...</p>
      </div>

      <!-- Client Management -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-handshake mr-2"></i>
          Client Management
        </h3>
        <p class="text-gray-600 dark:text-gray-400">Client management coming soon...</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDashboardData } from '@/composables/useDashboardData'
import MetricCard from '@/components/dashboard/MetricCard.vue'

const authStore = useAuthStore()

// Get current team ID for agency dashboard
const currentTeamId = computed(() => authStore.user?.teamId)

// Initialize dashboard data with team context
const {
  isLoading,
  metrics,
  roleSpecificData,
  refreshData
} = useDashboardData({
  teamId: currentTeamId.value,
  enableRealtime: true,
  autoRefresh: true,
  refreshInterval: 30000
})

// Computed stats from API data
const stats = computed(() => {
  if (!metrics.value) {
    return {
      totalRevenue: 0,
      activeCampaigns: 0,
      teamMembers: 0,
      clientAccounts: 0
    }
  }

  const agencyData = roleSpecificData.value
  
  return {
    totalRevenue: metrics.value.totalRevenue || 0,
    activeCampaigns: metrics.value.activeCampaigns || 0,
    teamMembers: agencyData?.teamMembers?.length || 0,
    clientAccounts: agencyData?.clientReports?.length || 0
  }
})

// Computed insights from metrics
const insights = computed(() => {
  if (!metrics.value) {
    return {
      profitMargin: 0,
      costPerLead: 0,
      revenuePerLead: 0
    }
  }

  const { totalRevenue, totalSpend, totalLeads } = metrics.value
  
  return {
    profitMargin: totalSpend > 0 ? (totalRevenue - totalSpend) / totalSpend : 0,
    costPerLead: totalLeads > 0 ? totalSpend / totalLeads : 0,
    revenuePerLead: totalLeads > 0 ? totalRevenue / totalLeads : 0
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

// Watch for team changes and refresh data
watch(currentTeamId, (newTeamId) => {
  if (newTeamId) {
    refreshData()
  }
})
</script>

<style scoped>
.agency-dashboard {
  @apply p-6;
}
</style>



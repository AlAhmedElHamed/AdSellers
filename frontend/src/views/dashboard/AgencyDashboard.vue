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
      <DashboardCard
        title="Total Revenue"
        :value="formatCurrency(stats.totalRevenue)"
        icon="currency-dollar"
        color="green"
        :loading="isLoading"
      />
      <DashboardCard
        title="Active Campaigns"
        :value="stats.activeCampaigns"
        icon="megaphone"
        color="blue"
        :loading="isLoading"
      />
      <DashboardCard
        title="Team Members"
        :value="stats.teamMembers"
        icon="users"
        color="purple"
        :loading="isLoading"
      />
      <DashboardCard
        title="Client Accounts"
        :value="stats.clientAccounts"
        icon="briefcase"
        color="yellow"
        :loading="isLoading"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <!-- Team Performance -->
      <div class="lg:col-span-2">
        <TeamPerformanceCard />
      </div>

      <!-- Financial Management -->
      <div>
        <FinancialManagementCard />
      </div>

      <!-- AI Intelligence Center -->
      <div>
        <AIIntelligenceCenterCard />
      </div>

      <!-- Campaign Strategy -->
      <div>
        <CampaignStrategyCard />
      </div>

      <!-- Client Management -->
      <div>
        <ClientManagementCard />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDashboardData } from '@/composables/useDashboardData'
import DashboardCard from '@/components/dashboard/DashboardCard.vue'
import TeamPerformanceCard from '@/components/dashboard/TeamPerformanceCard.vue'
import FinancialManagementCard from '@/components/dashboard/FinancialManagementCard.vue'
import AIIntelligenceCenterCard from '@/components/dashboard/AIIntelligenceCenterCard.vue'
import CampaignStrategyCard from '@/components/dashboard/CampaignStrategyCard.vue'
import ClientManagementCard from '@/components/dashboard/ClientManagementCard.vue'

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

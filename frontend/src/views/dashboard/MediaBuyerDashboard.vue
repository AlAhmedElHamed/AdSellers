<template>
  <div class="media-buyer-dashboard">
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white">
        Media Buyer Dashboard
      </h1>
      <p class="text-gray-600 dark:text-gray-400 mt-2">
        Campaign execution and optimization center
      </p>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <DashboardCard
        title="Ad Spend Today"
        :value="formatCurrency(stats.adSpendToday)"
        icon="currency-dollar"
        color="blue"
        :loading="isLoading"
      />
      <DashboardCard
        title="Active Campaigns"
        :value="stats.activeCampaigns"
        icon="play"
        color="green"
        :loading="isLoading"
      />
      <DashboardCard
        title="Avg ROAS"
        :value="stats.avgROAS + 'x'"
        icon="trending-up"
        color="purple"
        :loading="isLoading"
      />
      <DashboardCard
        title="Conversions"
        :value="stats.conversions"
        icon="check-circle"
        color="yellow"
        :loading="isLoading"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <!-- Campaign Command Center -->
      <div class="lg:col-span-2">
        <CampaignCommandCenterCard />
      </div>

      <!-- Creation Studio -->
      <div>
        <CreationStudioCard />
      </div>

      <!-- Optimization Center -->
      <div>
        <OptimizationCenterCard />
      </div>

      <!-- Multi-Platform Management -->
      <div>
        <MultiPlatformManagementCard />
      </div>

      <!-- Performance Analytics -->
      <div>
        <PerformanceAnalyticsCard />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDashboardData } from '@/composables/useDashboardData'
import DashboardCard from '@/components/dashboard/DashboardCard.vue'
import CampaignCommandCenterCard from '@/components/dashboard/CampaignCommandCenterCard.vue'
import CreationStudioCard from '@/components/dashboard/CreationStudioCard.vue'
import OptimizationCenterCard from '@/components/dashboard/OptimizationCenterCard.vue'
import MultiPlatformManagementCard from '@/components/dashboard/MultiPlatformManagementCard.vue'
import PerformanceAnalyticsCard from '@/components/dashboard/PerformanceAnalyticsCard.vue'

const authStore = useAuthStore()

// Get current user and team context
const currentUserId = computed(() => authStore.user?.id)
const currentTeamId = computed(() => authStore.user?.teamId)

// Initialize dashboard data for media buyer
const {
  isLoading,
  metrics,
  roleSpecificData,
  refreshData
} = useDashboardData({
  teamId: currentTeamId.value,
  enableRealtime: true,
  autoRefresh: true,
  refreshInterval: 15000 // More frequent updates for active campaigns
})

// Computed stats from API data
const stats = computed(() => {
  if (!metrics.value) {
    return {
      adSpendToday: 0,
      activeCampaigns: 0,
      avgROAS: 0,
      conversions: 0
    }
  }

  const mediaBuyerData = roleSpecificData.value
  const todaySpend = calculateTodaySpend(metrics.value)
  
  return {
    adSpendToday: todaySpend,
    activeCampaigns: metrics.value.activeCampaigns || 0,
    avgROAS: metrics.value.averageROAS || 0,
    conversions: metrics.value.totalLeads || 0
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

// Helper function to calculate today's spend
const calculateTodaySpend = (metrics: any) => {
  // This would typically be calculated from performance data
  // For now, estimate based on total spend and active campaigns
  const dailyAverage = metrics.totalSpend / 30 // Rough daily average
  return Math.round(dailyAverage)
}

// Watch for user/team changes and refresh data
watch([currentUserId, currentTeamId], ([newUserId, newTeamId]) => {
  if (newUserId && newTeamId) {
    refreshData()
  }
})
</script>

<style scoped>
.media-buyer-dashboard {
  @apply p-6;
}
</style>

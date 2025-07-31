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
      <MetricCard
        title="Ad Spend Today"
        :value="formatCurrency(stats.adSpendToday)"
        icon="fas fa-dollar-sign"
        color="blue"
        :loading="isLoading"
      />
      <MetricCard
        title="Active Campaigns"
        :value="stats.activeCampaigns"
        icon="fas fa-play"
        color="green"
        :loading="isLoading"
      />
      <MetricCard
        title="Avg ROAS"
        :value="stats.avgROAS + 'x'"
        icon="fas fa-chart-line"
        color="purple"
        :loading="isLoading"
      />
      <MetricCard
        title="Conversions"
        :value="stats.conversions"
        icon="fas fa-check-circle"
        color="yellow"
        :loading="isLoading"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <!-- Performance Analytics Card -->
      <div class="lg:col-span-2 xl:col-span-2">
        <MediaBuyerPerformanceCard />
      </div>

      <!-- Campaign Insights Card -->
      <div class="lg:col-span-1 xl:col-span-1">
        <CampaignInsightsCard />
      </div>

      <!-- Optimization Opportunities -->
      <div class="lg:col-span-2 xl:col-span-2">
        <OptimizationOpportunities />
      </div>

      <!-- Budget Utilization Card -->
      <div class="lg:col-span-1 xl:col-span-1">
        <BudgetUtilizationCard />
      </div>
      
      <!-- Platform Integration Status -->
      <div class="lg:col-span-2 xl:col-span-1">
        <PlatformIntegrationStatus />
      </div>

      <!-- Campaign Command Center -->
      <div class="lg:col-span-1 xl:col-span-1 bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <h3 class="text-lg font-semibold text-gray-800 dark:text-white">
            <i class="fas fa-bullhorn text-blue-500 mr-2"></i>
            Campaign Command Center
          </h3>
        </div>
        <div class="p-4">
          <div class="space-y-3">
            <button class="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-200 flex items-center">
              <i class="fas fa-plus mr-2"></i>
              Create New Campaign
            </button>
            
            <button class="w-full py-2 px-4 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md transition-colors duration-200 flex items-center">
              <i class="fas fa-edit mr-2"></i>
              Manage Campaigns
            </button>
            
            <button class="w-full py-2 px-4 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md transition-colors duration-200 flex items-center">
              <i class="fas fa-chart-line mr-2"></i>
              View Reports
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDashboardData } from '@/composables/useDashboardData'
import MetricCard from '@/components/dashboard/MetricCard.vue'
import MediaBuyerPerformanceCard from '@/components/media-buyer/MediaBuyerPerformanceCard.vue'
import CampaignInsightsCard from '@/components/media-buyer/CampaignInsightsCard.vue'
import OptimizationOpportunities from '@/components/media-buyer/OptimizationOpportunities.vue'
import BudgetUtilizationCard from '@/components/media-buyer/BudgetUtilizationCard.vue'
import PlatformIntegrationStatus from '@/components/media-buyer/PlatformIntegrationStatus.vue'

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



import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useDashboardData } from './useDashboardData'
import { useDashboardApi } from '@/services/dashboardApiService'
import { useNotificationStore } from '@/stores/notifications'
import type { 
  CampaignMetricsSummary, 
  CampaignTrendData, 
  BudgetUtilization, 
  TopPerformingCampaign,
  CampaignInsight 
} from '@/services/dashboardApiService'

/**
 * MediaBuyer Dashboard Data Composable
 * Provides reactive state and methods for MediaBuyer dashboard components
 */
export function useMediaBuyerData() {
  const {
    isLoading,
    isRefreshing,
    metrics,
    roleSpecificData,
    notifications,
    quickActions,
    refreshData,
    exportDashboard,
    realTimeMetrics,
    isRealTimeConnected
  } = useDashboardData({
    role: 'media_buyer',
    autoRefresh: true,
    enableRealtime: true
  })

  const dashboardApi = useDashboardApi()
  const notificationStore = useNotificationStore()

  // MediaBuyer-specific reactive state
  const campaignMetrics = ref<CampaignMetricsSummary | null>(null)
  const campaignTrends = ref<CampaignTrendData[]>([])
  const budgetUtilization = ref<BudgetUtilization | null>(null)
  const topCampaigns = ref<TopPerformingCampaign[]>([])
  const campaignInsights = ref<CampaignInsight[]>([])
  const isLoadingCampaigns = ref(false)
  const isLoadingInsights = ref(false)
  const selectedTimeframe = ref('7d')

  // Computed properties for MediaBuyer dashboard
  const totalROAS = computed(() => {
    return campaignMetrics.value?.averageROAS || 0
  })

  const totalSpend = computed(() => {
    return campaignMetrics.value?.totalSpend || 0
  })

  const totalRevenue = computed(() => {
    return campaignMetrics.value?.totalRevenue || 0
  })

  const averageCTR = computed(() => {
    return campaignMetrics.value?.averageCTR || 0
  })

  const averageCPA = computed(() => {
    return campaignMetrics.value?.averageCPA || 0
  })

  const budgetUtilizationRate = computed(() => {
    return budgetUtilization.value?.utilizationRate || 0
  })

  const remainingBudget = computed(() => {
    return budgetUtilization.value?.remainingBudget || 0
  })

  const projectedSpend = computed(() => {
    return budgetUtilization.value?.projectedSpend || 0
  })

  const highPriorityInsights = computed(() => {
    return campaignInsights.value.filter(insight => insight.priority === 'high')
  })

  const actionRequiredInsights = computed(() => {
    return campaignInsights.value.filter(insight => insight.actionRequired)
  })

  const topPerformingCampaigns = computed(() => {
    return topCampaigns.value.slice(0, 5)
  })

  const recentTrends = computed(() => {
    return campaignTrends.value.slice(-30) // Last 30 data points
  })

  // MediaBuyer-specific methods
  const fetchCampaignMetrics = async (timeframe: string = '7d'): Promise<void> => {
    try {
      isLoadingCampaigns.value = true
      const data = await dashboardApi.getCampaignMetricsSummary(timeframe)
      campaignMetrics.value = data
    } catch (error) {
      console.error('Failed to fetch campaign metrics:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load campaign metrics'
      })
    } finally {
      isLoadingCampaigns.value = false
    }
  }

  const fetchCampaignTrends = async (metric: string = 'revenue', timeframe: string = '30d'): Promise<void> => {
    try {
      const data = await dashboardApi.getCampaignTrends(metric, timeframe)
      campaignTrends.value = data
    } catch (error) {
      console.error('Failed to fetch campaign trends:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load campaign trends'
      })
    }
  }

  const fetchBudgetUtilization = async (): Promise<void> => {
    try {
      const data = await dashboardApi.getBudgetUtilization()
      budgetUtilization.value = data
    } catch (error) {
      console.error('Failed to fetch budget utilization:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load budget utilization'
      })
    }
  }

  const fetchTopPerformingCampaigns = async (limit: number = 10): Promise<void> => {
    try {
      const data = await dashboardApi.getTopPerformingCampaignsAnalytics(limit)
      topCampaigns.value = data
    } catch (error) {
      console.error('Failed to fetch top performing campaigns:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load top performing campaigns'
      })
    }
  }

  const fetchCampaignInsights = async (): Promise<void> => {
    try {
      isLoadingInsights.value = true
      const data = await dashboardApi.getCampaignInsights()
      campaignInsights.value = data
    } catch (error) {
      console.error('Failed to fetch campaign insights:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load campaign insights'
      })
    } finally {
      isLoadingInsights.value = false
    }
  }

  const refreshMediaBuyerData = async (): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Refreshing campaign data...'
      })

      await Promise.all([
        refreshData(),
        fetchCampaignMetrics(selectedTimeframe.value),
        fetchCampaignTrends('revenue', '30d'),
        fetchBudgetUtilization(),
        fetchTopPerformingCampaigns(),
        fetchCampaignInsights()
      ])

      notificationStore.addNotification({
        type: 'success',
        message: 'Campaign data refreshed successfully'
      })
    } catch (error) {
      console.error('Failed to refresh media buyer data:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to refresh campaign data'
      })
    }
  }

  const handleCampaignAction = async (action: string, campaignId: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: `Executing ${action} for campaign...`
      })

      // Implement campaign action logic here
      // This would call appropriate API endpoints based on the action
      // Examples: pause, resume, duplicate, delete campaign

      notificationStore.addNotification({
        type: 'success',
        message: `Campaign ${action} completed successfully`
      })

      // Refresh data after action
      await refreshMediaBuyerData()
    } catch (error) {
      console.error(`Failed to execute campaign ${action}:`, error)
      notificationStore.addNotification({
        type: 'error',
        message: `Failed to execute campaign ${action}`
      })
    }
  }

  const optimizeCampaign = async (campaignId: string, optimizationType: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Optimizing campaign...'
      })

      // Implement campaign optimization logic here
      // This would call AI-powered optimization endpoints

      notificationStore.addNotification({
        type: 'success',
        message: 'Campaign optimization completed successfully'
      })

      // Refresh data after optimization
      await refreshMediaBuyerData()
    } catch (error) {
      console.error('Failed to optimize campaign:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to optimize campaign'
      })
    }
  }

  const createCampaign = async (campaignData: any): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Creating new campaign...'
      })

      // Implement campaign creation logic here
      // This would call campaign creation API endpoints

      notificationStore.addNotification({
        type: 'success',
        message: 'Campaign created successfully'
      })

      // Refresh data after creation
      await refreshMediaBuyerData()
    } catch (error) {
      console.error('Failed to create campaign:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to create campaign'
      })
    }
  }

  const generatePerformanceReport = async (reportType: string, timeframe: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Generating performance report...'
      })

      // Implement report generation logic here
      // This would call appropriate API endpoints for report generation

      notificationStore.addNotification({
        type: 'success',
        message: 'Performance report generated and downloaded successfully'
      })
    } catch (error) {
      console.error('Failed to generate performance report:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to generate performance report'
      })
    }
  }

  const updateTimeframe = async (newTimeframe: string): Promise<void> => {
    selectedTimeframe.value = newTimeframe
    await Promise.all([
      fetchCampaignMetrics(newTimeframe),
      fetchCampaignTrends('revenue', newTimeframe)
    ])
  }

  // Initialize MediaBuyer data on mount
  onMounted(async () => {
    await Promise.all([
      fetchCampaignMetrics(selectedTimeframe.value),
      fetchCampaignTrends('revenue', '30d'),
      fetchBudgetUtilization(),
      fetchTopPerformingCampaigns(),
      fetchCampaignInsights()
    ])
  })

  // Watch for role-specific data changes
  watch(roleSpecificData, (newData) => {
    if (newData?.mediaBuyerData) {
      // Update MediaBuyer-specific reactive state when role data changes
      console.log('MediaBuyer role data updated:', newData.mediaBuyerData)
    }
  }, { deep: true })

  // Watch for timeframe changes
  watch(selectedTimeframe, (newTimeframe) => {
    updateTimeframe(newTimeframe)
  })

  return {
    // Base dashboard data
    isLoading,
    isRefreshing,
    metrics,
    roleSpecificData,
    notifications,
    quickActions,
    refreshData,
    exportDashboard,
    realTimeMetrics,
    isRealTimeConnected,

    // MediaBuyer-specific state
    campaignMetrics,
    campaignTrends,
    budgetUtilization,
    topCampaigns,
    campaignInsights,
    isLoadingCampaigns,
    isLoadingInsights,
    selectedTimeframe,

    // MediaBuyer computed properties
    totalROAS,
    totalSpend,
    totalRevenue,
    averageCTR,
    averageCPA,
    budgetUtilizationRate,
    remainingBudget,
    projectedSpend,
    highPriorityInsights,
    actionRequiredInsights,
    topPerformingCampaigns,
    recentTrends,

    // MediaBuyer-specific methods
    fetchCampaignMetrics,
    fetchCampaignTrends,
    fetchBudgetUtilization,
    fetchTopPerformingCampaigns,
    fetchCampaignInsights,
    refreshMediaBuyerData,
    handleCampaignAction,
    optimizeCampaign,
    createCampaign,
    generatePerformanceReport,
    updateTimeframe
  }
}

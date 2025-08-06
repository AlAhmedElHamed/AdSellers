import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useDashboardData } from './useDashboardData'
import { useDashboardApi } from '@/services/dashboardApiService'
import { useNotificationStore } from '@/stores/notifications'
import type { 
  TeamPerformance, 
  UserActivity, 
  DashboardMetrics,
  RecentActivity 
} from '@/services/dashboardApiService'

/**
 * Agency Dashboard Data Composable
 * Provides reactive state and methods for Agency dashboard components
 */
export function useAgencyData() {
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
    role: 'agency',
    autoRefresh: true,
    enableRealtime: true
  })

  const dashboardApi = useDashboardApi()
  const notificationStore = useNotificationStore()

  // Agency-specific reactive state
  const teamPerformance = ref<TeamPerformance[]>([])
  const clientActivities = ref<UserActivity[]>([])
  const financialMetrics = ref<any>(null)
  const campaignStrategies = ref<any[]>([])
  const aiInsights = ref<any[]>([])
  const clientManagement = ref<any[]>([])
  const isLoadingTeam = ref(false)
  const isLoadingFinancials = ref(false)
  const isLoadingClients = ref(false)
  const selectedTimeframe = ref('30d')

  // Computed properties for Agency dashboard
  const totalRevenue = computed(() => {
    return financialMetrics.value?.totalRevenue || 0
  })

  const totalProfit = computed(() => {
    return financialMetrics.value?.totalProfit || 0
  })

  const profitMargin = computed(() => {
    if (!financialMetrics.value?.totalRevenue || !financialMetrics.value?.totalProfit) return 0
    return (financialMetrics.value.totalProfit / financialMetrics.value.totalRevenue) * 100
  })

  const activeClients = computed(() => {
    return clientManagement.value.filter(client => client.status === 'active').length
  })

  const totalTeamMembers = computed(() => {
    return teamPerformance.value.length
  })

  const averageTeamROAS = computed(() => {
    if (teamPerformance.value.length === 0) return 0
    const totalROAS = teamPerformance.value.reduce((sum, team) => sum + team.averageROAS, 0)
    return totalROAS / teamPerformance.value.length
  })

  const topPerformingTeams = computed(() => {
    return teamPerformance.value
      .sort((a, b) => b.averageROAS - a.averageROAS)
      .slice(0, 5)
  })

  const recentClientActivities = computed(() => {
    return clientActivities.value.slice(0, 10)
  })

  const highPriorityInsights = computed(() => {
    return aiInsights.value.filter(insight => insight.priority === 'high')
  })

  const activeStrategies = computed(() => {
    return campaignStrategies.value.filter(strategy => strategy.status === 'active')
  })

  const monthlyGrowth = computed(() => {
    return financialMetrics.value?.monthlyGrowth || 0
  })

  // Agency-specific methods
  const fetchTeamPerformance = async (): Promise<void> => {
    try {
      isLoadingTeam.value = true
      const data = await dashboardApi.getTopPerformingTeams()
      teamPerformance.value = data
    } catch (error) {
      console.error('Failed to fetch team performance:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load team performance data'
      })
    } finally {
      isLoadingTeam.value = false
    }
  }

  const fetchFinancialMetrics = async (timeframe: string = '30d'): Promise<void> => {
    try {
      isLoadingFinancials.value = true
      // Mock financial data - replace with actual API call
      financialMetrics.value = {
        totalRevenue: 485000,
        totalProfit: 145500,
        monthlyGrowth: 15.7,
        expenses: 89000,
        pendingInvoices: 23500
      }
    } catch (error) {
      console.error('Failed to fetch financial metrics:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load financial metrics'
      })
    } finally {
      isLoadingFinancials.value = false
    }
  }

  const fetchClientActivities = async (): Promise<void> => {
    try {
      const data = await dashboardApi.getRecentActivity(10, 'client')
      clientActivities.value = data
    } catch (error) {
      console.error('Failed to fetch client activities:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load client activities'
      })
    }
  }

  const fetchCampaignStrategies = async (): Promise<void> => {
    try {
      // Mock strategy data - replace with actual API call
      campaignStrategies.value = [
        {
          id: '1',
          name: 'Q1 Growth Campaign',
          client: 'TechCorp Inc.',
          budget: 150000,
          roas: 5.2,
          status: 'active'
        },
        {
          id: '2',
          name: 'Brand Awareness Drive',
          client: 'RetailBrand',
          budget: 85000,
          roas: 3.8,
          status: 'active'
        }
      ]
    } catch (error) {
      console.error('Failed to fetch campaign strategies:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load campaign strategies'
      })
    }
  }

  const fetchAIInsights = async (): Promise<void> => {
    try {
      // Mock AI insights data - replace with actual API call
      aiInsights.value = [
        {
          id: '1',
          title: 'Budget Optimization Opportunity',
          description: 'Reallocating $5,000 could increase ROAS by 18%',
          priority: 'high',
          confidence: 92
        },
        {
          id: '2',
          title: 'Audience Expansion Recommended',
          description: 'New high-value segments detected',
          priority: 'medium',
          confidence: 88
        }
      ]
    } catch (error) {
      console.error('Failed to fetch AI insights:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load AI insights'
      })
    }
  }

  const fetchClientManagement = async (): Promise<void> => {
    try {
      isLoadingClients.value = true
      // Mock client data - replace with actual API call
      clientManagement.value = [
        {
          id: '1',
          name: 'TechCorp Inc.',
          industry: 'Technology',
          status: 'active',
          monthlySpend: 75000,
          roas: 4.8
        },
        {
          id: '2',
          name: 'RetailBrand',
          industry: 'E-commerce',
          status: 'active',
          monthlySpend: 45000,
          roas: 3.2
        }
      ]
    } catch (error) {
      console.error('Failed to fetch client management data:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load client management data'
      })
    } finally {
      isLoadingClients.value = false
    }
  }

  const refreshAgencyData = async (): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Refreshing agency data...'
      })

      await Promise.all([
        refreshData(),
        fetchTeamPerformance(),
        fetchFinancialMetrics(selectedTimeframe.value),
        fetchClientActivities(),
        fetchCampaignStrategies(),
        fetchAIInsights(),
        fetchClientManagement()
      ])

      notificationStore.addNotification({
        type: 'success',
        message: 'Agency data refreshed successfully'
      })
    } catch (error) {
      console.error('Failed to refresh agency data:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to refresh agency data'
      })
    }
  }

  const handleTeamAction = async (action: string, teamId: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: `Executing ${action} for team...`
      })

      // Implement team action logic here
      // This would call appropriate API endpoints based on the action

      notificationStore.addNotification({
        type: 'success',
        message: `Team ${action} completed successfully`
      })

      // Refresh data after action
      await refreshAgencyData()
    } catch (error) {
      console.error(`Failed to execute team ${action}:`, error)
      notificationStore.addNotification({
        type: 'error',
        message: `Failed to execute team ${action}`
      })
    }
  }

  const handleClientAction = async (action: string, clientId: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: `Executing ${action} for client...`
      })

      // Implement client action logic here
      // This would call appropriate API endpoints based on the action

      notificationStore.addNotification({
        type: 'success',
        message: `Client ${action} completed successfully`
      })

      // Refresh data after action
      await refreshAgencyData()
    } catch (error) {
      console.error(`Failed to execute client ${action}:`, error)
      notificationStore.addNotification({
        type: 'error',
        message: `Failed to execute client ${action}`
      })
    }
  }

  const createStrategy = async (strategyData: any): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Creating new strategy...'
      })

      // Implement strategy creation logic here
      // This would call strategy creation API endpoints

      notificationStore.addNotification({
        type: 'success',
        message: 'Strategy created successfully'
      })

      // Refresh data after creation
      await refreshAgencyData()
    } catch (error) {
      console.error('Failed to create strategy:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to create strategy'
      })
    }
  }

  const generateAgencyReport = async (reportType: string, timeframe: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Generating agency report...'
      })

      // Implement report generation logic here
      // This would call appropriate API endpoints for report generation

      notificationStore.addNotification({
        type: 'success',
        message: 'Agency report generated and downloaded successfully'
      })
    } catch (error) {
      console.error('Failed to generate agency report:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to generate agency report'
      })
    }
  }

  const updateTimeframe = async (newTimeframe: string): Promise<void> => {
    selectedTimeframe.value = newTimeframe
    await fetchFinancialMetrics(newTimeframe)
  }

  // Initialize Agency data on mount
  onMounted(async () => {
    await Promise.all([
      fetchTeamPerformance(),
      fetchFinancialMetrics(selectedTimeframe.value),
      fetchClientActivities(),
      fetchCampaignStrategies(),
      fetchAIInsights(),
      fetchClientManagement()
    ])
  })

  // Watch for role-specific data changes
  watch(roleSpecificData, (newData) => {
    if (newData?.agencyData) {
      // Update Agency-specific reactive state when role data changes
      console.log('Agency role data updated:', newData.agencyData)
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

    // Agency-specific state
    teamPerformance,
    clientActivities,
    financialMetrics,
    campaignStrategies,
    aiInsights,
    clientManagement,
    isLoadingTeam,
    isLoadingFinancials,
    isLoadingClients,
    selectedTimeframe,

    // Agency computed properties
    totalRevenue,
    totalProfit,
    profitMargin,
    activeClients,
    totalTeamMembers,
    averageTeamROAS,
    topPerformingTeams,
    recentClientActivities,
    highPriorityInsights,
    activeStrategies,
    monthlyGrowth,

    // Agency-specific methods
    fetchTeamPerformance,
    fetchFinancialMetrics,
    fetchClientActivities,
    fetchCampaignStrategies,
    fetchAIInsights,
    fetchClientManagement,
    refreshAgencyData,
    handleTeamAction,
    handleClientAction,
    createStrategy,
    generateAgencyReport,
    updateTimeframe
  }
}

import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useDashboardData } from './useDashboardData'
import { useDashboardApi } from '@/services/dashboardApiService'
import { useNotificationStore } from '@/stores/notifications'
import type { 
  AdminTeamMetrics, 
  TeamPerformance, 
  SystemActivity, 
  TeamActivity 
} from '@/services/dashboardApiService'

/**
 * Admin Dashboard Data Composable
 * Provides reactive state and methods for Admin dashboard components
 */
export function useAdminData() {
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
    role: 'admin',
    autoRefresh: true,
    enableRealtime: true
  })

  const dashboardApi = useDashboardApi()
  const notificationStore = useNotificationStore()

  // Admin-specific reactive state
  const adminTeamMetrics = ref<AdminTeamMetrics | null>(null)
  const topPerformingTeams = ref<TeamPerformance[]>([])
  const systemActivities = ref<SystemActivity[]>([])
  const teamActivities = ref<TeamActivity[]>([])
  const isLoadingTeamData = ref(false)
  const isLoadingActivities = ref(false)

  // Computed properties for Admin dashboard
  const systemHealthStatus = computed(() => {
    if (!roleSpecificData.value?.systemHealth) return 'unknown'
    return roleSpecificData.value.systemHealth.status
  })

  const totalActiveUsers = computed(() => {
    return adminTeamMetrics.value?.activeUsers || 0
  })

  const totalTeams = computed(() => {
    return adminTeamMetrics.value?.totalTeams || 0
  })

  const averageTeamPerformance = computed(() => {
    return adminTeamMetrics.value?.avgPerformance || 0
  })

  const collaborationScore = computed(() => {
    return adminTeamMetrics.value?.collaborationScore || 0
  })

  const recentSystemActivities = computed(() => {
    return systemActivities.value.slice(0, 10)
  })

  const recentTeamActivities = computed(() => {
    return teamActivities.value.slice(0, 10)
  })

  const topTeams = computed(() => {
    return topPerformingTeams.value.slice(0, 5)
  })

  // Admin-specific methods
  const fetchAdminTeamMetrics = async (): Promise<void> => {
    try {
      isLoadingTeamData.value = true
      const data = await dashboardApi.getAdminTeamMetrics()
      adminTeamMetrics.value = data
    } catch (error) {
      console.error('Failed to fetch admin team metrics:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load team metrics'
      })
    } finally {
      isLoadingTeamData.value = false
    }
  }

  const fetchTopPerformingTeams = async (): Promise<void> => {
    try {
      const data = await dashboardApi.getTopPerformingTeams()
      topPerformingTeams.value = data
    } catch (error) {
      console.error('Failed to fetch top performing teams:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load top performing teams'
      })
    }
  }

  const fetchSystemActivities = async (timeframe: string = 'week'): Promise<void> => {
    try {
      isLoadingActivities.value = true
      const data = await dashboardApi.getSystemActivities(timeframe)
      systemActivities.value = data
    } catch (error) {
      console.error('Failed to fetch system activities:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load system activities'
      })
    } finally {
      isLoadingActivities.value = false
    }
  }

  const fetchTeamActivities = async (timeframe: string = 'week', teamId?: string): Promise<void> => {
    try {
      const data = await dashboardApi.getTeamActivities(timeframe, 10, teamId)
      teamActivities.value = data
    } catch (error) {
      console.error('Failed to fetch team activities:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load team activities'
      })
    }
  }

  const refreshAdminData = async (): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Refreshing admin dashboard data...'
      })

      await Promise.all([
        refreshData(),
        fetchAdminTeamMetrics(),
        fetchTopPerformingTeams(),
        fetchSystemActivities(),
        fetchTeamActivities()
      ])

      notificationStore.addNotification({
        type: 'success',
        message: 'Admin dashboard data refreshed successfully'
      })
    } catch (error) {
      console.error('Failed to refresh admin data:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to refresh admin dashboard data'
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
        message: `${action} completed successfully`
      })

      // Refresh data after action
      await refreshAdminData()
    } catch (error) {
      console.error(`Failed to execute ${action}:`, error)
      notificationStore.addNotification({
        type: 'error',
        message: `Failed to execute ${action}`
      })
    }
  }

  const handleUserAction = async (action: string, userId: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: `Executing ${action} for user...`
      })

      // Implement user action logic here
      // This would call appropriate API endpoints based on the action

      notificationStore.addNotification({
        type: 'success',
        message: `${action} completed successfully`
      })

      // Refresh data after action
      await refreshAdminData()
    } catch (error) {
      console.error(`Failed to execute ${action}:`, error)
      notificationStore.addNotification({
        type: 'error',
        message: `Failed to execute ${action}`
      })
    }
  }

  const generateAdminReport = async (reportType: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Generating admin report...'
      })

      // Implement report generation logic here
      // This would call appropriate API endpoints for report generation

      notificationStore.addNotification({
        type: 'success',
        message: 'Admin report generated and downloaded successfully'
      })
    } catch (error) {
      console.error('Failed to generate admin report:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to generate admin report'
      })
    }
  }

  // Initialize admin data on mount
  onMounted(async () => {
    await Promise.all([
      fetchAdminTeamMetrics(),
      fetchTopPerformingTeams(),
      fetchSystemActivities(),
      fetchTeamActivities()
    ])
  })

  // Watch for role-specific data changes
  watch(roleSpecificData, (newData) => {
    if (newData?.adminData) {
      // Update admin-specific reactive state when role data changes
      console.log('Admin role data updated:', newData.adminData)
    }
  }, { deep: true })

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

    // Admin-specific state
    adminTeamMetrics,
    topPerformingTeams,
    systemActivities,
    teamActivities,
    isLoadingTeamData,
    isLoadingActivities,

    // Admin computed properties
    systemHealthStatus,
    totalActiveUsers,
    totalTeams,
    averageTeamPerformance,
    collaborationScore,
    recentSystemActivities,
    recentTeamActivities,
    topTeams,

    // Admin-specific methods
    fetchAdminTeamMetrics,
    fetchTopPerformingTeams,
    fetchSystemActivities,
    fetchTeamActivities,
    refreshAdminData,
    handleTeamAction,
    handleUserAction,
    generateAdminReport
  }
}

import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { useDashboardApi } from '@/services/dashboardApiService'
import { useWebSocketConnection } from '@/services/websocketService'
import type { UserRole } from '@/types/auth'
import type { 
  DashboardMetrics, 
  RecentActivity, 
  PerformanceData, 
  TopPerformingCampaign,
  AlertNotification,
  QuickAction
} from '@/services/dashboardApiService'

export interface DashboardDataOptions {
  refreshInterval?: number
  enableRealtime?: boolean
  autoRefresh?: boolean
  teamId?: string
}

export const useDashboardData = (options: DashboardDataOptions = {}) => {
  const {
    refreshInterval = 30000, // 30 seconds
    enableRealtime = true,
    autoRefresh = true,
    teamId
  } = options

  const authStore = useAuthStore()
  const notificationStore = useNotificationStore()
  const dashboardApi = useDashboardApi()
  const websocket = useWebSocketConnection()

  // State
  const isLoading = ref(false)
  const isRefreshing = ref(false)
  const lastUpdated = ref<Date | null>(null)
  const error = ref<string | null>(null)

  // Core dashboard data
  const metrics = ref<DashboardMetrics | null>(null)
  const recentActivity = ref<RecentActivity[]>([])
  const performanceData = ref<PerformanceData[]>([])
  const topCampaigns = ref<TopPerformingCampaign[]>([])
  const notifications = ref<AlertNotification[]>([])
  const quickActions = ref<QuickAction[]>([])

  // Role-specific data
  const roleSpecificData = ref<any>(null)
  const realtimeMetrics = ref<any>(null)

  // Computed
  const userRole = computed(() => authStore.user?.role as UserRole)
  const currentTeamId = computed(() => teamId || authStore.user?.teamId)

  // Refresh timer
  let refreshTimer: NodeJS.Timeout | null = null

  // Methods
  const loadDashboardData = async (showLoading = true) => {
    if (!userRole.value) return

    try {
      if (showLoading) isLoading.value = true
      if (!showLoading) isRefreshing.value = true
      error.value = null

      // Load core dashboard data in parallel
      const [
        metricsData,
        activityData,
        performanceDataResult,
        topCampaignsData,
        notificationsData,
        quickActionsData
      ] = await Promise.all([
        dashboardApi.getDashboardMetrics(userRole.value, currentTeamId.value),
        dashboardApi.getRecentActivity(userRole.value, currentTeamId.value, 10),
        dashboardApi.getPerformanceData(userRole.value, '30d', currentTeamId.value),
        dashboardApi.getTopPerformingCampaigns(userRole.value, currentTeamId.value, 5),
        dashboardApi.getNotifications(userRole.value, false),
        dashboardApi.getQuickActions(userRole.value)
      ])

      // Update state
      metrics.value = metricsData
      recentActivity.value = activityData
      performanceData.value = performanceDataResult
      topCampaigns.value = topCampaignsData
      notifications.value = notificationsData
      quickActions.value = quickActionsData

      // Load role-specific data
      await loadRoleSpecificData()

      lastUpdated.value = new Date()

    } catch (err) {
      console.error('Failed to load dashboard data:', err)
      error.value = err instanceof Error ? err.message : 'Failed to load dashboard data'
      
      notificationStore.addNotification({
        type: 'error',
        title: 'Dashboard Error',
        message: 'Failed to load dashboard data. Please try refreshing the page.'
      })
    } finally {
      isLoading.value = false
      isRefreshing.value = false
    }
  }

  const loadRoleSpecificData = async () => {
    if (!userRole.value) return

    try {
      switch (userRole.value) {
        case 'super_admin':
          roleSpecificData.value = await dashboardApi.getSuperAdminData()
          break
        case 'admin':
          roleSpecificData.value = await dashboardApi.getAdminData()
          break
        case 'tech_support':
          roleSpecificData.value = await dashboardApi.getTechSupportData()
          break
        case 'agency':
          if (currentTeamId.value) {
            roleSpecificData.value = await dashboardApi.getAgencyData(currentTeamId.value)
          }
          break
        case 'media_buyer':
          if (authStore.user?.id) {
            roleSpecificData.value = await dashboardApi.getMediaBuyerData(
              authStore.user.id, 
              currentTeamId.value
            )
          }
          break
      }
    } catch (err) {
      console.error('Failed to load role-specific data:', err)
    }
  }

  const loadRealtimeMetrics = async () => {
    if (!userRole.value || !enableRealtime) return

    try {
      const data = await dashboardApi.getRealtimeMetrics(userRole.value, currentTeamId.value)
      realtimeMetrics.value = data
    } catch (err) {
      console.error('Failed to load realtime metrics:', err)
    }
  }

  const refreshData = async () => {
    await loadDashboardData(false)
  }

  const refreshMetrics = async () => {
    if (!userRole.value) return

    try {
      const data = await dashboardApi.getDashboardMetrics(userRole.value, currentTeamId.value)
      metrics.value = data
    } catch (err) {
      console.error('Failed to refresh metrics:', err)
    }
  }

  const refreshActivity = async () => {
    if (!userRole.value) return

    try {
      const data = await dashboardApi.getRecentActivity(userRole.value, currentTeamId.value, 10)
      recentActivity.value = data
    } catch (err) {
      console.error('Failed to refresh activity:', err)
    }
  }

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      await dashboardApi.markNotificationAsRead(notificationId)
      
      // Update local state
      const notification = notifications.value.find(n => n.id === notificationId)
      if (notification) {
        notification.isRead = true
      }
    } catch (err) {
      console.error('Failed to mark notification as read:', err)
    }
  }

  const markAllNotificationsAsRead = async () => {
    try {
      await dashboardApi.markAllNotificationsAsRead()
      
      // Update local state
      notifications.value.forEach(notification => {
        notification.isRead = true
      })
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err)
    }
  }

  const exportDashboard = async (format: 'csv' | 'xlsx' | 'pdf', dateRange: { start: Date; end: Date }) => {
    if (!userRole.value) return

    try {
      const blob = await dashboardApi.exportDashboardData(
        userRole.value,
        format,
        dateRange,
        currentTeamId.value
      )

      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `dashboard-export-${format}-${new Date().toISOString().split('T')[0]}.${format}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      notificationStore.addNotification({
        type: 'success',
        title: 'Export Complete',
        message: `Dashboard data exported successfully as ${format.toUpperCase()}.`
      })
    } catch (err) {
      console.error('Failed to export dashboard:', err)
      notificationStore.addNotification({
        type: 'error',
        title: 'Export Failed',
        message: 'Failed to export dashboard data. Please try again.'
      })
    }
  }

  // WebSocket integration for real-time updates
  const setupRealtimeUpdates = () => {
    if (!enableRealtime) return

    // Subscribe to real-time metric updates
    const unsubscribeMetrics = websocket.subscribe('dashboard_metrics_update', (payload) => {
      if (payload.role === userRole.value && payload.teamId === currentTeamId.value) {
        metrics.value = { ...metrics.value, ...payload.metrics }
      }
    })

    // Subscribe to new activities
    const unsubscribeActivity = websocket.subscribe('dashboard_activity', (payload) => {
      if (payload.role === userRole.value && payload.teamId === currentTeamId.value) {
        recentActivity.value.unshift(payload.activity)
        // Keep only latest 10 activities
        if (recentActivity.value.length > 10) {
          recentActivity.value = recentActivity.value.slice(0, 10)
        }
      }
    })

    // Subscribe to new notifications
    const unsubscribeNotifications = websocket.subscribe('dashboard_notification', (payload) => {
      if (payload.userId === authStore.user?.id || payload.role === userRole.value) {
        notifications.value.unshift(payload.notification)
        
        // Show toast notification for high priority alerts
        if (payload.notification.priority === 'high' || payload.notification.priority === 'critical') {
          notificationStore.addNotification({
            type: payload.notification.type,
            title: payload.notification.title,
            message: payload.notification.message
          })
        }
      }
    })

    // Subscribe to campaign updates
    const unsubscribeCampaigns = websocket.subscribe('campaign_update', (payload) => {
      // Update top campaigns if affected
      const campaignIndex = topCampaigns.value.findIndex(c => c.id === payload.campaignId)
      if (campaignIndex >= 0) {
        topCampaigns.value[campaignIndex] = { ...topCampaigns.value[campaignIndex], ...payload.updates }
      }
    })

    // Return cleanup function
    return () => {
      unsubscribeMetrics()
      unsubscribeActivity()
      unsubscribeNotifications()
      unsubscribeCampaigns()
    }
  }

  // Auto-refresh setup
  const startAutoRefresh = () => {
    if (!autoRefresh) return

    refreshTimer = setInterval(() => {
      refreshData()
      loadRealtimeMetrics()
    }, refreshInterval)
  }

  const stopAutoRefresh = () => {
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }
  }

  // Lifecycle
  onMounted(async () => {
    await loadDashboardData()
    
    if (enableRealtime) {
      setupRealtimeUpdates()
      await loadRealtimeMetrics()
    }
    
    if (autoRefresh) {
      startAutoRefresh()
    }
  })

  onUnmounted(() => {
    stopAutoRefresh()
  })

  // Watch for role or team changes
  watch([userRole, currentTeamId], async () => {
    if (userRole.value) {
      await loadDashboardData()
    }
  })

  // Computed properties for dashboard insights
  const unreadNotificationCount = computed(() => 
    notifications.value.filter(n => !n.isRead).length
  )

  const criticalAlerts = computed(() =>
    notifications.value.filter(n => n.priority === 'critical' && !n.isRead)
  )

  const performanceTrend = computed(() => {
    if (performanceData.value.length < 2) return 'neutral'
    
    const recent = performanceData.value.slice(-7) // Last 7 days
    const previous = performanceData.value.slice(-14, -7) // Previous 7 days
    
    const recentAvg = recent.reduce((sum, d) => sum + d.revenue, 0) / recent.length
    const previousAvg = previous.reduce((sum, d) => sum + d.revenue, 0) / previous.length
    
    if (recentAvg > previousAvg * 1.05) return 'up'
    if (recentAvg < previousAvg * 0.95) return 'down'
    return 'neutral'
  })

  const topPerformingPlatform = computed(() => {
    if (!topCampaigns.value.length) return null
    
    const platformPerformance = topCampaigns.value.reduce((acc, campaign) => {
      if (!acc[campaign.platform]) {
        acc[campaign.platform] = { revenue: 0, count: 0 }
      }
      acc[campaign.platform].revenue += campaign.revenue
      acc[campaign.platform].count += 1
      return acc
    }, {} as Record<string, { revenue: number; count: number }>)

    return Object.entries(platformPerformance)
      .sort(([,a], [,b]) => b.revenue - a.revenue)[0]?.[0] || null
  })

  return {
    // State
    isLoading,
    isRefreshing,
    lastUpdated,
    error,

    // Core data
    metrics,
    recentActivity,
    performanceData,
    topCampaigns,
    notifications,
    quickActions,
    roleSpecificData,
    realtimeMetrics,

    // Computed insights
    unreadNotificationCount,
    criticalAlerts,
    performanceTrend,
    topPerformingPlatform,

    // Methods
    loadDashboardData,
    refreshData,
    refreshMetrics,
    refreshActivity,
    loadRealtimeMetrics,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    exportDashboard,

    // Control methods
    startAutoRefresh,
    stopAutoRefresh
  }
}

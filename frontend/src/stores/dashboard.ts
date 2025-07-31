import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { UserRole } from '@/types/auth'
import DashboardApiService, { type DashboardMetrics as ServiceDashboardMetrics, type RecentActivity as ServiceRecentActivity } from '@/services/dashboardApiService'
import { useAuthStore } from './auth'

const dashboardApiService = new DashboardApiService()
import webSocketService from '@/services/webSocketService'

// Using DashboardMetrics from service

export interface RoleSpecificData {
  superAdmin: {
    systemMetrics: {
      serverLoad: number
      databaseConnections: number
      activeUsers: number
      errorRate: number
    }
    userManagement: {
      totalUsers: number
      newUsersToday: number
      suspendedUsers: number
      pendingApprovals: number
    }
    systemHealth: {
      status: string
      uptime: string
      lastBackup: string
      securityAlerts: number
    }
  }
  admin: {
    teamMetrics: {
      totalTeamMembers: number
      activeProjects: number
      completedTasks: number
      pendingApprovals: number
    }
    performance: {
      monthlyRevenue: number
      quarterlyGrowth: number
      customerSatisfaction: number
      teamProductivity: number
    }
  }
  mediaBuyer: {
    campaigns: {
      activeCampaigns: number
      totalSpend: number
      averageCPC: number
      totalImpressions: number
    }
    performance: {
      clickThroughRate: number
      conversionRate: number
      returnOnAdSpend: number
      costPerAcquisition: number
    }
    leads: {
      totalLeads: number
      qualifiedLeads: number
      conversionRate: number
      averageLeadValue: number
    }
  }
  agency: {
    clients: {
      totalClients: number
      activeClients: number
      newClientsThisMonth: number
      clientRetentionRate: number
    }
    revenue: {
      monthlyRevenue: number
      projectedRevenue: number
      averageClientValue: number
      revenueGrowth: number
    }
  }
  techSupport: {
    tickets: {
      openTickets: number
      resolvedToday: number
      averageResolutionTime: number
      customerSatisfaction: number
    }
    system: {
      systemUptime: number
      activeIncidents: number
      scheduledMaintenance: number
      performanceScore: number
    }
  }
}

// Using RecentActivity from service

export const useDashboardStore = defineStore('dashboard', () => {
  // Dependencies
  const authStore = useAuthStore()
  
  // State
  const metrics = ref<ServiceDashboardMetrics | null>(null)
  const roleSpecificData = ref<Partial<RoleSpecificData> | null>(null)
  const recentActivity = ref<ServiceRecentActivity[]>([])
  const systemHealth = ref<any>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const lastUpdated = ref<Date | null>(null)
  const isConnected = ref(false)

  // Computed
  const hasData = computed(() => !!metrics.value)
  const isHealthy = computed(() => {
    if (!systemHealth.value) return false
    return systemHealth.value.status === 'excellent' || systemHealth.value.status === 'good'
  })
  
  const recentActivityByType = computed(() => {
    const grouped: Record<string, ServiceRecentActivity[]> = {}
    recentActivity.value.forEach(activity => {
      if (!grouped[activity.type]) {
        grouped[activity.type] = []
      }
      grouped[activity.type].push(activity)
    })
    return grouped
  })

  const revenueGrowth = computed(() => {
    // TODO: Add performanceTrends to service DashboardMetrics interface
    return 0
  })

  const leadGrowth = computed(() => {
    // TODO: Add performanceTrends to service DashboardMetrics interface
    return 0
  })

  const conversionGrowth = computed(() => {
    // TODO: Add performanceTrends to service DashboardMetrics interface
    return 0
  })

  const hasCriticalAlerts = computed(() => {
    if (!systemHealth.value) return false
    return systemHealth.value.status === 'critical' || systemHealth.value.status === 'warning'
  })

  // Actions
  const loadDashboardMetrics = async () => {
    if (isLoading.value) return
    
    isLoading.value = true
    error.value = null
    
    try {
      const role = authStore.user?.role || UserRole.MEDIA_BUYER
      const response = await dashboardApiService.getDashboardMetrics(role)
      metrics.value = response
      lastUpdated.value = new Date()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load dashboard metrics'
      console.error('Dashboard metrics loading error:', err)
    } finally {
      isLoading.value = false
    }
  }

  const loadRoleSpecificData = async (role?: UserRole) => {
    if (isLoading.value) return
    
    isLoading.value = true
    error.value = null
    
    try {
      // TODO: Implement getRoleSpecificData in dashboardApiService
      // const userRole = role || authStore.user?.role || UserRole.MEDIA_BUYER
      // const data = await dashboardApiService.getRoleSpecificData(userRole)
      // roleSpecificData.value = data
      roleSpecificData.value = null
      lastUpdated.value = new Date()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load role-specific data'
      console.error('Role-specific data loading error:', err)
    } finally {
      isLoading.value = false
    }
  }

  const loadRecentActivity = async (limit = 10) => {
    if (isLoading.value) return
    
    isLoading.value = true
    error.value = null
    
    try {
      const role = authStore.user?.role || UserRole.MEDIA_BUYER
      const activities = await dashboardApiService.getRecentActivity(role, authStore.user?.teamId, limit)
      recentActivity.value = activities
      lastUpdated.value = new Date()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Activity load failed'
      console.error('Recent activity loading error:', err)
    } finally {
      isLoading.value = false
    }
  }

  const loadSystemHealth = async () => {
    if (isLoading.value) return
    
    isLoading.value = true
    error.value = null
    
    try {
      // TODO: Implement getSystemHealth in dashboardApiService
      // const healthData = await dashboardApiService.getSystemHealth()
      // systemHealth.value = healthData
      systemHealth.value = null
      lastUpdated.value = new Date()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load system health'
      console.error('System health loading error:', err)
    } finally {
      isLoading.value = false
    }
  }

  const loadDashboardData = async (role?: UserRole) => {
    if (isLoading.value) return
    
    isLoading.value = true
    error.value = null
    
    try {
      const userRole = role || authStore.user?.role || UserRole.MEDIA_BUYER
      const [metricsData, activityData] = await Promise.all([
        dashboardApiService.getDashboardMetrics(userRole),
        dashboardApiService.getRecentActivity(userRole, authStore.user?.teamId)
        // TODO: Implement getRealtimeMetrics in dashboardApiService
        // dashboardApiService.getRealtimeMetrics(userRole, authStore.user?.teamId)
      ])
      
      metrics.value = metricsData
      recentActivity.value = activityData
      // TODO: Set systemHealth from realtimeData when getRealtimeMetrics is implemented
      systemHealth.value = {
        status: 'healthy',
        uptime: 99.9,
        responseTime: 150,
        errorRate: 0.1,
        activeUsers: 0,
        systemLoad: 45,
        memoryUsage: 60,
        diskUsage: 75
      }
      lastUpdated.value = new Date()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load dashboard data'
      console.error('Dashboard data loading error:', err)
    } finally {
      isLoading.value = false
    }
  }

  const refreshData = async (role?: UserRole) => {
    await Promise.all([
      loadDashboardData(role),
      loadRecentActivity(),
      loadSystemHealth()
    ])
  }

  const refreshAllData = async () => {
    // Clear error at the start
    error.value = null
    
    // Create functions that throw errors instead of catching them
    const loadMetricsThrow = async () => {
      try {
        const role = authStore.user?.role || UserRole.MEDIA_BUYER
        const metricsData = await dashboardApiService.getDashboardMetrics(role)
        metrics.value = metricsData
        lastUpdated.value = new Date()
      } catch (err) {
        throw err
      }
    }
    
    const loadRoleDataThrow = async () => {
       try {
         const userRole = authStore.user?.role || 'media_buyer'
         const data = await dashboardApiService.getRoleSpecificData(userRole)
         roleSpecificData.value = data
         lastUpdated.value = new Date()
       } catch (err) {
         throw err
       }
     }
    
    const loadActivityThrow = async () => {
      try {
        const role = authStore.user?.role || 'media_buyer'
        const activities = await dashboardApiService.getRecentActivity(role, authStore.user?.teamId, 10)
        recentActivity.value = activities
        lastUpdated.value = new Date()
      } catch (err) {
        throw err
      }
    }
    
    const loadHealthThrow = async () => {
       try {
         const role = authStore.user?.role || 'media_buyer'
         // TODO: Implement getSystemHealth in dashboardApiService
      // const healthData = await dashboardApiService.getSystemHealth(role, authStore.user?.teamId)
      const healthData = null
         systemHealth.value = healthData
         lastUpdated.value = new Date()
       } catch (err) {
         throw err
       }
     }
    
    // Run all data loading functions and collect results
    const results = await Promise.allSettled([
      loadMetricsThrow(),
      loadRoleDataThrow(),
      loadActivityThrow(),
      loadHealthThrow()
    ])
    
    // Find the first rejection and set its error message
    const firstRejection = results.find(result => result.status === 'rejected')
    if (firstRejection && firstRejection.status === 'rejected') {
      error.value = firstRejection.reason instanceof Error ? firstRejection.reason.message : 'Data loading failed'
    }
  }

  const connectWebSocket = () => {
    try {
      webSocketService.connect()
      webSocketService.subscribe('dashboard-updates', handleRealTimeUpdate)
      
      // Listen for real-time updates
      webSocketService.on('dashboard:metrics_updated', (data: ServiceDashboardMetrics) => {
        metrics.value = data
        systemHealth.value = data.systemHealth
        lastUpdated.value = new Date()
      })
      
      webSocketService.on('dashboard:activity_added', (activity: ServiceRecentActivity) => {
        recentActivity.value.unshift(activity)
        // Keep only the latest 50 activities
        if (recentActivity.value.length > 50) {
          recentActivity.value = recentActivity.value.slice(0, 50)
        }
      })
      
      webSocketService.on('dashboard:system_health', (health: ServiceDashboardMetrics['systemHealth']) => {
        systemHealth.value = health
      })
      
      webSocketService.on('connect', () => {
        isConnected.value = true
      })
      
      webSocketService.on('disconnect', () => {
        isConnected.value = false
      })
      
    } catch (err) {
      console.error('WebSocket connection error:', err)
    }
  }

  const disconnectWebSocket = () => {
    webSocketService.disconnect()
    isConnected.value = false
  }

  const updateMetrics = (newMetrics: Partial<ServiceDashboardMetrics>) => {
    if (metrics.value) {
      metrics.value = { ...metrics.value, ...newMetrics }
      lastUpdated.value = new Date()
    }
  }

  const addActivity = (activity: Omit<ServiceRecentActivity, 'id' | 'timestamp'>) => {
    const newActivity: ServiceRecentActivity = {
      ...activity,
      id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    }
    recentActivity.value.unshift(newActivity)
    
    // Keep only the latest 50 activities
    if (recentActivity.value.length > 50) {
      recentActivity.value = recentActivity.value.slice(0, 50)
    }
  }

  const clearError = () => {
    error.value = null
  }

  const reset = () => {
    metrics.value = null
    roleSpecificData.value = null
    recentActivity.value = []
    systemHealth.value = null
    error.value = null
    lastUpdated.value = null
    isLoading.value = false
    disconnectWebSocket()
  }

  const handleRealTimeUpdate = (update: { type: string; data: any }) => {
    switch (update.type) {
      case 'metrics_update':
        if (update.data) {
          metrics.value = { ...metrics.value, ...update.data }
          lastUpdated.value = new Date()
        }
        break
      case 'activity_update':
        if (update.data) {
          recentActivity.value = [update.data, ...recentActivity.value].slice(0, 10)
          lastUpdated.value = new Date()
        }
        break
      case 'system_health_update':
        if (update.data) {
          systemHealth.value = { ...systemHealth.value, ...update.data }
          lastUpdated.value = new Date()
        }
        break
    }
  }

  const cleanup = () => {
    disconnectWebSocket()
    reset()
  }

  const initializeRealTimeUpdates = async () => {
    await connectWebSocket()
  }

  // Getters for specific role data
  const getSuperAdminData = computed(() => roleSpecificData.value?.superAdmin)
  const getAdminData = computed(() => roleSpecificData.value?.admin)
  const getMediaBuyerData = computed(() => roleSpecificData.value?.mediaBuyer)
  const getAgencyData = computed(() => roleSpecificData.value?.agency)
  const getTechSupportData = computed(() => roleSpecificData.value?.techSupport)

  return {
    // State
    metrics,
    roleSpecificData,
    recentActivity,
    systemHealth,
    isLoading,
    error,
    lastUpdated,
    isConnected,
    
    // Computed
    hasData,
    isHealthy,
    recentActivityByType,
    revenueGrowth,
    leadGrowth,
    conversionGrowth,
    hasCriticalAlerts,
    getSuperAdminData,
    getAdminData,
    getMediaBuyerData,
    getAgencyData,
    getTechSupportData,
    
    // Actions
    loadDashboardMetrics,
    loadDashboardData,
    loadRoleSpecificData,
    loadRecentActivity,
    loadSystemHealth,
    refreshData,
    refreshAllData,
    connectWebSocket,
    disconnectWebSocket,
    updateMetrics,
    addActivity,
    clearError,
    reset,
    handleRealTimeUpdate,
    cleanup,
    initializeRealTimeUpdates
  }
})



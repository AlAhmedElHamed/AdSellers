import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types/auth'
import { dashboardApiService } from '@/services/dashboardApiService'
import { userService } from '@/services/userService'
import { systemService } from '@/services/systemService'

export interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical'
  uptime: number
  memoryUsage: number
  cpuUsage: number
  diskUsage: number
  activeUsers: number
  errorRate: number
  lastUpdated: Date
}

export interface SecurityAlert {
  id: string
  type: 'login_attempt' | 'permission_change' | 'data_access' | 'system_error'
  severity: 'low' | 'medium' | 'high' | 'critical'
  message: string
  timestamp: Date
  resolved: boolean
  userId?: string
  ipAddress?: string
}

export interface FinancialOverview {
  totalRevenue: number
  monthlyRevenue: number
  revenueGrowth: number
  activeSubscriptions: number
  churnRate: number
  averageRevenuePerUser: number
  projectedRevenue: number
}

export const useSuperAdminStore = defineStore('superAdmin', () => {
  // State
  const systemHealth = ref<SystemHealth | null>(null)
  const securityAlerts = ref<SecurityAlert[]>([])
  const financialOverview = ref<FinancialOverview | null>(null)
  const allUsers = ref<User[]>([])
  const systemLogs = ref<any[]>([])
  const isLoading = ref(false)
  const lastUpdated = ref<Date | null>(null)

  // Computed
  const unreadSecurityAlerts = computed(() => 
    securityAlerts.value.filter(alert => !alert.resolved)
  )
  
  const criticalAlerts = computed(() => 
    securityAlerts.value.filter(alert => alert.severity === 'critical' && !alert.resolved)
  )
  
  const systemStatus = computed(() => {
    if (!systemHealth.value) return 'unknown'
    return systemHealth.value.status
  })
  
  const totalUsers = computed(() => allUsers.value.length)
  
  const activeUsers = computed(() => 
    allUsers.value.filter(user => user.status === 'active').length
  )
  
  const usersByRole = computed(() => {
    const roleCount: Record<string, number> = {}
    allUsers.value.forEach(user => {
      roleCount[user.role] = (roleCount[user.role] || 0) + 1
    })
    return roleCount
  })

  // Actions
  const fetchSystemHealth = async () => {
    try {
      isLoading.value = true
      const response = await dashboardApiService.getSystemHealth()
      systemHealth.value = response.data
      lastUpdated.value = new Date()
    } catch (error) {
      console.error('Failed to fetch system health:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const fetchSecurityAlerts = async () => {
    try {
      const response = await dashboardApiService.getSecurityAlerts()
      securityAlerts.value = response.data
    } catch (error) {
      console.error('Failed to fetch security alerts:', error)
      throw error
    }
  }

  const fetchFinancialOverview = async () => {
    try {
      const response = await dashboardApiService.getFinancialOverview()
      financialOverview.value = response.data
    } catch (error) {
      console.error('Failed to fetch financial overview:', error)
      throw error
    }
  }

  const fetchAllUsers = async () => {
    try {
      const response = await userService.getAllUsers()
      allUsers.value = response.data
    } catch (error) {
      console.error('Failed to fetch all users:', error)
      throw error
    }
  }

  const fetchSystemLogs = async (filters?: any) => {
    try {
      const response = await systemService.getLogs(filters)
      systemLogs.value = response.data
    } catch (error) {
      console.error('Failed to fetch system logs:', error)
      throw error
    }
  }

  const resolveSecurityAlert = async (alertId: string) => {
    try {
      await dashboardApiService.resolveSecurityAlert(alertId)
      const alert = securityAlerts.value.find(a => a.id === alertId)
      if (alert) {
        alert.resolved = true
      }
    } catch (error) {
      console.error('Failed to resolve security alert:', error)
      throw error
    }
  }

  const updateUserRole = async (userId: string, newRole: string) => {
    try {
      await userService.updateUserRole(userId, newRole)
      const user = allUsers.value.find(u => u.id === userId)
      if (user) {
        user.role = newRole as any
      }
    } catch (error) {
      console.error('Failed to update user role:', error)
      throw error
    }
  }

  const suspendUser = async (userId: string, reason: string) => {
    try {
      await userService.suspendUser(userId, reason)
      const user = allUsers.value.find(u => u.id === userId)
      if (user) {
        user.status = 'suspended'
      }
    } catch (error) {
      console.error('Failed to suspend user:', error)
      throw error
    }
  }

  const initializeDashboard = async () => {
    try {
      isLoading.value = true
      await Promise.all([
        fetchSystemHealth(),
        fetchSecurityAlerts(),
        fetchFinancialOverview(),
        fetchAllUsers()
      ])
    } catch (error) {
      console.error('Failed to initialize super admin dashboard:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const refreshData = async () => {
    await initializeDashboard()
  }

  return {
    // State
    systemHealth: readonly(systemHealth),
    securityAlerts: readonly(securityAlerts),
    financialOverview: readonly(financialOverview),
    allUsers: readonly(allUsers),
    systemLogs: readonly(systemLogs),
    isLoading: readonly(isLoading),
    lastUpdated: readonly(lastUpdated),
    
    // Computed
    unreadSecurityAlerts,
    criticalAlerts,
    systemStatus,
    totalUsers,
    activeUsers,
    usersByRole,
    
    // Actions
    fetchSystemHealth,
    fetchSecurityAlerts,
    fetchFinancialOverview,
    fetchAllUsers,
    fetchSystemLogs,
    resolveSecurityAlert,
    updateUserRole,
    suspendUser,
    initializeDashboard,
    refreshData
  }
})



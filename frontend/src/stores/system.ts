import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface SystemStatus {
  status: 'healthy' | 'warning' | 'error'
  uptime: string
  activeUsers: number
  version: string
  buildNumber: string
  maintenanceMode: boolean
  lastHealthCheck: Date | null
}

export const useSystemStore = defineStore('system', () => {
  // State
  const systemData = ref<SystemStatus>({
    status: 'healthy',
    uptime: '0d 0h 0m',
    activeUsers: 0,
    version: '2.0.0',
    buildNumber: '1234',
    maintenanceMode: false,
    lastHealthCheck: null
  })

  const loading = ref(false)
  const error = ref<string | null>(null)

  // Computed
  const status = computed(() => systemData.value.status)
  const uptime = computed(() => systemData.value.uptime)
  const activeUsers = computed(() => systemData.value.activeUsers)
  const version = computed(() => systemData.value.version)
  const buildNumber = computed(() => systemData.value.buildNumber)
  const maintenanceMode = computed(() => systemData.value.maintenanceMode)
  const isHealthy = computed(() => systemData.value.status === 'healthy')

  // Actions
  const loadSystemStatus = async () => {
    loading.value = true
    error.value = null

    try {
      // Mock API call - replace with actual API endpoint
      const response = await fetch('/api/system/status')
      if (response.ok) {
        const data = await response.json()
        systemData.value = {
          ...systemData.value,
          ...data
        }
      } else {
        // Fallback to mock data if API is not available
        await loadMockSystemData()
      }
    } catch (err) {
      console.warn('System status API not available, using mock data')
      await loadMockSystemData()
    } finally {
      loading.value = false
    }
  }

  const loadMockSystemData = async () => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const now = new Date()
    const startTime = new Date(now.getTime() - (Math.random() * 7 * 24 * 60 * 60 * 1000)) // Random uptime up to 7 days
    const uptimeDiff = now.getTime() - startTime.getTime()
    
    const days = Math.floor(uptimeDiff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((uptimeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((uptimeDiff % (1000 * 60 * 60)) / (1000 * 60))
    
    systemData.value = {
      status: Math.random() > 0.8 ? 'warning' : 'healthy',
      uptime: `${days}d ${hours}h ${minutes}m`,
      activeUsers: Math.floor(Math.random() * 500) + 50,
      version: '2.0.0',
      buildNumber: Math.floor(Math.random() * 9999).toString(),
      maintenanceMode: false,
      lastHealthCheck: now
    }
  }

  const performHealthCheck = async () => {
    loading.value = true
    error.value = null

    try {
      // Mock health check API call
      const response = await fetch('/api/system/health-check', {
        method: 'POST'
      })
      
      if (response.ok) {
        const data = await response.json()
        systemData.value.status = data.status || 'healthy'
        systemData.value.lastHealthCheck = new Date()
      } else {
        // Mock health check
        await new Promise(resolve => setTimeout(resolve, 1000))
        systemData.value.status = Math.random() > 0.9 ? 'warning' : 'healthy'
        systemData.value.lastHealthCheck = new Date()
      }
    } catch (err) {
      console.warn('Health check API not available, performing mock check')
      // Mock health check
      await new Promise(resolve => setTimeout(resolve, 1000))
      systemData.value.status = Math.random() > 0.9 ? 'warning' : 'healthy'
      systemData.value.lastHealthCheck = new Date()
    } finally {
      loading.value = false
    }
  }

  const toggleMaintenanceMode = async () => {
    loading.value = true
    error.value = null

    try {
      const response = await fetch('/api/system/maintenance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          enabled: !systemData.value.maintenanceMode
        })
      })

      if (response.ok) {
        systemData.value.maintenanceMode = !systemData.value.maintenanceMode
      } else {
        throw new Error('Failed to toggle maintenance mode')
      }
    } catch (err) {
      console.warn('Maintenance mode API not available, using mock toggle')
      // Mock toggle
      await new Promise(resolve => setTimeout(resolve, 500))
      systemData.value.maintenanceMode = !systemData.value.maintenanceMode
    } finally {
      loading.value = false
    }
  }

  const emergencyShutdown = async () => {
    loading.value = true
    error.value = null

    try {
      const response = await fetch('/api/system/emergency-shutdown', {
        method: 'POST'
      })

      if (!response.ok) {
        throw new Error('Emergency shutdown failed')
      }

      // In a real scenario, this would shut down the system
      console.log('Emergency shutdown initiated')
    } catch (err) {
      error.value = 'Emergency shutdown failed'
      console.error('Emergency shutdown error:', err)
    } finally {
      loading.value = false
    }
  }

  const forceLogoutAll = async () => {
    loading.value = true
    error.value = null

    try {
      const response = await fetch('/api/system/force-logout-all', {
        method: 'POST'
      })

      if (!response.ok) {
        throw new Error('Force logout failed')
      }

      console.log('All users logged out')
    } catch (err) {
      error.value = 'Force logout failed'
      console.error('Force logout error:', err)
    } finally {
      loading.value = false
    }
  }

  const lockSystem = async () => {
    loading.value = true
    error.value = null

    try {
      const response = await fetch('/api/system/lock', {
        method: 'POST'
      })

      if (!response.ok) {
        throw new Error('System lock failed')
      }

      console.log('System locked')
    } catch (err) {
      error.value = 'System lock failed'
      console.error('System lock error:', err)
    } finally {
      loading.value = false
    }
  }

  const updateActiveUsers = (count: number) => {
    systemData.value.activeUsers = count
  }

  const setSystemStatus = (newStatus: 'healthy' | 'warning' | 'error') => {
    systemData.value.status = newStatus
  }

  // Initialize store
  const initialize = async () => {
    await loadSystemStatus()
  }

  return {
    // State
    systemData,
    loading,
    error,
    
    // Computed
    status,
    uptime,
    activeUsers,
    version,
    buildNumber,
    maintenanceMode,
    isHealthy,
    
    // Actions
    loadSystemStatus,
    performHealthCheck,
    toggleMaintenanceMode,
    emergencyShutdown,
    forceLogoutAll,
    lockSystem,
    updateActiveUsers,
    setSystemStatus,
    initialize
  }
})



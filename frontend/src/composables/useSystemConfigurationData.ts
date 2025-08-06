import { ref, computed, watch, onMounted } from 'vue'
import { useNotificationStore } from '../stores/notifications'
import { roleBasedApi } from '../services/api'
import { useDashboardData } from './useDashboardData'

// Types
interface SystemSetting {
  id: string
  name: string
  key: string
  value: string | number | boolean
  type: 'string' | 'number' | 'boolean' | 'json'
  category: string
  description: string
  isSecret: boolean
  lastUpdated: string
}

interface Integration {
  id: string
  name: string
  type: string
  status: 'active' | 'inactive' | 'error'
  lastSync: string
  config: Record<string, any>
}

interface ApiKey {
  id: string
  name: string
  prefix: string
  createdAt: string
  expiresAt: string | null
  lastUsed: string | null
  status: 'active' | 'expired' | 'revoked'
  permissions: string[]
}

interface EnvironmentVariable {
  key: string
  value: string
  isSecret: boolean
  isOverridden: boolean
  source: string
}

interface ServiceConfig {
  id: string
  name: string
  status: 'running' | 'stopped' | 'error'
  version: string
  uptime: number
  memoryUsage: number
  cpuUsage: number
  configPath: string
  settings: Record<string, any>
}

export function useSystemConfigurationData() {
  // Initialize the base dashboard data composable
  const {
    isLoading,
    isRefreshing,
    refreshData: refreshBaseData
  } = useDashboardData({
    role: 'super_admin',
    autoRefresh: false,
    enableRealtime: false
  })

  const notificationStore = useNotificationStore()
  
  // State
  const systemSettings = ref<SystemSetting[]>([])
  const integrations = ref<Integration[]>([])
  const apiKeys = ref<ApiKey[]>([])
  const environmentVariables = ref<EnvironmentVariable[]>([])
  const serviceConfigs = ref<ServiceConfig[]>([])
  const selectedCategory = ref('all')
  const searchQuery = ref('')
  const categories = ref<string[]>([])
  const isEditMode = ref(false)
  const pendingChanges = ref<Record<string, any>>({})
  
  // Computed properties
  const filteredSettings = computed(() => {
    let filtered = systemSettings.value
    
    if (selectedCategory.value !== 'all') {
      filtered = filtered.filter(setting => setting.category === selectedCategory.value)
    }
    
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      filtered = filtered.filter(setting => 
        setting.name.toLowerCase().includes(query) || 
        setting.key.toLowerCase().includes(query) || 
        setting.description.toLowerCase().includes(query)
      )
    }
    
    return filtered
  })
  
  const activeIntegrations = computed(() => {
    return integrations.value.filter(integration => integration.status === 'active')
  })
  
  const activeApiKeys = computed(() => {
    return apiKeys.value.filter(key => key.status === 'active')
  })
  
  // Methods
  const fetchSystemConfiguration = async () => {
    isLoading.value = true
    
    try {
      const response = await roleBasedApi.superAdmin.getSystemSettings()
      
      if (response.data && response.data.success) {
        const data = response.data.data
        
        // Update system settings
        systemSettings.value = data.settings || []
        
        // Extract unique categories
        const uniqueCategories = new Set<string>()
        systemSettings.value.forEach(setting => {
          if (setting.category) {
            uniqueCategories.add(setting.category)
          }
        })
        categories.value = Array.from(uniqueCategories)
        
        // Update integrations
        integrations.value = data.integrations || []
        
        // Update API keys
        apiKeys.value = data.apiKeys || []
        
        // Update environment variables
        environmentVariables.value = data.environmentVariables || []
        
        // Update service configs
        serviceConfigs.value = data.services || []
      }
    } catch (error) {
      console.error('Error fetching system configuration:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to load system configuration. Please try again.',
        type: 'error',
        timeout: 5000
      })
    } finally {
      isLoading.value = false
    }
  }
  
  const refreshData = async () => {
    await fetchSystemConfiguration()
  }
  
  const updateSystemSetting = async (settingId: string, value: any) => {
    try {
      isLoading.value = true
      
      // Add to pending changes
      pendingChanges.value[settingId] = value
      
      const response = await roleBasedApi.superAdmin.updateSystemSettings({
        settingId,
        value
      })
      
      if (response.data && response.data.success) {
        // Update local setting value
        const settingIndex = systemSettings.value.findIndex(setting => setting.id === settingId)
        if (settingIndex !== -1) {
          systemSettings.value[settingIndex].value = value
          systemSettings.value[settingIndex].lastUpdated = new Date().toISOString()
        }
        
        // Remove from pending changes
        delete pendingChanges.value[settingId]
        
        notificationStore.addNotification({
          title: 'Success',
          message: 'System setting updated successfully',
          type: 'success',
          timeout: 3000
        })
      }
    } catch (error) {
      console.error('Error updating system setting:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to update system setting. Please try again.',
        type: 'error',
        timeout: 5000
      })
      
      // Remove from pending changes
      delete pendingChanges.value[settingId]
    } finally {
      isLoading.value = false
    }
  }
  
  const updateIntegrationStatus = async (integrationId: string, status: 'active' | 'inactive') => {
    try {
      isLoading.value = true
      const response = await roleBasedApi.superAdmin.updateIntegration(integrationId, { status })
      
      if (response.data && response.data.success) {
        // Update local integration status
        const integrationIndex = integrations.value.findIndex(integration => integration.id === integrationId)
        if (integrationIndex !== -1) {
          integrations.value[integrationIndex].status = status
        }
        
        notificationStore.addNotification({
          title: 'Success',
          message: `Integration ${status === 'active' ? 'activated' : 'deactivated'} successfully`,
          type: 'success',
          timeout: 3000
        })
      }
    } catch (error) {
      console.error('Error updating integration status:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to update integration status. Please try again.',
        type: 'error',
        timeout: 5000
      })
    } finally {
      isLoading.value = false
    }
  }
  
  const createApiKey = async (name: string, permissions: string[], expiresAt?: string) => {
    try {
      isLoading.value = true
      const response = await roleBasedApi.superAdmin.createApiKey({
        name,
        permissions,
        expiresAt
      })
      
      if (response.data && response.data.success) {
        // Add new API key to the list
        apiKeys.value.push(response.data.data)
        
        notificationStore.addNotification({
          title: 'Success',
          message: 'API key created successfully',
          type: 'success',
          timeout: 3000
        })
        
        // Return the newly created key for display
        return response.data.data
      }
    } catch (error) {
      console.error('Error creating API key:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to create API key. Please try again.',
        type: 'error',
        timeout: 5000
      })
      return null
    } finally {
      isLoading.value = false
    }
  }
  
  const revokeApiKey = async (keyId: string) => {
    try {
      isLoading.value = true
      const response = await roleBasedApi.superAdmin.revokeApiKey(keyId)
      
      if (response.data && response.data.success) {
        // Update local API key status
        const keyIndex = apiKeys.value.findIndex(key => key.id === keyId)
        if (keyIndex !== -1) {
          apiKeys.value[keyIndex].status = 'revoked'
        }
        
        notificationStore.addNotification({
          title: 'Success',
          message: 'API key revoked successfully',
          type: 'success',
          timeout: 3000
        })
      }
    } catch (error) {
      console.error('Error revoking API key:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to revoke API key. Please try again.',
        type: 'error',
        timeout: 5000
      })
    } finally {
      isLoading.value = false
    }
  }
  
  const restartService = async (serviceId: string) => {
    try {
      isLoading.value = true
      const response = await roleBasedApi.superAdmin.restartService(serviceId)
      
      if (response.data && response.data.success) {
        // Update local service status
        const serviceIndex = serviceConfigs.value.findIndex(service => service.id === serviceId)
        if (serviceIndex !== -1) {
          serviceConfigs.value[serviceIndex].status = 'running'
          serviceConfigs.value[serviceIndex].uptime = 0
        }
        
        notificationStore.addNotification({
          title: 'Success',
          message: 'Service restarted successfully',
          type: 'success',
          timeout: 3000
        })
      }
    } catch (error) {
      console.error('Error restarting service:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to restart service. Please try again.',
        type: 'error',
        timeout: 5000
      })
    } finally {
      isLoading.value = false
    }
  }
  
  // Utility functions
  const formatUptime = (seconds: number): string => {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`
    }
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }
  
  const getSettingValueDisplay = (setting: SystemSetting): string => {
    if (setting.isSecret) {
      return '••••••••'
    }
    
    if (setting.type === 'boolean') {
      return setting.value ? 'Enabled' : 'Disabled'
    }
    
    if (setting.type === 'json') {
      try {
        return JSON.stringify(JSON.parse(setting.value as string), null, 2)
      } catch {
        return String(setting.value)
      }
    }
    
    return String(setting.value)
  }
  
  // Lifecycle hooks
  onMounted(async () => {
    await fetchSystemConfiguration()
  })
  
  return {
    // State
    isLoading,
    isRefreshing,
    systemSettings,
    integrations,
    apiKeys,
    environmentVariables,
    serviceConfigs,
    selectedCategory,
    searchQuery,
    categories,
    isEditMode,
    pendingChanges,
    
    // Computed
    filteredSettings,
    activeIntegrations,
    activeApiKeys,
    
    // Methods
    refreshData,
    updateSystemSetting,
    updateIntegrationStatus,
    createApiKey,
    revokeApiKey,
    restartService,
    
    // Utility functions
    formatUptime,
    getSettingValueDisplay
  }
}

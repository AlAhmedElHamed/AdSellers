import { ref, computed, inject, onMounted } from 'vue'
import { useNotificationStore } from '../stores/notifications'
import { useDashboardData, type DashboardDataOptions } from './useDashboardData'
import { roleBasedApi } from '../services/api'

// Define User and UserActivity types if they don't exist in the project
interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  role: string
  status: 'active' | 'inactive' | 'suspended'
  name?: string
}

interface UserActivity {
  id: string
  type: string
  activity: string
  description?: string
  timestamp: Date
  user: {
    id: string
    name: string
  }
}

/**
 * Composable for managing User Management data in the Super Admin dashboard
 * Extends the base useDashboardData composable with user-specific functionality
 */
export function useUserManagementData() {
  // Try to inject dashboard data from parent component if available
  const injectedDashboardData = inject('dashboardData', null)
  
  // Use injected data or create new instance with proper options
  const dashboardOptions: DashboardDataOptions = {
    role: 'super_admin',
    autoRefresh: true,
    enableRealtime: true
  }
  
  const {
    isLoading,
    isRefreshing,
    error,
    lastUpdated,
    refreshData
  } = injectedDashboardData || useDashboardData(dashboardOptions)

  const notificationStore = useNotificationStore()
  
  // User-specific state
  const selectedUser = ref<User | null>(null)
  const showCreateUser = ref(false)
  const showBulkActions = ref(false)
  const isCreatingUser = ref(false)
  const activityFilter = ref('all')
  const currentPage = ref(1)
  const itemsPerPage = ref(10)
  const totalItems = computed(() => userManagementData.value?.totalUsers || 0)
  
  // New user form state
  const newUser = ref({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
    status: 'active',
    sendWelcomeEmail: true
  })

  // User management data from API
  const userManagementData = ref<any>(null)
  const userManagementError = ref<string | null>(null)

  // Computed properties
  const userStats = computed(() => {
    if (!userManagementData.value?.stats) {
      return {
        total: 0,
        totalGrowth: 0,
        active: 0,
        activeGrowth: 0,
        newThisMonth: 0,
        newGrowth: 0,
        suspended: 0,
        suspendedChange: 0
      }
    }
    
    return {
      total: userManagementData.value.stats.total || 0,
      totalGrowth: userManagementData.value.stats.totalGrowth || 0,
      active: userManagementData.value.stats.active || 0,
      activeGrowth: userManagementData.value.stats.activeGrowth || 0,
      newThisMonth: userManagementData.value.stats.newThisMonth || 0,
      newGrowth: userManagementData.value.stats.newGrowth || 0,
      suspended: userManagementData.value.stats.suspended || 0,
      suspendedChange: userManagementData.value.stats.suspendedChange || 0
    }
  })

  const recentActivities = computed(() => {
    return userManagementData.value?.activities || []
  })

  const filteredActivities = computed(() => {
    if (activityFilter.value === 'all') {
      return recentActivities.value
    }
    return recentActivities.value.filter((activity: UserActivity) => activity.type === activityFilter.value)
  })

  const totalPages = computed(() => {
    return Math.ceil(totalItems.value / itemsPerPage.value)
  })

  const visiblePages = computed(() => {
    const pages = []
    const start = Math.max(1, currentPage.value - 2)
    const end = Math.min(totalPages.value, currentPage.value + 2)
    
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
    
    return pages
  })

  // Methods
  const selectUser = (user: User) => {
    selectedUser.value = user
  }

  const handleUserUpdate = (updatedUser: User) => {
    selectedUser.value = updatedUser
    notificationStore.addNotification({
      type: 'success',
      message: 'User updated successfully'
    })
    
    // Refresh dashboard data to reflect changes
    refreshData()
  }

  const createUser = async () => {
    isCreatingUser.value = true
    try {
      // API call to create user
      await roleBasedApi.superAdmin.createUser(newUser.value)
      
      notificationStore.addNotification({
        type: 'success',
        message: `User ${newUser.value.firstName} ${newUser.value.lastName} created successfully`
      })
      
      // Reset form
      newUser.value = {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        role: '',
        status: 'active',
        sendWelcomeEmail: true
      }
      
      showCreateUser.value = false
      
      // Refresh data to get updated stats
      loadUserManagementData()
      
    } catch (error) {
      console.error('Failed to create user:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to create user'
      })
    } finally {
      isCreatingUser.value = false
    }
  }

  const exportUsers = async () => {
    notificationStore.addNotification({
      type: 'info',
      message: 'Preparing user export...'
    })
    
    try {
      const response = await roleBasedApi.superAdmin.exportUsers()
      
      // If the API returns a download URL
      if (response.data?.downloadUrl) {
        window.open(response.data.downloadUrl, '_blank')
      }
      
      notificationStore.addNotification({
        type: 'success',
        message: 'User data exported successfully'
      })
    } catch (error) {
      console.error('Failed to export users:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to export user data'
      })
    }
  }

  const refreshActivities = async () => {
    notificationStore.addNotification({
      type: 'info',
      message: 'Refreshing user activities...'
    })
    
    try {
      isRefreshing.value = true
      await loadUserActivities()
      
      notificationStore.addNotification({
        type: 'success',
        message: 'Activities refreshed'
      })
    } catch (error) {
      console.error('Failed to refresh activities:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to refresh activities'
      })
    } finally {
      isRefreshing.value = false
    }
  }

  const viewUserDetails = (user: User) => {
    selectedUser.value = user
    notificationStore.addNotification({
      type: 'info',
      message: `Viewing details for ${user.name || user.firstName + ' ' + user.lastName}`
    })
  }

  const viewActivityDetails = (activity: UserActivity) => {
    notificationStore.addNotification({
      type: 'info',
      message: `Viewing activity details for ${activity.activity}`
    })
  }

  const changePage = async (page: number) => {
    if (page >= 1 && page <= totalPages.value) {
      currentPage.value = page
      await loadUserManagementData()
    }
  }

  const formatDateTime = (date: string | Date) => {
    return new Date(date).toLocaleString()
  }

  // API methods
  const loadUserManagementData = async () => {
    try {
      isLoading.value = true
      userManagementError.value = null
      
      const params = {
        page: currentPage.value,
        limit: itemsPerPage.value,
        filter: activityFilter.value !== 'all' ? activityFilter.value : undefined
      }
      
      const response = await roleBasedApi.superAdmin.getUserManagement(params)
      
      if (response.data?.success) {
        userManagementData.value = response.data.data
        lastUpdated.value = new Date()
      } else {
        throw new Error(response.data?.message || 'Failed to load user management data')
      }
    } catch (error) {
      console.error('Failed to load user management data:', error)
      userManagementError.value = error instanceof Error ? error.message : 'Unknown error occurred'
      
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load user management data'
      })
    } finally {
      isLoading.value = false
    }
  }
  
  const loadUserActivities = async () => {
    try {
      const response = await roleBasedApi.superAdmin.getUserActivities()
      
      if (response.data?.success) {
        if (userManagementData.value) {
          userManagementData.value.activities = response.data.data.activities
        }
        lastUpdated.value = new Date()
      } else {
        throw new Error(response.data?.message || 'Failed to load user activities')
      }
    } catch (error) {
      console.error('Failed to load user activities:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load user activities'
      })
    }
  }
  
  // Lifecycle hooks
  onMounted(() => {
    loadUserManagementData()
  })
  
  return {
    // Base dashboard data
    isLoading,
    isRefreshing,
    error: computed(() => error.value || userManagementError.value),
    lastUpdated,
    refreshData: loadUserManagementData,
    
    // User management specific data
    userStats,
    recentActivities,
    filteredActivities,
    selectedUser,
    showCreateUser,
    showBulkActions,
    isCreatingUser,
    activityFilter,
    currentPage,
    itemsPerPage,
    totalItems,
    totalPages,
    visiblePages,
    newUser,
    
    // Methods
    selectUser,
    handleUserUpdate,
    createUser,
    exportUsers,
    refreshActivities,
    viewUserDetails,
    viewActivityDetails,
    changePage,
    
    // Formatters
    formatDateTime
  }
}

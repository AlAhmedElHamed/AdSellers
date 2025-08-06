import { defineStore } from 'pinia'
import { ref, computed, readonly } from 'vue'
import type { User, LoginRequest, RegisterRequest, AuthResponse, TwoFactorSetupResponse, UserRole } from '@/types/auth'
import { authService } from '@/services/authService'
import { useRouter } from 'vue-router'
import { useNotificationStore } from './notifications'
import { 
  USER_ROLES, 
  isAdSellersEmployee, 
  isCustomer, 
  isAdmin, 
  hasPermission as checkPermission,
  canAccessDashboard,
  getDefaultRoute,
  getAvailableDashboards,
  getRoleDisplayName
} from '@/types/roles'

export const useAuthStore = defineStore('auth', () => {
  // Helper function to safely parse JSON from localStorage
  const parseStoredUser = (): User | null => {
    try {
      const storedUser = localStorage.getItem('auth_user')
      return storedUser ? JSON.parse(storedUser) : null
    } catch (error) {
      console.error('Failed to parse stored user data:', error)
      return null
    }
  }

  // State
  const user = ref<User | null>(parseStoredUser())
  const accessToken = ref<string | null>(localStorage.getItem('accessToken'))
  const refreshToken = ref<string | null>(localStorage.getItem('refreshToken'))
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const loginAttempts = ref(0)
  const lastLoginAttempt = ref<Date | null>(null)
  const twoFactorRequired = ref(false)
  const twoFactorSetup = ref<TwoFactorSetupResponse | null>(null)

  // Computed
  const isAuthenticated = computed(() => !!accessToken.value && !!user.value)
  
  // Legacy computed property for test compatibility
  const token = computed(() => accessToken.value)
  
  // Role-based computed properties using new role system
  const userRole = computed(() => user.value?.primaryRole)
  const isAdSellersEmployeeUser = computed(() => 
    userRole.value ? isAdSellersEmployee(userRole.value) : false
  )
  const isCustomerUser = computed(() => 
    userRole.value ? isCustomer(userRole.value) : false
  )
  const isAdminUser = computed(() => 
    userRole.value ? isAdmin(userRole.value) : false
  )
  const isSuperAdmin = computed(() => userRole.value === USER_ROLES.SUPER_ADMIN)
  const isTechSupport = computed(() => userRole.value === USER_ROLES.TECH_SUPPORT)
  const isAgency = computed(() => userRole.value === USER_ROLES.AGENCY)
  const isMediaBuyer = computed(() => userRole.value === USER_ROLES.MEDIA_BUYER)
  
  const roleDisplayName = computed(() => 
    userRole.value ? getRoleDisplayName(userRole.value) : 'Unknown'
  )
  
  const defaultDashboardRoute = computed(() => 
    userRole.value ? getDefaultRoute(userRole.value) : '/agency'
  )
  
  const availableDashboards = computed(() => 
    userRole.value ? getAvailableDashboards(userRole.value) : []
  )
  
  const hasRole = computed(() => (role: UserRole) => userRole.value === role)
  const hasPermission = computed(() => (permission: string) => 
    userRole.value ? checkPermission(userRole.value, permission as any) : false
  )
  
  const canAccessDashboardRole = computed(() => (dashboardRole: UserRole) => 
    userRole.value ? canAccessDashboard(userRole.value, dashboardRole) : false
  )
  const canRetryLogin = computed(() => {
    if (loginAttempts.value < 3) return true
    if (!lastLoginAttempt.value) return true
    
    const timeDiff = Date.now() - lastLoginAttempt.value.getTime()
    return timeDiff > 15 * 60 * 1000 // 15 minutes
  })

  // Actions
  const setTokens = (tokens: { accessToken: string; refreshToken: string }) => {
    accessToken.value = tokens.accessToken
    refreshToken.value = tokens.refreshToken
    
    // Debug localStorage before setting
    console.log('🔑 AuthStore - Before setting tokens, localStorage available:', typeof localStorage !== 'undefined')
    
    try {
      localStorage.setItem('accessToken', tokens.accessToken)
      localStorage.setItem('refreshToken', tokens.refreshToken)
      // Also save to legacy keys for test compatibility
      localStorage.setItem('auth_token', tokens.accessToken)
      console.log('🔑 AuthStore - Tokens set, auth_token in localStorage:', localStorage.getItem('auth_token'))
    } catch (error) {
      console.error('🔑 AuthStore - Error setting tokens in localStorage:', error)
    }
  }

  const clearTokens = () => {
    accessToken.value = null
    refreshToken.value = null
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    // Also clear legacy keys for test compatibility
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }

  const setUser = (userData: User) => {
    user.value = userData
    
    // Debug localStorage before setting
    console.log('👤 AuthStore - Before setting user, localStorage available:', typeof localStorage !== 'undefined')
    
    try {
      // Also save to legacy key for test compatibility
      localStorage.setItem('auth_user', JSON.stringify(userData))
      console.log('👤 AuthStore - User set, auth_user in localStorage:', localStorage.getItem('auth_user') ? 'exists' : 'missing')
    } catch (error) {
      console.error('👤 AuthStore - Error setting user in localStorage:', error)
    }
  }

  const clearUser = () => {
    user.value = null
    // Also clear legacy key for test compatibility
    localStorage.removeItem('auth_user')
  }

  const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
    try {
      isLoading.value = true
      error.value = null // Clear any previous errors
      lastLoginAttempt.value = new Date()

      const response = await authService.login(credentials)
      
      if (response.requiresTwoFactor) {
        twoFactorRequired.value = true
        return response
      }

      if (response.user && response.accessToken && response.refreshToken) {
        setUser(response.user)
        setTokens({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken
        })
        
        // Reset login attempts on successful login
        loginAttempts.value = 0
        twoFactorRequired.value = false
      }

      return response
    } catch (err: any) {
      loginAttempts.value++
      error.value = err.message || 'Login failed'
      
      if (err.response?.status === 429) {
        error.value = 'Too many login attempts. Please try again later.'
        throw new Error(error.value)
      }
      
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const register = async (userData: RegisterRequest): Promise<AuthResponse> => {
    try {
      isLoading.value = true
      const response = await authService.register(userData)
      
      if (response.user && response.accessToken && response.refreshToken) {
        setUser(response.user)
        setTokens({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken
        })
      }

      return response
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const verifyTwoFactor = async (code: string, method: 'totp' | 'sms' | 'email' = 'totp'): Promise<AuthResponse> => {
    try {
      isLoading.value = true
      const response = await authService.verifyTwoFactor(code, method)
      
      if (response.user && response.accessToken && response.refreshToken) {
        setUser(response.user)
        setTokens({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken
        })
        
        twoFactorRequired.value = false
        loginAttempts.value = 0
      }

      return response
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const logout = async () => {
    try {
      isLoading.value = true
      
      if (accessToken.value) {
        await authService.logout()
      }
    } catch (error) {
      // Logout error
    } finally {
      clearTokens()
      clearUser()
      twoFactorRequired.value = false
      twoFactorSetup.value = null
      isLoading.value = false
    }
  }

  const refreshAccessToken = async (): Promise<boolean> => {
    try {
      if (!refreshToken.value) return false

      const response = await authService.refreshToken(refreshToken.value)
      
      if (response.accessToken && response.refreshToken) {
        setTokens({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken
        })
        return true
      }
      
      return false
    } catch (error) {
      console.error('Token refresh error:', error)
      await logout()
      return false
    }
  }

  const checkAuth = async (): Promise<boolean> => {
    console.log('🔍 AuthStore - checkAuth called, accessToken:', !!accessToken.value)
    try {
      if (!accessToken.value) {
        console.log('🔍 AuthStore - No access token, returning false')
        return false
      }

      console.log('🔍 AuthStore - Getting user profile...')
      const userData = await authService.getProfile()
      console.log('🔍 AuthStore - Profile received:', userData)
      setUser(userData)
      console.log('🔍 AuthStore - User set, isAuthenticated:', !!accessToken.value && !!userData)
      return true
    } catch (error: any) {
      console.log('🔍 AuthStore - checkAuth error:', error)
      if (error.response?.status === 401) {
        console.log('🔍 AuthStore - 401 error, trying to refresh token...')
        // Try to refresh token
        const refreshed = await refreshAccessToken()
        if (refreshed) {
          console.log('🔍 AuthStore - Token refreshed, retrying checkAuth...')
          return await checkAuth()
        }
      }
      
      console.log('🔍 AuthStore - Clearing tokens and user due to error')
      clearTokens()
      clearUser()
      return false
    }
  }

  const updateProfile = async (profileData: Partial<User>): Promise<User> => {
    try {
      isLoading.value = true
      const updatedUser = await authService.updateProfile(profileData)
      setUser(updatedUser)
      return updatedUser
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
    try {
      isLoading.value = true
      await authService.changePassword(currentPassword, newPassword)
      
      const notificationStore = useNotificationStore()
      notificationStore.success('Password changed successfully')
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const forgotPassword = async (email: string): Promise<void> => {
    try {
      isLoading.value = true
      await authService.forgotPassword(email)
      
      const notificationStore = useNotificationStore()
      notificationStore.success('Password reset email sent')
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const resetPassword = async (token: string, password: string): Promise<void> => {
    try {
      isLoading.value = true
      await authService.resetPassword(token, password)
      
      const notificationStore = useNotificationStore()
      notificationStore.success('Password reset successfully')
      
      // Navigate to login
      const router = useRouter()
      router.push('/auth/login')
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const setupTwoFactor = async (): Promise<TwoFactorSetupResponse> => {
    try {
      isLoading.value = true
      const setup = await authService.setupTwoFactor()
      twoFactorSetup.value = setup
      return setup
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const enableTwoFactor = async (code: string): Promise<{ backupCodes: string[] }> => {
    try {
      isLoading.value = true
      const result = await authService.enableTwoFactor(code)
      
      // Update user to reflect 2FA is enabled
      if (user.value) {
        user.value.twoFactorEnabled = true
      }
      
      twoFactorSetup.value = null
      
      const notificationStore = useNotificationStore()
      notificationStore.success('Two-factor authentication enabled')
      
      return result
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const disableTwoFactor = async (password: string): Promise<void> => {
    try {
      isLoading.value = true
      await authService.disableTwoFactor(password)
      
      // Update user to reflect 2FA is disabled
      if (user.value) {
        user.value.twoFactorEnabled = false
      }
      
      const notificationStore = useNotificationStore()
      notificationStore.success('Two-factor authentication disabled')
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const initializeAuth = async () => {
    console.log('🔍 AuthStore - Initializing auth state...')
    if (accessToken.value && !user.value) {
      console.log('🔍 AuthStore - Token found but no user, checking auth...')
      await checkAuth()
    }
  }

  // Legacy method for test compatibility
  const initializeFromStorage = async () => {
    // Load from legacy localStorage keys for test compatibility
    const storedToken = localStorage.getItem('auth_token')
    const storedUser = localStorage.getItem('auth_user')
    
    console.log('🔍 AuthStore - initializeFromStorage called')
    console.log('🔍 AuthStore - storedToken:', storedToken)
    console.log('🔍 AuthStore - storedUser:', storedUser)
    
    if (storedToken && storedUser) {
      try {
        accessToken.value = storedToken
        user.value = JSON.parse(storedUser)
        // Set isAuthenticated to true when we have both token and user
        isAuthenticated.value = true
        console.log('🔍 AuthStore - User and token loaded from localStorage:', user.value)
      } catch (error) {
        console.error('Failed to parse stored user data:', error)
      }
    } else {
      console.log('🔍 AuthStore - Missing token or user in localStorage')
    }
    
    // Don't call initializeAuth() as it might override our test data
    // Only call it if we don't have user data from localStorage
    if (!user.value && accessToken.value) {
      console.log('🔍 AuthStore - No user but token exists, calling initializeAuth')
      return await initializeAuth()
    }
    
    return Promise.resolve()
  }

  // Test helper method to set error state
  const setError = (errorMessage: string | null) => {
    error.value = errorMessage
  }

  // Auto-initialize when store is created
  if (typeof window !== 'undefined') {
    initializeAuth()
  }

  return {
    // State
    user,  // Allow direct setting for tests
    accessToken: readonly(accessToken),
    refreshToken: readonly(refreshToken),
    isLoading: readonly(isLoading),
    error: readonly(error),
    loginAttempts: readonly(loginAttempts),
    twoFactorRequired: readonly(twoFactorRequired),
    twoFactorSetup: readonly(twoFactorSetup),
    
    // Computed - Role-based properties
    isAuthenticated,
    token,
    userRole,
    isAdSellersEmployeeUser,
    isCustomerUser,
    isAdminUser,
    isSuperAdmin,
    isTechSupport,
    isAgency,
    isMediaBuyer,
    roleDisplayName,
    defaultDashboardRoute,
    availableDashboards,
    hasRole,
    hasPermission,
    canAccessDashboardRole,
    canRetryLogin,
    
    // Actions
    login,
    register,
    verifyTwoFactor,
    logout,
    refreshAccessToken,
    checkAuth,
    initializeAuth,
    initializeFromStorage,
    updateProfile,
    changePassword,
    forgotPassword,
    setError,
    resetPassword,
    setupTwoFactor,
    enableTwoFactor,
    disableTwoFactor,
    setTokens, // Expose for testing
    clearTokens // Expose for testing
  }
})



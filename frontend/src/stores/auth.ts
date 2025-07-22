import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginRequest, RegisterRequest, AuthResponse, TwoFactorSetupResponse } from '@/types/auth'
import { authService } from '@/services/authService'
import { useRouter } from 'vue-router'
import { useNotificationStore } from './notifications'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(localStorage.getItem('accessToken'))
  const refreshToken = ref<string | null>(localStorage.getItem('refreshToken'))
  const isLoading = ref(false)
  const loginAttempts = ref(0)
  const lastLoginAttempt = ref<Date | null>(null)
  const twoFactorRequired = ref(false)
  const twoFactorSetup = ref<TwoFactorSetupResponse | null>(null)

  // Computed
  const isAuthenticated = computed(() => !!accessToken.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isSuperAdmin = computed(() => user.value?.role === 'super_admin')
  const hasRole = computed(() => (role: string) => user.value?.role === role)
  const hasPermission = computed(() => (permission: string) => 
    user.value?.permissions?.includes(permission) || false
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
    localStorage.setItem('accessToken', tokens.accessToken)
    localStorage.setItem('refreshToken', tokens.refreshToken)
  }

  const clearTokens = () => {
    accessToken.value = null
    refreshToken.value = null
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  }

  const setUser = (userData: User) => {
    user.value = userData
  }

  const clearUser = () => {
    user.value = null
  }

  const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
    try {
      isLoading.value = true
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
        
        // Navigate to dashboard
        const router = useRouter()
        router.push('/dashboard')
      }

      return response
    } catch (error: any) {
      loginAttempts.value++
      
      if (error.response?.status === 429) {
        throw new Error('Too many login attempts. Please try again later.')
      }
      
      throw error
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
        
        // Navigate to dashboard
        const router = useRouter()
        router.push('/dashboard')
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
        
        // Navigate to dashboard
        const router = useRouter()
        router.push('/dashboard')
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
      console.error('Logout error:', error)
    } finally {
      clearTokens()
      clearUser()
      twoFactorRequired.value = false
      twoFactorSetup.value = null
      isLoading.value = false
      
      // Navigate to login
      const router = useRouter()
      router.push('/auth/login')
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
    try {
      if (!accessToken.value) return false

      const userData = await authService.getProfile()
      setUser(userData)
      return true
    } catch (error: any) {
      if (error.response?.status === 401) {
        // Try to refresh token
        const refreshed = await refreshAccessToken()
        if (refreshed) {
          return await checkAuth()
        }
      }
      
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

  return {
    // State
    user: readonly(user),
    accessToken: readonly(accessToken),
    refreshToken: readonly(refreshToken),
    isLoading: readonly(isLoading),
    loginAttempts: readonly(loginAttempts),
    twoFactorRequired: readonly(twoFactorRequired),
    twoFactorSetup: readonly(twoFactorSetup),
    
    // Computed
    isAuthenticated,
    isAdmin,
    isSuperAdmin,
    hasRole,
    hasPermission,
    canRetryLogin,
    
    // Actions
    login,
    register,
    verifyTwoFactor,
    logout,
    refreshAccessToken,
    checkAuth,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    setupTwoFactor,
    enableTwoFactor,
    disableTwoFactor
  }
})

import type { App } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

// Auth plugin for global authentication functionality
export const authPlugin = {
  install(app: App) {
    // Global auth properties and methods
    app.config.globalProperties.$auth = {
      // User access
      get user() {
        const authStore = useAuthStore()
        return authStore.user
      },

      get isAuthenticated() {
        const authStore = useAuthStore()
        return authStore.isAuthenticated
      },

      get isLoading() {
        const authStore = useAuthStore()
        return authStore.isLoading
      },

      // Role checks
      hasRole(role: string | string[]) {
        const authStore = useAuthStore()
        if (!authStore.user) return false
        
        if (Array.isArray(role)) {
          return role.includes(authStore.user.role)
        }
        return authStore.user.role === role
      },

      // Permission checks
      hasPermission(permission: string | string[]) {
        const authStore = useAuthStore()
        if (!authStore.user || !authStore.user.permissions) return false
        
        if (Array.isArray(permission)) {
          return permission.some(p => authStore.user?.permissions.includes(p))
        }
        return authStore.user.permissions.includes(permission)
      },

      // Admin checks
      get isAdmin() {
        const authStore = useAuthStore()
        return authStore.isAdmin
      },

      get isSuperAdmin() {
        const authStore = useAuthStore()
        return authStore.isSuperAdmin
      },

      // Team checks
      get hasTeam() {
        const authStore = useAuthStore()
        return !!authStore.user?.teamId
      },

      hasTeamRole(role: string | string[]) {
        const authStore = useAuthStore()
        if (!authStore.user?.team) return false
        
        // This would need to be implemented based on team membership structure
        // For now, return true if user has a team
        return !!authStore.user.teamId
      },

      // Authentication actions
      async login(credentials: any) {
        const authStore = useAuthStore()
        const notificationStore = useNotificationStore()
        
        try {
          await authStore.login(credentials)
          notificationStore.loginSuccess()
        } catch (error: any) {
          notificationStore.loginError(error.message)
          throw error
        }
      },

      async logout() {
        const authStore = useAuthStore()
        const notificationStore = useNotificationStore()
        
        try {
          await authStore.logout()
          notificationStore.logoutSuccess()
        } catch (error: any) {
          console.error('Logout error:', error)
          // Still clear local state even if API call fails
          notificationStore.logoutSuccess()
        }
      },

      async register(userData: any) {
        const authStore = useAuthStore()
        const notificationStore = useNotificationStore()
        
        try {
          await authStore.register(userData)
          notificationStore.registrationSuccess()
        } catch (error: any) {
          notificationStore.registrationError(error.message)
          throw error
        }
      }
    }

    // Global auth directive for conditional rendering
    app.directive('auth', {
      mounted(el, binding) {
        const authStore = useAuthStore()
        
        if (!authStore.isAuthenticated) {
          el.style.display = 'none'
        }
      },
      updated(el, binding) {
        const authStore = useAuthStore()
        
        if (!authStore.isAuthenticated) {
          el.style.display = 'none'
        } else {
          el.style.display = ''
        }
      }
    })

    // Role-based directive
    app.directive('role', {
      mounted(el, binding) {
        const authStore = useAuthStore()
        const requiredRole = binding.value
        
        if (!authStore.user || !authStore.hasRole(requiredRole)) {
          el.style.display = 'none'
        }
      },
      updated(el, binding) {
        const authStore = useAuthStore()
        const requiredRole = binding.value
        
        if (!authStore.user || !authStore.hasRole(requiredRole)) {
          el.style.display = 'none'
        } else {
          el.style.display = ''
        }
      }
    })

    // Permission-based directive
    app.directive('permission', {
      mounted(el, binding) {
        const authStore = useAuthStore()
        const requiredPermission = binding.value
        
        if (!authStore.user || !authStore.hasPermission(requiredPermission)) {
          el.style.display = 'none'
        }
      },
      updated(el, binding) {
        const authStore = useAuthStore()
        const requiredPermission = binding.value
        
        if (!authStore.user || !authStore.hasPermission(requiredPermission)) {
          el.style.display = 'none'
        } else {
          el.style.display = ''
        }
      }
    })
  }
}

// Composable for auth functionality
export function useAuth() {
  const authStore = useAuthStore()
  const notificationStore = useNotificationStore()

  return {
    // State
    user: computed(() => authStore.user),
    isAuthenticated: computed(() => authStore.isAuthenticated),
    isLoading: computed(() => authStore.isLoading),
    twoFactorRequired: computed(() => authStore.twoFactorRequired),
    
    // Computed
    isAdmin: computed(() => authStore.isAdmin),
    isSuperAdmin: computed(() => authStore.isSuperAdmin),
    hasTeam: computed(() => !!authStore.user?.teamId),
    
    // Methods
    hasRole: (role: string | string[]) => {
      if (!authStore.user) return false
      if (Array.isArray(role)) {
        return role.includes(authStore.user.role)
      }
      return authStore.user.role === role
    },
    
    hasPermission: (permission: string | string[]) => {
      if (!authStore.user || !authStore.user.permissions) return false
      if (Array.isArray(permission)) {
        return permission.some(p => authStore.user?.permissions.includes(p))
      }
      return authStore.user.permissions.includes(permission)
    },
    
    // Actions
    login: authStore.login,
    register: authStore.register,
    logout: authStore.logout,
    verifyTwoFactor: authStore.verifyTwoFactor,
    updateProfile: authStore.updateProfile,
    changePassword: authStore.changePassword,
    forgotPassword: authStore.forgotPassword,
    resetPassword: authStore.resetPassword,
    setupTwoFactor: authStore.setupTwoFactor,
    enableTwoFactor: authStore.enableTwoFactor,
    disableTwoFactor: authStore.disableTwoFactor
  }
}



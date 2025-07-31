import type { App } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

// Notifications plugin
export const notificationPlugin = {
  install(app: App) {
    const notificationStore = useNotificationStore()

    // Make notification methods available globally
    app.config.globalProperties.$notify = {
      success: notificationStore.success,
      error: notificationStore.error,
      warning: notificationStore.warning,
      info: notificationStore.info,
      
      // Common notifications
      loginSuccess: notificationStore.loginSuccess,
      logoutSuccess: notificationStore.logoutSuccess,
      registrationSuccess: notificationStore.registrationSuccess,
      profileUpdated: notificationStore.profileUpdated,
      passwordChanged: notificationStore.passwordChanged,
      emailVerified: notificationStore.emailVerified,
      twoFactorEnabled: notificationStore.twoFactorEnabled,
      twoFactorDisabled: notificationStore.twoFactorDisabled,
      
      // Error notifications
      loginError: notificationStore.loginError,
      registrationError: notificationStore.registrationError,
      networkError: notificationStore.networkError,
      unauthorizedError: notificationStore.unauthorizedError,
      forbiddenError: notificationStore.forbiddenError,
      validationError: notificationStore.validationError,
      
      // API error handling
      handleApiError: notificationStore.handleApiError
    }

    // Provide notification store
    app.provide('notificationStore', notificationStore)
  }
}

// Composable for notifications
export function useNotifications() {
  return useNotificationStore()
}

export default notificationPlugin



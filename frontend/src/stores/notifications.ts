import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { Notyf } from 'notyf'

export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
  persistent?: boolean
  actions?: NotificationAction[]
  timestamp: Date
  read: boolean
}

export interface NotificationAction {
  label: string
  action: () => void
  style?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info'
}

export const useNotificationStore = defineStore('notifications', () => {
  // State
  const notifications = ref<Notification[]>([])
  const notyf = new Notyf({
    duration: 4000,
    position: {
      x: 'right',
      y: 'top'
    },
    types: [
      {
        type: 'success',
        background: '#28a745',
        icon: {
          className: 'fas fa-check',
          tagName: 'i',
          color: 'white'
        }
      },
      {
        type: 'error',
        background: '#dc3545',
        icon: {
          className: 'fas fa-times',
          tagName: 'i',
          color: 'white'
        }
      },
      {
        type: 'warning',
        background: '#ffc107',
        icon: {
          className: 'fas fa-exclamation-triangle',
          tagName: 'i',
          color: 'white'
        }
      },
      {
        type: 'info',
        background: '#17a2b8',
        icon: {
          className: 'fas fa-info-circle',
          tagName: 'i',
          color: 'white'
        }
      }
    ]
  })

  // Computed
  const unreadCount = computed(() => notifications.value.filter(n => !n.read).length)
  const recentNotifications = computed(() => 
    notifications.value
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 10)
  )

  // Actions
  const generateId = (): string => {
    return `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): string => {
    const id = generateId()
    const newNotification: Notification = {
      id,
      timestamp: new Date(),
      read: false,
      duration: 4000,
      ...notification
    }

    notifications.value.unshift(newNotification)

    // Auto-remove non-persistent notifications after duration
    if (!newNotification.persistent && newNotification.duration && newNotification.duration > 0) {
      setTimeout(() => {
        removeNotification(id)
      }, newNotification.duration)
    }

    return id
  }

  const success = (title: string, message?: string, options?: Partial<Notification>): string => {
    // Show toast notification
    notyf.success(message || title)
    
    // Add to notification center
    return addNotification({
      type: 'success',
      title,
      message,
      ...options
    })
  }

  const error = (title: string, message?: string, options?: Partial<Notification>): string => {
    // Show toast notification
    notyf.error(message || title)
    
    // Add to notification center
    return addNotification({
      type: 'error',
      title,
      message,
      persistent: true, // Errors are persistent by default
      ...options
    })
  }

  const warning = (title: string, message?: string, options?: Partial<Notification>): string => {
    // Show toast notification
    notyf.open({
      type: 'warning',
      message: message || title
    })
    
    // Add to notification center
    return addNotification({
      type: 'warning',
      title,
      message,
      ...options
    })
  }

  const info = (title: string, message?: string, options?: Partial<Notification>): string => {
    // Show toast notification
    notyf.open({
      type: 'info',
      message: message || title
    })
    
    // Add to notification center
    return addNotification({
      type: 'info',
      title,
      message,
      ...options
    })
  }

  const removeNotification = (id: string) => {
    const index = notifications.value.findIndex(n => n.id === id)
    if (index > -1) {
      notifications.value.splice(index, 1)
    }
  }

  const markAsRead = (id: string) => {
    const notification = notifications.value.find(n => n.id === id)
    if (notification) {
      notification.read = true
    }
  }

  const markAllAsRead = () => {
    notifications.value.forEach(n => n.read = true)
  }

  const clearAll = () => {
    notifications.value = []
  }

  const clearRead = () => {
    notifications.value = notifications.value.filter(n => !n.read)
  }

  // API Error handling
  const handleApiError = (error: any, defaultMessage = 'An error occurred') => {
    let title = 'Error'
    let message = defaultMessage

    if (error.response) {
      // Server responded with error status
      const status = error.response.status
      const data = error.response.data

      switch (status) {
        case 400:
          title = 'Bad Request'
          message = data.message || 'Invalid request data'
          break
        case 401:
          title = 'Unauthorized'
          message = 'Please log in to continue'
          break
        case 403:
          title = 'Forbidden'
          message = 'You do not have permission to perform this action'
          break
        case 404:
          title = 'Not Found'
          message = 'The requested resource was not found'
          break
        case 422:
          title = 'Validation Error'
          if (data.errors && typeof data.errors === 'object') {
            // Handle validation errors
            const errorMessages = Object.values(data.errors).flat()
            message = errorMessages.join(', ')
          } else {
            message = data.message || 'Validation failed'
          }
          break
        case 429:
          title = 'Too Many Requests'
          message = 'Please slow down and try again later'
          break
        case 500:
          title = 'Server Error'
          message = 'An internal server error occurred'
          break
        default:
          title = `Error ${status}`
          message = data.message || defaultMessage
      }
    } else if (error.request) {
      // Network error
      title = 'Network Error'
      message = 'Unable to connect to the server. Please check your internet connection.'
    } else {
      // Other error
      title = 'Error'
      message = error.message || defaultMessage
    }

    return this.error(title, message)
  }

  // Success messages for common actions
  const loginSuccess = () => success('Welcome back!', 'You have been successfully logged in.')
  const logoutSuccess = () => success('Logged out', 'You have been successfully logged out.')
  const registrationSuccess = () => success('Account created!', 'Welcome to AdSellers. Please verify your email.')
  const profileUpdated = () => success('Profile updated', 'Your profile has been successfully updated.')
  const passwordChanged = () => success('Password changed', 'Your password has been successfully updated.')
  const emailVerified = () => success('Email verified', 'Your email address has been verified.')
  const twoFactorEnabled = () => success('2FA enabled', 'Two-factor authentication has been enabled for your account.')
  const twoFactorDisabled = () => success('2FA disabled', 'Two-factor authentication has been disabled.')

  // Error messages for common actions
  const loginError = (message?: string) => error('Login failed', message || 'Invalid email or password.')
  const registrationError = (message?: string) => error('Registration failed', message || 'Unable to create account.')
  const networkError = () => error('Network error', 'Unable to connect to the server.')
  const unauthorizedError = () => error('Unauthorized', 'Please log in to continue.')
  const forbiddenError = () => error('Access denied', 'You do not have permission to perform this action.')
  const validationError = (message?: string) => error('Validation error', message || 'Please check your input.')

  return {
    // State
    notifications: readonly(notifications),
    
    // Computed
    unreadCount,
    recentNotifications,
    
    // Actions
    addNotification,
    success,
    error,
    warning,
    info,
    removeNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    clearRead,
    handleApiError,
    
    // Common messages
    loginSuccess,
    logoutSuccess,
    registrationSuccess,
    profileUpdated,
    passwordChanged,
    emailVerified,
    twoFactorEnabled,
    twoFactorDisabled,
    loginError,
    registrationError,
    networkError,
    unauthorizedError,
    forbiddenError,
    validationError
  }
})



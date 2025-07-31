import { ref } from 'vue'

export interface NotificationOptions {
  title?: string
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  duration?: number
  persistent?: boolean
}

const notifications = ref<NotificationOptions[]>([])

export function useNotifications() {
  const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', options?: Partial<NotificationOptions>) => {
    const notification: NotificationOptions = {
      message,
      type,
      duration: 5000,
      persistent: false,
      ...options
    }
    
    notifications.value.push(notification)
    
    // Auto remove notification after duration (unless persistent)
    if (!notification.persistent && notification.duration) {
      setTimeout(() => {
        removeNotification(notification)
      }, notification.duration)
    }
    
    return notification
  }
  
  const removeNotification = (notification: NotificationOptions) => {
    const index = notifications.value.indexOf(notification)
    if (index > -1) {
      notifications.value.splice(index, 1)
    }
  }
  
  const clearAllNotifications = () => {
    notifications.value = []
  }
  
  return {
    notifications,
    showNotification,
    removeNotification,
    clearAllNotifications
  }
}

// Global notification state
export { notifications }



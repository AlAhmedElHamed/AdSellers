import { ref } from 'vue'

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
  persistent?: boolean
}

const toasts = ref<ToastMessage[]>([])
let toastIdCounter = 0

export function useToast() {
  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${++toastIdCounter}`
    const newToast: ToastMessage = {
      id,
      duration: 5000,
      persistent: false,
      ...toast
    }
    
    toasts.value.push(newToast)
    
    // Auto remove toast after duration (unless persistent)
    if (!newToast.persistent && newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, newToast.duration)
    }
    
    return id
  }
  
  const removeToast = (id: string) => {
    const index = toasts.value.findIndex(toast => toast.id === id)
    if (index > -1) {
      toasts.value.splice(index, 1)
    }
  }
  
  const clearAllToasts = () => {
    toasts.value = []
  }
  
  // Convenience methods
  const success = (title: string, message?: string, options?: Partial<ToastMessage>) => {
    return addToast({
      type: 'success',
      title,
      message,
      ...options
    })
  }
  
  const error = (title: string, message?: string, options?: Partial<ToastMessage>) => {
    return addToast({
      type: 'error',
      title,
      message,
      duration: 8000, // Longer duration for errors
      ...options
    })
  }
  
  const warning = (title: string, message?: string, options?: Partial<ToastMessage>) => {
    return addToast({
      type: 'warning',
      title,
      message,
      duration: 6000,
      ...options
    })
  }
  
  const info = (title: string, message?: string, options?: Partial<ToastMessage>) => {
    return addToast({
      type: 'info',
      title,
      message,
      ...options
    })
  }
  
  return {
    toasts: toasts.value,
    addToast,
    removeToast,
    clearAllToasts,
    success,
    error,
    warning,
    info
  }
}

// Global toast instance for use across the app
export const toast = useToast()
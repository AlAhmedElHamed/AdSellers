import type { App } from 'vue'
import { io, type Socket } from 'socket.io-client'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

// Socket store for managing WebSocket connections
export const useSocketStore = defineStore('socket', () => {
  // State
  const socket = ref<Socket | null>(null)
  const isConnected = ref(false)
  const isConnecting = ref(false)
  const reconnectAttempts = ref(0)
  const maxReconnectAttempts = 5

  // Actions
  const connect = async () => {
    const authStore = useAuthStore()
    const notificationStore = useNotificationStore()

    if (!authStore.isAuthenticated || isConnected.value || isConnecting.value) {
      return
    }

    try {
      isConnecting.value = true

      socket.value = io(SOCKET_URL, {
        auth: {
          token: localStorage.getItem('accessToken')
        },
        transports: ['websocket', 'polling'],
        timeout: 20000,
        reconnection: true,
        reconnectionAttempts: maxReconnectAttempts,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000
      })

      // Connection events
      socket.value.on('connect', () => {
        console.log('🔌 Socket connected:', socket.value?.id)
        isConnected.value = true
        isConnecting.value = false
        reconnectAttempts.value = 0
      })

      socket.value.on('disconnect', (reason) => {
        console.log('🔌 Socket disconnected:', reason)
        isConnected.value = false
        isConnecting.value = false
      })

      socket.value.on('connect_error', (error) => {
        console.error('🔌 Socket connection error:', error)
        isConnecting.value = false
        reconnectAttempts.value++

        if (reconnectAttempts.value >= maxReconnectAttempts) {
          notificationStore.error('Connection Error', 'Unable to establish real-time connection')
        }
      })

      socket.value.on('reconnect', (attemptNumber) => {
        console.log('🔌 Socket reconnected after', attemptNumber, 'attempts')
        reconnectAttempts.value = 0
      })

      socket.value.on('reconnect_failed', () => {
        console.error('🔌 Socket reconnection failed')
        notificationStore.error('Connection Failed', 'Failed to reconnect to real-time service')
      })

      // Authentication events
      socket.value.on('authenticated', (data) => {
        console.log('🔐 Socket authenticated:', data)
      })

      socket.value.on('unauthorized', (error) => {
        console.error('🔐 Socket unauthorized:', error)
        disconnect()
        authStore.logout()
      })

      // Real-time notifications
      socket.value.on('notification', (notification) => {
        notificationStore.addNotification({
          type: notification.type || 'info',
          title: notification.title,
          message: notification.message,
          persistent: notification.persistent
        })
      })

      // Campaign updates
      socket.value.on('campaign:updated', (data) => {
        console.log('📊 Campaign updated:', data)
        // Emit event for components to listen to
        window.dispatchEvent(new CustomEvent('campaign:updated', { detail: data }))
      })

      socket.value.on('campaign:status_changed', (data) => {
        console.log('📊 Campaign status changed:', data)
        notificationStore.info('Campaign Update', `Campaign "${data.name}" status changed to ${data.status}`)
        window.dispatchEvent(new CustomEvent('campaign:status_changed', { detail: data }))
      })

      // Lead updates
      socket.value.on('lead:new', (data) => {
        console.log('🎯 New lead:', data)
        notificationStore.success('New Lead', `New lead: ${data.name || data.email}`)
        window.dispatchEvent(new CustomEvent('lead:new', { detail: data }))
      })

      socket.value.on('lead:updated', (data) => {
        console.log('🎯 Lead updated:', data)
        window.dispatchEvent(new CustomEvent('lead:updated', { detail: data }))
      })

      // Team updates
      socket.value.on('team:member_joined', (data) => {
        console.log('👥 Team member joined:', data)
        notificationStore.info('Team Update', `${data.user.name} joined the team`)
        window.dispatchEvent(new CustomEvent('team:member_joined', { detail: data }))
      })

      socket.value.on('team:member_left', (data) => {
        console.log('👥 Team member left:', data)
        notificationStore.info('Team Update', `${data.user.name} left the team`)
        window.dispatchEvent(new CustomEvent('team:member_left', { detail: data }))
      })

      // System updates
      socket.value.on('system:maintenance', (data) => {
        console.log('🔧 System maintenance:', data)
        notificationStore.warning('System Maintenance', data.message)
      })

      socket.value.on('system:announcement', (data) => {
        console.log('📢 System announcement:', data)
        notificationStore.info('Announcement', data.message)
      })

    } catch (error) {
      console.error('Socket connection error:', error)
      isConnecting.value = false
      notificationStore.error('Connection Error', 'Failed to establish real-time connection')
    }
  }

  const disconnect = () => {
    if (socket.value) {
      socket.value.disconnect()
      socket.value = null
    }
    isConnected.value = false
    isConnecting.value = false
    reconnectAttempts.value = 0
  }

  const emit = (event: string, data?: any) => {
    if (socket.value && isConnected.value) {
      socket.value.emit(event, data)
    } else {
      console.warn('Socket not connected, cannot emit event:', event)
    }
  }

  const on = (event: string, callback: (...args: any[]) => void) => {
    if (socket.value) {
      socket.value.on(event, callback)
    }
  }

  const off = (event: string, callback?: (...args: any[]) => void) => {
    if (socket.value) {
      socket.value.off(event, callback)
    }
  }

  // Join/leave rooms
  const joinRoom = (room: string) => {
    emit('join', { room })
  }

  const leaveRoom = (room: string) => {
    emit('leave', { room })
  }

  // Typing indicators
  const startTyping = (room: string) => {
    emit('typing:start', { room })
  }

  const stopTyping = (room: string) => {
    emit('typing:stop', { room })
  }

  // Presence
  const updatePresence = (status: 'online' | 'away' | 'busy' | 'offline') => {
    emit('presence:update', { status })
  }

  return {
    // State
    socket: readonly(socket),
    isConnected: readonly(isConnected),
    isConnecting: readonly(isConnecting),
    reconnectAttempts: readonly(reconnectAttempts),

    // Actions
    connect,
    disconnect,
    emit,
    on,
    off,
    joinRoom,
    leaveRoom,
    startTyping,
    stopTyping,
    updatePresence
  }
})

// Socket plugin
export const socketPlugin = {
  install(app: App) {
    const socketStore = useSocketStore()

    // Make socket store available globally
    app.config.globalProperties.$socket = socketStore

    // Provide socket store
    app.provide('socketStore', socketStore)
  }
}

// Composable for socket usage
export function useSocket() {
  return useSocketStore()
}

// Socket event composable
export function useSocketEvent(event: string, callback: (...args: any[]) => void) {
  const socketStore = useSocketStore()

  onMounted(() => {
    socketStore.on(event, callback)
  })

  onUnmounted(() => {
    socketStore.off(event, callback)
  })
}

// Real-time data composable
export function useRealTimeData<T>(event: string, initialData?: T) {
  const data = ref<T>(initialData as T)
  const socketStore = useSocketStore()

  const updateData = (newData: T) => {
    data.value = newData
  }

  onMounted(() => {
    socketStore.on(event, updateData)
  })

  onUnmounted(() => {
    socketStore.off(event, updateData)
  })

  return {
    data: readonly(data),
    updateData
  }
}

export default socketPlugin

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from './auth'
import { useNotificationStore } from './notifications'

export interface SocketState {
  socket: Socket | null
  connected: boolean
  connecting: boolean
  error: string | null
  reconnectAttempts: number
  maxReconnectAttempts: number
}

export const useSocketStore = defineStore('socket', () => {
  // State
  const socket = ref<Socket | null>(null)
  const connected = ref(false)
  const connecting = ref(false)
  const error = ref<string | null>(null)
  const reconnectAttempts = ref(0)
  const maxReconnectAttempts = ref(5)

  // Getters
  const isConnected = computed(() => connected.value)
  const isConnecting = computed(() => connecting.value)
  const hasError = computed(() => !!error.value)
  const canReconnect = computed(() => reconnectAttempts.value < maxReconnectAttempts.value)

  // Actions
  const connect = async (token?: string) => {
    if (socket.value?.connected) {
      return
    }

    try {
      connecting.value = true
      error.value = null

      const authStore = useAuthStore()
      const authToken = token || authStore.token

      if (!authToken) {
        throw new Error('No authentication token available')
      }

      const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
      
      socket.value = io(socketUrl, {
        auth: {
          token: authToken
        },
        transports: ['websocket', 'polling'],
        timeout: 10000,
        reconnection: true,
        reconnectionAttempts: maxReconnectAttempts.value,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000
      })

      setupEventListeners()

    } catch (err: any) {
      // Socket connection error
      error.value = err.message
      connecting.value = false
    }
  }

  const disconnect = () => {
    if (socket.value) {
      socket.value.disconnect()
      socket.value = null
    }
    connected.value = false
    connecting.value = false
    error.value = null
    reconnectAttempts.value = 0
  }

  const emit = (event: string, data?: any) => {
    if (socket.value?.connected) {
      socket.value.emit(event, data)
    } else {
      // Socket not connected, cannot emit event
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

  const setupEventListeners = () => {
    if (!socket.value) return

    const notificationStore = useNotificationStore()

    // Connection events
    socket.value.on('connect', () => {
      // Socket connected
      connected.value = true
      connecting.value = false
      error.value = null
      reconnectAttempts.value = 0
    })

    socket.value.on('disconnect', (reason) => {
      // Socket disconnected
      connected.value = false
      connecting.value = false
      
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, don't reconnect automatically
        error.value = 'Server disconnected'
      }
    })

    socket.value.on('connect_error', (err) => {
      // Socket connection error
      connected.value = false
      connecting.value = false
      error.value = err.message
      reconnectAttempts.value++
    })

    socket.value.on('reconnect', (attemptNumber) => {
      // Socket reconnected
      connected.value = true
      connecting.value = false
      error.value = null
      reconnectAttempts.value = 0
    })

    socket.value.on('reconnect_attempt', (attemptNumber) => {
      // Socket reconnection attempt
      connecting.value = true
      reconnectAttempts.value = attemptNumber
    })

    socket.value.on('reconnect_error', (err) => {
      // Socket reconnection error
      error.value = err.message
    })

    socket.value.on('reconnect_failed', () => {
      // Socket reconnection failed
      connecting.value = false
      error.value = 'Failed to reconnect after maximum attempts'
    })

    // Application-specific events
    socket.value.on('notification', (data) => {
      notificationStore.addNotification(data)
    })

    socket.value.on('campaign_update', (data) => {
      // Handle campaign updates
      // Campaign update received
    })

    socket.value.on('lead_update', (data) => {
      // Handle lead updates
      // Lead update received
    })

    socket.value.on('system_alert', (data) => {
      // Handle system alerts
      // System alert received
      notificationStore.warning(data.message)
    })

    socket.value.on('user_activity', (data) => {
      // Handle user activity updates
      // User activity received
    })
  }

  const retry = async () => {
    if (canReconnect.value) {
      await connect()
    }
  }

  const reset = () => {
    disconnect()
    reconnectAttempts.value = 0
    error.value = null
  }

  // Real-time subscriptions
  const subscribeToRoom = (room: string) => {
    emit('join_room', { room })
  }

  const unsubscribeFromRoom = (room: string) => {
    emit('leave_room', { room })
  }

  const subscribeToUserUpdates = (userId: string) => {
    subscribeToRoom(`user_${userId}`)
  }

  const subscribeToCampaignUpdates = (campaignId: string) => {
    subscribeToRoom(`campaign_${campaignId}`)
  }

  const subscribeToLeadUpdates = (leadId: string) => {
    subscribeToRoom(`lead_${leadId}`)
  }

  const subscribeToTeamUpdates = (teamId: string) => {
    subscribeToRoom(`team_${teamId}`)
  }

  return {
    // State
    socket: readonly(socket),
    connected: readonly(connected),
    connecting: readonly(connecting),
    error: readonly(error),
    reconnectAttempts: readonly(reconnectAttempts),
    maxReconnectAttempts: readonly(maxReconnectAttempts),

    // Getters
    isConnected,
    isConnecting,
    hasError,
    canReconnect,

    // Actions
    connect,
    disconnect,
    emit,
    on,
    off,
    retry,
    reset,

    // Subscriptions
    subscribeToRoom,
    unsubscribeFromRoom,
    subscribeToUserUpdates,
    subscribeToCampaignUpdates,
    subscribeToLeadUpdates,
    subscribeToTeamUpdates
  }
})



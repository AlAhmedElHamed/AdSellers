import { ref, reactive } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

export interface WebSocketMessage {
  type: string
  payload: any
  timestamp: Date
  id?: string
}

export interface WebSocketConfig {
  url: string
  reconnectInterval: number
  maxReconnectAttempts: number
  heartbeatInterval: number
  protocols?: string[]
}

export interface ConnectionStats {
  connected: boolean
  reconnectAttempts: number
  lastConnected?: Date
  lastDisconnected?: Date
  messagesReceived: number
  messagesSent: number
}

class WebSocketService {
  private ws: WebSocket | null = null
  private config: WebSocketConfig
  private reconnectTimer: NodeJS.Timeout | null = null
  private heartbeatTimer: NodeJS.Timeout | null = null
  private messageQueue: WebSocketMessage[] = []
  private eventListeners: Map<string, Set<(payload: any) => void>> = new Map()
  
  // Reactive state
  public readonly connectionStats = reactive<ConnectionStats>({
    connected: false,
    reconnectAttempts: 0,
    messagesReceived: 0,
    messagesSent: 0
  })

  public readonly isConnecting = ref(false)
  public readonly lastError = ref<string | null>(null)

  constructor(config: Partial<WebSocketConfig> = {}) {
    this.config = {
      url: config.url || this.getWebSocketUrl(),
      reconnectInterval: config.reconnectInterval || 5000,
      maxReconnectAttempts: config.maxReconnectAttempts || 10,
      heartbeatInterval: config.heartbeatInterval || 30000,
      protocols: config.protocols
    }
  }

  private getWebSocketUrl(): string {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.host
    return `${protocol}//${host}/ws`
  }

  public connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        resolve()
        return
      }

      if (this.isConnecting.value) {
        reject(new Error('Connection already in progress'))
        return
      }

      try {
        this.isConnecting.value = true
        this.lastError.value = null

        const authStore = useAuthStore()
        const token = authStore.token

        if (!token) {
          throw new Error('No authentication token available')
        }

        // Add auth token to URL or headers
        const wsUrl = `${this.config.url}?token=${encodeURIComponent(token)}`
        
        this.ws = new WebSocket(wsUrl, this.config.protocols)

        this.ws.onopen = () => {
          console.log('WebSocket connected')
          this.isConnecting.value = false
          this.connectionStats.connected = true
          this.connectionStats.reconnectAttempts = 0
          this.connectionStats.lastConnected = new Date()
          
          this.startHeartbeat()
          this.processMessageQueue()
          
          resolve()
        }

        this.ws.onmessage = (event) => {
          this.handleMessage(event)
        }

        this.ws.onclose = (event) => {
          this.handleClose(event)
        }

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error)
          this.lastError.value = 'Connection error occurred'
          this.isConnecting.value = false
          reject(new Error('WebSocket connection failed'))
        }

      } catch (error) {
        this.isConnecting.value = false
        this.lastError.value = error instanceof Error ? error.message : 'Unknown error'
        reject(error)
      }
    })
  }

  public disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }

    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }

    if (this.ws) {
      this.ws.close(1000, 'Client disconnect')
      this.ws = null
    }

    this.connectionStats.connected = false
    this.connectionStats.lastDisconnected = new Date()
  }

  public send(message: WebSocketMessage): boolean {
    if (!this.connectionStats.connected || !this.ws) {
      // Queue message for later sending
      this.messageQueue.push(message)
      return false
    }

    try {
      const messageWithId = {
        ...message,
        id: message.id || this.generateMessageId(),
        timestamp: new Date()
      }

      this.ws.send(JSON.stringify(messageWithId))
      this.connectionStats.messagesSent++
      return true
    } catch (error) {
      console.error('Failed to send WebSocket message:', error)
      this.messageQueue.push(message)
      return false
    }
  }

  public subscribe(eventType: string, callback: (payload: any) => void): () => void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, new Set())
    }
    
    this.eventListeners.get(eventType)!.add(callback)

    // Return unsubscribe function
    return () => {
      const listeners = this.eventListeners.get(eventType)
      if (listeners) {
        listeners.delete(callback)
        if (listeners.size === 0) {
          this.eventListeners.delete(eventType)
        }
      }
    }
  }

  public unsubscribe(eventType: string, callback?: (payload: any) => void): void {
    if (!callback) {
      this.eventListeners.delete(eventType)
      return
    }

    const listeners = this.eventListeners.get(eventType)
    if (listeners) {
      listeners.delete(callback)
      if (listeners.size === 0) {
        this.eventListeners.delete(eventType)
      }
    }
  }

  private handleMessage(event: MessageEvent): void {
    try {
      const message: WebSocketMessage = JSON.parse(event.data)
      this.connectionStats.messagesReceived++

      // Handle system messages
      if (message.type === 'heartbeat') {
        this.handleHeartbeat(message)
        return
      }

      if (message.type === 'error') {
        this.handleError(message)
        return
      }

      // Dispatch to event listeners
      const listeners = this.eventListeners.get(message.type)
      if (listeners) {
        listeners.forEach(callback => {
          try {
            callback(message.payload)
          } catch (error) {
            console.error(`Error in WebSocket event listener for ${message.type}:`, error)
          }
        })
      }

    } catch (error) {
      console.error('Failed to parse WebSocket message:', error)
    }
  }

  private handleClose(event: CloseEvent): void {
    console.log('WebSocket disconnected:', event.code, event.reason)
    
    this.connectionStats.connected = false
    this.connectionStats.lastDisconnected = new Date()
    this.isConnecting.value = false

    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }

    // Attempt reconnection if not a clean close
    if (event.code !== 1000 && this.connectionStats.reconnectAttempts < this.config.maxReconnectAttempts) {
      this.scheduleReconnect()
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return

    this.connectionStats.reconnectAttempts++
    
    const delay = Math.min(
      this.config.reconnectInterval * Math.pow(2, this.connectionStats.reconnectAttempts - 1),
      30000 // Max 30 seconds
    )

    console.log(`Scheduling WebSocket reconnect in ${delay}ms (attempt ${this.connectionStats.reconnectAttempts})`)

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      this.connect().catch(error => {
        console.error('WebSocket reconnect failed:', error)
        
        if (this.connectionStats.reconnectAttempts < this.config.maxReconnectAttempts) {
          this.scheduleReconnect()
        } else {
          console.error('Max reconnect attempts reached')
          this.lastError.value = 'Connection lost - max reconnect attempts reached'
          
          const notificationStore = useNotificationStore()
          notificationStore.addNotification({
            type: 'error',
            title: 'Connection Lost',
            message: 'Unable to maintain real-time connection. Please refresh the page.',
            persistent: true
          })
        }
      })
    }, delay)
  }

  private startHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
    }

    this.heartbeatTimer = setInterval(() => {
      if (this.connectionStats.connected) {
        this.send({
          type: 'heartbeat',
          payload: { timestamp: Date.now() }
        })
      }
    }, this.config.heartbeatInterval)
  }

  private handleHeartbeat(message: WebSocketMessage): void {
    // Respond to server heartbeat
    this.send({
      type: 'heartbeat_response',
      payload: { timestamp: Date.now(), serverTimestamp: message.payload.timestamp }
    })
  }

  private handleError(message: WebSocketMessage): void {
    console.error('WebSocket server error:', message.payload)
    this.lastError.value = message.payload.message || 'Server error'
    
    const notificationStore = useNotificationStore()
    notificationStore.addNotification({
      type: 'error',
      title: 'Real-time Connection Error',
      message: message.payload.message || 'An error occurred with the real-time connection'
    })
  }

  private processMessageQueue(): void {
    while (this.messageQueue.length > 0 && this.connectionStats.connected) {
      const message = this.messageQueue.shift()!
      this.send(message)
    }
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  public getConnectionStats(): ConnectionStats {
    return { ...this.connectionStats }
  }

  public clearMessageQueue(): void {
    this.messageQueue.length = 0
  }

  public getQueuedMessageCount(): number {
    return this.messageQueue.length
  }
}

// Global WebSocket service instance
let wsService: WebSocketService | null = null

export const useWebSocket = () => {
  if (!wsService) {
    wsService = new WebSocketService()
  }
  return wsService
}

// Composable for reactive WebSocket usage in components
export const useWebSocketConnection = () => {
  const ws = useWebSocket()
  
  return {
    connectionStats: ws.connectionStats,
    isConnecting: ws.isConnecting,
    lastError: ws.lastError,
    connect: () => ws.connect(),
    disconnect: () => ws.disconnect(),
    send: (message: WebSocketMessage) => ws.send(message),
    subscribe: (eventType: string, callback: (payload: any) => void) => ws.subscribe(eventType, callback),
    unsubscribe: (eventType: string, callback?: (payload: any) => void) => ws.unsubscribe(eventType, callback)
  }
}

// Real-time data composables for specific features
export const useRealTimeCampaigns = () => {
  const ws = useWebSocket()
  const campaigns = ref<any[]>([])
  const isLoading = ref(false)

  const subscribeToCampaignUpdates = () => {
    return ws.subscribe('campaign_update', (payload) => {
      const index = campaigns.value.findIndex(c => c.id === payload.id)
      if (index >= 0) {
        campaigns.value[index] = { ...campaigns.value[index], ...payload }
      }
    })
  }

  const subscribeToNewCampaigns = () => {
    return ws.subscribe('campaign_created', (payload) => {
      campaigns.value.unshift(payload)
    })
  }

  const subscribeToCampaignDeleted = () => {
    return ws.subscribe('campaign_deleted', (payload) => {
      const index = campaigns.value.findIndex(c => c.id === payload.id)
      if (index >= 0) {
        campaigns.value.splice(index, 1)
      }
    })
  }

  return {
    campaigns,
    isLoading,
    subscribeToCampaignUpdates,
    subscribeToNewCampaigns,
    subscribeToCampaignDeleted
  }
}

export const useRealTimeNotifications = () => {
  const ws = useWebSocket()
  const notificationStore = useNotificationStore()

  const subscribeToNotifications = () => {
    return ws.subscribe('notification', (payload) => {
      notificationStore.addNotification({
        type: payload.type || 'info',
        title: payload.title,
        message: payload.message,
        persistent: payload.persistent
      })
    })
  }

  const subscribeToSystemAlerts = () => {
    return ws.subscribe('system_alert', (payload) => {
      notificationStore.addNotification({
        type: 'warning',
        title: 'System Alert',
        message: payload.message,
        persistent: true
      })
    })
  }

  return {
    subscribeToNotifications,
    subscribeToSystemAlerts
  }
}

export const useRealTimeMetrics = () => {
  const ws = useWebSocket()
  const metrics = ref<Record<string, any>>({})

  const subscribeToMetricUpdates = () => {
    return ws.subscribe('metrics_update', (payload) => {
      metrics.value = { ...metrics.value, ...payload }
    })
  }

  const requestMetricsSnapshot = () => {
    ws.send({
      type: 'request_metrics_snapshot',
      payload: { timestamp: Date.now() }
    })
  }

  return {
    metrics,
    subscribeToMetricUpdates,
    requestMetricsSnapshot
  }
}

export default WebSocketService

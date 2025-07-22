/**
 * Real-Time Analytics Service for AdSellers
 * Provides WebSocket-based real-time analytics and live data updates
 */

import { ref, reactive } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

export interface RealTimeMetric {
  id: string
  name: string
  value: number
  change: number
  timestamp: Date
  trend: 'up' | 'down' | 'stable'
  category: 'revenue' | 'leads' | 'campaigns' | 'traffic'
}

export interface LiveEvent {
  id: string
  type: 'lead_generated' | 'conversion' | 'campaign_started' | 'revenue_milestone'
  title: string
  description: string
  data: Record<string, any>
  timestamp: Date
  severity: 'info' | 'success' | 'warning' | 'error'
}

export interface AlertRule {
  id: string
  name: string
  metric: string
  condition: 'greater_than' | 'less_than' | 'equals' | 'percentage_change'
  threshold: number
  enabled: boolean
  notifications: {
    email: boolean
    push: boolean
    slack: boolean
  }
  lastTriggered?: Date
}

class RealTimeAnalyticsService {
  private ws: WebSocket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private heartbeatInterval: NodeJS.Timeout | null = null
  private notificationStore = useNotificationStore()

  // Reactive state
  public connected = ref(false)
  public connecting = ref(false)
  public metrics = ref<RealTimeMetric[]>([])
  public events = ref<LiveEvent[]>([])
  public alerts = ref<AlertRule[]>([])
  public connectionStats = reactive({
    connectedAt: null as Date | null,
    messagesReceived: 0,
    lastMessageAt: null as Date | null,
    uptime: 0
  })

  // Event listeners
  private listeners = new Map<string, Set<Function>>()

  constructor() {
    this.initializeDefaultMetrics()
    this.initializeDefaultAlerts()
  }

  /**
   * Connect to WebSocket server
   */
  async connect(): Promise<void> {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return
    }

    this.connecting.value = true

    try {
      const wsUrl = this.getWebSocketUrl()
      this.ws = new WebSocket(wsUrl)

      this.ws.onopen = this.handleOpen.bind(this)
      this.ws.onmessage = this.handleMessage.bind(this)
      this.ws.onclose = this.handleClose.bind(this)
      this.ws.onerror = this.handleError.bind(this)

      // Wait for connection
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Connection timeout'))
        }, 10000)

        this.ws!.onopen = (event) => {
          clearTimeout(timeout)
          this.handleOpen(event)
          resolve(void 0)
        }

        this.ws!.onerror = (event) => {
          clearTimeout(timeout)
          this.handleError(event)
          reject(new Error('Connection failed'))
        }
      })
    } catch (error) {
      this.connecting.value = false
      console.error('Failed to connect to WebSocket:', error)
      throw error
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }

    if (this.ws) {
      this.ws.close(1000, 'Manual disconnect')
      this.ws = null
    }

    this.connected.value = false
    this.connecting.value = false
    this.connectionStats.connectedAt = null
  }

  /**
   * Subscribe to real-time updates for specific metrics
   */
  subscribeToMetrics(metricIds: string[]): void {
    if (!this.isConnected()) {
      throw new Error('Not connected to WebSocket server')
    }

    this.send({
      type: 'subscribe',
      data: {
        metrics: metricIds
      }
    })
  }

  /**
   * Unsubscribe from metrics
   */
  unsubscribeFromMetrics(metricIds: string[]): void {
    if (!this.isConnected()) return

    this.send({
      type: 'unsubscribe',
      data: {
        metrics: metricIds
      }
    })
  }

  /**
   * Add event listener
   */
  addEventListener(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(callback)
  }

  /**
   * Remove event listener
   */
  removeEventListener(event: string, callback: Function): void {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      callbacks.delete(callback)
    }
  }

  /**
   * Emit event to listeners
   */
  private emit(event: string, data: any): void {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error('Error in event listener:', error)
        }
      })
    }
  }

  /**
   * Handle WebSocket open event
   */
  private handleOpen(event: Event): void {
    console.log('WebSocket connected')
    
    this.connected.value = true
    this.connecting.value = false
    this.reconnectAttempts = 0
    this.connectionStats.connectedAt = new Date()
    this.connectionStats.messagesReceived = 0

    // Start heartbeat
    this.startHeartbeat()

    // Subscribe to default metrics
    this.subscribeToMetrics(['revenue', 'leads', 'campaigns', 'traffic'])

    this.emit('connected', event)
    
    this.notificationStore.addNotification({
      type: 'success',
      title: 'Real-time Analytics Connected',
      message: 'Live data updates are now active'
    })
  }

  /**
   * Handle WebSocket message
   */
  private handleMessage(event: MessageEvent): void {
    try {
      const message = JSON.parse(event.data)
      this.connectionStats.messagesReceived++
      this.connectionStats.lastMessageAt = new Date()

      switch (message.type) {
        case 'metric_update':
          this.handleMetricUpdate(message.data)
          break
        case 'live_event':
          this.handleLiveEvent(message.data)
          break
        case 'alert_triggered':
          this.handleAlertTriggered(message.data)
          break
        case 'heartbeat':
          // Heartbeat received, connection is healthy
          break
        default:
          console.warn('Unknown message type:', message.type)
      }

      this.emit('message', message)
    } catch (error) {
      console.error('Error parsing WebSocket message:', error)
    }
  }

  /**
   * Handle WebSocket close event
   */
  private handleClose(event: CloseEvent): void {
    console.log('WebSocket disconnected:', event.code, event.reason)
    
    this.connected.value = false
    this.connecting.value = false

    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }

    this.emit('disconnected', event)

    // Attempt reconnection if not a manual disconnect
    if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
      this.attemptReconnect()
    }
  }

  /**
   * Handle WebSocket error
   */
  private handleError(event: Event): void {
    console.error('WebSocket error:', event)
    this.emit('error', event)
  }

  /**
   * Handle metric update
   */
  private handleMetricUpdate(data: any): void {
    const metric: RealTimeMetric = {
      id: data.id,
      name: data.name,
      value: data.value,
      change: data.change || 0,
      timestamp: new Date(data.timestamp),
      trend: data.trend || 'stable',
      category: data.category || 'revenue'
    }

    // Update existing metric or add new one
    const existingIndex = this.metrics.value.findIndex(m => m.id === metric.id)
    if (existingIndex >= 0) {
      this.metrics.value[existingIndex] = metric
    } else {
      this.metrics.value.push(metric)
    }

    this.emit('metric_updated', metric)
  }

  /**
   * Handle live event
   */
  private handleLiveEvent(data: any): void {
    const event: LiveEvent = {
      id: data.id || `event_${Date.now()}`,
      type: data.type,
      title: data.title,
      description: data.description,
      data: data.eventData || {},
      timestamp: new Date(data.timestamp),
      severity: data.severity || 'info'
    }

    // Add to events list (keep only last 100)
    this.events.value.unshift(event)
    if (this.events.value.length > 100) {
      this.events.value = this.events.value.slice(0, 100)
    }

    this.emit('live_event', event)

    // Show notification for important events
    if (event.severity === 'success' || event.severity === 'warning' || event.severity === 'error') {
      this.notificationStore.addNotification({
        type: event.severity === 'success' ? 'success' : event.severity === 'warning' ? 'warning' : 'error',
        title: event.title,
        message: event.description
      })
    }
  }

  /**
   * Handle alert triggered
   */
  private handleAlertTriggered(data: any): void {
    const alert = this.alerts.value.find(a => a.id === data.alertId)
    if (alert) {
      alert.lastTriggered = new Date()
      
      this.notificationStore.addNotification({
        type: 'warning',
        title: `Alert: ${alert.name}`,
        message: data.message
      })

      this.emit('alert_triggered', { alert, data })
    }
  }

  /**
   * Start heartbeat to keep connection alive
   */
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.isConnected()) {
        this.send({ type: 'heartbeat' })
      }
    }, 30000) // Send heartbeat every 30 seconds
  }

  /**
   * Attempt to reconnect
   */
  private attemptReconnect(): void {
    this.reconnectAttempts++
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)

    console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${delay}ms`)

    setTimeout(async () => {
      try {
        await this.connect()
      } catch (error) {
        console.error('Reconnection failed:', error)
      }
    }, delay)
  }

  /**
   * Send message to WebSocket server
   */
  private send(message: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message))
    }
  }

  /**
   * Check if connected
   */
  private isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN
  }

  /**
   * Get WebSocket URL
   */
  private getWebSocketUrl(): string {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.host
    return `${protocol}//${host}/ws/analytics`
  }

  /**
   * Initialize default metrics
   */
  private initializeDefaultMetrics(): void {
    this.metrics.value = [
      {
        id: 'revenue',
        name: 'Total Revenue',
        value: 125430,
        change: 12.5,
        timestamp: new Date(),
        trend: 'up',
        category: 'revenue'
      },
      {
        id: 'leads',
        name: 'Total Leads',
        value: 2847,
        change: -3.2,
        timestamp: new Date(),
        trend: 'down',
        category: 'leads'
      },
      {
        id: 'campaigns',
        name: 'Active Campaigns',
        value: 24,
        change: 0,
        timestamp: new Date(),
        trend: 'stable',
        category: 'campaigns'
      },
      {
        id: 'traffic',
        name: 'Website Traffic',
        value: 15420,
        change: 8.7,
        timestamp: new Date(),
        trend: 'up',
        category: 'traffic'
      }
    ]
  }

  /**
   * Initialize default alerts
   */
  private initializeDefaultAlerts(): void {
    this.alerts.value = [
      {
        id: 'revenue_drop',
        name: 'Revenue Drop Alert',
        metric: 'revenue',
        condition: 'percentage_change',
        threshold: -10,
        enabled: true,
        notifications: {
          email: true,
          push: true,
          slack: false
        }
      },
      {
        id: 'lead_spike',
        name: 'Lead Spike Alert',
        metric: 'leads',
        condition: 'percentage_change',
        threshold: 50,
        enabled: true,
        notifications: {
          email: true,
          push: true,
          slack: true
        }
      }
    ]
  }

  /**
   * Get current connection status
   */
  getConnectionStatus(): {
    connected: boolean
    connecting: boolean
    uptime: number
    messagesReceived: number
  } {
    const uptime = this.connectionStats.connectedAt 
      ? Date.now() - this.connectionStats.connectedAt.getTime()
      : 0

    return {
      connected: this.connected.value,
      connecting: this.connecting.value,
      uptime: Math.floor(uptime / 1000),
      messagesReceived: this.connectionStats.messagesReceived
    }
  }

  /**
   * Get metrics by category
   */
  getMetricsByCategory(category: RealTimeMetric['category']): RealTimeMetric[] {
    return this.metrics.value.filter(m => m.category === category)
  }

  /**
   * Get recent events
   */
  getRecentEvents(limit: number = 10): LiveEvent[] {
    return this.events.value.slice(0, limit)
  }

  /**
   * Create alert rule
   */
  createAlert(alert: Omit<AlertRule, 'id'>): AlertRule {
    const newAlert: AlertRule = {
      ...alert,
      id: `alert_${Date.now()}`
    }
    
    this.alerts.value.push(newAlert)
    
    // Send to server
    this.send({
      type: 'create_alert',
      data: newAlert
    })

    return newAlert
  }

  /**
   * Update alert rule
   */
  updateAlert(id: string, updates: Partial<AlertRule>): void {
    const alert = this.alerts.value.find(a => a.id === id)
    if (alert) {
      Object.assign(alert, updates)
      
      this.send({
        type: 'update_alert',
        data: { id, updates }
      })
    }
  }

  /**
   * Delete alert rule
   */
  deleteAlert(id: string): void {
    const index = this.alerts.value.findIndex(a => a.id === id)
    if (index >= 0) {
      this.alerts.value.splice(index, 1)
      
      this.send({
        type: 'delete_alert',
        data: { id }
      })
    }
  }

  /**
   * Simulate real-time data (for demo purposes)
   */
  startSimulation(): void {
    if (this.connected.value) return

    // Simulate connection
    this.connected.value = true
    this.connectionStats.connectedAt = new Date()

    // Simulate metric updates
    setInterval(() => {
      this.metrics.value.forEach(metric => {
        const change = (Math.random() - 0.5) * 20 // Random change between -10% and +10%
        const newValue = Math.max(0, metric.value * (1 + change / 100))
        
        this.handleMetricUpdate({
          id: metric.id,
          name: metric.name,
          value: Math.round(newValue),
          change: change,
          timestamp: new Date().toISOString(),
          trend: change > 2 ? 'up' : change < -2 ? 'down' : 'stable',
          category: metric.category
        })
      })
    }, 5000)

    // Simulate events
    const eventTypes = ['lead_generated', 'conversion', 'campaign_started', 'revenue_milestone']
    const eventTitles = {
      lead_generated: 'New Lead Generated',
      conversion: 'Conversion Completed',
      campaign_started: 'Campaign Launched',
      revenue_milestone: 'Revenue Milestone Reached'
    }

    setInterval(() => {
      const type = eventTypes[Math.floor(Math.random() * eventTypes.length)] as LiveEvent['type']
      this.handleLiveEvent({
        type,
        title: eventTitles[type],
        description: `${eventTitles[type]} at ${new Date().toLocaleTimeString()}`,
        timestamp: new Date().toISOString(),
        severity: Math.random() > 0.8 ? 'success' : 'info'
      })
    }, 10000)
  }
}

// Create singleton instance
export const realTimeAnalyticsService = new RealTimeAnalyticsService()

// Composable for using real-time analytics
export function useRealTimeAnalytics() {
  return {
    service: realTimeAnalyticsService,
    connected: realTimeAnalyticsService.connected,
    connecting: realTimeAnalyticsService.connecting,
    metrics: realTimeAnalyticsService.metrics,
    events: realTimeAnalyticsService.events,
    alerts: realTimeAnalyticsService.alerts,
    
    connect: () => realTimeAnalyticsService.connect(),
    disconnect: () => realTimeAnalyticsService.disconnect(),
    subscribe: (metrics: string[]) => realTimeAnalyticsService.subscribeToMetrics(metrics),
    unsubscribe: (metrics: string[]) => realTimeAnalyticsService.unsubscribeFromMetrics(metrics),
    
    getStatus: () => realTimeAnalyticsService.getConnectionStatus(),
    getMetricsByCategory: (category: RealTimeMetric['category']) => 
      realTimeAnalyticsService.getMetricsByCategory(category),
    getRecentEvents: (limit?: number) => realTimeAnalyticsService.getRecentEvents(limit),
    
    createAlert: (alert: Omit<AlertRule, 'id'>) => realTimeAnalyticsService.createAlert(alert),
    updateAlert: (id: string, updates: Partial<AlertRule>) => 
      realTimeAnalyticsService.updateAlert(id, updates),
    deleteAlert: (id: string) => realTimeAnalyticsService.deleteAlert(id),
    
    startSimulation: () => realTimeAnalyticsService.startSimulation()
  }
}

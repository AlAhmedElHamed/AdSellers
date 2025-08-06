import { useApi } from '@/plugins/api'
import type { ApiResponse, PaginatedResponse } from '@/types/api'

// Types
export interface Notification {
  id: string
  userId: string
  type: 'info' | 'success' | 'warning' | 'error' | 'system' | 'marketing' | 'security'
  category: 'ticket' | 'chat' | 'campaign' | 'lead' | 'payment' | 'system' | 'security' | 'marketing'
  title: string
  message: string
  data?: Record<string, any>
  actionUrl?: string
  actionText?: string
  isRead: boolean
  isPinned: boolean
  priority: 'low' | 'medium' | 'high' | 'urgent'
  expiresAt?: string
  createdAt: string
  readAt?: string
  channels: NotificationChannel[]
  metadata: {
    source?: string
    relatedId?: string
    relatedType?: string
    tags?: string[]
  }
}

export interface NotificationChannel {
  type: 'in_app' | 'email' | 'sms' | 'push' | 'webhook'
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'bounced'
  sentAt?: string
  deliveredAt?: string
  errorMessage?: string
  metadata?: Record<string, any>
}

export interface NotificationTemplate {
  id: string
  name: string
  type: string
  category: string
  subject: string
  content: string
  htmlContent?: string
  variables: string[]
  channels: string[]
  isActive: boolean
  conditions?: {
    userSegment?: string[]
    triggers?: string[]
    schedule?: {
      type: 'immediate' | 'delayed' | 'scheduled'
      delay?: number
      scheduledAt?: string
      timezone?: string
    }
  }
  createdAt: string
  updatedAt: string
}

export interface NotificationPreference {
  id: string
  userId: string
  category: string
  channels: {
    in_app: boolean
    email: boolean
    sms: boolean
    push: boolean
  }
  frequency: 'immediate' | 'hourly' | 'daily' | 'weekly' | 'never'
  quietHours?: {
    enabled: boolean
    start: string
    end: string
    timezone: string
  }
  keywords?: {
    include: string[]
    exclude: string[]
  }
  updatedAt: string
}

export interface NotificationStats {
  total: number
  unread: number
  byType: Record<string, number>
  byCategory: Record<string, number>
  byPriority: Record<string, number>
  deliveryStats: {
    sent: number
    delivered: number
    failed: number
    bounced: number
  }
  engagementStats: {
    opened: number
    clicked: number
    dismissed: number
  }
}

export interface NotificationFilter {
  type?: string[]
  category?: string[]
  priority?: string[]
  isRead?: boolean
  isPinned?: boolean
  dateRange?: {
    start: string
    end: string
  }
  search?: string
  tags?: string[]
}

export interface BulkNotificationRequest {
  userIds?: string[]
  userSegment?: string
  templateId?: string
  notification?: {
    type: string
    category: string
    title: string
    message: string
    data?: Record<string, any>
    actionUrl?: string
    actionText?: string
    priority?: string
    channels?: string[]
  }
  schedule?: {
    type: 'immediate' | 'delayed' | 'scheduled'
    delay?: number
    scheduledAt?: string
    timezone?: string
  }
}

class NotificationCenterService {
  private api = useApi()
  private eventSource: EventSource | null = null
  private eventListeners: Map<string, Function[]> = new Map()

  // Real-time Connection
  connectToNotifications(userId: string): void {
    if (this.eventSource?.readyState === EventSource.OPEN) return

    const url = `${process.env.VUE_APP_API_URL}/api/v1/notifications/stream/${userId}`
    this.eventSource = new EventSource(url)

    this.eventSource.onopen = () => {
      this.emit('connected')
    }

    this.eventSource.onmessage = (event) => {
      const notification = JSON.parse(event.data)
      this.emit('notification', notification)
    }

    this.eventSource.onerror = () => {
      this.emit('error')
      this.eventSource?.close()
      // Attempt to reconnect after 5 seconds
      setTimeout(() => this.connectToNotifications(userId), 5000)
    }
  }

  disconnectFromNotifications(): void {
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }
  }

  // Event Management
  on(event: string, callback: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, [])
    }
    this.eventListeners.get(event)!.push(callback)
  }

  off(event: string, callback: Function): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      const index = listeners.indexOf(callback)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  private emit(event: string, data?: any): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      listeners.forEach(callback => callback(data))
    }
  }

  // Notification Management
  async getNotifications(
    page: number = 1,
    limit: number = 20,
    filter?: NotificationFilter
  ): Promise<PaginatedResponse<Notification>> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    })

    if (filter) {
      if (filter.type?.length) params.append('type', filter.type.join(','))
      if (filter.category?.length) params.append('category', filter.category.join(','))
      if (filter.priority?.length) params.append('priority', filter.priority.join(','))
      if (filter.isRead !== undefined) params.append('isRead', filter.isRead.toString())
      if (filter.isPinned !== undefined) params.append('isPinned', filter.isPinned.toString())
      if (filter.search) params.append('search', filter.search)
      if (filter.tags?.length) params.append('tags', filter.tags.join(','))
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start)
        params.append('endDate', filter.dateRange.end)
      }
    }

    return this.api.get<PaginatedResponse<Notification>>(`/api/v1/notifications?${params}`)
  }

  async getNotification(id: string): Promise<Notification> {
    return this.api.get<Notification>(`/api/v1/notifications/${id}`)
  }

  async createNotification(data: {
    userId?: string
    type: string
    category: string
    title: string
    message: string
    data?: Record<string, any>
    actionUrl?: string
    actionText?: string
    priority?: string
    channels?: string[]
    expiresAt?: string
  }): Promise<Notification> {
    return this.api.post<Notification>('/api/v1/notifications', data)
  }

  async markAsRead(id: string): Promise<void> {
    await this.api.patch(`/api/v1/notifications/${id}/read`)
  }

  async markAsUnread(id: string): Promise<void> {
    await this.api.patch(`/api/v1/notifications/${id}/unread`)
  }

  async markAllAsRead(filter?: NotificationFilter): Promise<void> {
    await this.api.patch('/api/v1/notifications/read-all', { filter })
  }

  async pinNotification(id: string): Promise<void> {
    await this.api.patch(`/api/v1/notifications/${id}/pin`)
  }

  async unpinNotification(id: string): Promise<void> {
    await this.api.patch(`/api/v1/notifications/${id}/unpin`)
  }

  async deleteNotification(id: string): Promise<void> {
    await this.api.delete(`/api/v1/notifications/${id}`)
  }

  async deleteAllRead(): Promise<void> {
    await this.api.delete('/api/v1/notifications/read')
  }

  async snoozeNotification(id: string, until: string): Promise<void> {
    await this.api.patch(`/api/v1/notifications/${id}/snooze`, { until })
  }

  // Bulk Operations
  async bulkMarkAsRead(ids: string[]): Promise<void> {
    await this.api.patch('/api/v1/notifications/bulk/read', { ids })
  }

  async bulkMarkAsUnread(ids: string[]): Promise<void> {
    await this.api.patch('/api/v1/notifications/bulk/unread', { ids })
  }

  async bulkDelete(ids: string[]): Promise<void> {
    await this.api.delete('/api/v1/notifications/bulk', { data: { ids } })
  }

  async bulkPin(ids: string[]): Promise<void> {
    await this.api.patch('/api/v1/notifications/bulk/pin', { ids })
  }

  async bulkUnpin(ids: string[]): Promise<void> {
    await this.api.patch('/api/v1/notifications/bulk/unpin', { ids })
  }

  // Templates
  async getTemplates(): Promise<NotificationTemplate[]> {
    return this.api.get<NotificationTemplate[]>('/api/v1/notifications/templates')
  }

  async getTemplate(id: string): Promise<NotificationTemplate> {
    return this.api.get<NotificationTemplate>(`/api/v1/notifications/templates/${id}`)
  }

  async createTemplate(data: Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationTemplate> {
    return this.api.post<NotificationTemplate>('/api/v1/notifications/templates', data)
  }

  async updateTemplate(id: string, data: Partial<NotificationTemplate>): Promise<NotificationTemplate> {
    return this.api.patch<NotificationTemplate>(`/api/v1/notifications/templates/${id}`, data)
  }

  async deleteTemplate(id: string): Promise<void> {
    await this.api.delete(`/api/v1/notifications/templates/${id}`)
  }

  async testTemplate(id: string, variables?: Record<string, any>): Promise<void> {
    await this.api.post(`/api/v1/notifications/templates/${id}/test`, { variables })
  }

  // Preferences
  async getPreferences(): Promise<NotificationPreference[]> {
    return this.api.get<NotificationPreference[]>('/api/v1/notifications/preferences')
  }

  async updatePreferences(preferences: Partial<NotificationPreference>[]): Promise<NotificationPreference[]> {
    return this.api.patch<NotificationPreference[]>('/api/v1/notifications/preferences', { preferences })
  }

  async resetPreferences(): Promise<NotificationPreference[]> {
    return this.api.post<NotificationPreference[]>('/api/v1/notifications/preferences/reset')
  }

  // Bulk Notifications
  async sendBulkNotification(request: BulkNotificationRequest): Promise<{ jobId: string; estimatedCount: number }> {
    return this.api.post('/api/v1/notifications/bulk/send', request)
  }

  async getBulkJobStatus(jobId: string): Promise<{
    status: 'pending' | 'processing' | 'completed' | 'failed'
    progress: number
    total: number
    sent: number
    failed: number
    errors?: string[]
  }> {
    return this.api.get(`/api/v1/notifications/bulk/jobs/${jobId}`)
  }

  // Statistics
  async getStats(filter?: NotificationFilter): Promise<NotificationStats> {
    const params = new URLSearchParams()
    
    if (filter) {
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start)
        params.append('endDate', filter.dateRange.end)
      }
      if (filter.category?.length) params.append('category', filter.category.join(','))
      if (filter.type?.length) params.append('type', filter.type.join(','))
    }

    return this.api.get<NotificationStats>(`/api/v1/notifications/stats?${params}`)
  }

  async getEngagementStats(period: string = '30d'): Promise<any> {
    return this.api.get(`/api/v1/notifications/engagement?period=${period}`)
  }

  async getDeliveryReport(period: string = '30d'): Promise<any> {
    return this.api.get(`/api/v1/notifications/delivery-report?period=${period}`)
  }

  // Search
  async searchNotifications(query: string, filters?: NotificationFilter): Promise<Notification[]> {
    const params = new URLSearchParams({ q: query })
    
    if (filters) {
      if (filters.type?.length) params.append('type', filters.type.join(','))
      if (filters.category?.length) params.append('category', filters.category.join(','))
      if (filters.priority?.length) params.append('priority', filters.priority.join(','))
    }

    return this.api.get<Notification[]>(`/api/v1/notifications/search?${params}`)
  }

  // Export
  async exportNotifications(filter?: NotificationFilter, format: 'csv' | 'xlsx' | 'json' = 'csv'): Promise<void> {
    const params = new URLSearchParams({ format })
    
    if (filter) {
      if (filter.type?.length) params.append('type', filter.type.join(','))
      if (filter.category?.length) params.append('category', filter.category.join(','))
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start)
        params.append('endDate', filter.dateRange.end)
      }
    }

    await this.api.download(`/api/v1/notifications/export?${params}`)
  }

  // Push Notifications (Browser)
  async requestPushPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      // This browser does not support notifications
      return false
    }

    if (Notification.permission === 'granted') {
      return true
    }

    if (Notification.permission === 'denied') {
      return false
    }

    const permission = await Notification.requestPermission()
    return permission === 'granted'
  }

  async registerPushSubscription(): Promise<void> {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      // Push messaging is not supported
      return
    }

    try {
      const registration = await navigator.serviceWorker.register('/sw.js')
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.VUE_APP_VAPID_PUBLIC_KEY
      })

      await this.api.post('/api/v1/notifications/push/subscribe', {
        subscription: subscription.toJSON()
      })
    } catch (error) {
      // Failed to register push subscription
    }
  }

  async unregisterPushSubscription(): Promise<void> {
    if (!('serviceWorker' in navigator)) return

    try {
      const registration = await navigator.serviceWorker.getRegistration()
      if (registration) {
        const subscription = await registration.pushManager.getSubscription()
        if (subscription) {
          await subscription.unsubscribe()
          await this.api.delete('/api/v1/notifications/push/unsubscribe')
        }
      }
    } catch (error) {
      // Failed to unregister push subscription
    }
  }

  // Utility Methods
  getTypeIcon(type: string): string {
    const icons = {
      info: 'fas fa-info-circle',
      success: 'fas fa-check-circle',
      warning: 'fas fa-exclamation-triangle',
      error: 'fas fa-times-circle',
      system: 'fas fa-cog',
      marketing: 'fas fa-bullhorn',
      security: 'fas fa-shield-alt'
    }
    return icons[type as keyof typeof icons] || 'fas fa-bell'
  }

  getTypeColor(type: string): string {
    const colors = {
      info: 'info',
      success: 'success',
      warning: 'warning',
      error: 'danger',
      system: 'secondary',
      marketing: 'primary',
      security: 'warning'
    }
    return colors[type as keyof typeof colors] || 'secondary'
  }

  getPriorityColor(priority: string): string {
    const colors = {
      low: 'success',
      medium: 'info',
      high: 'warning',
      urgent: 'danger'
    }
    return colors[priority as keyof typeof colors] || 'secondary'
  }

  formatRelativeTime(timestamp: string): string {
    const now = new Date()
    const time = new Date(timestamp)
    const diff = now.getTime() - time.getTime()

    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    
    return time.toLocaleDateString()
  }

  truncateMessage(message: string, length: number = 100): string {
    return message.length > length ? message.substring(0, length) + '...' : message
  }

  isExpired(notification: Notification): boolean {
    if (!notification.expiresAt) return false
    return new Date(notification.expiresAt) < new Date()
  }

  shouldShowNotification(notification: Notification, preferences: NotificationPreference[]): boolean {
    const pref = preferences.find(p => p.category === notification.category)
    if (!pref) return true

    // Check if notification is within quiet hours
    if (pref.quietHours?.enabled) {
      const now = new Date()
      const currentTime = now.toTimeString().slice(0, 5)
      if (currentTime >= pref.quietHours.start && currentTime <= pref.quietHours.end) {
        return false
      }
    }

    // Check keywords
    if (pref.keywords) {
      const content = `${notification.title} ${notification.message}`.toLowerCase()
      
      if (pref.keywords.exclude.some(keyword => content.includes(keyword.toLowerCase()))) {
        return false
      }
      
      if (pref.keywords.include.length > 0) {
        return pref.keywords.include.some(keyword => content.includes(keyword.toLowerCase()))
      }
    }

    return true
  }
}

// Singleton instance
export const notificationCenterService = new NotificationCenterService()

// Composable for Vue components
export function useNotificationCenter() {
  return {
    notificationCenterService,
    getTypeIcon: notificationCenterService.getTypeIcon,
    getTypeColor: notificationCenterService.getTypeColor,
    getPriorityColor: notificationCenterService.getPriorityColor,
    formatRelativeTime: notificationCenterService.formatRelativeTime,
    truncateMessage: notificationCenterService.truncateMessage,
    isExpired: notificationCenterService.isExpired,
    shouldShowNotification: notificationCenterService.shouldShowNotification
  }
}

export default notificationCenterService



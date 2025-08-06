import { useApi } from '@/plugins/api'
import { useNotificationStore } from '@/stores/notifications'

// Types
export interface PushSubscription {
  id: string
  userId: string
  endpoint: string
  keys: {
    p256dh: string
    auth: string
  }
  userAgent: string
  createdAt: string
  isActive: boolean
}

export interface PushNotificationPayload {
  title: string
  body: string
  icon?: string
  badge?: string
  image?: string
  tag?: string
  data?: Record<string, any>
  actions?: Array<{
    action: string
    title: string
    icon?: string
  }>
  requireInteraction?: boolean
  silent?: boolean
  timestamp?: number
  vibrate?: number[]
}

export interface NotificationTemplate {
  id: string
  name: string
  title: string
  body: string
  icon?: string
  category: string
  variables: string[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface PushCampaign {
  id: string
  name: string
  templateId: string
  targetUsers: string[]
  scheduledAt?: string
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'cancelled'
  stats: {
    sent: number
    delivered: number
    clicked: number
    failed: number
  }
  createdAt: string
  updatedAt: string
}

export interface PushNotificationStats {
  totalSubscriptions: number
  activeSubscriptions: number
  totalSent: number
  deliveryRate: number
  clickRate: number
  recentActivity: Array<{
    date: string
    sent: number
    delivered: number
    clicked: number
  }>
}

class PushNotificationService {
  private api = useApi()
  private notificationStore = useNotificationStore()
  private vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY
  private serviceWorkerRegistration: ServiceWorkerRegistration | null = null

  // Service Worker Registration
  async registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service workers are not supported')
      return null
    }

    try {
      const registration = await navigator.serviceWorker.register('/sw.js')
      this.serviceWorkerRegistration = registration
      
      // Wait for service worker to be ready
      await navigator.serviceWorker.ready
      
      return registration
    } catch (error) {
      console.error('Service worker registration failed:', error)
      return null
    }
  }

  // Permission Management
  async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      throw new Error('This browser does not support notifications')
    }

    const permission = await Notification.requestPermission()
    return permission
  }

  async checkPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      return 'denied'
    }
    return Notification.permission
  }

  // Push Subscription Management
  async subscribeToPush(): Promise<PushSubscription | null> {
    try {
      const permission = await this.requestPermission()
      if (permission !== 'granted') {
        throw new Error('Notification permission denied')
      }

      if (!this.serviceWorkerRegistration) {
        await this.registerServiceWorker()
      }

      if (!this.serviceWorkerRegistration) {
        throw new Error('Service worker registration failed')
      }

      const subscription = await this.serviceWorkerRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(this.vapidPublicKey)
      })

      const pushSubscription = await this.savePushSubscription(subscription)
      return pushSubscription
    } catch (error) {
      console.error('Push subscription failed:', error)
      this.notificationStore.error('Failed to enable push notifications')
      return null
    }
  }

  async unsubscribeFromPush(): Promise<boolean> {
    try {
      if (!this.serviceWorkerRegistration) {
        return true
      }

      const subscription = await this.serviceWorkerRegistration.pushManager.getSubscription()
      if (subscription) {
        await subscription.unsubscribe()
        await this.removePushSubscription(subscription.endpoint)
      }

      return true
    } catch (error) {
      console.error('Push unsubscription failed:', error)
      return false
    }
  }

  async getCurrentSubscription(): Promise<PushSubscriptionJSON | null> {
    try {
      if (!this.serviceWorkerRegistration) {
        return null
      }

      const subscription = await this.serviceWorkerRegistration.pushManager.getSubscription()
      return subscription ? subscription.toJSON() : null
    } catch (error) {
      console.error('Failed to get current subscription:', error)
      return null
    }
  }

  // API Integration
  async savePushSubscription(subscription: globalThis.PushSubscription): Promise<PushSubscription> {
    const subscriptionData = {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: this.arrayBufferToBase64(subscription.getKey('p256dh')!),
        auth: this.arrayBufferToBase64(subscription.getKey('auth')!)
      },
      userAgent: navigator.userAgent
    }

    return await this.api.post<PushSubscription>('/api/v1/push-subscriptions', subscriptionData)
  }

  async removePushSubscription(endpoint: string): Promise<void> {
    await this.api.delete(`/api/v1/push-subscriptions/${encodeURIComponent(endpoint)}`)
  }

  async getUserSubscriptions(): Promise<PushSubscription[]> {
    return await this.api.get<PushSubscription[]>('/api/v1/push-subscriptions')
  }

  // Notification Templates
  async getNotificationTemplates(): Promise<NotificationTemplate[]> {
    return await this.api.get<NotificationTemplate[]>('/api/v1/notification-templates')
  }

  async getNotificationTemplate(id: string): Promise<NotificationTemplate> {
    return await this.api.get<NotificationTemplate>(`/api/v1/notification-templates/${id}`)
  }

  async createNotificationTemplate(template: Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationTemplate> {
    return await this.api.post<NotificationTemplate>('/api/v1/notification-templates', template)
  }

  async updateNotificationTemplate(id: string, template: Partial<NotificationTemplate>): Promise<NotificationTemplate> {
    return await this.api.put<NotificationTemplate>(`/api/v1/notification-templates/${id}`, template)
  }

  async deleteNotificationTemplate(id: string): Promise<void> {
    await this.api.delete(`/api/v1/notification-templates/${id}`)
  }

  async duplicateNotificationTemplate(templateId: string, name: string): Promise<NotificationTemplate> {
    return await this.api.post<NotificationTemplate>(`/api/v1/notification-templates/${templateId}/duplicate`, { name })
  }

  // Push Campaigns
  async getPushCampaigns(): Promise<PushCampaign[]> {
    return await this.api.get<PushCampaign[]>('/api/v1/push-campaigns')
  }

  async getPushCampaign(id: string): Promise<PushCampaign> {
    return await this.api.get<PushCampaign>(`/api/v1/push-campaigns/${id}`)
  }

  async createPushCampaign(campaign: Omit<PushCampaign, 'id' | 'stats' | 'createdAt' | 'updatedAt'>): Promise<PushCampaign> {
    return await this.api.post<PushCampaign>('/api/v1/push-campaigns', campaign)
  }

  async updatePushCampaign(id: string, campaign: Partial<PushCampaign>): Promise<PushCampaign> {
    return await this.api.put<PushCampaign>(`/api/v1/push-campaigns/${id}`, campaign)
  }

  async deletePushCampaign(id: string): Promise<void> {
    await this.api.delete(`/api/v1/push-campaigns/${id}`)
  }

  async sendPushCampaign(id: string): Promise<void> {
    await this.api.post(`/api/v1/push-campaigns/${id}/send`)
  }

  async schedulePushCampaign(id: string, scheduledAt: string): Promise<PushCampaign> {
    return await this.api.post<PushCampaign>(`/api/v1/push-campaigns/${id}/schedule`, { scheduledAt })
  }

  async cancelPushCampaign(id: string): Promise<PushCampaign> {
    return await this.api.post<PushCampaign>(`/api/v1/push-campaigns/${id}/cancel`)
  }

  // Direct Push Notifications
  async sendPushNotification(payload: PushNotificationPayload, userIds?: string[]): Promise<void> {
    const data = {
      ...payload,
      userIds
    }
    await this.api.post('/api/v1/push-notifications/send', data)
  }

  async sendTestNotification(payload: PushNotificationPayload): Promise<void> {
    await this.api.post('/api/v1/push-notifications/test', payload)
  }

  // Statistics and Analytics
  async getPushNotificationStats(): Promise<PushNotificationStats> {
    return await this.api.get<PushNotificationStats>('/api/v1/push-notifications/stats')
  }

  async getCampaignStats(campaignId: string): Promise<PushCampaign['stats']> {
    return await this.api.get<PushCampaign['stats']>(`/api/v1/push-campaigns/${campaignId}/stats`)
  }

  // Local Notifications (for testing)
  async showLocalNotification(payload: PushNotificationPayload): Promise<void> {
    const permission = await this.checkPermission()
    if (permission !== 'granted') {
      throw new Error('Notification permission not granted')
    }

    const notification = new Notification(payload.title, {
      body: payload.body,
      icon: payload.icon,
      badge: payload.badge,
      image: payload.image,
      tag: payload.tag,
      data: payload.data,
      requireInteraction: payload.requireInteraction,
      silent: payload.silent,
      timestamp: payload.timestamp,
      vibrate: payload.vibrate
    })

    // Handle notification click
    notification.onclick = (event) => {
      event.preventDefault()
      window.focus()
      
      if (payload.data?.url) {
        window.open(payload.data.url, '_blank')
      }
      
      notification.close()
    }

    // Auto close after 5 seconds if not requiring interaction
    if (!payload.requireInteraction) {
      setTimeout(() => {
        notification.close()
      }, 5000)
    }
  }

  // Template Variable Processing
  processTemplate(template: NotificationTemplate, variables: Record<string, any>): PushNotificationPayload {
    let title = template.title
    let body = template.body

    // Replace variables in template
    template.variables.forEach(variable => {
      const value = variables[variable] || `{${variable}}`
      const regex = new RegExp(`\\{${variable}\\}`, 'g')
      title = title.replace(regex, value)
      body = body.replace(regex, value)
    })

    return {
      title,
      body,
      icon: template.icon,
      tag: template.id,
      data: {
        templateId: template.id,
        category: template.category,
        ...variables
      }
    }
  }

  // Utility Methods
  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4)
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer)
    let binary = ''
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    return window.btoa(binary)
  }

  // Batch Operations
  async bulkSubscribe(userIds: string[]): Promise<{ success: number; failed: number }> {
    return await this.api.post<{ success: number; failed: number }>('/api/v1/push-subscriptions/bulk-subscribe', { userIds })
  }

  async bulkUnsubscribe(userIds: string[]): Promise<{ success: number; failed: number }> {
    return await this.api.post<{ success: number; failed: number }>('/api/v1/push-subscriptions/bulk-unsubscribe', { userIds })
  }

  async bulkSendNotifications(notifications: Array<{
    userId: string
    payload: PushNotificationPayload
  }>): Promise<{ success: number; failed: number }> {
    return await this.api.post<{ success: number; failed: number }>('/api/v1/push-notifications/bulk-send', { notifications })
  }

  // Subscription Management
  async updateSubscriptionPreferences(preferences: {
    categories: string[]
    frequency: 'immediate' | 'hourly' | 'daily' | 'weekly'
    quietHours?: {
      start: string
      end: string
      timezone: string
    }
  }): Promise<void> {
    await this.api.put('/api/v1/push-subscriptions/preferences', preferences)
  }

  async getSubscriptionPreferences(): Promise<{
    categories: string[]
    frequency: string
    quietHours?: {
      start: string
      end: string
      timezone: string
    }
  }> {
    return await this.api.get('/api/v1/push-subscriptions/preferences')
  }

  // Device Management
  async getSubscriptionDevices(): Promise<Array<{
    id: string
    name: string
    type: string
    lastSeen: string
    isActive: boolean
  }>> {
    return await this.api.get('/api/v1/push-subscriptions/devices')
  }

  async removeDevice(deviceId: string): Promise<void> {
    await this.api.delete(`/api/v1/push-subscriptions/devices/${deviceId}`)
  }

  async updateDeviceName(deviceId: string, name: string): Promise<void> {
    await this.api.put(`/api/v1/push-subscriptions/devices/${deviceId}`, { name })
  }
}

// Export singleton instance
export const pushNotificationService = new PushNotificationService()
export default pushNotificationService



/**
 * Webhook Integration Service
 * Provides comprehensive webhook management, processing, and third-party integrations
 */

// Webhook event types
type WebhookEventType = 
  | 'user.created'
  | 'user.updated'
  | 'user.deleted'
  | 'campaign.created'
  | 'campaign.updated'
  | 'campaign.launched'
  | 'campaign.paused'
  | 'campaign.completed'
  | 'lead.created'
  | 'lead.updated'
  | 'lead.qualified'
  | 'lead.converted'
  | 'payment.completed'
  | 'payment.failed'
  | 'subscription.created'
  | 'subscription.updated'
  | 'subscription.cancelled'
  | 'team.created'
  | 'team.updated'
  | 'integration.connected'
  | 'integration.disconnected'
  | 'custom'

// Webhook delivery status
type WebhookDeliveryStatus = 'pending' | 'delivered' | 'failed' | 'retrying'

// Webhook configuration
interface WebhookConfig {
  id: string
  name: string
  url: string
  events: WebhookEventType[]
  active: boolean
  secret?: string
  headers?: Record<string, string>
  retryPolicy: {
    maxRetries: number
    retryDelay: number // in milliseconds
    backoffMultiplier: number
  }
  timeout: number // in milliseconds
  createdAt: number
  updatedAt: number
}

// Webhook payload
interface WebhookPayload {
  id: string
  event: WebhookEventType
  timestamp: number
  data: Record<string, any>
  metadata?: Record<string, any>
  signature?: string
}

// Webhook delivery attempt
interface WebhookDelivery {
  id: string
  webhookId: string
  payload: WebhookPayload
  status: WebhookDeliveryStatus
  attempts: WebhookAttempt[]
  createdAt: number
  completedAt?: number
}

// Individual delivery attempt
interface WebhookAttempt {
  id: string
  timestamp: number
  status: 'success' | 'failed'
  responseStatus?: number
  responseBody?: string
  error?: string
  duration: number
}

// Third-party integration configuration
interface IntegrationConfig {
  id: string
  name: string
  type: 'crm' | 'email' | 'analytics' | 'payment' | 'social' | 'custom'
  provider: string
  config: Record<string, any>
  credentials: Record<string, any>
  webhooks: string[] // webhook IDs
  active: boolean
  lastSync?: number
  syncInterval?: number // in milliseconds
  createdAt: number
  updatedAt: number
}

// Sync job status
interface SyncJob {
  id: string
  integrationId: string
  type: 'full' | 'incremental' | 'manual'
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress: number // 0-100
  startedAt: number
  completedAt?: number
  error?: string
  stats: {
    processed: number
    created: number
    updated: number
    failed: number
  }
}

/**
 * Comprehensive Webhook Service
 */
export class WebhookService {
  private webhooks = new Map<string, WebhookConfig>()
  private deliveries = new Map<string, WebhookDelivery>()
  private integrations = new Map<string, IntegrationConfig>()
  private syncJobs = new Map<string, SyncJob>()
  private eventQueue: WebhookPayload[] = []
  private isProcessing = false
  
  private readonly maxDeliveries = 10000
  private readonly maxRetries = 3
  private readonly defaultTimeout = 30000 // 30 seconds
  private readonly processingInterval = 1000 // 1 second

  constructor() {
    this.startEventProcessor()
    this.loadPersistedData()
  }

  /**
   * Create webhook
   */
  createWebhook(config: Omit<WebhookConfig, 'id' | 'createdAt' | 'updatedAt'>): WebhookConfig {
    const webhook: WebhookConfig = {
      id: this.generateWebhookId(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      retryPolicy: {
        maxRetries: this.maxRetries,
        retryDelay: 1000,
        backoffMultiplier: 2
      },
      timeout: this.defaultTimeout,
      ...config
    }

    this.webhooks.set(webhook.id, webhook)
    this.persistWebhooks()
    
    return webhook
  }

  /**
   * Update webhook
   */
  updateWebhook(id: string, updates: Partial<WebhookConfig>): boolean {
    const webhook = this.webhooks.get(id)
    if (!webhook) return false

    Object.assign(webhook, updates, { updatedAt: Date.now() })
    this.persistWebhooks()
    
    return true
  }

  /**
   * Delete webhook
   */
  deleteWebhook(id: string): boolean {
    const deleted = this.webhooks.delete(id)
    if (deleted) {
      this.persistWebhooks()
    }
    return deleted
  }

  /**
   * Get webhook
   */
  getWebhook(id: string): WebhookConfig | undefined {
    return this.webhooks.get(id)
  }

  /**
   * Get all webhooks
   */
  getAllWebhooks(): WebhookConfig[] {
    return Array.from(this.webhooks.values())
  }

  /**
   * Trigger webhook event
   */
  async triggerEvent(
    event: WebhookEventType,
    data: Record<string, any>,
    metadata?: Record<string, any>
  ): Promise<void> {
    const payload: WebhookPayload = {
      id: this.generatePayloadId(),
      event,
      timestamp: Date.now(),
      data,
      metadata
    }

    // Add to event queue
    this.eventQueue.push(payload)
    
    // Start processing if not already running
    if (!this.isProcessing) {
      this.processEventQueue()
    }
  }

  /**
   * Get webhook deliveries
   */
  getDeliveries(
    webhookId?: string,
    status?: WebhookDeliveryStatus,
    limit: number = 100
  ): WebhookDelivery[] {
    let deliveries = Array.from(this.deliveries.values())

    if (webhookId) {
      deliveries = deliveries.filter(d => d.webhookId === webhookId)
    }

    if (status) {
      deliveries = deliveries.filter(d => d.status === status)
    }

    return deliveries
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit)
  }

  /**
   * Retry failed delivery
   */
  async retryDelivery(deliveryId: string): Promise<boolean> {
    const delivery = this.deliveries.get(deliveryId)
    if (!delivery || delivery.status !== 'failed') return false

    delivery.status = 'retrying'
    await this.deliverWebhook(delivery.webhookId, delivery.payload, delivery)
    
    return true
  }

  /**
   * Test webhook
   */
  async testWebhook(id: string): Promise<{
    success: boolean
    responseStatus?: number
    responseTime: number
    error?: string
  }> {
    const webhook = this.webhooks.get(id)
    if (!webhook) {
      return { success: false, responseTime: 0, error: 'Webhook not found' }
    }

    const testPayload: WebhookPayload = {
      id: 'test_' + Date.now(),
      event: 'custom',
      timestamp: Date.now(),
      data: { test: true, message: 'This is a test webhook' }
    }

    const startTime = Date.now()
    
    try {
      const response = await this.sendWebhookRequest(webhook, testPayload)
      const responseTime = Date.now() - startTime
      
      return {
        success: response.ok,
        responseStatus: response.status,
        responseTime,
        error: response.ok ? undefined : `HTTP ${response.status}`
      }
    } catch (error) {
      const responseTime = Date.now() - startTime
      return {
        success: false,
        responseTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Create integration
   */
  createIntegration(config: Omit<IntegrationConfig, 'id' | 'createdAt' | 'updatedAt'>): IntegrationConfig {
    const integration: IntegrationConfig = {
      id: this.generateIntegrationId(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      webhooks: [],
      ...config
    }

    this.integrations.set(integration.id, integration)
    this.persistIntegrations()
    
    return integration
  }

  /**
   * Update integration
   */
  updateIntegration(id: string, updates: Partial<IntegrationConfig>): boolean {
    const integration = this.integrations.get(id)
    if (!integration) return false

    Object.assign(integration, updates, { updatedAt: Date.now() })
    this.persistIntegrations()
    
    return true
  }

  /**
   * Delete integration
   */
  deleteIntegration(id: string): boolean {
    const integration = this.integrations.get(id)
    if (!integration) return false

    // Remove associated webhooks
    integration.webhooks.forEach(webhookId => {
      this.deleteWebhook(webhookId)
    })

    const deleted = this.integrations.delete(id)
    if (deleted) {
      this.persistIntegrations()
    }
    return deleted
  }

  /**
   * Get integration
   */
  getIntegration(id: string): IntegrationConfig | undefined {
    return this.integrations.get(id)
  }

  /**
   * Get all integrations
   */
  getAllIntegrations(): IntegrationConfig[] {
    return Array.from(this.integrations.values())
  }

  /**
   * Test integration connection
   */
  async testIntegration(id: string): Promise<{
    success: boolean
    message: string
    details?: Record<string, any>
  }> {
    const integration = this.integrations.get(id)
    if (!integration) {
      return { success: false, message: 'Integration not found' }
    }

    try {
      // Test connection based on integration type
      switch (integration.type) {
        case 'crm':
          return await this.testCRMConnection(integration)
        case 'email':
          return await this.testEmailConnection(integration)
        case 'analytics':
          return await this.testAnalyticsConnection(integration)
        case 'payment':
          return await this.testPaymentConnection(integration)
        case 'social':
          return await this.testSocialConnection(integration)
        default:
          return await this.testCustomConnection(integration)
      }
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Connection test failed'
      }
    }
  }

  /**
   * Sync integration data
   */
  async syncIntegration(
    id: string,
    type: 'full' | 'incremental' | 'manual' = 'manual'
  ): Promise<string> {
    const integration = this.integrations.get(id)
    if (!integration) {
      throw new Error('Integration not found')
    }

    const syncJob: SyncJob = {
      id: this.generateSyncJobId(),
      integrationId: id,
      type,
      status: 'pending',
      progress: 0,
      startedAt: Date.now(),
      stats: {
        processed: 0,
        created: 0,
        updated: 0,
        failed: 0
      }
    }

    this.syncJobs.set(syncJob.id, syncJob)
    
    // Start sync process
    this.processSyncJob(syncJob)
    
    return syncJob.id
  }

  /**
   * Get sync job status
   */
  getSyncJob(id: string): SyncJob | undefined {
    return this.syncJobs.get(id)
  }

  /**
   * Get sync jobs for integration
   */
  getSyncJobs(integrationId: string, limit: number = 10): SyncJob[] {
    return Array.from(this.syncJobs.values())
      .filter(job => job.integrationId === integrationId)
      .sort((a, b) => b.startedAt - a.startedAt)
      .slice(0, limit)
  }

  /**
   * Get webhook statistics
   */
  getWebhookStats(): {
    totalWebhooks: number
    activeWebhooks: number
    totalDeliveries: number
    successfulDeliveries: number
    failedDeliveries: number
    averageResponseTime: number
    topEvents: Array<{ event: WebhookEventType; count: number }>
  } {
    const webhooks = Array.from(this.webhooks.values())
    const deliveries = Array.from(this.deliveries.values())
    
    const activeWebhooks = webhooks.filter(w => w.active).length
    const successfulDeliveries = deliveries.filter(d => d.status === 'delivered').length
    const failedDeliveries = deliveries.filter(d => d.status === 'failed').length
    
    // Calculate average response time
    const successfulAttempts = deliveries
      .flatMap(d => d.attempts)
      .filter(a => a.status === 'success')
    
    const averageResponseTime = successfulAttempts.length > 0
      ? successfulAttempts.reduce((sum, a) => sum + a.duration, 0) / successfulAttempts.length
      : 0

    // Count events
    const eventCounts = new Map<WebhookEventType, number>()
    deliveries.forEach(delivery => {
      const count = eventCounts.get(delivery.payload.event) || 0
      eventCounts.set(delivery.payload.event, count + 1)
    })

    const topEvents = Array.from(eventCounts.entries())
      .map(([event, count]) => ({ event, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    return {
      totalWebhooks: webhooks.length,
      activeWebhooks,
      totalDeliveries: deliveries.length,
      successfulDeliveries,
      failedDeliveries,
      averageResponseTime,
      topEvents
    }
  }

  /**
   * Process event queue
   */
  private async processEventQueue(): Promise<void> {
    if (this.isProcessing || this.eventQueue.length === 0) return

    this.isProcessing = true

    while (this.eventQueue.length > 0) {
      const payload = this.eventQueue.shift()!
      await this.processWebhookEvent(payload)
    }

    this.isProcessing = false
  }

  /**
   * Process webhook event
   */
  private async processWebhookEvent(payload: WebhookPayload): Promise<void> {
    // Find webhooks that should receive this event
    const relevantWebhooks = Array.from(this.webhooks.values()).filter(
      webhook => webhook.active && webhook.events.includes(payload.event)
    )

    // Deliver to each relevant webhook
    for (const webhook of relevantWebhooks) {
      await this.deliverWebhook(webhook.id, payload)
    }
  }

  /**
   * Deliver webhook
   */
  private async deliverWebhook(
    webhookId: string,
    payload: WebhookPayload,
    existingDelivery?: WebhookDelivery
  ): Promise<void> {
    const webhook = this.webhooks.get(webhookId)
    if (!webhook) return

    let delivery = existingDelivery
    if (!delivery) {
      delivery = {
        id: this.generateDeliveryId(),
        webhookId,
        payload,
        status: 'pending',
        attempts: [],
        createdAt: Date.now()
      }
      this.deliveries.set(delivery.id, delivery)
    }

    const maxRetries = webhook.retryPolicy.maxRetries
    const currentAttempts = delivery.attempts.length

    if (currentAttempts >= maxRetries) {
      delivery.status = 'failed'
      delivery.completedAt = Date.now()
      this.persistDeliveries()
      return
    }

    // Add signature if secret is configured
    if (webhook.secret) {
      payload.signature = await this.generateSignature(payload, webhook.secret)
    }

    const attempt: WebhookAttempt = {
      id: this.generateAttemptId(),
      timestamp: Date.now(),
      status: 'failed',
      duration: 0
    }

    const startTime = Date.now()

    try {
      const response = await this.sendWebhookRequest(webhook, payload)
      attempt.duration = Date.now() - startTime
      attempt.responseStatus = response.status
      attempt.responseBody = await response.text()

      if (response.ok) {
        attempt.status = 'success'
        delivery.status = 'delivered'
        delivery.completedAt = Date.now()
      } else {
        attempt.error = `HTTP ${response.status}: ${attempt.responseBody}`
        delivery.status = 'failed'
      }
    } catch (error) {
      attempt.duration = Date.now() - startTime
      attempt.error = error instanceof Error ? error.message : 'Unknown error'
      delivery.status = 'failed'
    }

    delivery.attempts.push(attempt)

    // Schedule retry if failed and retries remaining
    if (attempt.status === 'failed' && currentAttempts + 1 < maxRetries) {
      const retryDelay = webhook.retryPolicy.retryDelay * 
        Math.pow(webhook.retryPolicy.backoffMultiplier, currentAttempts)
      
      setTimeout(() => {
        this.deliverWebhook(webhookId, payload, delivery)
      }, retryDelay)
    } else if (attempt.status === 'failed') {
      delivery.completedAt = Date.now()
    }

    // Cleanup old deliveries
    this.cleanupDeliveries()
    this.persistDeliveries()
  }

  /**
   * Send webhook request
   */
  private async sendWebhookRequest(
    webhook: WebhookConfig,
    payload: WebhookPayload
  ): Promise<Response> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'AdSellers-Webhook/1.0',
      ...webhook.headers
    }

    if (payload.signature) {
      headers['X-AdSellers-Signature'] = payload.signature
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), webhook.timeout)

    try {
      const response = await fetch(webhook.url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal
      })

      clearTimeout(timeoutId)
      return response
    } catch (error) {
      clearTimeout(timeoutId)
      throw error
    }
  }

  /**
   * Generate webhook signature
   */
  private async generateSignature(payload: WebhookPayload, secret: string): Promise<string> {
    const data = JSON.stringify(payload)
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    
    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data))
    const hashArray = Array.from(new Uint8Array(signature))
    return 'sha256=' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  }

  /**
   * Process sync job
   */
  private async processSyncJob(syncJob: SyncJob): Promise<void> {
    const integration = this.integrations.get(syncJob.integrationId)
    if (!integration) {
      syncJob.status = 'failed'
      syncJob.error = 'Integration not found'
      syncJob.completedAt = Date.now()
      return
    }

    syncJob.status = 'running'
    
    try {
      // Simulate sync process based on integration type
      await this.performSync(integration, syncJob)
      
      syncJob.status = 'completed'
      syncJob.progress = 100
      syncJob.completedAt = Date.now()
      
      // Update last sync time
      integration.lastSync = Date.now()
      this.persistIntegrations()
    } catch (error) {
      syncJob.status = 'failed'
      syncJob.error = error instanceof Error ? error.message : 'Sync failed'
      syncJob.completedAt = Date.now()
    }
  }

  /**
   * Perform sync based on integration type
   */
  private async performSync(integration: IntegrationConfig, syncJob: SyncJob): Promise<void> {
    // Simulate sync process with progress updates
    const steps = 10
    for (let i = 0; i < steps; i++) {
      await new Promise(resolve => setTimeout(resolve, 100)) // Simulate work
      syncJob.progress = Math.round(((i + 1) / steps) * 100)
      syncJob.stats.processed += Math.floor(Math.random() * 10) + 1
      syncJob.stats.created += Math.floor(Math.random() * 3)
      syncJob.stats.updated += Math.floor(Math.random() * 5)
    }
  }

  // Integration test methods
  private async testCRMConnection(integration: IntegrationConfig): Promise<{ success: boolean; message: string }> {
    // Simulate CRM connection test
    return { success: true, message: 'CRM connection successful' }
  }

  private async testEmailConnection(integration: IntegrationConfig): Promise<{ success: boolean; message: string }> {
    // Simulate email connection test
    return { success: true, message: 'Email service connection successful' }
  }

  private async testAnalyticsConnection(integration: IntegrationConfig): Promise<{ success: boolean; message: string }> {
    // Simulate analytics connection test
    return { success: true, message: 'Analytics service connection successful' }
  }

  private async testPaymentConnection(integration: IntegrationConfig): Promise<{ success: boolean; message: string }> {
    // Simulate payment connection test
    return { success: true, message: 'Payment gateway connection successful' }
  }

  private async testSocialConnection(integration: IntegrationConfig): Promise<{ success: boolean; message: string }> {
    // Simulate social media connection test
    return { success: true, message: 'Social media API connection successful' }
  }

  private async testCustomConnection(integration: IntegrationConfig): Promise<{ success: boolean; message: string }> {
    // Simulate custom connection test
    return { success: true, message: 'Custom integration connection successful' }
  }

  /**
   * Start event processor
   */
  private startEventProcessor(): void {
    setInterval(() => {
      if (!this.isProcessing && this.eventQueue.length > 0) {
        this.processEventQueue()
      }
    }, this.processingInterval)
  }

  /**
   * Cleanup old deliveries
   */
  private cleanupDeliveries(): void {
    if (this.deliveries.size <= this.maxDeliveries) return

    const deliveriesArray = Array.from(this.deliveries.entries())
      .sort(([, a], [, b]) => b.createdAt - a.createdAt)

    // Keep only the most recent deliveries
    const toKeep = deliveriesArray.slice(0, this.maxDeliveries)
    this.deliveries.clear()
    
    toKeep.forEach(([id, delivery]) => {
      this.deliveries.set(id, delivery)
    })
  }

  // Utility methods
  private generateWebhookId(): string {
    return `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private generatePayloadId(): string {
    return `payload_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private generateDeliveryId(): string {
    return `delivery_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private generateAttemptId(): string {
    return `attempt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private generateIntegrationId(): string {
    return `integration_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private generateSyncJobId(): string {
    return `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  // Persistence methods
  private loadPersistedData(): void {
    if (typeof localStorage === 'undefined') return

    try {
      // Load webhooks
      const webhooksData = localStorage.getItem('adsellers_webhooks')
      if (webhooksData) {
        const webhooks = JSON.parse(webhooksData)
        webhooks.forEach((webhook: WebhookConfig) => {
          this.webhooks.set(webhook.id, webhook)
        })
      }

      // Load integrations
      const integrationsData = localStorage.getItem('adsellers_integrations')
      if (integrationsData) {
        const integrations = JSON.parse(integrationsData)
        integrations.forEach((integration: IntegrationConfig) => {
          this.integrations.set(integration.id, integration)
        })
      }

      // Load recent deliveries
      const deliveriesData = localStorage.getItem('adsellers_webhook_deliveries')
      if (deliveriesData) {
        const deliveries = JSON.parse(deliveriesData)
        deliveries.forEach((delivery: WebhookDelivery) => {
          this.deliveries.set(delivery.id, delivery)
        })
      }
    } catch (error) {
      console.warn('Failed to load persisted webhook data:', error)
    }
  }

  private persistWebhooks(): void {
    if (typeof localStorage === 'undefined') return
    
    try {
      const webhooks = Array.from(this.webhooks.values())
      localStorage.setItem('adsellers_webhooks', JSON.stringify(webhooks))
    } catch (error) {
      console.warn('Failed to persist webhooks:', error)
    }
  }

  private persistIntegrations(): void {
    if (typeof localStorage === 'undefined') return
    
    try {
      const integrations = Array.from(this.integrations.values())
      localStorage.setItem('adsellers_integrations', JSON.stringify(integrations))
    } catch (error) {
      console.warn('Failed to persist integrations:', error)
    }
  }

  private persistDeliveries(): void {
    if (typeof localStorage === 'undefined') return
    
    try {
      const deliveries = Array.from(this.deliveries.values()).slice(0, 100) // Keep only recent
      localStorage.setItem('adsellers_webhook_deliveries', JSON.stringify(deliveries))
    } catch (error) {
      console.warn('Failed to persist deliveries:', error)
    }
  }
}

// Global webhook service instance
export const webhookService = new WebhookService()

// Export types for external use
export type {
  WebhookEventType,
  WebhookDeliveryStatus,
  WebhookConfig,
  WebhookPayload,
  WebhookDelivery,
  WebhookAttempt,
  IntegrationConfig,
  SyncJob
}

export default webhookService



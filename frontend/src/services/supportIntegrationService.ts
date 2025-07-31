import { useApi } from '@/plugins/api'

// Types and Interfaces
export interface SupportIntegration {
  id: string
  name: string
  type: 'zendesk' | 'intercom' | 'freshdesk' | 'helpscout' | 'salesforce' | 'hubspot' | 'custom'
  status: 'active' | 'inactive' | 'error' | 'pending'
  config: IntegrationConfig
  credentials: IntegrationCredentials
  syncSettings: SyncSettings
  lastSync?: string
  createdAt: string
  updatedAt: string
  stats?: IntegrationStats
}

export interface IntegrationConfig {
  subdomain?: string
  apiUrl?: string
  webhookUrl?: string
  syncDirection: 'bidirectional' | 'inbound' | 'outbound'
  syncFrequency: 'realtime' | 'hourly' | 'daily' | 'weekly' | 'manual'
  autoCreateTickets: boolean
  autoAssignAgents: boolean
  syncCustomFields: boolean
  enableNotifications: boolean
  retryAttempts: number
  timeout: number
}

export interface IntegrationCredentials {
  apiKey?: string
  apiSecret?: string
  accessToken?: string
  refreshToken?: string
  username?: string
  password?: string
  oauthClientId?: string
  oauthClientSecret?: string
  customHeaders?: Record<string, string>
}

export interface SyncSettings {
  ticketSync: boolean
  contactSync: boolean
  agentSync: boolean
  customFieldSync: boolean
  attachmentSync: boolean
  commentSync: boolean
  statusMapping: Record<string, string>
  priorityMapping: Record<string, string>
  typeMapping: Record<string, string>
  fieldMapping: Record<string, string>
}

export interface IntegrationStats {
  totalSynced: number
  successfulSyncs: number
  failedSyncs: number
  lastSyncDuration: number
  avgSyncDuration: number
  ticketsSynced: number
  contactsSynced: number
  errorRate: number
}

export interface WebhookEvent {
  id: string
  integrationId: string
  eventType: string
  payload: any
  status: 'pending' | 'processing' | 'completed' | 'failed'
  attempts: number
  createdAt: string
  processedAt?: string
  error?: string
}

export interface SyncJob {
  id: string
  integrationId: string
  type: 'full' | 'incremental' | 'manual'
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress: number
  startedAt?: string
  completedAt?: string
  error?: string
  stats: {
    processed: number
    created: number
    updated: number
    skipped: number
    errors: number
  }
}

export interface IntegrationTemplate {
  id: string
  name: string
  type: string
  description: string
  logo: string
  features: string[]
  defaultConfig: Partial<IntegrationConfig>
  requiredCredentials: string[]
  documentation: string
  setupSteps: SetupStep[]
}

export interface SetupStep {
  id: string
  title: string
  description: string
  type: 'info' | 'input' | 'oauth' | 'test' | 'confirm'
  required: boolean
  fields?: SetupField[]
}

export interface SetupField {
  name: string
  label: string
  type: 'text' | 'password' | 'url' | 'select' | 'checkbox'
  required: boolean
  placeholder?: string
  options?: { value: string; label: string }[]
  validation?: string
}

export interface TestResult {
  success: boolean
  message: string
  details?: any
  latency?: number
  timestamp: string
}

class SupportIntegrationService {
  private api = useApi()

  // Integration Management
  async getIntegrations(params?: {
    type?: string
    status?: string
    page?: number
    limit?: number
  }): Promise<{ data: SupportIntegration[]; total: number; page: number; limit: number }> {
    return this.api.get('/support/integrations', { params })
  }

  async getIntegration(id: string): Promise<SupportIntegration> {
    return this.api.get(`/support/integrations/${id}`)
  }

  async createIntegration(data: Partial<SupportIntegration>): Promise<SupportIntegration> {
    return this.api.post('/support/integrations', data)
  }

  async updateIntegration(id: string, data: Partial<SupportIntegration>): Promise<SupportIntegration> {
    return this.api.put(`/support/integrations/${id}`, data)
  }

  async deleteIntegration(id: string): Promise<void> {
    return this.api.delete(`/support/integrations/${id}`)
  }

  async toggleIntegration(id: string, status: 'active' | 'inactive'): Promise<SupportIntegration> {
    return this.api.patch(`/support/integrations/${id}/status`, { status })
  }

  // Integration Templates
  async getIntegrationTemplates(): Promise<IntegrationTemplate[]> {
    return this.api.get('/support/integrations/templates')
  }

  async getIntegrationTemplate(type: string): Promise<IntegrationTemplate> {
    return this.api.get(`/support/integrations/templates/${type}`)
  }

  // Connection Testing
  async testConnection(id: string): Promise<TestResult> {
    return this.api.post(`/support/integrations/${id}/test`)
  }

  async testCredentials(type: string, credentials: IntegrationCredentials): Promise<TestResult> {
    return this.api.post('/support/integrations/test-credentials', { type, credentials })
  }

  // OAuth Flow
  async initiateOAuth(type: string, redirectUrl: string): Promise<{ authUrl: string; state: string }> {
    return this.api.post('/support/integrations/oauth/initiate', { type, redirectUrl })
  }

  async completeOAuth(type: string, code: string, state: string): Promise<IntegrationCredentials> {
    return this.api.post('/support/integrations/oauth/complete', { type, code, state })
  }

  async refreshOAuthToken(id: string): Promise<IntegrationCredentials> {
    return this.api.post(`/support/integrations/${id}/oauth/refresh`)
  }

  // Sync Management
  async getSyncJobs(integrationId?: string, params?: {
    status?: string
    type?: string
    page?: number
    limit?: number
  }): Promise<{ data: SyncJob[]; total: number; page: number; limit: number }> {
    const queryParams = { ...params }
    if (integrationId) queryParams.integrationId = integrationId
    return this.api.get('/support/integrations/sync-jobs', { params: queryParams })
  }

  async getSyncJob(id: string): Promise<SyncJob> {
    return this.api.get(`/support/integrations/sync-jobs/${id}`)
  }

  async startSync(integrationId: string, type: 'full' | 'incremental' | 'manual' = 'manual'): Promise<SyncJob> {
    return this.api.post(`/support/integrations/${integrationId}/sync`, { type })
  }

  async stopSync(jobId: string): Promise<void> {
    return this.api.post(`/support/integrations/sync-jobs/${jobId}/stop`)
  }

  async retrySync(jobId: string): Promise<SyncJob> {
    return this.api.post(`/support/integrations/sync-jobs/${jobId}/retry`)
  }

  // Webhook Management
  async getWebhookEvents(integrationId?: string, params?: {
    status?: string
    eventType?: string
    page?: number
    limit?: number
  }): Promise<{ data: WebhookEvent[]; total: number; page: number; limit: number }> {
    const queryParams = { ...params }
    if (integrationId) queryParams.integrationId = integrationId
    return this.api.get('/support/integrations/webhooks', { params: queryParams })
  }

  async getWebhookEvent(id: string): Promise<WebhookEvent> {
    return this.api.get(`/support/integrations/webhooks/${id}`)
  }

  async retryWebhook(id: string): Promise<WebhookEvent> {
    return this.api.post(`/support/integrations/webhooks/${id}/retry`)
  }

  async getWebhookUrl(integrationId: string): Promise<{ url: string; secret: string }> {
    return this.api.get(`/support/integrations/${integrationId}/webhook-url`)
  }

  async regenerateWebhookSecret(integrationId: string): Promise<{ secret: string }> {
    return this.api.post(`/support/integrations/${integrationId}/regenerate-webhook-secret`)
  }

  // Field Mapping
  async getAvailableFields(integrationId: string): Promise<{
    local: { name: string; label: string; type: string }[]
    remote: { name: string; label: string; type: string }[]
  }> {
    return this.api.get(`/support/integrations/${integrationId}/fields`)
  }

  async updateFieldMapping(integrationId: string, mapping: Record<string, string>): Promise<void> {
    return this.api.put(`/support/integrations/${integrationId}/field-mapping`, { mapping })
  }

  // Statistics and Analytics
  async getIntegrationStats(integrationId: string, period: '24h' | '7d' | '30d' | '90d' = '7d'): Promise<IntegrationStats> {
    return this.api.get(`/support/integrations/${integrationId}/stats`, { params: { period } })
  }

  async getIntegrationsOverview(): Promise<{
    totalIntegrations: number
    activeIntegrations: number
    totalSyncs: number
    successRate: number
    avgSyncTime: number
    recentActivity: any[]
  }> {
    return this.api.get('/support/integrations/overview')
  }

  // Data Import/Export
  async importData(integrationId: string, data: any[], options?: {
    dryRun?: boolean
    skipDuplicates?: boolean
    updateExisting?: boolean
  }): Promise<{
    jobId: string
    processed: number
    created: number
    updated: number
    skipped: number
    errors: any[]
  }> {
    return this.api.post(`/support/integrations/${integrationId}/import`, { data, options })
  }

  async exportData(integrationId: string, options?: {
    format?: 'json' | 'csv' | 'xlsx'
    dateRange?: { start: string; end: string }
    includeAttachments?: boolean
  }): Promise<{ downloadUrl: string; expiresAt: string }> {
    return this.api.post(`/support/integrations/${integrationId}/export`, options)
  }

  // Bulk Operations
  async bulkUpdateIntegrations(ids: string[], updates: Partial<SupportIntegration>): Promise<{
    updated: number
    failed: number
    errors: any[]
  }> {
    return this.api.patch('/support/integrations/bulk-update', { ids, updates })
  }

  async bulkDeleteIntegrations(ids: string[]): Promise<{
    deleted: number
    failed: number
    errors: any[]
  }> {
    return this.api.delete('/support/integrations/bulk-delete', { data: { ids } })
  }

  async bulkSync(integrationIds: string[], type: 'full' | 'incremental' = 'incremental'): Promise<{
    jobs: SyncJob[]
    started: number
    failed: number
  }> {
    return this.api.post('/support/integrations/bulk-sync', { integrationIds, type })
  }

  // Utility Methods
  getIntegrationIcon(type: string): string {
    const icons: Record<string, string> = {
      zendesk: 'fab fa-zendesk',
      intercom: 'fab fa-intercom',
      freshdesk: 'fas fa-headset',
      helpscout: 'fas fa-life-ring',
      salesforce: 'fab fa-salesforce',
      hubspot: 'fab fa-hubspot',
      custom: 'fas fa-plug'
    }
    return icons[type] || 'fas fa-plug'
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      active: 'success',
      inactive: 'secondary',
      error: 'danger',
      pending: 'warning'
    }
    return colors[status] || 'secondary'
  }

  getSyncStatusColor(status: string): string {
    const colors: Record<string, string> = {
      pending: 'warning',
      running: 'info',
      completed: 'success',
      failed: 'danger'
    }
    return colors[status] || 'secondary'
  }

  formatSyncDuration(duration: number): string {
    if (duration < 60) return `${duration}s`
    if (duration < 3600) return `${Math.floor(duration / 60)}m ${duration % 60}s`
    return `${Math.floor(duration / 3600)}h ${Math.floor((duration % 3600) / 60)}m`
  }

  validateCredentials(type: string, credentials: IntegrationCredentials): string[] {
    const errors: string[] = []
    
    switch (type) {
      case 'zendesk':
        if (!credentials.apiKey) errors.push('API Key is required')
        if (!credentials.username) errors.push('Username is required')
        break
      case 'intercom':
        if (!credentials.accessToken) errors.push('Access Token is required')
        break
      case 'freshdesk':
        if (!credentials.apiKey) errors.push('API Key is required')
        break
      case 'helpscout':
        if (!credentials.apiKey) errors.push('API Key is required')
        break
      case 'salesforce':
        if (!credentials.oauthClientId) errors.push('OAuth Client ID is required')
        if (!credentials.oauthClientSecret) errors.push('OAuth Client Secret is required')
        break
      case 'hubspot':
        if (!credentials.accessToken) errors.push('Access Token is required')
        break
    }
    
    return errors
  }
}

// Create service instance
export const supportIntegrationService = new SupportIntegrationService()

// Composable for Vue components
export function useSupportIntegration() {
  return {
    supportIntegrationService,
    getIntegrationIcon: supportIntegrationService.getIntegrationIcon,
    getStatusColor: supportIntegrationService.getStatusColor,
    getSyncStatusColor: supportIntegrationService.getSyncStatusColor,
    formatSyncDuration: supportIntegrationService.formatSyncDuration,
    validateCredentials: supportIntegrationService.validateCredentials
  }
}

export default supportIntegrationService



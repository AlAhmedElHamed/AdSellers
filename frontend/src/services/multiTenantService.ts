import { useApi } from '@/plugins/api'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

// Multi-Tenant Types and Interfaces
export interface Tenant {
  id: string
  name: string
  slug: string
  domain?: string
  subdomain?: string
  status: 'active' | 'inactive' | 'suspended' | 'pending'
  plan: TenantPlan
  settings: TenantSettings
  metadata: Record<string, any>
  createdAt: Date
  updatedAt: Date
  expiresAt?: Date
}

export interface TenantPlan {
  id: string
  name: string
  features: string[]
  limits: TenantLimits
  price: number
  currency: string
  billingCycle: 'monthly' | 'yearly'
}

export interface TenantLimits {
  users: number
  campaigns: number
  leads: number
  storage: number // in MB
  apiCalls: number
  customDomains: number
  integrations: number
  reports: number
}

export interface TenantSettings {
  branding: TenantBranding
  security: TenantSecurity
  features: TenantFeatures
  notifications: TenantNotifications
  integrations: TenantIntegrations
  customization: TenantCustomization
}

export interface TenantBranding {
  logo?: string
  favicon?: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  fontFamily: string
  customCSS?: string
  companyName: string
  supportEmail: string
  supportPhone?: string
  website?: string
}

export interface TenantSecurity {
  passwordPolicy: PasswordPolicy
  sessionTimeout: number // in minutes
  mfaRequired: boolean
  ipWhitelist: string[]
  ssoEnabled: boolean
  ssoProvider?: string
  auditRetention: number // in days
  dataEncryption: boolean
}

export interface PasswordPolicy {
  minLength: number
  requireUppercase: boolean
  requireLowercase: boolean
  requireNumbers: boolean
  requireSymbols: boolean
  preventReuse: number
  maxAge: number // in days
}

export interface TenantFeatures {
  analytics: boolean
  reporting: boolean
  automation: boolean
  aiFeatures: boolean
  integrations: boolean
  customFields: boolean
  webhooks: boolean
  apiAccess: boolean
  whiteLabeling: boolean
  multiLanguage: boolean
}

export interface TenantNotifications {
  emailEnabled: boolean
  smsEnabled: boolean
  webhookEnabled: boolean
  slackEnabled: boolean
  teamsEnabled: boolean
  customChannels: NotificationChannel[]
}

export interface NotificationChannel {
  id: string
  name: string
  type: string
  config: Record<string, any>
  isActive: boolean
}

export interface TenantIntegrations {
  crm: IntegrationConfig[]
  email: IntegrationConfig[]
  social: IntegrationConfig[]
  analytics: IntegrationConfig[]
  payment: IntegrationConfig[]
  custom: IntegrationConfig[]
}

export interface IntegrationConfig {
  id: string
  name: string
  type: string
  config: Record<string, any>
  isActive: boolean
  lastSync?: Date
}

export interface TenantCustomization {
  theme: 'light' | 'dark' | 'auto'
  language: string
  timezone: string
  dateFormat: string
  timeFormat: string
  currency: string
  customFields: CustomField[]
  workflows: Workflow[]
}

export interface CustomField {
  id: string
  name: string
  type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect'
  options?: string[]
  required: boolean
  entityType: string
}

export interface Workflow {
  id: string
  name: string
  description: string
  trigger: WorkflowTrigger
  actions: WorkflowAction[]
  isActive: boolean
}

export interface WorkflowTrigger {
  type: string
  conditions: WorkflowCondition[]
}

export interface WorkflowCondition {
  field: string
  operator: string
  value: any
}

export interface WorkflowAction {
  type: string
  config: Record<string, any>
}

export interface TenantUser {
  id: string
  tenantId: string
  userId: string
  role: string
  permissions: string[]
  isActive: boolean
  joinedAt: Date
  lastActiveAt?: Date
}

export interface TenantInvitation {
  id: string
  tenantId: string
  email: string
  role: string
  invitedBy: string
  status: 'pending' | 'accepted' | 'declined' | 'expired'
  token: string
  expiresAt: Date
  createdAt: Date
}

export interface TenantUsage {
  tenantId: string
  period: string
  users: number
  campaigns: number
  leads: number
  storage: number
  apiCalls: number
  reports: number
  lastUpdated: Date
}

export interface TenantAnalytics {
  tenantId: string
  period: string
  activeUsers: number
  newUsers: number
  totalCampaigns: number
  activeCampaigns: number
  totalLeads: number
  convertedLeads: number
  revenue: number
  costs: number
  profit: number
  metrics: Record<string, number>
}

// Multi-Tenant Service Class
export class MultiTenantService {
  private api = useApi()
  private authStore = useAuthStore()
  private notificationStore = useNotificationStore()
  private currentTenant: Tenant | null = null

  // Tenant Management
  async getTenants(filters?: {
    status?: string
    plan?: string
    search?: string
    limit?: number
    offset?: number
  }): Promise<{ tenants: Tenant[], total: number }> {
    try {
      const response = await this.api.get('/tenants', { params: filters })
      
      return {
        tenants: response.data.tenants.map((tenant: any) => ({
          ...tenant,
          createdAt: new Date(tenant.createdAt),
          updatedAt: new Date(tenant.updatedAt),
          expiresAt: tenant.expiresAt ? new Date(tenant.expiresAt) : undefined
        })),
        total: response.data.total
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load tenants',
        message: 'Unable to retrieve tenant list'
      })
      throw error
    }
  }

  async getTenant(id: string): Promise<Tenant> {
    try {
      const response = await this.api.get(`/tenants/${id}`)
      return {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt),
        expiresAt: response.data.expiresAt ? new Date(response.data.expiresAt) : undefined
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load tenant',
        message: 'Unable to retrieve tenant details'
      })
      throw error
    }
  }

  async getCurrentTenant(): Promise<Tenant | null> {
    if (this.currentTenant) {
      return this.currentTenant
    }

    try {
      const response = await this.api.get('/tenants/current')
      this.currentTenant = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt),
        expiresAt: response.data.expiresAt ? new Date(response.data.expiresAt) : undefined
      }
      return this.currentTenant
    } catch (error) {
      console.error('Failed to get current tenant:', error)
      return null
    }
  }

  async createTenant(tenant: Omit<Tenant, 'id' | 'createdAt' | 'updatedAt'>): Promise<Tenant> {
    try {
      const response = await this.api.post('/tenants', tenant)
      const newTenant = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt),
        expiresAt: response.data.expiresAt ? new Date(response.data.expiresAt) : undefined
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Tenant created',
        message: `Tenant "${newTenant.name}" has been created successfully`
      })

      return newTenant
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create tenant',
        message: 'Unable to create new tenant'
      })
      throw error
    }
  }

  async updateTenant(id: string, updates: Partial<Tenant>): Promise<Tenant> {
    try {
      const response = await this.api.put(`/tenants/${id}`, updates)
      const updatedTenant = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt),
        expiresAt: response.data.expiresAt ? new Date(response.data.expiresAt) : undefined
      }

      if (this.currentTenant?.id === id) {
        this.currentTenant = updatedTenant
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Tenant updated',
        message: 'Tenant has been updated successfully'
      })

      return updatedTenant
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to update tenant',
        message: 'Unable to update tenant'
      })
      throw error
    }
  }

  async suspendTenant(id: string, reason: string): Promise<void> {
    try {
      await this.api.post(`/tenants/${id}/suspend`, { reason })
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Tenant suspended',
        message: 'Tenant has been suspended successfully'
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to suspend tenant',
        message: 'Unable to suspend tenant'
      })
      throw error
    }
  }

  async activateTenant(id: string): Promise<void> {
    try {
      await this.api.post(`/tenants/${id}/activate`)
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Tenant activated',
        message: 'Tenant has been activated successfully'
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to activate tenant',
        message: 'Unable to activate tenant'
      })
      throw error
    }
  }

  // Tenant Settings Management
  async updateTenantSettings(tenantId: string, settings: Partial<TenantSettings>): Promise<TenantSettings> {
    try {
      const response = await this.api.put(`/tenants/${tenantId}/settings`, settings)
      
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Settings updated',
        message: 'Tenant settings have been updated successfully'
      })

      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to update settings',
        message: 'Unable to update tenant settings'
      })
      throw error
    }
  }

  async updateBranding(tenantId: string, branding: Partial<TenantBranding>): Promise<TenantBranding> {
    try {
      const response = await this.api.put(`/tenants/${tenantId}/branding`, branding)
      
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Branding updated',
        message: 'Tenant branding has been updated successfully'
      })

      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to update branding',
        message: 'Unable to update tenant branding'
      })
      throw error
    }
  }

  // User Management
  async getTenantUsers(tenantId: string, filters?: {
    role?: string
    isActive?: boolean
    search?: string
    limit?: number
    offset?: number
  }): Promise<{ users: TenantUser[], total: number }> {
    try {
      const response = await this.api.get(`/tenants/${tenantId}/users`, { params: filters })
      
      return {
        users: response.data.users.map((user: any) => ({
          ...user,
          joinedAt: new Date(user.joinedAt),
          lastActiveAt: user.lastActiveAt ? new Date(user.lastActiveAt) : undefined
        })),
        total: response.data.total
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load tenant users',
        message: 'Unable to retrieve tenant users'
      })
      throw error
    }
  }

  async inviteUser(tenantId: string, email: string, role: string): Promise<TenantInvitation> {
    try {
      const response = await this.api.post(`/tenants/${tenantId}/invitations`, {
        email,
        role
      })

      const invitation = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        expiresAt: new Date(response.data.expiresAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'User invited',
        message: `Invitation sent to ${email} successfully`
      })

      return invitation
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to invite user',
        message: 'Unable to send user invitation'
      })
      throw error
    }
  }

  async removeUser(tenantId: string, userId: string): Promise<void> {
    try {
      await this.api.delete(`/tenants/${tenantId}/users/${userId}`)
      this.notificationStore.addNotification({
        type: 'success',
        title: 'User removed',
        message: 'User has been removed from tenant successfully'
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to remove user',
        message: 'Unable to remove user from tenant'
      })
      throw error
    }
  }

  // Usage and Analytics
  async getTenantUsage(tenantId: string, period?: string): Promise<TenantUsage> {
    try {
      const response = await this.api.get(`/tenants/${tenantId}/usage`, {
        params: { period }
      })

      return {
        ...response.data,
        lastUpdated: new Date(response.data.lastUpdated)
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load usage data',
        message: 'Unable to retrieve tenant usage information'
      })
      throw error
    }
  }

  async getTenantAnalytics(tenantId: string, period?: string): Promise<TenantAnalytics> {
    try {
      const response = await this.api.get(`/tenants/${tenantId}/analytics`, {
        params: { period }
      })

      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load analytics',
        message: 'Unable to retrieve tenant analytics'
      })
      throw error
    }
  }

  // Domain Management
  async addCustomDomain(tenantId: string, domain: string): Promise<void> {
    try {
      await this.api.post(`/tenants/${tenantId}/domains`, { domain })
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Domain added',
        message: `Custom domain ${domain} has been added successfully`
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to add domain',
        message: 'Unable to add custom domain'
      })
      throw error
    }
  }

  async verifyDomain(tenantId: string, domain: string): Promise<{ verified: boolean, records: any[] }> {
    try {
      const response = await this.api.post(`/tenants/${tenantId}/domains/${domain}/verify`)
      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Domain verification failed',
        message: 'Unable to verify custom domain'
      })
      throw error
    }
  }

  // Data Isolation and Security
  async getTenantContext(): Promise<{ tenantId: string, permissions: string[] }> {
    try {
      const response = await this.api.get('/tenants/context')
      return response.data
    } catch (error) {
      console.error('Failed to get tenant context:', error)
      return { tenantId: '', permissions: [] }
    }
  }

  async switchTenant(tenantId: string): Promise<void> {
    try {
      await this.api.post('/tenants/switch', { tenantId })
      this.currentTenant = null // Clear cache
      
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Tenant switched',
        message: 'Successfully switched to new tenant'
      })

      // Reload the page to apply tenant context
      window.location.reload()
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to switch tenant',
        message: 'Unable to switch to selected tenant'
      })
      throw error
    }
  }

  // Backup and Migration
  async exportTenantData(tenantId: string, options?: {
    includeUsers?: boolean
    includeCampaigns?: boolean
    includeLeads?: boolean
    includeSettings?: boolean
  }): Promise<Blob> {
    try {
      const response = await this.api.post(`/tenants/${tenantId}/export`, options, {
        responseType: 'blob'
      })

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Export completed',
        message: 'Tenant data has been exported successfully'
      })

      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Export failed',
        message: 'Unable to export tenant data'
      })
      throw error
    }
  }

  async importTenantData(tenantId: string, file: File): Promise<void> {
    try {
      const formData = new FormData()
      formData.append('file', file)

      await this.api.post(`/tenants/${tenantId}/import`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Import completed',
        message: 'Tenant data has been imported successfully'
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Import failed',
        message: 'Unable to import tenant data'
      })
      throw error
    }
  }

  // Utility Methods
  isFeatureEnabled(feature: keyof TenantFeatures): boolean {
    return this.currentTenant?.settings.features[feature] || false
  }

  hasReachedLimit(resource: keyof TenantLimits, currentUsage: number): boolean {
    const limit = this.currentTenant?.plan.limits[resource]
    return limit ? currentUsage >= limit : false
  }

  getRemainingQuota(resource: keyof TenantLimits, currentUsage: number): number {
    const limit = this.currentTenant?.plan.limits[resource]
    return limit ? Math.max(0, limit - currentUsage) : Infinity
  }

  getTenantBranding(): TenantBranding | null {
    return this.currentTenant?.settings.branding || null
  }

  applyTenantBranding(): void {
    const branding = this.getTenantBranding()
    if (!branding) return

    // Apply CSS variables for theming
    const root = document.documentElement
    root.style.setProperty('--tenant-primary-color', branding.primaryColor)
    root.style.setProperty('--tenant-secondary-color', branding.secondaryColor)
    root.style.setProperty('--tenant-accent-color', branding.accentColor)
    root.style.setProperty('--tenant-font-family', branding.fontFamily)

    // Update favicon
    if (branding.favicon) {
      const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement
      if (favicon) {
        favicon.href = branding.favicon
      }
    }

    // Update page title
    if (branding.companyName) {
      document.title = `${branding.companyName} - AdSellers`
    }

    // Apply custom CSS
    if (branding.customCSS) {
      const styleElement = document.createElement('style')
      styleElement.textContent = branding.customCSS
      document.head.appendChild(styleElement)
    }
  }
}

// Create singleton instance
export const multiTenantService = new MultiTenantService()

// Composable for Vue components
export function useMultiTenant() {
  return {
    multiTenantService,
    getCurrentTenant: multiTenantService.getCurrentTenant.bind(multiTenantService),
    isFeatureEnabled: multiTenantService.isFeatureEnabled.bind(multiTenantService),
    hasReachedLimit: multiTenantService.hasReachedLimit.bind(multiTenantService),
    getTenantBranding: multiTenantService.getTenantBranding.bind(multiTenantService)
  }
}



import { useApi } from '@/plugins/api'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

// Audit Types and Interfaces
export interface AuditEvent {
  id: string
  eventType: AuditEventType
  entityType: string
  entityId: string
  userId: string
  userName: string
  userEmail: string
  teamId?: string
  action: string
  resource: string
  description: string
  metadata: Record<string, any>
  changes?: AuditChange[]
  ipAddress: string
  userAgent: string
  sessionId: string
  timestamp: Date
  severity: 'low' | 'medium' | 'high' | 'critical'
  category: AuditCategory
  tags: string[]
  correlationId?: string
}

export type AuditEventType = 
  | 'create' | 'update' | 'delete' | 'read' | 'login' | 'logout' 
  | 'access_granted' | 'access_denied' | 'permission_changed'
  | 'role_assigned' | 'role_revoked' | 'password_changed'
  | 'email_changed' | 'profile_updated' | 'settings_changed'
  | 'export' | 'import' | 'backup' | 'restore' | 'integration'
  | 'payment' | 'subscription' | 'billing' | 'api_call'
  | 'error' | 'warning' | 'security_incident'

export type AuditCategory = 
  | 'authentication' | 'authorization' | 'data_access' | 'data_modification'
  | 'user_management' | 'system_configuration' | 'security' | 'compliance'
  | 'financial' | 'integration' | 'performance' | 'error'

export interface AuditChange {
  field: string
  oldValue: any
  newValue: any
  changeType: 'added' | 'modified' | 'removed'
}

export interface AuditFilter {
  eventTypes?: AuditEventType[]
  categories?: AuditCategory[]
  severities?: string[]
  userIds?: string[]
  teamIds?: string[]
  entityTypes?: string[]
  resources?: string[]
  startDate?: Date
  endDate?: Date
  search?: string
  tags?: string[]
  correlationId?: string
  limit?: number
  offset?: number
  sortBy?: 'timestamp' | 'severity' | 'eventType'
  sortOrder?: 'asc' | 'desc'
}

export interface AuditReport {
  id: string
  name: string
  description: string
  filters: AuditFilter
  schedule?: AuditReportSchedule
  format: 'json' | 'csv' | 'pdf' | 'xlsx'
  recipients: string[]
  isActive: boolean
  createdBy: string
  createdAt: Date
  lastRunAt?: Date
  nextRunAt?: Date
}

export interface AuditReportSchedule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly'
  dayOfWeek?: number
  dayOfMonth?: number
  hour: number
  timezone: string
}

export interface AuditStatistics {
  totalEvents: number
  eventsByType: Record<AuditEventType, number>
  eventsByCategory: Record<AuditCategory, number>
  eventsBySeverity: Record<string, number>
  topUsers: Array<{ userId: string, userName: string, eventCount: number }>
  topResources: Array<{ resource: string, eventCount: number }>
  timeSeriesData: Array<{ date: string, count: number }>
  securityIncidents: number
  complianceViolations: number
}

export interface ComplianceRule {
  id: string
  name: string
  description: string
  category: string
  conditions: ComplianceCondition[]
  actions: ComplianceAction[]
  isActive: boolean
  severity: 'low' | 'medium' | 'high' | 'critical'
  createdAt: Date
  updatedAt: Date
}

export interface ComplianceCondition {
  field: string
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than' | 'in' | 'regex'
  value: any
  logicalOperator?: 'AND' | 'OR'
}

export interface ComplianceAction {
  type: 'alert' | 'email' | 'webhook' | 'block' | 'quarantine'
  config: Record<string, any>
}

export interface ComplianceViolation {
  id: string
  ruleId: string
  ruleName: string
  eventId: string
  event: AuditEvent
  severity: string
  description: string
  status: 'open' | 'investigating' | 'resolved' | 'false_positive'
  assignedTo?: string
  resolvedBy?: string
  resolvedAt?: Date
  notes: string[]
  createdAt: Date
}

// Audit Service Class
export class AuditService {
  private api = useApi()
  private authStore = useAuthStore()
  private notificationStore = useNotificationStore()

  // Event Logging
  async logEvent(event: Omit<AuditEvent, 'id' | 'timestamp' | 'userId' | 'userName' | 'userEmail' | 'sessionId'>): Promise<AuditEvent> {
    try {
      const user = this.authStore.user
      const enrichedEvent = {
        ...event,
        userId: user?.id || 'anonymous',
        userName: user?.name || 'Anonymous User',
        userEmail: user?.email || '',
        sessionId: this.authStore.sessionId || '',
        timestamp: new Date().toISOString()
      }

      const response = await this.api.post('/audit/events', enrichedEvent)
      return {
        ...response.data,
        timestamp: new Date(response.data.timestamp)
      }
    } catch (error) {
      console.error('Failed to log audit event:', error)
      throw error
    }
  }

  // Quick logging methods for common events
  async logLogin(metadata: Record<string, any> = {}): Promise<void> {
    await this.logEvent({
      eventType: 'login',
      entityType: 'user',
      entityId: this.authStore.user?.id || '',
      action: 'login',
      resource: 'authentication',
      description: 'User logged in',
      metadata,
      ipAddress: metadata.ipAddress || '',
      userAgent: metadata.userAgent || navigator.userAgent,
      severity: 'low',
      category: 'authentication',
      tags: ['login', 'authentication']
    })
  }

  async logLogout(metadata: Record<string, any> = {}): Promise<void> {
    await this.logEvent({
      eventType: 'logout',
      entityType: 'user',
      entityId: this.authStore.user?.id || '',
      action: 'logout',
      resource: 'authentication',
      description: 'User logged out',
      metadata,
      ipAddress: metadata.ipAddress || '',
      userAgent: metadata.userAgent || navigator.userAgent,
      severity: 'low',
      category: 'authentication',
      tags: ['logout', 'authentication']
    })
  }

  async logDataAccess(entityType: string, entityId: string, action: string, metadata: Record<string, any> = {}): Promise<void> {
    await this.logEvent({
      eventType: 'read',
      entityType,
      entityId,
      action,
      resource: entityType,
      description: `Accessed ${entityType} ${entityId}`,
      metadata,
      ipAddress: metadata.ipAddress || '',
      userAgent: metadata.userAgent || navigator.userAgent,
      severity: 'low',
      category: 'data_access',
      tags: ['data_access', entityType]
    })
  }

  async logDataModification(
    eventType: 'create' | 'update' | 'delete',
    entityType: string,
    entityId: string,
    changes?: AuditChange[],
    metadata: Record<string, any> = {}
  ): Promise<void> {
    await this.logEvent({
      eventType,
      entityType,
      entityId,
      action: eventType,
      resource: entityType,
      description: `${eventType.charAt(0).toUpperCase() + eventType.slice(1)}d ${entityType} ${entityId}`,
      metadata,
      changes,
      ipAddress: metadata.ipAddress || '',
      userAgent: metadata.userAgent || navigator.userAgent,
      severity: eventType === 'delete' ? 'medium' : 'low',
      category: 'data_modification',
      tags: ['data_modification', entityType, eventType]
    })
  }

  async logSecurityIncident(description: string, severity: 'medium' | 'high' | 'critical', metadata: Record<string, any> = {}): Promise<void> {
    await this.logEvent({
      eventType: 'security_incident',
      entityType: 'security',
      entityId: 'incident',
      action: 'security_incident',
      resource: 'security',
      description,
      metadata,
      ipAddress: metadata.ipAddress || '',
      userAgent: metadata.userAgent || navigator.userAgent,
      severity,
      category: 'security',
      tags: ['security', 'incident'],
      correlationId: metadata.correlationId
    })
  }

  // Event Retrieval
  async getEvents(filters: AuditFilter = {}): Promise<{ events: AuditEvent[], total: number }> {
    try {
      const params = {
        ...filters,
        startDate: filters.startDate?.toISOString(),
        endDate: filters.endDate?.toISOString()
      }

      const response = await this.api.get('/audit/events', { params })
      
      return {
        events: response.data.events.map((event: any) => ({
          ...event,
          timestamp: new Date(event.timestamp)
        })),
        total: response.data.total
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load audit events',
        message: 'Unable to retrieve audit events'
      })
      throw error
    }
  }

  async getEvent(id: string): Promise<AuditEvent> {
    try {
      const response = await this.api.get(`/audit/events/${id}`)
      return {
        ...response.data,
        timestamp: new Date(response.data.timestamp)
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load audit event',
        message: 'Unable to retrieve audit event details'
      })
      throw error
    }
  }

  // Statistics and Analytics
  async getStatistics(filters: Omit<AuditFilter, 'limit' | 'offset'> = {}): Promise<AuditStatistics> {
    try {
      const params = {
        ...filters,
        startDate: filters.startDate?.toISOString(),
        endDate: filters.endDate?.toISOString()
      }

      const response = await this.api.get('/audit/statistics', { params })
      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load audit statistics',
        message: 'Unable to retrieve audit statistics'
      })
      throw error
    }
  }

  // Export and Reporting
  async exportEvents(filters: AuditFilter, format: 'json' | 'csv' | 'xlsx' | 'pdf' = 'csv'): Promise<Blob> {
    try {
      const params = {
        ...filters,
        format,
        startDate: filters.startDate?.toISOString(),
        endDate: filters.endDate?.toISOString()
      }

      const response = await this.api.get('/audit/export', {
        params,
        responseType: 'blob'
      })

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Export completed',
        message: 'Audit events have been exported successfully'
      })

      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Export failed',
        message: 'Unable to export audit events'
      })
      throw error
    }
  }

  // Report Management
  async getReports(): Promise<AuditReport[]> {
    try {
      const response = await this.api.get('/audit/reports')
      return response.data.map((report: any) => ({
        ...report,
        createdAt: new Date(report.createdAt),
        lastRunAt: report.lastRunAt ? new Date(report.lastRunAt) : undefined,
        nextRunAt: report.nextRunAt ? new Date(report.nextRunAt) : undefined
      }))
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load reports',
        message: 'Unable to retrieve audit reports'
      })
      throw error
    }
  }

  async createReport(report: Omit<AuditReport, 'id' | 'createdBy' | 'createdAt' | 'lastRunAt' | 'nextRunAt'>): Promise<AuditReport> {
    try {
      const response = await this.api.post('/audit/reports', report)
      const newReport = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        lastRunAt: response.data.lastRunAt ? new Date(response.data.lastRunAt) : undefined,
        nextRunAt: response.data.nextRunAt ? new Date(response.data.nextRunAt) : undefined
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Report created',
        message: `Audit report "${newReport.name}" has been created successfully`
      })

      return newReport
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create report',
        message: 'Unable to create audit report'
      })
      throw error
    }
  }

  async runReport(id: string): Promise<Blob> {
    try {
      const response = await this.api.post(`/audit/reports/${id}/run`, {}, {
        responseType: 'blob'
      })

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Report generated',
        message: 'Audit report has been generated successfully'
      })

      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Report generation failed',
        message: 'Unable to generate audit report'
      })
      throw error
    }
  }

  // Compliance Management
  async getComplianceRules(): Promise<ComplianceRule[]> {
    try {
      const response = await this.api.get('/audit/compliance/rules')
      return response.data.map((rule: any) => ({
        ...rule,
        createdAt: new Date(rule.createdAt),
        updatedAt: new Date(rule.updatedAt)
      }))
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load compliance rules',
        message: 'Unable to retrieve compliance rules'
      })
      throw error
    }
  }

  async createComplianceRule(rule: Omit<ComplianceRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<ComplianceRule> {
    try {
      const response = await this.api.post('/audit/compliance/rules', rule)
      const newRule = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Compliance rule created',
        message: `Compliance rule "${newRule.name}" has been created successfully`
      })

      return newRule
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create compliance rule',
        message: 'Unable to create compliance rule'
      })
      throw error
    }
  }

  async getComplianceViolations(filters?: {
    ruleId?: string
    severity?: string
    status?: string
    startDate?: Date
    endDate?: Date
    limit?: number
    offset?: number
  }): Promise<{ violations: ComplianceViolation[], total: number }> {
    try {
      const params = {
        ...filters,
        startDate: filters?.startDate?.toISOString(),
        endDate: filters?.endDate?.toISOString()
      }

      const response = await this.api.get('/audit/compliance/violations', { params })
      
      return {
        violations: response.data.violations.map((violation: any) => ({
          ...violation,
          createdAt: new Date(violation.createdAt),
          resolvedAt: violation.resolvedAt ? new Date(violation.resolvedAt) : undefined
        })),
        total: response.data.total
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load compliance violations',
        message: 'Unable to retrieve compliance violations'
      })
      throw error
    }
  }

  // Search and Filtering
  async searchEvents(query: string, filters: AuditFilter = {}): Promise<{ events: AuditEvent[], total: number }> {
    return this.getEvents({
      ...filters,
      search: query
    })
  }

  // Real-time Event Stream (if WebSocket is available)
  subscribeToEvents(callback: (event: AuditEvent) => void): () => void {
    // This would typically use WebSocket for real-time events
    // For now, we'll return a no-op unsubscribe function
    console.log('Event subscription not implemented yet')
    return () => {}
  }

  // Utility Methods
  formatEventDescription(event: AuditEvent): string {
    const { eventType, entityType, action, userName } = event
    return `${userName} ${action} ${entityType} (${eventType})`
  }

  getSeverityColor(severity: string): string {
    switch (severity) {
      case 'critical': return 'danger'
      case 'high': return 'warning'
      case 'medium': return 'info'
      case 'low': return 'success'
      default: return 'secondary'
    }
  }

  getCategoryIcon(category: AuditCategory): string {
    switch (category) {
      case 'authentication': return 'fas fa-sign-in-alt'
      case 'authorization': return 'fas fa-shield-alt'
      case 'data_access': return 'fas fa-eye'
      case 'data_modification': return 'fas fa-edit'
      case 'user_management': return 'fas fa-users'
      case 'system_configuration': return 'fas fa-cogs'
      case 'security': return 'fas fa-lock'
      case 'compliance': return 'fas fa-balance-scale'
      case 'financial': return 'fas fa-dollar-sign'
      case 'integration': return 'fas fa-plug'
      case 'performance': return 'fas fa-tachometer-alt'
      case 'error': return 'fas fa-exclamation-triangle'
      default: return 'fas fa-info-circle'
    }
  }
}

// Create singleton instance
export const auditService = new AuditService()

// Composable for Vue components
export function useAudit() {
  return {
    auditService,
    logEvent: auditService.logEvent.bind(auditService),
    logDataAccess: auditService.logDataAccess.bind(auditService),
    logDataModification: auditService.logDataModification.bind(auditService),
    logSecurityIncident: auditService.logSecurityIncident.bind(auditService)
  }
}

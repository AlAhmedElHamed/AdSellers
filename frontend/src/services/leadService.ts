import { apiClient } from '@/plugins/api'

export interface Lead {
  id: string
  email: string
  firstName?: string
  lastName?: string
  phone?: string
  company?: string
  jobTitle?: string
  website?: string
  industry?: string
  source: LeadSource
  status: LeadStatus
  score: number
  tags: string[]
  customFields: Record<string, any>
  campaignId?: string
  teamId: string
  assignedTo?: string
  notes: LeadNote[]
  activities: LeadActivity[]
  touchpoints: LeadTouchpoint[]
  createdAt: Date
  updatedAt: Date
  lastContactedAt?: Date
  convertedAt?: Date
}

export type LeadSource = 
  | 'facebook_ads' | 'google_ads' | 'linkedin_ads' | 'twitter_ads'
  | 'organic_search' | 'direct' | 'referral' | 'email_campaign'
  | 'webinar' | 'content_download' | 'contact_form' | 'phone_call'
  | 'trade_show' | 'partner_referral' | 'cold_outreach' | 'other'

export type LeadStatus = 
  | 'new' | 'contacted' | 'qualified' | 'proposal_sent' | 'negotiating'
  | 'won' | 'lost' | 'nurturing' | 'unqualified' | 'do_not_contact'

export interface LeadNote {
  id: string
  content: string
  type: 'note' | 'call' | 'email' | 'meeting' | 'task'
  createdBy: string
  createdAt: Date
  isPrivate: boolean
}

export interface LeadActivity {
  id: string
  type: LeadActivityType
  description: string
  metadata?: Record<string, any>
  performedBy?: string
  timestamp: Date
}

export type LeadActivityType = 
  | 'created' | 'updated' | 'status_changed' | 'assigned' | 'contacted'
  | 'email_opened' | 'email_clicked' | 'website_visited' | 'form_submitted'
  | 'call_made' | 'meeting_scheduled' | 'proposal_sent' | 'converted'

export interface LeadTouchpoint {
  id: string
  channel: 'email' | 'phone' | 'sms' | 'social' | 'website' | 'in_person'
  type: 'inbound' | 'outbound'
  subject?: string
  content?: string
  outcome?: 'positive' | 'neutral' | 'negative'
  nextAction?: string
  scheduledFollowUp?: Date
  createdBy: string
  createdAt: Date
}

export interface LeadFilter {
  status?: LeadStatus[]
  source?: LeadSource[]
  score?: { min: number; max: number }
  assignedTo?: string[]
  campaignId?: string[]
  tags?: string[]
  dateRange?: { startDate: Date; endDate: Date }
  search?: string
  customFields?: Record<string, any>
}

export interface LeadSort {
  field: 'createdAt' | 'updatedAt' | 'score' | 'lastName' | 'company' | 'lastContactedAt'
  direction: 'asc' | 'desc'
}

export interface CreateLeadRequest {
  email: string
  firstName?: string
  lastName?: string
  phone?: string
  company?: string
  jobTitle?: string
  website?: string
  industry?: string
  source: LeadSource
  tags?: string[]
  customFields?: Record<string, any>
  campaignId?: string
  assignedTo?: string
  initialNote?: string
}

export interface UpdateLeadRequest {
  firstName?: string
  lastName?: string
  phone?: string
  company?: string
  jobTitle?: string
  website?: string
  industry?: string
  status?: LeadStatus
  tags?: string[]
  customFields?: Record<string, any>
  assignedTo?: string
}

export interface LeadScoring {
  rules: ScoringRule[]
  totalScore: number
  breakdown: ScoringBreakdown[]
}

export interface ScoringRule {
  id: string
  name: string
  condition: ScoringCondition
  points: number
  isActive: boolean
}

export interface ScoringCondition {
  field: string
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'exists' | 'not_exists'
  value: any
}

export interface ScoringBreakdown {
  rule: string
  points: number
  reason: string
}

export interface LeadAnalytics {
  overview: {
    totalLeads: number
    newLeads: number
    qualifiedLeads: number
    convertedLeads: number
    conversionRate: number
    averageScore: number
    averageTimeToConversion: number
  }
  sourceBreakdown: {
    source: LeadSource
    count: number
    percentage: number
    conversionRate: number
    averageScore: number
  }[]
  statusDistribution: {
    status: LeadStatus
    count: number
    percentage: number
  }[]
  scoreDistribution: {
    range: string
    count: number
    percentage: number
  }[]
  timeSeriesData: {
    date: Date
    newLeads: number
    qualifiedLeads: number
    convertedLeads: number
  }[]
  topPerformers: {
    assignedTo: string
    leadsHandled: number
    conversionRate: number
    averageScore: number
  }[]
}

export interface LeadImportRequest {
  file: File
  mapping: Record<string, string>
  skipDuplicates: boolean
  defaultSource: LeadSource
  defaultStatus: LeadStatus
  assignTo?: string
  tags?: string[]
}

export interface LeadImportResult {
  importId: string
  totalRows: number
  successCount: number
  errorCount: number
  duplicateCount: number
  errors: {
    row: number
    field: string
    message: string
  }[]
}

export interface LeadExportRequest {
  filters?: LeadFilter
  fields: string[]
  format: 'csv' | 'xlsx' | 'json'
  includeNotes: boolean
  includeActivities: boolean
}

class LeadService {
  // Lead CRUD Operations
  async getLeads(teamId: string, options?: {
    filters?: LeadFilter
    sort?: LeadSort
    page?: number
    limit?: number
  }): Promise<{
    leads: Lead[]
    total: number
    page: number
    limit: number
    totalPages: number
  }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/leads`, {
      params: options
    })
    
    return {
      ...response.data,
      leads: response.data.leads.map((lead: any) => ({
        ...lead,
        createdAt: new Date(lead.createdAt),
        updatedAt: new Date(lead.updatedAt),
        lastContactedAt: lead.lastContactedAt ? new Date(lead.lastContactedAt) : undefined,
        convertedAt: lead.convertedAt ? new Date(lead.convertedAt) : undefined,
        notes: lead.notes.map((note: any) => ({
          ...note,
          createdAt: new Date(note.createdAt)
        })),
        activities: lead.activities.map((activity: any) => ({
          ...activity,
          timestamp: new Date(activity.timestamp)
        })),
        touchpoints: lead.touchpoints.map((touchpoint: any) => ({
          ...touchpoint,
          createdAt: new Date(touchpoint.createdAt),
          scheduledFollowUp: touchpoint.scheduledFollowUp ? new Date(touchpoint.scheduledFollowUp) : undefined
        }))
      }))
    }
  }

  async getLead(teamId: string, leadId: string): Promise<Lead> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/leads/${leadId}`)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      lastContactedAt: response.data.lastContactedAt ? new Date(response.data.lastContactedAt) : undefined,
      convertedAt: response.data.convertedAt ? new Date(response.data.convertedAt) : undefined,
      notes: response.data.notes.map((note: any) => ({
        ...note,
        createdAt: new Date(note.createdAt)
      })),
      activities: response.data.activities.map((activity: any) => ({
        ...activity,
        timestamp: new Date(activity.timestamp)
      })),
      touchpoints: response.data.touchpoints.map((touchpoint: any) => ({
        ...touchpoint,
        createdAt: new Date(touchpoint.createdAt),
        scheduledFollowUp: touchpoint.scheduledFollowUp ? new Date(touchpoint.scheduledFollowUp) : undefined
      }))
    }
  }

  async createLead(teamId: string, data: CreateLeadRequest): Promise<Lead> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/leads`, data)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt)
    }
  }

  async updateLead(teamId: string, leadId: string, data: UpdateLeadRequest): Promise<Lead> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/leads/${leadId}`, data)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      lastContactedAt: response.data.lastContactedAt ? new Date(response.data.lastContactedAt) : undefined,
      convertedAt: response.data.convertedAt ? new Date(response.data.convertedAt) : undefined
    }
  }

  async deleteLead(teamId: string, leadId: string): Promise<void> {
    await apiClient.delete(`/api/v1/teams/${teamId}/leads/${leadId}`)
  }

  async bulkUpdateLeads(teamId: string, leadIds: string[], updates: UpdateLeadRequest): Promise<{
    updated: number
    errors: { leadId: string; error: string }[]
  }> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/leads/bulk`, {
      leadIds,
      updates
    })
    return response.data
  }

  async bulkDeleteLeads(teamId: string, leadIds: string[]): Promise<{
    deleted: number
    errors: { leadId: string; error: string }[]
  }> {
    const response = await apiClient.delete(`/api/v1/teams/${teamId}/leads/bulk`, {
      data: { leadIds }
    })
    return response.data
  }

  // Lead Notes & Activities
  async addNote(teamId: string, leadId: string, data: {
    content: string
    type: LeadNote['type']
    isPrivate?: boolean
  }): Promise<LeadNote> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/leads/${leadId}/notes`, data)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt)
    }
  }

  async updateNote(teamId: string, leadId: string, noteId: string, data: {
    content: string
    isPrivate?: boolean
  }): Promise<LeadNote> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/leads/${leadId}/notes/${noteId}`, data)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt)
    }
  }

  async deleteNote(teamId: string, leadId: string, noteId: string): Promise<void> {
    await apiClient.delete(`/api/v1/teams/${teamId}/leads/${leadId}/notes/${noteId}`)
  }

  async addTouchpoint(teamId: string, leadId: string, data: Omit<LeadTouchpoint, 'id' | 'createdBy' | 'createdAt'>): Promise<LeadTouchpoint> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/leads/${leadId}/touchpoints`, data)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      scheduledFollowUp: response.data.scheduledFollowUp ? new Date(response.data.scheduledFollowUp) : undefined
    }
  }

  // Lead Scoring
  async getLeadScoring(teamId: string, leadId: string): Promise<LeadScoring> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/leads/${leadId}/scoring`)
    return response.data
  }

  async updateLeadScore(teamId: string, leadId: string, score: number, reason?: string): Promise<Lead> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/leads/${leadId}/score`, {
      score,
      reason
    })
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt)
    }
  }

  async getScoringRules(teamId: string): Promise<ScoringRule[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/scoring-rules`)
    return response.data
  }

  async createScoringRule(teamId: string, rule: Omit<ScoringRule, 'id'>): Promise<ScoringRule> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/scoring-rules`, rule)
    return response.data
  }

  async updateScoringRule(teamId: string, ruleId: string, rule: Partial<ScoringRule>): Promise<ScoringRule> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/scoring-rules/${ruleId}`, rule)
    return response.data
  }

  async deleteScoringRule(teamId: string, ruleId: string): Promise<void> {
    await apiClient.delete(`/api/v1/teams/${teamId}/scoring-rules/${ruleId}`)
  }

  async recalculateScores(teamId: string, leadIds?: string[]): Promise<{
    processed: number
    updated: number
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/leads/recalculate-scores`, {
      leadIds
    })
    return response.data
  }

  // Lead Analytics
  async getLeadAnalytics(teamId: string, dateRange?: {
    startDate: Date
    endDate: Date
  }): Promise<LeadAnalytics> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/leads/analytics`, {
      params: dateRange
    })
    
    return {
      ...response.data,
      timeSeriesData: response.data.timeSeriesData.map((data: any) => ({
        ...data,
        date: new Date(data.date)
      }))
    }
  }

  async getLeadFunnel(teamId: string, dateRange?: {
    startDate: Date
    endDate: Date
  }): Promise<{
    stage: string
    count: number
    conversionRate: number
    averageTime: number
  }[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/leads/funnel`, {
      params: dateRange
    })
    return response.data
  }

  // Lead Import/Export
  async importLeads(teamId: string, data: LeadImportRequest): Promise<{
    importId: string
  }> {
    const formData = new FormData()
    formData.append('file', data.file)
    formData.append('mapping', JSON.stringify(data.mapping))
    formData.append('skipDuplicates', String(data.skipDuplicates))
    formData.append('defaultSource', data.defaultSource)
    formData.append('defaultStatus', data.defaultStatus)
    
    if (data.assignTo) formData.append('assignTo', data.assignTo)
    if (data.tags) formData.append('tags', JSON.stringify(data.tags))
    
    const response = await apiClient.post(`/api/v1/teams/${teamId}/leads/import`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  }

  async getImportStatus(teamId: string, importId: string): Promise<{
    status: 'processing' | 'completed' | 'failed'
    progress: number
    result?: LeadImportResult
  }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/leads/import/${importId}/status`)
    return response.data
  }

  async exportLeads(teamId: string, data: LeadExportRequest): Promise<{
    downloadUrl: string
    expiresAt: Date
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/leads/export`, data)
    
    return {
      downloadUrl: response.data.downloadUrl,
      expiresAt: new Date(response.data.expiresAt)
    }
  }

  // Lead Enrichment
  async enrichLead(teamId: string, leadId: string): Promise<{
    enrichedFields: Record<string, any>
    confidence: number
    source: string
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/leads/${leadId}/enrich`)
    return response.data
  }

  async bulkEnrichLeads(teamId: string, leadIds: string[]): Promise<{
    enrichmentId: string
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/leads/bulk-enrich`, {
      leadIds
    })
    return response.data
  }

  async getEnrichmentStatus(teamId: string, enrichmentId: string): Promise<{
    status: 'processing' | 'completed' | 'failed'
    progress: number
    results?: {
      leadId: string
      enrichedFields: Record<string, any>
      confidence: number
    }[]
  }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/leads/enrichment/${enrichmentId}/status`)
    return response.data
  }

  // Lead Assignment & Distribution
  async assignLead(teamId: string, leadId: string, userId: string): Promise<Lead> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/leads/${leadId}/assign`, {
      userId
    })
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt)
    }
  }

  async bulkAssignLeads(teamId: string, leadIds: string[], userId: string): Promise<{
    assigned: number
    errors: { leadId: string; error: string }[]
  }> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/leads/bulk-assign`, {
      leadIds,
      userId
    })
    return response.data
  }

  async getAssignmentRules(teamId: string): Promise<{
    id: string
    name: string
    conditions: any[]
    assignTo: string
    isActive: boolean
  }[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/assignment-rules`)
    return response.data
  }

  async createAssignmentRule(teamId: string, rule: {
    name: string
    conditions: any[]
    assignTo: string
  }): Promise<{
    id: string
    name: string
    conditions: any[]
    assignTo: string
    isActive: boolean
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/assignment-rules`, rule)
    return response.data
  }

  // Lead Tags & Custom Fields
  async getTags(teamId: string): Promise<{
    name: string
    count: number
    color?: string
  }[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/lead-tags`)
    return response.data
  }

  async createTag(teamId: string, name: string, color?: string): Promise<{
    name: string
    color?: string
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-tags`, {
      name,
      color
    })
    return response.data
  }

  async getCustomFields(teamId: string): Promise<{
    id: string
    name: string
    type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect'
    options?: string[]
    isRequired: boolean
    isActive: boolean
  }[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/lead-custom-fields`)
    return response.data
  }

  async createCustomField(teamId: string, field: {
    name: string
    type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect'
    options?: string[]
    isRequired?: boolean
  }): Promise<{
    id: string
    name: string
    type: string
    options?: string[]
    isRequired: boolean
    isActive: boolean
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-custom-fields`, field)
    return response.data
  }
}

export const leadService = new LeadService()
export default leadService



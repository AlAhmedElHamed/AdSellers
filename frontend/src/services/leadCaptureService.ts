import { apiClient } from '@/plugins/api'

export interface LeadForm {
  id: string
  name: string
  description?: string
  type: 'contact' | 'newsletter' | 'demo' | 'quote' | 'download'
  theme: 'default' | 'modern' | 'minimal' | 'corporate'
  status: 'draft' | 'published' | 'archived'
  submitText: string
  successMessage: string
  redirectUrl?: string
  enableCaptcha: boolean
  enableTracking: boolean
  enableNotifications: boolean
  leadScoreWeight: 'low' | 'medium' | 'high'
  fields: FormField[]
  settings: FormSettings
  stats: FormStats
  createdAt: Date
  updatedAt: Date
}

export interface FormField {
  id: string
  type: 'text' | 'email' | 'phone' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'number' | 'date' | 'file'
  label: string
  placeholder?: string
  required: boolean
  validation?: FieldValidation
  options?: string[] // For select, radio, checkbox
  defaultValue?: string
  helpText?: string
  order: number
}

export interface FieldValidation {
  minLength?: number
  maxLength?: number
  pattern?: string
  min?: number
  max?: number
  fileTypes?: string[]
  maxFileSize?: number
}

export interface FormSettings {
  allowDuplicates: boolean
  requireEmailVerification: boolean
  autoResponder: boolean
  autoResponderTemplate?: string
  assignToUser?: string
  assignToTeam?: string
  tags: string[]
  customFields: Record<string, any>
}

export interface FormStats {
  views: number
  submissions: number
  conversionRate: number
  averageCompletionTime: number
  abandonmentRate: number
  lastSubmission?: Date
}

export interface LeadSubmission {
  id: string
  formId: string
  leadId?: string
  data: Record<string, any>
  source: string
  userAgent: string
  ipAddress: string
  referrer?: string
  utmParams?: Record<string, string>
  submittedAt: Date
  processed: boolean
  score?: number
}

export interface FormTemplate {
  id: string
  name: string
  description: string
  category: string
  fields: Omit<FormField, 'id'>[]
  settings: Partial<FormSettings>
  preview?: string
}

export interface FormAnalytics {
  formId: string
  period: 'day' | 'week' | 'month'
  data: {
    date: string
    views: number
    submissions: number
    conversionRate: number
  }[]
  fieldAnalytics: {
    fieldId: string
    fieldLabel: string
    completionRate: number
    averageTime: number
    dropoffRate: number
  }[]
  sourceAnalytics: {
    source: string
    submissions: number
    conversionRate: number
  }[]
}

export interface LeadCaptureConfig {
  trackingScript: string
  webhookUrl?: string
  integrations: {
    googleAnalytics?: string
    facebookPixel?: string
    linkedinInsight?: string
  }
  notifications: {
    email: boolean
    slack: boolean
    webhook: boolean
  }
}

class LeadCaptureService {
  // Form Management
  async getForms(teamId: string, params?: {
    status?: string
    type?: string
    search?: string
    page?: number
    limit?: number
  }): Promise<{
    forms: LeadForm[]
    total: number
    page: number
    totalPages: number
  }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/lead-forms`, { params })
    return {
      ...response.data,
      forms: response.data.forms.map((form: any) => ({
        ...form,
        createdAt: new Date(form.createdAt),
        updatedAt: new Date(form.updatedAt),
        stats: {
          ...form.stats,
          lastSubmission: form.stats.lastSubmission ? new Date(form.stats.lastSubmission) : undefined
        }
      }))
    }
  }

  async getForm(teamId: string, formId: string): Promise<LeadForm> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/lead-forms/${formId}`)
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      stats: {
        ...response.data.stats,
        lastSubmission: response.data.stats.lastSubmission ? new Date(response.data.stats.lastSubmission) : undefined
      }
    }
  }

  async createForm(teamId: string, formData: Omit<LeadForm, 'id' | 'stats' | 'createdAt' | 'updatedAt'>): Promise<LeadForm> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-forms`, formData)
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      stats: {
        ...response.data.stats,
        lastSubmission: response.data.stats.lastSubmission ? new Date(response.data.stats.lastSubmission) : undefined
      }
    }
  }

  async updateForm(teamId: string, formId: string, formData: Partial<LeadForm>): Promise<LeadForm> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/lead-forms/${formId}`, formData)
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      stats: {
        ...response.data.stats,
        lastSubmission: response.data.stats.lastSubmission ? new Date(response.data.stats.lastSubmission) : undefined
      }
    }
  }

  async deleteForm(teamId: string, formId: string): Promise<void> {
    await apiClient.delete(`/api/v1/teams/${teamId}/lead-forms/${formId}`)
  }

  async duplicateForm(teamId: string, formId: string, name: string): Promise<LeadForm> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-forms/${formId}/duplicate`, { name })
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      stats: {
        ...response.data.stats,
        lastSubmission: response.data.stats.lastSubmission ? new Date(response.data.stats.lastSubmission) : undefined
      }
    }
  }

  // Form Publishing
  async publishForm(teamId: string, formId: string): Promise<{
    embedCode: string
    publicUrl: string
    apiEndpoint: string
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-forms/${formId}/publish`)
    return response.data
  }

  async unpublishForm(teamId: string, formId: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/lead-forms/${formId}/unpublish`)
  }

  async getFormEmbedCode(teamId: string, formId: string, options?: {
    theme?: string
    width?: string
    height?: string
    responsive?: boolean
  }): Promise<{ embedCode: string }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/lead-forms/${formId}/embed`, { params: options })
    return response.data
  }

  // Form Templates
  async getFormTemplates(category?: string): Promise<FormTemplate[]> {
    const response = await apiClient.get('/api/v1/lead-form-templates', {
      params: category ? { category } : {}
    })
    return response.data
  }

  async createFormFromTemplate(teamId: string, templateId: string, name: string): Promise<LeadForm> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-forms/from-template`, {
      templateId,
      name
    })
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      stats: {
        ...response.data.stats,
        lastSubmission: response.data.stats.lastSubmission ? new Date(response.data.stats.lastSubmission) : undefined
      }
    }
  }

  // Lead Submissions
  async getSubmissions(teamId: string, formId?: string, params?: {
    processed?: boolean
    dateFrom?: Date
    dateTo?: Date
    source?: string
    page?: number
    limit?: number
  }): Promise<{
    submissions: LeadSubmission[]
    total: number
    page: number
    totalPages: number
  }> {
    const queryParams = {
      ...params,
      dateFrom: params?.dateFrom?.toISOString(),
      dateTo: params?.dateTo?.toISOString()
    }

    const endpoint = formId 
      ? `/api/v1/teams/${teamId}/lead-forms/${formId}/submissions`
      : `/api/v1/teams/${teamId}/lead-submissions`

    const response = await apiClient.get(endpoint, { params: queryParams })
    return {
      ...response.data,
      submissions: response.data.submissions.map((submission: any) => ({
        ...submission,
        submittedAt: new Date(submission.submittedAt)
      }))
    }
  }

  async getSubmission(teamId: string, submissionId: string): Promise<LeadSubmission> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/lead-submissions/${submissionId}`)
    return {
      ...response.data,
      submittedAt: new Date(response.data.submittedAt)
    }
  }

  async processSubmission(teamId: string, submissionId: string): Promise<{
    leadId: string
    score: number
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-submissions/${submissionId}/process`)
    return response.data
  }

  async bulkProcessSubmissions(teamId: string, submissionIds: string[]): Promise<{
    processed: number
    failed: number
    results: { submissionId: string; leadId?: string; error?: string }[]
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-submissions/bulk-process`, {
      submissionIds
    })
    return response.data
  }

  // Form Analytics
  async getFormAnalytics(teamId: string, formId: string, period: 'day' | 'week' | 'month' = 'week'): Promise<FormAnalytics> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/lead-forms/${formId}/analytics`, {
      params: { period }
    })
    return response.data
  }

  async getFormStats(teamId: string, formId: string): Promise<FormStats> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/lead-forms/${formId}/stats`)
    return {
      ...response.data,
      lastSubmission: response.data.lastSubmission ? new Date(response.data.lastSubmission) : undefined
    }
  }

  async getTeamFormStats(teamId: string): Promise<{
    totalForms: number
    totalSubmissions: number
    averageConversionRate: number
    topPerformingForms: {
      formId: string
      formName: string
      submissions: number
      conversionRate: number
    }[]
  }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/lead-forms/stats`)
    return response.data
  }

  // Lead Tracking
  async trackFormView(formId: string, source?: string, utmParams?: Record<string, string>): Promise<void> {
    await apiClient.post(`/api/v1/lead-forms/${formId}/track/view`, {
      source,
      utmParams,
      timestamp: new Date().toISOString()
    })
  }

  async trackFormInteraction(formId: string, fieldId: string, action: 'focus' | 'blur' | 'change'): Promise<void> {
    await apiClient.post(`/api/v1/lead-forms/${formId}/track/interaction`, {
      fieldId,
      action,
      timestamp: new Date().toISOString()
    })
  }

  async submitForm(formId: string, data: Record<string, any>, options?: {
    source?: string
    utmParams?: Record<string, string>
    captchaToken?: string
  }): Promise<{
    success: boolean
    submissionId: string
    leadId?: string
    redirectUrl?: string
    message: string
  }> {
    const response = await apiClient.post(`/api/v1/lead-forms/${formId}/submit`, {
      data,
      source: options?.source,
      utmParams: options?.utmParams,
      captchaToken: options?.captchaToken,
      timestamp: new Date().toISOString()
    })
    return response.data
  }

  // Configuration
  async getCaptureConfig(teamId: string): Promise<LeadCaptureConfig> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/lead-capture/config`)
    return response.data
  }

  async updateCaptureConfig(teamId: string, config: Partial<LeadCaptureConfig>): Promise<LeadCaptureConfig> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/lead-capture/config`, config)
    return response.data
  }

  // Integration
  async testWebhook(teamId: string, webhookUrl: string): Promise<{
    success: boolean
    responseTime: number
    statusCode: number
    error?: string
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-capture/test-webhook`, {
      webhookUrl
    })
    return response.data
  }

  async syncWithCRM(teamId: string, crmType: 'salesforce' | 'hubspot' | 'pipedrive', config: any): Promise<{
    success: boolean
    syncedLeads: number
    errors: string[]
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-capture/sync-crm`, {
      crmType,
      config
    })
    return response.data
  }

  // Export
  async exportSubmissions(teamId: string, formId: string, format: 'csv' | 'xlsx' | 'json', dateRange?: {
    startDate: Date
    endDate: Date
  }): Promise<{
    downloadUrl: string
    expiresAt: Date
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-forms/${formId}/export`, {
      format,
      dateRange
    })
    
    return {
      downloadUrl: response.data.downloadUrl,
      expiresAt: new Date(response.data.expiresAt)
    }
  }

  async exportAllSubmissions(teamId: string, format: 'csv' | 'xlsx' | 'json', dateRange?: {
    startDate: Date
    endDate: Date
  }): Promise<{
    downloadUrl: string
    expiresAt: Date
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-submissions/export`, {
      format,
      dateRange
    })
    
    return {
      downloadUrl: response.data.downloadUrl,
      expiresAt: new Date(response.data.expiresAt)
    }
  }

  // Validation
  async validateFormData(formId: string, data: Record<string, any>): Promise<{
    valid: boolean
    errors: { field: string; message: string }[]
  }> {
    const response = await apiClient.post(`/api/v1/lead-forms/${formId}/validate`, { data })
    return response.data
  }

  // A/B Testing for Forms
  async createFormVariant(teamId: string, formId: string, variantData: Partial<LeadForm>): Promise<LeadForm> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-forms/${formId}/variants`, variantData)
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      stats: {
        ...response.data.stats,
        lastSubmission: response.data.stats.lastSubmission ? new Date(response.data.stats.lastSubmission) : undefined
      }
    }
  }

  async getFormVariants(teamId: string, formId: string): Promise<LeadForm[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/lead-forms/${formId}/variants`)
    return response.data.map((form: any) => ({
      ...form,
      createdAt: new Date(form.createdAt),
      updatedAt: new Date(form.updatedAt),
      stats: {
        ...form.stats,
        lastSubmission: form.stats.lastSubmission ? new Date(form.stats.lastSubmission) : undefined
      }
    }))
  }

  async startFormABTest(teamId: string, formId: string, variantId: string, trafficSplit: number): Promise<{
    testId: string
    status: 'active'
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/lead-forms/${formId}/ab-test`, {
      variantId,
      trafficSplit
    })
    return response.data
  }
}

export const leadCaptureService = new LeadCaptureService()
export default leadCaptureService



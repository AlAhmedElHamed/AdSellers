import { useApi } from '@/plugins/api'
import { useNotificationStore } from '@/stores/notifications'

// Types
export interface EmailTemplate {
  id: string
  name: string
  subject: string
  htmlContent: string
  textContent: string
  category: string
  variables: string[]
  isActive: boolean
  isDefault: boolean
  previewImage?: string
  tags: string[]
  createdAt: string
  updatedAt: string
  createdBy: {
    id: string
    name: string
  }
}

export interface EmailTemplateCategory {
  id: string
  name: string
  description: string
  templateCount: number
  isActive: boolean
}

export interface EmailCampaign {
  id: string
  name: string
  templateId: string
  subject: string
  fromName: string
  fromEmail: string
  replyTo?: string
  recipients: Array<{
    email: string
    name?: string
    variables?: Record<string, any>
  }>
  scheduledAt?: string
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'cancelled' | 'failed'
  stats: {
    sent: number
    delivered: number
    opened: number
    clicked: number
    bounced: number
    unsubscribed: number
  }
  createdAt: string
  updatedAt: string
}

export interface EmailPreview {
  subject: string
  htmlContent: string
  textContent: string
  previewText: string
}

export interface EmailStats {
  totalTemplates: number
  activeTemplates: number
  totalCampaigns: number
  totalSent: number
  avgOpenRate: number
  avgClickRate: number
  recentActivity: Array<{
    date: string
    sent: number
    opened: number
    clicked: number
  }>
}

export interface TemplateVariable {
  name: string
  type: 'text' | 'number' | 'date' | 'url' | 'email'
  description: string
  defaultValue?: string
  required: boolean
}

class EmailTemplateService {
  private api = useApi()
  private notificationStore = useNotificationStore()

  // Template Management
  async getEmailTemplates(params?: {
    category?: string
    search?: string
    isActive?: boolean
    page?: number
    limit?: number
  }): Promise<{
    templates: EmailTemplate[]
    total: number
    page: number
    limit: number
  }> {
    return await this.api.get<{
      templates: EmailTemplate[]
      total: number
      page: number
      limit: number
    }>('/api/v1/email-templates', { params })
  }

  async getEmailTemplate(id: string): Promise<EmailTemplate> {
    return await this.api.get<EmailTemplate>(`/api/v1/email-templates/${id}`)
  }

  async createEmailTemplate(template: Omit<EmailTemplate, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>): Promise<EmailTemplate> {
    return await this.api.post<EmailTemplate>('/api/v1/email-templates', template)
  }

  async updateEmailTemplate(id: string, template: Partial<EmailTemplate>): Promise<EmailTemplate> {
    return await this.api.put<EmailTemplate>(`/api/v1/email-templates/${id}`, template)
  }

  async deleteEmailTemplate(id: string): Promise<void> {
    await this.api.delete(`/api/v1/email-templates/${id}`)
  }

  async duplicateEmailTemplate(id: string, name: string): Promise<EmailTemplate> {
    return await this.api.post<EmailTemplate>(`/api/v1/email-templates/${id}/duplicate`, { name })
  }

  async setDefaultTemplate(id: string, category: string): Promise<void> {
    await this.api.post(`/api/v1/email-templates/${id}/set-default`, { category })
  }

  // Template Categories
  async getTemplateCategories(): Promise<EmailTemplateCategory[]> {
    return await this.api.get<EmailTemplateCategory[]>('/api/v1/email-template-categories')
  }

  async createTemplateCategory(category: Omit<EmailTemplateCategory, 'id' | 'templateCount'>): Promise<EmailTemplateCategory> {
    return await this.api.post<EmailTemplateCategory>('/api/v1/email-template-categories', category)
  }

  async updateTemplateCategory(id: string, category: Partial<EmailTemplateCategory>): Promise<EmailTemplateCategory> {
    return await this.api.put<EmailTemplateCategory>(`/api/v1/email-template-categories/${id}`, category)
  }

  async deleteTemplateCategory(id: string): Promise<void> {
    await this.api.delete(`/api/v1/email-template-categories/${id}`)
  }

  // Template Preview and Testing
  async previewTemplate(id: string, variables: Record<string, any> = {}): Promise<EmailPreview> {
    return await this.api.post<EmailPreview>(`/api/v1/email-templates/${id}/preview`, { variables })
  }

  async sendTestEmail(id: string, data: {
    recipients: string[]
    variables?: Record<string, any>
  }): Promise<void> {
    await this.api.post(`/api/v1/email-templates/${id}/test`, data)
  }

  async generatePreviewImage(id: string): Promise<{ imageUrl: string }> {
    return await this.api.post<{ imageUrl: string }>(`/api/v1/email-templates/${id}/preview-image`)
  }

  // Email Campaigns
  async getEmailCampaigns(params?: {
    status?: string
    templateId?: string
    search?: string
    page?: number
    limit?: number
  }): Promise<{
    campaigns: EmailCampaign[]
    total: number
    page: number
    limit: number
  }> {
    return await this.api.get<{
      campaigns: EmailCampaign[]
      total: number
      page: number
      limit: number
    }>('/api/v1/email-campaigns', { params })
  }

  async getEmailCampaign(id: string): Promise<EmailCampaign> {
    return await this.api.get<EmailCampaign>(`/api/v1/email-campaigns/${id}`)
  }

  async createEmailCampaign(campaign: Omit<EmailCampaign, 'id' | 'stats' | 'createdAt' | 'updatedAt'>): Promise<EmailCampaign> {
    return await this.api.post<EmailCampaign>('/api/v1/email-campaigns', campaign)
  }

  async updateEmailCampaign(id: string, campaign: Partial<EmailCampaign>): Promise<EmailCampaign> {
    return await this.api.put<EmailCampaign>(`/api/v1/email-campaigns/${id}`, campaign)
  }

  async deleteEmailCampaign(id: string): Promise<void> {
    await this.api.delete(`/api/v1/email-campaigns/${id}`)
  }

  async sendEmailCampaign(id: string): Promise<void> {
    await this.api.post(`/api/v1/email-campaigns/${id}/send`)
  }

  async scheduleEmailCampaign(id: string, scheduledAt: string): Promise<EmailCampaign> {
    return await this.api.post<EmailCampaign>(`/api/v1/email-campaigns/${id}/schedule`, { scheduledAt })
  }

  async cancelEmailCampaign(id: string): Promise<EmailCampaign> {
    return await this.api.post<EmailCampaign>(`/api/v1/email-campaigns/${id}/cancel`)
  }

  // Direct Email Sending
  async sendEmail(data: {
    templateId: string
    to: Array<{
      email: string
      name?: string
    }>
    variables?: Record<string, any>
    fromName?: string
    fromEmail?: string
    replyTo?: string
    subject?: string
  }): Promise<void> {
    await this.api.post('/api/v1/emails/send', data)
  }

  async sendBulkEmails(emails: Array<{
    templateId: string
    to: string
    variables?: Record<string, any>
    subject?: string
  }>): Promise<{ success: number; failed: number }> {
    return await this.api.post<{ success: number; failed: number }>('/api/v1/emails/bulk-send', { emails })
  }

  // Template Variables
  async getTemplateVariables(templateId: string): Promise<TemplateVariable[]> {
    return await this.api.get<TemplateVariable[]>(`/api/v1/email-templates/${templateId}/variables`)
  }

  async updateTemplateVariables(templateId: string, variables: TemplateVariable[]): Promise<void> {
    await this.api.put(`/api/v1/email-templates/${templateId}/variables`, { variables })
  }

  async validateTemplateVariables(templateId: string, variables: Record<string, any>): Promise<{
    isValid: boolean
    errors: Array<{
      variable: string
      message: string
    }>
  }> {
    return await this.api.post<{
      isValid: boolean
      errors: Array<{
        variable: string
        message: string
      }>
    }>(`/api/v1/email-templates/${templateId}/validate-variables`, { variables })
  }

  // Statistics and Analytics
  async getEmailStats(): Promise<EmailStats> {
    return await this.api.get<EmailStats>('/api/v1/emails/stats')
  }

  async getTemplateStats(templateId: string): Promise<{
    totalSent: number
    openRate: number
    clickRate: number
    bounceRate: number
    unsubscribeRate: number
    recentUsage: Array<{
      date: string
      sent: number
      opened: number
      clicked: number
    }>
  }> {
    return await this.api.get(`/api/v1/email-templates/${templateId}/stats`)
  }

  async getCampaignStats(campaignId: string): Promise<EmailCampaign['stats'] & {
    timeline: Array<{
      timestamp: string
      event: 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'unsubscribed'
      count: number
    }>
    topLinks: Array<{
      url: string
      clicks: number
    }>
    deviceStats: Array<{
      device: string
      opens: number
      clicks: number
    }>
  }> {
    return await this.api.get(`/api/v1/email-campaigns/${campaignId}/stats`)
  }

  // Template Processing
  processTemplate(template: EmailTemplate, variables: Record<string, any> = {}): {
    subject: string
    htmlContent: string
    textContent: string
  } {
    let subject = template.subject
    let htmlContent = template.htmlContent
    let textContent = template.textContent

    // Replace variables in template
    template.variables.forEach(variable => {
      const value = variables[variable] || `{${variable}}`
      const regex = new RegExp(`\\{\\{${variable}\\}\\}`, 'g')
      
      subject = subject.replace(regex, value)
      htmlContent = htmlContent.replace(regex, value)
      textContent = textContent.replace(regex, value)
    })

    return {
      subject,
      htmlContent,
      textContent
    }
  }

  // Template Import/Export
  async exportTemplate(id: string, format: 'html' | 'json' | 'mjml'): Promise<Blob> {
    const response = await this.api.get(`/api/v1/email-templates/${id}/export`, {
      params: { format },
      responseType: 'blob'
    })
    return response
  }

  async importTemplate(file: File, category?: string): Promise<EmailTemplate> {
    const formData = new FormData()
    formData.append('file', file)
    if (category) {
      formData.append('category', category)
    }

    return await this.api.post<EmailTemplate>('/api/v1/email-templates/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  }

  async exportTemplates(templateIds: string[], format: 'zip' | 'json'): Promise<Blob> {
    const response = await this.api.post('/api/v1/email-templates/bulk-export', {
      templateIds,
      format
    }, {
      responseType: 'blob'
    })
    return response
  }

  // Template Builder Helpers
  async getTemplateBlocks(): Promise<Array<{
    id: string
    name: string
    category: string
    htmlContent: string
    thumbnail: string
    variables: string[]
  }>> {
    return await this.api.get('/api/v1/email-template-blocks')
  }

  async saveTemplateBlock(block: {
    name: string
    category: string
    htmlContent: string
    variables: string[]
  }): Promise<void> {
    await this.api.post('/api/v1/email-template-blocks', block)
  }

  // A/B Testing
  async createABTest(data: {
    name: string
    templateIds: [string, string]
    splitPercentage: number
    winnerCriteria: 'open_rate' | 'click_rate' | 'conversion_rate'
    testDuration: number
    recipients: Array<{
      email: string
      name?: string
      variables?: Record<string, any>
    }>
  }): Promise<{
    id: string
    status: 'running' | 'completed' | 'cancelled'
    results?: {
      winner: string
      templateA: {
        sent: number
        opened: number
        clicked: number
        converted: number
      }
      templateB: {
        sent: number
        opened: number
        clicked: number
        converted: number
      }
    }
  }> {
    return await this.api.post('/api/v1/email-ab-tests', data)
  }

  async getABTests(): Promise<Array<{
    id: string
    name: string
    status: string
    createdAt: string
    completedAt?: string
  }>> {
    return await this.api.get('/api/v1/email-ab-tests')
  }

  async getABTestResults(testId: string): Promise<{
    id: string
    name: string
    status: string
    winner?: string
    results: {
      templateA: {
        name: string
        sent: number
        opened: number
        clicked: number
        openRate: number
        clickRate: number
      }
      templateB: {
        name: string
        sent: number
        opened: number
        clicked: number
        openRate: number
        clickRate: number
      }
    }
  }> {
    return await this.api.get(`/api/v1/email-ab-tests/${testId}/results`)
  }

  // Unsubscribe Management
  async getUnsubscribeList(): Promise<Array<{
    email: string
    unsubscribedAt: string
    reason?: string
    campaignId?: string
  }>> {
    return await this.api.get('/api/v1/email-unsubscribes')
  }

  async addToUnsubscribeList(emails: string[]): Promise<void> {
    await this.api.post('/api/v1/email-unsubscribes', { emails })
  }

  async removeFromUnsubscribeList(emails: string[]): Promise<void> {
    await this.api.delete('/api/v1/email-unsubscribes', { data: { emails } })
  }

  // Email Validation
  async validateEmailList(emails: string[]): Promise<{
    valid: string[]
    invalid: Array<{
      email: string
      reason: string
    }>
  }> {
    return await this.api.post('/api/v1/emails/validate', { emails })
  }

  async cleanEmailList(emails: string[]): Promise<{
    cleaned: string[]
    removed: Array<{
      email: string
      reason: string
    }>
  }> {
    return await this.api.post('/api/v1/emails/clean', { emails })
  }
}

// Export singleton instance
export const emailTemplateService = new EmailTemplateService()
export default emailTemplateService



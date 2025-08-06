import { useApi } from '@/plugins/api'
import type { ApiResponse, PaginatedResponse } from '@/types/api'

// Types
export interface Ticket {
  id: string
  subject: string
  description: string
  status: 'open' | 'in_progress' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  category: 'technical' | 'billing' | 'general' | 'feature_request' | 'bug_report'
  userId: string
  assignedTo?: string
  tags: string[]
  attachments: TicketAttachment[]
  messages: TicketMessage[]
  createdAt: string
  updatedAt: string
  resolvedAt?: string
  satisfaction?: {
    rating: number
    feedback?: string
    createdAt: string
  }
  sla?: {
    responseTime: number
    resolutionTime: number
    breached: boolean
  }
}

export interface TicketMessage {
  id: string
  ticketId: string
  userId: string
  userType: 'customer' | 'agent' | 'system'
  content: string
  attachments: TicketAttachment[]
  isInternal: boolean
  createdAt: string
  readAt?: string
}

export interface TicketAttachment {
  id: string
  filename: string
  originalName: string
  mimeType: string
  size: number
  url: string
  uploadedBy: string
  createdAt: string
}

export interface TicketFilter {
  status?: string[]
  priority?: string[]
  category?: string[]
  assignedTo?: string
  userId?: string
  dateRange?: {
    start: string
    end: string
  }
  tags?: string[]
  search?: string
}

export interface TicketStats {
  total: number
  open: number
  inProgress: number
  resolved: number
  closed: number
  avgResponseTime: number
  avgResolutionTime: number
  satisfactionRating: number
  slaCompliance: number
}

export interface CreateTicketRequest {
  subject: string
  description: string
  priority: string
  category: string
  tags?: string[]
  attachments?: File[]
}

export interface UpdateTicketRequest {
  subject?: string
  description?: string
  status?: string
  priority?: string
  category?: string
  assignedTo?: string
  tags?: string[]
}

export interface CreateMessageRequest {
  content: string
  isInternal?: boolean
  attachments?: File[]
}

export interface TicketTemplate {
  id: string
  name: string
  category: string
  subject: string
  description: string
  priority: string
  tags: string[]
  isActive: boolean
  createdAt: string
}

class TicketService {
  private api = useApi()

  // Ticket Management
  async getTickets(
    page: number = 1,
    limit: number = 20,
    filter?: TicketFilter
  ): Promise<PaginatedResponse<Ticket>> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    })

    if (filter) {
      if (filter.status?.length) params.append('status', filter.status.join(','))
      if (filter.priority?.length) params.append('priority', filter.priority.join(','))
      if (filter.category?.length) params.append('category', filter.category.join(','))
      if (filter.assignedTo) params.append('assignedTo', filter.assignedTo)
      if (filter.userId) params.append('userId', filter.userId)
      if (filter.search) params.append('search', filter.search)
      if (filter.tags?.length) params.append('tags', filter.tags.join(','))
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start)
        params.append('endDate', filter.dateRange.end)
      }
    }

    return this.api.get<PaginatedResponse<Ticket>>(`/api/v1/tickets?${params}`)
  }

  async getTicket(id: string): Promise<Ticket> {
    return this.api.get<Ticket>(`/api/v1/tickets/${id}`)
  }

  async createTicket(data: CreateTicketRequest): Promise<Ticket> {
    const formData = new FormData()
    formData.append('subject', data.subject)
    formData.append('description', data.description)
    formData.append('priority', data.priority)
    formData.append('category', data.category)
    
    if (data.tags?.length) {
      formData.append('tags', JSON.stringify(data.tags))
    }

    if (data.attachments?.length) {
      data.attachments.forEach((file, index) => {
        formData.append(`attachments[${index}]`, file)
      })
    }

    return this.api.post<Ticket>('/api/v1/tickets', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }

  async updateTicket(id: string, data: UpdateTicketRequest): Promise<Ticket> {
    return this.api.patch<Ticket>(`/api/v1/tickets/${id}`, data)
  }

  async deleteTicket(id: string): Promise<void> {
    await this.api.delete(`/api/v1/tickets/${id}`)
  }

  async assignTicket(id: string, assigneeId: string): Promise<Ticket> {
    return this.api.patch<Ticket>(`/api/v1/tickets/${id}/assign`, { assignedTo: assigneeId })
  }

  async closeTicket(id: string, resolution?: string): Promise<Ticket> {
    return this.api.patch<Ticket>(`/api/v1/tickets/${id}/close`, { resolution })
  }

  async reopenTicket(id: string, reason?: string): Promise<Ticket> {
    return this.api.patch<Ticket>(`/api/v1/tickets/${id}/reopen`, { reason })
  }

  // Message Management
  async getTicketMessages(ticketId: string): Promise<TicketMessage[]> {
    return this.api.get<TicketMessage[]>(`/api/v1/tickets/${ticketId}/messages`)
  }

  async createMessage(ticketId: string, data: CreateMessageRequest): Promise<TicketMessage> {
    const formData = new FormData()
    formData.append('content', data.content)
    formData.append('isInternal', data.isInternal?.toString() || 'false')

    if (data.attachments?.length) {
      data.attachments.forEach((file, index) => {
        formData.append(`attachments[${index}]`, file)
      })
    }

    return this.api.post<TicketMessage>(`/api/v1/tickets/${ticketId}/messages`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }

  async markMessageAsRead(ticketId: string, messageId: string): Promise<void> {
    await this.api.patch(`/api/v1/tickets/${ticketId}/messages/${messageId}/read`)
  }

  // Attachments
  async uploadAttachment(ticketId: string, file: File): Promise<TicketAttachment> {
    const formData = new FormData()
    formData.append('file', file)

    return this.api.post<TicketAttachment>(`/api/v1/tickets/${ticketId}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }

  async deleteAttachment(ticketId: string, attachmentId: string): Promise<void> {
    await this.api.delete(`/api/v1/tickets/${ticketId}/attachments/${attachmentId}`)
  }

  async downloadAttachment(ticketId: string, attachmentId: string): Promise<void> {
    await this.api.download(`/api/v1/tickets/${ticketId}/attachments/${attachmentId}/download`)
  }

  // Statistics and Analytics
  async getTicketStats(filter?: TicketFilter): Promise<TicketStats> {
    const params = new URLSearchParams()
    
    if (filter) {
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start)
        params.append('endDate', filter.dateRange.end)
      }
      if (filter.assignedTo) params.append('assignedTo', filter.assignedTo)
      if (filter.category?.length) params.append('category', filter.category.join(','))
    }

    return this.api.get<TicketStats>(`/api/v1/tickets/stats?${params}`)
  }

  async getTicketTrends(period: string = '30d'): Promise<any> {
    return this.api.get(`/api/v1/tickets/trends?period=${period}`)
  }

  // Templates
  async getTicketTemplates(): Promise<TicketTemplate[]> {
    return this.api.get<TicketTemplate[]>('/api/v1/tickets/templates')
  }

  async createTicketTemplate(template: Omit<TicketTemplate, 'id' | 'createdAt'>): Promise<TicketTemplate> {
    return this.api.post<TicketTemplate>('/api/v1/tickets/templates', template)
  }

  async updateTicketTemplate(id: string, template: Partial<TicketTemplate>): Promise<TicketTemplate> {
    return this.api.patch<TicketTemplate>(`/api/v1/tickets/templates/${id}`, template)
  }

  async deleteTicketTemplate(id: string): Promise<void> {
    await this.api.delete(`/api/v1/tickets/templates/${id}`)
  }

  // Satisfaction Survey
  async submitSatisfactionSurvey(ticketId: string, rating: number, feedback?: string): Promise<void> {
    await this.api.post(`/api/v1/tickets/${ticketId}/satisfaction`, {
      rating,
      feedback
    })
  }

  // Bulk Operations
  async bulkUpdateTickets(ticketIds: string[], updates: UpdateTicketRequest): Promise<void> {
    await this.api.patch('/api/v1/tickets/bulk', {
      ticketIds,
      updates
    })
  }

  async bulkAssignTickets(ticketIds: string[], assigneeId: string): Promise<void> {
    await this.api.patch('/api/v1/tickets/bulk/assign', {
      ticketIds,
      assigneeId
    })
  }

  async bulkCloseTickets(ticketIds: string[], resolution?: string): Promise<void> {
    await this.api.patch('/api/v1/tickets/bulk/close', {
      ticketIds,
      resolution
    })
  }

  // Search and Filtering
  async searchTickets(query: string, filters?: TicketFilter): Promise<Ticket[]> {
    const params = new URLSearchParams({ q: query })
    
    if (filters) {
      if (filters.status?.length) params.append('status', filters.status.join(','))
      if (filters.priority?.length) params.append('priority', filters.priority.join(','))
      if (filters.category?.length) params.append('category', filters.category.join(','))
    }

    return this.api.get<Ticket[]>(`/api/v1/tickets/search?${params}`)
  }

  // Export
  async exportTickets(filter?: TicketFilter, format: 'csv' | 'xlsx' | 'pdf' = 'csv'): Promise<void> {
    const params = new URLSearchParams({ format })
    
    if (filter) {
      if (filter.status?.length) params.append('status', filter.status.join(','))
      if (filter.priority?.length) params.append('priority', filter.priority.join(','))
      if (filter.category?.length) params.append('category', filter.category.join(','))
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start)
        params.append('endDate', filter.dateRange.end)
      }
    }

    await this.api.download(`/api/v1/tickets/export?${params}`)
  }

  // Real-time Updates
  subscribeToTicketUpdates(ticketId: string, callback: (update: any) => void): () => void {
    // WebSocket subscription for real-time ticket updates
    const ws = new WebSocket(`${process.env.VUE_APP_WS_URL}/tickets/${ticketId}`)
    
    ws.onmessage = (event) => {
      const update = JSON.parse(event.data)
      callback(update)
    }

    return () => ws.close()
  }

  // Utility Methods
  formatTicketId(id: string): string {
    return `#${id.slice(-8).toUpperCase()}`
  }

  getStatusColor(status: string): string {
    const colors = {
      open: 'primary',
      in_progress: 'warning',
      resolved: 'success',
      closed: 'secondary'
    }
    return colors[status as keyof typeof colors] || 'secondary'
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

  calculateSLA(ticket: Ticket): { responseTime: number; resolutionTime: number; breached: boolean } {
    const created = new Date(ticket.createdAt)
    const now = new Date()
    const resolved = ticket.resolvedAt ? new Date(ticket.resolvedAt) : null

    // SLA targets based on priority (in hours)
    const slaTargets = {
      urgent: { response: 1, resolution: 4 },
      high: { response: 4, resolution: 24 },
      medium: { response: 8, resolution: 72 },
      low: { response: 24, resolution: 168 }
    }

    const target = slaTargets[ticket.priority as keyof typeof slaTargets]
    const responseTime = (now.getTime() - created.getTime()) / (1000 * 60 * 60)
    const resolutionTime = resolved ? (resolved.getTime() - created.getTime()) / (1000 * 60 * 60) : responseTime

    return {
      responseTime,
      resolutionTime,
      breached: responseTime > target.response || (resolved && resolutionTime > target.resolution)
    }
  }
}

// Singleton instance
export const ticketService = new TicketService()

// Composable for Vue components
export function useTickets() {
  return {
    ticketService,
    formatTicketId: ticketService.formatTicketId,
    getStatusColor: ticketService.getStatusColor,
    getPriorityColor: ticketService.getPriorityColor,
    calculateSLA: ticketService.calculateSLA
  }
}

export default ticketService



import { useApi } from '@/plugins/api'
import type { ApiResponse, PaginatedResponse } from '@/types/api'

// Types
export interface ChatSession {
  id: string
  userId: string
  agentId?: string
  status: 'waiting' | 'active' | 'ended' | 'transferred'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  department: string
  subject?: string
  tags: string[]
  metadata: Record<string, any>
  startedAt: string
  endedAt?: string
  lastMessageAt: string
  messagesCount: number
  satisfaction?: {
    rating: number
    feedback?: string
    createdAt: string
  }
  visitor: {
    id: string
    name?: string
    email?: string
    phone?: string
    location?: string
    browser?: string
    os?: string
    referrer?: string
  }
}

export interface ChatMessage {
  id: string
  sessionId: string
  senderId: string
  senderType: 'customer' | 'agent' | 'system' | 'bot'
  content: string
  messageType: 'text' | 'image' | 'file' | 'system' | 'quick_reply'
  attachments: ChatAttachment[]
  metadata: Record<string, any>
  isRead: boolean
  createdAt: string
  editedAt?: string
  replyTo?: string
}

export interface ChatAttachment {
  id: string
  filename: string
  originalName: string
  mimeType: string
  size: number
  url: string
  thumbnailUrl?: string
  uploadedBy: string
  createdAt: string
}

export interface Agent {
  id: string
  name: string
  email: string
  avatar?: string
  status: 'online' | 'away' | 'busy' | 'offline'
  department: string
  skills: string[]
  maxConcurrentChats: number
  currentChats: number
  totalChats: number
  avgResponseTime: number
  satisfactionRating: number
  lastActiveAt: string
}

export interface ChatDepartment {
  id: string
  name: string
  description: string
  isActive: boolean
  agents: Agent[]
  businessHours: {
    timezone: string
    schedule: Record<string, { start: string; end: string; enabled: boolean }>
  }
  autoAssignment: boolean
  maxWaitTime: number
  offlineMessage: string
}

export interface QuickReply {
  id: string
  text: string
  category: string
  isActive: boolean
  usageCount: number
  createdBy: string
  createdAt: string
}

export interface ChatWidget {
  id: string
  name: string
  settings: {
    theme: {
      primaryColor: string
      textColor: string
      backgroundColor: string
      position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
    }
    greeting: {
      enabled: boolean
      message: string
      delay: number
    }
    offline: {
      enabled: boolean
      message: string
      collectInfo: boolean
    }
    branding: {
      showPoweredBy: boolean
      customLogo?: string
    }
    features: {
      fileUpload: boolean
      emojiPicker: boolean
      typing: boolean
      readReceipts: boolean
      chatHistory: boolean
    }
  }
  isActive: boolean
  domains: string[]
  createdAt: string
}

export interface ChatFilter {
  status?: string[]
  department?: string
  agentId?: string
  priority?: string[]
  dateRange?: {
    start: string
    end: string
  }
  search?: string
  tags?: string[]
}

export interface ChatStats {
  totalSessions: number
  activeSessions: number
  waitingSessions: number
  avgWaitTime: number
  avgResponseTime: number
  avgSessionDuration: number
  satisfactionRating: number
  messagesCount: number
  agentsOnline: number
  agentsAway: number
  agentsBusy: number
}

class ChatService {
  private api = useApi()
  private ws: WebSocket | null = null
  private eventListeners: Map<string, Function[]> = new Map()

  // WebSocket Connection
  connect(userId: string): void {
    if (this.ws?.readyState === WebSocket.OPEN) return

    const wsUrl = `${process.env.VUE_APP_WS_URL}/chat/${userId}`
    this.ws = new WebSocket(wsUrl)

    this.ws.onopen = () => {
      this.emit('connected')
    }

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      this.emit(data.type, data.payload)
    }

    this.ws.onclose = () => {
      this.emit('disconnected')
      // Attempt to reconnect after 3 seconds
      setTimeout(() => this.connect(userId), 3000)
    }

    this.ws.onerror = (error) => {
      this.emit('error', error)
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close()
      this.ws = null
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

  // Session Management
  async createSession(data: {
    department?: string
    subject?: string
    priority?: string
    metadata?: Record<string, any>
  }): Promise<ChatSession> {
    return this.api.post<ChatSession>('/api/v1/chat/sessions', data)
  }

  async getSessions(
    page: number = 1,
    limit: number = 20,
    filter?: ChatFilter
  ): Promise<PaginatedResponse<ChatSession>> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    })

    if (filter) {
      if (filter.status?.length) params.append('status', filter.status.join(','))
      if (filter.department) params.append('department', filter.department)
      if (filter.agentId) params.append('agentId', filter.agentId)
      if (filter.priority?.length) params.append('priority', filter.priority.join(','))
      if (filter.search) params.append('search', filter.search)
      if (filter.tags?.length) params.append('tags', filter.tags.join(','))
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start)
        params.append('endDate', filter.dateRange.end)
      }
    }

    return this.api.get<PaginatedResponse<ChatSession>>(`/api/v1/chat/sessions?${params}`)
  }

  async getSession(sessionId: string): Promise<ChatSession> {
    return this.api.get<ChatSession>(`/api/v1/chat/sessions/${sessionId}`)
  }

  async updateSession(sessionId: string, data: Partial<ChatSession>): Promise<ChatSession> {
    return this.api.patch<ChatSession>(`/api/v1/chat/sessions/${sessionId}`, data)
  }

  async endSession(sessionId: string, reason?: string): Promise<void> {
    await this.api.patch(`/api/v1/chat/sessions/${sessionId}/end`, { reason })
  }

  async transferSession(sessionId: string, agentId: string, reason?: string): Promise<ChatSession> {
    return this.api.patch<ChatSession>(`/api/v1/chat/sessions/${sessionId}/transfer`, {
      agentId,
      reason
    })
  }

  async assignSession(sessionId: string, agentId: string): Promise<ChatSession> {
    return this.api.patch<ChatSession>(`/api/v1/chat/sessions/${sessionId}/assign`, { agentId })
  }

  // Message Management
  async getMessages(sessionId: string, page: number = 1, limit: number = 50): Promise<PaginatedResponse<ChatMessage>> {
    return this.api.get<PaginatedResponse<ChatMessage>>(
      `/api/v1/chat/sessions/${sessionId}/messages?page=${page}&limit=${limit}`
    )
  }

  async sendMessage(sessionId: string, data: {
    content: string
    messageType?: string
    attachments?: File[]
    metadata?: Record<string, any>
    replyTo?: string
  }): Promise<ChatMessage> {
    const formData = new FormData()
    formData.append('content', data.content)
    formData.append('messageType', data.messageType || 'text')
    
    if (data.metadata) {
      formData.append('metadata', JSON.stringify(data.metadata))
    }
    
    if (data.replyTo) {
      formData.append('replyTo', data.replyTo)
    }

    if (data.attachments?.length) {
      data.attachments.forEach((file, index) => {
        formData.append(`attachments[${index}]`, file)
      })
    }

    return this.api.post<ChatMessage>(`/api/v1/chat/sessions/${sessionId}/messages`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }

  async markMessagesAsRead(sessionId: string, messageIds: string[]): Promise<void> {
    await this.api.patch(`/api/v1/chat/sessions/${sessionId}/messages/read`, { messageIds })
  }

  async deleteMessage(sessionId: string, messageId: string): Promise<void> {
    await this.api.delete(`/api/v1/chat/sessions/${sessionId}/messages/${messageId}`)
  }

  async editMessage(sessionId: string, messageId: string, content: string): Promise<ChatMessage> {
    return this.api.patch<ChatMessage>(`/api/v1/chat/sessions/${sessionId}/messages/${messageId}`, {
      content
    })
  }

  // Typing Indicators
  sendTyping(sessionId: string): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'typing',
        sessionId
      }))
    }
  }

  stopTyping(sessionId: string): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'stop_typing',
        sessionId
      }))
    }
  }

  // Agent Management
  async getAgents(): Promise<Agent[]> {
    return this.api.get<Agent[]>('/api/v1/chat/agents')
  }

  async getAvailableAgents(department?: string): Promise<Agent[]> {
    const params = department ? `?department=${department}` : ''
    return this.api.get<Agent[]>(`/api/v1/chat/agents/available${params}`)
  }

  async updateAgentStatus(status: 'online' | 'away' | 'busy' | 'offline'): Promise<void> {
    await this.api.patch('/api/v1/chat/agents/status', { status })
  }

  async getAgentStats(agentId: string, period: string = '30d'): Promise<any> {
    return this.api.get(`/api/v1/chat/agents/${agentId}/stats?period=${period}`)
  }

  // Department Management
  async getDepartments(): Promise<ChatDepartment[]> {
    return this.api.get<ChatDepartment[]>('/api/v1/chat/departments')
  }

  async createDepartment(data: Omit<ChatDepartment, 'id'>): Promise<ChatDepartment> {
    return this.api.post<ChatDepartment>('/api/v1/chat/departments', data)
  }

  async updateDepartment(id: string, data: Partial<ChatDepartment>): Promise<ChatDepartment> {
    return this.api.patch<ChatDepartment>(`/api/v1/chat/departments/${id}`, data)
  }

  async deleteDepartment(id: string): Promise<void> {
    await this.api.delete(`/api/v1/chat/departments/${id}`)
  }

  // Quick Replies
  async getQuickReplies(category?: string): Promise<QuickReply[]> {
    const params = category ? `?category=${category}` : ''
    return this.api.get<QuickReply[]>(`/api/v1/chat/quick-replies${params}`)
  }

  async createQuickReply(data: Omit<QuickReply, 'id' | 'usageCount' | 'createdBy' | 'createdAt'>): Promise<QuickReply> {
    return this.api.post<QuickReply>('/api/v1/chat/quick-replies', data)
  }

  async updateQuickReply(id: string, data: Partial<QuickReply>): Promise<QuickReply> {
    return this.api.patch<QuickReply>(`/api/v1/chat/quick-replies/${id}`, data)
  }

  async deleteQuickReply(id: string): Promise<void> {
    await this.api.delete(`/api/v1/chat/quick-replies/${id}`)
  }

  // Widget Management
  async getWidgets(): Promise<ChatWidget[]> {
    return this.api.get<ChatWidget[]>('/api/v1/chat/widgets')
  }

  async createWidget(data: Omit<ChatWidget, 'id' | 'createdAt'>): Promise<ChatWidget> {
    return this.api.post<ChatWidget>('/api/v1/chat/widgets', data)
  }

  async updateWidget(id: string, data: Partial<ChatWidget>): Promise<ChatWidget> {
    return this.api.patch<ChatWidget>(`/api/v1/chat/widgets/${id}`, data)
  }

  async deleteWidget(id: string): Promise<void> {
    await this.api.delete(`/api/v1/chat/widgets/${id}`)
  }

  async getWidgetScript(widgetId: string): Promise<string> {
    const response = await this.api.get<{ script: string }>(`/api/v1/chat/widgets/${widgetId}/script`)
    return response.script
  }

  // File Upload
  async uploadFile(sessionId: string, file: File): Promise<ChatAttachment> {
    const formData = new FormData()
    formData.append('file', file)

    return this.api.post<ChatAttachment>(`/api/v1/chat/sessions/${sessionId}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }

  async downloadFile(sessionId: string, attachmentId: string): Promise<void> {
    await this.api.download(`/api/v1/chat/sessions/${sessionId}/attachments/${attachmentId}/download`)
  }

  // Statistics
  async getChatStats(filter?: ChatFilter): Promise<ChatStats> {
    const params = new URLSearchParams()
    
    if (filter) {
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start)
        params.append('endDate', filter.dateRange.end)
      }
      if (filter.department) params.append('department', filter.department)
      if (filter.agentId) params.append('agentId', filter.agentId)
    }

    return this.api.get<ChatStats>(`/api/v1/chat/stats?${params}`)
  }

  async getChatTrends(period: string = '30d'): Promise<any> {
    return this.api.get(`/api/v1/chat/trends?period=${period}`)
  }

  // Satisfaction Survey
  async submitSatisfactionSurvey(sessionId: string, rating: number, feedback?: string): Promise<void> {
    await this.api.post(`/api/v1/chat/sessions/${sessionId}/satisfaction`, {
      rating,
      feedback
    })
  }

  // Search
  async searchMessages(query: string, sessionId?: string): Promise<ChatMessage[]> {
    const params = new URLSearchParams({ q: query })
    if (sessionId) params.append('sessionId', sessionId)
    
    return this.api.get<ChatMessage[]>(`/api/v1/chat/messages/search?${params}`)
  }

  // Export
  async exportChatHistory(sessionId: string, format: 'txt' | 'pdf' | 'html' = 'txt'): Promise<void> {
    await this.api.download(`/api/v1/chat/sessions/${sessionId}/export?format=${format}`)
  }

  async exportChatData(filter?: ChatFilter, format: 'csv' | 'xlsx' = 'csv'): Promise<void> {
    const params = new URLSearchParams({ format })
    
    if (filter) {
      if (filter.dateRange) {
        params.append('startDate', filter.dateRange.start)
        params.append('endDate', filter.dateRange.end)
      }
      if (filter.department) params.append('department', filter.department)
      if (filter.status?.length) params.append('status', filter.status.join(','))
    }

    await this.api.download(`/api/v1/chat/export?${params}`)
  }

  // Utility Methods
  formatSessionId(id: string): string {
    return `#${id.slice(-8).toUpperCase()}`
  }

  getStatusColor(status: string): string {
    const colors = {
      waiting: 'warning',
      active: 'success',
      ended: 'secondary',
      transferred: 'info'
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

  getAgentStatusColor(status: string): string {
    const colors = {
      online: 'success',
      away: 'warning',
      busy: 'danger',
      offline: 'secondary'
    }
    return colors[status as keyof typeof colors] || 'secondary'
  }

  formatDuration(startTime: string, endTime?: string): string {
    const start = new Date(startTime)
    const end = endTime ? new Date(endTime) : new Date()
    const duration = Math.floor((end.getTime() - start.getTime()) / 1000)

    const hours = Math.floor(duration / 3600)
    const minutes = Math.floor((duration % 3600) / 60)
    const seconds = duration % 60

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`
    } else {
      return `${seconds}s`
    }
  }

  isBusinessHours(department: ChatDepartment): boolean {
    const now = new Date()
    const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()
    const currentTime = now.toTimeString().slice(0, 5) // HH:MM format
    
    const schedule = department.businessHours.schedule[dayOfWeek]
    if (!schedule?.enabled) return false
    
    return currentTime >= schedule.start && currentTime <= schedule.end
  }
}

// Singleton instance
export const chatService = new ChatService()

// Composable for Vue components
export function useChat() {
  return {
    chatService,
    formatSessionId: chatService.formatSessionId,
    getStatusColor: chatService.getStatusColor,
    getPriorityColor: chatService.getPriorityColor,
    getAgentStatusColor: chatService.getAgentStatusColor,
    formatDuration: chatService.formatDuration,
    isBusinessHours: chatService.isBusinessHours
  }
}

export default chatService



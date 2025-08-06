import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ticketService } from '@/services/ticketService'
import { knowledgeBaseService } from '@/services/knowledgeBaseService'
import DashboardApiService from '@/services/dashboardApiService'
import { monitoringService } from '@/services/monitoringService'

export interface SupportTicket {
  id: string
  title: string
  description: string
  status: 'open' | 'in-progress' | 'pending-customer' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high' | 'critical'
  category: 'technical' | 'billing' | 'account' | 'feature-request' | 'bug-report'
  customerId: string
  customerName: string
  customerEmail: string
  assignedTo?: string
  createdAt: Date
  updatedAt: Date
  resolvedAt?: Date
  responseTime?: number
  resolutionTime?: number
  tags: string[]
  attachments: any[]
  comments: TicketComment[]
}

export interface TicketComment {
  id: string
  ticketId: string
  authorId: string
  authorName: string
  authorType: 'customer' | 'support' | 'system'
  content: string
  isInternal: boolean
  createdAt: Date
  attachments: any[]
}

export interface KnowledgeBaseArticle {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  status: 'draft' | 'published' | 'archived'
  authorId: string
  authorName: string
  createdAt: Date
  updatedAt: Date
  viewCount: number
  helpfulCount: number
  relatedArticles: string[]
}

export interface SystemDiagnostics {
  serverHealth: {
    status: 'healthy' | 'warning' | 'critical'
    uptime: number
    memoryUsage: number
    cpuUsage: number
    diskUsage: number
  }
  databaseHealth: {
    status: 'healthy' | 'warning' | 'critical'
    connectionCount: number
    queryPerformance: number
    slowQueries: number
  }
  apiHealth: {
    status: 'healthy' | 'warning' | 'critical'
    responseTime: number
    errorRate: number
    requestCount: number
  }
  integrationHealth: {
    facebook: 'connected' | 'disconnected' | 'error'
    google: 'connected' | 'disconnected' | 'error'
    tiktok: 'connected' | 'disconnected' | 'error'
    snapchat: 'connected' | 'disconnected' | 'error'
  }
}

export interface CustomerHealthMetrics {
  totalCustomers: number
  activeCustomers: number
  customersWithIssues: number
  averageSatisfaction: number
  churnRisk: {
    high: number
    medium: number
    low: number
  }
  supportMetrics: {
    averageResponseTime: number
    averageResolutionTime: number
    firstContactResolution: number
    customerSatisfaction: number
  }
}

export interface Escalation {
  id: string
  ticketId: string
  reason: string
  escalatedFrom: string
  escalatedTo: string
  escalatedAt: Date
  status: 'pending' | 'acknowledged' | 'resolved'
  priority: 'high' | 'critical'
}

export const useTechSupportStore = defineStore('techSupport', () => {
  // State
  const supportTickets = ref<SupportTicket[]>([])
  const knowledgeBaseArticles = ref<KnowledgeBaseArticle[]>([])
  const systemDiagnostics = ref<SystemDiagnostics | null>(null)
  const customerHealthMetrics = ref<CustomerHealthMetrics | null>(null)
  const escalations = ref<Escalation[]>([])
  const isLoading = ref(false)
  const lastUpdated = ref<Date | null>(null)

  // Computed
  const openTickets = computed(() => 
    supportTickets.value.filter(ticket => ticket.status === 'open')
  )
  
  const inProgressTickets = computed(() => 
    supportTickets.value.filter(ticket => ticket.status === 'in-progress')
  )
  
  const criticalTickets = computed(() => 
    supportTickets.value.filter(ticket => ticket.priority === 'critical' && ticket.status !== 'resolved' && ticket.status !== 'closed')
  )
  
  const highPriorityTickets = computed(() => 
    supportTickets.value.filter(ticket => ticket.priority === 'high' && ticket.status !== 'resolved' && ticket.status !== 'closed')
  )
  
  const pendingEscalations = computed(() => 
    escalations.value.filter(escalation => escalation.status === 'pending')
  )
  
  const ticketsByCategory = computed(() => {
    const categories: Record<string, number> = {}
    supportTickets.value.forEach(ticket => {
      categories[ticket.category] = (categories[ticket.category] || 0) + 1
    })
    return categories
  })
  
  const averageResponseTime = computed(() => {
    const ticketsWithResponse = supportTickets.value.filter(t => t.responseTime)
    if (ticketsWithResponse.length === 0) return 0
    return ticketsWithResponse.reduce((sum, t) => sum + (t.responseTime || 0), 0) / ticketsWithResponse.length
  })
  
  const averageResolutionTime = computed(() => {
    const resolvedTickets = supportTickets.value.filter(t => t.resolutionTime)
    if (resolvedTickets.length === 0) return 0
    return resolvedTickets.reduce((sum, t) => sum + (t.resolutionTime || 0), 0) / resolvedTickets.length
  })
  
  const publishedArticles = computed(() => 
    knowledgeBaseArticles.value.filter(article => article.status === 'published')
  )
  
  const systemHealthStatus = computed(() => {
    if (!systemDiagnostics.value) return 'unknown'
    const { serverHealth, databaseHealth, apiHealth } = systemDiagnostics.value
    
    if (serverHealth.status === 'critical' || databaseHealth.status === 'critical' || apiHealth.status === 'critical') {
      return 'critical'
    }
    if (serverHealth.status === 'warning' || databaseHealth.status === 'warning' || apiHealth.status === 'warning') {
      return 'warning'
    }
    return 'healthy'
  })

  // Actions
  const fetchSupportTickets = async () => {
    try {
      isLoading.value = true
      const response = await ticketService.getTickets()
      supportTickets.value = response.data
    } catch (error) {
      console.error('Failed to fetch support tickets:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const fetchKnowledgeBaseArticles = async () => {
    try {
      const response = await knowledgeBaseService.getArticles()
      knowledgeBaseArticles.value = response.data
    } catch (error) {
      console.error('Failed to fetch knowledge base articles:', error)
      throw error
    }
  }

  const fetchSystemDiagnostics = async () => {
    try {
      const response = await monitoringService.getSystemDiagnostics()
      systemDiagnostics.value = response.data
    } catch (error) {
      console.error('Failed to fetch system diagnostics:', error)
      throw error
    }
  }

  const fetchCustomerHealthMetrics = async () => {
    try {
      const dashboardApi = new DashboardApiService()
      const response = await dashboardApi.getCustomerHealthMetrics()
      customerHealthMetrics.value = response.data
    } catch (error) {
      console.error('Failed to fetch customer health metrics:', error)
      throw error
    }
  }

  const fetchEscalations = async () => {
    try {
      const response = await ticketService.getEscalations()
      escalations.value = response.data
    } catch (error) {
      console.error('Failed to fetch escalations:', error)
      throw error
    }
  }

  const createTicket = async (ticketData: Partial<SupportTicket>) => {
    try {
      const response = await ticketService.createTicket(ticketData)
      supportTickets.value.unshift(response.data)
      return response.data
    } catch (error) {
      console.error('Failed to create ticket:', error)
      throw error
    }
  }

  const updateTicket = async (ticketId: string, updates: Partial<SupportTicket>) => {
    try {
      const response = await ticketService.updateTicket(ticketId, updates)
      const index = supportTickets.value.findIndex(t => t.id === ticketId)
      if (index !== -1) {
        supportTickets.value[index] = { ...supportTickets.value[index], ...response.data }
      }
      return response.data
    } catch (error) {
      console.error('Failed to update ticket:', error)
      throw error
    }
  }

  const assignTicket = async (ticketId: string, assigneeId: string) => {
    try {
      await ticketService.assignTicket(ticketId, assigneeId)
      const ticket = supportTickets.value.find(t => t.id === ticketId)
      if (ticket) {
        ticket.assignedTo = assigneeId
      }
    } catch (error) {
      console.error('Failed to assign ticket:', error)
      throw error
    }
  }

  const resolveTicket = async (ticketId: string, resolution: string) => {
    try {
      await ticketService.resolveTicket(ticketId, resolution)
      const ticket = supportTickets.value.find(t => t.id === ticketId)
      if (ticket) {
        ticket.status = 'resolved'
        ticket.resolvedAt = new Date()
      }
    } catch (error) {
      console.error('Failed to resolve ticket:', error)
      throw error
    }
  }

  const addTicketComment = async (ticketId: string, comment: Partial<TicketComment>) => {
    try {
      const response = await ticketService.addComment(ticketId, comment)
      const ticket = supportTickets.value.find(t => t.id === ticketId)
      if (ticket) {
        ticket.comments.push(response.data)
      }
      return response.data
    } catch (error) {
      console.error('Failed to add ticket comment:', error)
      throw error
    }
  }

  const createKnowledgeBaseArticle = async (articleData: Partial<KnowledgeBaseArticle>) => {
    try {
      const response = await knowledgeBaseService.createArticle(articleData)
      knowledgeBaseArticles.value.unshift(response.data)
      return response.data
    } catch (error) {
      console.error('Failed to create knowledge base article:', error)
      throw error
    }
  }

  const updateKnowledgeBaseArticle = async (articleId: string, updates: Partial<KnowledgeBaseArticle>) => {
    try {
      const response = await knowledgeBaseService.updateArticle(articleId, updates)
      const index = knowledgeBaseArticles.value.findIndex(a => a.id === articleId)
      if (index !== -1) {
        knowledgeBaseArticles.value[index] = { ...knowledgeBaseArticles.value[index], ...response.data }
      }
      return response.data
    } catch (error) {
      console.error('Failed to update knowledge base article:', error)
      throw error
    }
  }

  const escalateTicket = async (ticketId: string, reason: string, escalateTo: string) => {
    try {
      const response = await ticketService.escalateTicket(ticketId, reason, escalateTo)
      escalations.value.unshift(response.data)
      return response.data
    } catch (error) {
      console.error('Failed to escalate ticket:', error)
      throw error
    }
  }

  const acknowledgeEscalation = async (escalationId: string) => {
    try {
      await ticketService.acknowledgeEscalation(escalationId)
      const escalation = escalations.value.find(e => e.id === escalationId)
      if (escalation) {
        escalation.status = 'acknowledged'
      }
    } catch (error) {
      console.error('Failed to acknowledge escalation:', error)
      throw error
    }
  }

  const runSystemDiagnostics = async () => {
    try {
      const response = await monitoringService.runDiagnostics()
      systemDiagnostics.value = response.data
      return response.data
    } catch (error) {
      console.error('Failed to run system diagnostics:', error)
      throw error
    }
  }

  const initializeDashboard = async () => {
    try {
      isLoading.value = true
      await Promise.all([
        fetchSupportTickets(),
        fetchKnowledgeBaseArticles(),
        fetchSystemDiagnostics(),
        fetchCustomerHealthMetrics(),
        fetchEscalations()
      ])
      lastUpdated.value = new Date()
    } catch (error) {
      console.error('Failed to initialize tech support dashboard:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const refreshData = async () => {
    await initializeDashboard()
  }

  return {
    // State
    supportTickets: readonly(supportTickets),
    knowledgeBaseArticles: readonly(knowledgeBaseArticles),
    systemDiagnostics: readonly(systemDiagnostics),
    customerHealthMetrics: readonly(customerHealthMetrics),
    escalations: readonly(escalations),
    isLoading: readonly(isLoading),
    lastUpdated: readonly(lastUpdated),
    
    // Computed
    openTickets,
    inProgressTickets,
    criticalTickets,
    highPriorityTickets,
    pendingEscalations,
    ticketsByCategory,
    averageResponseTime,
    averageResolutionTime,
    publishedArticles,
    systemHealthStatus,
    
    // Actions
    fetchSupportTickets,
    fetchKnowledgeBaseArticles,
    fetchSystemDiagnostics,
    fetchCustomerHealthMetrics,
    fetchEscalations,
    createTicket,
    updateTicket,
    assignTicket,
    resolveTicket,
    addTicketComment,
    createKnowledgeBaseArticle,
    updateKnowledgeBaseArticle,
    escalateTicket,
    acknowledgeEscalation,
    runSystemDiagnostics,
    initializeDashboard,
    refreshData
  }
})



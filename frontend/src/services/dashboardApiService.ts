import { api } from './api'
import type { Campaign } from './campaignService'
import type { UserRole } from '@/types/auth'

// Client Data Interface
export interface ClientData {
  id: string
  name: string
  email: string
  company?: string
  status: 'active' | 'inactive' | 'pending'
  createdAt: Date
  updatedAt: Date
}

// Dashboard Data Types
export interface DashboardMetrics {
  totalCampaigns: number
  activeCampaigns: number
  totalSpend: number
  totalRevenue: number
  totalLeads: number
  totalClicks: number
  totalImpressions: number
  averageCTR: number
  averageCPC: number
  averageROAS: number
  conversionRate: number
  costPerLead: number
}

export interface RecentActivity {
  id: string
  type: 'campaign_created' | 'campaign_launched' | 'campaign_paused' | 'lead_generated' | 'payment_processed' | 'user_login'
  title: string
  description: string
  timestamp: Date
  userId: string
  userName: string
  metadata?: Record<string, any>
}

export interface PerformanceData {
  date: string
  impressions: number
  clicks: number
  spend: number
  revenue: number
  leads: number
  conversions: number
}

export interface TopPerformingCampaign {
  id: string
  name: string
  platform: string
  status: string
  spend: number
  revenue: number
  roas: number
  leads: number
  ctr: number
  impressions: number
}

export interface TeamPerformance {
  teamId: string
  teamName: string
  totalSpend: number
  totalRevenue: number
  totalLeads: number
  campaignCount: number
  averageROAS: number
  growth: number
}

export interface UserActivity {
  userId: string
  userName: string
  email: string
  role: UserRole
  lastLogin: Date
  campaignsManaged: number
  totalSpend: number
  status: 'active' | 'inactive' | 'suspended'
}

export interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical'
  uptime: number
  responseTime: number
  errorRate: number
  activeUsers: number
  systemLoad: number
  memoryUsage: number
  diskUsage: number
}

export interface AlertNotification {
  id: string
  type: 'info' | 'warning' | 'error' | 'success'
  title: string
  message: string
  timestamp: Date
  isRead: boolean
  priority: 'low' | 'medium' | 'high' | 'critical'
  actionUrl?: string
}

export interface QuickAction {
  id: string
  title: string
  description: string
  icon: string
  url: string
  permissions: string[]
  category: 'campaign' | 'lead' | 'team' | 'system' | 'analytics'
}

// Campaign Analytics Types for MediaBuyer Dashboard
export interface CampaignMetricsSummary {
  totalSpend: number
  totalRevenue: number
  totalImpressions: number
  totalClicks: number
  totalConversions: number
  averageCTR: number
  averageROAS: number
  averageCPA: number
}

export interface CampaignTrendData {
  date: string
  value: number
}

export interface BudgetUtilization {
  totalBudget: number
  spentBudget: number
  remainingBudget: number
  utilizationRate: number
  dailySpendRate: number
  projectedSpend: number
  daysRemaining: number
}

export interface CampaignInsight {
  type: 'warning' | 'recommendation' | 'success'
  title: string
  description: string
  campaignId?: string
  campaignName?: string
  priority: 'low' | 'medium' | 'high'
  actionRequired: boolean
}

// TechSupport Dashboard Types
export interface SupportMetrics {
  responseTime: {
    value: string
    change: number
    trend: 'positive' | 'negative' | 'neutral'
    target: string
    status: 'good' | 'warning' | 'critical'
  }
  resolutionTime: {
    value: string
    change: number
    trend: 'positive' | 'negative' | 'neutral'
    target: string
    status: 'good' | 'warning' | 'critical'
  }
  satisfactionScore: {
    value: number
    change: number
    trend: 'positive' | 'negative' | 'neutral'
    target: number
    status: 'good' | 'warning' | 'critical'
  }
  firstContactResolution: {
    value: number
    change: number
    trend: 'positive' | 'negative' | 'neutral'
    target: number
    status: 'good' | 'warning' | 'critical'
  }
}

export interface TicketMetrics {
  total: number
  new: number
  inProgress: number
  resolved: number
  escalated: number
  overdue: number
}

export interface TeamMember {
  id: string
  name: string
  role: string
  avatar: string
  status: 'online' | 'away' | 'offline'
  ticketsHandled: number
  avgResolutionTime: string
  rating: number
}

export interface SLAMetrics {
  responseTime: number
  resolutionTime: number
  escalationRate: number
}

export interface ChannelMetrics {
  name: string
  icon: string
  volume: number
  avgResponse: string
  satisfaction: number
  resolutionRate: number
}

// Admin Dashboard Types
export interface AdminTeamMetrics {
  activeUsers: number
  activeUsersChange: number
  totalTeams: number
  totalTeamsChange: number
  avgPerformance: number
  avgPerformanceChange: number
  collaborationScore: number
  collaborationChange: number
}

export interface TopTeam {
  id: string
  name: string
  avatar: string
  memberCount: number
  performance: number
  trend: number
}

export interface SystemActivity {
  id: string
  title: string
  description: string
  type: 'user' | 'campaign' | 'system' | 'security' | 'payment'
  severity: 'info' | 'warning' | 'error' | 'success'
  timestamp: Date
  user?: string
  details?: Record<string, any>
  actions?: Array<{
    label: string
    action: string
    variant?: 'primary' | 'secondary' | 'danger'
  }>
}

export interface TeamActivity {
  id: string
  type: 'user_joined' | 'team_created' | 'performance_milestone' | 'collaboration'
  description: string
  timestamp: Date
}

// API Service Class
class DashboardApiService {
  // Convert role names from frontend format (super_admin) to backend format (super-admin)
  private convertRoleForApi(role: UserRole): string {
    return role.replace(/_/g, '-')
  }
  // Dashboard Overview Data
  async getDashboardMetrics(role: UserRole, teamId?: string, dateRange?: { start: Date; end: Date }): Promise<DashboardMetrics> {
    try {
      const params = new URLSearchParams()
      if (teamId) params.append('teamId', teamId)
      if (dateRange) {
        params.append('startDate', dateRange.start.toISOString())
        params.append('endDate', dateRange.end.toISOString())
      }

      const response = await api.get(`/dashboard/${this.convertRoleForApi(role)}/metrics?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch dashboard metrics')
      }
    } catch (error) {
      console.error('Failed to fetch dashboard metrics:', error)
      throw error
    }
  }

  async getRecentActivity(role: UserRole, teamId?: string, limit = 10): Promise<RecentActivity[]> {
    try {
      const params = new URLSearchParams()
      if (teamId) params.append('teamId', teamId)
      params.append('limit', limit.toString())

      const response = await api.get(`/dashboard/${this.convertRoleForApi(role)}/activity?${params}`)
      if (response.data.success) {
        return response.data.data.map((activity: any) => ({
          ...activity,
          timestamp: new Date(activity.timestamp)
        }))
      } else {
        throw new Error(response.data.message || 'Failed to fetch recent activity')
      }
    } catch (error) {
      console.error('Failed to fetch recent activity:', error)
      return []
    }
  }

  async getPerformanceData(
    role: UserRole, 
    period: '7d' | '30d' | '90d' | 'custom',
    teamId?: string,
    customRange?: { start: Date; end: Date }
  ): Promise<PerformanceData[]> {
    try {
      const params = new URLSearchParams()
      params.append('period', period)
      if (teamId) params.append('teamId', teamId)
      if (customRange) {
        params.append('startDate', customRange.start.toISOString())
        params.append('endDate', customRange.end.toISOString())
      }

      const response = await api.get(`/dashboard/${this.convertRoleForApi(role)}/performance?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch performance data')
      }
    } catch (error) {
      console.error('Failed to fetch performance data:', error)
      return []
    }
  }

  async getTopPerformingCampaigns(role: UserRole, teamId?: string, limit = 5): Promise<TopPerformingCampaign[]> {
    try {
      const params = new URLSearchParams()
      if (teamId) params.append('teamId', teamId)
      params.append('limit', limit.toString())

      const response = await api.get(`/dashboard/${this.convertRoleForApi(role)}/top-campaigns?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch top performing campaigns')
      }
    } catch (error) {
      console.error('Failed to fetch top performing campaigns:', error)
      return []
    }
  }

  // Role-specific Dashboard Data
  async getSuperAdminData(): Promise<{
    systemHealth: SystemHealth
    userActivity: UserActivity[]
    teamPerformance: TeamPerformance[]
    alerts: AlertNotification[]
    userManagement: {
      totalUsers: number
      activeUsers: number
      newUsers: number
      suspendedUsers: number
    }
  }> {
    try {
      const response = await api.get('/dashboard/superadmin/overview')
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch super admin data')
      }
    } catch (error) {
      console.error('Failed to fetch super admin data:', error)
      throw error
    }
  }

  async getAdminData(): Promise<{
    userManagement: {
      totalUsers: number
      activeUsers: number
      newUsers: number
      suspendedUsers: number
    }
    systemMetrics: {
      totalRevenue: number
      totalCampaigns: number
      systemUptime: number
      errorRate: number
    }
    teamOverview: TeamPerformance[]
  }> {
    const response = await api.get('/dashboard/admin/overview')
    return response.data
  }

  async getTechSupportData(): Promise<{
    supportTickets: {
      open: number
      inProgress: number
      resolved: number
      critical: number
    }
    systemHealth: SystemHealth
    userIssues: {
      id: string
      userId: string
      userName: string
      issue: string
      priority: string
      status: string
      createdAt: Date
    }[]
    knowledgeBase: {
      totalArticles: number
      popularArticles: { id: string; title: string; views: number }[]
    }
  }> {
    const response = await api.get('/dashboard/support/overview')
    return response.data
  }

  async getAgencyData(teamId: string): Promise<{
    metrics: {
      totalRevenue: number
      totalSpend: number
      activeCampaigns: number
      totalLeads: number
      averageROAS: number
      profitMargin: number
    }
    teamPerformance: {
      id: string
      name: string
      email: string
      role: string
      campaignsManaged: number
      totalRevenue: number
      lastActive: Date
    }[]
    clientAccounts: {
      id: string
      name: string
      status: string
      joinedAt: Date
      totalCampaigns: number
      totalSpend: number
    }[]
    recentActivity: {
      id: string
      title: string
      description: string
      user: string
      timestamp: Date
      type: string
      icon: string
      color: string
    }[]
    insights: {
      topPerformer: any
      growthRate: number
      clientRetention: number
    }
  }> {
    const response = await api.get('/dashboard/agency/overview')
    return response.data.data
  }

  async getMediaBuyerData(userId: string, teamId?: string): Promise<{
    personalMetrics: {
      campaignsManaged: number
      totalSpend: number
      totalRevenue: number
      averageROAS: number
      leadsGenerated: number
    }
    activeCampaigns: Campaign[]
    optimizationSuggestions: {
      campaignId: string
      campaignName: string
      suggestion: string
      impact: 'low' | 'medium' | 'high'
      type: 'budget' | 'targeting' | 'creative' | 'bidding'
    }[]
    upcomingTasks: {
      id: string
      title: string
      type: string
      dueDate: Date
      priority: string
    }[]
  }> {
    const params = new URLSearchParams()
    if (teamId) params.append('teamId', teamId)

    const response = await api.get(`/dashboard/mediabuyer/overview?${params}`)
    return response.data
  }

  // Real-time Data Updates
  async getRealtimeMetrics(role: UserRole, teamId?: string): Promise<{
    activeUsers: number
    currentSpend: number
    liveImpressions: number
    liveClicks: number
    liveConversions: number
    systemStatus: 'online' | 'degraded' | 'offline'
    systemHealth?: SystemHealth
  }> {
    try {
      const params = new URLSearchParams()
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/dashboard/realtime/${this.convertRoleForApi(role)}?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch real-time metrics')
      }
    } catch (error) {
      console.error('Failed to fetch real-time metrics:', error)
      return {
        activeUsers: 0,
        currentSpend: 0,
        liveImpressions: 0,
        liveClicks: 0,
        liveConversions: 0,
        systemStatus: 'offline' as const
      }
    }
  }

  // System Health
  async getSystemHealth(): Promise<SystemHealth> {
    try {
      const response = await api.get('/dashboard/system-health')
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch system health')
      }
    } catch (error) {
      console.error('Failed to fetch system health:', error)
      return {
        status: 'warning',
        uptime: 0,
        responseTime: 0,
        errorRate: 0,
        activeUsers: 0,
        systemLoad: 0,
        memoryUsage: 0,
        diskUsage: 0
      }
    }
  }

  // Role-specific Data
  async getRoleSpecificData(role: UserRole): Promise<any> {
    try {
      const response = await api.get(`/dashboard/role-specific/${this.convertRoleForApi(role)}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch role-specific data')
      }
    } catch (error) {
      console.error('Failed to fetch role-specific data:', error)
      return null
    }
  }

  // Quick Actions
  async getQuickActions(role: UserRole): Promise<QuickAction[]> {
    try {
      const response = await api.get(`/dashboard/${this.convertRoleForApi(role)}/quick-actions`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch quick actions')
      }
    } catch (error) {
      console.error('Failed to fetch quick actions:', error)
      return []
    }
  }

  // Notifications and Alerts
  async getNotifications(role: UserRole, unreadOnly = false): Promise<AlertNotification[]> {
    try {
      const params = new URLSearchParams()
      if (unreadOnly) params.append('unreadOnly', 'true')

      const response = await api.get(`/dashboard/${this.convertRoleForApi(role)}/notifications?${params}`)
      if (response.data.success) {
        return response.data.data.map((notification: any) => ({
          ...notification,
          timestamp: new Date(notification.timestamp)
        }))
      } else {
        throw new Error(response.data.message || 'Failed to fetch notifications')
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
      return []
    }
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    await api.patch(`/dashboard/notifications/${notificationId}/read`)
  }

  async markAllNotificationsAsRead(): Promise<void> {
    await api.patch('/dashboard/notifications/read-all')
  }

  // Widget Data
  async getWidgetData(widgetType: string, config: Record<string, any>, role: UserRole, teamId?: string): Promise<any> {
    const response = await api.post(`/dashboard/${this.convertRoleForApi(role)}/widgets/${widgetType}`, {
      config,
      teamId
    })
    return response.data
  }

  // Export and Reporting
  async exportDashboardData(
    role: UserRole,
    format: 'csv' | 'xlsx' | 'pdf',
    dateRange: { start: Date; end: Date },
    teamId?: string
  ): Promise<Blob> {
    const params = new URLSearchParams()
    params.append('format', format)
    params.append('startDate', dateRange.start.toISOString())
    params.append('endDate', dateRange.end.toISOString())
    if (teamId) params.append('teamId', teamId)

    const response = await api.get(`/dashboard/${this.convertRoleForApi(role)}/export?${params}`, {
      responseType: 'blob'
    })
    return response.data
  }

  // Dashboard Configuration
  async saveDashboardLayout(role: UserRole, layout: any): Promise<void> {
    await api.post(`/dashboard/${this.convertRoleForApi(role)}/layout`, { layout })
  }

  async getDashboardLayout(role: UserRole): Promise<any> {
    const response = await api.get(`/dashboard/${this.convertRoleForApi(role)}/layout`)
    return response.data
  }

  // Search and Filters
  async searchDashboardData(
    role: UserRole,
    query: string,
    filters: Record<string, any>,
    teamId?: string
  ): Promise<{
    campaigns: any[]
    leads: any[]
    users: any[]
    teams: any[]
  }> {
    const response = await api.post(`/dashboard/${this.convertRoleForApi(role)}/search`, {
      query,
      filters,
      teamId
    })
    return response.data
  }

  // Campaign Analytics Methods for MediaBuyer Dashboard
  async getCampaignMetricsSummary(
    timeframe: string = 'week',
    teamId?: string
  ): Promise<CampaignMetricsSummary> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/campaigns/metrics/summary?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch campaign metrics summary')
      }
    } catch (error) {
      console.error('Failed to fetch campaign metrics summary:', error)
      throw error
    }
  }

  async getCampaignTrends(
    timeframe: string = 'week',
    metric: string = 'impressions',
    teamId?: string
  ): Promise<CampaignTrendData[]> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      params.append('metric', metric)
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/campaigns/analytics/trends?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch campaign trends')
      }
    } catch (error) {
      console.error('Failed to fetch campaign trends:', error)
      return []
    }
  }

  async getBudgetUtilization(
    timeframe: string = 'month',
    teamId?: string
  ): Promise<BudgetUtilization> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/campaigns/budget/utilization?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch budget utilization')
      }
    } catch (error) {
      console.error('Failed to fetch budget utilization:', error)
      throw error
    }
  }

  async getTopPerformingCampaignsAnalytics(
    limit: number = 5,
    metric: string = 'roas',
    timeframe: string = 'week',
    teamId?: string
  ): Promise<TopPerformingCampaign[]> {
    try {
      const params = new URLSearchParams()
      params.append('limit', limit.toString())
      params.append('metric', metric)
      params.append('timeframe', timeframe)
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/campaigns/analytics/top-performing?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch top performing campaigns')
      }
    } catch (error) {
      console.error('Failed to fetch top performing campaigns:', error)
      return []
    }
  }

  async getCampaignInsights(
    campaignId?: string,
    teamId?: string
  ): Promise<CampaignInsight[]> {
    try {
      const params = new URLSearchParams()
      if (campaignId) params.append('campaignId', campaignId)
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/campaigns/insights?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch campaign insights')
      }
    } catch (error) {
      console.error('Failed to fetch campaign insights:', error)
      return []
    }
  }

  // TechSupport Dashboard API Methods
  async getSupportMetrics(
    timeframe: string = 'week',
    teamId?: string
  ): Promise<SupportMetrics> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/support/metrics?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch support metrics')
      }
    } catch (error) {
      console.error('Failed to fetch support metrics:', error)
      throw error
    }
  }

  async getTicketMetrics(
    timeframe: string = 'week',
    teamId?: string
  ): Promise<TicketMetrics> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/support/tickets/metrics?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch ticket metrics')
      }
    } catch (error) {
      console.error('Failed to fetch ticket metrics:', error)
      throw error
    }
  }

  async getTeamPerformance(
    timeframe: string = 'week',
    teamId?: string
  ): Promise<TeamMember[]> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/support/team/performance?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch team performance')
      }
    } catch (error) {
      console.error('Failed to fetch team performance:', error)
      return []
    }
  }

  async getSLAMetrics(
    timeframe: string = 'week',
    teamId?: string
  ): Promise<SLAMetrics> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/support/sla/metrics?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch SLA metrics')
      }
    } catch (error) {
      console.error('Failed to fetch SLA metrics:', error)
      throw error
    }
  }

  async getChannelMetrics(
    timeframe: string = 'week',
    teamId?: string
  ): Promise<ChannelMetrics[]> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/support/channels/metrics?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch channel metrics')
      }
    } catch (error) {
      console.error('Failed to fetch channel metrics:', error)
      return []
    }
  }

  // Admin Dashboard API Methods
  async getAdminTeamMetrics(
    timeframe: string = 'week',
    teamId?: string
  ): Promise<AdminTeamMetrics> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/admin/teams/metrics?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch admin team metrics')
      }
    } catch (error) {
      console.error('Failed to fetch admin team metrics:', error)
      throw error
    }
  }

  async getTopPerformingTeams(
    timeframe: string = 'week',
    limit: number = 10,
    teamId?: string
  ): Promise<TopTeam[]> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      params.append('limit', limit.toString())
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/admin/teams/top-performing?${params}`)
      if (response.data.success) {
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Failed to fetch top performing teams')
      }
    } catch (error) {
      console.error('Failed to fetch top performing teams:', error)
      return []
    }
  }

  async getSystemActivities(
    timeframe: string = '24h',
    activityType: string = 'all',
    severity: string = 'all',
    limit: number = 50,
    offset: number = 0
  ): Promise<SystemActivity[]> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      params.append('type', activityType)
      params.append('severity', severity)
      params.append('limit', limit.toString())
      params.append('offset', offset.toString())

      const response = await api.get(`/admin/activities?${params}`)
      if (response.data.success) {
        return response.data.data.map((activity: any) => ({
          ...activity,
          timestamp: new Date(activity.timestamp)
        }))
      } else {
        throw new Error(response.data.message || 'Failed to fetch system activities')
      }
    } catch (error) {
      console.error('Failed to fetch system activities:', error)
      return []
    }
  }

  async getTeamActivities(
    timeframe: string = 'week',
    limit: number = 10,
    teamId?: string
  ): Promise<TeamActivity[]> {
    try {
      const params = new URLSearchParams()
      params.append('timeframe', timeframe)
      params.append('limit', limit.toString())
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/admin/teams/activities?${params}`)
      if (response.data.success) {
        return response.data.data.map((activity: any) => ({
          ...activity,
          timestamp: new Date(activity.timestamp)
        }))
      } else {
        throw new Error(response.data.message || 'Failed to fetch team activities')
      }
    } catch (error) {
      console.error('Failed to fetch team activities:', error)
      return []
    }
  }

  // Agency-specific methods
  async getClients(): Promise<{ data: ClientData[] }> {
    try {
      const response = await api.get('/agency/clients')
      return response.data
    } catch (error) {
      console.error('Failed to fetch clients:', error)
      throw error
    }
  }

  async getAIInsights(): Promise<{ data: any }> {
    try {
      const response = await api.get('/agency/ai-insights')
      return response.data
    } catch (error) {
      console.error('Failed to fetch AI insights:', error)
      throw error
    }
  }

  async addClient(clientData: Partial<ClientData>): Promise<{ data: ClientData }> {
    try {
      const response = await api.post('/agency/clients', clientData)
      return response.data
    } catch (error) {
      console.error('Failed to add client:', error)
      throw error
    }
  }

  async updateClient(clientId: string, updates: Partial<ClientData>): Promise<{ data: ClientData }> {
    try {
      const response = await api.put(`/agency/clients/${clientId}`, updates)
      return response.data
    } catch (error) {
      console.error('Failed to update client:', error)
      throw error
    }
  }
}

// Composable for Dashboard API Integration
export const useDashboardApi = () => {
  const dashboardApi = new DashboardApiService()

  return {
    // Core dashboard data
    getDashboardMetrics: dashboardApi.getDashboardMetrics.bind(dashboardApi),
    getRecentActivity: dashboardApi.getRecentActivity.bind(dashboardApi),
    getPerformanceData: dashboardApi.getPerformanceData.bind(dashboardApi),
    getTopPerformingCampaigns: dashboardApi.getTopPerformingCampaigns.bind(dashboardApi),
    
    // Role-specific data
    getSuperAdminData: dashboardApi.getSuperAdminData.bind(dashboardApi),
    getAdminData: dashboardApi.getAdminData.bind(dashboardApi),
    getTechSupportData: dashboardApi.getTechSupportData.bind(dashboardApi),
    getAgencyData: dashboardApi.getAgencyData.bind(dashboardApi),
    getMediaBuyerData: dashboardApi.getMediaBuyerData.bind(dashboardApi),
    
    // Real-time and interactive features
    getRealtimeMetrics: dashboardApi.getRealtimeMetrics.bind(dashboardApi),
    getQuickActions: dashboardApi.getQuickActions.bind(dashboardApi),
    getNotifications: dashboardApi.getNotifications.bind(dashboardApi),
    markNotificationAsRead: dashboardApi.markNotificationAsRead.bind(dashboardApi),
    markAllNotificationsAsRead: dashboardApi.markAllNotificationsAsRead.bind(dashboardApi),
    
    // Widget and configuration
    getWidgetData: dashboardApi.getWidgetData.bind(dashboardApi),
    saveDashboardLayout: dashboardApi.saveDashboardLayout.bind(dashboardApi),
    getDashboardLayout: dashboardApi.getDashboardLayout.bind(dashboardApi),
    
    // Export and search
    exportDashboardData: dashboardApi.exportDashboardData.bind(dashboardApi),
    searchDashboardData: dashboardApi.searchDashboardData.bind(dashboardApi),
    
    // Campaign Analytics API Methods (MediaBuyer)
    getCampaignMetricsSummary: dashboardApi.getCampaignMetricsSummary.bind(dashboardApi),
    getCampaignTrends: dashboardApi.getCampaignTrends.bind(dashboardApi),
    getBudgetUtilization: dashboardApi.getBudgetUtilization.bind(dashboardApi),
    getTopPerformingCampaignsAnalytics: dashboardApi.getTopPerformingCampaignsAnalytics.bind(dashboardApi),
    getCampaignInsights: dashboardApi.getCampaignInsights.bind(dashboardApi),

    // TechSupport Dashboard API Methods
    getSupportMetrics: dashboardApi.getSupportMetrics.bind(dashboardApi),
    getTicketMetrics: dashboardApi.getTicketMetrics.bind(dashboardApi),
    getTeamPerformance: dashboardApi.getTeamPerformance.bind(dashboardApi),
    getSLAMetrics: dashboardApi.getSLAMetrics.bind(dashboardApi),
    getChannelMetrics: dashboardApi.getChannelMetrics.bind(dashboardApi),

    // Admin Dashboard API Methods
    getAdminTeamMetrics: dashboardApi.getAdminTeamMetrics.bind(dashboardApi),
    getTopPerformingTeams: dashboardApi.getTopPerformingTeams.bind(dashboardApi),
    getSystemActivities: dashboardApi.getSystemActivities.bind(dashboardApi),
    getTeamActivities: dashboardApi.getTeamActivities.bind(dashboardApi)
  }
}

export default DashboardApiService

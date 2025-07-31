import { api } from './api'
import type { Campaign } from './campaignService'
import type { UserRole } from '@/types/auth'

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

// API Service Class
class DashboardApiService {
  // Dashboard Overview Data
  async getDashboardMetrics(role: UserRole, teamId?: string, dateRange?: { start: Date; end: Date }): Promise<DashboardMetrics> {
    try {
      const params = new URLSearchParams()
      if (teamId) params.append('teamId', teamId)
      if (dateRange) {
        params.append('startDate', dateRange.start.toISOString())
        params.append('endDate', dateRange.end.toISOString())
      }

      const response = await api.get<DashboardMetrics>(`/dashboard/${role}/metrics?${params}`)
      return response.data
    } catch (error) {
      // Return mock data until backend endpoints are implemented
      console.warn('Dashboard metrics endpoint not available, using mock data')
      return {
        totalCampaigns: 12,
        activeCampaigns: 8,
        totalSpend: 15420.50,
        totalRevenue: 45680.75,
        totalLeads: 234,
        totalClicks: 12450,
        totalImpressions: 156780,
        averageCTR: 7.94,
        averageCPC: 1.24,
        averageROAS: 2.96,
        conversionRate: 1.88,
        costPerLead: 65.90
      }
    }
  }

  async getRecentActivity(role: UserRole, teamId?: string, limit = 10): Promise<RecentActivity[]> {
    try {
      const params = new URLSearchParams()
      if (teamId) params.append('teamId', teamId)
      params.append('limit', limit.toString())

      const response = await api.get<RecentActivity[]>(`/dashboard/${role}/activity?${params}`)
      return response.data.map((activity: any) => ({
        ...activity,
        timestamp: new Date(activity.timestamp)
      }))
    } catch (error) {
      // Return mock data until backend endpoints are implemented
      console.warn('Recent activity endpoint not available, using mock data')
      return [
        {
          id: '1',
          type: 'campaign_created',
          title: 'New Campaign Created',
          description: 'Summer Sale campaign was created',
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
          userId: 'user1',
          userName: 'John Doe'
        },
        {
          id: '2',
          type: 'lead_generated',
          title: 'New Lead Generated',
          description: 'Lead from Facebook campaign',
          timestamp: new Date(Date.now() - 1000 * 60 * 60),
          userId: 'user2',
          userName: 'Jane Smith'
        }
      ]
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

      const response = await api.get<PerformanceData[]>(`/dashboard/${role}/performance?${params}`)
      return response.data
    } catch (error) {
      // Return mock data until backend endpoints are implemented
      console.warn('Performance data endpoint not available, using mock data')
      return [
        {
          date: '2024-01-01',
          impressions: 12500,
          clicks: 890,
          spend: 1250.50,
          revenue: 3200.75,
          leads: 45,
          conversions: 12
        },
        {
          date: '2024-01-02',
          impressions: 13200,
          clicks: 920,
          spend: 1180.25,
          revenue: 3450.80,
          leads: 52,
          conversions: 15
        }
      ]
    }
  }

  async getTopPerformingCampaigns(role: UserRole, teamId?: string, limit = 5): Promise<TopPerformingCampaign[]> {
    try {
      const params = new URLSearchParams()
      if (teamId) params.append('teamId', teamId)
      params.append('limit', limit.toString())

      const response = await api.get<TopPerformingCampaign[]>(`/dashboard/${role}/top-campaigns?${params}`)
      return response.data
    } catch (error) {
      // Return mock data until backend endpoints are implemented
      console.warn('Top campaigns endpoint not available, using mock data')
      return [
        {
          id: 'camp1',
          name: 'Summer Sale 2024',
          platform: 'Facebook',
          status: 'active',
          spend: 2500.00,
          revenue: 7200.50,
          roas: 2.88,
          leads: 85
        },
        {
          id: 'camp2',
          name: 'Holiday Promotion',
          platform: 'Google',
          status: 'active',
          spend: 1800.75,
          revenue: 5400.25,
          roas: 3.00,
          leads: 62
        }
      ]
    }
  }

  // Role-specific Dashboard Data
  async getSuperAdminData(): Promise<{
    systemHealth: SystemHealth
    userActivity: UserActivity[]
    teamPerformance: TeamPerformance[]
    alerts: AlertNotification[]
  }> {
    const response = await api.get('/dashboard/super-admin/overview')
    return response.data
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
    const response = await api.get('/dashboard/tech-support/overview')
    return response.data
  }

  async getAgencyData(teamId: string): Promise<{
    teamMetrics: DashboardMetrics
    teamMembers: {
      id: string
      name: string
      email: string
      role: string
      performance: {
        campaignsManaged: number
        totalSpend: number
        totalRevenue: number
        averageROAS: number
      }
    }[]
    budgetOverview: {
      allocated: number
      spent: number
      remaining: number
      utilization: number
    }
    clientReports: {
      id: string
      clientName: string
      campaignCount: number
      spend: number
      revenue: number
      lastReportDate: Date
    }[]
  }> {
    const response = await api.get(`/dashboard/agency/${teamId}/overview`)
    return response.data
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

    const response = await api.get(`/dashboard/media-buyer/${userId}/overview?${params}`)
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
  }> {
    try {
      const params = new URLSearchParams()
      if (teamId) params.append('teamId', teamId)

      const response = await api.get(`/dashboard/${role}/realtime?${params}`)
      return response.data
    } catch (error) {
      // Return mock data until backend endpoints are implemented
      console.warn('Realtime metrics endpoint not available, using mock data')
      return {
        activeUsers: 24,
        currentSpend: 1250.75,
        liveImpressions: 15420,
        liveClicks: 892,
        liveConversions: 18,
        systemStatus: 'online'
      }
    }
  }

  // Quick Actions
  async getQuickActions(role: UserRole): Promise<QuickAction[]> {
    try {
      const response = await api.get<QuickAction[]>(`/dashboard/${role}/quick-actions`)
      return response.data
    } catch (error) {
      // Return mock data until backend endpoints are implemented
      console.warn('Quick actions endpoint not available, using mock data')
      return [
        {
          id: 'create-campaign',
          title: 'Create Campaign',
          description: 'Start a new advertising campaign',
          icon: 'fas fa-plus',
          url: '/campaigns/create',
          permissions: ['campaign.create'],
          category: 'campaign'
        },
        {
          id: 'view-analytics',
          title: 'View Analytics',
          description: 'Check campaign performance',
          icon: 'fas fa-chart-line',
          url: '/analytics',
          permissions: ['analytics.view'],
          category: 'analytics'
        }
      ]
    }
  }

  // Notifications and Alerts
  async getNotifications(role: UserRole, unreadOnly = false): Promise<AlertNotification[]> {
    try {
      const params = new URLSearchParams()
      if (unreadOnly) params.append('unreadOnly', 'true')

      const response = await api.get<AlertNotification[]>(`/dashboard/${role}/notifications?${params}`)
      return response.data.map((notification: any) => ({
        ...notification,
        timestamp: new Date(notification.timestamp)
      }))
    } catch (error) {
      // Return mock data until backend endpoints are implemented
      console.warn('Notifications endpoint not available, using mock data')
      return [
        {
          id: 'notif1',
          type: 'info',
          title: 'Campaign Performance Update',
          message: 'Your Summer Sale campaign is performing well',
          timestamp: new Date(Date.now() - 1000 * 60 * 15),
          read: false,
          priority: 'medium',
          category: 'campaign'
        }
      ]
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
    const response = await api.post(`/dashboard/${role}/widgets/${widgetType}`, {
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

    const response = await api.get(`/dashboard/${role}/export?${params}`, {
      responseType: 'blob'
    })
    return response.data
  }

  // Dashboard Configuration
  async saveDashboardLayout(role: UserRole, layout: any): Promise<void> {
    await api.post(`/dashboard/${role}/layout`, { layout })
  }

  async getDashboardLayout(role: UserRole): Promise<any> {
    const response = await api.get(`/dashboard/${role}/layout`)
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
    const response = await api.post(`/dashboard/${role}/search`, {
      query,
      filters,
      teamId
    })
    return response.data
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
    searchDashboardData: dashboardApi.searchDashboardData.bind(dashboardApi)
  }
}

export default DashboardApiService



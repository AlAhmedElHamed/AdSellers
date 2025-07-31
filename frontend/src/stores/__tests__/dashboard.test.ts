import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useDashboardStore } from '../dashboard'
import { useAuthStore } from '../auth'
import { UserRole } from '@/types/auth'
import { createMockUser, createMockDashboardMetrics, createMockRoleSpecificData, mockAuthStore } from '@/test/utils'

// Mock API services
vi.mock('@/services/dashboardApiService', () => {
  const mockGetDashboardMetrics = vi.fn()
  const mockGetRoleSpecificData = vi.fn()
  const mockGetRecentActivity = vi.fn()
  const mockGetSystemHealth = vi.fn()
  const mockGetUserAnalytics = vi.fn()
  const mockGetCampaignPerformance = vi.fn()
  const mockGetLeadMetrics = vi.fn()

  return {
    default: class MockDashboardApiService {
      getDashboardMetrics = mockGetDashboardMetrics
      getRoleSpecificData = mockGetRoleSpecificData
      getRecentActivity = mockGetRecentActivity
      getSystemHealth = mockGetSystemHealth
      getUserAnalytics = mockGetUserAnalytics
      getCampaignPerformance = mockGetCampaignPerformance
      getLeadMetrics = mockGetLeadMetrics
    },
    getDashboardMetrics: mockGetDashboardMetrics,
    getRoleSpecificData: mockGetRoleSpecificData,
    getRecentActivity: mockGetRecentActivity,
    getSystemHealth: mockGetSystemHealth,
    getUserAnalytics: mockGetUserAnalytics,
    getCampaignPerformance: mockGetCampaignPerformance,
    getLeadMetrics: mockGetLeadMetrics
  }
})

vi.mock('@/services/webSocketService', () => ({
  webSocketService: {
    connect: vi.fn(),
    disconnect: vi.fn(),
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
    emit: vi.fn()
  }
}))

vi.mock('../auth')

describe('Dashboard Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    
    // Mock useAuthStore
    vi.mocked(useAuthStore).mockReturnValue({
      ...mockAuthStore,
      user: createMockUser(UserRole.ADMIN)
    })
  })

  describe('Initial State', () => {
    it('has correct initial state', () => {
      const dashboardStore = useDashboardStore()
      
      expect(dashboardStore.metrics).toBeNull()
      expect(dashboardStore.roleSpecificData).toBeNull()
      expect(dashboardStore.recentActivity).toEqual([])
      expect(dashboardStore.systemHealth).toBeNull()
      expect(dashboardStore.isLoading).toBe(false)
      expect(dashboardStore.error).toBeNull()
      expect(dashboardStore.lastUpdated).toBeNull()
    })
  })

  describe('Data Loading', () => {
    it('loads dashboard metrics successfully', async () => {
      const dashboardStore = useDashboardStore()
      const mockMetrics = createMockDashboardMetrics()
      
      const { getDashboardMetrics } = await import('@/services/dashboardApiService')
      vi.mocked(getDashboardMetrics).mockResolvedValue(mockMetrics)
      
      await dashboardStore.loadDashboardMetrics()
      
      expect(dashboardStore.metrics).toEqual(mockMetrics)
      expect(dashboardStore.isLoading).toBe(false)
      expect(dashboardStore.error).toBeNull()
      expect(dashboardStore.lastUpdated).toBeInstanceOf(Date)
    })

    it('handles dashboard metrics loading failure', async () => {
      const dashboardStore = useDashboardStore()
      const errorMessage = 'Failed to load metrics'
      
      const { getDashboardMetrics } = await import('@/services/dashboardApiService')
      vi.mocked(getDashboardMetrics).mockRejectedValue(new Error(errorMessage))
      
      await dashboardStore.loadDashboardMetrics()
      
      expect(dashboardStore.metrics).toBeNull()
      expect(dashboardStore.error).toBe(errorMessage)
      expect(dashboardStore.isLoading).toBe(false)
    })

    it('loads role-specific data for super admin', async () => {
      const dashboardStore = useDashboardStore()
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.SUPER_ADMIN)
      
      const mockRoleData = createMockRoleSpecificData(UserRole.SUPER_ADMIN)
      
      const { getRoleSpecificData } = await import('@/services/dashboardApiService')
      vi.mocked(getRoleSpecificData).mockResolvedValue(mockRoleData)
      
      await dashboardStore.loadRoleSpecificData()
      
      expect(dashboardStore.roleSpecificData).toEqual(mockRoleData)
      expect(getRoleSpecificData).toHaveBeenCalledWith(UserRole.SUPER_ADMIN)
    })

    it('loads role-specific data for admin', async () => {
      const dashboardStore = useDashboardStore()
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.ADMIN)
      
      const mockRoleData = createMockRoleSpecificData(UserRole.ADMIN)
      
      const { getRoleSpecificData } = await import('@/services/dashboardApiService')
      vi.mocked(getRoleSpecificData).mockResolvedValue(mockRoleData)
      
      await dashboardStore.loadRoleSpecificData()
      
      expect(dashboardStore.roleSpecificData).toEqual(mockRoleData)
      expect(getRoleSpecificData).toHaveBeenCalledWith(UserRole.ADMIN)
    })

    it('loads role-specific data for media buyer', async () => {
      const dashboardStore = useDashboardStore()
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.MEDIA_BUYER)
      
      const mockRoleData = createMockRoleSpecificData(UserRole.MEDIA_BUYER)
      
      const { getRoleSpecificData } = await import('@/services/dashboardApiService')
      vi.mocked(getRoleSpecificData).mockResolvedValue(mockRoleData)
      
      await dashboardStore.loadRoleSpecificData()
      
      expect(dashboardStore.roleSpecificData).toEqual(mockRoleData)
      expect(getRoleSpecificData).toHaveBeenCalledWith(UserRole.MEDIA_BUYER)
    })

    it('loads recent activity', async () => {
      const dashboardStore = useDashboardStore()
      const mockActivity = [
        { id: 1, type: 'login', message: 'User logged in', timestamp: new Date() },
        { id: 2, type: 'campaign', message: 'Campaign created', timestamp: new Date() }
      ]
      
      const { getRecentActivity } = await import('@/services/dashboardApiService')
      vi.mocked(getRecentActivity).mockResolvedValue(mockActivity)
      
      await dashboardStore.loadRecentActivity()
      
      expect(dashboardStore.recentActivity).toEqual(mockActivity)
    })

    it('loads system health data', async () => {
      const dashboardStore = useDashboardStore()
      const mockSystemHealth = {
        status: 'healthy',
        uptime: '99.9%',
        responseTime: 120,
        activeUsers: 1250,
        systemLoad: 0.65
      }
      
      const { getSystemHealth } = await import('@/services/dashboardApiService')
      vi.mocked(getSystemHealth).mockResolvedValue(mockSystemHealth)
      
      await dashboardStore.loadSystemHealth()
      
      expect(dashboardStore.systemHealth).toEqual(mockSystemHealth)
    })
  })

  describe('Real-time Updates', () => {
    it('initializes WebSocket connection', async () => {
      const dashboardStore = useDashboardStore()
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.ADMIN)
      
      const { webSocketService } = await import('@/services/webSocketService')
      vi.mocked(webSocketService.connect).mockResolvedValue(undefined)
      vi.mocked(webSocketService.subscribe).mockReturnValue(undefined)
      
      await dashboardStore.initializeRealTimeUpdates()
      
      expect(webSocketService.connect).toHaveBeenCalled()
      expect(webSocketService.subscribe).toHaveBeenCalledWith('dashboard-updates', expect.any(Function))
    })

    it('handles real-time metric updates', async () => {
      const dashboardStore = useDashboardStore()
      const initialMetrics = createMockDashboardMetrics()
      dashboardStore.metrics = initialMetrics
      
      const updatedMetrics = {
        ...initialMetrics,
        totalRevenue: 150000
      }
      
      dashboardStore.handleRealTimeUpdate({
        type: 'metrics_update',
        data: updatedMetrics
      })
      
      expect(dashboardStore.metrics?.totalRevenue).toBe(150000)
      expect(dashboardStore.lastUpdated).toBeInstanceOf(Date)
    })

    it('handles real-time activity updates', () => {
      const dashboardStore = useDashboardStore()
      const newActivity = {
        id: '3',
        type: 'lead_generated',
        title: 'New Lead',
        description: 'New lead generated',
        timestamp: new Date()
      }
      
      dashboardStore.handleRealTimeUpdate({
        type: 'activity_update',
        data: newActivity
      })
      
      expect(dashboardStore.recentActivity).toHaveLength(1)
      expect(dashboardStore.recentActivity[0]).toEqual(newActivity)
    })

    it('handles real-time system health updates', () => {
      const dashboardStore = useDashboardStore()
      const updatedHealth = {
        status: 'warning',
        uptime: '99.8%',
        responseTime: 180,
        activeUsers: 1300,
        systemLoad: 0.85
      }
      
      dashboardStore.handleRealTimeUpdate({
        type: 'system_health_update',
        data: updatedHealth
      })
      
      expect(dashboardStore.systemHealth).toEqual(updatedHealth)
    })

    it('disconnects WebSocket on cleanup', async () => {
      const dashboardStore = useDashboardStore()
      
      const { webSocketService } = await import('@/services/webSocketService')
      vi.mocked(webSocketService.disconnect).mockReturnValue(undefined)
      
      dashboardStore.cleanup()
      
      expect(webSocketService.disconnect).toHaveBeenCalled()
    })
  })

  describe('Data Refresh', () => {
    it('refreshes all dashboard data', async () => {
      const dashboardStore = useDashboardStore()
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.ADMIN)
      
      const mockMetrics = createMockDashboardMetrics()
      const mockRoleData = createMockRoleSpecificData(UserRole.ADMIN)
      const mockActivity = [{ id: 1, type: 'test', message: 'Test', timestamp: new Date() }]
      const mockSystemHealth = { status: 'healthy', uptime: '99.9%' }
      
      const {
        getDashboardMetrics,
        getRoleSpecificData,
        getRecentActivity,
        getSystemHealth
      } = await import('@/services/dashboardApiService')
      
      vi.mocked(getDashboardMetrics).mockResolvedValue(mockMetrics)
      vi.mocked(getRoleSpecificData).mockResolvedValue(mockRoleData)
      vi.mocked(getRecentActivity).mockResolvedValue(mockActivity)
      vi.mocked(getSystemHealth).mockResolvedValue(mockSystemHealth)
      
      await dashboardStore.refreshAllData()
      
      expect(dashboardStore.metrics).toEqual(mockMetrics)
      expect(dashboardStore.roleSpecificData).toEqual(mockRoleData)
      expect(dashboardStore.recentActivity).toEqual(mockActivity)
      expect(dashboardStore.systemHealth).toEqual(mockSystemHealth)
    })

    it('handles partial refresh failure gracefully', async () => {
      const dashboardStore = useDashboardStore()
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.ADMIN)
      
      const mockMetrics = createMockDashboardMetrics()
      
      const {
        getDashboardMetrics,
        getRoleSpecificData,
        getRecentActivity,
        getSystemHealth
      } = await import('@/services/dashboardApiService')
      
      vi.mocked(getDashboardMetrics).mockResolvedValue(mockMetrics)
      vi.mocked(getRoleSpecificData).mockRejectedValue(new Error('Role data failed'))
      vi.mocked(getRecentActivity).mockResolvedValue([])
      vi.mocked(getSystemHealth).mockResolvedValue({ status: 'healthy' })
      
      await dashboardStore.refreshAllData()
      
      expect(dashboardStore.metrics).toEqual(mockMetrics)
      expect(dashboardStore.roleSpecificData).toBeNull()
      expect(dashboardStore.recentActivity).toEqual([])
      expect(dashboardStore.error).toBe('Role data failed')
    })
  })

  describe('Computed Properties', () => {
    it('calculates performance trends correctly', () => {
      const dashboardStore = useDashboardStore()
      const mockMetrics = createMockDashboardMetrics()
      mockMetrics.performanceTrends = {
        revenue: { current: 120000, previous: 100000, change: 20 },
        leads: { current: 850, previous: 800, change: 6.25 },
        conversion: { current: 3.2, previous: 2.8, change: 14.3 }
      }
      dashboardStore.metrics = mockMetrics
      
      expect(dashboardStore.revenueGrowth).toBe(20)
      expect(dashboardStore.leadGrowth).toBe(6.25)
      expect(dashboardStore.conversionGrowth).toBe(14.3)
    })

    it('returns zero growth when no metrics available', () => {
      const dashboardStore = useDashboardStore()
      dashboardStore.metrics = null
      
      expect(dashboardStore.revenueGrowth).toBe(0)
      expect(dashboardStore.leadGrowth).toBe(0)
      expect(dashboardStore.conversionGrowth).toBe(0)
    })

    it('identifies critical alerts correctly', () => {
      const dashboardStore = useDashboardStore()
      dashboardStore.systemHealth = {
        status: 'critical',
        uptime: '95.2%',
        responseTime: 500,
        activeUsers: 2000,
        systemLoad: 0.95
      }
      
      expect(dashboardStore.hasCriticalAlerts).toBe(true)
    })

    it('returns false for critical alerts when system is healthy', () => {
      const dashboardStore = useDashboardStore()
      dashboardStore.systemHealth = {
        status: 'healthy',
        uptime: '99.9%',
        responseTime: 120,
        activeUsers: 1200,
        systemLoad: 0.65
      }
      
      expect(dashboardStore.hasCriticalAlerts).toBe(false)
    })
  })

  describe('Error Handling', () => {
    it('clears error on successful data load', async () => {
      const dashboardStore = useDashboardStore()
      dashboardStore.error = 'Previous error'
      
      const { getDashboardMetrics } = await import('@/services/dashboardApiService')
      vi.mocked(getDashboardMetrics).mockResolvedValue(createMockDashboardMetrics())
      
      await dashboardStore.loadDashboardMetrics()
      
      expect(dashboardStore.error).toBeNull()
    })

    it('preserves existing data on partial failure', async () => {
      const dashboardStore = useDashboardStore()
      const existingMetrics = createMockDashboardMetrics()
      dashboardStore.metrics = existingMetrics
      
      const { getRecentActivity } = await import('@/services/dashboardApiService')
      vi.mocked(getRecentActivity).mockRejectedValue(new Error('Activity load failed'))
      
      await dashboardStore.loadRecentActivity()
      
      expect(dashboardStore.metrics).toEqual(existingMetrics)
      expect(dashboardStore.error).toBe('Activity load failed')
    })
  })

  describe('Loading States', () => {
    it('sets loading state during data fetch', async () => {
      const dashboardStore = useDashboardStore()
      
      const { getDashboardMetrics } = await import('@/services/dashboardApiService')
      let resolvePromise: (value: any) => void
      const promise = new Promise(resolve => {
        resolvePromise = resolve
      })
      vi.mocked(getDashboardMetrics).mockReturnValue(promise)
      
      const loadPromise = dashboardStore.loadDashboardMetrics()
      
      expect(dashboardStore.isLoading).toBe(true)
      
      resolvePromise!(createMockDashboardMetrics())
      await loadPromise
      
      expect(dashboardStore.isLoading).toBe(false)
    })
  })
})



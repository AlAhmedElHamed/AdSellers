import { describe, it, expect, vi, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import SuperAdminDashboard from './SuperAdminDashboard.vue'
import { mountComponent, createMockUser, mockDashboardApiService, mockAuthStore } from '@/test/utils'
import { UserRole } from '@/types/auth'
import { useAuthStore } from '@/stores/auth'
import { useDashboardData } from '@/composables/useDashboardData'

// Mock the composables and stores
vi.mock('@/stores/auth')
vi.mock('@/composables/useDashboardData')
vi.mock('@/services/dashboardApiService', () => ({
  default: mockDashboardApiService
}))

describe('SuperAdminDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    
    // Mock useAuthStore
    vi.mocked(useAuthStore).mockReturnValue({
      ...mockAuthStore,
      user: createMockUser(UserRole.SUPER_ADMIN)
    } as any)
    
    // Mock useDashboardData
    vi.mocked(useDashboardData).mockReturnValue({
      isLoading: ref(false),
      metrics: ref({
        totalRevenue: 125000,
        totalUsers: 1247,
        systemHealth: 98,
        activeTeams: 89
      }),
      roleSpecificData: ref({
        systemHealth: { uptime: 0.99, cpu: 45, memory: 62, disk: 78 },
        teamPerformance: [
          { teamId: 'team-1', revenue: 50000, leads: 500 },
          { teamId: 'team-2', revenue: 75000, leads: 750 }
        ],
        userActivity: [
          { id: '1', action: 'login', timestamp: new Date().toISOString() },
          { id: '2', action: 'view_dashboard', timestamp: new Date().toISOString() }
        ]
      }),
      recentActivity: ref([
        { id: '1', type: 'system_alert', description: 'System maintenance completed', timestamp: new Date().toISOString() }
      ]),
      notifications: ref([
        { id: '1', type: 'critical', title: 'System Alert', message: 'High CPU usage detected', read: false }
      ]),
      refreshData: vi.fn(),
      exportData: vi.fn()
    } as any)
  })

  it('renders correctly with super admin user', () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    
    expect(wrapper.find('h1').text()).toBe('Super Admin Dashboard')
    expect(wrapper.find('p').text()).toContain('System-wide administration and monitoring')
  })

  it('displays correct dashboard metrics for super admin', async () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    await nextTick()

    // Check if dashboard cards are rendered with correct values
    const dashboardCards = wrapper.findAllComponents({ name: 'DashboardCard' })
    expect(dashboardCards).toHaveLength(4)

    // Verify total users card
    const usersCard = dashboardCards.find(card => 
      card.props('title') === 'Total Users'
    )
    expect(usersCard).toBeTruthy()
    expect(usersCard?.props('color')).toBe('blue')

    // Verify active teams card
    const teamsCard = dashboardCards.find(card => 
      card.props('title') === 'Active Teams'
    )
    expect(teamsCard).toBeTruthy()
    expect(teamsCard?.props('color')).toBe('green')

    // Verify system health card
    const healthCard = dashboardCards.find(card => 
      card.props('title') === 'System Health'
    )
    expect(healthCard).toBeTruthy()
    expect(healthCard?.props('color')).toBe('red')

    // Verify revenue card
    const revenueCard = dashboardCards.find(card => 
      card.props('title') === 'Revenue'
    )
    expect(revenueCard).toBeTruthy()
    expect(revenueCard?.props('color')).toBe('purple')
  })

  it('calculates system metrics correctly', async () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    await nextTick()
    
    const vm = wrapper.vm as any
    
    // Verify stats calculation from API data
    expect(vm.stats.totalUsers).toBe(2) // Length of userActivity array
    expect(vm.stats.activeTeams).toBe(2) // Length of teamPerformance array
    expect(vm.stats.systemHealth).toBe(99) // Math.round(0.99 * 100)
    expect(vm.stats.totalRevenue).toBe(125000)
  })

  it('shows loading state correctly', () => {
    // Mock loading state
    vi.mocked(useDashboardData).mockReturnValue({
      isLoading: ref(true),
      metrics: ref(null),
      roleSpecificData: ref(null),
      recentActivity: ref([]),
      notifications: ref([]),
      refreshData: vi.fn(),
      exportData: vi.fn()
    } as any)

    const wrapper = mountComponent(SuperAdminDashboard)
    
    // Check if loading state is passed to dashboard cards
    const dashboardCards = wrapper.findAllComponents({ name: 'DashboardCard' })
    dashboardCards.forEach(card => {
      expect(card.props('loading')).toBe(true)
    })
  })

  it('initializes dashboard data with correct configuration', () => {
    mountComponent(SuperAdminDashboard)

    // Verify useDashboardData was called with super admin configuration
    expect(useDashboardData).toHaveBeenCalledWith({
      enableRealtime: true,
      autoRefresh: true,
      refreshInterval: 30000
    })
  })

  it('formats currency correctly', () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    const vm = wrapper.vm as any
    
    expect(vm.formatCurrency(125000)).toBe('$125,000')
    expect(vm.formatCurrency(1234.56)).toBe('$1,235')
    expect(vm.formatCurrency(0)).toBe('$0')
  })

  it('handles null metrics gracefully', () => {
    // Mock null metrics
    vi.mocked(useDashboardData).mockReturnValue({
      isLoading: ref(false),
      metrics: ref(null),
      roleSpecificData: ref(null),
      recentActivity: ref([]),
      notifications: ref([]),
      refreshData: vi.fn(),
      exportData: vi.fn()
    } as any)

    const wrapper = mountComponent(SuperAdminDashboard)
    
    // Should show default values when metrics are null
    const vm = wrapper.vm as any
    expect(vm.stats.totalUsers).toBe(0)
    expect(vm.stats.activeTeams).toBe(0)
    expect(vm.stats.systemHealth).toBe(0)
    expect(vm.stats.totalRevenue).toBe(0)
  })

  it('renders system administration widget components', () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    
    // Check if main widget components are rendered
    expect(wrapper.findComponent({ name: 'SystemHealthCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'RecentActivitiesCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'UserManagementCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'FinancialOverviewCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'SecurityAlertsCard' })).toBeTruthy()
  })

  it('has correct responsive grid layout for super admin', () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    
    // Check main container classes
    expect(wrapper.find('.super-admin-dashboard').exists()).toBe(true)
    
    // Check stats grid
    const statsGrid = wrapper.find('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-4')
    expect(statsGrid.exists()).toBe(true)
    
    // Check main content grid
    const contentGrid = wrapper.find('.grid.grid-cols-1.lg\\:grid-cols-2.xl\\:grid-cols-3')
    expect(contentGrid.exists()).toBe(true)
    
    // Check system health monitor spans 2 columns
    const systemHealth = wrapper.find('.lg\\:col-span-2')
    expect(systemHealth.exists()).toBe(true)
  })

  it('displays system health percentage correctly', async () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    await nextTick()
    
    // Find system health card
    const healthCard = wrapper.findAllComponents({ name: 'DashboardCard' })
      .find(card => card.props('title') === 'System Health')
    
    expect(healthCard?.props('value')).toBe('99%')
  })

  it('handles system health data correctly', async () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    await nextTick()
    
    const vm = wrapper.vm as any
    
    // Verify system health calculation
    const systemHealthData = {
      systemHealth: { uptime: 0.95 }
    }
    
    // Mock different uptime value
    vi.mocked(useDashboardData).mockReturnValue({
      isLoading: ref(false),
      metrics: ref({ totalRevenue: 125000 }),
      roleSpecificData: ref(systemHealthData),
      recentActivity: ref([]),
      notifications: ref([]),
      refreshData: vi.fn(),
      exportData: vi.fn()
    } as any)
    
    // Re-mount to get updated data
    const newWrapper = mountComponent(SuperAdminDashboard)
    await nextTick()
    
    const newVm = newWrapper.vm as any
    expect(newVm.stats.systemHealth).toBe(95) // Math.round(0.95 * 100)
  })

  it('maintains proper accessibility attributes', () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    
    // Check heading hierarchy
    const mainHeading = wrapper.find('h1')
    expect(mainHeading.exists()).toBe(true)
    expect(mainHeading.text()).toBe('Super Admin Dashboard')
    
    // Check if dashboard has proper structure
    const dashboard = wrapper.find('.super-admin-dashboard')
    expect(dashboard.exists()).toBe(true)
  })

  it('handles real-time updates for system monitoring', () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    
    // Verify that real-time updates are enabled for system monitoring
    expect(useDashboardData).toHaveBeenCalledWith(
      expect.objectContaining({
        enableRealtime: true,
        autoRefresh: true,
        refreshInterval: 30000
      })
    )
  })

  it('processes team performance data correctly', async () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    await nextTick()
    
    const vm = wrapper.vm as any
    
    // Verify that team performance data is being processed
    expect(vm.stats.activeTeams).toBe(2) // Based on teamPerformance array length
  })

  it('processes user activity data correctly', async () => {
    const wrapper = mountComponent(SuperAdminDashboard)
    await nextTick()
    
    const vm = wrapper.vm as any
    
    // Verify that user activity data is being processed
    expect(vm.stats.totalUsers).toBe(2) // Based on userActivity array length
  })
})

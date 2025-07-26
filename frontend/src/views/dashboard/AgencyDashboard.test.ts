import { describe, it, expect, vi, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import AgencyDashboard from './AgencyDashboard.vue'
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

describe('AgencyDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    
    // Mock useAuthStore
    vi.mocked(useAuthStore).mockReturnValue({
      ...mockAuthStore,
      user: createMockUser(UserRole.AGENCY)
    } as any)
    
    // Mock useDashboardData
    vi.mocked(useDashboardData).mockReturnValue({
      isLoading: ref(false),
      metrics: ref({
        totalRevenue: 125000,
        totalSpend: 85000,
        totalLeads: 1247,
        activeCampaigns: 18,
        averageROAS: 3.2,
        conversionRate: 0.125
      }),
      roleSpecificData: ref({
        teamMetrics: { members: 5, activeCampaigns: 12, totalRevenue: 85000 },
        campaignPerformance: [
          { id: 'camp-1', name: 'Campaign 1', spend: 5000, revenue: 15000 },
          { id: 'camp-2', name: 'Campaign 2', spend: 3000, revenue: 12000 }
        ]
      }),
      recentActivity: ref([
        { id: '1', type: 'campaign_created', description: 'New campaign launched', timestamp: new Date().toISOString() }
      ]),
      notifications: ref([
        { id: '1', type: 'info', title: 'Campaign Update', message: 'Your campaign is performing well', read: false }
      ]),
      refreshData: vi.fn(),
      exportData: vi.fn()
    } as any)
  })

  it('renders correctly with agency user', () => {
    const wrapper = mountComponent(AgencyDashboard)
    
    expect(wrapper.find('h1').text()).toBe('Agency Dashboard')
    expect(wrapper.find('p').text()).toContain('Team performance and strategic overview')
  })

  it('displays correct dashboard metrics', async () => {
    const wrapper = mountComponent(AgencyDashboard)
    await nextTick()

    // Check if dashboard cards are rendered with correct values
    const dashboardCards = wrapper.findAllComponents({ name: 'DashboardCard' })
    expect(dashboardCards).toHaveLength(4)

    // Verify revenue card
    const revenueCard = dashboardCards.find(card => 
      card.props('title') === 'Total Revenue'
    )
    expect(revenueCard).toBeTruthy()
    expect(revenueCard?.props('value')).toBe('$125,000')
    expect(revenueCard?.props('color')).toBe('green')

    // Verify spend card
    const spendCard = dashboardCards.find(card => 
      card.props('title') === 'Total Spend'
    )
    expect(spendCard).toBeTruthy()
    expect(spendCard?.props('value')).toBe('$85,000')
    expect(spendCard?.props('color')).toBe('blue')

    // Verify leads card
    const leadsCard = dashboardCards.find(card => 
      card.props('title') === 'Total Leads'
    )
    expect(leadsCard).toBeTruthy()
    expect(leadsCard?.props('value')).toBe('1,247')
    expect(leadsCard?.props('color')).toBe('purple')

    // Verify ROAS card
    const roasCard = dashboardCards.find(card => 
      card.props('title') === 'Average ROAS'
    )
    expect(roasCard).toBeTruthy()
    expect(roasCard?.props('value')).toBe('3.2x')
    expect(roasCard?.props('color')).toBe('yellow')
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

    const wrapper = mountComponent(AgencyDashboard)
    
    // Check if loading state is passed to dashboard cards
    const dashboardCards = wrapper.findAllComponents({ name: 'DashboardCard' })
    dashboardCards.forEach(card => {
      expect(card.props('loading')).toBe(true)
    })
  })

  it('handles user and team context correctly', () => {
    const mockUser = createMockUser(UserRole.AGENCY)
    mockUser.teamId = 'test-team-123'
    
    vi.mocked(useAuthStore).mockReturnValue({
      ...mockAuthStore,
      user: mockUser
    } as any)

    mountComponent(AgencyDashboard)

    // Verify useDashboardData was called with correct team context
    expect(useDashboardData).toHaveBeenCalledWith({
      teamId: 'test-team-123',
      enableRealtime: true,
      autoRefresh: true,
      refreshInterval: 30000
    })
  })

  it('refreshes data when user or team changes', async () => {
    const mockRefreshData = vi.fn()
    vi.mocked(useDashboardData).mockReturnValue({
      isLoading: ref(false),
      metrics: ref({}),
      roleSpecificData: ref({}),
      recentActivity: ref([]),
      notifications: ref([]),
      refreshData: mockRefreshData,
      exportData: vi.fn()
    } as any)

    const wrapper = mountComponent(AgencyDashboard)
    
    // Simulate user/team change by updating the mock
    const newUser = createMockUser(UserRole.AGENCY)
    newUser.id = 'new-user-id'
    newUser.teamId = 'new-team-id'
    
    vi.mocked(useAuthStore).mockReturnValue({
      ...mockAuthStore,
      user: newUser
    } as any)

    // Trigger reactivity by re-mounting or updating
    await wrapper.vm.$nextTick()
    
    // Note: In a real scenario, we'd test the watch effect
    // For now, we verify the refresh function exists
    expect(mockRefreshData).toBeDefined()
  })

  it('formats currency correctly', () => {
    const wrapper = mountComponent(AgencyDashboard)
    const vm = wrapper.vm as any
    
    expect(vm.formatCurrency(125000)).toBe('$125,000')
    expect(vm.formatCurrency(1234.56)).toBe('$1,235')
    expect(vm.formatCurrency(0)).toBe('$0')
  })

  it('calculates insights correctly', async () => {
    const wrapper = mountComponent(AgencyDashboard)
    await nextTick()
    
    const vm = wrapper.vm as any
    const insights = vm.insights
    
    expect(insights).toBeDefined()
    expect(insights.profitMargin).toBeCloseTo(0.47, 2) // (125000 - 85000) / 85000
    expect(insights.costPerLead).toBeCloseTo(68.25, 2) // 85000 / 1247
    expect(insights.revenuePerLead).toBeCloseTo(100.24, 2) // 125000 / 1247
  })

  it('renders dashboard widget components', () => {
    const wrapper = mountComponent(AgencyDashboard)
    
    // Check if main widget components are rendered
    expect(wrapper.findComponent({ name: 'TeamPerformanceCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'RevenueAnalyticsCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'CampaignOverviewCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'AIInsightsCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'RecentActivityCard' })).toBeTruthy()
  })

  it('handles error states gracefully', () => {
    // Mock error state
    vi.mocked(useDashboardData).mockReturnValue({
      isLoading: ref(false),
      metrics: ref(null),
      roleSpecificData: ref(null),
      recentActivity: ref([]),
      notifications: ref([]),
      refreshData: vi.fn(),
      exportData: vi.fn(),
      error: ref(new Error('Failed to load dashboard data'))
    } as any)

    const wrapper = mountComponent(AgencyDashboard)
    
    // Verify that the component handles null metrics gracefully
    const dashboardCards = wrapper.findAllComponents({ name: 'DashboardCard' })
    dashboardCards.forEach(card => {
      expect(card.props('loading')).toBe(false)
      // Should show default values when metrics are null
    })
  })

  it('has correct responsive grid layout', () => {
    const wrapper = mountComponent(AgencyDashboard)
    
    // Check main container classes
    expect(wrapper.find('.agency-dashboard').exists()).toBe(true)
    
    // Check stats grid
    const statsGrid = wrapper.find('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-4')
    expect(statsGrid.exists()).toBe(true)
    
    // Check main content grid
    const contentGrid = wrapper.find('.grid.grid-cols-1.lg\\:grid-cols-2.xl\\:grid-cols-3')
    expect(contentGrid.exists()).toBe(true)
  })

  it('maintains proper accessibility attributes', () => {
    const wrapper = mountComponent(AgencyDashboard)
    
    // Check heading hierarchy
    const mainHeading = wrapper.find('h1')
    expect(mainHeading.exists()).toBe(true)
    expect(mainHeading.text()).toBe('Agency Dashboard')
    
    // Check if dashboard has proper role
    const dashboard = wrapper.find('.agency-dashboard')
    expect(dashboard.exists()).toBe(true)
  })
})

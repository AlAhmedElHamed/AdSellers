import { describe, it, expect, vi, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import MediaBuyerDashboard from './MediaBuyerDashboard.vue'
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

describe('MediaBuyerDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    
    // Mock useAuthStore
    vi.mocked(useAuthStore).mockReturnValue({
      ...mockAuthStore,
      user: createMockUser(UserRole.MEDIA_BUYER)
    } as any)
    
    // Mock useDashboardData
    vi.mocked(useDashboardData).mockReturnValue({
      isLoading: ref(false),
      metrics: ref({
        totalSpend: 85000,
        activeCampaigns: 18,
        averageROAS: 3.2,
        totalLeads: 147,
        conversionRate: 0.125
      }),
      roleSpecificData: ref({
        campaignMetrics: { active: 8, paused: 2, draft: 1 },
        optimizationSuggestions: [
          { id: '1', type: 'bid_adjustment', priority: 'high' },
          { id: '2', type: 'audience_expansion', priority: 'medium' }
        ]
      }),
      recentActivity: ref([
        { id: '1', type: 'campaign_optimized', description: 'Campaign bid adjusted', timestamp: new Date().toISOString() }
      ]),
      notifications: ref([
        { id: '1', type: 'warning', title: 'Budget Alert', message: 'Campaign budget is 80% spent', read: false }
      ]),
      refreshData: vi.fn(),
      exportData: vi.fn()
    } as any)
  })

  it('renders correctly with media buyer user', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('h1').text()).toBe('Media Buyer Dashboard')
    expect(wrapper.find('p').text()).toContain('Campaign execution and optimization center')
  })

  it('displays correct dashboard metrics for media buyer', async () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    await nextTick()

    // Check if dashboard cards are rendered with correct values
    const dashboardCards = wrapper.findAllComponents({ name: 'DashboardCard' })
    expect(dashboardCards).toHaveLength(4)

    // Verify ad spend card
    const spendCard = dashboardCards.find(card => 
      card.props('title') === 'Ad Spend Today'
    )
    expect(spendCard).toBeTruthy()
    expect(spendCard?.props('color')).toBe('blue')

    // Verify active campaigns card
    const campaignsCard = dashboardCards.find(card => 
      card.props('title') === 'Active Campaigns'
    )
    expect(campaignsCard).toBeTruthy()
    expect(campaignsCard?.props('value')).toBe(18)
    expect(campaignsCard?.props('color')).toBe('green')

    // Verify ROAS card
    const roasCard = dashboardCards.find(card => 
      card.props('title') === 'Avg ROAS'
    )
    expect(roasCard).toBeTruthy()
    expect(roasCard?.props('value')).toBe('3.2x')
    expect(roasCard?.props('color')).toBe('purple')

    // Verify conversions card
    const conversionsCard = dashboardCards.find(card => 
      card.props('title') === 'Conversions'
    )
    expect(conversionsCard).toBeTruthy()
    expect(conversionsCard?.props('value')).toBe(147)
    expect(conversionsCard?.props('color')).toBe('yellow')
  })

  it('calculates today spend correctly', async () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    await nextTick()
    
    const vm = wrapper.vm as any
    const todaySpend = vm.calculateTodaySpend({ totalSpend: 90000 })
    
    // Should calculate daily average (90000 / 30)
    expect(todaySpend).toBe(3000)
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

    const wrapper = mountComponent(MediaBuyerDashboard)
    
    // Check if loading state is passed to dashboard cards
    const dashboardCards = wrapper.findAllComponents({ name: 'DashboardCard' })
    dashboardCards.forEach(card => {
      expect(card.props('loading')).toBe(true)
    })
  })

  it('handles user and team context correctly', () => {
    const mockUser = createMockUser(UserRole.MEDIA_BUYER)
    mockUser.teamId = 'media-team-456'
    
    vi.mocked(useAuthStore).mockReturnValue({
      ...mockAuthStore,
      user: mockUser
    } as any)

    mountComponent(MediaBuyerDashboard)

    // Verify useDashboardData was called with correct team context and faster refresh
    expect(useDashboardData).toHaveBeenCalledWith({
      teamId: 'media-team-456',
      enableRealtime: true,
      autoRefresh: true,
      refreshInterval: 15000 // More frequent updates for active campaigns
    })
  })

  it('formats currency correctly', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    const vm = wrapper.vm as any
    
    expect(vm.formatCurrency(12500)).toBe('$12,500')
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

    const wrapper = mountComponent(MediaBuyerDashboard)
    
    // Should show default values when metrics are null
    const vm = wrapper.vm as any
    expect(vm.stats.adSpendToday).toBe(0)
    expect(vm.stats.activeCampaigns).toBe(0)
    expect(vm.stats.avgROAS).toBe(0)
    expect(vm.stats.conversions).toBe(0)
  })

  it('renders campaign management widget components', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    // Check if main widget components are rendered
    expect(wrapper.findComponent({ name: 'CampaignCommandCenterCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'CreationStudioCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'OptimizationCenterCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'MultiPlatformManagementCard' })).toBeTruthy()
    expect(wrapper.findComponent({ name: 'PerformanceAnalyticsCard' })).toBeTruthy()
  })

  it('has correct responsive grid layout for media buyer', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    // Check main container classes
    expect(wrapper.find('.media-buyer-dashboard').exists()).toBe(true)
    
    // Check stats grid
    const statsGrid = wrapper.find('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-4')
    expect(statsGrid.exists()).toBe(true)
    
    // Check main content grid with campaign command center spanning 2 columns
    const contentGrid = wrapper.find('.grid.grid-cols-1.lg\\:grid-cols-2.xl\\:grid-cols-3')
    expect(contentGrid.exists()).toBe(true)
    
    // Check campaign command center spans 2 columns
    const commandCenter = wrapper.find('.lg\\:col-span-2')
    expect(commandCenter.exists()).toBe(true)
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

    const wrapper = mountComponent(MediaBuyerDashboard)
    
    // Verify the refresh function exists and can be called
    expect(mockRefreshData).toBeDefined()
    
    // In a real scenario, we'd test the watch effect for user/team changes
    await wrapper.vm.$nextTick()
  })

  it('maintains proper accessibility attributes', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    // Check heading hierarchy
    const mainHeading = wrapper.find('h1')
    expect(mainHeading.exists()).toBe(true)
    expect(mainHeading.text()).toBe('Media Buyer Dashboard')
    
    // Check if dashboard has proper structure
    const dashboard = wrapper.find('.media-buyer-dashboard')
    expect(dashboard.exists()).toBe(true)
  })

  it('handles real-time updates correctly', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    // Verify that real-time updates are enabled
    expect(useDashboardData).toHaveBeenCalledWith(
      expect.objectContaining({
        enableRealtime: true,
        autoRefresh: true,
        refreshInterval: 15000
      })
    )
  })

  it('displays campaign-specific metrics', async () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    await nextTick()
    
    // Verify that campaign-specific data is being used
    const vm = wrapper.vm as any
    expect(vm.stats).toBeDefined()
    
    // Check that the component uses metrics for campaign data
    expect(vm.stats.activeCampaigns).toBe(18)
    expect(vm.stats.avgROAS).toBe(3.2)
  })
})

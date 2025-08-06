import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mountComponent, createMockUser, createMockDashboardMetrics, mockAuthStore } from '@/test/utils'
import MediaBuyerDashboard from '../MediaBuyerDashboard.vue'
import { UserRole } from '@/types/auth'
import { useAuthStore } from '@/stores/auth'
import { useAccessControl } from '@/composables/useAccessControl'
import { useDashboardStore } from '@/stores/dashboard'

// Mock the stores and composables
vi.mock('@/stores/auth')
vi.mock('@/stores/dashboard')
vi.mock('@/composables/useAccessControl')
vi.mock('@/services/dashboardApiService')

const mockUseAuthStore = vi.mocked(useAuthStore)
const mockUseAccessControl = vi.mocked(useAccessControl)
const mockUseDashboardStore = vi.mocked(useDashboardStore)

describe('MediaBuyerDashboard', () => {
  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks()
    
    // Mock auth store
    mockUseAuthStore.mockReturnValue({
      ...mockAuthStore,
      user: createMockUser(UserRole.MEDIA_BUYER)
    } as any)
    
    // Mock access control
    mockUseAccessControl.mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasRole: vi.fn().mockReturnValue(true),
      canAccess: vi.fn().mockReturnValue(true),
      getUserRole: vi.fn().mockReturnValue(UserRole.MEDIA_BUYER)
    } as any)
    
    // Mock dashboard store
    mockUseDashboardStore.mockReturnValue({
      metrics: createMockDashboardMetrics(),
      isLoading: false,
      error: null,
      fetchMetrics: vi.fn(),
      refreshData: vi.fn()
    } as any)
  })

  it('renders correctly for media buyer user', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('[data-testid="media-buyer-dashboard"]').exists()).toBe(true)
  })

  it('displays campaign performance metrics', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="campaign-metrics"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="total-spend"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="total-revenue"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="roas-metric"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="conversion-rate"]').exists()).toBe(true)
  })

  it('displays active campaigns widget', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="active-campaigns-widget"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="campaign-count"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="campaign-list"]').exists()).toBe(true)
  })

  it('displays lead tracking widget', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="lead-tracking-widget"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="total-leads"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="cost-per-lead"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="lead-quality-score"]').exists()).toBe(true)
  })

  it('displays budget management widget', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="budget-management-widget"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="daily-budget"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="budget-utilization"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="remaining-budget"]').exists()).toBe(true)
  })

  it('displays performance charts', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="performance-charts"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="spend-chart"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="conversion-chart"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="roas-trend-chart"]').exists()).toBe(true)
  })

  it('displays quick action buttons', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="quick-actions"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="create-campaign-btn"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="create-ad-btn"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="view-leads-btn"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="optimize-campaigns-btn"]').exists()).toBe(true)
  })

  it('handles campaign creation', async () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    const createCampaignBtn = wrapper.find('[data-testid="create-campaign-btn"]')
    await createCampaignBtn.trigger('click')
    
    // Should emit campaign creation event or navigate
    expect(wrapper.emitted('create-campaign')).toBeTruthy()
  })

  it('handles ad creation', async () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    const createAdBtn = wrapper.find('[data-testid="create-ad-btn"]')
    await createAdBtn.trigger('click')
    
    // Should emit ad creation event or navigate
    expect(wrapper.emitted('create-ad')).toBeTruthy()
  })

  it('displays real-time alerts', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="real-time-alerts"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="budget-alerts"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="performance-alerts"]').exists()).toBe(true)
  })

  it('handles data refresh', async () => {
    const mockRefreshData = vi.fn()
    mockUseDashboardStore.mockReturnValue({
      metrics: createMockDashboardMetrics(),
      isLoading: false,
      error: null,
      fetchMetrics: vi.fn(),
      refreshData: mockRefreshData
    } as any)
    
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    const refreshBtn = wrapper.find('[data-testid="refresh-data-btn"]')
    await refreshBtn.trigger('click')
    
    expect(mockRefreshData).toHaveBeenCalled()
  })

  it('displays loading state correctly', () => {
    mockUseDashboardStore.mockReturnValue({
      metrics: null,
      isLoading: true,
      error: null,
      fetchMetrics: vi.fn(),
      refreshData: vi.fn()
    } as any)
    
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="loading-spinner"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="dashboard-skeleton"]').exists()).toBe(true)
  })

  it('displays error state correctly', () => {
    mockUseDashboardStore.mockReturnValue({
      metrics: null,
      isLoading: false,
      error: 'Failed to load dashboard data',
      fetchMetrics: vi.fn(),
      refreshData: vi.fn()
    } as any)
    
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="error-message"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="retry-button"]').exists()).toBe(true)
  })

  it('handles campaign status changes', async () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    const pauseCampaignBtn = wrapper.find('[data-testid="pause-campaign-btn"]')
    if (pauseCampaignBtn.exists()) {
      await pauseCampaignBtn.trigger('click')
      
      // Should emit campaign status change event
      expect(wrapper.emitted('campaign-status-change')).toBeTruthy()
    }
  })

  it('displays campaign performance trends', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="performance-trends"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="trend-indicators"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="growth-metrics"]').exists()).toBe(true)
  })

  it('handles budget adjustments', async () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    const adjustBudgetBtn = wrapper.find('[data-testid="adjust-budget-btn"]')
    if (adjustBudgetBtn.exists()) {
      await adjustBudgetBtn.trigger('click')
      
      // Should show budget adjustment modal
      expect(wrapper.find('[data-testid="budget-adjustment-modal"]').exists()).toBe(true)
    }
  })

  it('displays platform-specific metrics', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="platform-metrics"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="facebook-metrics"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="google-metrics"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="tiktok-metrics"]').exists()).toBe(true)
  })

  it('handles responsive layout', async () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    // Simulate mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375
    })
    
    window.dispatchEvent(new Event('resize'))
    await wrapper.vm.$nextTick()
    
    // Should adapt layout for mobile
    expect(wrapper.find('[data-testid="mobile-dashboard-layout"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="mobile-quick-actions"]').exists()).toBe(true)
  })

  it('displays recent activity feed', () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    expect(wrapper.find('[data-testid="recent-activity"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="activity-feed"]').exists()).toBe(true)
  })

  it('handles notification preferences', async () => {
    const wrapper = mountComponent(MediaBuyerDashboard)
    
    const notificationSettings = wrapper.find('[data-testid="notification-settings"]')
    if (notificationSettings.exists()) {
      await notificationSettings.trigger('click')
      
      // Should show notification preferences modal
      expect(wrapper.find('[data-testid="notification-preferences-modal"]').exists()).toBe(true)
    }
  })
})



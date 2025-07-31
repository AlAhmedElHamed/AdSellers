import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mountComponent, createMockUser, mockAuthStore } from '@/test/utils'
import MediaBuyerLayout from '../MediaBuyerLayout.vue'
import { UserRole } from '@/types/auth'
import { useAuthStore } from '@/stores/auth'
import { useAccessControl } from '@/composables/useAccessControl'

// Mock the stores and composables
vi.mock('@/stores/auth')
vi.mock('@/composables/useAccessControl')
vi.mock('@/composables/useRoleNavigation')

const mockUseAuthStore = vi.mocked(useAuthStore)
const mockUseAccessControl = vi.mocked(useAccessControl)

describe('MediaBuyerLayout', () => {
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
  })

  it('renders correctly for media buyer user', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('[data-testid="media-buyer-layout"]').exists()).toBe(true)
  })

  it('displays media buyer header', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    expect(wrapper.find('[data-testid="media-buyer-header"]').exists()).toBe(true)
  })

  it('displays media buyer sidebar', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    expect(wrapper.find('[data-testid="media-buyer-sidebar"]').exists()).toBe(true)
  })

  it('displays main content area', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    expect(wrapper.find('[data-testid="main-content"]').exists()).toBe(true)
  })

  it('displays media buyer footer', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    expect(wrapper.find('[data-testid="media-buyer-footer"]').exists()).toBe(true)
  })

  it('applies correct CSS classes for media buyer theme', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    const layoutElement = wrapper.find('[data-testid="media-buyer-layout"]')
    expect(layoutElement.classes()).toContain('media-buyer-layout')
  })

  it('handles sidebar toggle correctly', async () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    const toggleButton = wrapper.find('[data-testid="sidebar-toggle"]')
    if (toggleButton.exists()) {
      await toggleButton.trigger('click')
      
      // Check if sidebar state changed
      expect(wrapper.find('[data-testid="media-buyer-sidebar"]').classes()).toContain('collapsed')
    }
  })

  it('renders slot content correctly', () => {
    const slotContent = '<div data-testid="slot-content">Media Buyer Content</div>'
    const wrapper = mountComponent(MediaBuyerLayout, {
      slots: {
        default: slotContent
      }
    })
    
    expect(wrapper.find('[data-testid="slot-content"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="slot-content"]').text()).toBe('Media Buyer Content')
  })

  it('checks user permissions on mount', () => {
    const mockHasRole = vi.fn().mockReturnValue(true)
    mockUseAccessControl.mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasRole: mockHasRole,
      canAccess: vi.fn().mockReturnValue(true),
      getUserRole: vi.fn().mockReturnValue(UserRole.MEDIA_BUYER)
    } as any)
    
    mountComponent(MediaBuyerLayout)
    
    expect(mockHasRole).toHaveBeenCalledWith(UserRole.MEDIA_BUYER)
  })

  it('displays correct navigation items for media buyer', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    // Check for media buyer specific navigation items
    expect(wrapper.find('[data-testid="nav-campaign-management"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-ad-creation"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-performance-tracking"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-budget-management"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-lead-tracking"]').exists()).toBe(true)
  })

  it('does not display admin or super admin features', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    // Should not have admin features
    expect(wrapper.find('[data-testid="nav-user-management"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="nav-system-health"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="nav-team-management"]').exists()).toBe(false)
  })

  it('displays campaign-focused dashboard widgets', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    // Media buyer should see campaign-focused widgets
    expect(wrapper.find('[data-testid="widget-active-campaigns"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="widget-daily-spend"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="widget-conversion-rates"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="widget-lead-quality"]').exists()).toBe(true)
  })

  it('handles campaign creation workflow', async () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    const createCampaignButton = wrapper.find('[data-testid="create-campaign-btn"]')
    if (createCampaignButton.exists()) {
      await createCampaignButton.trigger('click')
      
      // Should show campaign creation modal or navigate to creation page
      expect(wrapper.find('[data-testid="campaign-creation-modal"]').exists()).toBe(true)
    }
  })

  it('displays real-time performance metrics', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    // Media buyer should see real-time metrics
    expect(wrapper.find('[data-testid="realtime-metrics"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="live-spend-tracker"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="conversion-alerts"]').exists()).toBe(true)
  })

  it('handles responsive layout for mobile optimization', async () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    // Simulate mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375
    })
    
    window.dispatchEvent(new Event('resize'))
    await wrapper.vm.$nextTick()
    
    const layoutElement = wrapper.find('[data-testid="media-buyer-layout"]')
    expect(layoutElement.classes()).toContain('mobile-layout')
    
    // Mobile layout should have bottom navigation
    expect(wrapper.find('[data-testid="bottom-navigation"]').exists()).toBe(true)
  })

  it('displays quick action buttons for common tasks', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    // Media buyer should have quick actions
    expect(wrapper.find('[data-testid="quick-action-create-ad"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="quick-action-pause-campaign"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="quick-action-adjust-budget"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="quick-action-view-leads"]').exists()).toBe(true)
  })

  it('handles notification system for campaign alerts', () => {
    const wrapper = mountComponent(MediaBuyerLayout)
    
    // Should have notification system for campaign alerts
    expect(wrapper.find('[data-testid="notification-center"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="campaign-alerts"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="budget-warnings"]').exists()).toBe(true)
  })
})



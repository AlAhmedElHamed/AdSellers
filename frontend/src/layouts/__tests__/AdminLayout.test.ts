import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mountComponent, createMockUser, mockAuthStore } from '@/test/utils'
import AdminLayout from '../AdminLayout.vue'
import { UserRole } from '@/types/auth'
import { useAuthStore } from '@/stores/auth'
import { useAccessControl } from '@/composables/useAccessControl'

// Mock the stores and composables
vi.mock('@/stores/auth')
vi.mock('@/composables/useAccessControl')
vi.mock('@/composables/useRoleNavigation')

const mockUseAuthStore = vi.mocked(useAuthStore)
const mockUseAccessControl = vi.mocked(useAccessControl)

describe('AdminLayout', () => {
  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks()
    
    // Mock auth store
    mockUseAuthStore.mockReturnValue({
      ...mockAuthStore,
      user: createMockUser(UserRole.ADMIN)
    } as any)
    
    // Mock access control
    mockUseAccessControl.mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasRole: vi.fn().mockReturnValue(true),
      canAccess: vi.fn().mockReturnValue(true),
      getUserRole: vi.fn().mockReturnValue(UserRole.ADMIN)
    } as any)
  })

  it('renders correctly for admin user', () => {
    const wrapper = mountComponent(AdminLayout)
    
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('[data-testid="admin-layout"]').exists()).toBe(true)
  })

  it('displays admin header', () => {
    const wrapper = mountComponent(AdminLayout)
    
    expect(wrapper.find('[data-testid="admin-header"]').exists()).toBe(true)
  })

  it('displays admin sidebar', () => {
    const wrapper = mountComponent(AdminLayout)
    
    expect(wrapper.find('[data-testid="admin-sidebar"]').exists()).toBe(true)
  })

  it('displays main content area', () => {
    const wrapper = mountComponent(AdminLayout)
    
    expect(wrapper.find('[data-testid="main-content"]').exists()).toBe(true)
  })

  it('displays admin footer', () => {
    const wrapper = mountComponent(AdminLayout)
    
    expect(wrapper.find('[data-testid="admin-footer"]').exists()).toBe(true)
  })

  it('applies correct CSS classes for admin theme', () => {
    const wrapper = mountComponent(AdminLayout)
    
    const layoutElement = wrapper.find('[data-testid="admin-layout"]')
    expect(layoutElement.classes()).toContain('admin-layout')
  })

  it('handles sidebar toggle correctly', async () => {
    const wrapper = mountComponent(AdminLayout)
    
    const toggleButton = wrapper.find('[data-testid="sidebar-toggle"]')
    if (toggleButton.exists()) {
      await toggleButton.trigger('click')
      
      // Check if sidebar state changed
      expect(wrapper.find('[data-testid="admin-sidebar"]').classes()).toContain('collapsed')
    }
  })

  it('renders slot content correctly', () => {
    const slotContent = '<div data-testid="slot-content">Admin Content</div>'
    const wrapper = mountComponent(AdminLayout, {
      slots: {
        default: slotContent
      }
    })
    
    expect(wrapper.find('[data-testid="slot-content"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="slot-content"]').text()).toBe('Admin Content')
  })

  it('checks user permissions on mount', () => {
    const mockHasRole = vi.fn().mockReturnValue(true)
    mockUseAccessControl.mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasRole: mockHasRole,
      canAccess: vi.fn().mockReturnValue(true),
      getUserRole: vi.fn().mockReturnValue(UserRole.ADMIN)
    } as any)
    
    mountComponent(AdminLayout)
    
    expect(mockHasRole).toHaveBeenCalledWith(UserRole.ADMIN)
  })

  it('displays correct navigation items for admin', () => {
    const wrapper = mountComponent(AdminLayout)
    
    // Check for admin specific navigation items
    expect(wrapper.find('[data-testid="nav-team-management"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-campaign-oversight"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-performance-analytics"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-user-permissions"]').exists()).toBe(true)
  })

  it('does not display super admin specific features', () => {
    const wrapper = mountComponent(AdminLayout)
    
    // Should not have super admin features
    expect(wrapper.find('[data-testid="nav-system-health"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="nav-system-settings"]').exists()).toBe(false)
  })

  it('handles permission-based feature visibility', () => {
    const mockCanAccess = vi.fn()
      .mockReturnValueOnce(true)  // team management
      .mockReturnValueOnce(false) // campaign oversight
      .mockReturnValueOnce(true)  // performance analytics
    
    mockUseAccessControl.mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasRole: vi.fn().mockReturnValue(true),
      canAccess: mockCanAccess,
      getUserRole: vi.fn().mockReturnValue(UserRole.ADMIN)
    } as any)
    
    const wrapper = mountComponent(AdminLayout)
    
    expect(wrapper.find('[data-testid="nav-team-management"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-campaign-oversight"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="nav-performance-analytics"]').exists()).toBe(true)
  })

  it('handles responsive layout changes', async () => {
    const wrapper = mountComponent(AdminLayout)
    
    // Simulate tablet viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024
    })
    
    window.dispatchEvent(new Event('resize'))
    await wrapper.vm.$nextTick()
    
    const layoutElement = wrapper.find('[data-testid="admin-layout"]')
    expect(layoutElement.classes()).toContain('tablet-layout')
  })

  it('displays team-specific information', () => {
    const wrapper = mountComponent(AdminLayout)
    
    // Admin should see team-related information
    expect(wrapper.find('[data-testid="team-info"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="team-performance"]').exists()).toBe(true)
  })
})



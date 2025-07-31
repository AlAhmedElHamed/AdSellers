import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mountComponent, createMockUser, mockAuthStore } from '@/test/utils'
import SuperAdminLayout from '../SuperAdminLayout.vue'
import { UserRole } from '@/types/auth'
import { useAuthStore } from '@/stores/auth'
import { useAccessControl } from '@/composables/useAccessControl'

// Mock the stores and composables
vi.mock('@/stores/auth')
vi.mock('@/composables/useAccessControl')
vi.mock('@/composables/useRoleNavigation')

const mockUseAuthStore = vi.mocked(useAuthStore)
const mockUseAccessControl = vi.mocked(useAccessControl)

describe('SuperAdminLayout', () => {
  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks()
    
    // Mock auth store
    mockUseAuthStore.mockReturnValue({
      ...mockAuthStore,
      user: createMockUser(UserRole.SUPER_ADMIN)
    } as any)
    
    // Mock access control
    mockUseAccessControl.mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasRole: vi.fn().mockReturnValue(true),
      canAccess: vi.fn().mockReturnValue(true),
      getUserRole: vi.fn().mockReturnValue(UserRole.SUPER_ADMIN)
    } as any)
  })

  it('renders correctly for super admin user', () => {
    const wrapper = mountComponent(SuperAdminLayout)
    
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('[data-testid="super-admin-layout"]').exists()).toBe(true)
  })

  it('displays super admin header', () => {
    const wrapper = mountComponent(SuperAdminLayout)
    
    expect(wrapper.find('[data-testid="super-admin-header"]').exists()).toBe(true)
  })

  it('displays super admin sidebar', () => {
    const wrapper = mountComponent(SuperAdminLayout)
    
    expect(wrapper.find('[data-testid="super-admin-sidebar"]').exists()).toBe(true)
  })

  it('displays main content area', () => {
    const wrapper = mountComponent(SuperAdminLayout)
    
    expect(wrapper.find('[data-testid="main-content"]').exists()).toBe(true)
  })

  it('displays super admin footer', () => {
    const wrapper = mountComponent(SuperAdminLayout)
    
    expect(wrapper.find('[data-testid="super-admin-footer"]').exists()).toBe(true)
  })

  it('applies correct CSS classes for super admin theme', () => {
    const wrapper = mountComponent(SuperAdminLayout)
    
    const layoutElement = wrapper.find('[data-testid="super-admin-layout"]')
    expect(layoutElement.classes()).toContain('super-admin-layout')
  })

  it('handles sidebar toggle correctly', async () => {
    const wrapper = mountComponent(SuperAdminLayout)
    
    const toggleButton = wrapper.find('[data-testid="sidebar-toggle"]')
    if (toggleButton.exists()) {
      await toggleButton.trigger('click')
      
      // Check if sidebar state changed
      expect(wrapper.find('[data-testid="super-admin-sidebar"]').classes()).toContain('collapsed')
    }
  })

  it('renders slot content correctly', () => {
    const slotContent = '<div data-testid="slot-content">Test Content</div>'
    const wrapper = mountComponent(SuperAdminLayout, {
      slots: {
        default: slotContent
      }
    })
    
    expect(wrapper.find('[data-testid="slot-content"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="slot-content"]').text()).toBe('Test Content')
  })

  it('checks user permissions on mount', () => {
    const mockHasRole = vi.fn().mockReturnValue(true)
    mockUseAccessControl.mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasRole: mockHasRole,
      canAccess: vi.fn().mockReturnValue(true),
      getUserRole: vi.fn().mockReturnValue(UserRole.SUPER_ADMIN)
    } as any)
    
    mountComponent(SuperAdminLayout)
    
    expect(mockHasRole).toHaveBeenCalledWith(UserRole.SUPER_ADMIN)
  })

  it('handles responsive layout changes', async () => {
    const wrapper = mountComponent(SuperAdminLayout)
    
    // Simulate mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768
    })
    
    window.dispatchEvent(new Event('resize'))
    await wrapper.vm.$nextTick()
    
    const layoutElement = wrapper.find('[data-testid="super-admin-layout"]')
    expect(layoutElement.classes()).toContain('mobile-layout')
  })

  it('displays correct navigation items for super admin', () => {
    const wrapper = mountComponent(SuperAdminLayout)
    
    // Check for super admin specific navigation items
    expect(wrapper.find('[data-testid="nav-system-health"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-user-management"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-team-performance"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-system-settings"]').exists()).toBe(true)
  })
})



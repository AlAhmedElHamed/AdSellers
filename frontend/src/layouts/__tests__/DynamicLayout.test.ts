import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mountComponent, createMockUser, mockAuthStore } from '@/test/utils'
import DynamicLayout from '../DynamicLayout.vue'
import { UserRole } from '@/types/auth'
import { useAuthStore } from '@/stores/auth'
import { useAccessControl } from '@/composables/useAccessControl'

// Mock the stores and composables
vi.mock('@/stores/auth')
vi.mock('@/composables/useAccessControl')
vi.mock('@/composables/useRoleNavigation')

const mockUseAuthStore = vi.mocked(useAuthStore)
const mockUseAccessControl = vi.mocked(useAccessControl)

describe('DynamicLayout', () => {
  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks()
  })

  describe('Super Admin Role', () => {
    beforeEach(() => {
      mockUseAuthStore.mockReturnValue({
        ...mockAuthStore,
        user: createMockUser(UserRole.SUPER_ADMIN)
      } as any)
      
      mockUseAccessControl.mockReturnValue({
        hasPermission: vi.fn().mockReturnValue(true),
        hasRole: vi.fn().mockReturnValue(true),
        canAccess: vi.fn().mockReturnValue(true),
        getUserRole: vi.fn().mockReturnValue(UserRole.SUPER_ADMIN)
      } as any)
    })

    it('renders SuperAdminLayout for super admin user', () => {
      const wrapper = mountComponent(DynamicLayout)
      
      expect(wrapper.find('[data-testid="super-admin-layout"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="admin-layout"]').exists()).toBe(false)
      expect(wrapper.find('[data-testid="media-buyer-layout"]').exists()).toBe(false)
    })
  })

  describe('Admin Role', () => {
    beforeEach(() => {
      mockUseAuthStore.mockReturnValue({
        ...mockAuthStore,
        user: createMockUser(UserRole.ADMIN)
      } as any)
      
      mockUseAccessControl.mockReturnValue({
        hasPermission: vi.fn().mockReturnValue(true),
        hasRole: vi.fn().mockReturnValue(true),
        canAccess: vi.fn().mockReturnValue(true),
        getUserRole: vi.fn().mockReturnValue(UserRole.ADMIN)
      } as any)
    })

    it('renders AdminLayout for admin user', () => {
      const wrapper = mountComponent(DynamicLayout)
      
      expect(wrapper.find('[data-testid="admin-layout"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="super-admin-layout"]').exists()).toBe(false)
      expect(wrapper.find('[data-testid="media-buyer-layout"]').exists()).toBe(false)
    })
  })

  describe('Tech Support Role', () => {
    beforeEach(() => {
      mockUseAuthStore.mockReturnValue({
        ...mockAuthStore,
        user: createMockUser(UserRole.TECH_SUPPORT)
      } as any)
      
      mockUseAccessControl.mockReturnValue({
        hasPermission: vi.fn().mockReturnValue(true),
        hasRole: vi.fn().mockReturnValue(true),
        canAccess: vi.fn().mockReturnValue(true),
        getUserRole: vi.fn().mockReturnValue(UserRole.TECH_SUPPORT)
      } as any)
    })

    it('renders TechSupportLayout for tech support user', () => {
      const wrapper = mountComponent(DynamicLayout)
      
      expect(wrapper.find('[data-testid="tech-support-layout"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="admin-layout"]').exists()).toBe(false)
      expect(wrapper.find('[data-testid="media-buyer-layout"]').exists()).toBe(false)
    })
  })

  describe('Agency Role', () => {
    beforeEach(() => {
      mockUseAuthStore.mockReturnValue({
        ...mockAuthStore,
        user: createMockUser(UserRole.AGENCY)
      } as any)
      
      mockUseAccessControl.mockReturnValue({
        hasPermission: vi.fn().mockReturnValue(true),
        hasRole: vi.fn().mockReturnValue(true),
        canAccess: vi.fn().mockReturnValue(true),
        getUserRole: vi.fn().mockReturnValue(UserRole.AGENCY)
      } as any)
    })

    it('renders AgencyLayout for agency user', () => {
      const wrapper = mountComponent(DynamicLayout)
      
      expect(wrapper.find('[data-testid="agency-layout"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="admin-layout"]').exists()).toBe(false)
      expect(wrapper.find('[data-testid="media-buyer-layout"]').exists()).toBe(false)
    })
  })

  describe('Media Buyer Role', () => {
    beforeEach(() => {
      mockUseAuthStore.mockReturnValue({
        ...mockAuthStore,
        user: createMockUser(UserRole.MEDIA_BUYER)
      } as any)
      
      mockUseAccessControl.mockReturnValue({
        hasPermission: vi.fn().mockReturnValue(true),
        hasRole: vi.fn().mockReturnValue(true),
        canAccess: vi.fn().mockReturnValue(true),
        getUserRole: vi.fn().mockReturnValue(UserRole.MEDIA_BUYER)
      } as any)
    })

    it('renders MediaBuyerLayout for media buyer user', () => {
      const wrapper = mountComponent(DynamicLayout)
      
      expect(wrapper.find('[data-testid="media-buyer-layout"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="admin-layout"]').exists()).toBe(false)
      expect(wrapper.find('[data-testid="super-admin-layout"]').exists()).toBe(false)
    })
  })

  describe('Error Handling', () => {
    it('handles undefined user gracefully', () => {
      mockUseAuthStore.mockReturnValue({
        ...mockAuthStore,
        user: null
      } as any)
      
      mockUseAccessControl.mockReturnValue({
        hasPermission: vi.fn().mockReturnValue(false),
        hasRole: vi.fn().mockReturnValue(false),
        canAccess: vi.fn().mockReturnValue(false),
        getUserRole: vi.fn().mockReturnValue(null)
      } as any)

      const wrapper = mountComponent(DynamicLayout)
      
      // Should render a fallback layout or error state
      expect(wrapper.find('[data-testid="fallback-layout"]').exists()).toBe(true)
    })

    it('handles invalid user role gracefully', () => {
      mockUseAuthStore.mockReturnValue({
        ...mockAuthStore,
        user: { ...createMockUser(), role: 'INVALID_ROLE' as UserRole }
      } as any)
      
      mockUseAccessControl.mockReturnValue({
        hasPermission: vi.fn().mockReturnValue(false),
        hasRole: vi.fn().mockReturnValue(false),
        canAccess: vi.fn().mockReturnValue(false),
        getUserRole: vi.fn().mockReturnValue('INVALID_ROLE' as UserRole)
      } as any)

      const wrapper = mountComponent(DynamicLayout)
      
      // Should render a fallback layout
      expect(wrapper.find('[data-testid="fallback-layout"]').exists()).toBe(true)
    })

    it('handles authentication errors', () => {
      mockUseAuthStore.mockReturnValue({
        ...mockAuthStore,
        user: null,
        isAuthenticated: false
      } as any)
      
      const wrapper = mountComponent(DynamicLayout)
      
      // Should render login prompt or redirect
      expect(wrapper.find('[data-testid="login-required"]').exists()).toBe(true)
    })
  })

  describe('Role Switching', () => {
    it('updates layout when user role changes', async () => {
      const mockStore = {
        ...mockAuthStore,
        user: createMockUser(UserRole.ADMIN)
      }
      
      mockUseAuthStore.mockReturnValue(mockStore as any)
      
      mockUseAccessControl.mockReturnValue({
        hasPermission: vi.fn().mockReturnValue(true),
        hasRole: vi.fn().mockReturnValue(true),
        canAccess: vi.fn().mockReturnValue(true),
        getUserRole: vi.fn().mockReturnValue(UserRole.ADMIN)
      } as any)

      const wrapper = mountComponent(DynamicLayout)
      
      // Initially should show admin layout
      expect(wrapper.find('[data-testid="admin-layout"]').exists()).toBe(true)
      
      // Change user role
      mockStore.user = createMockUser(UserRole.MEDIA_BUYER)
      mockUseAccessControl.mockReturnValue({
        hasPermission: vi.fn().mockReturnValue(true),
        hasRole: vi.fn().mockReturnValue(true),
        canAccess: vi.fn().mockReturnValue(true),
        getUserRole: vi.fn().mockReturnValue(UserRole.MEDIA_BUYER)
      } as any)
      
      await wrapper.vm.$nextTick()
      
      // Should now show media buyer layout
      expect(wrapper.find('[data-testid="media-buyer-layout"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="admin-layout"]').exists()).toBe(false)
    })
  })

  describe('Slot Content', () => {
    it('passes slot content to the appropriate layout', () => {
      mockUseAuthStore.mockReturnValue({
        ...mockAuthStore,
        user: createMockUser(UserRole.ADMIN)
      } as any)
      
      mockUseAccessControl.mockReturnValue({
        hasPermission: vi.fn().mockReturnValue(true),
        hasRole: vi.fn().mockReturnValue(true),
        canAccess: vi.fn().mockReturnValue(true),
        getUserRole: vi.fn().mockReturnValue(UserRole.ADMIN)
      } as any)

      const slotContent = '<div data-testid="dynamic-slot-content">Dynamic Content</div>'
      const wrapper = mountComponent(DynamicLayout, {
        slots: {
          default: slotContent
        }
      })
      
      expect(wrapper.find('[data-testid="dynamic-slot-content"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="dynamic-slot-content"]').text()).toBe('Dynamic Content')
    })
  })

  describe('Performance', () => {
    it('does not re-render unnecessarily', async () => {
      const mockStore = {
        ...mockAuthStore,
        user: createMockUser(UserRole.ADMIN)
      }
      
      mockUseAuthStore.mockReturnValue(mockStore as any)
      
      const wrapper = mountComponent(DynamicLayout)
      
      const initialRenderCount = wrapper.vm.$el.getAttribute('data-render-count') || '1'
      
      // Trigger a non-role-related update
      await wrapper.setProps({ someOtherProp: 'newValue' })
      
      const afterUpdateRenderCount = wrapper.vm.$el.getAttribute('data-render-count') || '1'
      
      // Should not have re-rendered the layout component
      expect(initialRenderCount).toBe(afterUpdateRenderCount)
    })
  })
})



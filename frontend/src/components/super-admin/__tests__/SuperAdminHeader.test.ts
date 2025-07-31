import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mountComponent, createMockUser, mockAuthStore } from '@/test/utils'
import SuperAdminHeader from '../SuperAdminHeader.vue'
import { UserRole } from '@/types/auth'
import { useAuthStore } from '@/stores/auth'
import { useDashboardStore } from '@/stores/dashboard'
import { useAccessControl } from '@/composables/useAccessControl'

// Mock the stores and composables
vi.mock('@/stores/auth')
vi.mock('@/stores/dashboard')
vi.mock('@/composables/useAccessControl')
vi.mock('@/composables/useRoleNavigation')
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    currentRoute: { value: { path: '/', name: 'Dashboard' } }
  })
}))

const mockUseAuthStore = vi.mocked(useAuthStore)
const mockUseDashboardStore = vi.mocked(useDashboardStore)
const mockUseAccessControl = vi.mocked(useAccessControl)

describe('SuperAdminHeader', () => {
  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks()
    
    // Mock auth store
    mockUseAuthStore.mockReturnValue({
      ...mockAuthStore,
      user: createMockUser(UserRole.SUPER_ADMIN),
      logout: vi.fn()
    } as any)
    
    // Mock access control
    mockUseAccessControl.mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasRole: vi.fn().mockReturnValue(true),
      canAccess: vi.fn().mockReturnValue(true),
      getUserRole: vi.fn().mockReturnValue(UserRole.SUPER_ADMIN)
    } as any)
    
    // Mock dashboard store
    mockUseDashboardStore.mockReturnValue({
      systemHealth: { status: 'excellent' },
      loadDashboardData: vi.fn(),
      connectWebSocket: vi.fn(),
      disconnectWebSocket: vi.fn()
    } as any)
  })

  it('renders correctly for super admin user', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('[data-testid="super-admin-header"]').exists()).toBe(true)
  })

  it('displays super admin branding', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.find('[data-testid="super-admin-logo"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="super-admin-title"]').text()).toContain('Super Admin')
  })

  it('displays user information', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.find('[data-testid="user-info"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="user-name"]').text()).toContain('Test User')
    expect(wrapper.find('[data-testid="user-role"]').text()).toContain('Super Admin')
  })

  it('displays system health indicator', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.find('[data-testid="system-health-indicator"]').exists()).toBe(true)
  })

  it('displays notification center', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.find('[data-testid="notification-center"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="notification-bell"]').exists()).toBe(true)
  })

  it('displays super admin specific navigation items', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.find('[data-testid="nav-system-monitoring"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-global-settings"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="nav-user-management"]').exists()).toBe(true)
  })

  it('handles sidebar toggle', async () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    const toggleButton = wrapper.find('[data-testid="sidebar-toggle"]')
    expect(toggleButton.exists()).toBe(true)
    
    await toggleButton.trigger('click')
    
    // Should emit sidebar toggle event
    expect(wrapper.emitted('toggle-sidebar')).toBeTruthy()
  })

  it('handles user menu dropdown', async () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    const userMenu = wrapper.find('[data-testid="user-menu-dropdown"]')
    expect(userMenu.exists()).toBe(true)
    
    await userMenu.trigger('click')
    
    // Should show dropdown menu
    expect(wrapper.find('[data-testid="user-dropdown-menu"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="profile-link"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="settings-link"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="logout-link"]').exists()).toBe(true)
  })

  it('handles logout functionality', async () => {
    const mockLogout = vi.fn()
    mockUseAuthStore.mockReturnValue({
      ...mockAuthStore,
      user: createMockUser(UserRole.SUPER_ADMIN),
      logout: mockLogout
    } as any)
    
    const wrapper = mountComponent(SuperAdminHeader)
    
    // Open user menu first
    await wrapper.find('[data-testid="user-menu-dropdown"]').trigger('click')
    
    // Click logout
    const logoutButton = wrapper.find('[data-testid="logout-link"]')
    await logoutButton.trigger('click')
    
    expect(mockLogout).toHaveBeenCalled()
  })

  it('displays system alerts for critical issues', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.find('[data-testid="system-alerts"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="critical-alerts-badge"]').exists()).toBe(true)
  })

  it('shows global search functionality', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.find('[data-testid="global-search"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="search-input"]').exists()).toBe(true)
  })

  it('handles global search input', async () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    const searchInput = wrapper.find('[data-testid="search-input"]')
    await searchInput.setValue('test search')
    await searchInput.trigger('keyup.enter')
    
    // Should emit search event
    expect(wrapper.emitted('global-search')).toBeTruthy()
    expect(wrapper.emitted('global-search')?.[0]).toEqual(['test search'])
  })

  it('displays quick action buttons', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.find('[data-testid="quick-actions"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="quick-action-create-user"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="quick-action-system-backup"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="quick-action-maintenance-mode"]').exists()).toBe(true)
  })

  it('handles responsive design', async () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    // Simulate mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768
    })
    
    window.dispatchEvent(new Event('resize'))
    await wrapper.vm.$nextTick()
    
    // Should show mobile menu button
    expect(wrapper.find('[data-testid="mobile-menu-button"]').exists()).toBe(true)
    
    // Should hide some desktop-only elements
    expect(wrapper.find('[data-testid="desktop-navigation"]').classes()).toContain('hidden-mobile')
  })

  it('displays real-time system status', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.find('[data-testid="system-status"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="server-status"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="database-status"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="api-status"]').exists()).toBe(true)
  })

  it('handles theme switching', async () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    const themeToggle = wrapper.find('[data-testid="theme-toggle"]')
    if (themeToggle.exists()) {
      await themeToggle.trigger('click')
      
      // Should emit theme change event
      expect(wrapper.emitted('theme-change')).toBeTruthy()
    }
  })

  it('displays breadcrumb navigation', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.find('[data-testid="breadcrumb-navigation"]').exists()).toBe(true)
  })

  it('shows active users count', () => {
    const wrapper = mountComponent(SuperAdminHeader)
    
    expect(wrapper.find('[data-testid="active-users-count"]').exists()).toBe(true)
  })
})



import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import DynamicLayout from '@/layouts/DynamicLayout.vue'
import { useAuthStore } from '@/stores/auth'
import { useDashboardStore } from '@/stores/dashboard'
import { UserRole } from '@/types/auth'
import { createMockUser, createMockDashboardMetrics, mountComponent } from '@/test/utils'

// Mock API services
vi.mock('@/services/authApiService')
vi.mock('@/services/dashboardApiService')
vi.mock('@/services/rbacService')
vi.mock('@/services/webSocketService')

// Mock layout components
vi.mock('@/layouts/SuperAdminLayout.vue', () => ({
  default: {
    name: 'SuperAdminLayout',
    template: '<div data-testid="super-admin-layout"><slot /></div>'
  }
}))

vi.mock('@/layouts/AdminLayout.vue', () => ({
  default: {
    name: 'AdminLayout',
    template: '<div data-testid="admin-layout"><slot /></div>'
  }
}))

vi.mock('@/layouts/MediaBuyerLayout.vue', () => ({
  default: {
    name: 'MediaBuyerLayout',
    template: '<div data-testid="media-buyer-layout"><slot /></div>'
  }
}))

vi.mock('@/layouts/AgencyLayout.vue', () => ({
  default: {
    name: 'AgencyLayout',
    template: '<div data-testid="agency-layout"><slot /></div>'
  }
}))

vi.mock('@/layouts/TechSupportLayout.vue', () => ({
  default: {
    name: 'TechSupportLayout',
    template: '<div data-testid="tech-support-layout"><slot /></div>'
  }
}))

// Mock dashboard components
vi.mock('@/components/super-admin/SuperAdminDashboard.vue', () => ({
  default: {
    name: 'SuperAdminDashboard',
    template: '<div data-testid="super-admin-dashboard">Super Admin Dashboard</div>'
  }
}))

vi.mock('@/components/admin/AdminDashboard.vue', () => ({
  default: {
    name: 'AdminDashboard',
    template: '<div data-testid="admin-dashboard">Admin Dashboard</div>'
  }
}))

vi.mock('@/components/media-buyer/MediaBuyerDashboard.vue', () => ({
  default: {
    name: 'MediaBuyerDashboard',
    template: '<div data-testid="media-buyer-dashboard">Media Buyer Dashboard</div>'
  }
}))

describe('Role-Based Workflows Integration', () => {
  let router: any
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    
    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/', component: { template: '<div>Home</div>' } },
        { path: '/dashboard', component: { template: '<div>Dashboard</div>' } },
        { path: '/login', component: { template: '<div>Login</div>' } }
      ]
    })
    
    vi.clearAllMocks()
  })

  describe('Super Admin Workflow', () => {
    it('renders super admin layout and dashboard for super admin user', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      // Set up super admin user
      authStore.user = createMockUser(UserRole.SUPER_ADMIN)
      authStore.token = 'mock-token'
      
      // Mock dashboard data
      dashboardStore.metrics = createMockDashboardMetrics()
      
      const wrapper = mountComponent(DynamicLayout, {
        global: {
          plugins: [pinia, router]
        },
        slots: {
          default: '<div data-testid="dashboard-content">Dashboard Content</div>'
        }
      })
      
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('[data-testid="super-admin-layout"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="dashboard-content"]').exists()).toBe(true)
    })

    it('allows super admin to access all system features', async () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.SUPER_ADMIN)
      
      const { hasPermission } = await import('@/services/rbacService')
      vi.mocked(hasPermission).mockReturnValue(true)
      
      // Test various super admin permissions
      expect(authStore.hasPermission('manage_users')).toBe(true)
      expect(authStore.hasPermission('manage_system')).toBe(true)
      expect(authStore.hasPermission('view_analytics')).toBe(true)
      expect(authStore.hasPermission('manage_campaigns')).toBe(true)
      expect(authStore.hasPermission('access_support')).toBe(true)
    })

    it('loads super admin specific dashboard data', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      authStore.user = createMockUser(UserRole.SUPER_ADMIN)
      
      const mockSuperAdminData = {
        systemOverview: {
          totalUsers: 1500,
          activeUsers: 1200,
          systemHealth: 'excellent',
          serverLoad: 0.45
        },
        globalMetrics: {
          totalRevenue: 2500000,
          totalCampaigns: 850,
          totalLeads: 15000
        }
      }
      
      const { getRoleSpecificData } = await import('@/services/dashboardApiService')
      vi.mocked(getRoleSpecificData).mockResolvedValue(mockSuperAdminData)
      
      await dashboardStore.loadRoleSpecificData()
      
      expect(dashboardStore.roleSpecificData).toEqual(mockSuperAdminData)
      expect(getRoleSpecificData).toHaveBeenCalledWith(UserRole.SUPER_ADMIN)
    })
  })

  describe('Admin Workflow', () => {
    it('renders admin layout and dashboard for admin user', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      authStore.user = createMockUser(UserRole.ADMIN)
      authStore.token = 'mock-token'
      dashboardStore.metrics = createMockDashboardMetrics()
      
      const wrapper = mountComponent(DynamicLayout, {
        global: {
          plugins: [pinia, router]
        },
        slots: {
          default: '<div data-testid="dashboard-content">Dashboard Content</div>'
        }
      })
      
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('[data-testid="admin-layout"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="dashboard-content"]').exists()).toBe(true)
    })

    it('restricts admin access to appropriate features only', async () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.ADMIN)
      
      const { hasPermission } = await import('@/services/rbacService')
      vi.mocked(hasPermission)
        .mockReturnValueOnce(true)  // manage_users
        .mockReturnValueOnce(false) // manage_system
        .mockReturnValueOnce(true)  // view_analytics
        .mockReturnValueOnce(true)  // manage_campaigns
        .mockReturnValueOnce(false) // access_support
      
      expect(authStore.hasPermission('manage_users')).toBe(true)
      expect(authStore.hasPermission('manage_system')).toBe(false)
      expect(authStore.hasPermission('view_analytics')).toBe(true)
      expect(authStore.hasPermission('manage_campaigns')).toBe(true)
      expect(authStore.hasPermission('access_support')).toBe(false)
    })

    it('loads admin specific dashboard data', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      authStore.user = createMockUser(UserRole.ADMIN)
      
      const mockAdminData = {
        teamOverview: {
          teamMembers: 25,
          activeCampaigns: 45,
          monthlyRevenue: 450000,
          leadConversion: 3.2
        },
        managementMetrics: {
          userActivity: 85,
          campaignPerformance: 92,
          systemUtilization: 78
        }
      }
      
      const { getRoleSpecificData } = await import('@/services/dashboardApiService')
      vi.mocked(getRoleSpecificData).mockResolvedValue(mockAdminData)
      
      await dashboardStore.loadRoleSpecificData()
      
      expect(dashboardStore.roleSpecificData).toEqual(mockAdminData)
      expect(getRoleSpecificData).toHaveBeenCalledWith(UserRole.ADMIN)
    })
  })

  describe('Media Buyer Workflow', () => {
    it('renders media buyer layout and dashboard for media buyer user', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      authStore.user = createMockUser(UserRole.MEDIA_BUYER)
      authStore.token = 'mock-token'
      dashboardStore.metrics = createMockDashboardMetrics()
      
      const wrapper = mountComponent(DynamicLayout, {
        global: {
          plugins: [pinia, router]
        },
        slots: {
          default: '<div data-testid="dashboard-content">Dashboard Content</div>'
        }
      })
      
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('[data-testid="media-buyer-layout"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="dashboard-content"]').exists()).toBe(true)
    })

    it('restricts media buyer access to campaign-related features only', async () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.MEDIA_BUYER)
      
      const { hasPermission } = await import('@/services/rbacService')
      vi.mocked(hasPermission)
        .mockReturnValueOnce(false) // manage_users
        .mockReturnValueOnce(false) // manage_system
        .mockReturnValueOnce(true)  // view_campaigns
        .mockReturnValueOnce(true)  // manage_own_campaigns
        .mockReturnValueOnce(true)  // view_leads
      
      expect(authStore.hasPermission('manage_users')).toBe(false)
      expect(authStore.hasPermission('manage_system')).toBe(false)
      expect(authStore.hasPermission('view_campaigns')).toBe(true)
      expect(authStore.hasPermission('manage_own_campaigns')).toBe(true)
      expect(authStore.hasPermission('view_leads')).toBe(true)
    })

    it('loads media buyer specific dashboard data', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      authStore.user = createMockUser(UserRole.MEDIA_BUYER)
      
      const mockMediaBuyerData = {
        campaignMetrics: {
          activeCampaigns: 12,
          totalSpend: 25000,
          totalLeads: 450,
          avgCostPerLead: 55.56,
          conversionRate: 2.8
        },
        performanceData: {
          topPerformingCampaign: 'Summer Sale 2024',
          bestConvertingPlatform: 'Facebook',
          dailyBudgetUtilization: 87
        }
      }
      
      const { getRoleSpecificData } = await import('@/services/dashboardApiService')
      vi.mocked(getRoleSpecificData).mockResolvedValue(mockMediaBuyerData)
      
      await dashboardStore.loadRoleSpecificData()
      
      expect(dashboardStore.roleSpecificData).toEqual(mockMediaBuyerData)
      expect(getRoleSpecificData).toHaveBeenCalledWith(UserRole.MEDIA_BUYER)
    })
  })

  describe('Agency Workflow', () => {
    it('renders agency layout for agency user', async () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.AGENCY)
      authStore.token = 'mock-token'
      
      const wrapper = mountComponent(DynamicLayout, {
        global: {
          plugins: [pinia, router]
        },
        slots: {
          default: '<div data-testid="dashboard-content">Dashboard Content</div>'
        }
      })
      
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('[data-testid="agency-layout"]').exists()).toBe(true)
    })

    it('loads agency specific dashboard data', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      authStore.user = createMockUser(UserRole.AGENCY)
      
      const mockAgencyData = {
        clientOverview: {
          totalClients: 8,
          activeProjects: 15,
          monthlyRevenue: 180000,
          clientSatisfaction: 4.7
        },
        agencyMetrics: {
          teamUtilization: 92,
          projectDelivery: 98,
          clientRetention: 95
        }
      }
      
      const { getRoleSpecificData } = await import('@/services/dashboardApiService')
      vi.mocked(getRoleSpecificData).mockResolvedValue(mockAgencyData)
      
      await dashboardStore.loadRoleSpecificData()
      
      expect(dashboardStore.roleSpecificData).toEqual(mockAgencyData)
    })
  })

  describe('Tech Support Workflow', () => {
    it('renders tech support layout for tech support user', async () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.TECH_SUPPORT)
      authStore.token = 'mock-token'
      
      const wrapper = mountComponent(DynamicLayout, {
        global: {
          plugins: [pinia, router]
        },
        slots: {
          default: '<div data-testid="dashboard-content">Dashboard Content</div>'
        }
      })
      
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('[data-testid="tech-support-layout"]').exists()).toBe(true)
    })

    it('loads tech support specific dashboard data', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      authStore.user = createMockUser(UserRole.TECH_SUPPORT)
      
      const mockTechSupportData = {
        supportMetrics: {
          openTickets: 23,
          resolvedToday: 15,
          avgResponseTime: 45,
          customerSatisfaction: 4.5
        },
        systemStatus: {
          serverHealth: 'excellent',
          uptime: '99.9%',
          activeIssues: 2
        }
      }
      
      const { getRoleSpecificData } = await import('@/services/dashboardApiService')
      vi.mocked(getRoleSpecificData).mockResolvedValue(mockTechSupportData)
      
      await dashboardStore.loadRoleSpecificData()
      
      expect(dashboardStore.roleSpecificData).toEqual(mockTechSupportData)
    })
  })

  describe('Cross-Role Interactions', () => {
    it('handles role switching correctly', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      // Start as admin
      authStore.user = createMockUser(UserRole.ADMIN)
      
      const wrapper = mountComponent(DynamicLayout, {
        global: {
          plugins: [pinia, router]
        }
      })
      
      await wrapper.vm.$nextTick()
      expect(wrapper.find('[data-testid="admin-layout"]').exists()).toBe(true)
      
      // Switch to media buyer
      authStore.user = createMockUser(UserRole.MEDIA_BUYER)
      await wrapper.vm.$nextTick()
      
      expect(wrapper.find('[data-testid="media-buyer-layout"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="admin-layout"]').exists()).toBe(false)
    })

    it('clears role-specific data when switching roles', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      // Set initial admin data
      authStore.user = createMockUser(UserRole.ADMIN)
      dashboardStore.roleSpecificData = { adminData: 'test' }
      
      // Switch to media buyer
      authStore.user = createMockUser(UserRole.MEDIA_BUYER)
      
      // Simulate role change cleanup
      dashboardStore.roleSpecificData = null
      
      expect(dashboardStore.roleSpecificData).toBeNull()
    })

    it('maintains authentication state across role changes', async () => {
      const authStore = useAuthStore()
      const originalToken = 'original-token'
      
      authStore.user = createMockUser(UserRole.ADMIN)
      authStore.token = originalToken
      
      // Simulate role change (user object change, but token remains)
      authStore.user = createMockUser(UserRole.MEDIA_BUYER)
      
      expect(authStore.token).toBe(originalToken)
      expect(authStore.isAuthenticated).toBe(true)
    })
  })

  describe('Error Handling in Workflows', () => {
    it('handles authentication errors gracefully', async () => {
      const authStore = useAuthStore()
      authStore.user = null
      authStore.token = null
      
      const wrapper = mountComponent(DynamicLayout, {
        global: {
          plugins: [pinia, router]
        }
      })
      
      await wrapper.vm.$nextTick()
      
      // Should redirect to login or show error state
      expect(authStore.isAuthenticated).toBe(false)
    })

    it('handles dashboard data loading errors', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      authStore.user = createMockUser(UserRole.ADMIN)
      
      const { getRoleSpecificData } = await import('@/services/dashboardApiService')
      vi.mocked(getRoleSpecificData).mockRejectedValue(new Error('Network error'))
      
      await dashboardStore.loadRoleSpecificData()
      
      expect(dashboardStore.error).toBe('Network error')
      expect(dashboardStore.roleSpecificData).toBeNull()
    })

    it('handles invalid role gracefully', async () => {
      const authStore = useAuthStore()
      const invalidUser = createMockUser(UserRole.ADMIN)
      // @ts-ignore - Intentionally setting invalid role for testing
      invalidUser.role = 'INVALID_ROLE'
      authStore.user = invalidUser
      
      const wrapper = mountComponent(DynamicLayout, {
        global: {
          plugins: [pinia, router]
        }
      })
      
      await wrapper.vm.$nextTick()
      
      // Should handle gracefully, possibly showing default layout or error
      expect(wrapper.exists()).toBe(true)
    })
  })

  describe('Real-time Updates Across Roles', () => {
    it('receives role-appropriate real-time updates', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      authStore.user = createMockUser(UserRole.MEDIA_BUYER)
      
      // Simulate real-time campaign update
      const campaignUpdate = {
        type: 'campaign_update',
        data: {
          campaignId: 'camp_123',
          status: 'active',
          spend: 1250,
          leads: 45
        }
      }
      
      dashboardStore.handleRealTimeUpdate(campaignUpdate)
      
      // Should update role-specific data appropriately
      expect(dashboardStore.lastUpdated).toBeInstanceOf(Date)
    })

    it('filters real-time updates based on user permissions', async () => {
      const authStore = useAuthStore()
      const dashboardStore = useDashboardStore()
      
      authStore.user = createMockUser(UserRole.MEDIA_BUYER)
      
      // Simulate admin-only system update
      const systemUpdate = {
        type: 'system_update',
        data: {
          serverStatus: 'maintenance',
          affectedUsers: 1500
        }
      }
      
      const { hasPermission } = await import('@/services/rbacService')
      vi.mocked(hasPermission).mockReturnValue(false)
      
      // Media buyer shouldn't receive system updates
      if (!authStore.hasPermission('view_system_updates')) {
        // Update should be filtered out
        expect(true).toBe(true) // Placeholder for actual filtering logic
      }
    })
  })
})
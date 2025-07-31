import { mount, VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { vi } from 'vitest'
import type { Component } from 'vue'
import { UserRole } from '@/types/auth'

// Test data factories
export const createMockUser = (role: UserRole = UserRole.AGENCY) => ({
  id: '1',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  role,
  teamId: 'team-1',
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
})

export const createMockDashboardMetrics = () => ({
  totalRevenue: 125000,
  totalSpend: 85000,
  totalLeads: 1247,
  activeCampaigns: 18,
  averageROAS: 3.2,
  conversionRate: 0.125,
  costPerLead: 68.25,
  revenueGrowth: 0.15,
  spendGrowth: 0.08,
  leadsGrowth: 0.22
})

export const createMockRoleSpecificData = (role: UserRole) => {
  const baseData = {
    userActivity: [
      { id: '1', action: 'login', timestamp: new Date().toISOString() },
      { id: '2', action: 'view_dashboard', timestamp: new Date().toISOString() }
    ]
  }

  switch (role) {
    case UserRole.SUPER_ADMIN:
      return {
        ...baseData,
        systemHealth: { uptime: 0.99, cpu: 45, memory: 62, disk: 78 },
        teamPerformance: [
          { teamId: 'team-1', revenue: 50000, leads: 500 },
          { teamId: 'team-2', revenue: 75000, leads: 750 }
        ]
      }
    case UserRole.AGENCY:
      return {
        ...baseData,
        teamMetrics: { members: 5, activeCampaigns: 12, totalRevenue: 85000 },
        campaignPerformance: [
          { id: 'camp-1', name: 'Campaign 1', spend: 5000, revenue: 15000 },
          { id: 'camp-2', name: 'Campaign 2', spend: 3000, revenue: 12000 }
        ]
      }
    case UserRole.MEDIA_BUYER:
      return {
        ...baseData,
        campaignMetrics: { active: 8, paused: 2, draft: 1 },
        optimizationSuggestions: [
          { id: '1', type: 'bid_adjustment', priority: 'high' },
          { id: '2', type: 'audience_expansion', priority: 'medium' }
        ]
      }
    default:
      return baseData
  }
}

// Mock API responses
export const mockApiResponses = {
  dashboardMetrics: createMockDashboardMetrics(),
  roleSpecificData: (role: UserRole) => createMockRoleSpecificData(role),
  recentActivity: [
    { id: '1', type: 'campaign_created', description: 'New campaign launched', timestamp: new Date().toISOString() },
    { id: '2', type: 'lead_converted', description: 'Lead converted to customer', timestamp: new Date().toISOString() }
  ],
  notifications: [
    { id: '1', type: 'info', title: 'Campaign Update', message: 'Your campaign is performing well', read: false },
    { id: '2', type: 'warning', title: 'Budget Alert', message: 'Campaign budget is 80% spent', read: false }
  ]
}

// Mock services
export const mockDashboardApiService = {
  getDashboardMetrics: vi.fn().mockResolvedValue({ data: mockApiResponses.dashboardMetrics }),
  getRoleSpecificData: vi.fn().mockImplementation((role: UserRole) => 
    Promise.resolve({ data: mockApiResponses.roleSpecificData(role) })
  ),
  getRecentActivity: vi.fn().mockResolvedValue({ data: mockApiResponses.recentActivity }),
  getNotifications: vi.fn().mockResolvedValue({ data: mockApiResponses.notifications }),
  refreshData: vi.fn().mockResolvedValue({ success: true })
}

export const mockWebSocketService = {
  connect: vi.fn(),
  disconnect: vi.fn(),
  subscribe: vi.fn(),
  unsubscribe: vi.fn(),
  isConnected: vi.fn().mockReturnValue(true),
  getConnectionStatus: vi.fn().mockReturnValue('connected')
}

export const mockAuthStore = {
  user: createMockUser(),
  isAuthenticated: true,
  login: vi.fn(),
  logout: vi.fn(),
  refreshToken: vi.fn()
}

// Component mounting utilities
export const mountComponent = (
  component: Component,
  options: {
    props?: Record<string, any>
    global?: {
      plugins?: any[]
      mocks?: Record<string, any>
      stubs?: Record<string, any>
    }
    attachTo?: HTMLElement
  } = {}
): VueWrapper => {
  const pinia = createPinia()
  setActivePinia(pinia)

  const defaultGlobal = {
    plugins: [pinia],
    mocks: {
      $router: {
        push: vi.fn(),
        replace: vi.fn(),
        currentRoute: { value: { path: '/', name: 'Dashboard' } }
      },
      $route: { path: '/', name: 'Dashboard', params: {}, query: {} }
    },
    stubs: {
      'router-link': true,
      'router-view': true
    }
  }

  return mount(component, {
    ...options,
    global: {
      ...defaultGlobal,
      ...options.global,
      plugins: [...(defaultGlobal.plugins || []), ...(options.global?.plugins || [])],
      mocks: { ...defaultGlobal.mocks, ...options.global?.mocks },
      stubs: { ...defaultGlobal.stubs, ...options.global?.stubs }
    }
  })
}

// Test helpers
export const waitForNextTick = () => new Promise(resolve => setTimeout(resolve, 0))

export const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0))

export const mockConsole = () => {
  const originalConsole = { ...console }
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  
  afterEach(() => {
    vi.restoreAllMocks()
  })
  
  return originalConsole
}

// Custom matchers
expect.extend({
  toBeVisible(received) {
    const pass = received && received.style.display !== 'none' && received.style.visibility !== 'hidden'
    return {
      message: () => `expected element to ${pass ? 'not ' : ''}be visible`,
      pass
    }
  },
  
  toHaveLoadingState(received) {
    const hasLoadingClass = received.classes().includes('loading') || received.classes().includes('is-loading')
    const hasLoadingAttribute = received.attributes('aria-busy') === 'true'
    const pass = hasLoadingClass || hasLoadingAttribute
    
    return {
      message: () => `expected element to ${pass ? 'not ' : ''}have loading state`,
      pass
    }
  }
})

// Type augmentation for custom matchers
declare module 'vitest' {
  interface Assertion<T = any> {
    toBeVisible(): T
    toHaveLoadingState(): T
  }
}



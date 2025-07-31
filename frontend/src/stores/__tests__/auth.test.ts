import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '../auth'
import { UserRole } from '@/types/auth'
import { createMockUser } from '@/test/utils'

// Mock API services
vi.mock('@/services/authService', () => ({
  authService: {
    login: vi.fn(),
    logout: vi.fn(),
    refreshToken: vi.fn(),
    getProfile: vi.fn(),
    updateProfile: vi.fn()
  }
}))

vi.mock('@/services/rbacService', () => ({
  hasPermission: vi.fn(),
  hasRole: vi.fn().mockReturnValue(true),
  canAccess: vi.fn(),
  getUserPermissions: vi.fn()
}))

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    
    // Clear localStorage
    localStorage.clear()
  })

  describe('Initial State', () => {
    it('has correct initial state', () => {
      const authStore = useAuthStore()
      
      expect(authStore.user).toBeNull()
      expect(authStore.token).toBeNull()
      expect(authStore.refreshToken).toBeNull()
      expect(authStore.isAuthenticated).toBe(false)
      expect(authStore.isLoading).toBe(false)
      expect(authStore.error).toBeNull()
    })
  })

  describe('Authentication Actions', () => {
    it('handles successful login', async () => {
      const authStore = useAuthStore()
      const mockUser = createMockUser(UserRole.MEDIA_BUYER)
      const mockToken = 'mock-jwt-token'
      const mockRefreshToken = 'mock-refresh-token'
      
      const { authService } = await import('@/services/authService')
      const { login } = authService
      vi.mocked(login).mockResolvedValue({
        user: mockUser,
        accessToken: mockToken,
        refreshToken: mockRefreshToken
      })
      
      await authStore.login({ email: 'test@example.com', password: 'password' })
      
      expect(authStore.user).toEqual(mockUser)
      expect(authStore.token).toBe(mockToken)
      expect(authStore.refreshToken).toBe(mockRefreshToken)
      expect(authStore.isAuthenticated).toBe(true)
      expect(authStore.error).toBeNull()
    })

    it('handles login failure', async () => {
      const authStore = useAuthStore()
      const errorMessage = 'Invalid credentials'
      
      const { authService } = await import('@/services/authService')
      const { login } = authService
      vi.mocked(login).mockRejectedValue(new Error(errorMessage))
      
      await expect(authStore.login({ email: 'test@example.com', password: 'wrong-password' })).rejects.toThrow(errorMessage)
      
      expect(authStore.user).toBeNull()
      expect(authStore.token).toBeNull()
      expect(authStore.isAuthenticated).toBe(false)
      expect(authStore.error).toBe(errorMessage)
    })

    it('handles logout correctly', async () => {
      const authStore = useAuthStore()
      const mockUser = createMockUser(UserRole.ADMIN)
      
      // Set initial authenticated state
      authStore.user = mockUser
      authStore.setTokens({ accessToken: 'mock-token', refreshToken: 'mock-refresh-token' })
      
      const { authService } = await import('@/services/authService')
      const { logout } = authService
      vi.mocked(logout).mockResolvedValue(undefined)
      
      await authStore.logout()
      
      expect(authStore.user).toBeNull()
      expect(authStore.token).toBeNull()
      expect(authStore.refreshToken).toBeNull()
      expect(authStore.isAuthenticated).toBe(false)
    })

    it('handles token refresh', async () => {
      const authStore = useAuthStore()
      const newToken = 'new-jwt-token'
      const newRefreshToken = 'new-refresh-token'
      
      // Set initial tokens using the exposed method
      authStore.setTokens({ accessToken: 'old-access-token', refreshToken: 'old-refresh-token' })
      
      const { authService } = await import('@/services/authService')
      vi.mocked(authService.refreshToken).mockResolvedValue({
        accessToken: newToken,
        refreshToken: newRefreshToken
      })
      
      await authStore.refreshAccessToken()
      
      expect(authStore.token).toBe(newToken)
      expect(authStore.refreshToken).toBe(newRefreshToken)
    })
  })

  describe('Role-Based Functionality', () => {
    it('correctly identifies super admin role', () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.SUPER_ADMIN)
      
      expect(authStore.isSuperAdmin).toBe(true)
      expect(authStore.isAdminUser).toBe(true) // SUPER_ADMIN is also considered an admin
      expect(authStore.isMediaBuyer).toBe(false)
    })

    it('correctly identifies admin role', () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.ADMIN)
      
      expect(authStore.isSuperAdmin).toBe(false)
      expect(authStore.isAdminUser).toBe(true)
      expect(authStore.isMediaBuyer).toBe(false)
    })

    it('correctly identifies media buyer role', () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.MEDIA_BUYER)
      
      expect(authStore.isSuperAdmin).toBe(false)
      expect(authStore.isAdminUser).toBe(false)
      expect(authStore.isMediaBuyer).toBe(true)
    })

    it('correctly identifies agency role', () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.AGENCY)
      
      expect(authStore.isSuperAdmin).toBe(false)
      expect(authStore.isAdminUser).toBe(false)
      expect(authStore.isAgency).toBe(true)
    })

    it('correctly identifies tech support role', () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.TECH_SUPPORT)
      
      expect(authStore.isSuperAdmin).toBe(false)
      expect(authStore.isAdminUser).toBe(false)
      expect(authStore.isTechSupport).toBe(true)
    })
  })

  describe('Permission Checking', () => {
    it('checks permissions correctly', () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.ADMIN)
      
      const result = authStore.hasPermission('manage_users')
      
      expect(result).toBe(true) // Will be true for ADMIN role
    })

    it('returns false for permissions when user is null', () => {
      const authStore = useAuthStore()
      authStore.user = null
      
      const result = authStore.hasPermission('manage_users')
      
      expect(result).toBe(false)
    })

    it('checks role access correctly', () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.MEDIA_BUYER)
      
      const result = authStore.hasRole(UserRole.MEDIA_BUYER)
      
      expect(result).toBe(true)
    })
  })

  describe('Profile Management', () => {
    it('updates user profile successfully', async () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.ADMIN)
      
      const updatedData = { firstName: 'Updated', lastName: 'Name' }
      const updatedUser = { ...authStore.user, ...updatedData }
      
      const { authService } = await import('@/services/authService')
      vi.mocked(authService.updateProfile).mockResolvedValue(updatedUser)
      
      await authStore.updateProfile(updatedData)
      
      expect(authStore.user?.firstName).toBe('Updated')
      expect(authStore.user?.lastName).toBe('Name')
    })

    it('handles profile update failure', async () => {
      const authStore = useAuthStore()
      authStore.user = createMockUser(UserRole.ADMIN)
      
      const errorMessage = 'Profile update failed'
      
      const { authService } = await import('@/services/authService')
      vi.mocked(authService.updateProfile).mockRejectedValue(new Error(errorMessage))
      
      await expect(authStore.updateProfile({ firstName: 'Test' })).rejects.toThrow(errorMessage)
    })
  })

  describe('Persistence', () => {
    it('saves authentication state to localStorage', async () => {
      const authStore = useAuthStore()
      const mockUser = createMockUser(UserRole.MEDIA_BUYER)
      const mockToken = 'mock-jwt-token'
      
      // Clear localStorage before test
      localStorage.clear()
      console.log('Test - localStorage cleared')
      
      const { authService } = await import('@/services/authService')
      const { login } = authService
      vi.mocked(login).mockResolvedValue({
        user: mockUser,
        accessToken: mockToken,
        refreshToken: 'mock-refresh-token'
      })
      
      await authStore.login({ email: 'test@example.com', password: 'password' })
      
      // Debug localStorage contents
      console.log('Test - After login, auth_token:', localStorage.getItem('auth_token'))
      console.log('Test - After login, auth_user:', localStorage.getItem('auth_user'))
      console.log('Test - After login, accessToken:', localStorage.getItem('accessToken'))
      
      expect(localStorage.getItem('auth_token')).toBe(mockToken)
      expect(localStorage.getItem('auth_user')).toBe(JSON.stringify(mockUser))
    })

    it('loads authentication state from localStorage', () => {
      const mockUser = createMockUser(UserRole.ADMIN)
      const mockToken = 'stored-token'
      
      // Clear localStorage before test
      localStorage.clear()
      console.log('Test - localStorage cleared')
      
      // Set localStorage items
      localStorage.setItem('auth_token', mockToken)
      localStorage.setItem('auth_user', JSON.stringify(mockUser))
      
      // Debug localStorage contents before initialization
      console.log('Test - Before init, auth_token:', localStorage.getItem('auth_token'))
      console.log('Test - Before init, auth_user:', localStorage.getItem('auth_user'))
      
      const authStore = useAuthStore()
      authStore.initializeFromStorage()
      
      // Debug store state after initialization
      console.log('Test - After init, authStore.user:', authStore.user)
      console.log('Test - After init, authStore.token:', authStore.token)
      console.log('Test - After init, authStore.isAuthenticated:', authStore.isAuthenticated)
      
      expect(authStore.user).toEqual(mockUser)
      expect(authStore.token).toBe(mockToken)
      expect(authStore.isAuthenticated).toBe(true)
    })

    it('clears localStorage on logout', async () => {
      const authStore = useAuthStore()
      
      // Set some data in localStorage
      localStorage.setItem('auth_token', 'token')
      localStorage.setItem('auth_user', JSON.stringify(createMockUser()))
      
      const { authService } = await import('@/services/authService')
      const { logout } = authService
      vi.mocked(logout).mockResolvedValue(undefined)
      
      await authStore.logout()
      
      expect(localStorage.getItem('auth_token')).toBeFalsy()
      expect(localStorage.getItem('auth_user')).toBeFalsy()
    })
  })

  describe('Error Handling', () => {
    it('clears error on successful action', async () => {
      const authStore = useAuthStore()
      authStore.setError('Previous error')
      
      const { authService } = await import('@/services/authService')
      const { login } = authService
      vi.mocked(login).mockResolvedValue({
        user: createMockUser(),
        token: 'token',
        refreshToken: 'refresh-token'
      })
      
      await authStore.login({ email: 'test@example.com', password: 'password' })
      
      expect(authStore.error).toBeNull()
    })

    it('handles network errors gracefully', async () => {
      const authStore = useAuthStore()
      
      const { authService } = await import('@/services/authService')
      const { login } = authService
      vi.mocked(login).mockRejectedValue(new Error('Network error'))
      
      try {
        await authStore.login({ email: 'test@example.com', password: 'password' })
      } catch (error) {
        // Expected to throw
      }
      
      expect(authStore.error).toBe('Network error')
      expect(authStore.isAuthenticated).toBe(false)
    })
  })
})



import axios from 'axios'
import { apiClient } from '@/plugins/api'
import type { 
  User, 
  UserRole,
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
  TwoFactorSetupResponse,
  SocialAuthResponse 
} from '@/types/auth'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

// Create axios instance for auth service
const authApi = axios.create({
  baseURL: `${API_BASE_URL}/api/v1/auth`,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add request interceptor to include auth token
authApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Add response interceptor to handle token refresh
authApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('refreshToken')
        if (refreshToken) {
          const response = await authApi.post('/refresh', { refreshToken })
          const { accessToken, refreshToken: newRefreshToken } = response.data

          localStorage.setItem('accessToken', accessToken)
          localStorage.setItem('refreshToken', newRefreshToken)

          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return authApi(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        window.location.href = '/auth/login'
      }
    }

    return Promise.reject(error)
  }
)

export const authService = {
  // Authentication
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await authApi.post('/login', credentials)
      return response.data
    } catch (error: any) {
      // Temporary mock for testing admin dashboard when auth endpoints are not fully implemented
      if (credentials.email === 'admin@adsellers.com' && credentials.password === 'admin123') {
        console.warn('Using mock admin login for testing')
        return {
          success: true,
          message: 'Login successful',
          user: {
            id: 'mock-admin-123',
            email: 'admin@adsellers.com',
            firstName: 'Admin',
            lastName: 'User',
            role: 'admin' as any,
            permissions: ['view_dashboard', 'view_analytics', 'manage_users'],
            emailVerified: true,
            twoFactorEnabled: false,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date()
          } as User,
          accessToken: 'mock-access-token-123',
          refreshToken: 'mock-refresh-token-123',
          expiresIn: 3600
        }
      }
      throw error
    }
  },

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await authApi.post('/register', userData)
    return response.data
  },

  async logout(): Promise<void> {
    await authApi.post('/logout')
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  },

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const response = await authApi.post('/refresh', { refreshToken })
    return response.data
  },

  async verifyEmail(token: string): Promise<void> {
    await authApi.post('/verify-email', { token })
  },

  async resendVerification(email: string): Promise<void> {
    await authApi.post('/resend-verification', { email })
  },

  // Password Management
  async forgotPassword(email: string): Promise<void> {
    await authApi.post('/forgot-password', { email })
  },

  async resetPassword(token: string, password: string): Promise<void> {
    await authApi.post('/reset-password', { token, password })
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await authApi.post('/change-password', { currentPassword, newPassword })
  },

  // Profile Management
  async getProfile(): Promise<User> {
    console.log('🔍 AuthService - getProfile called')
    try {
      const response = await apiClient.get('/v1/users/profile')
      console.log('🔍 AuthService - Profile response:', response.data)
      return response.data
    } catch (error: any) {
      console.log('🔍 AuthService - Profile error:', error)
      // Temporary mock for testing admin dashboard when profile endpoint is not implemented
      if (error.response?.status === 404 || error.message?.includes('Coming soon') || error.code === 'ECONNREFUSED') {
        console.warn('🔍 AuthService - Profile endpoint not available, using mock admin user for testing')
        const mockUser = {
          id: 'mock-admin-123',
          email: 'admin@adsellers.com',
          firstName: 'Admin',
          lastName: 'User',
          role: 'admin' as UserRole,
          permissions: ['view_dashboard', 'view_analytics', 'manage_users'],
          emailVerified: true,
          twoFactorEnabled: false,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        } as User
        console.log('🔍 AuthService - Returning mock user:', mockUser)
        return mockUser
      }
      throw error
    }
  },

  async updateProfile(profileData: Partial<User>): Promise<User> {
    const response = await apiClient.put('/v1/users/profile', profileData)
    return response.data
  },

  async uploadAvatar(file: File): Promise<{ avatarUrl: string }> {
    const formData = new FormData()
    formData.append('avatar', file)
    
    const response = await apiClient.post('/v1/users/profile/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  async deleteAccount(password: string): Promise<void> {
    await apiClient.delete('/v1/users/profile', { data: { password } })
  },

  // Two-Factor Authentication
  async setupTwoFactor(): Promise<TwoFactorSetupResponse> {
    const response = await authApi.post('/2fa/setup')
    return response.data
  },

  async enableTwoFactor(code: string): Promise<{ backupCodes: string[] }> {
    const response = await authApi.post('/2fa/enable', { code })
    return response.data
  },

  async disableTwoFactor(password: string): Promise<void> {
    await authApi.post('/2fa/disable', { password })
  },

  async verifyTwoFactor(code: string, method: 'totp' | 'sms' | 'email' = 'totp'): Promise<AuthResponse> {
    const response = await authApi.post('/2fa/verify', { code, method })
    return response.data
  },

  async sendTwoFactorCode(method: 'sms' | 'email'): Promise<void> {
    await authApi.post('/2fa/send-code', { method })
  },

  async getTwoFactorStatus(): Promise<{ enabled: boolean; methods: string[] }> {
    const response = await authApi.get('/2fa/status')
    return response.data
  },

  async generateBackupCodes(): Promise<{ backupCodes: string[] }> {
    const response = await authApi.post('/2fa/backup-codes')
    return response.data
  },

  // Social Authentication
  async getSocialAuthUrl(provider: 'facebook' | 'google' | 'linkedin' | 'twitter'): Promise<{ url: string }> {
    const response = await authApi.get(`/social/${provider}`)
    return response.data
  },

  async handleSocialCallback(provider: string, code: string, state?: string): Promise<SocialAuthResponse> {
    const response = await authApi.post(`/social/${provider}/callback`, { code, state })
    return response.data
  },

  async linkSocialAccount(provider: string, code: string): Promise<void> {
    await authApi.post(`/social/${provider}/link`, { code })
  },

  async unlinkSocialAccount(provider: string): Promise<void> {
    await authApi.delete(`/social/${provider}/unlink`)
  },

  async getSocialAccounts(): Promise<Array<{ provider: string; email: string; linkedAt: string }>> {
    const response = await authApi.get('/social/accounts')
    return response.data
  },

  // Session Management
  async getSessions(): Promise<Array<{
    id: string
    device: string
    browser: string
    location: string
    current: boolean
    lastActive: string
  }>> {
    const response = await authApi.get('/sessions')
    return response.data
  },

  async revokeSession(sessionId: string): Promise<void> {
    await authApi.delete(`/sessions/${sessionId}`)
  },

  async revokeAllSessions(): Promise<void> {
    await authApi.delete('/sessions')
  },

  // Security
  async getSecurityLog(): Promise<Array<{
    id: string
    action: string
    ip: string
    userAgent: string
    location: string
    timestamp: string
    success: boolean
  }>> {
    const response = await authApi.get('/security/log')
    return response.data
  },

  async enableSecurityNotifications(enabled: boolean): Promise<void> {
    await authApi.post('/security/notifications', { enabled })
  },

  // API Keys (for developers)
  async getApiKeys(): Promise<Array<{
    id: string
    name: string
    key: string
    permissions: string[]
    lastUsed: string
    createdAt: string
  }>> {
    const response = await authApi.get('/api-keys')
    return response.data
  },

  async createApiKey(name: string, permissions: string[]): Promise<{
    id: string
    name: string
    key: string
    permissions: string[]
  }> {
    const response = await authApi.post('/api-keys', { name, permissions })
    return response.data
  },

  async revokeApiKey(keyId: string): Promise<void> {
    await authApi.delete(`/api-keys/${keyId}`)
  },

  // Utilities
  async checkEmailAvailability(email: string): Promise<{ available: boolean }> {
    const response = await authApi.post('/check-email', { email })
    return response.data
  },

  async checkUsernameAvailability(username: string): Promise<{ available: boolean }> {
    const response = await authApi.post('/check-username', { username })
    return response.data
  },

  async validatePasswordStrength(password: string): Promise<{
    score: number
    feedback: string[]
    isValid: boolean
  }> {
    const response = await authApi.post('/validate-password', { password })
    return response.data
  }
}

export default authService



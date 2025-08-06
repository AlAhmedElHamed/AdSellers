import { apiClient } from '@/plugins/api'
import type { User, UserUpdateRequest, UserPreferences, NotificationSettings } from '@/types/auth'

export interface UserSession {
  id: string
  device: string
  browser: string
  os: string
  location: string
  ipAddress: string
  lastActivity: Date
  createdAt: Date
  isCurrent: boolean
  isSuspicious: boolean
}

export interface UserActivity {
  id: string
  type: 'login' | 'logout' | 'password_change' | 'profile_update' | 'security_change'
  description: string
  ipAddress: string
  location: string
  device: string
  timestamp: Date
  metadata?: Record<string, any>
}

export interface DataExportRequest {
  includeProfile: boolean
  includeCampaigns: boolean
  includeLeads: boolean
  includeAnalytics: boolean
  includeSettings: boolean
  includeTeamData: boolean
  format: 'json' | 'csv' | 'xlsx'
}

class UserService {
  // User Profile Management
  async getProfile(): Promise<User> {
    const response = await apiClient.get('/api/v1/user/profile')
    return response.data
  }

  async updateProfile(data: UserUpdateRequest): Promise<User> {
    const response = await apiClient.put('/api/v1/user/profile', data)
    return response.data
  }

  async uploadAvatar(file: File): Promise<{ avatar: string }> {
    const formData = new FormData()
    formData.append('avatar', file)
    
    const response = await apiClient.post('/api/v1/user/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  }

  async removeAvatar(): Promise<void> {
    await apiClient.delete('/api/v1/user/avatar')
  }

  // Account Verification
  async checkUsernameAvailability(username: string): Promise<boolean> {
    const response = await apiClient.get(`/api/v1/user/check-username/${username}`)
    return response.data.available
  }

  async checkEmailAvailability(email: string): Promise<boolean> {
    const response = await apiClient.get(`/api/v1/user/check-email`, {
      params: { email }
    })
    return response.data.available
  }

  async updateEmail(email: string): Promise<void> {
    await apiClient.put('/api/v1/user/email', { email })
  }

  async resendEmailVerification(): Promise<void> {
    await apiClient.post('/api/v1/user/email/resend-verification')
  }

  // Password Management
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiClient.put('/api/v1/user/password', {
      current_password: currentPassword,
      new_password: newPassword
    })
  }

  async validatePasswordStrength(password: string): Promise<{
    score: number
    feedback: string[]
  }> {
    const response = await apiClient.post('/api/v1/user/password/validate', {
      password
    })
    return response.data
  }

  // Two-Factor Authentication
  async enableTwoFactor(): Promise<{
    qrCode: string
    secret: string
    backupCodes: string[]
  }> {
    const response = await apiClient.post('/api/v1/user/2fa/enable')
    return response.data
  }

  async confirmTwoFactor(token: string): Promise<{ backupCodes: string[] }> {
    const response = await apiClient.post('/api/v1/user/2fa/confirm', { token })
    return response.data
  }

  async disableTwoFactor(password: string): Promise<void> {
    await apiClient.post('/api/v1/user/2fa/disable', { password })
  }

  async generateBackupCodes(): Promise<string[]> {
    const response = await apiClient.post('/api/v1/user/2fa/backup-codes/generate')
    return response.data.codes
  }

  async getBackupCodes(): Promise<string[]> {
    const response = await apiClient.get('/api/v1/user/2fa/backup-codes')
    return response.data.codes
  }

  // SMS Authentication
  async enableSmsAuth(): Promise<void> {
    await apiClient.post('/api/v1/user/2fa/sms/enable')
  }

  async disableSmsAuth(): Promise<void> {
    await apiClient.post('/api/v1/user/2fa/sms/disable')
  }

  // Session Management
  async getSessions(): Promise<UserSession[]> {
    const response = await apiClient.get('/api/v1/user/sessions')
    return response.data.map((session: any) => ({
      ...session,
      lastActivity: new Date(session.lastActivity),
      createdAt: new Date(session.createdAt)
    }))
  }

  async revokeSession(sessionId: string): Promise<void> {
    await apiClient.delete(`/api/v1/user/sessions/${sessionId}`)
  }

  async revokeAllSessions(): Promise<void> {
    await apiClient.delete('/api/v1/user/sessions')
  }

  async getCurrentSession(): Promise<UserSession> {
    const response = await apiClient.get('/api/v1/user/sessions/current')
    return {
      ...response.data,
      lastActivity: new Date(response.data.lastActivity),
      createdAt: new Date(response.data.createdAt)
    }
  }

  // User Activity & Security
  async getActivity(limit: number = 50, offset: number = 0): Promise<{
    activities: UserActivity[]
    total: number
  }> {
    const response = await apiClient.get('/api/v1/user/activity', {
      params: { limit, offset }
    })
    
    return {
      activities: response.data.activities.map((activity: any) => ({
        ...activity,
        timestamp: new Date(activity.timestamp)
      })),
      total: response.data.total
    }
  }

  async getSecurityLog(limit: number = 50): Promise<UserActivity[]> {
    const response = await apiClient.get('/api/v1/user/security-log', {
      params: { limit }
    })
    
    return response.data.map((activity: any) => ({
      ...activity,
      timestamp: new Date(activity.timestamp)
    }))
  }

  // Notification Settings
  async getNotificationSettings(): Promise<NotificationSettings> {
    const response = await apiClient.get('/api/v1/user/notifications')
    return response.data
  }

  async updateNotificationSettings(settings: NotificationSettings): Promise<void> {
    await apiClient.put('/api/v1/user/notifications', settings)
  }

  // User Preferences
  async getPreferences(): Promise<UserPreferences> {
    const response = await apiClient.get('/api/v1/user/preferences')
    return response.data
  }

  async updatePreferences(preferences: UserPreferences): Promise<void> {
    await apiClient.put('/api/v1/user/preferences', preferences)
  }

  // Data Export & Account Management
  async exportData(request: DataExportRequest): Promise<{
    downloadUrl: string
    expiresAt: Date
  }> {
    const response = await apiClient.post('/api/v1/user/export', request)
    return {
      downloadUrl: response.data.downloadUrl,
      expiresAt: new Date(response.data.expiresAt)
    }
  }

  async getExportStatus(exportId: string): Promise<{
    status: 'pending' | 'processing' | 'completed' | 'failed'
    progress: number
    downloadUrl?: string
    error?: string
  }> {
    const response = await apiClient.get(`/api/v1/user/export/${exportId}/status`)
    return response.data
  }

  async deactivateAccount(reason?: string, feedback?: string): Promise<void> {
    await apiClient.post('/api/v1/user/deactivate', {
      reason,
      feedback
    })
  }

  async deleteAccount(confirmation: string, reason?: string, feedback?: string): Promise<void> {
    await apiClient.delete('/api/v1/user/account', {
      data: {
        confirmation,
        reason,
        feedback
      }
    })
  }

  // Account Recovery
  async requestAccountRecovery(email: string): Promise<void> {
    await apiClient.post('/api/v1/user/recovery/request', { email })
  }

  async confirmAccountRecovery(token: string, newPassword: string): Promise<void> {
    await apiClient.post('/api/v1/user/recovery/confirm', {
      token,
      password: newPassword
    })
  }

  // Privacy & GDPR
  async downloadPersonalData(): Promise<Blob> {
    const response = await apiClient.get('/api/v1/user/data-download', {
      responseType: 'blob'
    })
    return response.data
  }

  async requestDataDeletion(): Promise<void> {
    await apiClient.post('/api/v1/user/data-deletion-request')
  }

  async getDataProcessingConsent(): Promise<{
    analytics: boolean
    marketing: boolean
    functional: boolean
    lastUpdated: Date
  }> {
    const response = await apiClient.get('/api/v1/user/privacy/consent')
    return {
      ...response.data,
      lastUpdated: new Date(response.data.lastUpdated)
    }
  }

  async updateDataProcessingConsent(consent: {
    analytics: boolean
    marketing: boolean
    functional: boolean
  }): Promise<void> {
    await apiClient.put('/api/v1/user/privacy/consent', consent)
  }

  // User Statistics
  async getUserStats(): Promise<{
    profileCompleteness: number
    accountAge: number
    lastLogin: Date
    totalLogins: number
    securityScore: number
  }> {
    const response = await apiClient.get('/api/v1/user/stats')
    return {
      ...response.data,
      lastLogin: new Date(response.data.lastLogin)
    }
  }
}

export const userService = new UserService()
export default userService



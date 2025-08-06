import { apiClient } from '@/plugins/api'

export interface SocialMediaAccount {
  id: string
  platform: SocialPlatform
  accountId: string
  accountName: string
  accessToken: string
  refreshToken?: string
  isActive: boolean
  permissions: string[]
  expiresAt?: Date
  connectedAt: Date
  lastSyncAt?: Date
}

export type SocialPlatform = 'facebook' | 'instagram' | 'google' | 'linkedin' | 'twitter' | 'tiktok' | 'snapchat' | 'pinterest'

export interface FacebookAdsAccount {
  id: string
  name: string
  accountId: string
  currency: string
  timezone: string
  businessId?: string
  isActive: boolean
}

export interface GoogleAdsAccount {
  id: string
  name: string
  customerId: string
  currency: string
  timezone: string
  isActive: boolean
}

export interface LinkedInAdsAccount {
  id: string
  name: string
  accountId: string
  currency: string
  isActive: boolean
}

export interface AdAccount {
  id: string
  platform: SocialPlatform
  name: string
  accountId: string
  currency: string
  timezone?: string
  isActive: boolean
  balance?: number
  spendCap?: number
}

export interface CampaignSyncResult {
  campaignId: string
  platform: SocialPlatform
  platformCampaignId: string
  status: 'success' | 'error' | 'pending'
  message?: string
  metrics?: {
    impressions: number
    clicks: number
    spend: number
    conversions: number
  }
}

export interface PlatformMetrics {
  platform: SocialPlatform
  impressions: number
  clicks: number
  spend: number
  conversions: number
  ctr: number
  cpc: number
  cpm: number
  conversionRate: number
  lastUpdated: Date
}

export interface AudienceInsight {
  platform: SocialPlatform
  demographics: {
    age: { range: string; percentage: number }[]
    gender: { type: string; percentage: number }[]
    location: { name: string; percentage: number }[]
  }
  interests: { name: string; affinity: number }[]
  behaviors: { name: string; percentage: number }[]
  devices: { type: string; percentage: number }[]
}

export interface ConnectAccountRequest {
  platform: SocialPlatform
  authCode?: string
  redirectUri?: string
  scopes?: string[]
}

class SocialMediaService {
  // Account Management
  async getConnectedAccounts(teamId: string): Promise<SocialMediaAccount[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/social-accounts`)
    return response.data.map((account: any) => ({
      ...account,
      connectedAt: new Date(account.connectedAt),
      lastSyncAt: account.lastSyncAt ? new Date(account.lastSyncAt) : undefined,
      expiresAt: account.expiresAt ? new Date(account.expiresAt) : undefined
    }))
  }

  async connectAccount(teamId: string, data: ConnectAccountRequest): Promise<SocialMediaAccount> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/social-accounts/connect`, data)
    return {
      ...response.data,
      connectedAt: new Date(response.data.connectedAt),
      lastSyncAt: response.data.lastSyncAt ? new Date(response.data.lastSyncAt) : undefined,
      expiresAt: response.data.expiresAt ? new Date(response.data.expiresAt) : undefined
    }
  }

  async disconnectAccount(teamId: string, accountId: string): Promise<void> {
    await apiClient.delete(`/api/v1/teams/${teamId}/social-accounts/${accountId}`)
  }

  async refreshAccountToken(teamId: string, accountId: string): Promise<SocialMediaAccount> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/social-accounts/${accountId}/refresh`)
    return {
      ...response.data,
      connectedAt: new Date(response.data.connectedAt),
      lastSyncAt: response.data.lastSyncAt ? new Date(response.data.lastSyncAt) : undefined,
      expiresAt: response.data.expiresAt ? new Date(response.data.expiresAt) : undefined
    }
  }

  // Ad Accounts
  async getAdAccounts(teamId: string, platform?: SocialPlatform): Promise<AdAccount[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/ad-accounts`, {
      params: platform ? { platform } : {}
    })
    return response.data
  }

  async getFacebookAdAccounts(teamId: string): Promise<FacebookAdsAccount[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/facebook/ad-accounts`)
    return response.data
  }

  async getGoogleAdAccounts(teamId: string): Promise<GoogleAdsAccount[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/google/ad-accounts`)
    return response.data
  }

  async getLinkedInAdAccounts(teamId: string): Promise<LinkedInAdsAccount[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/linkedin/ad-accounts`)
    return response.data
  }

  // Campaign Sync
  async syncCampaign(teamId: string, campaignId: string, platforms: SocialPlatform[]): Promise<CampaignSyncResult[]> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns/${campaignId}/sync`, {
      platforms
    })
    return response.data
  }

  async getSyncStatus(teamId: string, campaignId: string): Promise<CampaignSyncResult[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/campaigns/${campaignId}/sync-status`)
    return response.data
  }

  async syncAllCampaigns(teamId: string): Promise<{
    totalCampaigns: number
    syncedCampaigns: number
    errors: string[]
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns/sync-all`)
    return response.data
  }

  // Platform Metrics
  async getPlatformMetrics(teamId: string, dateRange?: {
    startDate: Date
    endDate: Date
  }): Promise<PlatformMetrics[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/social-metrics`, {
      params: dateRange
    })
    
    return response.data.map((metrics: any) => ({
      ...metrics,
      lastUpdated: new Date(metrics.lastUpdated)
    }))
  }

  async getCampaignPlatformMetrics(teamId: string, campaignId: string): Promise<PlatformMetrics[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/campaigns/${campaignId}/platform-metrics`)
    
    return response.data.map((metrics: any) => ({
      ...metrics,
      lastUpdated: new Date(metrics.lastUpdated)
    }))
  }

  // Audience Insights
  async getAudienceInsights(teamId: string, platform: SocialPlatform, campaignId?: string): Promise<AudienceInsight> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/audience-insights/${platform}`, {
      params: campaignId ? { campaignId } : {}
    })
    return response.data
  }

  async getAllAudienceInsights(teamId: string, campaignId?: string): Promise<AudienceInsight[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/audience-insights`, {
      params: campaignId ? { campaignId } : {}
    })
    return response.data
  }

  // Facebook Ads Integration
  async createFacebookCampaign(teamId: string, campaignId: string, adAccountId: string): Promise<{
    platformCampaignId: string
    status: string
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/facebook/campaigns`, {
      campaignId,
      adAccountId
    })
    return response.data
  }

  async updateFacebookCampaign(teamId: string, campaignId: string, platformCampaignId: string, updates: any): Promise<void> {
    await apiClient.put(`/api/v1/teams/${teamId}/facebook/campaigns/${platformCampaignId}`, {
      campaignId,
      updates
    })
  }

  async pauseFacebookCampaign(teamId: string, platformCampaignId: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/facebook/campaigns/${platformCampaignId}/pause`)
  }

  async resumeFacebookCampaign(teamId: string, platformCampaignId: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/facebook/campaigns/${platformCampaignId}/resume`)
  }

  // Google Ads Integration
  async createGoogleCampaign(teamId: string, campaignId: string, customerId: string): Promise<{
    platformCampaignId: string
    status: string
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/google/campaigns`, {
      campaignId,
      customerId
    })
    return response.data
  }

  async updateGoogleCampaign(teamId: string, campaignId: string, platformCampaignId: string, updates: any): Promise<void> {
    await apiClient.put(`/api/v1/teams/${teamId}/google/campaigns/${platformCampaignId}`, {
      campaignId,
      updates
    })
  }

  async pauseGoogleCampaign(teamId: string, platformCampaignId: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/google/campaigns/${platformCampaignId}/pause`)
  }

  async resumeGoogleCampaign(teamId: string, platformCampaignId: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/google/campaigns/${platformCampaignId}/resume`)
  }

  // LinkedIn Ads Integration
  async createLinkedInCampaign(teamId: string, campaignId: string, adAccountId: string): Promise<{
    platformCampaignId: string
    status: string
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/linkedin/campaigns`, {
      campaignId,
      adAccountId
    })
    return response.data
  }

  async updateLinkedInCampaign(teamId: string, campaignId: string, platformCampaignId: string, updates: any): Promise<void> {
    await apiClient.put(`/api/v1/teams/${teamId}/linkedin/campaigns/${platformCampaignId}`, {
      campaignId,
      updates
    })
  }

  async pauseLinkedInCampaign(teamId: string, platformCampaignId: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/linkedin/campaigns/${platformCampaignId}/pause`)
  }

  async resumeLinkedInCampaign(teamId: string, platformCampaignId: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/linkedin/campaigns/${platformCampaignId}/resume`)
  }

  // OAuth URLs
  async getFacebookAuthUrl(teamId: string, redirectUri: string): Promise<{ authUrl: string }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/facebook/auth-url`, {
      params: { redirectUri }
    })
    return response.data
  }

  async getGoogleAuthUrl(teamId: string, redirectUri: string): Promise<{ authUrl: string }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/google/auth-url`, {
      params: { redirectUri }
    })
    return response.data
  }

  async getLinkedInAuthUrl(teamId: string, redirectUri: string): Promise<{ authUrl: string }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/linkedin/auth-url`, {
      params: { redirectUri }
    })
    return response.data
  }

  // Bulk Operations
  async bulkSyncCampaigns(teamId: string, campaignIds: string[], platforms: SocialPlatform[]): Promise<{
    jobId: string
    status: 'started'
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns/bulk-sync`, {
      campaignIds,
      platforms
    })
    return response.data
  }

  async getBulkSyncStatus(teamId: string, jobId: string): Promise<{
    status: 'running' | 'completed' | 'failed'
    progress: number
    results: CampaignSyncResult[]
    errors: string[]
  }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/bulk-sync/${jobId}/status`)
    return response.data
  }

  // Platform Health Check
  async checkPlatformHealth(teamId: string): Promise<{
    platform: SocialPlatform
    status: 'healthy' | 'warning' | 'error'
    message: string
    lastChecked: Date
  }[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/platform-health`)
    return response.data.map((health: any) => ({
      ...health,
      lastChecked: new Date(health.lastChecked)
    }))
  }

  async testPlatformConnection(teamId: string, platform: SocialPlatform): Promise<{
    success: boolean
    message: string
    details?: any
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/platform-test/${platform}`)
    return response.data
  }

  // Reporting
  async exportPlatformReport(teamId: string, platform: SocialPlatform, dateRange: {
    startDate: Date
    endDate: Date
  }, format: 'csv' | 'xlsx' | 'pdf'): Promise<{
    downloadUrl: string
    expiresAt: Date
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/platform-reports/${platform}/export`, {
      dateRange,
      format
    })
    
    return {
      downloadUrl: response.data.downloadUrl,
      expiresAt: new Date(response.data.expiresAt)
    }
  }

  async getCrossplatformReport(teamId: string, dateRange: {
    startDate: Date
    endDate: Date
  }): Promise<{
    summary: {
      totalSpend: number
      totalImpressions: number
      totalClicks: number
      totalConversions: number
      averageCTR: number
      averageCPC: number
      averageROAS: number
    }
    platformBreakdown: PlatformMetrics[]
    topPerformingCampaigns: {
      campaignId: string
      campaignName: string
      platform: SocialPlatform
      metrics: any
    }[]
  }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/crossplatform-report`, {
      params: dateRange
    })
    
    return {
      ...response.data,
      platformBreakdown: response.data.platformBreakdown.map((metrics: any) => ({
        ...metrics,
        lastUpdated: new Date(metrics.lastUpdated)
      }))
    }
  }
}

export const socialMediaService = new SocialMediaService()
export default socialMediaService



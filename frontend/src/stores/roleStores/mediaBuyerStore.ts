import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { campaignService } from '@/services/campaignService'
import { analyticsService } from '@/services/analyticsService'
import DashboardApiService from '@/services/dashboardApiService'
import { aiOptimizationService } from '@/services/aiOptimizationService'
import { audienceService } from '@/services/audienceService'
import { bidManagementService } from '@/services/bidManagementService'
import { conversionService } from '@/services/conversionService'
import { competitorService } from '@/services/competitorService'

export interface Campaign {
  id: string
  name: string
  status: 'draft' | 'active' | 'paused' | 'completed'
  platform: 'facebook' | 'google' | 'tiktok' | 'snapchat' | 'twitter'
  budget: number
  spent: number
  impressions: number
  clicks: number
  conversions: number
  ctr: number
  cpc: number
  cpa: number
  roas: number
  startDate: Date
  endDate: Date
  objective: string
  targetAudience: any
  creatives: Creative[]
  lastOptimized: Date
}

export interface Creative {
  id: string
  name: string
  type: 'image' | 'video' | 'carousel' | 'collection'
  url: string
  thumbnailUrl?: string
  performance: {
    impressions: number
    clicks: number
    conversions: number
    ctr: number
    cpc: number
  }
  status: 'active' | 'paused' | 'rejected'
  createdAt: Date
}

export interface OptimizationSuggestion {
  id: string
  campaignId: string
  type: 'budget' | 'targeting' | 'creative' | 'bidding'
  priority: 'low' | 'medium' | 'high' | 'critical'
  title: string
  description: string
  expectedImpact: string
  confidence: number
  implementationEffort: 'low' | 'medium' | 'high'
  createdAt: Date
  applied: boolean
}

export interface PlatformAccount {
  platform: string
  accountId: string
  accountName: string
  status: 'connected' | 'disconnected' | 'error'
  lastSync: Date
  permissions: string[]
  spendLimit: number
  currentSpend: number
}

export interface PerformanceMetrics {
  totalSpend: number
  totalImpressions: number
  totalClicks: number
  totalConversions: number
  averageCTR: number
  averageCPC: number
  averageCPA: number
  averageROAS: number
  performanceTrend: number[]
  topPerformingCampaigns: Campaign[]
  underperformingCampaigns: Campaign[]
}

export interface AudienceSegment {
  id: string
  name: string
  size: number
  reach: number
  engagement: number
  conversion: number
  cpa: number
  demographics: {
    age: Record<string, number>
    gender: Record<string, number>
    education: Record<string, number>
    location: Record<string, number>
  }
  interests: string[]
  behaviors: string[]
  performance: {
    impressions: number
    clicks: number
    conversions: number
    ctr: number
    cpc: number
  }
}

export interface BidStrategy {
  id: string
  name: string
  platform: string
  type: 'manual' | 'automatic' | 'target_cpa' | 'target_roas' | 'maximize_clicks'
  status: 'active' | 'paused' | 'draft'
  targetValue?: number
  bidAdjustments: Record<string, number>
  performance: {
    avgCpc: number
    avgCpm: number
    winRate: number
    totalBids: number
  }
  campaigns: string[]
  createdAt: Date
  lastModified: Date
}

export interface ConversionEvent {
  id: string
  name: string
  type: 'purchase' | 'lead' | 'signup' | 'download' | 'custom'
  platform: string
  value: number
  currency: string
  attribution: {
    window: number
    model: 'first_click' | 'last_click' | 'linear' | 'time_decay'
  }
  tracking: {
    pixelId?: string
    conversionId?: string
    eventCode?: string
  }
  performance: {
    totalConversions: number
    conversionRate: number
    costPerConversion: number
    revenue: number
  }
  funnel: {
    impressions: number
    clicks: number
    landingPageViews: number
    conversions: number
  }
}

export interface Competitor {
  id: string
  name: string
  domain: string
  industry: string
  marketShare: number
  avgCpc: number
  adCount: number
  platforms: string[]
  topKeywords: string[]
  recentAds: {
    id: string
    title: string
    description: string
    imageUrl?: string
    platform: string
    firstSeen: Date
    lastSeen: Date
    estimatedSpend: number
  }[]
  insights: {
    strengths: string[]
    weaknesses: string[]
    opportunities: string[]
    threats: string[]
  }
}

export const useMediaBuyerStore = defineStore('mediaBuyer', () => {
  // State
  const campaigns = ref<Campaign[]>([])
  const creatives = ref<Creative[]>([])
  const optimizationSuggestions = ref<OptimizationSuggestion[]>([])
  const platformAccounts = ref<PlatformAccount[]>([])
  const performanceMetrics = ref<PerformanceMetrics | null>(null)
  const aiInsights = ref<any[]>([])
  const audienceSegments = ref<AudienceSegment[]>([])
  const bidStrategies = ref<BidStrategy[]>([])
  const conversionEvents = ref<ConversionEvent[]>([])
  const competitors = ref<Competitor[]>([])
  const isLoading = ref(false)
  const lastUpdated = ref<Date | null>(null)

  // Computed
  const activeCampaigns = computed(() => 
    campaigns.value.filter(campaign => campaign.status === 'active')
  )
  
  const pausedCampaigns = computed(() => 
    campaigns.value.filter(campaign => campaign.status === 'paused')
  )
  
  const draftCampaigns = computed(() => 
    campaigns.value.filter(campaign => campaign.status === 'draft')
  )
  
  const totalActiveBudget = computed(() => 
    activeCampaigns.value.reduce((total, campaign) => total + campaign.budget, 0)
  )
  
  const totalSpent = computed(() => 
    campaigns.value.reduce((total, campaign) => total + campaign.spent, 0)
  )
  
  const averageROAS = computed(() => {
    const activeWithROAS = activeCampaigns.value.filter(c => c.roas > 0)
    if (activeWithROAS.length === 0) return 0
    return activeWithROAS.reduce((sum, c) => sum + c.roas, 0) / activeWithROAS.length
  })
  
  const criticalOptimizations = computed(() => 
    optimizationSuggestions.value.filter(s => s.priority === 'critical' && !s.applied)
  )
  
  const highPriorityOptimizations = computed(() => 
    optimizationSuggestions.value.filter(s => s.priority === 'high' && !s.applied)
  )
  
  const connectedPlatforms = computed(() => 
    platformAccounts.value.filter(account => account.status === 'connected')
  )
  
  const campaignsByPlatform = computed(() => {
    const platformCounts: Record<string, number> = {}
    campaigns.value.forEach(campaign => {
      platformCounts[campaign.platform] = (platformCounts[campaign.platform] || 0) + 1
    })
    return platformCounts
  })
  
  const topPerformingCreatives = computed(() => 
    creatives.value
      .filter(creative => creative.status === 'active')
      .sort((a, b) => b.performance.ctr - a.performance.ctr)
      .slice(0, 5)
  )

  const topAudienceSegments = computed(() => 
    audienceSegments.value
      .sort((a, b) => b.performance.ctr - a.performance.ctr)
      .slice(0, 5)
  )

  const activeBidStrategies = computed(() => 
    bidStrategies.value.filter(strategy => strategy.status === 'active')
  )

  const totalConversions = computed(() => 
    conversionEvents.value.reduce((total, event) => total + event.performance.totalConversions, 0)
  )

  const averageConversionRate = computed(() => {
    const eventsWithConversions = conversionEvents.value.filter(e => e.performance.conversionRate > 0)
    if (eventsWithConversions.length === 0) return 0
    return eventsWithConversions.reduce((sum, e) => sum + e.performance.conversionRate, 0) / eventsWithConversions.length
  })

  const topCompetitors = computed(() => 
    competitors.value
      .sort((a, b) => b.marketShare - a.marketShare)
      .slice(0, 5)
  )

  // Actions
  const fetchCampaigns = async () => {
    try {
      isLoading.value = true
      const response = await campaignService.getCampaigns()
      campaigns.value = response.data
    } catch (error) {
      console.error('Failed to fetch campaigns:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const fetchCreatives = async () => {
    try {
      const response = await campaignService.getCreatives()
      creatives.value = response.data
    } catch (error) {
      console.error('Failed to fetch creatives:', error)
      throw error
    }
  }

  const fetchOptimizationSuggestions = async () => {
    try {
      const response = await aiOptimizationService.getOptimizationSuggestions()
      optimizationSuggestions.value = response.data
    } catch (error) {
      console.error('Failed to fetch optimization suggestions:', error)
      throw error
    }
  }

  const fetchPlatformAccounts = async () => {
    try {
      const dashboardApi = new DashboardApiService()
      const response = await dashboardApi.getPlatformAccounts()
      platformAccounts.value = response.data
    } catch (error) {
      console.error('Failed to fetch platform accounts:', error)
      throw error
    }
  }

  const fetchPerformanceMetrics = async () => {
    try {
      const response = await analyticsService.getPerformanceMetrics()
      performanceMetrics.value = response.data
    } catch (error) {
      console.error('Failed to fetch performance metrics:', error)
      throw error
    }
  }

  const fetchAIInsights = async () => {
    try {
      const response = await aiOptimizationService.getAIInsights()
      aiInsights.value = response.data
    } catch (error) {
      console.error('Failed to fetch AI insights:', error)
      throw error
    }
  }

  const fetchAudienceSegments = async () => {
    try {
      const response = await audienceService.getAudienceSegments()
      audienceSegments.value = response.data
    } catch (error) {
      console.error('Failed to fetch audience segments:', error)
      throw error
    }
  }

  const fetchBidStrategies = async () => {
    try {
      const response = await bidManagementService.getBidStrategies()
      bidStrategies.value = response.data
    } catch (error) {
      console.error('Failed to fetch bid strategies:', error)
      throw error
    }
  }

  const fetchConversionEvents = async () => {
    try {
      const response = await conversionService.getConversionEvents()
      conversionEvents.value = response.data
    } catch (error) {
      console.error('Failed to fetch conversion events:', error)
      throw error
    }
  }

  const fetchCompetitors = async () => {
    try {
      const response = await competitorService.getCompetitors()
      competitors.value = response.data
    } catch (error) {
      console.error('Failed to fetch competitors:', error)
      throw error
    }
  }

  const createCampaign = async (campaignData: Partial<Campaign>) => {
    try {
      const response = await campaignService.createCampaign(campaignData)
      campaigns.value.push(response.data)
      return response.data
    } catch (error) {
      console.error('Failed to create campaign:', error)
      throw error
    }
  }

  const updateCampaign = async (campaignId: string, updates: Partial<Campaign>) => {
    try {
      const response = await campaignService.updateCampaign(campaignId, updates)
      const index = campaigns.value.findIndex(c => c.id === campaignId)
      if (index !== -1) {
        campaigns.value[index] = { ...campaigns.value[index], ...response.data }
      }
      return response.data
    } catch (error) {
      console.error('Failed to update campaign:', error)
      throw error
    }
  }

  const pauseCampaign = async (campaignId: string) => {
    try {
      await campaignService.pauseCampaign(campaignId)
      const campaign = campaigns.value.find(c => c.id === campaignId)
      if (campaign) {
        campaign.status = 'paused'
      }
    } catch (error) {
      console.error('Failed to pause campaign:', error)
      throw error
    }
  }

  const resumeCampaign = async (campaignId: string) => {
    try {
      await campaignService.resumeCampaign(campaignId)
      const campaign = campaigns.value.find(c => c.id === campaignId)
      if (campaign) {
        campaign.status = 'active'
      }
    } catch (error) {
      console.error('Failed to resume campaign:', error)
      throw error
    }
  }

  const uploadCreative = async (campaignId: string, creativeData: FormData) => {
    try {
      const response = await campaignService.uploadCreative(campaignId, creativeData)
      creatives.value.push(response.data)
      return response.data
    } catch (error) {
      console.error('Failed to upload creative:', error)
      throw error
    }
  }

  const applyOptimization = async (suggestionId: string) => {
    try {
      await aiOptimizationService.applyOptimization(suggestionId)
      const suggestion = optimizationSuggestions.value.find(s => s.id === suggestionId)
      if (suggestion) {
        suggestion.applied = true
      }
    } catch (error) {
      console.error('Failed to apply optimization:', error)
      throw error
    }
  }

  const dismissOptimization = async (suggestionId: string) => {
    try {
      await aiOptimizationService.dismissOptimization(suggestionId)
      optimizationSuggestions.value = optimizationSuggestions.value.filter(s => s.id !== suggestionId)
    } catch (error) {
      console.error('Failed to dismiss optimization:', error)
      throw error
    }
  }

  const connectPlatform = async (platform: string, credentials: any) => {
    try {
      const response = await dashboardApiService.connectPlatform(platform, credentials)
      platformAccounts.value.push(response.data)
      return response.data
    } catch (error) {
      console.error('Failed to connect platform:', error)
      throw error
    }
  }

  const disconnectPlatform = async (accountId: string) => {
    try {
      await dashboardApiService.disconnectPlatform(accountId)
      const account = platformAccounts.value.find(a => a.accountId === accountId)
      if (account) {
        account.status = 'disconnected'
      }
    } catch (error) {
      console.error('Failed to disconnect platform:', error)
      throw error
    }
  }

  const syncPlatformData = async (accountId: string) => {
    try {
      await dashboardApiService.syncPlatformData(accountId)
      const account = platformAccounts.value.find(a => a.accountId === accountId)
      if (account) {
        account.lastSync = new Date()
      }
      // Refresh campaigns and performance data after sync
      await Promise.all([
        fetchCampaigns(),
        fetchPerformanceMetrics()
      ])
    } catch (error) {
      console.error('Failed to sync platform data:', error)
      throw error
    }
  }

  const initializeDashboard = async () => {
    try {
      isLoading.value = true
      await Promise.all([
        fetchCampaigns(),
        fetchCreatives(),
        fetchOptimizationSuggestions(),
        fetchPlatformAccounts(),
        fetchPerformanceMetrics(),
        fetchAIInsights(),
        fetchAudienceSegments(),
        fetchBidStrategies(),
        fetchConversionEvents(),
        fetchCompetitors()
      ])
      lastUpdated.value = new Date()
    } catch (error) {
      console.error('Failed to initialize media buyer dashboard:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const refreshData = async () => {
    await initializeDashboard()
  }

  return {
    // State
    campaigns: readonly(campaigns),
    creatives: readonly(creatives),
    optimizationSuggestions: readonly(optimizationSuggestions),
    platformAccounts: readonly(platformAccounts),
    performanceMetrics: readonly(performanceMetrics),
    aiInsights: readonly(aiInsights),
    audienceSegments: readonly(audienceSegments),
    bidStrategies: readonly(bidStrategies),
    conversionEvents: readonly(conversionEvents),
    competitors: readonly(competitors),
    isLoading: readonly(isLoading),
    lastUpdated: readonly(lastUpdated),
    
    // Computed
    activeCampaigns,
    pausedCampaigns,
    draftCampaigns,
    totalActiveBudget,
    totalSpent,
    averageROAS,
    criticalOptimizations,
    highPriorityOptimizations,
    connectedPlatforms,
    campaignsByPlatform,
    topPerformingCreatives,
    topAudienceSegments,
    activeBidStrategies,
    totalConversions,
    averageConversionRate,
    topCompetitors,
    
    // Actions
    fetchCampaigns,
    fetchCreatives,
    fetchOptimizationSuggestions,
    fetchPlatformAccounts,
    fetchPerformanceMetrics,
    fetchAIInsights,
    fetchAudienceSegments,
    fetchBidStrategies,
    fetchConversionEvents,
    fetchCompetitors,
    createCampaign,
    updateCampaign,
    pauseCampaign,
    resumeCampaign,
    uploadCreative,
    applyOptimization,
    dismissOptimization,
    connectPlatform,
    disconnectPlatform,
    syncPlatformData,
    initializeDashboard,
    refreshData
  }
})



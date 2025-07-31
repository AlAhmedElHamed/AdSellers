/**
 * Enhanced TikTok Ads TypeScript Interfaces
 * Defines types for advanced TikTok advertising features
 */

export interface TikTokSparkAdsConfig {
  campaignName: string
  budget: number
  videoId: string
  creatorId: string
  authorizationCode: string
  brandedContentToggle: boolean
  optimizationGoal: 'REACH' | 'VIDEO_VIEWS' | 'CLICKS' | 'CONVERSIONS'
  targeting: any
  biddingStrategy: 'LOWEST_COST' | 'COST_CAP' | 'BID_CAP'
}

export interface TikTokAdvancedCampaign {
  id: string
  name: string
  status: 'ENABLE' | 'PAUSE' | 'DELETE'
  objective: string
  budget: number
  budgetMode: 'BUDGET_MODE_DAY' | 'BUDGET_MODE_TOTAL'
  optimizationGoal: string
  sparkAdsConfig?: {
    videoId: string
    creatorId: string
    brandedContent: boolean
  }
  performance: {
    impressions: number
    clicks: number
    conversions: number
    spend: number
    cpm: number
    cpc: number
    ctr: number
    roas: number
    videoViews: number
    videoViewRate: number
  }
  insights: {
    audienceReach: number
    engagementRate: number
    viralCoefficient: number
  }
}

export interface TikTokCreativeOptimization {
  adGroupId: string
  optimizationStatus: 'LEARNING' | 'ACTIVE' | 'OPTIMIZED'
  creativeElements: Array<{
    elementType: 'VIDEO' | 'IMAGE' | 'TEXT' | 'MUSIC'
    performanceScore: number
    engagement: {
      likes: number
      shares: number
      comments: number
      completionRate: number
    }
    viralPotential: number
  }>
  recommendations: Array<{
    type: 'CREATIVE_REFRESH' | 'MUSIC_CHANGE' | 'TEXT_OPTIMIZATION' | 'TRENDING_ELEMENTS'
    priority: 'HIGH' | 'MEDIUM' | 'LOW'
    description: string
    trendingScore: number
  }>
  trendingInsights: {
    hashtags: string[]
    sounds: string[]
    effects: string[]
    creativeFormats: string[]
  }
}

export interface TikTokAudienceInsights {
  demographics: {
    ageBreakdown: Record<string, number>
    genderBreakdown: Record<string, number>
    locationBreakdown: Record<string, number>
  }
  interests: Array<{
    category: string
    affinity: number
    reach: number
  }>
  behaviors: Array<{
    behavior: string
    likelihood: number
    engagement: number
  }>
  deviceInfo: {
    deviceTypes: Record<string, number>
    operatingSystems: Record<string, number>
    connectionTypes: Record<string, number>
  }
  contentPreferences: {
    videoLength: Record<string, number>
    contentCategories: Record<string, number>
    engagementTimes: Record<string, number>
  }
}

export interface TikTokBusinessCenter {
  businessId: string
  businessName: string
  businessType: string
  industry: string
  verificationStatus: 'VERIFIED' | 'PENDING' | 'UNVERIFIED'
  adAccounts: Array<{
    id: string
    name: string
    currency: string
    timezone: string
    status: string
  }>
  pixels: Array<{
    id: string
    name: string
    status: string
    eventsCount: number
  }>
  catalogs: Array<{
    id: string
    name: string
    productCount: number
    status: string
  }>
  insights: {
    totalSpend: number
    totalConversions: number
    averageRoas: number
    businessHealth: 'EXCELLENT' | 'GOOD' | 'NEEDS_ATTENTION' | 'CRITICAL'
  }
}

export interface TikTokPixelEvents {
  eventName: string
  eventType: 'STANDARD' | 'CUSTOM'
  parameters: Record<string, any>
  serverSideTracking: boolean
  enhancedMatching: boolean
}

export interface TikTokShoppingAds {
  campaignName: string
  budget: number
  catalogId: string
  productSetId: string
  shoppingAdsType: 'VIDEO_SHOPPING_ADS' | 'SPARK_ADS_FOR_BUSINESS' | 'LIVE_SHOPPING'
  videoTemplates: Array<{
    templateId: string
    productShowcase: boolean
    callToAction: string
  }>
  productShowcaseFormat: 'SINGLE_PRODUCT' | 'MULTI_PRODUCT' | 'COLLECTION'
  targeting: any
}

export interface TikTokLiveShoppingConfig {
  liveStreamId: string
  hostCreatorId: string
  productCatalogId: string
  scheduledTime: string
  interactiveFeatures: string[]
  shoppingIntegration: {
    productTags: boolean
    liveChatShopping: boolean
    shoppingBag: boolean
  }
}

export interface TikTokHashtagChallengeConfig {
  challengeName: string
  hashtag: string
  challengeDescription: string
  duration: number
  prizes: Array<{
    type: string
    value: number
    description: string
  }>
  creativeGuidelines: {
    musicTrack?: string
    effects?: string[]
    contentTheme: string
  }
  targeting: any
}

export interface TikTokBrandTakeoverConfig {
  takeoverType: 'TOP_VIEW' | 'BRAND_TAKEOVER' | 'IN_FEED_BRAND_TAKEOVER'
  creativeAssets: Array<{
    type: 'IMAGE' | 'VIDEO' | 'GIF'
    url: string
    duration?: number
  }>
  targetingCountries: string[]
  flightDates: {
    startDate: string
    endDate: string
  }
  frequencyCap: {
    impression: number
    timeWindow: 'DAILY' | 'WEEKLY'
  }
}

export interface TikTokMusicLibrary {
  trackId: string
  title: string
  artist: string
  duration: number
  genre: string
  mood: string[]
  previewUrl: string
  commercialLicense: boolean
  trendingScore: number
  usageRights: {
    commercial: boolean
    attribution: boolean
    modification: boolean
  }
}

export interface TikTokCatalogManager {
  catalogId: string
  catalogName: string
  businessId: string
  productFeed: {
    feedUrl: string
    feedFormat: 'CSV' | 'TSV' | 'XML'
    updateSchedule: string
    lastSync: string
  }
  catalogSettings: {
    currency: string
    locale: string
    timeZone: string
  }
  productCount: number
  syncStatus: 'ACTIVE' | 'PENDING' | 'ERROR'
}

export interface TikTokAttributionConfig {
  attributionWindows: {
    viewThrough: number
    clickThrough: number
  }
  conversionEvents: string[]
  crossDeviceTracking: boolean
  incrementalityTesting: boolean
  attributionModel: 'FIRST_TOUCH' | 'LAST_TOUCH' | 'LINEAR' | 'TIME_DECAY' | 'DATA_DRIVEN'
}

export interface TikTokCreatorInsights {
  creatorProfile: {
    username: string
    followerCount: number
    engagementRate: number
    contentCategories: string[]
    audienceDemographics: any
  }
  contentPerformance: Array<{
    videoId: string
    views: number
    likes: number
    shares: number
    comments: number
    engagementRate: number
    sparkAdsEligible: boolean
  }>
  collaborationMetrics: {
    brandPartnerships: number
    avgCampaignPerformance: any
    audienceOverlap: number
  }
  recommendations: string[]
}



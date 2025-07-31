/**
 * Enhanced Meta Ads TypeScript Interfaces
 * Defines types for advanced Meta advertising features
 */

export interface AdvantageAudienceConfig {
  enabled: boolean
  expansionRate: number
  detailedTargeting: {
    interests: string[]
    behaviors: string[]
    demographics: any
  }
  lookalikeSources: string[]
  customAudiences: string[]
  exclusions: string[]
}

export interface AdvantageShoppingConfig {
  name: string
  budget: number
  productCatalogId: string
  pixelId: string
  conversionEvents: string[]
  creativeAssets: Array<{
    type: 'image' | 'video'
    url: string
    title?: string
    description?: string
  }>
  audienceControls: AdvantageAudienceConfig
}

export interface MetaAdvancedCampaign {
  id: string
  name: string
  status: 'ACTIVE' | 'PAUSED' | 'DELETED'
  objective: string
  budget: number
  bidStrategy: string
  optimizationGoal: string
  advantagePlusFeatures: {
    creative: boolean
    audience: boolean
    placements: boolean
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
  }
  insights: {
    audienceExpansion: number
    creativeOptimization: number
    placementPerformance: any
  }
}

export interface MetaCreativeOptimization {
  adSetId: string
  optimizationStatus: 'LEARNING' | 'ACTIVE' | 'OPTIMIZED'
  creativeVariations: Array<{
    creativeId: string
    performanceScore: number
    elements: {
      headline: string
      description: string
      callToAction: string
      media: any
    }
    insights: {
      engagement: number
      relevanceScore: number
      qualityRanking: string
    }
  }>
  recommendations: Array<{
    type: 'CREATIVE_REFRESH' | 'ELEMENT_OPTIMIZATION' | 'FORMAT_CHANGE'
    priority: 'HIGH' | 'MEDIUM' | 'LOW'
    description: string
    expectedImpact: number
  }>
  autoOptimizationSettings: {
    enabled: boolean
    creativeTesting: boolean
    budgetReallocation: boolean
    bidAdjustments: boolean
  }
}

export interface MetaAttributionSettings {
  attributionSpec: Array<{
    eventType: string
    windowDays: number
  }>
  viewThroughLookback: number
  clickThroughLookback: number
  conversionWindows: {
    '1d_view': boolean
    '7d_view': boolean
    '1d_click': boolean
    '7d_click': boolean
    '28d_click': boolean
  }
  attributionModel: 'FIRST_TOUCH' | 'LAST_TOUCH' | 'LINEAR' | 'TIME_DECAY' | 'DATA_DRIVEN'
}

export interface MetaConversionsAPI {
  pixelId: string
  accessToken: string
  testEventCode: string
  serverEventsEndpoint: string
  deduplicationKeys: string[]
  dataProcessingOptions: {
    dataProcessingOptionsCountry: number
    dataProcessingOptionsState: number
  }
}

export interface MetaBusinessManager {
  businessId: string
  name: string
  verificationStatus: string
  adAccounts: Array<{
    id: string
    name: string
    accountStatus: string
    spendCap: number
    currency: string
  }>
  pages: Array<{
    id: string
    name: string
    category: string
    followers: number
  }>
  pixels: Array<{
    id: string
    name: string
    status: string
    lastFiredTime: string
  }>
  catalogs: Array<{
    id: string
    name: string
    productCount: number
    lastUpdated: string
  }>
  insights: {
    totalSpend: number
    totalConversions: number
    averageRoas: number
    accountHealth: 'EXCELLENT' | 'GOOD' | 'NEEDS_ATTENTION' | 'CRITICAL'
  }
}

export interface MetaReelsAdsConfig {
  campaignName: string
  budget: number
  creativeAssets: Array<{
    videoUrl: string
    thumbnailUrl: string
    duration: number
    aspectRatio: '9:16' | '1:1' | '4:5'
  }>
  targeting: any
  optimizationGoal: 'VIDEO_VIEWS' | 'REACH' | 'IMPRESSIONS' | 'CONVERSIONS'
  callToAction: string
}

export interface MetaInstagramShoppingConfig {
  catalogId: string
  productSetId: string
  shoppingTagsEnabled: boolean
  shopSectionEnabled: boolean
  checkoutOnInstagram: boolean
  productStickers: boolean
}

export interface MetaCollaborativeAdsConfig {
  brandPartnerId: string
  partnershipType: 'BRAND_PARTNER' | 'CREATOR_PARTNER'
  contentSharing: {
    audienceSharing: boolean
    creativeSharing: boolean
    insightsSharing: boolean
  }
  revenueSharing: {
    enabled: boolean
    percentage: number
  }
}

export interface MetaAdvantageCreativeConfig {
  adAccountId: string
  creativeAssets: Array<{
    type: 'image' | 'video'
    url: string
    title?: string
    description?: string
  }>
  textVariations: string[]
  callToActionVariations: string[]
  enableDynamicCreative: boolean
  optimizationGoals: string[]
}

export interface MetaAutomatedRulesConfig {
  name: string
  entityType: 'CAMPAIGN' | 'ADSET' | 'AD'
  conditions: Array<{
    field: string
    operator: 'GREATER_THAN' | 'LESS_THAN' | 'EQUAL'
    value: number
    timeRange: string
  }>
  actions: Array<{
    type: 'PAUSE' | 'ENABLE' | 'CHANGE_BUDGET' | 'CHANGE_BID'
    value?: number
  }>
  schedule: {
    enabled: boolean
    frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY'
    time: string
  }
}



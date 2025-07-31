/**
 * Enhanced Snapchat Ads TypeScript Interfaces
 * Defines types for advanced Snapchat advertising features
 */

export interface SnapchatARLensConfig {
  campaignName: string
  budget: number
  lensId: string
  lensType: 'FACE_LENS' | 'WORLD_LENS' | 'HAND_LENS' | 'BODY_LENS'
  arExperience: {
    interactionType: 'TAP' | 'VOICE' | 'GESTURE' | 'MOVEMENT'
    duration: number
    callToActionTrigger: string
  }
  callToAction: string
  attachmentUrl: string
  targeting: any
  creativeElements: Array<{
    type: 'AR_EFFECT' | 'OVERLAY' | 'ANIMATION'
    asset: string
    trigger: string
  }>
}

export interface SnapchatAdvancedCampaign {
  id: string
  name: string
  status: 'ACTIVE' | 'PAUSED' | 'DELETED'
  objective: string
  budget: number
  budgetType: 'DAILY' | 'LIFETIME'
  optimizationGoal: string
  arLensConfig?: {
    lensId: string
    lensType: string
    interactionRate: number
  }
  performance: {
    impressions: number
    swipes: number
    conversions: number
    spend: number
    cpm: number
    swipeUpRate: number
    conversionRate: number
    roas: number
    lensViews?: number
    lensShares?: number
  }
  insights: {
    audienceReach: number
    engagementRate: number
    storyCompletionRate: number
  }
}

export interface SnapchatAudienceInsights {
  demographics: {
    ageBreakdown: Record<string, number>
    genderBreakdown: Record<string, number>
    locationBreakdown: Record<string, number>
  }
  snapLifestyleCategories: Array<{
    category: string
    affinity: number
    reach: number
  }>
  interests: Array<{
    interest: string
    likelihood: number
    engagement: number
  }>
  behaviors: Array<{
    behavior: string
    frequency: number
    recency: number
  }>
  deviceInfo: {
    deviceTypes: Record<string, number>
    operatingSystems: Record<string, number>
    snapchatUsage: Record<string, number>
  }
  contentPreferences: {
    storyTypes: Record<string, number>
    lensUsage: Record<string, number>
    discoverContent: Record<string, number>
  }
}

export interface SnapchatCreativeOptimization {
  adSetId: string
  optimizationStatus: 'LEARNING' | 'ACTIVE' | 'OPTIMIZED'
  creativeElements: Array<{
    elementType: 'VIDEO' | 'IMAGE' | 'AR_LENS' | 'TEXT'
    performanceScore: number
    engagement: {
      swipes: number
      shares: number
      screenshots: number
      storyOpens: number
    }
    viralPotential: number
  }>
  recommendations: Array<{
    type: 'CREATIVE_REFRESH' | 'AR_ENHANCEMENT' | 'STORY_OPTIMIZATION' | 'TRENDING_ELEMENTS'
    priority: 'HIGH' | 'MEDIUM' | 'LOW'
    description: string
    expectedImpact: number
  }>
  snapchatTrends: {
    trendingLenses: string[]
    popularFilters: string[]
    viralContent: string[]
    seasonalThemes: string[]
  }
}

export interface SnapchatBusinessManager {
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
    spendCap: number
  }>
  pixels: Array<{
    id: string
    name: string
    status: string
    eventsCount: number
    enhancedConversions: boolean
  }>
  catalogs: Array<{
    id: string
    name: string
    productCount: number
    status: string
  }>
  insights: {
    totalSpend: number
    totalSwipes: number
    averageRoas: number
    businessHealth: 'EXCELLENT' | 'GOOD' | 'NEEDS_ATTENTION' | 'CRITICAL'
  }
}

export interface SnapchatPixelEvents {
  eventName: string
  eventType: 'STANDARD' | 'CUSTOM'
  parameters: Record<string, any>
  enhancedMatching: boolean
  serverSideApi: boolean
  conversionValue?: number
}

export interface SnapchatCommercialAds {
  campaignName: string
  budget: number
  videoAsset: {
    url: string
    duration: number // Up to 180 seconds
    aspectRatio: '9:16' | '16:9' | '1:1'
  }
  duration: number
  interactiveElements: Array<{
    type: 'CTA_BUTTON' | 'PRODUCT_TAG' | 'SWIPE_UP' | 'AR_LENS'
    position: { x: number; y: number }
    timing: number
  }>
  callToAction: string
  brandName: string
  optimizationGoal: 'VIDEO_VIEWS' | 'REACH' | 'CONVERSIONS'
  targeting: any
  frequencyCap: {
    impressions: number
    timeWindow: 'DAILY' | 'WEEKLY'
  }
}

export interface SnapchatShoppingConfig {
  catalogId: string
  productSetId: string
  shoppingFormat: 'SINGLE_PRODUCT' | 'COLLECTION' | 'DYNAMIC_PRODUCT'
  productShowcase: {
    layout: 'GRID' | 'CAROUSEL' | 'STORY'
    productCount: number
    autoPlay: boolean
  }
  callToAction: 'SHOP_NOW' | 'LEARN_MORE' | 'INSTALL_NOW'
}

export interface SnapchatStoryAdsConfig {
  storyAssets: Array<{
    type: 'IMAGE' | 'VIDEO'
    url: string
    duration?: number
    order: number
  }>
  interactiveElements: Array<{
    type: 'SWIPE_UP' | 'ATTACHMENT' | 'AR_LENS' | 'POLL'
    configuration: any
  }>
  storySettings: {
    autoAdvance: boolean
    storyDuration: 'FULL_STORY' | 'CUSTOM'
    backgroundMusic?: string
  }
}

export interface SnapchatCollectionAdsConfig {
  catalogId: string
  collectionType: 'LIFESTYLE' | 'PRODUCT_CATALOG' | 'INSTANT_EXPERIENCE'
  coverAsset: {
    type: 'IMAGE' | 'VIDEO'
    url: string
  }
  productTiles: Array<{
    productId: string
    position: number
    customization: any
  }>
  instantExperience?: {
    template: string
    customization: any
  }
}

export interface SnapchatLensStudioIntegration {
  templateId: string
  name: string
  category: string
  complexity: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
  previewUrl: string
  customizationOptions: Array<{
    option: string
    type: 'COLOR' | 'TEXT' | 'IMAGE' | 'ANIMATION'
    defaultValue: any
  }>
  capabilities: {
    faceTracking: boolean
    worldTracking: boolean
    handTracking: boolean
    bodyTracking: boolean
    voiceMl: boolean
  }
}

export interface SnapchatDynamicAdsConfig {
  catalogId: string
  dynamicFormat: 'SINGLE_IMAGE' | 'CAROUSEL' | 'COLLECTION'
  retargetingConfig: {
    audienceType: 'WEBSITE_VISITORS' | 'APP_USERS' | 'CUSTOMER_LIST'
    lookbackWindow: number
    exclusions: string[]
  }
  prospectingConfig: {
    lookalikeSources: string[]
    interestTargeting: string[]
    behaviorTargeting: string[]
  }
  autoOptimization: boolean
  realTimeUpdates: boolean
}

export interface SnapchatAdvancedBiddingConfig {
  biddingStrategy: 'AUTO_BID' | 'TARGET_COST' | 'LOWEST_COST' | 'GOAL_BASED'
  targetMetric?: string
  targetValue?: number
  bidCap?: number
  roasTarget?: number
  optimizationPreferences: {
    deliveryOptimization: 'PRIORITIZE_RESULTS' | 'PRIORITIZE_REACH'
    learningPhaseOptimization: boolean
  }
}

export interface SnapchatPublisherInsights {
  publisherProfile: {
    username: string
    subscriberCount: number
    storyViews: number
    engagementRate: number
    contentCategories: string[]
  }
  contentPerformance: Array<{
    snapId: string
    views: number
    screenshots: number
    shares: number
    storyCompletionRate: number
  }>
  audienceDemographics: {
    ageBreakdown: any
    genderBreakdown: any
    locationBreakdown: any
    interests: string[]
  }
  collaborationOpportunities: {
    brandPartnershipsAvailable: boolean
    sponsoredContentRate: number
    audienceOverlapScore: number
  }
}

export interface SnapchatSpotlightIntegration {
  spotlightEligibility: {
    contentGuidelines: string[]
    monetizationRequirements: any
    viralPotentialScore: number
  }
  trendingTopics: Array<{
    topic: string
    trendScore: number
    hashtags: string[]
    contentSuggestions: string[]
  }>
  performanceInsights: {
    topPerformingContent: any[]
    engagementPatterns: any
    audiencePreferences: any
  }
  advertisingOpportunities: {
    sponsoredSpotlight: boolean
    brandIntegration: boolean
    creatorPartnerships: boolean
  }
}



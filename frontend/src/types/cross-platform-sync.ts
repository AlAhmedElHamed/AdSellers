/**
 * Cross-Platform Campaign Synchronization TypeScript Interfaces
 * Defines types for unified campaign management across Meta, TikTok, and Snapchat
 */

export interface CrossPlatformCampaign {
  id: string
  name: string
  status: 'ACTIVE' | 'PAUSED' | 'DELETED'
  platforms: ('meta' | 'tiktok' | 'snapchat')[]
  unifiedData: UnifiedCampaignData
  syncRules: SyncRule[]
  conflictResolution: ConflictResolution
  platformCampaigns: Array<{
    platform: string
    status: 'fulfilled' | 'rejected'
    campaignId: string | null
    error: any
  }>
  lastSyncTime: string
  syncStatus: SyncStatus
  createdAt: string
  updatedAt: string
}

export interface UnifiedCampaignData {
  name: string
  budget: number
  budgetType: 'DAILY' | 'LIFETIME'
  optimizationGoal: string
  targeting: {
    demographics: {
      ageMin: number
      ageMax: number
      genders: string[]
    }
    locations: string[]
    interests: string[]
    behaviors: string[]
    customAudiences: string[]
    lookalikes: string[]
  }
  schedule: {
    startDate: string
    endDate?: string
    timezone: string
  }
  
  // Creative assets (unified format)
  creativeAssets: Array<{
    id: string
    type: 'IMAGE' | 'VIDEO' | 'CAROUSEL'
    url: string
    title?: string
    description?: string
    callToAction?: string
    platformVariants?: Record<string, any>
  }>
  
  // Platform-specific data
  metaPixelId?: string
  productCatalogId?: string
  conversionEvents?: string[]
  audienceControls?: any
  
  tiktokVideoId?: string
  tiktokCreatorId?: string
  tiktokAuthCode?: string
  brandedContent?: boolean
  biddingStrategy?: string
  
  snapchatLensId?: string
  lensType?: string
  arExperience?: any
  callToAction?: string
  attachmentUrl?: string
  creativeElements?: any[]
}

export interface SyncRule {
  id: string
  name: string
  type: 'BUDGET_SYNC' | 'TARGETING_SYNC' | 'CREATIVE_SYNC' | 'SCHEDULE_SYNC' | 'PERFORMANCE_SYNC'
  enabled: boolean
  frequency: 'REAL_TIME' | 'HOURLY' | 'DAILY' | 'WEEKLY'
  conditions: Array<{
    field: string
    operator: 'EQUALS' | 'NOT_EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'CONTAINS'
    value: any
  }>
  actions: Array<{
    type: 'UPDATE_FIELD' | 'PAUSE_CAMPAIGN' | 'SEND_ALERT' | 'REBALANCE_BUDGET'
    parameters: any
  }>
  platforms: string[]
  priority: number
}

export interface ConflictResolution {
  strategy: 'MANUAL_REVIEW' | 'AUTO_RESOLVE' | 'PLATFORM_PRIORITY' | 'PERFORMANCE_BASED'
  platformPriority?: string[]
  autoResolveRules?: Array<{
    conflictType: string
    resolution: 'USE_HIGHEST' | 'USE_LOWEST' | 'USE_AVERAGE' | 'USE_BEST_PERFORMER'
  }>
  manualReviewThreshold?: {
    budgetVariance: number
    performanceImpact: number
  }
  notificationSettings: {
    email: boolean
    dashboard: boolean
    slack: boolean
  }
}

export interface SyncStatus {
  overall: 'IN_SYNC' | 'SYNCING' | 'CONFLICTS' | 'ERROR'
  lastSyncTime: string
  nextSyncTime: string
  platformSyncResults: Array<{
    platform: string
    status: 'fulfilled' | 'rejected'
    syncTime: string
    conflicts: string[]
    dataPoints: {
      synced: number
      failed: number
      skipped: number
    }
  }>
  pendingConflicts: number
  autoResolvedConflicts: number
  syncDuration: number
}

export interface PlatformSyncConfig {
  syncFields: string[]
  conflictResolution: ConflictResolution
  batchSize: number
  retryAttempts: number
  timeout: number
  validateBeforeSync: boolean
  backupOriginal: boolean
  notifyOnCompletion: boolean
}

export interface PlatformMapping {
  sourceField: string
  targetField: string
  platform: string
  transformation?: {
    type: 'DIRECT' | 'CALCULATED' | 'LOOKUP' | 'CUSTOM'
    formula?: string
    lookupTable?: Record<string, any>
    customFunction?: string
  }
  validation?: {
    required: boolean
    type: 'string' | 'number' | 'boolean' | 'array' | 'object'
    constraints?: any
  }
}

export interface CrossPlatformPerformance {
  unifiedMetrics: {
    totalImpressions: number
    totalClicks: number
    totalConversions: number
    totalSpend: number
    averageCpm: number
    averageCpc: number
    averageCtr: number
    unifiedRoas: number
  }
  platformBreakdown: Array<{
    platform: string
    metrics: {
      impressions: number
      clicks: number
      conversions: number
      spend: number
      cpm: number
      cpc: number
      ctr: number
      roas: number
    }
    performanceScore: number
    optimizationOpportunities: string[]
  }>
  crossPlatformInsights: {
    audienceOverlap: number
    frequencyDistribution: Record<string, number>
    attributionAnalysis: {
      firstTouch: Record<string, number>
      lastTouch: Record<string, number>
      linear: Record<string, number>
      timeDecay: Record<string, number>
    }
    incrementalReach: number
  }
  recommendations: Array<{
    type: 'BUDGET_REALLOCATION' | 'AUDIENCE_OPTIMIZATION' | 'CREATIVE_SYNC' | 'BIDDING_ADJUSTMENT'
    priority: 'HIGH' | 'MEDIUM' | 'LOW'
    description: string
    expectedImpact: number
    platformsAffected: string[]
    implementation: {
      automated: boolean
      steps: string[]
      estimatedTime: string
    }
  }>
}

export interface AutomationRule {
  id: string
  name: string
  enabled: boolean
  trigger: {
    metric: string
    threshold: number
    operator: 'GREATER_THAN' | 'LESS_THAN' | 'EQUAL' | 'PERCENTAGE_CHANGE'
    timeWindow: string
    platforms: string[]
  }
  action: {
    type: 'BUDGET_SHIFT' | 'PAUSE_PLATFORM' | 'CREATIVE_REFRESH' | 'AUDIENCE_EXPANSION' | 'BID_ADJUSTMENT'
    parameters: {
      budgetShiftPercentage?: number
      targetPlatforms?: string[]
      pauseDuration?: string
      creativeRefreshType?: string
      audienceExpansionRate?: number
      bidAdjustmentPercentage?: number
    }
    platforms: string[]
  }
  conditions: Array<{
    field: string
    operator: string
    value: any
  }>
  priority: number
  cooldownPeriod: string
  maxExecutions?: number
  notificationSettings: {
    beforeExecution: boolean
    afterExecution: boolean
    onFailure: boolean
  }
}

export interface ConflictDetails {
  conflictId: string
  conflictType: 'BUDGET_MISMATCH' | 'TARGETING_DIFFERENCE' | 'CREATIVE_INCONSISTENCY' | 'SCHEDULE_CONFLICT' | 'PERFORMANCE_DIVERGENCE'
  platformsInvolved: string[]
  description: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  detectedAt: string
  currentValues: Record<string, any>
  suggestedResolution: {
    strategy: string
    reasoning: string
    expectedOutcome: string
  }
  resolutionOptions: Array<{
    option: string
    description: string
    impact: string
    confidence: number
  }>
  manualSelection?: any
  autoResolvable: boolean
}

export interface AudienceOverlapAnalysis {
  audienceOverlap: {
    metaTiktok: number
    metaSnapchat: number
    tiktokSnapchat: number
    allPlatforms: number
  }
  uniqueReach: {
    totalUniqueUsers: number
    platformExclusiveReach: Record<string, number>
    incrementalReachByPlatform: Record<string, number>
  }
  demographicAnalysis: {
    ageDistribution: Record<string, Record<string, number>>
    genderDistribution: Record<string, Record<string, number>>
    locationDistribution: Record<string, Record<string, number>>
  }
  interestAffinity: Array<{
    interest: string
    platformScores: Record<string, number>
    crossPlatformRelevance: number
  }>
  behavioralPatterns: {
    engagementTimes: Record<string, any>
    contentPreferences: Record<string, any>
    conversionPaths: Array<{
      path: string[]
      frequency: number
      conversionRate: number
      averageValue: number
    }>
  }
  recommendations: Array<{
    type: 'AUDIENCE_EXPANSION' | 'FREQUENCY_OPTIMIZATION' | 'PLATFORM_ALLOCATION' | 'SEQUENTIAL_MESSAGING'
    description: string
    expectedReachIncrease: number
    implementationComplexity: 'LOW' | 'MEDIUM' | 'HIGH'
  }>
}

export interface BudgetOptimization {
  optimizedAllocation: Record<string, number>
  expectedPerformance: {
    projectedConversions: number
    projectedReach: number
    projectedCpa: number
    projectedRoas: number
    confidenceInterval: {
      lower: number
      upper: number
    }
  }
  allocationReasoning: Array<{
    platform: string
    allocationPercentage: number
    reasoning: string
    performanceFactors: string[]
    riskAssessment: 'LOW' | 'MEDIUM' | 'HIGH'
  }>
  alternativeScenarios: Array<{
    scenarioName: string
    allocation: Record<string, number>
    expectedOutcome: {
      conversions: number
      reach: number
      cpa: number
      roas: number
    }
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
    confidence: number
  }>
  optimizationHistory: Array<{
    timestamp: string
    previousAllocation: Record<string, number>
    newAllocation: Record<string, number>
    reason: string
    performance: any
  }>
}

export interface CreativeSyncResult {
  syncResults: Array<{
    targetPlatform: string
    syncedAssets: Array<{
      originalAssetId: string
      newAssetId: string
      optimizationsApplied: string[]
      formatChanges: Array<{
        property: string
        originalValue: any
        newValue: any
        reason: string
      }>
    }>
    failedAssets: Array<{
      assetId: string
      error: string
      suggestedAction: string
      manualReviewRequired: boolean
    }>
  }>
  optimizationSummary: {
    totalAssetsProcessed: number
    successfulSyncs: number
    formatOptimizations: number
    manualReviewRequired: number
    estimatedPerformanceImpact: number
  }
  qualityAssurance: {
    brandConsistencyScore: number
    platformComplianceScore: number
    performancePredictionScore: number
    issues: string[]
  }
}



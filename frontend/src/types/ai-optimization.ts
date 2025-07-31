export interface OptimizationRecommendation {
  id: string
  type: 'bid_adjustment' | 'audience_expansion' | 'creative_refresh' | 'budget_reallocation' | 'timing_optimization'
  priority: 'low' | 'medium' | 'high' | 'critical'
  title: string
  description: string
  expectedImpact: {
    metric: string
    currentValue: number
    projectedValue: number
    improvementPercentage: number
  }
  confidence: number
  estimatedTimeToImplement: number
  category: string
  actionRequired: boolean
  autoApplyable: boolean
  createdAt: string
}

export interface PredictiveAnalytics {
  campaignId: string
  timeframe: string
  predictions: {
    spend: {
      predicted: number
      confidence: number
      trend: 'increasing' | 'decreasing' | 'stable'
    }
    revenue: {
      predicted: number
      confidence: number
      trend: 'increasing' | 'decreasing' | 'stable'
    }
    roas: {
      predicted: number
      confidence: number
      trend: 'increasing' | 'decreasing' | 'stable'
    }
    leads: {
      predicted: number
      confidence: number
      trend: 'increasing' | 'decreasing' | 'stable'
    }
    conversionRate: {
      predicted: number
      confidence: number
      trend: 'increasing' | 'decreasing' | 'stable'
    }
  }
  riskFactors: Array<{
    factor: string
    probability: number
    impact: 'low' | 'medium' | 'high'
    mitigation: string
  }>
  opportunities: Array<{
    opportunity: string
    potential: number
    effort: 'low' | 'medium' | 'high'
    timeline: string
  }>
  modelAccuracy: number
  lastUpdated: string
}

export interface BidOptimization {
  campaignId: string
  currentBidStrategy: string
  recommendedBidStrategy: string
  bidAdjustments: Array<{
    adGroupId: string
    adGroupName: string
    currentBid: number
    recommendedBid: number
    expectedImpact: number
    reason: string
  }>
  keywordBids: Array<{
    keywordId: string
    keyword: string
    currentBid: number
    recommendedBid: number
    competitionLevel: 'low' | 'medium' | 'high'
    qualityScore: number
    expectedCTR: number
  }>
  deviceBidModifiers: {
    mobile: number
    desktop: number
    tablet: number
  }
  locationBidModifiers: Array<{
    location: string
    modifier: number
    reason: string
  }>
  timeBidModifiers: Array<{
    dayOfWeek: string
    hour: number
    modifier: number
    reason: string
  }>
  estimatedImpact: {
    costReduction: number
    performanceImprovement: number
    roasImprovement: number
  }
}

export interface AudienceOptimization {
  campaignId: string
  currentAudiences: Array<{
    id: string
    name: string
    size: number
    performance: {
      ctr: number
      cpc: number
      conversionRate: number
      roas: number
    }
    recommendation: 'expand' | 'narrow' | 'pause' | 'optimize'
  }>
  suggestedAudiences: Array<{
    name: string
    description: string
    estimatedSize: number
    similarity: number
    expectedPerformance: {
      ctr: number
      cpc: number
      conversionRate: number
      roas: number
    }
    confidence: number
  }>
  lookalikeSuggestions: Array<{
    sourceAudience: string
    percentage: number
    estimatedSize: number
    expectedPerformance: number
  }>
  interestTargeting: Array<{
    interest: string
    relevanceScore: number
    competitionLevel: 'low' | 'medium' | 'high'
    recommendedAction: 'add' | 'remove' | 'monitor'
  }>
  demographicInsights: {
    age: Array<{ range: string; performance: number; recommendation: string }>
    gender: Array<{ gender: string; performance: number; recommendation: string }>
    location: Array<{ location: string; performance: number; recommendation: string }>
  }
}

export interface CreativeOptimization {
  campaignId: string
  creativeAnalysis: Array<{
    creativeId: string
    type: 'image' | 'video' | 'carousel' | 'text'
    performance: {
      ctr: number
      cpc: number
      conversionRate: number
      engagementRate: number
    }
    recommendation: 'scale' | 'optimize' | 'pause' | 'test'
    optimizationSuggestions: string[]
  }>
  adCopyOptimization: Array<{
    element: 'headline' | 'description' | 'cta'
    current: string
    suggestions: Array<{
      text: string
      reason: string
      expectedImpact: number
    }>
  }>
  visualOptimization: Array<{
    element: 'image' | 'video' | 'color_scheme' | 'layout'
    current: string
    suggestions: Array<{
      description: string
      reason: string
      expectedImpact: number
    }>
  }>
  testingSuggestions: Array<{
    testType: 'a_b' | 'multivariate' | 'dynamic'
    elements: string[]
    duration: number
    expectedLearnings: string[]
  }>
  creativeRefreshRecommendations: Array<{
    reason: string
    urgency: 'low' | 'medium' | 'high'
    suggestedActions: string[]
  }>
}

export interface BudgetOptimization {
  teamId: string
  totalBudget: number
  currentAllocation: Array<{
    campaignId: string
    campaignName: string
    currentBudget: number
    currentSpend: number
    performance: {
      roas: number
      cpa: number
      conversionRate: number
    }
  }>
  recommendedAllocation: Array<{
    campaignId: string
    campaignName: string
    recommendedBudget: number
    budgetChange: number
    reason: string
    expectedImpact: number
  }>
  budgetShifts: Array<{
    from: string
    to: string
    amount: number
    reason: string
    expectedROI: number
  }>
  seasonalAdjustments: Array<{
    period: string
    adjustment: number
    reason: string
  }>
  emergencyRecommendations: Array<{
    type: 'pause_underperforming' | 'scale_winners' | 'reallocate_budget'
    campaigns: string[]
    action: string
    urgency: 'low' | 'medium' | 'high' | 'critical'
  }>
  projectedImpact: {
    totalROASImprovement: number
    costSavings: number
    revenueIncrease: number
  }
}

export interface AIInsight {
  id: string
  type: 'opportunity' | 'warning' | 'trend' | 'recommendation'
  title: string
  description: string
  confidence: number
  impact: 'low' | 'medium' | 'high'
  category: string
  actionable: boolean
  suggestedActions: string[]
  createdAt: string
  expiresAt?: string
}

export interface AutoOptimizationSettings {
  enabled: boolean
  maxBidIncrease: number
  maxBudgetIncrease: number
  enabledOptimizations: string[]
  constraints: {
    maxDailySpend?: number
    minROAS?: number
    maxCPA?: number
  }
  notifications: {
    email: boolean
    dashboard: boolean
    slack?: boolean
  }
  schedule: {
    frequency: 'hourly' | 'daily' | 'weekly'
    timeZone: string
    excludedHours?: number[]
  }
}

export interface OptimizationHistory {
  id: string
  campaignId: string
  optimizationType: string
  appliedAt: string
  appliedBy: 'ai' | 'user'
  changes: Array<{
    field: string
    oldValue: any
    newValue: any
  }>
  results: {
    beforeMetrics: Record<string, number>
    afterMetrics: Record<string, number>
    improvementPercentage: number
  }
  status: 'applied' | 'reverted' | 'monitoring'
}

export interface SmartAlert {
  id: string
  type: 'performance_drop' | 'cost_spike' | 'opportunity' | 'anomaly'
  severity: 'info' | 'warning' | 'critical'
  title: string
  message: string
  campaignId?: string
  metrics: Record<string, number>
  recommendations: string[]
  autoResolvable: boolean
  createdAt: string
  resolvedAt?: string
  resolvedBy?: string
}



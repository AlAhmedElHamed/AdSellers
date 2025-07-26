# AdSellers API Integration Mapping

**Date**: January 2025  
**Project**: AdSellers - AI-Powered Campaign Automation Platform  
**Purpose**: Complete mapping of dashboard components to backend API endpoints  
**Based on**: Backend service analysis (150,000+ lines of code) and component specifications

---

## API Endpoint Overview

### Base Configuration
```typescript
const API_CONFIG = {
  baseURL: process.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
}

const WS_CONFIG = {
  baseURL: process.env.VITE_WS_BASE_URL || 'ws://localhost:3000',
  reconnectInterval: 5000,
  maxReconnectAttempts: 5
}
```

---

## 1. Super Admin Dashboard API Mappings

### 1.1 SystemHealthCard Component

#### Primary Endpoints
```typescript
// Real-time system health data
GET /api/v1/admin/system/health
Response: {
  services: {
    database: {
      status: 'healthy' | 'warning' | 'critical' | 'down',
      responseTime: number,
      lastCheck: string,
      errorCount: number
    },
    redis: ServiceStatus,
    aiProviders: {
      openai: ServiceStatus,
      claude: ServiceStatus,
      gemini: ServiceStatus
    },
    integrations: {
      meta: ServiceStatus,
      tiktok: ServiceStatus,
      snapchat: ServiceStatus
    }
  },
  metrics: {
    errorRate: number,
    avgResponseTime: number,
    uptime: number,
    activeUsers: number
  },
  alerts: SystemAlert[]
}

// System metrics with historical data
GET /api/v1/admin/system/metrics?timeRange={range}&granularity={granularity}
Response: {
  timeSeries: {
    timestamps: string[],
    errorRate: number[],
    responseTime: number[],
    activeUsers: number[],
    memoryUsage: number[],
    cpuUsage: number[]
  },
  aggregates: {
    avgErrorRate: number,
    avgResponseTime: number,
    peakActiveUsers: number,
    uptimePercentage: number
  }
}

// WebSocket for real-time updates
WS /admin/system-health
Message Types:
- 'health-update': SystemHealthData
- 'metric-update': MetricUpdate
- 'alert-new': SystemAlert
- 'alert-resolved': { alertId: string }
```

#### Integration Implementation
```typescript
// services/systemHealth.ts
export class SystemHealthService extends BaseService {
  async getHealthData(): Promise<SystemHealthData> {
    return this.request({
      method: 'GET',
      url: '/admin/system/health'
    })
  }
  
  async getMetrics(timeRange: string, granularity: string): Promise<SystemMetrics> {
    return this.request({
      method: 'GET',
      url: '/admin/system/metrics',
      params: { timeRange, granularity }
    })
  }
  
  async acknowledgeAlert(alertId: string): Promise<void> {
    return this.request({
      method: 'POST',
      url: `/admin/system/alerts/${alertId}/acknowledge`
    })
  }
}

// Component usage
const systemHealthService = new SystemHealthService()
const { data, loading, error } = await systemHealthService.getHealthData()
```

### 1.2 UserManagementTable Component

#### Primary Endpoints
```typescript
// Paginated user list with filters
GET /api/v1/admin/users?page={page}&limit={limit}&search={query}&filters={filters}
Response: {
  data: User[],
  pagination: {
    page: number,
    limit: number,
    total: number,
    totalPages: number
  },
  filters: {
    status: string[],
    plan: string[],
    role: string[],
    team: string[]
  }
}

// User details with full profile
GET /api/v1/admin/users/{userId}/details
Response: {
  user: User,
  subscription: SubscriptionData,
  usage: UsageData,
  activity: ActivityLog[],
  teams: Team[],
  campaigns: CampaignSummary[],
  billing: BillingData
}

// Bulk user operations
POST /api/v1/admin/users/bulk-action
Request: {
  action: 'activate' | 'deactivate' | 'suspend' | 'delete' | 'change-plan',
  userIds: string[],
  parameters?: Record<string, any>
}

// User impersonation for support
POST /api/v1/admin/users/{userId}/impersonate
Response: {
  impersonationToken: string,
  expiresAt: string,
  targetUser: User
}
```

### 1.3 RevenueAnalyticsDashboard Component

#### Primary Endpoints
```typescript
// Revenue metrics and trends
GET /api/v1/admin/revenue/analytics?timeRange={range}&granularity={granularity}
Response: {
  overview: {
    totalRevenue: number,
    monthlyRecurringRevenue: number,
    averageRevenuePerUser: number,
    churnRate: number,
    growthRate: number
  },
  timeSeries: {
    timestamps: string[],
    revenue: number[],
    subscriptions: number[],
    churn: number[]
  },
  breakdown: {
    byPlan: PlanRevenue[],
    byRegion: RegionRevenue[],
    byChannel: ChannelRevenue[]
  },
  forecasting: {
    nextMonth: ForecastData,
    nextQuarter: ForecastData
  }
}

// Subscription analytics
GET /api/v1/admin/subscriptions/analytics
Response: {
  planDistribution: PlanDistribution[],
  upgrades: UpgradeData[],
  downgrades: DowngradeData[],
  cancellations: CancellationData[],
  trials: TrialData[]
}
```

---

## 2. TechSupport Dashboard API Mappings

### 2.1 SupportTicketQueue Component

#### Primary Endpoints
```typescript
// Support ticket queue with filters
GET /api/v1/support/tickets?filters={filters}&sort={sort}&page={page}
Response: {
  tickets: SupportTicket[],
  summary: {
    total: number,
    byPriority: Record<string, number>,
    byStatus: Record<string, number>,
    avgResponseTime: number,
    slaCompliance: number
  },
  pagination: PaginationData
}

// Ticket details with full history
GET /api/v1/support/tickets/{ticketId}
Response: {
  ticket: SupportTicket,
  history: TicketHistoryEntry[],
  customer: CustomerProfile,
  relatedTickets: SupportTicket[],
  systemLogs: LogEntry[]
}

// Ticket operations
PUT /api/v1/support/tickets/{ticketId}/assign
Request: { assigneeId: string, note?: string }

PUT /api/v1/support/tickets/{ticketId}/status
Request: { status: TicketStatus, note?: string }

POST /api/v1/support/tickets/{ticketId}/response
Request: {
  message: string,
  type: 'public' | 'internal',
  attachments?: FileUpload[]
}

// WebSocket for real-time ticket updates
WS /support/tickets
Message Types:
- 'ticket-created': SupportTicket
- 'ticket-updated': TicketUpdate
- 'ticket-assigned': AssignmentUpdate
- 'new-response': ResponseUpdate
```

### 2.2 CustomerDiagnosticPanel Component

#### Primary Endpoints
```typescript
// Comprehensive customer diagnostics
GET /api/v1/support/customers/{customerId}/diagnostics
Response: {
  account: {
    status: 'healthy' | 'warning' | 'critical',
    issues: AccountIssue[],
    recommendations: string[]
  },
  integrations: {
    meta: {
      status: 'connected' | 'disconnected' | 'error',
      lastSync: string,
      accounts: AdAccount[],
      errors: IntegrationError[]
    },
    tiktok: IntegrationStatus,
    snapchat: IntegrationStatus
  },
  billing: {
    status: 'current' | 'overdue' | 'suspended',
    lastPayment: PaymentRecord,
    nextBilling: BillingSchedule,
    issues: BillingIssue[]
  },
  usage: {
    apiCalls: UsageMetric,
    aiTokens: UsageMetric,
    storage: UsageMetric,
    campaigns: UsageMetric
  },
  systemLogs: LogEntry[]
}

// Run specific diagnostic tests
POST /api/v1/support/customers/{customerId}/diagnostics/run
Request: {
  tests: ('account' | 'integrations' | 'billing' | 'performance')[],
  includeSystemLogs: boolean
}

// Integration testing tools
POST /api/v1/support/integrations/{platform}/test
Request: {
  customerId: string,
  testType: 'connection' | 'auth' | 'sync' | 'full'
}
```

---

## 3. Agency Dashboard API Mappings

### 3.1 TeamPerformanceDashboard Component

#### Primary Endpoints
```typescript
// Team performance overview
GET /api/v1/agency/team/{teamId}/performance?timeRange={range}
Response: {
  overview: {
    totalCampaigns: number,
    totalSpend: number,
    totalRevenue: number,
    averageROAS: number,
    teamEfficiency: number
  },
  members: TeamMemberPerformance[],
  trends: {
    spend: TrendData[],
    roas: TrendData[],
    campaigns: TrendData[]
  },
  comparisons: {
    previousPeriod: ComparisonData,
    industry: BenchmarkData
  },
  goals: {
    monthly: GoalData[],
    quarterly: GoalData[]
  }
}

// Individual member performance
GET /api/v1/agency/team/{teamId}/members/{memberId}/performance
Response: {
  member: TeamMember,
  metrics: {
    campaignsManaged: number,
    totalSpend: number,
    averageROAS: number,
    conversionRate: number,
    efficiency: number
  },
  campaigns: CampaignSummary[],
  goals: MemberGoals,
  recentActivity: Activity[]
}

// Team benchmarking
GET /api/v1/agency/team/{teamId}/benchmarks
Response: {
  industry: IndustryBenchmark,
  peers: PeerComparison,
  historical: HistoricalComparison
}
```

### 3.2 BudgetAllocationInterface Component

#### Primary Endpoints
```typescript
// Budget allocation data
GET /api/v1/agency/budget/{teamId}/allocations
Response: {
  totalBudget: number,
  allocations: BudgetAllocation[],
  constraints: BudgetConstraint[],
  recommendations: AllocationRecommendation[],
  forecasting: BudgetForecast
}

// Update budget allocations
PUT /api/v1/agency/budget/{teamId}/allocations
Request: {
  allocations: BudgetAllocation[],
  effectiveDate: string,
  note?: string
}

// Budget optimization recommendations
GET /api/v1/ai/budget/optimize?teamId={teamId}&goals={goals}
Response: {
  recommendations: BudgetOptimization[],
  projectedImpact: ImpactAnalysis,
  riskAssessment: RiskAnalysis
}
```

### 3.3 FinancialManagementCenter Component

#### Primary Endpoints
```typescript
// Subscription and billing overview
GET /api/v1/agency/billing/{teamId}/overview
Response: {
  subscription: SubscriptionData,
  usage: UsageData,
  billing: BillingData,
  paymentMethods: PaymentMethod[],
  invoices: Invoice[]
}

// Usage tracking with tier limits
GET /api/v1/agency/usage/{teamId}/tracking
Response: {
  current: {
    campaigns: UsageMetric,
    leads: UsageMetric,
    users: UsageMetric,
    storage: UsageMetric,
    apiCalls: UsageMetric
  },
  limits: TierLimits,
  projections: UsageProjection[],
  alerts: UsageAlert[]
}

// Payment method management
POST /api/v1/payments/methods
Request: {
  stripePaymentMethodId: string,
  setAsDefault: boolean
}

DELETE /api/v1/payments/methods/{methodId}
```

---

## 4. MediaBuyer Dashboard API Mappings

### 4.1 CampaignCommandCenter Component

#### Primary Endpoints
```typescript
// Campaign overview for media buyer
GET /api/v1/campaigns/overview?userId={userId}
Response: {
  activeCampaigns: CampaignSummary[],
  performance: {
    totalSpend: number,
    totalRevenue: number,
    averageROAS: number,
    totalConversions: number,
    averageCPC: number
  },
  platformComparison: {
    meta: PlatformMetrics,
    tiktok: PlatformMetrics,
    snapchat: PlatformMetrics
  },
  aiRecommendations: OptimizationRecommendation[],
  alerts: CampaignAlert[]
}

// Real-time campaign performance
GET /api/v1/campaigns/{campaignId}/performance?timeRange={range}
Response: {
  metrics: PerformanceMetrics,
  timeSeries: TimeSeriesData,
  breakdown: {
    byAudience: AudiencePerformance[],
    byCreative: CreativePerformance[],
    byPlacement: PlacementPerformance[]
  },
  insights: PerformanceInsight[]
}

// Campaign optimization actions
POST /api/v1/campaigns/{campaignId}/optimize
Request: {
  optimizationType: 'budget' | 'targeting' | 'creative' | 'bidding',
  parameters: OptimizationParameters,
  applyImmediately: boolean
}

// WebSocket for live campaign updates
WS /campaigns/live-updates?userId={userId}
Message Types:
- 'performance-update': PerformanceUpdate
- 'budget-alert': BudgetAlert
- 'optimization-complete': OptimizationResult
- 'campaign-status-change': StatusChange
```

### 4.2 IntelligentCampaignBuilder Component

#### Primary Endpoints
```typescript
// Campaign creation with AI assistance
POST /api/v1/campaigns/create
Request: {
  basic: CampaignBasicData,
  targeting: TargetingConfig,
  budget: BudgetConfig,
  creative: CreativeConfig,
  tracking: TrackingConfig
}
Response: {
  campaign: Campaign,
  predictions: PerformancePrediction,
  recommendations: LaunchRecommendation[]
}

// AI-powered targeting recommendations
POST /api/v1/ai/targeting/recommend
Request: {
  platform: Platform,
  objective: CampaignObjective,
  budget: number,
  businessType: string,
  existingAudiences?: string[]
}
Response: {
  audiences: AudienceRecommendation[],
  demographics: DemographicRecommendation[],
  interests: InterestRecommendation[],
  locations: LocationRecommendation[]
}

// Creative asset suggestions
POST /api/v1/ai/creative/suggest
Request: {
  platform: Platform,
  objective: CampaignObjective,
  targetAudience: AudienceConfig,
  brandGuidelines?: BrandGuidelines
}
Response: {
  copyVariations: CopyVariation[],
  imageRecommendations: ImageRecommendation[],
  videoRecommendations: VideoRecommendation[],
  formatOptimizations: FormatOptimization[]
}

// Budget optimization recommendations
POST /api/v1/ai/budget/recommend
Request: {
  platform: Platform,
  objective: CampaignObjective,
  totalBudget: number,
  duration: number,
  competitiveLevel: 'low' | 'medium' | 'high'
}
Response: {
  dailyBudget: BudgetRecommendation,
  bidStrategy: BidStrategyRecommendation,
  pacing: PacingRecommendation,
  optimization: OptimizationRecommendation
}
```

### 4.3 MultiPlatformManagement Component

#### Platform-Specific Endpoints

##### Meta Ads Integration
```typescript
// Meta account management
GET /api/v1/meta-ads/accounts
Response: {
  accounts: MetaAdAccount[],
  permissions: AccountPermission[],
  insights: AccountInsight[]
}

// Meta campaign management
GET /api/v1/meta-ads/campaigns?accountId={accountId}
POST /api/v1/meta-ads/campaigns
PUT /api/v1/meta-ads/campaigns/{campaignId}
DELETE /api/v1/meta-ads/campaigns/{campaignId}

// Meta insights and performance
GET /api/v1/meta-ads/insights?level={level}&ids={ids}&timeRange={range}
Response: {
  data: MetaInsight[],
  paging: PagingInfo
}
```

##### TikTok Ads Integration
```typescript
// TikTok account management
GET /api/v1/tiktok-ads/accounts
Response: {
  accounts: TikTokAdAccount[],
  permissions: AccountPermission[],
  insights: AccountInsight[]
}

// TikTok campaign management
GET /api/v1/tiktok-ads/campaigns?accountId={accountId}
POST /api/v1/tiktok-ads/campaigns
PUT /api/v1/tiktok-ads/campaigns/{campaignId}

// TikTok performance data
GET /api/v1/tiktok-ads/reports?level={level}&ids={ids}&timeRange={range}
```

##### Snapchat Ads Integration
```typescript
// Snapchat account management
GET /api/v1/snapchat-ads/accounts
Response: {
  accounts: SnapchatAdAccount[],
  permissions: AccountPermission[],
  insights: AccountInsight[]
}

// Snapchat campaign management
GET /api/v1/snapchat-ads/campaigns?accountId={accountId}
POST /api/v1/snapchat-ads/campaigns
PUT /api/v1/snapchat-ads/campaigns/{campaignId}

// Snapchat performance data
GET /api/v1/snapchat-ads/stats?level={level}&ids={ids}&timeRange={range}
```

### 4.4 AIOptimizationEngine Component

#### Primary Endpoints
```typescript
// AI optimization recommendations
GET /api/v1/ai/recommendations/campaigns?userId={userId}&campaignIds={ids}
Response: {
  recommendations: OptimizationRecommendation[],
  prioritized: PrioritizedRecommendation[],
  automatable: AutomatableRecommendation[]
}

// Apply AI optimization
POST /api/v1/ai/optimize/apply
Request: {
  recommendationId: string,
  campaignId: string,
  parameters: OptimizationParameters,
  scheduleFor?: string
}
Response: {
  optimizationId: string,
  status: 'pending' | 'applied' | 'failed',
  expectedImpact: ImpactPrediction,
  rollbackPlan: RollbackPlan
}

// Performance prediction
POST /api/v1/ai/predict/performance
Request: {
  campaignData: CampaignData,
  timeHorizon: number,
  scenarios: ScenarioConfig[]
}
Response: {
  predictions: PerformancePrediction[],
  confidence: ConfidenceInterval,
  factors: InfluencingFactor[]
}

// A/B testing intelligence
GET /api/v1/ai/ab-testing/{testId}/analysis
Response: {
  currentSignificance: number,
  winnerPrediction: WinnerPrediction,
  recommendedActions: TestAction[],
  earlyStoppingRecommendation: EarlyStoppingAdvice
}
```

---

## 5. Shared API Patterns

### Authentication & Authorization
```typescript
// All API requests include authentication
headers: {
  'Authorization': `Bearer ${accessToken}`,
  'X-User-Role': userRole,
  'X-Team-Id': teamId // When applicable
}

// Token refresh
POST /api/v1/auth/refresh
Request: { refreshToken: string }
Response: {
  accessToken: string,
  refreshToken: string,
  expiresIn: number
}
```

### Error Handling
```typescript
// Standardized error response format
{
  error: {
    code: string,
    message: string,
    details?: Record<string, any>,
    timestamp: string,
    requestId: string
  }
}

// Common error codes
- 'UNAUTHORIZED': 401
- 'FORBIDDEN': 403
- 'NOT_FOUND': 404
- 'VALIDATION_ERROR': 422
- 'RATE_LIMITED': 429
- 'INTERNAL_ERROR': 500
- 'SERVICE_UNAVAILABLE': 503
```

### Pagination
```typescript
// Standard pagination parameters
GET /api/v1/resource?page={page}&limit={limit}&sort={field}&order={asc|desc}

// Standard pagination response
{
  data: T[],
  pagination: {
    page: number,
    limit: number,
    total: number,
    totalPages: number,
    hasNext: boolean,
    hasPrev: boolean
  }
}
```

### Real-Time Updates
```typescript
// WebSocket connection with authentication
const ws = new WebSocket(`${WS_BASE_URL}/endpoint?token=${accessToken}`)

// Standard message format
{
  type: string,
  data: any,
  timestamp: string,
  userId?: string,
  teamId?: string
}
```

---

## 6. API Service Implementation

### Base Service Class
```typescript
// services/base.ts
export abstract class BaseService {
  protected client: AxiosInstance
  
  constructor(baseURL: string = API_CONFIG.baseURL) {
    this.client = axios.create({
      baseURL,
      timeout: API_CONFIG.timeout,
      headers: API_CONFIG.headers
    })
    
    this.setupInterceptors()
  }
  
  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use((config) => {
      const authStore = useAuthStore()
      if (authStore.token) {
        config.headers.Authorization = `Bearer ${authStore.token}`
        config.headers['X-User-Role'] = authStore.user?.primaryRole
        if (authStore.user?.currentTeamId) {
          config.headers['X-Team-Id'] = authStore.user.currentTeamId
        }
      }
      return config
    })
    
    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          const authStore = useAuthStore()
          await authStore.refreshToken()
          return this.client.request(error.config)
        }
        return Promise.reject(error)
      }
    )
  }
  
  protected async request<T>(config: AxiosRequestConfig): Promise<T> {
    const response = await this.client.request<T>(config)
    return response.data
  }
}
```

### Service Factory Pattern
```typescript
// services/index.ts
export const createServices = () => {
  return {
    auth: new AuthService(),
    campaigns: new CampaignService(),
    ai: new AIService(),
    systemHealth: new SystemHealthService(),
    support: new SupportService(),
    billing: new BillingService(),
    analytics: new AnalyticsService(),
    metaAds: new MetaAdsService(),
    tiktokAds: new TikTokAdsService(),
    snapchatAds: new SnapchatAdsService()
  }
}

// Usage in components
const services = createServices()
const campaigns = await services.campaigns.getCampaigns()
```

This comprehensive API integration mapping provides your frontend development team with exact endpoint specifications, request/response formats, and implementation patterns for connecting each dashboard component to your sophisticated 150,000+ line backend architecture.

Next, I'll create the UI/UX design system specifications!

# AdSellers Component Specifications

**Date**: January 2025  
**Project**: AdSellers - AI-Powered Campaign Automation Platform  
**Purpose**: Detailed component specifications with props, APIs, and data flows  
**Based on**: Backend service analysis and role dashboard requirements

---

## Component Architecture Overview

### Component Hierarchy
```typescript
// Shared Components (Used across all roles)
- DashboardLayout: Main layout wrapper
- NavigationHeader: Role-specific navigation
- SidebarMenu: Collapsible menu system
- DashboardCard: Reusable card container
- MetricWidget: Configurable metric display
- ChartWidget: Interactive chart component
- DataTable: Advanced table with sorting/filtering
- AlertBanner: System notifications
- LoadingSpinner: Loading states
- ErrorBoundary: Error handling wrapper

// Role-Specific Components
- SuperAdminComponents: System administration
- TechSupportComponents: Customer support tools
- AdminComponents: Platform administration
- AgencyComponents: Agency management
- MediaBuyerComponents: Campaign execution
```

---

## 1. Super Admin Components

### 1.1 SystemHealthCard Component

#### Props Interface
```typescript
interface SystemHealthCardProps {
  refreshInterval?: number; // Default: 30000ms
  showDetails?: boolean; // Default: true
  alertThreshold?: {
    errorRate: number; // Default: 0.05 (5%)
    responseTime: number; // Default: 2000ms
    uptime: number; // Default: 0.99 (99%)
  };
  onAlertClick?: (alert: SystemAlert) => void;
  className?: string;
}

interface SystemHealthData {
  services: {
    database: ServiceStatus;
    redis: ServiceStatus;
    aiProviders: {
      openai: ServiceStatus;
      claude: ServiceStatus;
      gemini: ServiceStatus;
    };
    integrations: {
      meta: ServiceStatus;
      tiktok: ServiceStatus;
      snapchat: ServiceStatus;
    };
  };
  metrics: {
    errorRate: number;
    avgResponseTime: number;
    uptime: number;
    activeUsers: number;
  };
  alerts: SystemAlert[];
}

interface ServiceStatus {
  status: 'healthy' | 'warning' | 'critical' | 'down';
  responseTime: number;
  lastCheck: Date;
  errorCount: number;
}
```

#### API Integration
```typescript
// Backend Endpoints
GET /api/v1/admin/system/health
GET /api/v1/admin/system/metrics
GET /api/v1/admin/system/alerts
POST /api/v1/admin/system/alerts/{id}/acknowledge

// WebSocket Connection
ws://localhost:3000/admin/system-health
// Real-time updates for system metrics
```

#### Component Implementation
```vue
<template>
  <DashboardCard
    title="System Health"
    :loading="loading"
    :error="error"
    class="system-health-card"
  >
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <ServiceStatusIndicator
        v-for="(service, key) in healthData.services"
        :key="key"
        :name="key"
        :status="service"
        @click="showServiceDetails(key)"
      />
    </div>
    
    <div class="grid grid-cols-3 gap-4 mb-4">
      <MetricDisplay
        label="Error Rate"
        :value="healthData.metrics.errorRate"
        format="percentage"
        :threshold="alertThreshold.errorRate"
      />
      <MetricDisplay
        label="Avg Response"
        :value="healthData.metrics.avgResponseTime"
        format="duration"
        :threshold="alertThreshold.responseTime"
      />
      <MetricDisplay
        label="Uptime"
        :value="healthData.metrics.uptime"
        format="percentage"
        :threshold="alertThreshold.uptime"
      />
    </div>
    
    <AlertList
      v-if="healthData.alerts.length > 0"
      :alerts="healthData.alerts"
      @acknowledge="acknowledgeAlert"
    />
  </DashboardCard>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useSystemHealthStore } from '@/stores/systemHealth'
import { useWebSocket } from '@/composables/useWebSocket'

const props = defineProps<SystemHealthCardProps>()
const emit = defineEmits<{
  alertClick: [alert: SystemAlert]
}>()

const systemHealthStore = useSystemHealthStore()
const { connect, disconnect, isConnected } = useWebSocket('/admin/system-health')

const loading = ref(false)
const error = ref<string | null>(null)
const healthData = ref<SystemHealthData>()

onMounted(async () => {
  await loadHealthData()
  connect()
  setupRealTimeUpdates()
})

onUnmounted(() => {
  disconnect()
})

const loadHealthData = async () => {
  loading.value = true
  try {
    healthData.value = await systemHealthStore.fetchHealthData()
  } catch (err) {
    error.value = 'Failed to load system health data'
  } finally {
    loading.value = false
  }
}
</script>
```

### 1.2 UserManagementTable Component

#### Props Interface
```typescript
interface UserManagementTableProps {
  pageSize?: number; // Default: 50
  searchable?: boolean; // Default: true
  filterable?: boolean; // Default: true
  bulkActions?: boolean; // Default: true
  columns?: UserTableColumn[];
  onUserClick?: (user: User) => void;
  onBulkAction?: (action: string, users: User[]) => void;
}

interface UserTableColumn {
  key: keyof User | string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  render?: (value: any, user: User) => string | VNode;
}

interface UserFilters {
  status?: 'active' | 'inactive' | 'suspended';
  plan?: 'starter' | 'professional' | 'enterprise';
  role?: string;
  team?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}
```

#### API Integration
```typescript
// Backend Endpoints
GET /api/v1/admin/users?page={page}&limit={limit}&search={query}&filters={filters}
POST /api/v1/admin/users/bulk-action
PUT /api/v1/admin/users/{id}/status
DELETE /api/v1/admin/users/{id}
GET /api/v1/admin/users/{id}/details
POST /api/v1/admin/users/{id}/impersonate
```

---

## 2. TechSupport Components

### 2.1 SupportTicketQueue Component

#### Props Interface
```typescript
interface SupportTicketQueueProps {
  autoRefresh?: boolean; // Default: true
  refreshInterval?: number; // Default: 30000ms
  priorityFilter?: TicketPriority[];
  statusFilter?: TicketStatus[];
  assignedToMe?: boolean;
  onTicketSelect?: (ticket: SupportTicket) => void;
  onTicketAction?: (action: TicketAction, ticket: SupportTicket) => void;
}

interface SupportTicket {
  id: string;
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: 'open' | 'in-progress' | 'waiting' | 'resolved' | 'closed';
  customer: {
    id: string;
    name: string;
    email: string;
    plan: string;
    avatar?: string;
  };
  assignedTo?: {
    id: string;
    name: string;
    avatar?: string;
  };
  category: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  lastResponse?: Date;
  slaDeadline: Date;
  attachments: TicketAttachment[];
  relatedTickets: string[];
}
```

#### API Integration
```typescript
// Backend Endpoints
GET /api/v1/support/tickets?filters={filters}&sort={sort}&page={page}
PUT /api/v1/support/tickets/{id}/assign
PUT /api/v1/support/tickets/{id}/status
POST /api/v1/support/tickets/{id}/response
GET /api/v1/support/tickets/{id}/history
POST /api/v1/support/tickets/{id}/escalate

// WebSocket for real-time updates
ws://localhost:3000/support/tickets
```

### 2.2 CustomerDiagnosticPanel Component

#### Props Interface
```typescript
interface CustomerDiagnosticPanelProps {
  customerId: string;
  showSystemLogs?: boolean; // Default: true
  showIntegrations?: boolean; // Default: true
  showBilling?: boolean; // Default: true
  showUsage?: boolean; // Default: true
  onDiagnosticComplete?: (results: DiagnosticResults) => void;
}

interface DiagnosticResults {
  account: {
    status: 'healthy' | 'warning' | 'critical';
    issues: AccountIssue[];
    recommendations: string[];
  };
  integrations: {
    meta: IntegrationStatus;
    tiktok: IntegrationStatus;
    snapchat: IntegrationStatus;
  };
  billing: {
    status: 'current' | 'overdue' | 'suspended';
    lastPayment: Date;
    nextBilling: Date;
    issues: BillingIssue[];
  };
  usage: {
    apiCalls: UsageMetric;
    aiTokens: UsageMetric;
    storage: UsageMetric;
    campaigns: UsageMetric;
  };
  systemLogs: LogEntry[];
}
```

---

## 3. Agency Components

### 3.1 TeamPerformanceDashboard Component

#### Props Interface
```typescript
interface TeamPerformanceDashboardProps {
  teamId: string;
  timeRange?: TimeRange; // Default: 'last-30-days'
  metrics?: PerformanceMetric[];
  showComparison?: boolean; // Default: true
  showTrends?: boolean; // Default: true
  onMemberClick?: (member: TeamMember) => void;
  onMetricClick?: (metric: PerformanceMetric) => void;
}

interface TeamPerformanceData {
  overview: {
    totalCampaigns: number;
    totalSpend: number;
    totalRevenue: number;
    averageROAS: number;
    teamEfficiency: number;
  };
  members: TeamMemberPerformance[];
  trends: {
    spend: TrendData[];
    roas: TrendData[];
    campaigns: TrendData[];
  };
  comparisons: {
    previousPeriod: ComparisonData;
    industry: BenchmarkData;
  };
}

interface TeamMemberPerformance {
  member: TeamMember;
  metrics: {
    campaignsManaged: number;
    totalSpend: number;
    averageROAS: number;
    conversionRate: number;
    efficiency: number;
  };
  goals: {
    target: number;
    achieved: number;
    progress: number;
  };
  recentActivity: Activity[];
}
```

#### API Integration
```typescript
// Backend Endpoints
GET /api/v1/agency/team/{teamId}/performance?timeRange={range}
GET /api/v1/agency/team/{teamId}/members/performance
GET /api/v1/agency/team/{teamId}/benchmarks
GET /api/v1/agency/team/{teamId}/goals
PUT /api/v1/agency/team/{teamId}/goals
```

### 3.2 BudgetAllocationInterface Component

#### Props Interface
```typescript
interface BudgetAllocationInterfaceProps {
  totalBudget: number;
  allocations: BudgetAllocation[];
  constraints?: BudgetConstraint[];
  showRecommendations?: boolean; // Default: true
  showForecasting?: boolean; // Default: true
  onAllocationChange?: (allocations: BudgetAllocation[]) => void;
  onSave?: (allocations: BudgetAllocation[]) => void;
}

interface BudgetAllocation {
  id: string;
  name: string;
  type: 'campaign' | 'platform' | 'member' | 'category';
  allocated: number;
  spent: number;
  remaining: number;
  performance: {
    roas: number;
    conversions: number;
    efficiency: number;
  };
  forecast: {
    projectedSpend: number;
    projectedROAS: number;
    confidence: number;
  };
  recommendations: AllocationRecommendation[];
}
```

---

## 4. MediaBuyer Components

### 4.1 CampaignCommandCenter Component

#### Props Interface
```typescript
interface CampaignCommandCenterProps {
  userId: string;
  autoRefresh?: boolean; // Default: true
  refreshInterval?: number; // Default: 60000ms
  showPlatformComparison?: boolean; // Default: true
  showAIRecommendations?: boolean; // Default: true
  maxCampaigns?: number; // Default: 20
  onCampaignClick?: (campaign: Campaign) => void;
  onOptimizationClick?: (recommendation: OptimizationRecommendation) => void;
}

interface CampaignOverviewData {
  activeCampaigns: CampaignSummary[];
  performance: {
    totalSpend: number;
    totalRevenue: number;
    averageROAS: number;
    totalConversions: number;
    averageCPC: number;
  };
  platformComparison: {
    meta: PlatformMetrics;
    tiktok: PlatformMetrics;
    snapchat: PlatformMetrics;
  };
  aiRecommendations: OptimizationRecommendation[];
  alerts: CampaignAlert[];
}

interface CampaignSummary {
  id: string;
  name: string;
  platform: 'meta' | 'tiktok' | 'snapchat';
  status: 'active' | 'paused' | 'ended';
  budget: {
    daily: number;
    total: number;
    spent: number;
    remaining: number;
  };
  performance: {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    roas: number;
    cpc: number;
    ctr: number;
  };
  health: 'excellent' | 'good' | 'warning' | 'critical';
  lastOptimized: Date;
  quickActions: CampaignAction[];
}
```

#### API Integration
```typescript
// Backend Endpoints
GET /api/v1/campaigns/overview?userId={id}
GET /api/v1/campaigns/{id}/performance
PUT /api/v1/campaigns/{id}/budget
PUT /api/v1/campaigns/{id}/status
POST /api/v1/campaigns/{id}/optimize
GET /api/v1/ai/recommendations/campaigns?userId={id}

// WebSocket for real-time updates
ws://localhost:3000/campaigns/live-updates
```

### 4.2 IntelligentCampaignBuilder Component

#### Props Interface
```typescript
interface IntelligentCampaignBuilderProps {
  mode?: 'create' | 'edit' | 'duplicate';
  campaignId?: string; // Required for edit/duplicate modes
  platform?: 'meta' | 'tiktok' | 'snapchat';
  showAIAssistant?: boolean; // Default: true
  showPreview?: boolean; // Default: true
  autoSave?: boolean; // Default: true
  onSave?: (campaign: CampaignData) => void;
  onPublish?: (campaign: CampaignData) => void;
  onPreview?: (campaign: CampaignData) => void;
}

interface CampaignBuilderData {
  basic: {
    name: string;
    objective: CampaignObjective;
    platform: Platform;
    schedule: {
      startDate: Date;
      endDate?: Date;
      timezone: string;
    };
  };
  targeting: {
    audience: AudienceConfig;
    demographics: DemographicConfig;
    interests: string[];
    behaviors: string[];
    locations: LocationConfig[];
    customAudiences: string[];
  };
  budget: {
    type: 'daily' | 'lifetime';
    amount: number;
    bidStrategy: BidStrategy;
    optimization: OptimizationGoal;
  };
  creative: {
    format: CreativeFormat;
    assets: CreativeAsset[];
    copy: {
      headline: string;
      description: string;
      callToAction: string;
    };
  };
  tracking: {
    pixels: string[];
    conversions: ConversionEvent[];
    utmParameters: UTMConfig;
  };
  aiRecommendations: {
    targeting: TargetingRecommendation[];
    budget: BudgetRecommendation[];
    creative: CreativeRecommendation[];
    optimization: OptimizationRecommendation[];
  };
}
```

### 4.3 AIOptimizationEngine Component

#### Props Interface
```typescript
interface AIOptimizationEngineProps {
  campaignIds: string[];
  autoOptimize?: boolean; // Default: false
  optimizationGoals?: OptimizationGoal[];
  confidenceThreshold?: number; // Default: 0.8
  showPredictions?: boolean; // Default: true
  onOptimizationApply?: (optimization: OptimizationAction) => void;
  onPredictionView?: (prediction: PerformancePrediction) => void;
}

interface OptimizationRecommendation {
  id: string;
  campaignId: string;
  type: 'budget' | 'targeting' | 'creative' | 'bidding';
  priority: 'high' | 'medium' | 'low';
  confidence: number; // 0-1
  impact: {
    metric: string;
    expectedChange: number;
    confidence: number;
  };
  action: {
    type: string;
    parameters: Record<string, any>;
    description: string;
  };
  reasoning: string[];
  risks: string[];
  alternatives: OptimizationAlternative[];
}
```

---

## 5. Shared Components

### 5.1 DashboardCard Component

#### Props Interface
```typescript
interface DashboardCardProps {
  title?: string;
  subtitle?: string;
  icon?: string;
  loading?: boolean;
  error?: string | null;
  actions?: CardAction[];
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  refreshable?: boolean;
  exportable?: boolean;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  onRefresh?: () => void;
  onExport?: (format: 'csv' | 'pdf' | 'xlsx') => void;
  onAction?: (action: CardAction) => void;
}

interface CardAction {
  id: string;
  label: string;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
}
```

### 5.2 MetricWidget Component

#### Props Interface
```typescript
interface MetricWidgetProps {
  label: string;
  value: number | string;
  format?: 'number' | 'currency' | 'percentage' | 'duration' | 'custom';
  formatOptions?: Intl.NumberFormatOptions;
  customFormatter?: (value: number | string) => string;
  trend?: {
    value: number;
    direction: 'up' | 'down' | 'neutral';
    period: string;
  };
  target?: {
    value: number;
    label?: string;
  };
  status?: 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  icon?: string;
  onClick?: () => void;
  className?: string;
}
```

### 5.3 ChartWidget Component

#### Props Interface
```typescript
interface ChartWidgetProps {
  type: 'line' | 'bar' | 'pie' | 'doughnut' | 'area' | 'scatter';
  data: ChartData;
  options?: ChartOptions;
  responsive?: boolean; // Default: true
  maintainAspectRatio?: boolean; // Default: false
  height?: number;
  width?: number;
  loading?: boolean;
  error?: string | null;
  onDataPointClick?: (point: DataPoint) => void;
  onLegendClick?: (legendItem: LegendItem) => void;
  className?: string;
}

interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
  fill?: boolean;
  tension?: number;
}
```

---

## Component State Management

### Pinia Store Structure
```typescript
// stores/dashboard.ts
export const useDashboardStore = defineStore('dashboard', {
  state: () => ({
    currentRole: null as UserRole | null,
    dashboardConfig: {} as DashboardConfig,
    widgets: [] as Widget[],
    loading: false,
    error: null as string | null,
  }),
  
  actions: {
    async loadDashboard(role: UserRole) {
      // Load role-specific dashboard configuration
    },
    
    async updateWidget(widgetId: string, data: any) {
      // Update specific widget data
    },
    
    async refreshAllWidgets() {
      // Refresh all dashboard widgets
    }
  }
})

// stores/campaigns.ts
export const useCampaignStore = defineStore('campaigns', {
  state: () => ({
    campaigns: [] as Campaign[],
    activeCampaign: null as Campaign | null,
    performance: {} as PerformanceData,
    optimizations: [] as OptimizationRecommendation[],
  }),
  
  actions: {
    async fetchCampaigns(filters?: CampaignFilters) {
      // Fetch campaigns with optional filters
    },
    
    async optimizeCampaign(campaignId: string, optimization: OptimizationAction) {
      // Apply AI optimization to campaign
    }
  }
})
```

---

## Error Handling & Loading States

### Error Boundary Component
```typescript
interface ErrorBoundaryProps {
  fallback?: Component;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  resetOnPropsChange?: boolean;
  resetKeys?: any[];
}

// Usage in dashboard components
<ErrorBoundary
  :fallback="ErrorFallback"
  @error="handleError"
  :reset-keys="[userId, campaignId]"
>
  <CampaignCommandCenter :user-id="userId" />
</ErrorBoundary>
```

### Loading State Management
```typescript
// Composable for loading states
export const useLoadingState = () => {
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  const withLoading = async <T>(fn: () => Promise<T>): Promise<T | null> => {
    loading.value = true
    error.value = null
    
    try {
      return await fn()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'An error occurred'
      return null
    } finally {
      loading.value = false
    }
  }
  
  return { loading, error, withLoading }
}
```

This comprehensive component specification provides the foundation for implementing the sophisticated dashboard interfaces that will fully leverage your 150,000+ lines of backend code. Each component is designed with proper TypeScript interfaces, API integration points, and state management patterns.

Next, I'll create the technical implementation guide!

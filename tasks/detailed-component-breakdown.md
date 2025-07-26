# AdSellers Detailed Component Breakdown

**Date**: January 2025  
**Project**: AdSellers - AI-Powered Campaign Automation Platform  
**Purpose**: Detailed component specifications with props, APIs, and data flows for each role  
**Target**: Complete technical specifications for frontend implementation

---

## 1. Super Admin Dashboard Components

### 1.1 SystemHealthCard Component

#### Props Interface
```typescript
interface SystemHealthCardProps {
  refreshInterval?: number; // Default: 30000ms
  showAlerts?: boolean; // Default: true
  compactMode?: boolean; // Default: false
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
  lastCheck: string;
  errorCount: number;
}
```

#### API Integration
```typescript
// Primary endpoint
GET /api/v1/admin/system/health
// WebSocket connection
WS /admin/system-health

// Usage
const useSystemHealth = () => {
  const { data, loading, error } = useApi<SystemHealthData>({
    url: '/admin/system/health',
    refreshInterval: 30000
  });
  
  const { socket } = useWebSocket('/admin/system-health');
  
  return { data, loading, error };
};
```

### 1.2 UserManagementTable Component

#### Props Interface
```typescript
interface UserManagementTableProps {
  pageSize?: number; // Default: 25
  showFilters?: boolean; // Default: true
  allowBulkActions?: boolean; // Default: true
}

interface UserManagementData {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: 'active' | 'inactive' | 'suspended';
  primaryRole: UserRole;
  subscription: {
    plan: string;
    status: string;
    expiresAt: string;
  };
  lastLogin: string;
  createdAt: string;
}
```

#### API Integration
```typescript
// Primary endpoints
GET /api/v1/admin/users?page={page}&limit={limit}
POST /api/v1/admin/users/bulk-action
PUT /api/v1/admin/users/{userId}

// Usage
const useUserManagement = () => {
  const filters = ref({ search: '', status: [] });
  const pagination = ref({ page: 1, limit: 25 });
  
  const { data, loading } = useApi<UserManagementData>({
    url: computed(() => `/admin/users?${buildQueryString({
      ...pagination.value,
      ...filters.value
    })}`),
    dependencies: [filters, pagination]
  });
  
  return { data, loading, filters, pagination };
};
```

---

## 2. TechSupport Dashboard Components

### 2.1 SupportTicketQueue Component

#### Props Interface
```typescript
interface SupportTicketQueueProps {
  autoRefresh?: boolean; // Default: true
  refreshInterval?: number; // Default: 15000ms
  maxTicketsPerPage?: number; // Default: 50
}

interface SupportTicketData {
  tickets: SupportTicket[];
  summary: {
    total: number;
    byPriority: Record<string, number>;
    byStatus: Record<string, number>;
    avgResponseTime: number;
    slaCompliance: number;
  };
}

interface SupportTicket {
  id: string;
  subject: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  assignee?: {
    id: string;
    name: string;
    avatar?: string;
  };
  customer: {
    id: string;
    name: string;
    email: string;
    plan: string;
  };
  createdAt: string;
  slaDeadline: string;
  responseCount: number;
}
```

#### API Integration
```typescript
// Primary endpoints
GET /api/v1/support/tickets?filters={filters}
PUT /api/v1/support/tickets/{ticketId}/assign
PUT /api/v1/support/tickets/{ticketId}/status

// WebSocket for real-time updates
WS /support/tickets

// Usage
const useSupportTickets = () => {
  const filters = ref({ priority: [], status: [] });
  
  const { data, loading } = useApi<SupportTicketData>({
    url: computed(() => `/support/tickets?${buildQueryString(filters.value)}`),
    dependencies: [filters]
  });
  
  const { socket } = useWebSocket('/support/tickets');
  
  const assignTicket = async (ticketId: string, assigneeId: string) => {
    return await $api.put(`/support/tickets/${ticketId}/assign`, {
      assigneeId
    });
  };
  
  return { data, loading, filters, assignTicket };
};
```

---

## 3. Agency Dashboard Components

### 3.1 TeamPerformanceDashboard Component

#### Props Interface
```typescript
interface TeamPerformanceDashboardProps {
  teamId: string;
  timeRange?: 'last-7-days' | 'last-30-days' | 'last-90-days';
  showComparisons?: boolean; // Default: true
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
}

interface TeamMemberPerformance {
  member: {
    id: string;
    name: string;
    role: string;
    avatar?: string;
  };
  metrics: {
    campaignsManaged: number;
    totalSpend: number;
    averageROAS: number;
    conversionRate: number;
    efficiency: number;
  };
  trend: 'up' | 'down' | 'stable';
  rank: number;
}
```

#### API Integration
```typescript
// Primary endpoints
GET /api/v1/agency/team/{teamId}/performance?timeRange={range}
GET /api/v1/agency/team/{teamId}/benchmarks

// Usage
const useTeamPerformance = (teamId: string, timeRange = 'last-30-days') => {
  const { data, loading } = useApi<TeamPerformanceData>({
    url: `/agency/team/${teamId}/performance?timeRange=${timeRange}`,
    dependencies: [timeRange]
  });
  
  return { data, loading };
};
```

---

## 4. MediaBuyer Dashboard Components

### 4.1 CampaignCommandCenter Component

#### Props Interface
```typescript
interface CampaignCommandCenterProps {
  userId: string;
  autoRefresh?: boolean; // Default: true
  refreshInterval?: number; // Default: 60000ms
  showAIRecommendations?: boolean; // Default: true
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
    spent: number;
    remaining: number;
  };
  performance: {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    revenue: number;
    roas: number;
    cpc: number;
    ctr: number;
  };
  aiScore: number; // 0-100
}
```

#### API Integration
```typescript
// Primary endpoints
GET /api/v1/campaigns/overview?userId={userId}
POST /api/v1/campaigns/{campaignId}/optimize
PUT /api/v1/campaigns/{campaignId}/status

// WebSocket for live updates
WS /campaigns/live-updates?userId={userId}

// Usage
const useCampaignCommandCenter = (userId: string) => {
  const { data, loading } = useApi<CampaignOverviewData>({
    url: `/campaigns/overview?userId=${userId}`,
    refreshInterval: 60000
  });
  
  const { socket } = useWebSocket(`/campaigns/live-updates?userId=${userId}`);
  
  const optimizeCampaign = async (campaignId: string, type: string) => {
    return await $api.post(`/campaigns/${campaignId}/optimize`, {
      optimizationType: type,
      applyImmediately: false
    });
  };
  
  return { data, loading, optimizeCampaign };
};
```

### 4.2 IntelligentCampaignBuilder Component

#### Props Interface
```typescript
interface IntelligentCampaignBuilderProps {
  mode?: 'create' | 'edit'; // Default: 'create'
  campaignId?: string; // Required for edit mode
  platform?: 'meta' | 'tiktok' | 'snapchat';
  enableAIAssistance?: boolean; // Default: true
}

interface CampaignBuilderData {
  basic: {
    name: string;
    platform: 'meta' | 'tiktok' | 'snapchat';
    objective: string;
  };
  targeting: {
    audiences: string[];
    demographics: Record<string, any>;
    interests: string[];
    locations: string[];
  };
  budget: {
    type: 'daily' | 'lifetime';
    amount: number;
    bidStrategy: string;
    startDate: string;
    endDate?: string;
  };
  creative: {
    assets: CreativeAsset[];
    copy: string[];
    formats: string[];
  };
}

interface CreativeAsset {
  id: string;
  type: 'image' | 'video';
  url: string;
  dimensions: { width: number; height: number };
}
```

#### API Integration
```typescript
// Primary endpoints
POST /api/v1/campaigns/create
POST /api/v1/ai/targeting/recommend
POST /api/v1/ai/creative/suggest
POST /api/v1/ai/budget/recommend

// Usage
const useCampaignBuilder = () => {
  const campaignData = ref<CampaignBuilderData>({
    basic: { name: '', platform: 'meta', objective: 'conversions' },
    targeting: { audiences: [], demographics: {}, interests: [], locations: [] },
    budget: { type: 'daily', amount: 0, bidStrategy: 'lowest-cost', startDate: '' },
    creative: { assets: [], copy: [], formats: [] }
  });
  
  const getTargetingRecommendations = async () => {
    return await $api.post('/ai/targeting/recommend', {
      platform: campaignData.value.basic.platform,
      objective: campaignData.value.basic.objective,
      budget: campaignData.value.budget.amount
    });
  };
  
  const createCampaign = async () => {
    return await $api.post('/campaigns/create', campaignData.value);
  };
  
  return { campaignData, getTargetingRecommendations, createCampaign };
};
```

---

## 5. Shared Patterns

### 5.1 API Composable
```typescript
export const useApi = <T>(config: { url: string; refreshInterval?: number; dependencies?: any[] }) => {
  const data = ref<T | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);
  
  const execute = async () => {
    loading.value = true;
    try {
      const response = await $api.get<T>(config.url);
      data.value = response;
    } catch (err) {
      error.value = err as Error;
    } finally {
      loading.value = false;
    }
  };
  
  if (config.dependencies) {
    watchEffect(execute);
  } else {
    onMounted(execute);
  }
  
  if (config.refreshInterval) {
    useIntervalFn(execute, config.refreshInterval);
  }
  
  return { data, loading, error, refresh: execute };
};
```

### 5.2 WebSocket Composable
```typescript
export const useWebSocket = (url: string) => {
  const socket = ref<WebSocket | null>(null);
  const connected = ref(false);
  
  const connect = () => {
    socket.value = new WebSocket(`${WS_BASE_URL}${url}`);
    
    socket.value.onopen = () => {
      connected.value = true;
    };
    
    socket.value.onclose = () => {
      connected.value = false;
      // Reconnect logic
      setTimeout(connect, 5000);
    };
  };
  
  onMounted(connect);
  onUnmounted(() => socket.value?.close());
  
  return { socket, connected };
};
```

This detailed breakdown provides exact TypeScript interfaces, API integration patterns, and data flows for each major component across all role-based dashboards.

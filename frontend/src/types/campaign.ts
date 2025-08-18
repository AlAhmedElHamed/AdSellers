// Campaign Types
export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived' | 'cancelled';
export type CampaignPlatform = 'meta' | 'tiktok' | 'snapchat' | 'google' | 'linkedin';
export type CampaignObjective = 'awareness' | 'traffic' | 'engagement' | 'leads' | 'sales' | 'app_installs';

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  status: CampaignStatus;
  platform: CampaignPlatform;
  objective?: CampaignObjective;
  budget: number;
  dailyBudget?: number;
  totalSpend: number;
  totalRevenue: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  cpm: number;
  roas: number;
  startDate: string;
  endDate?: string;
  teamId: string;
  userId: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  team?: {
    id: string;
    name: string;
  };
  createdBy?: string;
  assignedTo?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  // Legacy compatibility
  spend?: number;
  revenue?: number;
  performance?: {
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
    cpc: number;
    cpm: number;
    roas: number;
  };
}

export interface CampaignFilters {
  status?: CampaignStatus | CampaignStatus[];
  platform?: CampaignPlatform | CampaignPlatform[];
  objective?: CampaignObjective[];
  teamId?: string;
  createdBy?: string;
  dateRange?: {
    start?: string;
    end?: string;
  };
  budgetRange?: {
    min: number;
    max: number;
  };
  search?: string;
}

export interface CampaignCreateData {
  name: string;
  description?: string;
  platform: CampaignPlatform;
  objective: CampaignObjective;
  budget: number;
  dailyBudget?: number;
  startDate: string;
  endDate?: string;
  teamId: string;
  assignedTo?: string;
  tags?: string[];
}

export interface CampaignUpdateData extends Partial<CampaignCreateData> {
  status?: CampaignStatus;
}

// Analytics Types
export interface PerformanceMetrics {
  roas: number; // Return on Ad Spend
  ctr: number;  // Click-through Rate
  cpa: number;  // Cost per Acquisition
  cpm: number;  // Cost per Mille (1000 impressions)
  cvr: number;  // Conversion Rate
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  revenue: number;
}

export interface AnalyticsFilters {
  campaignIds?: string[];
  teamIds?: string[];
  platforms?: CampaignPlatform[];
  dateRange: {
    start: string;
    end: string;
  };
  granularity?: 'hour' | 'day' | 'week' | 'month';
  metrics?: (keyof PerformanceMetrics)[];
}

export interface AnalyticsData {
  date: string;
  metrics: PerformanceMetrics;
  campaignId?: string;
  platform?: CampaignPlatform;
}

export interface AnalyticsSummary {
  totalMetrics: PerformanceMetrics;
  periodComparison: {
    current: PerformanceMetrics;
    previous: PerformanceMetrics;
    percentageChange: Record<keyof PerformanceMetrics, number>;
  };
  topCampaigns: Array<{
    campaign: Campaign;
    metrics: PerformanceMetrics;
  }>;
  platformBreakdown: Record<CampaignPlatform, PerformanceMetrics>;
}

// AI Service Types
export type AIRecommendationType = 'creative' | 'targeting' | 'budget' | 'optimization' | 'bidding';
export type AIRecommendationImpact = 'low' | 'medium' | 'high';
export type AIRecommendationStatus = 'pending' | 'applied' | 'rejected' | 'expired';

export interface AIRecommendation {
  id: string;
  type: AIRecommendationType;
  title: string;
  description: string;
  confidence: number; // 0-100
  impact: AIRecommendationImpact;
  status: AIRecommendationStatus;
  campaignId?: string;
  userId: string;
  estimatedImprovement?: {
    metric: keyof PerformanceMetrics;
    currentValue: number;
    projectedValue: number;
    percentageIncrease: number;
  };
  actionRequired?: {
    type: 'budget_increase' | 'creative_update' | 'targeting_change' | 'bid_adjustment';
    details: Record<string, any>;
  };
  expiresAt?: string;
  appliedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AICreativeRequest {
  type: 'ad_copy' | 'visual' | 'video' | 'headline';
  platform: CampaignPlatform;
  objective: CampaignObjective;
  targetAudience?: string;
  brandVoice?: string;
  productDescription?: string;
  keyMessages?: string[];
  constraints?: {
    maxLength?: number;
    includeKeywords?: string[];
    excludeKeywords?: string[];
  };
}

export interface AICreativeResponse {
  id: string;
  type: AICreativeRequest['type'];
  content: string;
  alternatives?: string[];
  confidence: number;
  metadata?: {
    wordCount?: number;
    characterCount?: number;
    readabilityScore?: number;
    sentimentScore?: number;
  };
  createdAt: string;
}

// Dashboard Types
export interface DashboardMetrics {
  totalUsers: number;
  activeUsers: number;
  totalCampaigns: number;
  activeCampaigns: number;
  totalSpend: number;
  totalRevenue: number;
  averageROAS: number;
  conversionRate: number;
}

export interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  uptime: number;
  responseTime: number;
  errorRate: number;
  activeConnections: number;
  memoryUsage: number;
  cpuUsage: number;
  diskUsage: number;
}

export interface TeamPerformance {
  teamId: string;
  teamName: string;
  memberCount: number;
  activeCampaigns: number;
  totalSpend: number;
  totalRevenue: number;
  roas: number;
  conversionRate: number;
  growthRate: number;
}
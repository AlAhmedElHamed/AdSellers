// Media Buyer Widget Components
export { default as CampaignCommandCenterCard } from './CampaignCommandCenterCard.vue'
export { default as PerformanceDashboardCard } from './PerformanceDashboardCard.vue'
export { default as BudgetOptimizationCard } from './BudgetOptimizationCard.vue'
export { default as AudienceInsightsCard } from './AudienceInsightsCard.vue'
export { default as CreativePerformanceCard } from './CreativePerformanceCard.vue'
export { default as BidManagementCard } from './BidManagementCard.vue'
export { default as ConversionTrackingCard } from './ConversionTrackingCard.vue'
export { default as CompetitorAnalysisCard } from './CompetitorAnalysisCard.vue'

// Media Buyer Widget Props Types
export interface MediaBuyerWidgetProps {
  refreshInterval?: number
  autoRefresh?: boolean
  compactMode?: boolean
}

// Media Buyer Widget Configuration
export interface MediaBuyerWidgetConfig {
  id: string
  component: string
  title: string
  description: string
  category: 'campaigns' | 'performance' | 'optimization' | 'analytics' | 'insights'
  permissions: string[]
  defaultProps?: Partial<MediaBuyerWidgetProps>
  minWidth?: number
  minHeight?: number
}

// Widget Categories for Media Buyer
export const MEDIA_BUYER_WIDGET_CATEGORIES = {
  CAMPAIGNS: 'campaigns',
  PERFORMANCE: 'performance', 
  OPTIMIZATION: 'optimization',
  ANALYTICS: 'analytics',
  INSIGHTS: 'insights'
} as const

// Default widget configurations
export const DEFAULT_MEDIA_BUYER_WIDGETS: MediaBuyerWidgetConfig[] = [
  {
    id: 'campaign-command-center',
    component: 'CampaignCommandCenterCard',
    title: 'Campaign Command Center',
    description: 'Centralized campaign management and control',
    category: 'campaigns',
    permissions: ['media_buyer.campaigns.view', 'media_buyer.campaigns.manage'],
    minWidth: 600,
    minHeight: 400
  },
  {
    id: 'performance-dashboard',
    component: 'PerformanceDashboardCard',
    title: 'Performance Dashboard',
    description: 'Real-time campaign performance metrics',
    category: 'performance',
    permissions: ['media_buyer.performance.view'],
    minWidth: 500,
    minHeight: 350
  },
  {
    id: 'budget-optimization',
    component: 'BudgetOptimizationCard',
    title: 'Budget Optimization',
    description: 'AI-powered budget allocation and optimization',
    category: 'optimization',
    permissions: ['media_buyer.budget.view', 'media_buyer.budget.optimize'],
    minWidth: 450,
    minHeight: 300
  },
  {
    id: 'audience-insights',
    component: 'AudienceInsightsCard',
    title: 'Audience Insights',
    description: 'Deep audience analysis and segmentation',
    category: 'insights',
    permissions: ['media_buyer.audience.view'],
    minWidth: 500,
    minHeight: 400
  },
  {
    id: 'creative-performance',
    component: 'CreativePerformanceCard',
    title: 'Creative Performance',
    description: 'Creative asset performance tracking',
    category: 'performance',
    permissions: ['media_buyer.creatives.view'],
    minWidth: 450,
    minHeight: 350
  },
  {
    id: 'bid-management',
    component: 'BidManagementCard',
    title: 'Bid Management',
    description: 'Automated bid optimization and management',
    category: 'optimization',
    permissions: ['media_buyer.bids.view', 'media_buyer.bids.manage'],
    minWidth: 400,
    minHeight: 300
  },
  {
    id: 'conversion-tracking',
    component: 'ConversionTrackingCard',
    title: 'Conversion Tracking',
    description: 'Conversion funnel analysis and tracking',
    category: 'analytics',
    permissions: ['media_buyer.conversions.view'],
    minWidth: 500,
    minHeight: 350
  },
  {
    id: 'competitor-analysis',
    component: 'CompetitorAnalysisCard',
    title: 'Competitor Analysis',
    description: 'Competitive intelligence and market insights',
    category: 'insights',
    permissions: ['media_buyer.competitors.view'],
    minWidth: 450,
    minHeight: 400
  }
]



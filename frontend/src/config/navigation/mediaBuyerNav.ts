import type { NavigationItem, QuickAction, DashboardWidget } from '@/types/navigation'

export const mediaBuyerNavigation: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'cilSpeedometer',
    route: '/media-buyer/dashboard',
    description: 'Media buyer overview and performance metrics',
    permissions: ['media_buyer.dashboard.view']
  },
  {
    id: 'campaigns',
    label: 'Campaign Management',
    icon: 'cilTask',
    description: 'Create and manage advertising campaigns',
    permissions: ['media_buyer.campaigns.view'],
    children: [
      {
        id: 'campaigns-active',
        label: 'Active Campaigns',
        route: '/media-buyer/campaigns/active',
        description: 'Currently running campaigns',
        permissions: ['media_buyer.campaigns.view']
      },
      {
        id: 'campaigns-paused',
        label: 'Paused Campaigns',
        route: '/media-buyer/campaigns/paused',
        description: 'Paused campaigns',
        permissions: ['media_buyer.campaigns.view']
      },
      {
        id: 'campaigns-draft',
        label: 'Draft Campaigns',
        route: '/media-buyer/campaigns/draft',
        description: 'Campaign drafts and templates',
        permissions: ['media_buyer.campaigns.view']
      },
      {
        id: 'campaigns-completed',
        label: 'Completed',
        route: '/media-buyer/campaigns/completed',
        description: 'Finished campaigns',
        permissions: ['media_buyer.campaigns.view']
      },
      {
        id: 'campaigns-create',
        label: 'Create Campaign',
        route: '/media-buyer/campaigns/create',
        description: 'Create new advertising campaign',
        permissions: ['media_buyer.campaigns.create']
      }
    ]
  },
  {
    id: 'ads',
    label: 'Ad Management',
    icon: 'cilImage',
    description: 'Create and manage ads',
    permissions: ['media_buyer.ads.view'],
    children: [
      {
        id: 'ads-text',
        label: 'Text Ads',
        route: '/media-buyer/ads/text-ads',
        description: 'Text-based advertisements',
        permissions: ['media_buyer.ads.view']
      },
      {
        id: 'ads-display',
        label: 'Display Ads',
        route: '/media-buyer/ads/display-ads',
        description: 'Visual display advertisements',
        permissions: ['media_buyer.ads.view']
      },
      {
        id: 'ads-video',
        label: 'Video Ads',
        route: '/media-buyer/ads/video-ads',
        description: 'Video advertisements',
        permissions: ['media_buyer.ads.view']
      },
      {
        id: 'ads-responsive',
        label: 'Responsive Ads',
        route: '/media-buyer/ads/responsive-ads',
        description: 'Responsive search and display ads',
        permissions: ['media_buyer.ads.view']
      },
      {
        id: 'ads-groups',
        label: 'Ad Groups',
        route: '/media-buyer/ads/ad-groups',
        description: 'Manage ad groups',
        permissions: ['media_buyer.ads.groups']
      },
      {
        id: 'ads-extensions',
        label: 'Ad Extensions',
        route: '/media-buyer/ads/extensions',
        description: 'Manage ad extensions',
        permissions: ['media_buyer.ads.extensions']
      },
      {
        id: 'ads-create',
        label: 'Create Ad',
        route: '/media-buyer/ads/create',
        description: 'Create new advertisement',
        permissions: ['media_buyer.ads.create']
      }
    ]
  },
  {
    id: 'keywords',
    label: 'Keyword Management',
    icon: 'cilTag',
    description: 'Manage keywords and bidding',
    permissions: ['media_buyer.keywords.view'],
    children: [
      {
        id: 'keywords-research',
        label: 'Keyword Research',
        route: '/media-buyer/keywords/research',
        description: 'Research and discover new keywords',
        permissions: ['media_buyer.keywords.research']
      },
      {
        id: 'keywords-planner',
        label: 'Keyword Planner',
        route: '/media-buyer/keywords/planner',
        description: 'Plan keyword strategies',
        permissions: ['media_buyer.keywords.planner']
      },
      {
        id: 'keywords-negative',
        label: 'Negative Keywords',
        route: '/media-buyer/keywords/negative',
        description: 'Manage negative keyword lists',
        permissions: ['media_buyer.keywords.negative']
      },
      {
        id: 'keywords-match-types',
        label: 'Match Types',
        route: '/media-buyer/keywords/match-types',
        description: 'Manage keyword match types',
        permissions: ['media_buyer.keywords.match_types']
      },
      {
        id: 'keywords-bid-management',
        label: 'Bid Management',
        route: '/media-buyer/keywords/bid-management',
        description: 'Manage keyword bids',
        permissions: ['media_buyer.keywords.bidding']
      }
    ]
  },
  {
    id: 'audiences',
    label: 'Audience Targeting',
    icon: 'cilPeople',
    description: 'Manage audience targeting and segments',
    permissions: ['media_buyer.audiences.view'],
    children: [
      {
        id: 'audiences-demographics',
        label: 'Demographics',
        route: '/media-buyer/audiences/demographics',
        description: 'Demographic targeting options',
        permissions: ['media_buyer.audiences.demographics']
      },
      {
        id: 'audiences-interests',
        label: 'Interests & Behaviors',
        route: '/media-buyer/audiences/interests',
        description: 'Interest and behavior targeting',
        permissions: ['media_buyer.audiences.interests']
      },
      {
        id: 'audiences-custom',
        label: 'Custom Audiences',
        route: '/media-buyer/audiences/custom',
        description: 'Create and manage custom audiences',
        permissions: ['media_buyer.audiences.custom']
      },
      {
        id: 'audiences-lookalike',
        label: 'Lookalike Audiences',
        route: '/media-buyer/audiences/lookalike',
        description: 'Lookalike audience creation',
        permissions: ['media_buyer.audiences.lookalike']
      },
      {
        id: 'audiences-remarketing',
        label: 'Remarketing Lists',
        route: '/media-buyer/audiences/remarketing',
        description: 'Remarketing audience lists',
        permissions: ['media_buyer.audiences.remarketing']
      }
    ]
  },
  {
    id: 'performance',
    label: 'Performance & Analytics',
    icon: 'cilChartPie',
    description: 'Campaign performance and analytics',
    permissions: ['media_buyer.analytics.view'],
    children: [
      {
        id: 'performance-overview',
        label: 'Performance Overview',
        route: '/media-buyer/performance/overview',
        description: 'Overall performance metrics',
        permissions: ['media_buyer.analytics.view']
      },
      {
        id: 'performance-campaigns',
        label: 'Campaign Analytics',
        route: '/media-buyer/performance/campaigns',
        description: 'Individual campaign performance',
        permissions: ['media_buyer.analytics.campaigns']
      },
      {
        id: 'performance-keywords',
        label: 'Keyword Performance',
        route: '/media-buyer/performance/keywords',
        description: 'Keyword-level performance data',
        permissions: ['media_buyer.analytics.keywords']
      },
      {
        id: 'performance-ads',
        label: 'Ad Performance',
        route: '/media-buyer/performance/ads',
        description: 'Ad-level performance metrics',
        permissions: ['media_buyer.analytics.ads']
      },
      {
        id: 'performance-conversions',
        label: 'Conversion Tracking',
        route: '/media-buyer/performance/conversions',
        description: 'Track conversions and goals',
        permissions: ['media_buyer.analytics.conversions']
      },
      {
        id: 'performance-attribution',
        label: 'Attribution Analysis',
        route: '/media-buyer/performance/attribution',
        description: 'Attribution modeling and analysis',
        permissions: ['media_buyer.analytics.attribution']
      },
      {
        id: 'performance-personal',
        label: 'My Performance',
        route: '/media-buyer/performance/personal',
        description: 'Personal performance metrics',
        permissions: ['media_buyer.analytics.personal']
      }
    ]
  },
  {
    id: 'optimization',
    label: 'Optimization Tools',
    icon: 'cilSettings',
    description: 'Campaign optimization and automation',
    permissions: ['media_buyer.optimization.view'],
    children: [
      {
        id: 'optimization-recommendations',
        label: 'Recommendations',
        route: '/media-buyer/optimization/recommendations',
        description: 'AI-powered optimization recommendations',
        permissions: ['media_buyer.optimization.recommendations']
      },
      {
        id: 'optimization-auto-bidding',
        label: 'Auto Bidding',
        route: '/media-buyer/optimization/auto-bidding',
        description: 'Automated bidding strategies',
        permissions: ['media_buyer.optimization.auto_bidding']
      },
      {
        id: 'optimization-smart-campaigns',
        label: 'Smart Campaigns',
        route: '/media-buyer/optimization/smart-campaigns',
        description: 'AI-optimized campaign management',
        permissions: ['media_buyer.optimization.smart_campaigns']
      },
      {
        id: 'optimization-experiments',
        label: 'A/B Testing',
        route: '/media-buyer/optimization/experiments',
        description: 'Campaign experiments and testing',
        permissions: ['media_buyer.optimization.experiments']
      },
      {
        id: 'optimization-rules',
        label: 'Automated Rules',
        route: '/media-buyer/optimization/rules',
        description: 'Create automated optimization rules',
        permissions: ['media_buyer.optimization.rules']
      }
    ]
  },
  {
    id: 'budget',
    label: 'Budget Management',
    icon: 'cilWallet',
    description: 'Manage budgets and spending',
    permissions: ['media_buyer.budget.view'],
    children: [
      {
        id: 'budget-overview',
        label: 'Budget Overview',
        route: '/media-buyer/budget/overview',
        description: 'Overall budget status and allocation',
        permissions: ['media_buyer.budget.view']
      },
      {
        id: 'budget-allocation',
        label: 'Budget Allocation',
        route: '/media-buyer/budget/allocation',
        description: 'Allocate budgets across campaigns',
        permissions: ['media_buyer.budget.allocate']
      },
      {
        id: 'budget-tracking',
        label: 'Spend Tracking',
        route: '/media-buyer/budget/tracking',
        description: 'Track campaign spending in real-time',
        permissions: ['media_buyer.budget.tracking']
      },
      {
        id: 'budget-forecasting',
        label: 'Budget Forecasting',
        route: '/media-buyer/budget/forecasting',
        description: 'Budget forecasting and planning',
        permissions: ['media_buyer.budget.forecasting']
      },
      {
        id: 'budget-alerts',
        label: 'Budget Alerts',
        route: '/media-buyer/budget/alerts',
        description: 'Budget threshold alerts and notifications',
        permissions: ['media_buyer.budget.alerts']
      },
      {
        id: 'budget-history',
        label: 'Spend History',
        route: '/media-buyer/budget/history',
        description: 'Historical spending data and trends',
        permissions: ['media_buyer.budget.history']
      }
    ]
  },
  {
    id: 'creatives',
    label: 'Creative Assets',
    icon: 'cilImage',
    description: 'Manage creative assets and templates',
    permissions: ['media_buyer.creatives.view'],
    children: [
      {
        id: 'creatives-library',
        label: 'Asset Library',
        route: '/media-buyer/creatives/library',
        description: 'Browse and manage creative assets',
        permissions: ['media_buyer.creatives.view']
      },
      {
        id: 'creatives-templates',
        label: 'Ad Templates',
        route: '/media-buyer/creatives/templates',
        description: 'Pre-built ad templates',
        permissions: ['media_buyer.creatives.templates']
      },
      {
        id: 'creatives-upload',
        label: 'Upload Assets',
        route: '/media-buyer/creatives/upload',
        description: 'Upload new creative assets',
        permissions: ['media_buyer.creatives.upload']
      },
      {
        id: 'creatives-ai-generation',
        label: 'AI Creative Generation',
        route: '/media-buyer/creatives/ai-generation',
        description: 'AI-powered creative generation',
        permissions: ['media_buyer.creatives.ai_generation']
      },
      {
        id: 'creatives-brand-assets',
        label: 'Brand Assets',
        route: '/media-buyer/creatives/brand-assets',
        description: 'Brand-specific assets and guidelines',
        permissions: ['media_buyer.creatives.brand_assets']
      }
    ]
  },
  {
    id: 'reports',
    label: 'Reports & Insights',
    icon: 'cilDescription',
    description: 'Generate reports and insights',
    permissions: ['media_buyer.reports.view'],
    children: [
      {
        id: 'reports-performance',
        label: 'Performance Reports',
        route: '/media-buyer/reports/performance',
        description: 'Detailed performance reports',
        permissions: ['media_buyer.reports.performance']
      },
      {
        id: 'reports-scheduled',
        label: 'Scheduled Reports',
        route: '/media-buyer/reports/scheduled',
        description: 'Automated scheduled reports',
        permissions: ['media_buyer.reports.scheduled']
      },
      {
        id: 'reports-custom',
        label: 'Custom Reports',
        route: '/media-buyer/reports/custom',
        description: 'Create custom report templates',
        permissions: ['media_buyer.reports.custom']
      },
      {
        id: 'reports-automated',
        label: 'Automated Insights',
        route: '/media-buyer/reports/automated',
        description: 'AI-generated insights and recommendations',
        permissions: ['media_buyer.reports.automated']
      },
      {
        id: 'reports-export',
        label: 'Export Data',
        route: '/media-buyer/reports/export',
        description: 'Export campaign data and reports',
        permissions: ['media_buyer.reports.export']
      }
    ]
  },
  {
    id: 'tools',
    label: 'Media Buyer Tools',
    icon: 'cilApplications',
    description: 'Specialized tools for media buying',
    permissions: ['media_buyer.tools.view'],
    children: [
      {
        id: 'tools-keyword-tools',
        label: 'Keyword Tools',
        route: '/media-buyer/tools/keyword-tools',
        description: 'Keyword research and analysis tools',
        permissions: ['media_buyer.tools.keywords']
      },
      {
        id: 'tools-bid-tools',
        label: 'Bid Management Tools',
        route: '/media-buyer/tools/bid-tools',
        description: 'Advanced bid management utilities',
        permissions: ['media_buyer.tools.bidding']
      },
      {
        id: 'tools-creative-tools',
        label: 'Creative Tools',
        route: '/media-buyer/tools/creative-tools',
        description: 'Creative optimization and testing tools',
        permissions: ['media_buyer.tools.creatives']
      },
      {
        id: 'tools-analytics-tools',
        label: 'Analytics Tools',
        route: '/media-buyer/tools/analytics-tools',
        description: 'Advanced analytics and reporting tools',
        permissions: ['media_buyer.tools.analytics']
      },
      {
        id: 'tools-automation-tools',
        label: 'Automation Tools',
        route: '/media-buyer/tools/automation-tools',
        description: 'Campaign automation utilities',
        permissions: ['media_buyer.tools.automation']
      },
      {
        id: 'tools-bulk-editor',
        label: 'Bulk Editor',
        route: '/media-buyer/tools/bulk-editor',
        description: 'Bulk edit campaigns, ads, and keywords',
        permissions: ['media_buyer.tools.bulk_editor']
      }
    ]
  }
]

export const mediaBuyerQuickActions: QuickAction[] = [
  {
    id: 'create-campaign',
    label: 'Create Campaign',
    icon: 'cilPlus',
    route: '/media-buyer/campaigns/create',
    description: 'Create new advertising campaign',
    permissions: ['media_buyer.campaigns.create']
  },
  {
    id: 'create-ad',
    label: 'Create Ad',
    icon: 'cilImage',
    route: '/media-buyer/ads/create',
    description: 'Create new advertisement',
    permissions: ['media_buyer.ads.create']
  },
  {
    id: 'keyword-research',
    label: 'Keyword Research',
    icon: 'cilTag',
    route: '/media-buyer/keywords/research',
    description: 'Research new keywords',
    permissions: ['media_buyer.keywords.research']
  },
  {
    id: 'performance-overview',
    label: 'Performance',
    icon: 'cilChartPie',
    route: '/media-buyer/performance/overview',
    description: 'View performance overview',
    permissions: ['media_buyer.analytics.view']
  },
  {
    id: 'optimization-recommendations',
    label: 'Optimize',
    icon: 'cilSettings',
    route: '/media-buyer/optimization/recommendations',
    description: 'View optimization recommendations',
    permissions: ['media_buyer.optimization.recommendations']
  }
]

export const mediaBuyerWidgets: DashboardWidget[] = [
  {
    id: 'active-campaigns',
    title: 'Active Campaigns',
    type: 'metric',
    size: 'small',
    permissions: ['media_buyer.dashboard.view'],
    config: {
      endpoint: '/api/media-buyer/metrics/active-campaigns',
      refreshInterval: 60000
    }
  },
  {
    id: 'total-spend',
    title: 'Total Spend Today',
    type: 'metric',
    size: 'small',
    permissions: ['media_buyer.dashboard.view'],
    config: {
      endpoint: '/api/media-buyer/metrics/total-spend',
      refreshInterval: 300000
    }
  },
  {
    id: 'average-ctr',
    title: 'Average CTR',
    type: 'metric',
    size: 'small',
    permissions: ['media_buyer.dashboard.view'],
    config: {
      endpoint: '/api/media-buyer/metrics/average-ctr',
      refreshInterval: 300000
    }
  },
  {
    id: 'conversions',
    title: 'Conversions Today',
    type: 'metric',
    size: 'small',
    permissions: ['media_buyer.dashboard.view'],
    config: {
      endpoint: '/api/media-buyer/metrics/conversions',
      refreshInterval: 300000
    }
  },
  {
    id: 'campaign-performance',
    title: 'Campaign Performance',
    type: 'chart',
    size: 'large',
    permissions: ['media_buyer.analytics.view'],
    config: {
      endpoint: '/api/media-buyer/charts/campaign-performance',
      chartType: 'line',
      refreshInterval: 300000
    }
  },
  {
    id: 'keyword-performance',
    title: 'Top Keywords',
    type: 'chart',
    size: 'medium',
    permissions: ['media_buyer.analytics.keywords'],
    config: {
      endpoint: '/api/media-buyer/charts/keyword-performance',
      chartType: 'bar',
      refreshInterval: 300000
    }
  },
  {
    id: 'spend-distribution',
    title: 'Spend Distribution',
    type: 'chart',
    size: 'medium',
    permissions: ['media_buyer.budget.view'],
    config: {
      endpoint: '/api/media-buyer/charts/spend-distribution',
      chartType: 'doughnut',
      refreshInterval: 300000
    }
  },
  {
    id: 'recent-campaigns',
    title: 'Recent Campaigns',
    type: 'list',
    size: 'medium',
    permissions: ['media_buyer.campaigns.view'],
    config: {
      endpoint: '/api/media-buyer/campaigns/recent',
      limit: 5,
      refreshInterval: 300000
    }
  },
  {
    id: 'optimization-opportunities',
    title: 'Optimization Opportunities',
    type: 'list',
    size: 'medium',
    permissions: ['media_buyer.optimization.recommendations'],
    config: {
      endpoint: '/api/media-buyer/optimization/opportunities',
      limit: 5,
      refreshInterval: 600000
    }
  },
  {
    id: 'budget-alerts',
    title: 'Budget Alerts',
    type: 'alert',
    size: 'medium',
    permissions: ['media_buyer.budget.alerts'],
    config: {
      endpoint: '/api/media-buyer/alerts/budget',
      refreshInterval: 60000
    }
  },
  {
    id: 'performance-alerts',
    title: 'Performance Alerts',
    type: 'alert',
    size: 'medium',
    permissions: ['media_buyer.analytics.view'],
    config: {
      endpoint: '/api/media-buyer/alerts/performance',
      refreshInterval: 300000
    }
  }
]

// Export as single object for compatibility
export const mediaBuyerNav = {
  navigation: mediaBuyerNavigation,
  quickActions: mediaBuyerQuickActions,
  widgets: mediaBuyerWidgets
}



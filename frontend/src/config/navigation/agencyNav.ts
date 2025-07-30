import type { NavigationItem, QuickAction, DashboardWidget } from '@/types/navigation'

export const agencyNavigation: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'cilSpeedometer',
    route: '/agency/dashboard',
    description: 'Agency overview and performance metrics',
    permissions: ['agency.dashboard.view'],
    children: [
      {
        id: 'agency-overview',
        label: 'Agency Overview',
        route: '/agency/dashboard/overview',
        description: 'Complete agency performance overview',
        permissions: ['agency.dashboard.view']
      },
      {
        id: 'team-management',
        label: 'Team Management',
        route: '/agency/dashboard/team-management',
        description: 'Team performance and management',
        permissions: ['agency.team.view']
      },
      {
        id: 'financial-management',
        label: 'Financial Management',
        route: '/agency/dashboard/financial-management',
        description: 'Budget allocation and financial tracking',
        permissions: ['agency.budget.view']
      },
      {
        id: 'campaign-strategy',
        label: 'Campaign Strategy',
        route: '/agency/dashboard/campaign-strategy',
        description: 'Strategic campaign planning and analysis',
        permissions: ['agency.campaigns.view']
      }
    ]
  },
  {
    id: 'campaigns',
    label: 'Campaign Management',
    icon: 'cilTask',
    description: 'Create and manage advertising campaigns',
    permissions: ['agency.campaigns.view'],
    children: [
      {
        id: 'campaigns-active',
        label: 'Active Campaigns',
        route: '/agency/campaigns/active',
        description: 'Currently running campaigns',
        permissions: ['agency.campaigns.view']
      },
      {
        id: 'campaigns-draft',
        label: 'Draft Campaigns',
        route: '/agency/campaigns/draft',
        description: 'Campaign drafts and templates',
        permissions: ['agency.campaigns.view']
      },
      {
        id: 'campaigns-completed',
        label: 'Completed',
        route: '/agency/campaigns/completed',
        description: 'Finished campaigns',
        permissions: ['agency.campaigns.view']
      },
      {
        id: 'campaigns-create',
        label: 'Create Campaign',
        route: '/agency/campaigns/create',
        description: 'Create new advertising campaign',
        permissions: ['agency.campaigns.create']
      },
      {
        id: 'campaigns-ab-testing',
        label: 'A/B Testing',
        route: '/agency/campaigns/ab-testing',
        description: 'Campaign A/B testing and optimization',
        permissions: ['agency.campaigns.ab_testing']
      }
    ]
  },
  {
    id: 'clients',
    label: 'Client Management',
    icon: 'cilPeople',
    description: 'Manage clients and accounts',
    permissions: ['agency.clients.view'],
    children: [
      {
        id: 'clients-list',
        label: 'All Clients',
        route: '/agency/clients',
        description: 'View all clients',
        permissions: ['agency.clients.view']
      },
      {
        id: 'clients-active',
        label: 'Active Clients',
        route: '/agency/clients/active',
        description: 'Currently active clients',
        permissions: ['agency.clients.view']
      },
      {
        id: 'clients-onboarding',
        label: 'Onboarding',
        route: '/agency/clients/onboarding',
        description: 'Clients in onboarding process',
        permissions: ['agency.clients.view'],
        badge: { text: '3', variant: 'info' }
      },
      {
        id: 'clients-create',
        label: 'Add Client',
        route: '/agency/clients/create',
        description: 'Add new client',
        permissions: ['agency.clients.create']
      },
      {
        id: 'clients-communication',
        label: 'Communication',
        route: '/agency/clients/communication',
        description: 'Client communication hub',
        permissions: ['agency.clients.communication']
      }
    ]
  },
  {
    id: 'creatives',
    label: 'Creative Assets',
    icon: 'cilImage',
    description: 'Manage creative assets and templates',
    permissions: ['agency.creatives.view'],
    children: [
      {
        id: 'creatives-library',
        label: 'Asset Library',
        route: '/agency/creatives/library',
        description: 'Browse creative asset library',
        permissions: ['agency.creatives.view']
      },
      {
        id: 'creatives-templates',
        label: 'Templates',
        route: '/agency/creatives/templates',
        description: 'Ad templates and designs',
        permissions: ['agency.creatives.view']
      },
      {
        id: 'creatives-upload',
        label: 'Upload Assets',
        route: '/agency/creatives/upload',
        description: 'Upload new creative assets',
        permissions: ['agency.creatives.upload']
      },
      {
        id: 'creatives-ai-generation',
        label: 'AI Generation',
        route: '/agency/creatives/ai-generation',
        description: 'AI-powered creative generation',
        permissions: ['agency.creatives.ai_generation']
      },
      {
        id: 'creatives-brand-assets',
        label: 'Brand Assets',
        route: '/agency/creatives/brand-assets',
        description: 'Client brand assets and guidelines',
        permissions: ['agency.creatives.brand_assets']
      }
    ]
  },
  {
    id: 'performance',
    label: 'Performance & Analytics',
    icon: 'cilChartPie',
    description: 'Campaign performance and analytics',
    permissions: ['agency.analytics.view'],
    children: [
      {
        id: 'performance-overview',
        label: 'Performance Overview',
        route: '/agency/performance/overview',
        description: 'Overall performance metrics',
        permissions: ['agency.analytics.view']
      },
      {
        id: 'performance-campaigns',
        label: 'Campaign Analytics',
        route: '/agency/performance/campaigns',
        description: 'Individual campaign performance',
        permissions: ['agency.analytics.view']
      },
      {
        id: 'performance-roi',
        label: 'ROI Analysis',
        route: '/agency/performance/roi',
        description: 'Return on investment analysis',
        permissions: ['agency.analytics.roi']
      },
      {
        id: 'performance-attribution',
        label: 'Attribution',
        route: '/agency/performance/attribution',
        description: 'Attribution modeling and analysis',
        permissions: ['agency.analytics.attribution']
      },
      {
        id: 'performance-reports',
        label: 'Custom Reports',
        route: '/agency/performance/reports',
        description: 'Create and manage custom reports',
        permissions: ['agency.analytics.reports']
      }
    ]
  },
  {
    id: 'budget',
    label: 'Budget Management',
    icon: 'cilWallet',
    description: 'Manage budgets and spending',
    permissions: ['agency.budget.view'],
    children: [
      {
        id: 'budget-overview',
        label: 'Budget Overview',
        route: '/agency/budget/overview',
        description: 'Overall budget status',
        permissions: ['agency.budget.view']
      },
      {
        id: 'budget-allocation',
        label: 'Budget Allocation',
        route: '/agency/budget/allocation',
        description: 'Allocate budgets across campaigns',
        permissions: ['agency.budget.allocate']
      },
      {
        id: 'budget-tracking',
        label: 'Spend Tracking',
        route: '/agency/budget/tracking',
        description: 'Track campaign spending',
        permissions: ['agency.budget.view']
      },
      {
        id: 'budget-forecasting',
        label: 'Budget Forecasting',
        route: '/agency/budget/forecasting',
        description: 'Budget forecasting and planning',
        permissions: ['agency.budget.forecast']
      },
      {
        id: 'budget-alerts',
        label: 'Budget Alerts',
        route: '/agency/budget/alerts',
        description: 'Budget threshold alerts',
        permissions: ['agency.budget.alerts']
      }
    ]
  },
  {
    id: 'leads',
    label: 'Lead Management',
    icon: 'cilTarget',
    description: 'Track and manage leads',
    permissions: ['agency.leads.view'],
    children: [
      {
        id: 'leads-overview',
        label: 'Lead Overview',
        route: '/agency/leads/overview',
        description: 'Lead generation overview',
        permissions: ['agency.leads.view']
      },
      {
        id: 'leads-tracking',
        label: 'Lead Tracking',
        route: '/agency/leads/tracking',
        description: 'Track lead sources and quality',
        permissions: ['agency.leads.view']
      },
      {
        id: 'leads-conversion',
        label: 'Conversion Tracking',
        route: '/agency/leads/conversion',
        description: 'Track lead conversions',
        permissions: ['agency.leads.conversion']
      },
      {
        id: 'leads-attribution',
        label: 'Lead Attribution',
        route: '/agency/leads/attribution',
        description: 'Lead attribution analysis',
        permissions: ['agency.leads.attribution']
      }
    ]
  },
  {
    id: 'team',
    label: 'Team Management',
    icon: 'cilGroup',
    description: 'Manage team members and permissions',
    permissions: ['agency.team.view'],
    children: [
      {
        id: 'team-members',
        label: 'Team Members',
        route: '/agency/team/members',
        description: 'Manage team members',
        permissions: ['agency.team.view']
      },
      {
        id: 'team-roles',
        label: 'Roles & Permissions',
        route: '/agency/team/roles',
        description: 'Manage roles and permissions',
        permissions: ['agency.team.roles']
      },
      {
        id: 'team-invitations',
        label: 'Invitations',
        route: '/agency/team/invitations',
        description: 'Manage team invitations',
        permissions: ['agency.team.invite']
      },
      {
        id: 'team-activity',
        label: 'Team Activity',
        route: '/agency/team/activity',
        description: 'Team activity and performance',
        permissions: ['agency.team.activity']
      }
    ]
  },
  {
    id: 'automation',
    label: 'Automation',
    icon: 'cilSettings',
    description: 'Campaign automation and optimization',
    permissions: ['agency.automation.view'],
    children: [
      {
        id: 'automation-workflows',
        label: 'Workflows',
        route: '/agency/automation/workflows',
        description: 'Automated workflows',
        permissions: ['agency.automation.view']
      },
      {
        id: 'automation-rules',
        label: 'Automation Rules',
        route: '/agency/automation/rules',
        description: 'Campaign automation rules',
        permissions: ['agency.automation.rules']
      },
      {
        id: 'automation-optimization',
        label: 'Auto-Optimization',
        route: '/agency/automation/optimization',
        description: 'Automated campaign optimization',
        permissions: ['agency.automation.optimization']
      },
      {
        id: 'automation-triggers',
        label: 'Triggers',
        route: '/agency/automation/triggers',
        description: 'Automation triggers and conditions',
        permissions: ['agency.automation.triggers']
      }
    ]
  },
  {
    id: 'integrations',
    label: 'Integrations',
    icon: 'cilPlug',
    description: 'Platform integrations and API access',
    permissions: ['agency.integrations.view'],
    children: [
      {
        id: 'integrations-platforms',
        label: 'Ad Platforms',
        route: '/agency/integrations/platforms',
        description: 'Connected advertising platforms',
        permissions: ['agency.integrations.view']
      },
      {
        id: 'integrations-tools',
        label: 'Marketing Tools',
        route: '/agency/integrations/tools',
        description: 'Third-party marketing tools',
        permissions: ['agency.integrations.view']
      },
      {
        id: 'integrations-webhooks',
        label: 'Webhooks',
        route: '/agency/integrations/webhooks',
        description: 'Webhook configurations',
        permissions: ['agency.integrations.webhooks']
      },
      {
        id: 'integrations-api',
        label: 'API Access',
        route: '/agency/integrations/api',
        description: 'API keys and access management',
        permissions: ['agency.integrations.api']
      }
    ]
  },
  {
    id: 'billing',
    label: 'Billing & Plans',
    icon: 'cilCreditCard',
    description: 'Billing, invoices, and subscription management',
    permissions: ['agency.billing.view'],
    children: [
      {
        id: 'billing-overview',
        label: 'Billing Overview',
        route: '/agency/billing/overview',
        description: 'Billing summary and current plan',
        permissions: ['agency.billing.view']
      },
      {
        id: 'billing-invoices',
        label: 'Invoices',
        route: '/agency/billing/invoices',
        description: 'View and download invoices',
        permissions: ['agency.billing.view']
      },
      {
        id: 'billing-payments',
        label: 'Payment Methods',
        route: '/agency/billing/payments',
        description: 'Manage payment methods',
        permissions: ['agency.billing.payments']
      },
      {
        id: 'billing-subscription',
        label: 'Subscription',
        route: '/agency/billing/subscription',
        description: 'Manage subscription and plan',
        permissions: ['agency.billing.subscription']
      }
    ]
  }
]

export const agencyQuickActions: QuickAction[] = [
  {
    id: 'create-campaign',
    label: 'Create Campaign',
    icon: 'cilPlus',
    route: '/agency/campaigns/create',
    description: 'Create new advertising campaign',
    permissions: ['agency.campaigns.create']
  },
  {
    id: 'add-client',
    label: 'Add Client',
    icon: 'cilUser',
    route: '/agency/clients/create',
    description: 'Add new client',
    permissions: ['agency.clients.create']
  },
  {
    id: 'view-performance',
    label: 'Performance',
    icon: 'cilChartPie',
    route: '/agency/performance/overview',
    description: 'View performance overview',
    permissions: ['agency.analytics.view']
  },
  {
    id: 'upload-creative',
    label: 'Upload Creative',
    icon: 'cilCloudUpload',
    route: '/agency/creatives/upload',
    description: 'Upload new creative assets',
    permissions: ['agency.creatives.upload']
  },
  {
    id: 'team-directory',
    label: 'Team Directory',
    icon: 'cilPeople',
    route: '/agency/dashboard/team-management',
    description: 'View and manage team members',
    permissions: ['agency.team.view']
  },
  {
    id: 'budget-allocation',
    label: 'Budget Allocation',
    icon: 'cilMoney',
    route: '/agency/dashboard/financial-management',
    description: 'Manage budget allocation',
    permissions: ['agency.budget.view']
  },
  {
    id: 'ai-intelligence',
    label: 'AI Intelligence',
    icon: 'cilLightbulb',
    route: '/agency/dashboard/overview',
    description: 'Access AI-powered insights',
    permissions: ['agency.dashboard.view']
  },
  {
    id: 'onboarding-wizard',
    label: 'Onboarding Wizard',
    icon: 'cilMagic',
    route: '/agency/team/onboarding',
    description: 'Start team member onboarding',
    permissions: ['agency.team.invite']
  }
]

export const agencyWidgets: DashboardWidget[] = [
  {
    id: 'active-campaigns',
    title: 'Active Campaigns',
    type: 'metric',
    size: 'small',
    permissions: ['agency.dashboard.view'],
    config: {
      endpoint: '/api/agency/metrics/active-campaigns',
      refreshInterval: 60000
    }
  },
  {
    id: 'total-spend',
    title: 'Total Spend',
    type: 'metric',
    size: 'small',
    permissions: ['agency.dashboard.view'],
    config: {
      endpoint: '/api/agency/metrics/total-spend',
      refreshInterval: 300000
    }
  },
  {
    id: 'roi',
    title: 'ROI',
    type: 'metric',
    size: 'small',
    permissions: ['agency.dashboard.view'],
    config: {
      endpoint: '/api/agency/metrics/roi',
      refreshInterval: 300000
    }
  },
  {
    id: 'leads-generated',
    title: 'Leads Generated',
    type: 'metric',
    size: 'small',
    permissions: ['agency.leads.view'],
    config: {
      endpoint: '/api/agency/metrics/leads',
      refreshInterval: 300000
    }
  },
  {
    id: 'agency-health-score',
    title: 'Agency Health Score',
    type: 'metric',
    size: 'small',
    permissions: ['agency.dashboard.view'],
    config: {
      endpoint: '/api/agency/metrics/health-score',
      refreshInterval: 300000
    }
  },
  {
    id: 'team-performance',
    title: 'Team Performance',
    type: 'chart',
    size: 'medium',
    permissions: ['agency.team.view'],
    config: {
      endpoint: '/api/agency/charts/team-performance',
      chartType: 'bar',
      refreshInterval: 300000
    }
  },
  {
    id: 'financial-overview',
    title: 'Financial Overview',
    type: 'chart',
    size: 'medium',
    permissions: ['agency.budget.view'],
    config: {
      endpoint: '/api/agency/charts/financial-overview',
      chartType: 'line',
      refreshInterval: 300000
    }
  },
  {
    id: 'ai-intelligence-insights',
    title: 'AI Intelligence Insights',
    type: 'list',
    size: 'medium',
    permissions: ['agency.dashboard.view'],
    config: {
      endpoint: '/api/agency/ai/insights',
      limit: 5,
      refreshInterval: 300000
    }
  },
  {
    id: 'campaign-performance',
    title: 'Campaign Performance',
    type: 'chart',
    size: 'large',
    permissions: ['agency.analytics.view'],
    config: {
      endpoint: '/api/agency/charts/campaign-performance',
      chartType: 'line',
      refreshInterval: 300000
    }
  },
  {
    id: 'spend-distribution',
    title: 'Spend Distribution',
    type: 'chart',
    size: 'medium',
    permissions: ['agency.budget.view'],
    config: {
      endpoint: '/api/agency/charts/spend-distribution',
      chartType: 'doughnut',
      refreshInterval: 300000
    }
  },
  {
    id: 'recent-campaigns',
    title: 'Recent Campaigns',
    type: 'list',
    size: 'medium',
    permissions: ['agency.campaigns.view'],
    config: {
      endpoint: '/api/agency/campaigns/recent',
      limit: 5,
      refreshInterval: 300000
    }
  },
  {
    id: 'client-overview',
    title: 'Client Overview',
    type: 'list',
    size: 'medium',
    permissions: ['agency.clients.view'],
    config: {
      endpoint: '/api/agency/clients/overview',
      limit: 5,
      refreshInterval: 600000
    }
  },
  {
    id: 'budget-alerts',
    title: 'Budget Alerts',
    type: 'alert',
    size: 'medium',
    permissions: ['agency.budget.alerts'],
    config: {
      endpoint: '/api/agency/alerts/budget',
      refreshInterval: 60000
    }
  }
]

// Export as single object for compatibility
export const agencyNav = {
  navigation: agencyNavigation,
  quickActions: agencyQuickActions,
  widgets: agencyWidgets
}
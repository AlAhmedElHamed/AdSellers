import type { NavigationItem, NavigationGroup, QuickAction, DashboardWidget } from '@/types/navigation'

export const agencyNavigation: NavigationGroup[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'cilSpeedometer',
    collapsible: false,
    items: [
      {
        id: 'agency-overview',
        label: 'Overview',
        icon: 'cilSpeedometer',
        route: '/agency/dashboard',
        description: 'Agency overview and performance metrics',
        permissions: ['agency.dashboard.view']
      },
      {
        id: 'team-management',
        label: 'Team Management',
        icon: 'cilPeople',
        route: '/agency/dashboard/team-management',
        description: 'Team performance and management',
        permissions: ['agency.team.view']
      },
      {
        id: 'financial-management',
        label: 'Financial Management',
        icon: 'cilChart',
        route: '/agency/dashboard/financial-management',
        description: 'Budget allocation and financial tracking',
        permissions: ['agency.budget.view']
      }
    ]
  },
  {
    id: 'campaigns',
    label: 'Campaign Management',
    icon: 'cilTask',
    collapsible: true,
    items: [
      {
        id: 'campaigns-active',
        label: 'Active Campaigns',
        icon: 'cilMediaPlay',
        route: '/agency/campaigns/active',
        description: 'Currently running campaigns',
        permissions: ['agency.campaigns.view']
      },
      {
        id: 'campaigns-draft',
        label: 'Draft Campaigns',
        icon: 'cilNotes',
        route: '/agency/campaigns/draft',
        description: 'Campaign drafts and templates',
        permissions: ['agency.campaigns.view']
      },
      {
        id: 'campaigns-completed',
        label: 'Completed',
        icon: 'cilCheckCircle',
        route: '/agency/campaigns/completed',
        description: 'Finished campaigns',
        permissions: ['agency.campaigns.view']
      },
      {
        id: 'campaigns-create',
        label: 'Create Campaign',
        icon: 'cilPlus',
        route: '/agency/campaigns/create',
        description: 'Create new advertising campaign',
        permissions: ['agency.campaigns.create']
      },
      {
        id: 'campaigns-ab-testing',
        label: 'A/B Testing',
        icon: 'cilSwapHorizontal',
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
    collapsible: true,
    items: [
      {
        id: 'clients-list',
        label: 'All Clients',
        icon: 'cilGroup',
        route: '/agency/clients',
        description: 'View all clients',
        permissions: ['agency.clients.view']
      },
      {
        id: 'clients-active',
        label: 'Active Clients',
        icon: 'cilCheckCircle',
        route: '/agency/clients/active',
        description: 'Currently active clients',
        permissions: ['agency.clients.view']
      },
      {
        id: 'clients-onboarding',
        label: 'Onboarding',
        icon: 'cilUserFollow',
        route: '/agency/clients/onboarding',
        description: 'Clients in onboarding process',
        permissions: ['agency.clients.view'],
        badge: { text: '3', color: 'blue' }
      },
      {
        id: 'clients-create',
        label: 'Add Client',
        icon: 'cilUserPlus',
        route: '/agency/clients/create',
        description: 'Add new client',
        permissions: ['agency.clients.create']
      },
      {
        id: 'clients-communication',
        label: 'Communication',
        icon: 'cilSpeech',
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
    collapsible: true,
    items: [
      {
        id: 'creatives-library',
        label: 'Asset Library',
        icon: 'cilFolder',
        route: '/agency/creatives/library',
        description: 'Browse creative asset library',
        permissions: ['agency.creatives.view']
      },
      {
        id: 'creatives-templates',
        label: 'Templates',
        icon: 'cilLayers',
        route: '/agency/creatives/templates',
        description: 'Ad templates and designs',
        permissions: ['agency.creatives.view']
      },
      {
        id: 'creatives-upload',
        label: 'Upload Assets',
        icon: 'cilCloudUpload',
        route: '/agency/creatives/upload',
        description: 'Upload new creative assets',
        permissions: ['agency.creatives.upload']
      },
      {
        id: 'creatives-ai-generation',
        label: 'AI Generation',
        icon: 'cilBrain',
        route: '/agency/creatives/ai-generation',
        description: 'AI-powered creative generation',
        permissions: ['agency.creatives.ai_generation']
      },
      {
        id: 'creatives-brand-assets',
        label: 'Brand Assets',
        icon: 'cilBadge',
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
    collapsible: true,
    items: [
      {
        id: 'performance-overview',
        label: 'Performance Overview',
        icon: 'cilSpeedometer',
        route: '/agency/performance/overview',
        description: 'Overall performance metrics',
        permissions: ['agency.analytics.view']
      },
      {
        id: 'performance-campaigns',
        label: 'Campaign Analytics',
        icon: 'cilChart',
        route: '/agency/performance/campaigns',
        description: 'Individual campaign performance',
        permissions: ['agency.analytics.view']
      },
      {
        id: 'performance-roi',
        label: 'ROI Analysis',
        icon: 'cilDollar',
        route: '/agency/performance/roi',
        description: 'Return on investment analysis',
        permissions: ['agency.analytics.roi']
      },
      {
        id: 'performance-attribution',
        label: 'Attribution',
        icon: 'cilLink',
        route: '/agency/performance/attribution',
        description: 'Attribution modeling and analysis',
        permissions: ['agency.analytics.attribution']
      },
      {
        id: 'performance-reports',
        label: 'Custom Reports',
        icon: 'cilDescription',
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
    collapsible: true,
    items: [
      {
        id: 'budget-overview',
        label: 'Budget Overview',
        icon: 'cilSpeedometer',
        route: '/agency/budget/overview',
        description: 'Overall budget status',
        permissions: ['agency.budget.view']
      },
      {
        id: 'budget-allocation',
        label: 'Budget Allocation',
        icon: 'cilPieChart',
        route: '/agency/budget/allocation',
        description: 'Allocate budgets across campaigns',
        permissions: ['agency.budget.allocate']
      },
      {
        id: 'budget-tracking',
        label: 'Spend Tracking',
        icon: 'cilGraph',
        route: '/agency/budget/tracking',
        description: 'Track campaign spending',
        permissions: ['agency.budget.view']
      },
      {
        id: 'budget-forecasting',
        label: 'Budget Forecasting',
        icon: 'cilTrendingUp',
        route: '/agency/budget/forecasting',
        description: 'Budget forecasting and planning',
        permissions: ['agency.budget.forecast']
      },
      {
        id: 'budget-alerts',
        label: 'Budget Alerts',
        icon: 'cilBell',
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
    collapsible: true,
    items: [
      {
        id: 'leads-overview',
        label: 'Lead Overview',
        icon: 'cilSpeedometer',
        route: '/agency/leads/overview',
        description: 'Lead generation overview',
        permissions: ['agency.leads.view']
      },
      {
        id: 'leads-tracking',
        label: 'Lead Tracking',
        icon: 'cilLocationPin',
        route: '/agency/leads/tracking',
        description: 'Track lead sources and quality',
        permissions: ['agency.leads.view']
      },
      {
        id: 'leads-conversion',
        label: 'Conversion Tracking',
        icon: 'cilTransfer',
        route: '/agency/leads/conversion',
        description: 'Track lead conversions',
        permissions: ['agency.leads.conversion']
      },
      {
        id: 'leads-attribution',
        label: 'Lead Attribution',
        icon: 'cilLink',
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
    collapsible: true,
    items: [
      {
        id: 'team-members',
        label: 'Team Members',
        icon: 'cilPeople',
        route: '/agency/team/members',
        description: 'Manage team members',
        permissions: ['agency.team.view']
      },
      {
        id: 'team-roles',
        label: 'Roles & Permissions',
        icon: 'cilShield',
        route: '/agency/team/roles',
        description: 'Manage roles and permissions',
        permissions: ['agency.team.roles']
      },
      {
        id: 'team-invitations',
        label: 'Invitations',
        icon: 'cilEnvelopeLetter',
        route: '/agency/team/invitations',
        description: 'Manage team invitations',
        permissions: ['agency.team.invite']
      },
      {
        id: 'team-activity',
        label: 'Team Activity',
        icon: 'cilHistory',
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
    collapsible: true,
    items: [
      {
        id: 'automation-workflows',
        label: 'Workflows',
        icon: 'cilFlow',
        route: '/agency/automation/workflows',
        description: 'Automated workflows',
        permissions: ['agency.automation.view']
      },
      {
        id: 'automation-rules',
        label: 'Automation Rules',
        icon: 'cilCode',
        route: '/agency/automation/rules',
        description: 'Campaign automation rules',
        permissions: ['agency.automation.rules']
      },
      {
        id: 'automation-optimization',
        label: 'Auto-Optimization',
        icon: 'cilSpeedometer',
        route: '/agency/automation/optimization',
        description: 'Automated campaign optimization',
        permissions: ['agency.automation.optimization']
      },
      {
        id: 'automation-triggers',
        label: 'Triggers',
        icon: 'cilBolt',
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
    collapsible: true,
    items: [
      {
        id: 'integrations-platforms',
        label: 'Ad Platforms',
        icon: 'cilDevices',
        route: '/agency/integrations/platforms',
        description: 'Connected advertising platforms',
        permissions: ['agency.integrations.view']
      },
      {
        id: 'integrations-tools',
        label: 'Marketing Tools',
        icon: 'cilApplications',
        route: '/agency/integrations/tools',
        description: 'Third-party marketing tools',
        permissions: ['agency.integrations.view']
      },
      {
        id: 'integrations-webhooks',
        label: 'Webhooks',
        icon: 'cilLink',
        route: '/agency/integrations/webhooks',
        description: 'Webhook configurations',
        permissions: ['agency.integrations.webhooks']
      },
      {
        id: 'integrations-api',
        label: 'API Access',
        icon: 'cilCode',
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
    collapsible: true,
    items: [
      {
        id: 'billing-overview',
        label: 'Billing Overview',
        icon: 'cilSpeedometer',
        route: '/agency/billing/overview',
        description: 'Billing summary and current plan',
        permissions: ['agency.billing.view']
      },
      {
        id: 'billing-invoices',
        label: 'Invoices',
        icon: 'cilDescription',
        route: '/agency/billing/invoices',
        description: 'View and download invoices',
        permissions: ['agency.billing.view']
      },
      {
        id: 'billing-payments',
        label: 'Payment Methods',
        icon: 'cilWallet',
        route: '/agency/billing/payments',
        description: 'Manage payment methods',
        permissions: ['agency.billing.payments']
      },
      {
        id: 'billing-subscription',
        label: 'Subscription',
        icon: 'cilStar',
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
    permissions: ['agency.campaigns.create']
  },
  {
    id: 'add-client',
    label: 'Add Client',
    icon: 'cilUser',
    route: '/agency/clients/create',
    permissions: ['agency.clients.create']
  },
  {
    id: 'view-performance',
    label: 'Performance',
    icon: 'cilChartPie',
    route: '/agency/performance/overview',
    permissions: ['agency.analytics.view']
  },
  {
    id: 'upload-creative',
    label: 'Upload Creative',
    icon: 'cilCloudUpload',
    route: '/agency/creatives/upload',
    permissions: ['agency.creatives.upload']
  },
  {
    id: 'team-directory',
    label: 'Team Directory',
    icon: 'cilPeople',
    route: '/agency/dashboard/team-management',
    permissions: ['agency.team.view']
  },
  {
    id: 'budget-allocation',
    label: 'Budget Allocation',
    icon: 'cilMoney',
    route: '/agency/dashboard/financial-management',
    permissions: ['agency.budget.view']
  },
  {
    id: 'ai-intelligence',
    label: 'AI Intelligence',
    icon: 'cilLightbulb',
    route: '/agency/dashboard/overview',
    permissions: ['agency.dashboard.view']
  },
  {
    id: 'onboarding-wizard',
    label: 'Onboarding Wizard',
    icon: 'cilMagic',
    route: '/agency/team/onboarding',
    permissions: ['agency.team.invite']
  }
]

export const agencyWidgets: DashboardWidget[] = [
  {
    id: 'active-campaigns',
    component: 'MetricWidget',
    title: 'Active Campaigns',
    size: 'small',
    permissions: ['agency.dashboard.view'],
    refreshInterval: 60000
  },
  {
    id: 'total-spend',
    component: 'MetricWidget',
    title: 'Total Spend',
    size: 'small',
    permissions: ['agency.dashboard.view'],
    refreshInterval: 300000
  },
  {
    id: 'roi',
    component: 'MetricWidget',
    title: 'ROI',
    size: 'small',
    permissions: ['agency.dashboard.view'],
    refreshInterval: 300000
  },
  {
    id: 'leads-generated',
    component: 'MetricWidget',
    title: 'Leads Generated',
    size: 'small',
    permissions: ['agency.leads.view'],
    refreshInterval: 300000
  },
  {
    id: 'agency-health-score',
    component: 'MetricWidget',
    title: 'Agency Health Score',
    size: 'small',
    permissions: ['agency.dashboard.view'],
    refreshInterval: 300000
  },
  {
    id: 'team-performance',
    component: 'ChartWidget',
    title: 'Team Performance',
    size: 'medium',
    permissions: ['agency.team.view'],
    refreshInterval: 300000
  },
  {
    id: 'financial-overview',
    component: 'ChartWidget',
    title: 'Financial Overview',
    size: 'medium',
    permissions: ['agency.budget.view'],
    refreshInterval: 300000
  },
  {
    id: 'ai-intelligence-insights',
    component: 'ListWidget',
    title: 'AI Intelligence Insights',
    size: 'medium',
    permissions: ['agency.dashboard.view'],
    refreshInterval: 300000
  },
  {
    id: 'campaign-performance',
    component: 'ChartWidget',
    title: 'Campaign Performance',
    size: 'large',
    permissions: ['agency.analytics.view'],
    refreshInterval: 300000
  },
  {
    id: 'spend-distribution',
    component: 'ChartWidget',
    title: 'Spend Distribution',
    size: 'medium',
    permissions: ['agency.budget.view'],
    refreshInterval: 300000
  },
  {
    id: 'recent-campaigns',
    component: 'ListWidget',
    title: 'Recent Campaigns',
    size: 'medium',
    permissions: ['agency.campaigns.view'],
    refreshInterval: 300000
  },
  {
    id: 'client-overview',
    component: 'ListWidget',
    title: 'Client Overview',
    size: 'medium',
    permissions: ['agency.clients.view'],
    refreshInterval: 600000
  },
  {
    id: 'budget-alerts',
    component: 'AlertWidget',
    title: 'Budget Alerts',
    size: 'medium',
    permissions: ['agency.budget.alerts'],
    refreshInterval: 60000
  }
]

// Export as single object for compatibility
export const agencyNav = {
  navigation: agencyNavigation,
  quickActions: agencyQuickActions,
  widgets: agencyWidgets
}



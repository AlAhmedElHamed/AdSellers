import { USER_ROLES } from '@/types/roles'
import { Permission, WidgetAccess, type WidgetConfig } from '@/composables/useAccessControl'
import type { UserRole } from '@/types/auth'

/**
 * Dashboard widget configurations for each role
 */

// Super Admin Dashboard Widgets
export const SUPER_ADMIN_WIDGETS: WidgetConfig[] = [
  {
    id: 'system-health',
    name: 'System Health Monitor',
    component: 'SystemHealthCard',
    permissions: [Permission.VIEW_SYSTEM_SETTINGS, Permission.VIEW_SYSTEM_LOGS],
    roles: [USER_ROLES.SUPER_ADMIN],
    accessLevel: WidgetAccess.FULL_CONTROL,
    settings: {
      allowExport: true,
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 30000
    }
  },
  {
    id: 'user-management',
    name: 'User Management',
    component: 'UserManagementCard',
    permissions: [Permission.VIEW_ALL_USERS, Permission.MANAGE_USERS],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
    accessLevel: WidgetAccess.FULL_CONTROL,
    settings: {
      allowExport: true,
      allowRefresh: true,
      allowCustomization: false
    }
  },
  {
    id: 'financial-overview',
    name: 'Financial Overview',
    component: 'FinancialOverviewCard',
    permissions: [Permission.VIEW_REVENUE, Permission.EXPORT_FINANCIAL_DATA],
    roles: [USER_ROLES.SUPER_ADMIN],
    accessLevel: WidgetAccess.FULL_CONTROL,
    settings: {
      allowExport: true,
      allowRefresh: true,
      allowCustomization: true
    }
  },
  {
    id: 'security-alerts',
    name: 'Security Alerts',
    component: 'SecurityAlertsCard',
    permissions: [Permission.VIEW_SYSTEM_LOGS],
    roles: [USER_ROLES.SUPER_ADMIN],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowRefresh: true,
      allowCustomization: false
    }
  },
  {
    id: 'recent-activities',
    name: 'Recent Activities',
    component: 'RecentActivitiesCard',
    permissions: [Permission.VIEW_SYSTEM_LOGS],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
    accessLevel: WidgetAccess.VIEW_ONLY,
    settings: {
      allowRefresh: true
    }
  }
]

// Admin Dashboard Widgets
export const ADMIN_WIDGETS: WidgetConfig[] = [
  {
    id: 'platform-health',
    name: 'Platform Health',
    component: 'PlatformHealthCard',
    permissions: [Permission.VIEW_SYSTEM_SETTINGS],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 60000
    }
  },
  {
    id: 'user-management',
    name: 'User Management',
    component: 'UserManagementCard',
    permissions: [Permission.VIEW_ALL_USERS, Permission.MANAGE_USERS],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
    accessLevel: WidgetAccess.FULL_CONTROL,
    settings: {
      allowExport: true,
      allowRefresh: true
    }
  },
  {
    id: 'admin-actions',
    name: 'Admin Actions',
    component: 'AdminActionsCard',
    permissions: [Permission.MANAGE_USERS],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
    accessLevel: WidgetAccess.FULL_CONTROL
  },
  {
    id: 'support-queue',
    name: 'Support Queue',
    component: 'SupportQueueCard',
    permissions: [Permission.VIEW_SUPPORT_QUEUE],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowRefresh: true,
      refreshInterval: 30000
    }
  },
  {
    id: 'configuration',
    name: 'Configuration Panel',
    component: 'ConfigurationCard',
    permissions: [Permission.VIEW_SYSTEM_SETTINGS],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
    accessLevel: WidgetAccess.INTERACTIVE
  }
]

// Tech Support Dashboard Widgets
export const TECH_SUPPORT_WIDGETS: WidgetConfig[] = [
  {
    id: 'support-queue',
    name: 'Support Queue',
    component: 'SupportQueueCard',
    permissions: [Permission.VIEW_SUPPORT_QUEUE, Permission.MANAGE_SUPPORT_TICKETS],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT],
    accessLevel: WidgetAccess.FULL_CONTROL,
    settings: {
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 15000
    }
  },
  {
    id: 'system-diagnostics',
    name: 'System Diagnostics',
    component: 'SystemDiagnosticsCard',
    permissions: [Permission.ACCESS_SYSTEM_DIAGNOSTICS],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowRefresh: true,
      refreshInterval: 30000
    }
  },
  {
    id: 'customer-health',
    name: 'Customer Health Monitor',
    component: 'CustomerHealthCard',
    permissions: [Permission.VIEW_CUSTOMER_DATA],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT],
    accessLevel: WidgetAccess.VIEW_ONLY,
    settings: {
      allowRefresh: true,
      refreshInterval: 60000
    }
  },
  {
    id: 'knowledge-base',
    name: 'Knowledge Base',
    component: 'KnowledgeBaseCard',
    permissions: [],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT],
    accessLevel: WidgetAccess.INTERACTIVE
  },
  {
    id: 'escalations',
    name: 'Recent Escalations',
    component: 'EscalationsCard',
    permissions: [Permission.MANAGE_SUPPORT_TICKETS],
    roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowRefresh: true
    }
  }
]

// Agency Dashboard Widgets
export const AGENCY_WIDGETS: WidgetConfig[] = [
  {
    id: 'team-performance',
    name: 'Team Performance',
    component: 'TeamPerformanceCard',
    permissions: [Permission.VIEW_TEAM, Permission.VIEW_ANALYTICS],
    roles: [USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowExport: true,
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 300000
    }
  },
  {
    id: 'financial-management',
    name: 'Financial Management',
    component: 'FinancialManagementCard',
    permissions: [Permission.VIEW_BILLING, Permission.VIEW_REVENUE],
    roles: [USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.FULL_CONTROL,
    settings: {
      allowExport: true,
      allowRefresh: true,
      allowCustomization: true
    }
  },
  {
    id: 'ai-intelligence-center',
    name: 'AI Intelligence Center',
    component: 'AIIntelligenceCenterCard',
    permissions: [Permission.ACCESS_AI_FEATURES, Permission.VIEW_AI_ANALYTICS],
    roles: [USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowRefresh: true,
      allowCustomization: true
    }
  },
  {
    id: 'campaign-strategy',
    name: 'Campaign Strategy',
    component: 'CampaignStrategyCard',
    permissions: [Permission.VIEW_CAMPAIGNS, Permission.CREATE_CAMPAIGN],
    roles: [USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.FULL_CONTROL,
    settings: {
      allowRefresh: true,
      allowCustomization: true
    }
  },
  {
    id: 'client-management',
    name: 'Client Management',
    component: 'ClientManagementCard',
    permissions: [Permission.VIEW_TEAM],
    roles: [USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.FULL_CONTROL,
    settings: {
      allowExport: true,
      allowRefresh: true
    }
  }
]

// Media Buyer Dashboard Widgets
export const MEDIA_BUYER_WIDGETS: WidgetConfig[] = [
  {
    id: 'campaign-command-center',
    name: 'Campaign Command Center',
    component: 'CampaignCommandCenterCard',
    permissions: [Permission.VIEW_CAMPAIGNS, Permission.EDIT_CAMPAIGN],
    roles: [USER_ROLES.MEDIA_BUYER, USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.FULL_CONTROL,
    settings: {
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 60000
    }
  },
  {
    id: 'performance-dashboard',
    name: 'Performance Dashboard',
    component: 'PerformanceDashboardCard',
    permissions: [Permission.VIEW_ANALYTICS, Permission.VIEW_REPORTS],
    roles: [USER_ROLES.MEDIA_BUYER, USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowExport: true,
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 300000
    }
  },
  {
    id: 'budget-optimization',
    name: 'Budget Optimization',
    component: 'BudgetOptimizationCard',
    permissions: [Permission.EDIT_CAMPAIGN, Permission.VIEW_ANALYTICS],
    roles: [USER_ROLES.MEDIA_BUYER, USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.FULL_CONTROL,
    settings: {
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 120000
    }
  },
  {
    id: 'audience-insights',
    name: 'Audience Insights',
    component: 'AudienceInsightsCard',
    permissions: [Permission.VIEW_ANALYTICS, Permission.VIEW_CAMPAIGNS],
    roles: [USER_ROLES.MEDIA_BUYER, USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowExport: true,
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 180000
    }
  },
  {
    id: 'creative-performance',
    name: 'Creative Performance',
    component: 'CreativePerformanceCard',
    permissions: [Permission.VIEW_ANALYTICS, Permission.EDIT_CAMPAIGN],
    roles: [USER_ROLES.MEDIA_BUYER, USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowExport: true,
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 240000
    }
  },
  {
    id: 'bid-management',
    name: 'Bid Management',
    component: 'BidManagementCard',
    permissions: [Permission.EDIT_CAMPAIGN, Permission.VIEW_ANALYTICS],
    roles: [USER_ROLES.MEDIA_BUYER, USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.FULL_CONTROL,
    settings: {
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 90000
    }
  },
  {
    id: 'conversion-tracking',
    name: 'Conversion Tracking',
    component: 'ConversionTrackingCard',
    permissions: [Permission.VIEW_ANALYTICS, Permission.EDIT_CAMPAIGN],
    roles: [USER_ROLES.MEDIA_BUYER, USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowExport: true,
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 150000
    }
  },
  {
    id: 'competitor-analysis',
    name: 'Competitor Analysis',
    component: 'CompetitorAnalysisCard',
    permissions: [Permission.VIEW_ANALYTICS, Permission.ACCESS_AI_FEATURES],
    roles: [USER_ROLES.MEDIA_BUYER, USER_ROLES.AGENCY],
    accessLevel: WidgetAccess.INTERACTIVE,
    settings: {
      allowExport: true,
      allowRefresh: true,
      allowCustomization: true,
      refreshInterval: 360000
    }
  }
]

/**
 * Get widget configurations for a specific role
 */
export const getWidgetsForRole = (role: UserRole): WidgetConfig[] => {
  switch (role) {
    case USER_ROLES.SUPER_ADMIN:
      return SUPER_ADMIN_WIDGETS
    case USER_ROLES.ADMIN:
      return ADMIN_WIDGETS
    case USER_ROLES.TECH_SUPPORT:
      return TECH_SUPPORT_WIDGETS
    case USER_ROLES.AGENCY:
      return AGENCY_WIDGETS
    case USER_ROLES.MEDIA_BUYER:
      return MEDIA_BUYER_WIDGETS
    default:
      return []
  }
}

/**
 * Get all available widgets (for super admin)
 */
export const getAllWidgets = (): WidgetConfig[] => {
  return [
    ...SUPER_ADMIN_WIDGETS,
    ...ADMIN_WIDGETS,
    ...TECH_SUPPORT_WIDGETS,
    ...AGENCY_WIDGETS,
    ...MEDIA_BUYER_WIDGETS
  ]
}

/**
 * Find widget configuration by ID
 */
export const getWidgetById = (id: string): WidgetConfig | undefined => {
  return getAllWidgets().find(widget => widget.id === id)
}



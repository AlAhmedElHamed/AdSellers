import type { NavigationItem, NavigationGroup, QuickAction, DashboardWidget } from '@/types/navigation'

export const adminNavigation: NavigationGroup[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      items: [
        {
          id: 'overview',
          label: 'Overview',
          icon: 'dashboard',
          route: '/admin/dashboard',
          description: 'Admin overview and key metrics'
        }
      ]
    },
    {
      id: 'user-management',
      label: 'User Management',
      icon: 'users',
      collapsible: true,
      items: [
        {
          id: 'users-list',
          label: 'All Users',
          icon: 'user-group',
          route: '/admin/users',
          description: 'View and manage all users'
        },
        {
          id: 'users-create',
          label: 'Create User',
          icon: 'user-plus',
          route: '/admin/users/create',
          description: 'Add new user to the system'
        },
        {
          id: 'roles',
          label: 'Roles & Permissions',
          icon: 'shield',
          route: '/admin/roles',
          description: 'Manage user roles and permissions'
        }
      ]
    },
    {
      id: 'agency-management',
      label: 'Agency Management',
      icon: 'building',
      collapsible: true,
      items: [
        {
          id: 'agencies-list',
          label: 'All Agencies',
          icon: 'building-office',
          route: '/admin/agencies',
          description: 'View and manage all agencies'
        },
        {
          id: 'agencies-create',
          label: 'Create Agency',
          icon: 'plus-circle',
          route: '/admin/agencies/create',
          description: 'Register new agency'
        },
        {
          id: 'agency-approvals',
          label: 'Pending Approvals',
          icon: 'clock',
          route: '/admin/agencies/approvals',
          description: 'Review pending agency applications',
          badge: {
            text: 'pending_approvals_count',
            color: 'red'
          }
        }
      ]
    },
    {
      id: 'campaign-management',
      label: 'Campaign Management',
      icon: 'megaphone',
      collapsible: true,
      items: [
        {
          id: 'campaigns-list',
          label: 'All Campaigns',
          icon: 'list-bullet',
          route: '/admin/campaigns',
          description: 'View all campaigns across agencies'
        },
        {
          id: 'campaign-analytics',
          label: 'Campaign Analytics',
          icon: 'chart-bar',
          route: '/admin/campaigns/analytics',
          description: 'Detailed campaign performance analytics'
        },
        {
          id: 'campaign-moderation',
          label: 'Content Moderation',
          icon: 'eye',
          route: '/admin/campaigns/moderation',
          description: 'Review and moderate campaign content',
          badge: {
            text: 'pending_moderation_count',
            color: 'yellow'
          }
        }
      ]
    },
    {
      id: 'content-management',
      label: 'Content Management',
      icon: 'document-text',
      collapsible: true,
      items: [
        {
          id: 'ads-library',
          label: 'Ads Library',
          icon: 'photo',
          route: '/admin/content/ads',
          description: 'Browse all advertisements'
        },
        {
          id: 'creatives',
          label: 'Creative Assets',
          icon: 'sparkles',
          route: '/admin/content/creatives',
          description: 'Manage creative assets and media'
        },
        {
          id: 'templates',
          label: 'Ad Templates',
          icon: 'template',
          route: '/admin/content/templates',
          description: 'Manage ad templates and layouts'
        }
      ]
    },
    {
      id: 'financial-management',
      label: 'Financial Management',
      icon: 'currency-dollar',
      collapsible: true,
      items: [
        {
          id: 'transactions',
          label: 'Transactions',
          icon: 'credit-card',
          route: '/admin/finance/transactions',
          description: 'View all financial transactions'
        },
        {
          id: 'invoices',
          label: 'Invoices',
          icon: 'document',
          route: '/admin/finance/invoices',
          description: 'Manage invoices and billing'
        },
        {
          id: 'payments',
          label: 'Payment Methods',
          icon: 'credit-card',
          route: '/admin/finance/payments',
          description: 'Manage payment methods and processing'
        },
        {
          id: 'financial-reports',
          label: 'Financial Reports',
          icon: 'chart-pie',
          route: '/admin/finance/reports',
          description: 'Generate financial reports and analytics'
        }
      ]
    },
    {
      id: 'system-management',
      label: 'System Management',
      icon: 'cog',
      collapsible: true,
      items: [
        {
          id: 'system-settings',
          label: 'System Settings',
          icon: 'adjustments',
          route: '/admin/system/settings',
          description: 'Configure system-wide settings'
        },
        {
          id: 'integrations',
          label: 'Integrations',
          icon: 'puzzle-piece',
          route: '/admin/system/integrations',
          description: 'Manage third-party integrations'
        },
        {
          id: 'api-management',
          label: 'API Management',
          icon: 'code-bracket',
          route: '/admin/system/api',
          description: 'Manage API keys and access'
        },
        {
          id: 'audit-logs',
          label: 'Audit Logs',
          icon: 'clipboard-document-list',
          route: '/admin/system/audit',
          description: 'View system audit logs'
        }
      ]
    },
    {
      id: 'support-communication',
      label: 'Support & Communication',
      icon: 'chat-bubble-left-right',
      collapsible: true,
      items: [
        {
          id: 'support-tickets',
          label: 'Support Tickets',
          icon: 'ticket',
          route: '/admin/support/tickets',
          description: 'Manage customer support tickets',
          badge: {
            text: 'open_tickets_count',
            color: 'red'
          }
        },
        {
          id: 'messages',
          label: 'Messages',
          icon: 'envelope',
          route: '/admin/support/messages',
          description: 'Internal and external messaging'
        },
        {
          id: 'notifications',
          label: 'Notifications',
          icon: 'bell',
          route: '/admin/support/notifications',
          description: 'Manage system notifications'
        }
      ]
    },
    {
      id: 'monitoring-analytics',
      label: 'Monitoring & Analytics',
      icon: 'chart-bar-square',
      collapsible: true,
      items: [
        {
          id: 'system-monitoring',
          label: 'System Monitoring',
          icon: 'computer-desktop',
          route: '/admin/monitoring/system',
          description: 'Monitor system performance and health'
        },
        {
          id: 'user-analytics',
          label: 'User Analytics',
          icon: 'users',
          route: '/admin/monitoring/users',
          description: 'User behavior and engagement analytics'
        },
        {
          id: 'platform-analytics',
          label: 'Platform Analytics',
          icon: 'presentation-chart-line',
          route: '/admin/monitoring/platform',
          description: 'Overall platform performance metrics'
        },
        {
          id: 'system-logs',
          label: 'System Logs',
          icon: 'document-text',
          route: '/admin/monitoring/logs',
          description: 'View detailed system logs'
        }
      ]
    }
]

export const adminQuickActions: QuickAction[] = [
    {
      id: 'create-user',
      label: 'Create User',
      icon: 'user-plus',
      route: '/admin/users/create',
      description: 'Quickly add a new user'
    },
    {
      id: 'create-agency',
      label: 'Create Agency',
      icon: 'building',
      route: '/admin/agencies/create',
      description: 'Register a new agency'
    },
    {
      id: 'view-reports',
      label: 'View Reports',
      icon: 'chart-bar',
      route: '/admin/reports',
      description: 'Access comprehensive reports'
    },
    {
      id: 'system-health',
      label: 'System Health',
      icon: 'heart',
      route: '/admin/monitoring/system',
      description: 'Check system status'
    },
    {
      id: 'support-tickets',
      label: 'Support Queue',
      icon: 'ticket',
      route: '/admin/support/tickets',
      description: 'View pending support tickets',
      badge: {
        text: 'open_tickets_count',
        color: 'red'
      }
    }
]

export const adminWidgets: DashboardWidget[] = [
    {
      id: 'user-stats',
      title: 'User Statistics',
      type: 'stats',
      size: 'medium',
      permissions: ['admin.users.view']
    },
    {
      id: 'agency-overview',
      title: 'Agency Overview',
      type: 'chart',
      size: 'large',
      permissions: ['admin.agencies.view']
    },
    {
      id: 'campaign-performance',
      title: 'Campaign Performance',
      type: 'metrics',
      size: 'large',
      permissions: ['admin.campaigns.view']
    },
    {
      id: 'financial-summary',
      title: 'Financial Summary',
      type: 'financial',
      size: 'medium',
      permissions: ['admin.finance.view']
    },
    {
      id: 'system-health',
      title: 'System Health',
      type: 'status',
      size: 'small',
      permissions: ['admin.system.monitor']
    },
    {
      id: 'recent-activities',
      title: 'Recent Activities',
      type: 'activity',
      size: 'medium',
      permissions: ['admin.audit.view']
    },
    {
      id: 'support-queue',
      title: 'Support Queue',
      type: 'list',
      size: 'medium',
      permissions: ['admin.support.view']
    },
    {
      id: 'pending-approvals',
      title: 'Pending Approvals',
      type: 'list',
      size: 'small',
      permissions: ['admin.agencies.approve']
    }
]

// Complete role navigation configuration
export const adminNav = {
  role: 'admin' as const,
  navigation: adminNavigation,
  quickActions: adminQuickActions,
  widgets: adminWidgets
}



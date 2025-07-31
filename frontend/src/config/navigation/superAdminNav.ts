import type { NavigationItem, NavigationGroup } from '@/types/navigation'

export const superAdminNavigation: NavigationGroup[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    items: [
      {
        id: 'overview',
        label: 'Overview',
        icon: 'dashboard',
        route: '/dashboard/super-admin',
        description: 'System overview and key metrics'
      }
    ]
  },
  {
    id: 'system-management',
    label: 'System Management',
    icon: 'settings',
    collapsible: true,
    items: [
      {
        id: 'user-management',
        label: 'User Management',
        icon: 'users',
        route: '/system/users',
        description: 'Manage all platform users',
        permissions: ['users.read', 'users.write']
      },
      {
        id: 'role-management',
        label: 'Role Management',
        icon: 'shield',
        route: '/system/roles',
        description: 'Configure user roles and hierarchies',
        permissions: ['roles.read', 'roles.write']
      },
      {
        id: 'permissions',
        label: 'Permissions',
        icon: 'key',
        route: '/system/permissions',
        description: 'Manage system permissions',
        permissions: ['permissions.read', 'permissions.write']
      },
      {
        id: 'audit-logs',
        label: 'Audit Logs',
        icon: 'clipboard-list',
        route: '/system/audit',
        description: 'View system audit trail',
        permissions: ['audit.read']
      }
    ]
  },
  {
    id: 'platform-management',
    label: 'Platform Management',
    icon: 'globe',
    collapsible: true,
    items: [
      {
        id: 'integrations',
        label: 'Integrations',
        icon: 'puzzle',
        route: '/platform/integrations',
        description: 'Manage third-party integrations',
        permissions: ['integrations.read', 'integrations.write']
      },
      {
        id: 'api-management',
        label: 'API Management',
        icon: 'code',
        route: '/platform/api-management',
        description: 'Configure API endpoints and access',
        permissions: ['api.read', 'api.write']
      },
      {
        id: 'feature-flags',
        label: 'Feature Flags',
        icon: 'flag',
        route: '/platform/feature-flags',
        description: 'Control feature rollouts',
        permissions: ['features.read', 'features.write']
      },
      {
        id: 'webhooks',
        label: 'Webhooks',
        icon: 'link',
        route: '/platform/webhooks',
        description: 'Manage webhook configurations',
        permissions: ['webhooks.read', 'webhooks.write']
      }
    ]
  },
  {
    id: 'analytics-reporting',
    label: 'Analytics & Reporting',
    icon: 'chart-bar',
    collapsible: true,
    items: [
      {
        id: 'platform-analytics',
        label: 'Platform Analytics',
        icon: 'trending-up',
        route: '/analytics/platform',
        description: 'Overall platform performance metrics',
        permissions: ['analytics.read']
      },
      {
        id: 'performance-metrics',
        label: 'Performance Metrics',
        icon: 'lightning-bolt',
        route: '/analytics/performance',
        description: 'System performance and optimization',
        permissions: ['performance.read']
      },
      {
        id: 'revenue-analytics',
        label: 'Revenue Analytics',
        icon: 'currency-dollar',
        route: '/analytics/revenue',
        description: 'Financial performance and revenue tracking',
        permissions: ['revenue.read']
      },
      {
        id: 'user-analytics',
        label: 'User Analytics',
        icon: 'user-group',
        route: '/analytics/users',
        description: 'User behavior and engagement metrics',
        permissions: ['user-analytics.read']
      },
      {
        id: 'custom-reports',
        label: 'Custom Reports',
        icon: 'document-report',
        route: '/analytics/reports',
        description: 'Create and manage custom reports',
        permissions: ['reports.read', 'reports.write']
      }
    ]
  },
  {
    id: 'security-compliance',
    label: 'Security & Compliance',
    icon: 'shield-check',
    collapsible: true,
    items: [
      {
        id: 'security-overview',
        label: 'Security Overview',
        icon: 'shield-check',
        route: '/security',
        description: 'Security status and threat monitoring',
        permissions: ['security.read']
      },
      {
        id: 'access-control',
        label: 'Access Control',
        icon: 'lock-closed',
        route: '/security/access-control',
        description: 'Manage access policies and restrictions',
        permissions: ['access-control.read', 'access-control.write']
      },
      {
        id: 'compliance',
        label: 'Compliance',
        icon: 'document-check',
        route: '/security/compliance',
        description: 'Compliance monitoring and reporting',
        permissions: ['compliance.read']
      },
      {
        id: 'security-logs',
        label: 'Security Logs',
        icon: 'exclamation-triangle',
        route: '/security/logs',
        description: 'Security events and incident logs',
        permissions: ['security-logs.read']
      }
    ]
  },
  {
    id: 'system-health',
    label: 'System Health',
    icon: 'heart',
    items: [
      {
        id: 'health-overview',
        label: 'Health Overview',
        icon: 'heart',
        route: '/system-health',
        description: 'System health monitoring and alerts',
        permissions: ['system-health.read']
      },
      {
        id: 'infrastructure',
        label: 'Infrastructure',
        icon: 'server',
        route: '/system-health/infrastructure',
        description: 'Server and infrastructure monitoring',
        permissions: ['infrastructure.read']
      },
      {
        id: 'database-health',
        label: 'Database Health',
        icon: 'database',
        route: '/system-health/database',
        description: 'Database performance and health',
        permissions: ['database.read']
      },
      {
        id: 'service-status',
        label: 'Service Status',
        icon: 'status-online',
        route: '/system-health/services',
        description: 'Microservices status and health',
        permissions: ['services.read']
      }
    ]
  },
  {
    id: 'configuration',
    label: 'Configuration',
    icon: 'cog',
    collapsible: true,
    items: [
      {
        id: 'system-settings',
        label: 'System Settings',
        icon: 'adjustments',
        route: '/config/system',
        description: 'Global system configuration',
        permissions: ['config.read', 'config.write']
      },
      {
        id: 'email-settings',
        label: 'Email Settings',
        icon: 'mail',
        route: '/config/email',
        description: 'Email service configuration',
        permissions: ['email-config.read', 'email-config.write']
      },
      {
        id: 'notification-settings',
        label: 'Notification Settings',
        icon: 'bell',
        route: '/config/notifications',
        description: 'System notification configuration',
        permissions: ['notifications-config.read', 'notifications-config.write']
      },
      {
        id: 'backup-settings',
        label: 'Backup Settings',
        icon: 'archive',
        route: '/config/backup',
        description: 'Backup and recovery configuration',
        permissions: ['backup-config.read', 'backup-config.write']
      }
    ]
  }
]

// Quick actions for Super Admin
export const superAdminQuickActions = [
  {
    id: 'create-user',
    label: 'Create User',
    icon: 'user-plus',
    route: '/system/users/create',
    permissions: ['users.write']
  },
  {
    id: 'system-backup',
    label: 'System Backup',
    icon: 'database',
    action: 'backup',
    permissions: ['backup.execute']
  },
  {
    id: 'clear-cache',
    label: 'Clear Cache',
    icon: 'refresh',
    action: 'clear-cache',
    permissions: ['cache.clear']
  },
  {
    id: 'view-logs',
    label: 'View Logs',
    icon: 'document-text',
    route: '/system/logs',
    permissions: ['logs.read']
  },
  {
    id: 'maintenance-mode',
    label: 'Maintenance Mode',
    icon: 'wrench',
    action: 'toggle-maintenance',
    permissions: ['system.maintenance']
  }
]

// Super Admin dashboard widgets configuration
export const superAdminWidgets = [
  {
    id: 'system-overview',
    component: 'SystemOverviewWidget',
    title: 'System Overview',
    size: 'large',
    permissions: ['dashboard.read']
  },
  {
    id: 'user-metrics',
    component: 'UserMetricsWidget',
    title: 'User Metrics',
    size: 'medium',
    permissions: ['users.read']
  },
  {
    id: 'performance-metrics',
    component: 'PerformanceMetricsWidget',
    title: 'Performance Metrics',
    size: 'medium',
    permissions: ['performance.read']
  },
  {
    id: 'security-alerts',
    component: 'SecurityAlertsWidget',
    title: 'Security Alerts',
    size: 'medium',
    permissions: ['security.read']
  },
  {
    id: 'revenue-overview',
    component: 'RevenueOverviewWidget',
    title: 'Revenue Overview',
    size: 'large',
    permissions: ['revenue.read']
  },
  {
    id: 'system-health',
    component: 'SystemHealthWidget',
    title: 'System Health',
    size: 'small',
    permissions: ['system-health.read']
  }
]



import type { NavigationItem, NavigationGroup, QuickAction, DashboardWidget } from '@/types/navigation'

export const techSupportNavigation: NavigationGroup[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    items: [
      {
        id: 'overview',
        label: 'Overview',
        icon: 'cilSpeedometer',
        route: '/tech-support/dashboard',
        description: 'Support overview and metrics',
        permissions: ['tech_support.dashboard.view']
      }
    ]
  },
  {
    id: 'tickets',
    label: 'Support Tickets',
    icon: 'cilTask',
    collapsible: true,
    permissions: ['tech_support.tickets.view'],
    items: [
      {
        id: 'tickets-active',
        label: 'Active Tickets',
        route: '/tech-support/tickets/active',
        description: 'Currently open support tickets',
        permissions: ['tech_support.tickets.view']
      },
      {
        id: 'tickets-assigned',
        label: 'My Tickets',
        route: '/tech-support/tickets/assigned',
        description: 'Tickets assigned to me',
        permissions: ['tech_support.tickets.view']
      },
      {
        id: 'tickets-pending',
        label: 'Pending Review',
        route: '/tech-support/tickets/pending',
        description: 'Tickets awaiting review',
        permissions: ['tech_support.tickets.view'],
        badge: { text: '5', variant: 'warning' }
      },
      {
        id: 'tickets-escalated',
        label: 'Escalated',
        route: '/tech-support/tickets/escalated',
        description: 'Escalated support tickets',
        permissions: ['tech_support.tickets.view'],
        badge: { text: '2', variant: 'danger' }
      },
      {
        id: 'tickets-resolved',
        label: 'Resolved',
        route: '/tech-support/tickets/resolved',
        description: 'Recently resolved tickets',
        permissions: ['tech_support.tickets.view']
      },
      {
        id: 'tickets-create',
        label: 'Create Ticket',
        route: '/tech-support/tickets/create',
        description: 'Create new support ticket',
        permissions: ['tech_support.tickets.create']
      }
    ]
  },
  {
    id: 'knowledge-base',
    label: 'Knowledge Base',
    icon: 'cilFile',
    description: 'Documentation and solutions',
    permissions: ['tech_support.knowledge_base.view'],
    children: [
      {
        id: 'kb-articles',
        label: 'Articles',
        route: '/tech-support/knowledge-base/articles',
        description: 'Browse knowledge base articles',
        permissions: ['tech_support.knowledge_base.view']
      },
      {
        id: 'kb-categories',
        label: 'Categories',
        route: '/tech-support/knowledge-base/categories',
        description: 'Article categories',
        permissions: ['tech_support.knowledge_base.view']
      },
      {
        id: 'kb-search',
        label: 'Search',
        route: '/tech-support/knowledge-base/search',
        description: 'Search knowledge base',
        permissions: ['tech_support.knowledge_base.view']
      },
      {
        id: 'kb-create',
        label: 'Create Article',
        route: '/tech-support/knowledge-base/create',
        description: 'Create new knowledge base article',
        permissions: ['tech_support.knowledge_base.create']
      }
    ]
  },
  {
    id: 'user-support',
    label: 'User Support',
    icon: 'cilPeople',
    description: 'User account and access support',
    permissions: ['tech_support.users.view'],
    children: [
      {
        id: 'user-accounts',
        label: 'User Accounts',
        route: '/tech-support/users/accounts',
        description: 'Manage user accounts',
        permissions: ['tech_support.users.view']
      },
      {
        id: 'user-permissions',
        label: 'Permissions',
        route: '/tech-support/users/permissions',
        description: 'User permissions and roles',
        permissions: ['tech_support.users.permissions']
      },
      {
        id: 'user-sessions',
        label: 'Active Sessions',
        route: '/tech-support/users/sessions',
        description: 'Monitor active user sessions',
        permissions: ['tech_support.users.sessions']
      },
      {
        id: 'user-password-reset',
        label: 'Password Resets',
        route: '/tech-support/users/password-resets',
        description: 'Handle password reset requests',
        permissions: ['tech_support.users.password_reset']
      }
    ]
  },
  {
    id: 'system-monitoring',
    label: 'System Monitoring',
    icon: 'cilMonitor',
    description: 'Monitor system health and performance',
    permissions: ['tech_support.monitoring.view'],
    children: [
      {
        id: 'system-health',
        label: 'System Health',
        route: '/tech-support/monitoring/health',
        description: 'Overall system health status',
        permissions: ['tech_support.monitoring.view']
      },
      {
        id: 'system-logs',
        label: 'System Logs',
        route: '/tech-support/monitoring/logs',
        description: 'View and analyze system logs',
        permissions: ['tech_support.monitoring.logs']
      },
      {
        id: 'performance-metrics',
        label: 'Performance',
        route: '/tech-support/monitoring/performance',
        description: 'System performance metrics',
        permissions: ['tech_support.monitoring.performance']
      },
      {
        id: 'alerts',
        label: 'Alerts',
        route: '/tech-support/monitoring/alerts',
        description: 'System alerts and notifications',
        permissions: ['tech_support.monitoring.alerts'],
        badge: { text: '3', variant: 'warning' }
      }
    ]
  },
  {
    id: 'escalations',
    label: 'Escalations',
    icon: 'cilWarning',
    description: 'Manage escalated issues',
    permissions: ['tech_support.escalations.view'],
    children: [
      {
        id: 'escalations-pending',
        label: 'Pending',
        route: '/tech-support/escalations/pending',
        description: 'Pending escalations',
        permissions: ['tech_support.escalations.view'],
        badge: { text: '2', variant: 'danger' }
      },
      {
        id: 'escalations-in-progress',
        label: 'In Progress',
        route: '/tech-support/escalations/in-progress',
        description: 'Escalations being handled',
        permissions: ['tech_support.escalations.view']
      },
      {
        id: 'escalations-resolved',
        label: 'Resolved',
        route: '/tech-support/escalations/resolved',
        description: 'Resolved escalations',
        permissions: ['tech_support.escalations.view']
      },
      {
        id: 'escalations-create',
        label: 'Create Escalation',
        route: '/tech-support/escalations/create',
        description: 'Escalate an issue',
        permissions: ['tech_support.escalations.create']
      }
    ]
  },
  {
    id: 'communication',
    label: 'Communication',
    icon: 'cilCommentSquare',
    description: 'Communication tools and channels',
    permissions: ['tech_support.communication.view'],
    children: [
      {
        id: 'live-chat',
        label: 'Live Chat',
        route: '/tech-support/communication/chat',
        description: 'Live chat support',
        permissions: ['tech_support.communication.chat']
      },
      {
        id: 'email-support',
        label: 'Email Support',
        route: '/tech-support/communication/email',
        description: 'Email support management',
        permissions: ['tech_support.communication.email']
      },
      {
        id: 'announcements',
        label: 'Announcements',
        route: '/tech-support/communication/announcements',
        description: 'System announcements',
        permissions: ['tech_support.communication.announcements']
      }
    ]
  },
  {
    id: 'tools',
    label: 'Support Tools',
    icon: 'cilSettings',
    description: 'Technical support tools',
    permissions: ['tech_support.tools.view'],
    children: [
      {
        id: 'diagnostics',
        label: 'Diagnostics',
        route: '/tech-support/tools/diagnostics',
        description: 'System diagnostic tools',
        permissions: ['tech_support.tools.diagnostics']
      },
      {
        id: 'maintenance',
        label: 'Maintenance',
        route: '/tech-support/tools/maintenance',
        description: 'System maintenance tools',
        permissions: ['tech_support.tools.maintenance']
      },
      {
        id: 'backup-recovery',
        label: 'Backup & Recovery',
        route: '/tech-support/tools/backup',
        description: 'Backup and recovery tools',
        permissions: ['tech_support.tools.backup']
      }
    ]
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: 'cilChartPie',
    description: 'Support analytics and reports',
    permissions: ['tech_support.reports.view'],
    children: [
      {
        id: 'ticket-analytics',
        label: 'Ticket Analytics',
        route: '/tech-support/reports/tickets',
        description: 'Support ticket analytics',
        permissions: ['tech_support.reports.view']
      },
      {
        id: 'performance-reports',
        label: 'Performance Reports',
        route: '/tech-support/reports/performance',
        description: 'Support team performance',
        permissions: ['tech_support.reports.view']
      },
      {
        id: 'user-activity',
        label: 'User Activity',
        route: '/tech-support/reports/user-activity',
        description: 'User activity reports',
        permissions: ['tech_support.reports.view']
      }
    ]
  }
]

export const techSupportQuickActions: QuickAction[] = [
  {
    id: 'create-ticket',
    label: 'Create Ticket',
    icon: 'cilPlus',
    route: '/tech-support/tickets/create',
    description: 'Create new support ticket',
    permissions: ['tech_support.tickets.create']
  },
  {
    id: 'escalate-issue',
    label: 'Escalate Issue',
    icon: 'cilWarning',
    route: '/tech-support/escalations/create',
    description: 'Escalate critical issue',
    permissions: ['tech_support.escalations.create']
  },
  {
    id: 'system-health',
    label: 'System Health',
    icon: 'cilMonitor',
    route: '/tech-support/monitoring/health',
    description: 'Check system health',
    permissions: ['tech_support.monitoring.view']
  },
  {
    id: 'knowledge-search',
    label: 'Search KB',
    icon: 'cilMagnifyingGlass',
    route: '/tech-support/knowledge-base/search',
    description: 'Search knowledge base',
    permissions: ['tech_support.knowledge_base.view']
  }
]

export const techSupportWidgets: DashboardWidget[] = [
  {
    id: 'active-tickets',
    title: 'Active Tickets',
    type: 'metric',
    size: 'small',
    permissions: ['tech_support.dashboard.view'],
    config: {
      endpoint: '/api/tech-support/metrics/active-tickets',
      refreshInterval: 30000
    }
  },
  {
    id: 'response-time',
    title: 'Avg Response Time',
    type: 'metric',
    size: 'small',
    permissions: ['tech_support.dashboard.view'],
    config: {
      endpoint: '/api/tech-support/metrics/response-time',
      refreshInterval: 60000
    }
  },
  {
    id: 'escalations',
    title: 'Pending Escalations',
    type: 'metric',
    size: 'small',
    permissions: ['tech_support.escalations.view'],
    config: {
      endpoint: '/api/tech-support/metrics/escalations',
      refreshInterval: 30000
    }
  },
  {
    id: 'system-alerts',
    title: 'System Alerts',
    type: 'metric',
    size: 'small',
    permissions: ['tech_support.monitoring.alerts'],
    config: {
      endpoint: '/api/tech-support/metrics/alerts',
      refreshInterval: 15000
    }
  },
  {
    id: 'ticket-trends',
    title: 'Ticket Trends',
    type: 'chart',
    size: 'medium',
    permissions: ['tech_support.reports.view'],
    config: {
      endpoint: '/api/tech-support/charts/ticket-trends',
      chartType: 'line',
      refreshInterval: 300000
    }
  },
  {
    id: 'resolution-stats',
    title: 'Resolution Statistics',
    type: 'chart',
    size: 'medium',
    permissions: ['tech_support.reports.view'],
    config: {
      endpoint: '/api/tech-support/charts/resolution-stats',
      chartType: 'doughnut',
      refreshInterval: 300000
    }
  },
  {
    id: 'recent-tickets',
    title: 'Recent Tickets',
    type: 'list',
    size: 'large',
    permissions: ['tech_support.tickets.view'],
    config: {
      endpoint: '/api/tech-support/tickets/recent',
      limit: 10,
      refreshInterval: 60000
    }
  },
  {
    id: 'system-status',
    title: 'System Status',
    type: 'status',
    size: 'medium',
    permissions: ['tech_support.monitoring.view'],
    config: {
      endpoint: '/api/tech-support/system/status',
      refreshInterval: 30000
    }
  }
]

// Export as single object for compatibility
export const techSupportNav = {
  navigation: techSupportNavigation,
  quickActions: techSupportQuickActions,
  widgets: techSupportWidgets
}



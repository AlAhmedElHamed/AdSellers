// Super Admin Widget Components
export { default as SystemHealthCard } from './SystemHealthCard.vue'
export { default as UserManagementCard } from './UserManagementCard.vue'
export { default as SuperAdminFinancialOverviewCard } from './SuperAdminFinancialOverviewCard.vue'
export { default as SecurityAlertsCard } from './SecurityAlertsCard.vue'
export { default as RecentActivitiesCard } from './RecentActivitiesCard.vue'
export { default as RevenueDashboardCard } from './RevenueDashboardCard.vue'
export { default as UsageAnalyticsCard } from './UsageAnalyticsCard.vue'
export { default as SystemConfigCard } from './SystemConfigCard.vue'

// Widget type definitions
export interface SuperAdminWidgetProps {
  refreshInterval?: number
  allowExport?: boolean
  allowCustomization?: boolean
}



// Admin Widget Components
export { default as PlatformHealthCard } from './PlatformHealthCard.vue'
export { default as UserActivityCard } from './UserActivityCard.vue'
export { default as SystemMetricsCard } from './SystemMetricsCard.vue'
export { default as ContentModerationCard } from './ContentModerationCard.vue'
export { default as PerformanceMonitorCard } from './PerformanceMonitorCard.vue'
export { default as ConfigurationCard } from './ConfigurationCard.vue'
export { default as AuditLogCard } from './AuditLogCard.vue'

// Admin Widget Props Types
export interface AdminWidgetProps {
  id: string
  title?: string
  refreshInterval?: number
  height?: string | number
  className?: string
}

// Admin Widget Configuration
export interface AdminWidgetConfig {
  id: string
  name: string
  component: string
  description: string
  category: 'monitoring' | 'management' | 'analytics' | 'security'
  permissions: string[]
  defaultProps?: Partial<AdminWidgetProps>
}



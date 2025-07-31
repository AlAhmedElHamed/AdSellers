export interface NavigationItem {
  id: string
  label: string
  icon?: string
  route?: string
  action?: string
  description?: string
  permissions?: string[]
  badge?: {
    text: string
    color: 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'gray'
  }
  external?: boolean
  target?: '_blank' | '_self'
  children?: NavigationItem[]
}

export interface NavigationGroup {
  id: string
  label: string
  icon?: string
  collapsible?: boolean
  expanded?: boolean
  items: NavigationItem[]
  permissions?: string[]
  order?: number
}

export interface QuickAction {
  id: string
  label: string
  icon: string
  route?: string
  action?: string
  permissions?: string[]
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
}

export interface DashboardWidget {
  id: string
  component: string
  title: string
  size: 'small' | 'medium' | 'large' | 'full'
  permissions?: string[]
  order?: number
  refreshInterval?: number
  configurable?: boolean
}

export interface RoleNavigation {
  navigation: NavigationGroup[]
  quickActions: QuickAction[]
  widgets: DashboardWidget[]
  permissions: string[]
}

export type UserRole = 'super_admin' | 'admin' | 'tech_support' | 'agency' | 'media_buyer'

export interface NavigationState {
  activeItem: string | null
  expandedGroups: string[]
  collapsed: boolean
}

export interface BreadcrumbItem {
  label: string
  route?: string
  icon?: string
}

export interface NavigationConfig {
  role: UserRole
  navigation: NavigationGroup[]
  quickActions: QuickAction[]
  widgets: DashboardWidget[]
  state: NavigationState
}



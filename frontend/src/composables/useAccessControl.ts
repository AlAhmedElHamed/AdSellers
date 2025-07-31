import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { hasPermission } from '@/types/roles'
import type { UserRole } from '@/types/auth'

/**
 * Permission types for fine-grained access control
 */
export enum Permission {
  // Dashboard permissions
  VIEW_DASHBOARD = 'view_dashboard',
  VIEW_ANALYTICS = 'view_analytics',
  VIEW_REPORTS = 'view_reports',
  
  // Campaign permissions
  VIEW_CAMPAIGNS = 'view_campaigns',
  CREATE_CAMPAIGN = 'create_campaign',
  EDIT_CAMPAIGN = 'edit_campaign',
  DELETE_CAMPAIGN = 'delete_campaign',
  PUBLISH_CAMPAIGN = 'publish_campaign',
  
  // Team management permissions
  VIEW_TEAM = 'view_team',
  INVITE_MEMBER = 'invite_member',
  REMOVE_MEMBER = 'remove_member',
  EDIT_MEMBER_ROLE = 'edit_member_role',
  
  // Financial permissions
  VIEW_BILLING = 'view_billing',
  MANAGE_BILLING = 'manage_billing',
  VIEW_REVENUE = 'view_revenue',
  EXPORT_FINANCIAL_DATA = 'export_financial_data',
  
  // Admin permissions
  VIEW_ALL_USERS = 'view_all_users',
  MANAGE_USERS = 'manage_users',
  VIEW_SYSTEM_SETTINGS = 'view_system_settings',
  MANAGE_SYSTEM_SETTINGS = 'manage_system_settings',
  VIEW_SYSTEM_LOGS = 'view_system_logs',
  
  // Support permissions
  VIEW_SUPPORT_QUEUE = 'view_support_queue',
  MANAGE_SUPPORT_TICKETS = 'manage_support_tickets',
  ACCESS_SYSTEM_DIAGNOSTICS = 'access_system_diagnostics',
  VIEW_CUSTOMER_DATA = 'view_customer_data',
  
  // AI and advanced features
  ACCESS_AI_FEATURES = 'access_ai_features',
  MANAGE_AI_SETTINGS = 'manage_ai_settings',
  VIEW_AI_ANALYTICS = 'view_ai_analytics',
  
  // Integration permissions
  MANAGE_INTEGRATIONS = 'manage_integrations',
  VIEW_API_KEYS = 'view_api_keys',
  MANAGE_WEBHOOKS = 'manage_webhooks'
}

/**
 * Widget access levels
 */
export enum WidgetAccess {
  HIDDEN = 'hidden',
  VIEW_ONLY = 'view_only',
  INTERACTIVE = 'interactive',
  FULL_CONTROL = 'full_control'
}

/**
 * Widget configuration interface
 */
export interface WidgetConfig {
  id: string
  name: string
  component: string
  permissions: Permission[]
  roles: UserRole[]
  accessLevel: WidgetAccess
  settings?: {
    allowExport?: boolean
    allowRefresh?: boolean
    allowCustomization?: boolean
    refreshInterval?: number
  }
}

/**
 * Access control composable for component-level permissions
 */
export function useAccessControl() {
  const authStore = useAuthStore()

  // User role and authentication state
  const userRole = computed(() => authStore.userRole)
  const isAuthenticated = computed(() => authStore.isAuthenticated)
  const isAdSellersEmployeeUser = computed(() => authStore.isAdSellersEmployeeUser ?? false)
  const isCustomerUser = computed(() => authStore.isCustomerUser ?? false)

  /**
   * Check if user has a specific permission
   */
  const can = (permission: Permission): boolean => {
    if (!isAuthenticated.value || !userRole.value) return false
    return hasPermission(userRole.value, permission)
  }

  /**
   * Check if user has any of the specified permissions
   */
  const canAny = (permissions: Permission[]): boolean => {
    return permissions.some(permission => can(permission))
  }

  /**
   * Check if user has all of the specified permissions
   */
  const canAll = (permissions: Permission[]): boolean => {
    return permissions.every(permission => can(permission))
  }

  /**
   * Check if user can access a specific widget
   */
  const canAccessWidget = (widgetConfig: WidgetConfig): boolean => {
    if (!isAuthenticated.value || !userRole.value) return false
    
    // Check role-based access
    if (widgetConfig.roles.length > 0 && !widgetConfig.roles.includes(userRole.value)) {
      return false
    }
    
    // Check permission-based access
    if (widgetConfig.permissions.length > 0) {
      return canAny(widgetConfig.permissions)
    }
    
    return true
  }

  /**
   * Get widget access level for current user
   */
  const getWidgetAccess = (widgetConfig: WidgetConfig): WidgetAccess => {
    if (!canAccessWidget(widgetConfig)) {
      return WidgetAccess.HIDDEN
    }
    
    // Determine access level based on permissions
    if (canAll(widgetConfig.permissions)) {
      return widgetConfig.accessLevel
    }
    
    // Fallback to view-only if user has partial permissions
    return WidgetAccess.VIEW_ONLY
  }

  /**
   * Check if user can perform a specific action on a widget
   */
  const canPerformWidgetAction = (
    widgetConfig: WidgetConfig, 
    action: 'view' | 'interact' | 'edit' | 'delete' | 'export' | 'refresh'
  ): boolean => {
    const accessLevel = getWidgetAccess(widgetConfig)
    
    switch (action) {
      case 'view':
        return accessLevel !== WidgetAccess.HIDDEN
      case 'interact':
        return accessLevel === WidgetAccess.INTERACTIVE || accessLevel === WidgetAccess.FULL_CONTROL
      case 'edit':
      case 'delete':
        return accessLevel === WidgetAccess.FULL_CONTROL
      case 'export':
        return (widgetConfig.settings?.allowExport ?? false) && 
               (accessLevel === WidgetAccess.INTERACTIVE || accessLevel === WidgetAccess.FULL_CONTROL)
      case 'refresh':
        return (widgetConfig.settings?.allowRefresh ?? false) && accessLevel !== WidgetAccess.HIDDEN
      default:
        return false
    }
  }

  /**
   * Filter widgets based on user permissions
   */
  const filterAccessibleWidgets = (widgets: WidgetConfig[]): WidgetConfig[] => {
    return widgets.filter(widget => canAccessWidget(widget))
  }

  /**
   * Role-based feature flags
   */
  const features = computed(() => ({
    // Dashboard features
    canViewAnalytics: can(Permission.VIEW_ANALYTICS),
    canViewReports: can(Permission.VIEW_REPORTS),
    
    // Campaign features
    canCreateCampaigns: can(Permission.CREATE_CAMPAIGN),
    canEditCampaigns: can(Permission.EDIT_CAMPAIGN),
    canDeleteCampaigns: can(Permission.DELETE_CAMPAIGN),
    canPublishCampaigns: can(Permission.PUBLISH_CAMPAIGN),
    
    // Team features
    canManageTeam: can(Permission.INVITE_MEMBER) || can(Permission.REMOVE_MEMBER),
    canInviteMembers: can(Permission.INVITE_MEMBER),
    canRemoveMembers: can(Permission.REMOVE_MEMBER),
    canEditMemberRoles: can(Permission.EDIT_MEMBER_ROLE),
    
    // Financial features
    canViewBilling: can(Permission.VIEW_BILLING),
    canManageBilling: can(Permission.MANAGE_BILLING),
    canViewRevenue: can(Permission.VIEW_REVENUE),
    canExportFinancialData: can(Permission.EXPORT_FINANCIAL_DATA),
    
    // Admin features
    canViewAllUsers: can(Permission.VIEW_ALL_USERS),
    canManageUsers: can(Permission.MANAGE_USERS),
    canViewSystemSettings: can(Permission.VIEW_SYSTEM_SETTINGS),
    canManageSystemSettings: can(Permission.MANAGE_SYSTEM_SETTINGS),
    canViewSystemLogs: can(Permission.VIEW_SYSTEM_LOGS),
    
    // Support features
    canViewSupportQueue: can(Permission.VIEW_SUPPORT_QUEUE),
    canManageSupportTickets: can(Permission.MANAGE_SUPPORT_TICKETS),
    canAccessSystemDiagnostics: can(Permission.ACCESS_SYSTEM_DIAGNOSTICS),
    canViewCustomerData: can(Permission.VIEW_CUSTOMER_DATA),
    
    // AI features
    canAccessAI: can(Permission.ACCESS_AI_FEATURES),
    canManageAI: can(Permission.MANAGE_AI_SETTINGS),
    canViewAIAnalytics: can(Permission.VIEW_AI_ANALYTICS),
    
    // Integration features
    canManageIntegrations: can(Permission.MANAGE_INTEGRATIONS),
    canViewAPIKeys: can(Permission.VIEW_API_KEYS),
    canManageWebhooks: can(Permission.MANAGE_WEBHOOKS)
  }))

  /**
   * Navigation access control
   */
  const navigation = computed(() => ({
    showDashboard: can(Permission.VIEW_DASHBOARD),
    showCampaigns: can(Permission.VIEW_CAMPAIGNS),
    showAnalytics: can(Permission.VIEW_ANALYTICS),
    showTeam: can(Permission.VIEW_TEAM),
    showBilling: can(Permission.VIEW_BILLING),
    showAdmin: isAdSellersEmployeeUser.value,
    showSupport: can(Permission.VIEW_SUPPORT_QUEUE),
    showSettings: can(Permission.VIEW_SYSTEM_SETTINGS) || can(Permission.MANAGE_SYSTEM_SETTINGS)
  }))

  return {
    // State
    userRole,
    isAuthenticated,
    isAdSellersEmployeeUser,
    isCustomerUser,
    
    // Permission checks
    can,
    canAny,
    canAll,
    
    // Widget access control
    canAccessWidget,
    getWidgetAccess,
    canPerformWidgetAction,
    filterAccessibleWidgets,
    
    // Feature flags
    features,
    navigation
  }
}



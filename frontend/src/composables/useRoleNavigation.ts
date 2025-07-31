import { computed, ref } from 'vue'
import type { NavigationGroup, QuickAction, DashboardWidget, UserRole, NavigationConfig } from '@/types/navigation'
import { useAuthStore } from '@/stores/auth'

// Import role-specific navigation configurations
import { superAdminNavigation, superAdminQuickActions, superAdminWidgets } from '@/config/navigation/superAdminNav'
import { adminNavigation, adminQuickActions, adminWidgets } from '@/config/navigation/adminNav'
import { techSupportNavigation, techSupportQuickActions, techSupportWidgets } from '@/config/navigation/techSupportNav'
import { agencyNavigation, agencyQuickActions, agencyWidgets } from '@/config/navigation/agencyNav'
import { mediaBuyerNavigation, mediaBuyerQuickActions, mediaBuyerWidgets } from '@/config/navigation/mediaBuyerNav'
// TODO: Import other role configurations as they are created
// import { techSupportNavigation, techSupportQuickActions, techSupportWidgets } from '@/config/navigation/techSupportNav'
// import { agencyNavigation, agencyQuickActions, agencyWidgets } from '@/config/navigation/agencyNav'
// import { mediaBuyerNavigation, mediaBuyerQuickActions, mediaBuyerWidgets } from '@/config/navigation/mediaBuyerNav'

const navigationConfigs: Record<UserRole, () => NavigationConfig> = {
  'super_admin': () => ({
    role: 'super_admin',
    navigation: superAdminNavigation,
    quickActions: superAdminQuickActions,
    widgets: superAdminWidgets,
    state: {
      activeItem: null,
      expandedGroups: [],
      collapsed: false
    }
  }),
  'admin': () => ({
    role: 'admin',
    navigation: adminNavigation,
    quickActions: adminQuickActions,
    widgets: adminWidgets,
    state: {
      activeItem: null,
      expandedGroups: [],
      collapsed: false
    }
  }),
  'tech_support': () => ({
    role: 'tech_support',
    navigation: techSupportNavigation,
    quickActions: techSupportQuickActions,
    widgets: techSupportWidgets,
    state: {
      activeItem: null,
      expandedGroups: [],
      collapsed: false
    }
  }),
  'agency': () => ({
    role: 'agency',
    navigation: agencyNavigation,
    quickActions: agencyQuickActions,
    widgets: agencyWidgets,
    state: {
      activeItem: null,
      expandedGroups: [],
      collapsed: false
    }
  }),
  'media_buyer': () => ({
    role: 'media_buyer',
    navigation: mediaBuyerNavigation,
    quickActions: mediaBuyerQuickActions,
    widgets: mediaBuyerWidgets,
    state: {
      activeItem: null,
      expandedGroups: [],
      collapsed: false
    }
  })
}

export function useRoleNavigation(role?: UserRole) {
  const authStore = useAuthStore()
  
  // Use provided role or get from auth store
  const currentRole = computed(() => role || authStore.user?.role || 'media_buyer')
  
  // Get navigation configuration for current role
  const navigationConfig = computed(() => {
    const configFactory = navigationConfigs[currentRole.value]
    return configFactory ? configFactory() : navigationConfigs['media_buyer']()
  })
  
  // Filter navigation items based on user permissions
  const filteredNavigation = computed(() => {
    return filterNavigationByPermissions(
      navigationConfig.value.navigation,
      authStore.permissions || []
    )
  })
  
  // Filter quick actions based on user permissions
  const filteredQuickActions = computed(() => {
    return filterQuickActionsByPermissions(
      navigationConfig.value.quickActions,
      authStore.permissions || []
    )
  })
  
  // Filter widgets based on user permissions
  const filteredWidgets = computed(() => {
    return filterWidgetsByPermissions(
      navigationConfig.value.widgets,
      authStore.permissions || []
    )
  })
  
  // Get navigation items as flat list for search
  const flatNavigationItems = computed(() => {
    const items: any[] = []
    
    function flattenGroup(group: NavigationGroup) {
      group.items.forEach(item => {
        items.push({
          ...item,
          groupLabel: group.label,
          groupId: group.id
        })
        
        if (item.children) {
          item.children.forEach(child => {
            items.push({
              ...child,
              groupLabel: group.label,
              groupId: group.id,
              parentLabel: item.label,
              parentId: item.id
            })
          })
        }
      })
    }
    
    filteredNavigation.value.forEach(flattenGroup)
    return items
  })
  
  return {
    // Configuration
    role: currentRole,
    navigationConfig,
    
    // Filtered data
    navigation: filteredNavigation,
    quickActions: filteredQuickActions,
    widgets: filteredWidgets,
    flatNavigationItems,
    
    // Utilities
    hasPermission: (permission: string) => authStore.hasPermission(permission),
    hasAnyPermission: (permissions: string[]) => authStore.hasAnyPermission(permissions),
    canAccessRoute: (route: string) => authStore.canAccessRoute(route)
  }
}

// Helper function to filter navigation by permissions
function filterNavigationByPermissions(
  navigation: NavigationGroup[],
  userPermissions: string[]
): NavigationGroup[] {
  return navigation
    .map(group => {
      // Check group-level permissions
      if (group.permissions && !hasAnyPermission(group.permissions, userPermissions)) {
        return null
      }
      
      // Filter items within the group
      const filteredItems = group.items
        .filter(item => {
          if (item.permissions && !hasAnyPermission(item.permissions, userPermissions)) {
            return false
          }
          return true
        })
        .map(item => {
          // Filter children if they exist
          if (item.children) {
            const filteredChildren = item.children.filter(child => {
              if (child.permissions && !hasAnyPermission(child.permissions, userPermissions)) {
                return false
              }
              return true
            })
            
            return {
              ...item,
              children: filteredChildren.length > 0 ? filteredChildren : undefined
            }
          }
          
          return item
        })
      
      // Only return group if it has visible items
      if (filteredItems.length === 0) {
        return null
      }
      
      return {
        ...group,
        items: filteredItems
      }
    })
    .filter(Boolean) as NavigationGroup[]
}

// Helper function to filter quick actions by permissions
function filterQuickActionsByPermissions(
  quickActions: QuickAction[],
  userPermissions: string[]
): QuickAction[] {
  return quickActions.filter(action => {
    if (action.permissions && !hasAnyPermission(action.permissions, userPermissions)) {
      return false
    }
    return true
  })
}

// Helper function to filter widgets by permissions
function filterWidgetsByPermissions(
  widgets: DashboardWidget[],
  userPermissions: string[]
): DashboardWidget[] {
  return widgets.filter(widget => {
    if (widget.permissions && !hasAnyPermission(widget.permissions, userPermissions)) {
      return false
    }
    return true
  })
}

// Helper function to check if user has any of the required permissions
function hasAnyPermission(requiredPermissions: string[], userPermissions: string[]): boolean {
  if (requiredPermissions.length === 0) return true
  return requiredPermissions.some(permission => userPermissions.includes(permission))
}

// Global navigation utilities
export function useGlobalNavigation() {
  const searchQuery = ref('')
  const searchResults = ref<any[]>([])
  
  const searchNavigation = (query: string, role?: UserRole) => {
    const { flatNavigationItems } = useRoleNavigation(role)
    
    if (!query.trim()) {
      searchResults.value = []
      return
    }
    
    const lowercaseQuery = query.toLowerCase()
    searchResults.value = flatNavigationItems.value.filter(item => 
      item.label.toLowerCase().includes(lowercaseQuery) ||
      item.description?.toLowerCase().includes(lowercaseQuery) ||
      item.groupLabel.toLowerCase().includes(lowercaseQuery)
    )
  }
  
  const clearSearch = () => {
    searchQuery.value = ''
    searchResults.value = []
  }
  
  return {
    searchQuery,
    searchResults,
    searchNavigation,
    clearSearch
  }
}



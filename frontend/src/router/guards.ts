import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { USER_ROLES, canAccessDashboard, getDefaultRoute } from '@/types/roles'
import type { UserRole } from '@/types/auth'

/**
 * Authentication guard - ensures user is authenticated
 */
export const authGuard = (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
) => {
  const authStore = useAuthStore()
  
  if (!authStore.isAuthenticated) {
    // Store the intended destination for redirect after login
    const redirect = to.fullPath !== '/' ? to.fullPath : undefined
    next({
      name: 'Login',
      query: redirect ? { redirect } : undefined
    })
    return
  }
  
  next()
}

/**
 * Guest guard - ensures user is not authenticated (for auth pages)
 */
export const guestGuard = (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
) => {
  const authStore = useAuthStore()
  
  if (authStore.isAuthenticated) {
    // Redirect authenticated users to their default dashboard
    const defaultRoute = authStore.userRole ? getDefaultRoute(authStore.userRole) : '/dashboard'
    next(defaultRoute)
    return
  }
  
  next()
}

/**
 * Role-based access guard - ensures user has required role
 */
export const roleGuard = (requiredRoles: UserRole | UserRole[]) => {
  return (
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    next: NavigationGuardNext
  ) => {
    const authStore = useAuthStore()
    const notificationStore = useNotificationStore()
    
    if (!authStore.isAuthenticated || !authStore.userRole) {
      next({ name: 'Login' })
      return
    }
    
    const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles]
    const hasAccess = roles.includes(authStore.userRole)
    
    if (!hasAccess) {
      notificationStore.error('You do not have permission to access this page')
      next({ name: 'Unauthorized' })
      return
    }
    
    next()
  }
}

/**
 * Dashboard access guard - checks if user can access specific dashboard
 */
export const dashboardGuard = (dashboardRole: UserRole) => {
  return (
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    next: NavigationGuardNext
  ) => {
    const authStore = useAuthStore()
    const notificationStore = useNotificationStore()
    
    if (!authStore.isAuthenticated || !authStore.userRole) {
      next({ name: 'Login' })
      return
    }
    
    const hasAccess = canAccessDashboard(authStore.userRole, dashboardRole)
    
    if (!hasAccess) {
      notificationStore.error('You do not have permission to access this dashboard')
      // Redirect to user's default dashboard
      const defaultRoute = getDefaultRoute(authStore.userRole)
      next(defaultRoute)
      return
    }
    
    next()
  }
}

/**
 * AdSellers employee guard - ensures user is an AdSellers company employee
 */
export const adSellersEmployeeGuard = (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
) => {
  const authStore = useAuthStore()
  const notificationStore = useNotificationStore()
  
  if (!authStore.isAuthenticated || !authStore.userRole) {
    next({ name: 'Login' })
    return
  }
  
  if (!authStore.isAdSellersEmployeeUser) {
    notificationStore.error('This area is restricted to AdSellers employees only')
    next({ name: 'Unauthorized' })
    return
  }
  
  next()
}

/**
 * Admin guard - ensures user is an admin or super admin
 */
export const adminGuard = (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
) => {
  const authStore = useAuthStore()
  const notificationStore = useNotificationStore()
  
  if (!authStore.isAuthenticated || !authStore.userRole) {
    next({ name: 'Login' })
    return
  }
  
  if (!authStore.isAdminUser) {
    notificationStore.error('Administrator access required')
    next({ name: 'Unauthorized' })
    return
  }
  
  next()
}

/**
 * Super Admin guard - ensures user is a super admin
 */
export const superAdminGuard = (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
) => {
  const authStore = useAuthStore()
  const notificationStore = useNotificationStore()
  
  if (!authStore.isAuthenticated || !authStore.userRole) {
    next({ name: 'Login' })
    return
  }
  
  if (!authStore.isSuperAdmin) {
    notificationStore.error('Super Administrator access required')
    next({ name: 'Unauthorized' })
    return
  }
  
  next()
}

/**
 * Permission guard - checks if user has specific permission
 */
export const permissionGuard = (permission: string) => {
  return (
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    next: NavigationGuardNext
  ) => {
    const authStore = useAuthStore()
    const notificationStore = useNotificationStore()
    
    if (!authStore.isAuthenticated || !authStore.userRole) {
      next({ name: 'Login' })
      return
    }
    
    if (!authStore.hasPermission(permission)) {
      notificationStore.error('You do not have the required permissions')
      next({ name: 'Unauthorized' })
      return
    }
    
    next()
  }
}

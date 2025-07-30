// Role constants and utilities for AdSellers frontend
import { UserRole, TeamRole } from './auth'
import { Permission } from '@/composables/useAccessControl'

/**
 * User role constants matching the updated taxonomy
 */
export const USER_ROLES = {
  // AdSellers Company Employee Roles
  SUPER_ADMIN: UserRole.SUPER_ADMIN,
  ADMIN: UserRole.ADMIN,
  TECH_SUPPORT: UserRole.TECH_SUPPORT,
  
  // Customer Roles
  AGENCY: UserRole.AGENCY,        // Formerly Team Owner
  MEDIA_BUYER: UserRole.MEDIA_BUYER  // Formerly Marketer
} as const;

export const TEAM_ROLES = {
  OWNER: TeamRole.OWNER,      // Agency owner
  MANAGER: TeamRole.MANAGER,  // Agency manager
  MEMBER: TeamRole.MEMBER,    // Media buyer
  VIEWER: TeamRole.VIEWER     // Read-only access
} as const;

// Role Groups
export const ADSELLERS_EMPLOYEE_ROLES: UserRole[] = [
  USER_ROLES.SUPER_ADMIN,
  USER_ROLES.ADMIN,
  USER_ROLES.TECH_SUPPORT
];

export const CUSTOMER_ROLES: UserRole[] = [
  USER_ROLES.AGENCY,
  USER_ROLES.MEDIA_BUYER
];

export const ADMIN_ROLES: UserRole[] = [
  USER_ROLES.SUPER_ADMIN,
  USER_ROLES.ADMIN
];

export const MANAGEMENT_ROLES: TeamRole[] = [
  TEAM_ROLES.OWNER,
  TEAM_ROLES.MANAGER
];

// Role Hierarchy (higher number = more permissions)
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  [USER_ROLES.SUPER_ADMIN]: 100,
  [USER_ROLES.ADMIN]: 90,
  [USER_ROLES.TECH_SUPPORT]: 80,
  [USER_ROLES.AGENCY]: 50,
  [USER_ROLES.MEDIA_BUYER]: 40
};

export const TEAM_ROLE_HIERARCHY: Record<TeamRole, number> = {
  [TEAM_ROLES.OWNER]: 100,
  [TEAM_ROLES.MANAGER]: 80,
  [TEAM_ROLES.MEMBER]: 60,
  [TEAM_ROLES.VIEWER]: 20
};

// Role Display Names
export const ROLE_DISPLAY_NAMES: Record<UserRole, string> = {
  [USER_ROLES.SUPER_ADMIN]: 'Super Administrator',
  [USER_ROLES.ADMIN]: 'Administrator',
  [USER_ROLES.TECH_SUPPORT]: 'Technical Support',
  [USER_ROLES.AGENCY]: 'Agency Owner',
  [USER_ROLES.MEDIA_BUYER]: 'Media Buyer'
};

export const TEAM_ROLE_DISPLAY_NAMES: Record<TeamRole, string> = {
  [TEAM_ROLES.OWNER]: 'Agency Owner',
  [TEAM_ROLES.MANAGER]: 'Agency Manager',
  [TEAM_ROLES.MEMBER]: 'Team Member',
  [TEAM_ROLES.VIEWER]: 'Viewer'
};

// Role Descriptions
export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  [USER_ROLES.SUPER_ADMIN]: 'Full system access with all administrative privileges',
  [USER_ROLES.ADMIN]: 'Platform administration and user management',
  [USER_ROLES.TECH_SUPPORT]: 'Technical support and customer assistance',
  [USER_ROLES.AGENCY]: 'Agency management and team oversight',
  [USER_ROLES.MEDIA_BUYER]: 'Campaign creation and media buying operations'
};

// Role Colors for UI
export const ROLE_COLORS: Record<UserRole, string> = {
  [USER_ROLES.SUPER_ADMIN]: '#7c3aed',    // Deep Purple
  [USER_ROLES.ADMIN]: '#4f46e5',          // Indigo
  [USER_ROLES.TECH_SUPPORT]: '#ea580c',   // Orange
  [USER_ROLES.AGENCY]: '#0d9488',         // Teal
  [USER_ROLES.MEDIA_BUYER]: '#e11d48'     // Rose
};

// Dashboard Routes for Each Role
export const ROLE_DASHBOARD_ROUTES: Record<UserRole, string> = {
  [USER_ROLES.SUPER_ADMIN]: '/dashboard/super-admin',
  [USER_ROLES.ADMIN]: '/dashboard/admin',
  [USER_ROLES.TECH_SUPPORT]: '/dashboard/tech-support',
  [USER_ROLES.AGENCY]: '/dashboard/agency',
  [USER_ROLES.MEDIA_BUYER]: '/dashboard/media-buyer'
};

// Role-based permission mappings
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [USER_ROLES.SUPER_ADMIN]: [
    // All permissions for Super Admin
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_ANALYTICS,
    Permission.VIEW_REPORTS,
    Permission.VIEW_CAMPAIGNS,
    Permission.CREATE_CAMPAIGN,
    Permission.EDIT_CAMPAIGN,
    Permission.DELETE_CAMPAIGN,
    Permission.PUBLISH_CAMPAIGN,
    Permission.VIEW_TEAM,
    Permission.INVITE_MEMBER,
    Permission.REMOVE_MEMBER,
    Permission.EDIT_MEMBER_ROLE,
    Permission.VIEW_BILLING,
    Permission.MANAGE_BILLING,
    Permission.VIEW_REVENUE,
    Permission.EXPORT_FINANCIAL_DATA,
    Permission.VIEW_ALL_USERS,
    Permission.MANAGE_USERS,
    Permission.VIEW_SYSTEM_SETTINGS,
    Permission.MANAGE_SYSTEM_SETTINGS,
    Permission.VIEW_SYSTEM_LOGS,
    Permission.VIEW_SUPPORT_QUEUE,
    Permission.MANAGE_SUPPORT_TICKETS,
    Permission.ACCESS_SYSTEM_DIAGNOSTICS,
    Permission.VIEW_CUSTOMER_DATA,
    Permission.ACCESS_AI_FEATURES,
    Permission.MANAGE_AI_SETTINGS,
    Permission.VIEW_AI_ANALYTICS,
    Permission.MANAGE_INTEGRATIONS,
    Permission.VIEW_API_KEYS,
    Permission.MANAGE_WEBHOOKS
  ],
  
  [USER_ROLES.ADMIN]: [
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_ANALYTICS,
    Permission.VIEW_REPORTS,
    Permission.VIEW_CAMPAIGNS,
    Permission.VIEW_TEAM,
    Permission.VIEW_BILLING,
    Permission.VIEW_ALL_USERS,
    Permission.MANAGE_USERS,
    Permission.VIEW_SYSTEM_SETTINGS,
    Permission.VIEW_SYSTEM_LOGS,
    Permission.VIEW_SUPPORT_QUEUE,
    Permission.MANAGE_SUPPORT_TICKETS,
    Permission.VIEW_CUSTOMER_DATA,
    Permission.ACCESS_AI_FEATURES,
    Permission.VIEW_AI_ANALYTICS
  ],
  
  [USER_ROLES.TECH_SUPPORT]: [
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_CAMPAIGNS,
    Permission.VIEW_SUPPORT_QUEUE,
    Permission.MANAGE_SUPPORT_TICKETS,
    Permission.ACCESS_SYSTEM_DIAGNOSTICS,
    Permission.VIEW_CUSTOMER_DATA
  ],
  
  [USER_ROLES.AGENCY]: [
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_ANALYTICS,
    Permission.VIEW_REPORTS,
    Permission.VIEW_CAMPAIGNS,
    Permission.CREATE_CAMPAIGN,
    Permission.EDIT_CAMPAIGN,
    Permission.DELETE_CAMPAIGN,
    Permission.PUBLISH_CAMPAIGN,
    Permission.VIEW_TEAM,
    Permission.INVITE_MEMBER,
    Permission.REMOVE_MEMBER,
    Permission.EDIT_MEMBER_ROLE,
    Permission.VIEW_BILLING,
    Permission.MANAGE_BILLING,
    Permission.VIEW_REVENUE,
    Permission.EXPORT_FINANCIAL_DATA,
    Permission.ACCESS_AI_FEATURES,
    Permission.VIEW_AI_ANALYTICS,
    Permission.MANAGE_INTEGRATIONS
  ],
  
  [USER_ROLES.MEDIA_BUYER]: [
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_ANALYTICS,
    Permission.VIEW_REPORTS,
    Permission.VIEW_CAMPAIGNS,
    Permission.CREATE_CAMPAIGN,
    Permission.EDIT_CAMPAIGN,
    Permission.PUBLISH_CAMPAIGN,
    Permission.ACCESS_AI_FEATURES,
    Permission.VIEW_AI_ANALYTICS,
    Permission.MANAGE_INTEGRATIONS
  ]
}

/**
 * Check if user has permission for specific action
 */
export const hasPermission = (userRole: UserRole, permission: Permission): boolean => {
  const rolePermissions = ROLE_PERMISSIONS[userRole] || []
  return rolePermissions.includes(permission)
}

// Utility Functions
export const isAdSellersEmployee = (role: UserRole): boolean => {
  return ADSELLERS_EMPLOYEE_ROLES.includes(role);
};

export const isCustomer = (role: UserRole): boolean => {
  return CUSTOMER_ROLES.includes(role);
};

export const isAdmin = (role: UserRole): boolean => {
  return ADMIN_ROLES.includes(role);
};

export const hasHigherRole = (userRole: UserRole, requiredRole: UserRole): boolean => {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
};

export const hasHigherTeamRole = (userRole: TeamRole, requiredRole: TeamRole): boolean => {
  return TEAM_ROLE_HIERARCHY[userRole] >= TEAM_ROLE_HIERARCHY[requiredRole];
};

export const canAccessDashboard = (userRole: UserRole, dashboardRole: UserRole): boolean => {
  // Super Admin can access all dashboards
  if (userRole === USER_ROLES.SUPER_ADMIN) return true;
  
  // Admin can access all except Super Admin dashboard
  if (userRole === USER_ROLES.ADMIN && dashboardRole !== USER_ROLES.SUPER_ADMIN) return true;
  
  // Users can only access their own role dashboard
  return userRole === dashboardRole;
};

/**
 * Dashboard item interface
 */
export interface DashboardItem {
  route: string;
  name: string;
  icon: string;
  role: UserRole;
}

/**
 * Get available dashboards for a user role
 */
export const getAvailableDashboards = (userRole: UserRole): DashboardItem[] => {
  const dashboards: DashboardItem[] = [];
  
  // Add user's primary dashboard
  const primaryRoute = getDefaultRoute(userRole);
  if (primaryRoute !== '/dashboard') {
    dashboards.push({
      route: primaryRoute,
      name: getRoleDisplayName(userRole),
      icon: getRoleIcon(userRole),
      role: userRole
    });
  }
  
  // Super Admin can access all dashboards
  if (userRole === USER_ROLES.SUPER_ADMIN) {
    const allRoles = Object.values(USER_ROLES).filter(role => role !== userRole);
    allRoles.forEach(role => {
      const route = getDefaultRoute(role);
      if (route !== '/dashboard') {
        dashboards.push({
          route,
          name: getRoleDisplayName(role),
          icon: getRoleIcon(role),
          role
        });
      }
    });
  }
  
  // Admin can access tech support dashboard
  if (userRole === USER_ROLES.ADMIN) {
    const techSupportRoute = getDefaultRoute(USER_ROLES.TECH_SUPPORT);
    if (techSupportRoute !== '/dashboard') {
      dashboards.push({
        route: techSupportRoute,
        name: getRoleDisplayName(USER_ROLES.TECH_SUPPORT),
        icon: getRoleIcon(USER_ROLES.TECH_SUPPORT),
        role: USER_ROLES.TECH_SUPPORT
      });
    }
  }
  
  return dashboards;
};

export const getDefaultRoute = (userRole: UserRole): string => {
  return ROLE_DASHBOARD_ROUTES[userRole] || '/dashboard';
};

export const getRoleColor = (role: UserRole): string => {
  return ROLE_COLORS[role] || 'gray';
};

export const getRoleIcon = (role: UserRole): string => {
  return 'fas fa-user';
};

export const getRoleDisplayName = (role: UserRole): string => {
  return ROLE_DISPLAY_NAMES[role] || 'Unknown Role';
};

export const getTeamRoleDisplayName = (role: TeamRole): string => {
  return TEAM_ROLE_DISPLAY_NAMES[role] || 'Unknown Role';
};

// Vue composable for role checking
export const useRole = (userRole: UserRole) => {
  return {
    isAdSellersEmployee: isAdSellersEmployee(userRole),
    isCustomer: isCustomer(userRole),
    isAdmin: isAdmin(userRole),
    displayName: getRoleDisplayName(userRole),
    color: getRoleColor(userRole),
    defaultRoute: getDefaultRoute(userRole),
    availableDashboards: getAvailableDashboards(userRole),
    hasPermission: (permission: string) => hasPermission(userRole, permission),
    canAccessDashboard: (dashboardRole: UserRole) => canAccessDashboard(userRole, dashboardRole)
  };
};

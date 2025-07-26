// Role constants and utilities for AdSellers platform
import { UserRoleType, TeamRoleType } from './auth';

// Role Constants
export const USER_ROLES = {
  // AdSellers Company Employee Roles
  SUPER_ADMIN: 'super_admin' as const,
  ADMIN: 'admin' as const,
  TECH_SUPPORT: 'tech_support' as const,
  
  // Customer Roles
  AGENCY: 'agency' as const,           // Previously Team Owner
  MEDIA_BUYER: 'media_buyer' as const  // Previously Marketer
} as const;

export const TEAM_ROLES = {
  OWNER: 'owner' as const,      // Agency owner
  MANAGER: 'manager' as const,  // Agency manager
  MEMBER: 'member' as const,    // Media buyer
  VIEWER: 'viewer' as const     // Read-only access
} as const;

// Role Groups
export const ADSELLERS_EMPLOYEE_ROLES: UserRoleType[] = [
  USER_ROLES.SUPER_ADMIN,
  USER_ROLES.ADMIN,
  USER_ROLES.TECH_SUPPORT
];

export const CUSTOMER_ROLES: UserRoleType[] = [
  USER_ROLES.AGENCY,
  USER_ROLES.MEDIA_BUYER
];

export const ADMIN_ROLES: UserRoleType[] = [
  USER_ROLES.SUPER_ADMIN,
  USER_ROLES.ADMIN
];

export const MANAGEMENT_ROLES: TeamRoleType[] = [
  TEAM_ROLES.OWNER,
  TEAM_ROLES.MANAGER
];

// Role Hierarchy (higher number = more permissions)
export const ROLE_HIERARCHY: Record<UserRoleType, number> = {
  [USER_ROLES.SUPER_ADMIN]: 100,
  [USER_ROLES.ADMIN]: 90,
  [USER_ROLES.TECH_SUPPORT]: 80,
  [USER_ROLES.AGENCY]: 50,
  [USER_ROLES.MEDIA_BUYER]: 40
};

export const TEAM_ROLE_HIERARCHY: Record<TeamRoleType, number> = {
  [TEAM_ROLES.OWNER]: 100,
  [TEAM_ROLES.MANAGER]: 80,
  [TEAM_ROLES.MEMBER]: 60,
  [TEAM_ROLES.VIEWER]: 20
};

// Role Display Names
export const ROLE_DISPLAY_NAMES: Record<UserRoleType, string> = {
  [USER_ROLES.SUPER_ADMIN]: 'Super Administrator',
  [USER_ROLES.ADMIN]: 'Administrator',
  [USER_ROLES.TECH_SUPPORT]: 'Technical Support',
  [USER_ROLES.AGENCY]: 'Agency Owner',
  [USER_ROLES.MEDIA_BUYER]: 'Media Buyer'
};

export const TEAM_ROLE_DISPLAY_NAMES: Record<TeamRoleType, string> = {
  [TEAM_ROLES.OWNER]: 'Agency Owner',
  [TEAM_ROLES.MANAGER]: 'Agency Manager',
  [TEAM_ROLES.MEMBER]: 'Team Member',
  [TEAM_ROLES.VIEWER]: 'Viewer'
};

// Role Descriptions
export const ROLE_DESCRIPTIONS: Record<UserRoleType, string> = {
  [USER_ROLES.SUPER_ADMIN]: 'Full system access with all administrative privileges',
  [USER_ROLES.ADMIN]: 'Platform administration and user management',
  [USER_ROLES.TECH_SUPPORT]: 'Technical support and customer assistance',
  [USER_ROLES.AGENCY]: 'Agency management and team oversight',
  [USER_ROLES.MEDIA_BUYER]: 'Campaign creation and media buying operations'
};

// Utility Functions
export const isAdSellersEmployee = (role: UserRoleType): boolean => {
  return ADSELLERS_EMPLOYEE_ROLES.includes(role);
};

export const isCustomer = (role: UserRoleType): boolean => {
  return CUSTOMER_ROLES.includes(role);
};

export const isAdmin = (role: UserRoleType): boolean => {
  return ADMIN_ROLES.includes(role);
};

export const hasHigherRole = (userRole: UserRoleType, requiredRole: UserRoleType): boolean => {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
};

export const hasHigherTeamRole = (userRole: TeamRoleType, requiredRole: TeamRoleType): boolean => {
  return TEAM_ROLE_HIERARCHY[userRole] >= TEAM_ROLE_HIERARCHY[requiredRole];
};

export const canAccessDashboard = (userRole: UserRoleType, dashboardRole: UserRoleType): boolean => {
  // Super Admin can access all dashboards
  if (userRole === USER_ROLES.SUPER_ADMIN) return true;
  
  // Admin can access all except Super Admin dashboard
  if (userRole === USER_ROLES.ADMIN && dashboardRole !== USER_ROLES.SUPER_ADMIN) return true;
  
  // Users can only access their own role dashboard
  return userRole === dashboardRole;
};

export const getAvailableDashboards = (userRole: UserRoleType): UserRoleType[] => {
  switch (userRole) {
    case USER_ROLES.SUPER_ADMIN:
      return [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT, USER_ROLES.AGENCY, USER_ROLES.MEDIA_BUYER];
    case USER_ROLES.ADMIN:
      return [USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT, USER_ROLES.AGENCY, USER_ROLES.MEDIA_BUYER];
    case USER_ROLES.TECH_SUPPORT:
      return [USER_ROLES.TECH_SUPPORT];
    case USER_ROLES.AGENCY:
      return [USER_ROLES.AGENCY];
    case USER_ROLES.MEDIA_BUYER:
      return [USER_ROLES.MEDIA_BUYER];
    default:
      return [];
  }
};

// Role Migration Helpers (for updating existing data)
export const ROLE_MIGRATION_MAP: Record<string, UserRoleType> = {
  // Old role names to new role names
  'super_admin': USER_ROLES.SUPER_ADMIN,
  'admin': USER_ROLES.ADMIN,
  'user': USER_ROLES.MEDIA_BUYER,  // Default users become media buyers
  'team_owner': USER_ROLES.AGENCY,
  'manager': USER_ROLES.AGENCY,
  'marketer': USER_ROLES.MEDIA_BUYER,
  'member': USER_ROLES.MEDIA_BUYER,
  'viewer': USER_ROLES.MEDIA_BUYER
};

export const migrateRole = (oldRole: string): UserRoleType => {
  return ROLE_MIGRATION_MAP[oldRole] || USER_ROLES.MEDIA_BUYER;
};

// Permission Sets for Each Role
export const ROLE_PERMISSIONS: Record<UserRoleType, string[]> = {
  [USER_ROLES.SUPER_ADMIN]: [
    'system:read', 'system:write', 'system:delete',
    'users:read', 'users:write', 'users:delete',
    'teams:read', 'teams:write', 'teams:delete',
    'campaigns:read', 'campaigns:write', 'campaigns:delete',
    'analytics:read', 'analytics:write',
    'billing:read', 'billing:write',
    'security:read', 'security:write',
    'ai:read', 'ai:write',
    'support:read', 'support:write'
  ],
  [USER_ROLES.ADMIN]: [
    'users:read', 'users:write',
    'teams:read', 'teams:write',
    'campaigns:read', 'campaigns:write',
    'analytics:read', 'analytics:write',
    'billing:read',
    'security:read',
    'ai:read', 'ai:write',
    'support:read', 'support:write'
  ],
  [USER_ROLES.TECH_SUPPORT]: [
    'users:read',
    'teams:read',
    'campaigns:read',
    'analytics:read',
    'billing:read',
    'ai:read',
    'support:read', 'support:write',
    'diagnostics:read', 'diagnostics:write'
  ],
  [USER_ROLES.AGENCY]: [
    'teams:read', 'teams:write',
    'campaigns:read', 'campaigns:write',
    'analytics:read',
    'billing:read', 'billing:write',
    'ai:read', 'ai:write',
    'members:read', 'members:write'
  ],
  [USER_ROLES.MEDIA_BUYER]: [
    'campaigns:read', 'campaigns:write',
    'analytics:read',
    'ai:read', 'ai:write',
    'creatives:read', 'creatives:write'
  ]
};

export const hasPermission = (userRole: UserRoleType, permission: string): boolean => {
  return ROLE_PERMISSIONS[userRole]?.includes(permission) || false;
};

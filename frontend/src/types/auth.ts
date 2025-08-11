// User and Authentication Types
export type UserRoleType = 'super_admin' | 'admin' | 'tech_support' | 'agency' | 'media_buyer';
export type TeamRoleType = 'owner' | 'manager' | 'member' | 'viewer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  teams?: Team[];
  avatar?: string;
  isActive?: boolean;
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  members: TeamMember[];
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  userId: string;
  teamId: string;
  role: TeamRoleType;
  user: User;
  joinedAt: string;
}

export interface AuthResponse {
  user?: User;
  accessToken?: string;
  refreshToken?: string;
  expiresIn?: number;
  success?: boolean;
  message?: string;
  requiresTwoFactor?: boolean;
  tempToken?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  twoFactorCode?: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  invitationToken?: string;
}

export interface RolePermissions {
  role: UserRoleType;
  permissions: string[];
  dashboards: UserRoleType[];
}

// Permission constants
export const PERMISSIONS = {
  // User management
  USER_CREATE: 'user:create',
  USER_READ: 'user:read',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',
  
  // Team management
  TEAM_CREATE: 'team:create',
  TEAM_READ: 'team:read',
  TEAM_UPDATE: 'team:update',
  TEAM_DELETE: 'team:delete',
  
  // Campaign management
  CAMPAIGN_CREATE: 'campaign:create',
  CAMPAIGN_READ: 'campaign:read',
  CAMPAIGN_UPDATE: 'campaign:update',
  CAMPAIGN_DELETE: 'campaign:delete',
  
  // Analytics
  ANALYTICS_READ: 'analytics:read',
  ANALYTICS_EXPORT: 'analytics:export',
  
  // System administration
  SYSTEM_READ: 'system:read',
  SYSTEM_UPDATE: 'system:update',
  
  // Support
  SUPPORT_READ: 'support:read',
  SUPPORT_UPDATE: 'support:update',
  
  // Billing
  BILLING_READ: 'billing:read',
  BILLING_UPDATE: 'billing:update',
  
  // Audit
  AUDIT_READ: 'audit:read',
  AUDIT_UPDATE: 'audit:update',
} as const;

// Role-based permissions mapping
export const ROLE_PERMISSIONS: Record<UserRoleType, string[]> = {
  super_admin: Object.values(PERMISSIONS),
  admin: [
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_UPDATE,
    PERMISSIONS.USER_DELETE,
    PERMISSIONS.TEAM_CREATE,
    PERMISSIONS.TEAM_READ,
    PERMISSIONS.TEAM_UPDATE,
    PERMISSIONS.TEAM_DELETE,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.ANALYTICS_EXPORT,
    PERMISSIONS.SYSTEM_READ,
  ],
  tech_support: [
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_UPDATE,
    PERMISSIONS.TEAM_CREATE,
    PERMISSIONS.TEAM_READ,
    PERMISSIONS.TEAM_UPDATE,
    PERMISSIONS.CAMPAIGN_READ,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.SUPPORT_READ,
    PERMISSIONS.SUPPORT_UPDATE,
    PERMISSIONS.SYSTEM_READ,
  ],
  agency: [
    PERMISSIONS.TEAM_CREATE,
    PERMISSIONS.TEAM_READ,
    PERMISSIONS.TEAM_UPDATE,
    PERMISSIONS.CAMPAIGN_CREATE,
    PERMISSIONS.CAMPAIGN_READ,
    PERMISSIONS.CAMPAIGN_UPDATE,
    PERMISSIONS.CAMPAIGN_DELETE,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.ANALYTICS_EXPORT,
    PERMISSIONS.BILLING_READ,
    PERMISSIONS.BILLING_UPDATE,
  ],
  media_buyer: [
    PERMISSIONS.CAMPAIGN_CREATE,
    PERMISSIONS.CAMPAIGN_READ,
    PERMISSIONS.CAMPAIGN_UPDATE,
    PERMISSIONS.ANALYTICS_READ,
  ],
};

// Available dashboards for each role
export const ROLE_DASHBOARDS: Record<UserRoleType, UserRoleType[]> = {
  super_admin: ['super_admin', 'admin', 'tech_support', 'agency', 'media_buyer'],
  admin: ['admin', 'tech_support'],
  tech_support: ['tech_support'],
  agency: ['agency'],
  media_buyer: ['media_buyer'],
};

// Helper functions
export const hasPermission = (userRole: UserRoleType, permission: string): boolean => {
  return ROLE_PERMISSIONS[userRole]?.includes(permission) ?? false;
};

export const canAccessDashboard = (userRole: UserRoleType, targetDashboard: UserRoleType): boolean => {
  return ROLE_DASHBOARDS[userRole]?.includes(targetDashboard) ?? false;
};

export const getUserPermissions = (userRole: UserRoleType): string[] => {
  return ROLE_PERMISSIONS[userRole] || [];
};

export const getAllowedDashboards = (userRole: UserRoleType): UserRoleType[] => {
  return ROLE_DASHBOARDS[userRole] || [];
};
import { Request } from 'express';

// Role type definitions
export type UserRoleType = 
  // AdSellers Company Employee Roles
  | 'super_admin'
  | 'admin' 
  | 'tech_support'
  // Customer Roles
  | 'agency'           // Previously Team Owner
  | 'media_buyer';     // Previously Marketer

export type TeamRoleType = 
  | 'owner'      // Agency owner
  | 'manager'    // Agency manager
  | 'member'     // Media buyer
  | 'viewer';    // Read-only access

// Authentication types and interfaces
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  emailVerified?: Date;
  twoFactorEnabled: boolean;
  primaryRole: UserRoleType;
  userRoles: UserRole[];
  teamMemberships: TeamMembership[];
  currentTeamId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Role {
  id: string;
  name: string;
  permissions: Permission[];
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
}

export interface UserRole {
  id: string;
  userId: string;
  roleId: string;
  role: Role;
  assignedAt: Date;
}

export interface TeamMembership {
  id: string;
  teamId: string;
  userId: string;
  role: TeamRoleType;
  permissions: string[];
  joinedAt: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
  twoFactorCode?: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  acceptTerms: boolean;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  accessToken?: string;
  refreshToken?: string;
  expiresIn?: number;
  requiresTwoFactor?: boolean;
}

export interface JwtPayload {
  userId: string;
  email: string;
  roles: string[];
  teamIds: string[];
  iat: number;
  exp: number;
}

export interface SocialAuthProfile {
  provider: 'facebook' | 'google' | 'linkedin' | 'twitter';
  providerId: string;
  email: string;
  name: string;
  avatar?: string;
  accessToken: string;
  refreshToken?: string;
}

export interface TwoFactorSetup {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  password: string;
  passwordConfirmation: string;
}

// Middleware types
export interface AuthenticatedRequest extends Request {
  user?: User;
  token?: string;
  session?: any;
}

// Session types
export interface UserSession {
  userId: string;
  sessionId: string;
  deviceInfo: {
    userAgent: string;
    ip: string;
    device: string;
    browser: string;
    os: string;
  };
  createdAt: Date;
  lastActivity: Date;
  expiresAt: Date;
}

// OAuth provider configurations
export interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  callbackURL: string;
  scope: string[];
}

export interface OAuthProviders {
  facebook: OAuthConfig;
  google: OAuthConfig;
  linkedin: OAuthConfig;
  twitter: OAuthConfig;
}

// Rate limiting types
export interface RateLimitConfig {
  windowMs: number;
  maxAttempts: number;
  blockDuration: number;
  skipSuccessfulRequests: boolean;
}

// Error types
export interface AuthError extends Error {
  code: string;
  statusCode: number;
  details?: any;
}

export enum AuthErrorCodes {
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  EMAIL_NOT_VERIFIED = 'EMAIL_NOT_VERIFIED',
  ACCOUNT_LOCKED = 'ACCOUNT_LOCKED',
  TWO_FACTOR_REQUIRED = 'TWO_FACTOR_REQUIRED',
  INVALID_TWO_FACTOR = 'INVALID_TWO_FACTOR',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  TOKEN_INVALID = 'TOKEN_INVALID',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
}

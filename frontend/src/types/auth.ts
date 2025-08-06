// User types
export interface User {
  id: string
  email: string
  username?: string
  firstName: string
  lastName: string
  avatar?: string
  primaryRole: UserRole
  permissions: string[]
  emailVerified: boolean
  emailVerifiedAt?: Date
  twoFactorEnabled: boolean
  twoFactorSecret?: string
  phone?: string
  phoneVerified: boolean
  timezone?: string
  locale?: string
  lastLoginAt?: Date
  lastLoginIp?: string
  isActive: boolean
  teamId?: string
  team?: Team
  createdAt: Date
  updatedAt: Date
}

export interface Team {
  id: string
  name: string
  slug: string
  description?: string
  logo?: string
  plan: TeamPlan
  ownerId: string
  settings: TeamSettings
  memberCount: number
  createdAt: Date
  updatedAt: Date
}

export interface TeamSettings {
  allowInvites: boolean
  requireApproval: boolean
  defaultRole: TeamRole
  features: string[]
}

// Enums
export enum UserRole {
  // AdSellers Company Employee Roles
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin', 
  TECH_SUPPORT = 'tech_support',
  
  // Customer Roles
  AGENCY = 'agency',           // Previously Team Owner
  MEDIA_BUYER = 'media_buyer'  // Previously Marketer
}

export enum TeamRole {
  OWNER = 'owner',      // Agency owner
  MANAGER = 'manager',  // Agency manager
  MEMBER = 'member',    // Media buyer
  VIEWER = 'viewer'     // Read-only access
}

export enum TeamPlan {
  FREE = 'free',
  STARTER = 'starter',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise'
}

export enum TwoFactorMethod {
  TOTP = 'totp',
  SMS = 'sms',
  EMAIL = 'email'
}

// Authentication request types
export interface LoginRequest {
  email: string
  password: string
  remember?: boolean
  twoFactorCode?: string
  twoFactorMethod?: TwoFactorMethod
}

export interface RegisterRequest {
  email: string
  password: string
  passwordConfirmation: string
  firstName: string
  lastName: string
  username?: string
  phone?: string
  timezone?: string
  locale?: string
  agreeToTerms: boolean
  subscribeToNewsletter?: boolean
  teamInviteToken?: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  token: string
  password: string
  passwordConfirmation: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
  passwordConfirmation: string
}

export interface UpdateProfileRequest {
  firstName?: string
  lastName?: string
  username?: string
  phone?: string
  timezone?: string
  locale?: string
  avatar?: string
}

// Authentication response types
export interface AuthResponse {
  success: boolean
  message?: string
  user?: User
  accessToken?: string
  refreshToken?: string
  requiresTwoFactor?: boolean
  twoFactorMethods?: TwoFactorMethod[]
  expiresIn?: number
}

export interface SocialAuthResponse extends AuthResponse {
  provider: string
  isNewUser: boolean
}

export interface TwoFactorSetupResponse {
  secret: string
  qrCode: string
  backupCodes: string[]
  manualEntryKey: string
}

export interface TwoFactorVerifyRequest {
  code: string
  method: TwoFactorMethod
}

export interface TwoFactorStatusResponse {
  enabled: boolean
  methods: TwoFactorMethod[]
  backupCodesCount: number
}

// Social authentication types
export interface SocialAccount {
  id: string
  provider: string
  providerId: string
  email: string
  name: string
  avatar?: string
  linkedAt: Date
}

export interface SocialAuthUrlResponse {
  url: string
  state: string
}

// Session types
export interface UserSession {
  id: string
  device: string
  browser: string
  os: string
  ip: string
  location: string
  current: boolean
  lastActive: Date
  createdAt: Date
}

// Security types
export interface SecurityLogEntry {
  id: string
  action: string
  description: string
  ip: string
  userAgent: string
  location: string
  success: boolean
  metadata?: Record<string, any>
  timestamp: Date
}

export interface ApiKey {
  id: string
  name: string
  key: string
  permissions: string[]
  lastUsed?: Date
  createdAt: Date
  expiresAt?: Date
}

export interface CreateApiKeyRequest {
  name: string
  permissions: string[]
  expiresAt?: Date
}

// Validation types
export interface ValidationError {
  field: string
  message: string
  code: string
}

export interface ValidationResponse {
  valid: boolean
  errors: ValidationError[]
}

export interface PasswordStrengthResponse {
  score: number
  feedback: string[]
  isValid: boolean
  requirements: {
    minLength: boolean
    hasUppercase: boolean
    hasLowercase: boolean
    hasNumbers: boolean
    hasSymbols: boolean
  }
}

// Permission types
export interface Permission {
  id: string
  name: string
  description: string
  resource: string
  action: string
}

export interface Role {
  id: string
  name: string
  description: string
  permissions: Permission[]
  isSystem: boolean
}

// Team invitation types
export interface TeamInvitation {
  id: string
  email: string
  role: TeamRole
  status: InvitationStatus
  invitedBy: User
  team: Team
  token: string
  expiresAt: Date
  createdAt: Date
}

export enum InvitationStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled'
}

export interface SendInvitationRequest {
  email: string
  role: TeamRole
  message?: string
}

// Notification preferences
export interface NotificationPreferences {
  email: {
    security: boolean
    marketing: boolean
    product: boolean
    social: boolean
  }
  push: {
    security: boolean
    mentions: boolean
    comments: boolean
    updates: boolean
  }
  sms: {
    security: boolean
    alerts: boolean
  }
}

// Auth guard types
export interface RouteAuthMeta {
  requiresAuth?: boolean
  requiresGuest?: boolean
  requiresVerification?: boolean
  requiresRole?: UserRole | UserRole[]
  requiresPermission?: string | string[]
  requiresTeam?: boolean
  requiresTeamRole?: TeamRole | TeamRole[]
}

// Form types
export interface LoginFormData {
  email: string
  password: string
  remember: boolean
}

export interface RegisterFormData {
  email: string
  password: string
  passwordConfirmation: string
  firstName: string
  lastName: string
  username: string
  phone: string
  agreeToTerms: boolean
  subscribeToNewsletter: boolean
}

export interface ProfileFormData {
  firstName: string
  lastName: string
  username: string
  email: string
  phone: string
  timezone: string
  locale: string
}

// OAuth provider types
export type OAuthProvider = 'facebook' | 'google' | 'linkedin' | 'twitter'

export interface OAuthConfig {
  clientId: string
  redirectUri: string
  scope: string[]
}

// Error types
export interface AuthError {
  code: string
  message: string
  field?: string
  details?: Record<string, any>
}

export interface ApiErrorResponse {
  success: false
  message: string
  errors?: ValidationError[]
  code?: string
  details?: Record<string, any>
}

// Utility types
export type AuthState = 'loading' | 'authenticated' | 'unauthenticated' | 'error'

export interface AuthContext {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (credentials: LoginRequest) => Promise<void>
  register: (userData: RegisterRequest) => Promise<void>
  logout: () => Promise<void>
  refreshToken: () => Promise<boolean>
  checkAuth: () => Promise<boolean>
}



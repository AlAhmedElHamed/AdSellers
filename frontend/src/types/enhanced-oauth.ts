/**
 * Enhanced OAuth TypeScript Interfaces
 * Defines types for advanced OAuth flows with rate limiting and error recovery
 */

export interface OAuthProvider {
  name: 'meta' | 'tiktok' | 'snapchat' | 'google' | 'linkedin'
  displayName: string
  iconUrl: string
  scopes: string[]
  authUrl: string
  tokenUrl: string
  revokeUrl?: string
  userInfoUrl?: string
  rateLimits: {
    requestsPerHour: number
    requestsPerDay: number
    burstLimit: number
  }
  features: {
    pkceSupported: boolean
    refreshTokenRotation: boolean
    scopeIncremental: boolean
    multiAccountSupport: boolean
  }
}

export interface OAuthConfig {
  scopes: string[]
  redirectUri: string
  pkceEnabled?: boolean
  multiAccountSupport?: boolean
  enhancedSecurity?: boolean
  sessionTimeout?: number
  autoRefresh?: boolean
  rateLimitStrategy?: 'AGGRESSIVE' | 'CONSERVATIVE' | 'ADAPTIVE'
}

export interface OAuthSession {
  provider: string
  state: string
  codeVerifier?: string
  timestamp: number
  expiresAt: number
  userId?: string
  sessionId: string
  ipAddress?: string
  userAgent?: string
}

export interface TokenRefreshResult {
  accessToken?: string
  refreshToken?: string
  expiresIn?: number
  tokenType?: string
  scope?: string[]
  success: boolean
  error?: string
  reauthorizationUrl?: string
  requiresUserAction?: boolean
  isBackupCredentials?: boolean
  retryAfter?: number
}

export interface RateLimitInfo {
  isLimited: boolean
  resetTime: number
  remainingRequests: number
  limitWindow: number
  burstTokens?: number
  lastRequestTime?: number
  adaptiveDelay?: number
}

export type ErrorRecoveryStrategy = 
  | 'RETRY_WITH_BACKOFF'
  | 'REFRESH_REFRESH_TOKEN'
  | 'REAUTHORIZE_ACCOUNT'
  | 'FALLBACK_TO_BACKUP'
  | 'CIRCUIT_BREAKER'
  | 'GRACEFUL_DEGRADATION'

export interface MultiAccountConfig {
  maxAccounts: number
  accountPriority: Record<string, number>
  loadBalancing: 'ROUND_ROBIN' | 'LEAST_USED' | 'PERFORMANCE_BASED'
  failoverEnabled: boolean
  healthCheckInterval: number
}

export interface OAuthErrorContext {
  errorType: string
  provider: string
  accountId?: string
  timestamp: number
  originalError: any
  recoveryAttempts: number
  lastRecoveryStrategy?: ErrorRecoveryStrategy
  userNotified: boolean
}

export interface EnhancedOAuthMetrics {
  totalRequests: number
  successfulRequests: number
  failedRequests: number
  rateLimitHits: number
  averageResponseTime: number
  tokenRefreshCount: number
  errorRecoverySuccessRate: number
  lastUpdated: string
}

export interface OAuthHealthCheck {
  provider: string
  accountId: string
  status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY' | 'UNKNOWN'
  lastCheck: string
  responseTime: number
  errorRate: number
  rateLimitStatus: RateLimitInfo
  tokenExpiry: string
  issues: string[]
  recommendations: string[]
}

export interface CircuitBreakerConfig {
  failureThreshold: number
  recoveryTimeout: number
  monitoringWindow: number
  halfOpenMaxCalls: number
  enabled: boolean
}

export interface AdaptiveRateLimiting {
  enabled: boolean
  baseDelay: number
  maxDelay: number
  backoffMultiplier: number
  successThreshold: number
  failureThreshold: number
  adaptationRate: number
  currentDelay: number
  recentSuccesses: number
  recentFailures: number
}

export interface OAuthSecurityConfig {
  stateEncryption: boolean
  pkceRequired: boolean
  sessionBinding: boolean
  ipValidation: boolean
  userAgentValidation: boolean
  tokenEncryption: boolean
  auditLogging: boolean
  suspiciousActivityDetection: boolean
}

export interface TokenStorage {
  accessToken: string
  refreshToken: string
  expiresAt: number
  scope: string[]
  tokenType: string
  provider: string
  accountId: string
  encrypted: boolean
  lastRefresh: string
  refreshCount: number
}

export interface OAuthAnalytics {
  authFlowCompletionRate: number
  averageAuthTime: number
  tokenRefreshFrequency: number
  errorDistribution: Record<string, number>
  providerPerformance: Record<string, {
    successRate: number
    averageLatency: number
    errorRate: number
  }>
  userExperienceMetrics: {
    authFlowAbandonmentRate: number
    reauthorizationFrequency: number
    userSatisfactionScore: number
  }
}

export interface OAuthNotificationConfig {
  channels: ('email' | 'sms' | 'push' | 'webhook')[]
  events: {
    authSuccess: boolean
    authFailure: boolean
    tokenExpiry: boolean
    rateLimitHit: boolean
    securityAlert: boolean
    reauthorizationRequired: boolean
  }
  thresholds: {
    errorRate: number
    responseTime: number
    failureCount: number
  }
  escalation: {
    enabled: boolean
    levels: Array<{
      threshold: number
      recipients: string[]
      channels: string[]
    }>
  }
}

export interface OAuthAuditLog {
  id: string
  timestamp: string
  provider: string
  accountId?: string
  action: 'AUTH_INIT' | 'AUTH_COMPLETE' | 'TOKEN_REFRESH' | 'TOKEN_REVOKE' | 'ERROR_RECOVERY'
  status: 'SUCCESS' | 'FAILURE' | 'PARTIAL'
  details: {
    ipAddress: string
    userAgent: string
    sessionId: string
    errorCode?: string
    errorMessage?: string
    recoveryStrategy?: ErrorRecoveryStrategy
  }
  metadata: Record<string, any>
}

export interface OAuthBatchOperation {
  operationType: 'TOKEN_REFRESH' | 'HEALTH_CHECK' | 'RATE_LIMIT_CHECK'
  accounts: Array<{
    provider: string
    accountId: string
    priority: number
  }>
  batchSize: number
  concurrency: number
  timeout: number
  retryPolicy: {
    maxRetries: number
    backoffStrategy: 'LINEAR' | 'EXPONENTIAL' | 'FIXED'
    baseDelay: number
  }
}

export interface OAuthPerformanceOptimization {
  connectionPooling: {
    enabled: boolean
    maxConnections: number
    idleTimeout: number
    connectionTimeout: number
  }
  caching: {
    enabled: boolean
    tokenCacheTtl: number
    metadataCacheTtl: number
    rateLimitCacheTtl: number
  }
  compression: {
    enabled: boolean
    algorithm: 'gzip' | 'brotli' | 'deflate'
    threshold: number
  }
  requestOptimization: {
    keepAlive: boolean
    pipelining: boolean
    batchRequests: boolean
    requestCoalescing: boolean
  }
}



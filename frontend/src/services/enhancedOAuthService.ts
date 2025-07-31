import { api } from './api'
import type {
  OAuthProvider,
  OAuthConfig,
  TokenRefreshResult,
  RateLimitInfo,
  ErrorRecoveryStrategy,
  OAuthSession
} from '../types/enhanced-oauth'

/**
 * Enhanced OAuth Service
 * Provides advanced OAuth flows with intelligent rate limiting,
 * error recovery, and multi-account management
 */
export class EnhancedOAuthService {
  private rateLimitInfo: Map<string, RateLimitInfo> = new Map()
  private retryQueues: Map<string, Array<() => Promise<any>>> = new Map()
  private refreshTokens: Map<string, string> = new Map()

  /**
   * Initialize OAuth flow with enhanced configuration
   */
  async initializeOAuth(provider: OAuthProvider, config: OAuthConfig): Promise<{
    authUrl: string
    state: string
    codeVerifier?: string
    sessionId: string
  }> {
    try {
      const response = await api.post('/auth/oauth/initialize', {
        provider: provider.name,
        scopes: config.scopes,
        redirect_uri: config.redirectUri,
        enhanced_security: true,
        pkce_enabled: config.pkceEnabled || true,
        state_encryption: true,
        session_binding: true,
        multi_account_support: config.multiAccountSupport || false
      })

      // Store session information for security validation
      const sessionId = `${provider.name}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      this.storeOAuthSession(sessionId, {
        sessionId,
        provider: provider.name,
        state: response.data.state,
        codeVerifier: response.data.codeVerifier,
        timestamp: Date.now(),
        expiresAt: Date.now() + (10 * 60 * 1000) // 10 minutes
      })

      return response.data
    } catch (error) {
      console.error('Failed to initialize OAuth:', error)
      throw this.enhanceError(error, 'OAUTH_INIT_FAILED')
    }
  }

  /**
   * Complete OAuth flow with enhanced validation
   */
  async completeOAuth(provider: string, authCode: string, state: string, sessionId: string): Promise<{
    accessToken: string
    refreshToken: string
    expiresIn: number
    tokenType: string
    scope: string[]
    accountInfo: any
  }> {
    try {
      // Validate session and state
      const session = this.getOAuthSession(sessionId)
      if (!session || session.state !== state || session.expiresAt < Date.now()) {
        throw new Error('Invalid or expired OAuth session')
      }

      const response = await api.post('/auth/oauth/complete', {
        provider,
        auth_code: authCode,
        state,
        session_id: sessionId,
        code_verifier: session.codeVerifier,
        validate_state: true,
        enhanced_validation: true
      })

      // Store refresh token securely
      if (response.data.refreshToken) {
        this.refreshTokens.set(`${provider}_${response.data.accountInfo.id}`, response.data.refreshToken)
      }

      // Initialize rate limiting for this account
      this.initializeRateLimit(provider, response.data.accountInfo.id)

      // Clean up session
      this.removeOAuthSession(sessionId)

      return response.data
    } catch (error) {
      console.error('Failed to complete OAuth:', error)
      throw this.enhanceError(error, 'OAUTH_COMPLETION_FAILED')
    }
  }

  /**
   * Refresh access token with intelligent retry logic
   */
  async refreshAccessToken(provider: string, accountId: string, currentRefreshToken?: string): Promise<TokenRefreshResult> {
    const tokenKey = `${provider}_${accountId}`
    const refreshToken = currentRefreshToken || this.refreshTokens.get(tokenKey)

    if (!refreshToken) {
      throw new Error('No refresh token available')
    }

    try {
      const response = await this.executeWithRateLimit(provider, accountId, async () => {
        return api.post('/auth/oauth/refresh', {
          provider,
          account_id: accountId,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
          enhanced_security: true
        })
      })

      // Update stored refresh token if a new one is provided
      if (response.data.refreshToken) {
        this.refreshTokens.set(tokenKey, response.data.refreshToken)
      }

      return {
        accessToken: response.data.accessToken,
        refreshToken: response.data.refreshToken,
        expiresIn: response.data.expiresIn,
        tokenType: response.data.tokenType,
        scope: response.data.scope,
        success: true
      }
    } catch (error) {
      console.error('Failed to refresh token:', error)
      
      // Implement error recovery strategy
      const recoveryResult = await this.executeErrorRecovery(provider, accountId, error)
      if (recoveryResult.success) {
        return recoveryResult
      }

      throw this.enhanceError(error, 'TOKEN_REFRESH_FAILED')
    }
  }

  /**
   * Execute API call with intelligent rate limiting
   */
  async executeWithRateLimit<T>(
    provider: string, 
    accountId: string, 
    apiCall: () => Promise<T>
  ): Promise<T> {
    const rateLimitKey = `${provider}_${accountId}`
    const rateLimitInfo = this.rateLimitInfo.get(rateLimitKey)

    // Check if we're currently rate limited
    if (rateLimitInfo && rateLimitInfo.isLimited && rateLimitInfo.resetTime > Date.now()) {
      const waitTime = rateLimitInfo.resetTime - Date.now()
      console.log(`Rate limited for ${provider}:${accountId}, waiting ${waitTime}ms`)
      
      // Add to retry queue
      return new Promise((resolve, reject) => {
        const retryQueue = this.retryQueues.get(rateLimitKey) || []
        retryQueue.push(async () => {
          try {
            const result = await apiCall()
            resolve(result)
          } catch (error) {
            reject(error)
          }
        })
        this.retryQueues.set(rateLimitKey, retryQueue)
        
        // Schedule retry after rate limit reset
        setTimeout(() => {
          this.processRetryQueue(rateLimitKey)
        }, waitTime)
      })
    }

    try {
      const result = await apiCall()
      
      // Update rate limit info from response headers
      this.updateRateLimitInfo(rateLimitKey, result)
      
      return result
    } catch (error: any) {
      // Handle rate limit errors
      if (error.response?.status === 429) {
        await this.handleRateLimitError(rateLimitKey, error)
        
        // Retry after rate limit period
        return this.executeWithRateLimit(provider, accountId, apiCall)
      }
      
      throw error
    }
  }

  /**
   * Implement error recovery strategies
   */
  private async executeErrorRecovery(
    provider: string, 
    accountId: string, 
    error: any
  ): Promise<TokenRefreshResult> {
    const strategies: ErrorRecoveryStrategy[] = [
      'RETRY_WITH_BACKOFF',
      'REFRESH_REFRESH_TOKEN',
      'REAUTHORIZE_ACCOUNT',
      'FALLBACK_TO_BACKUP'
    ]

    for (const strategy of strategies) {
      try {
        const result = await this.applyRecoveryStrategy(strategy, provider, accountId, error)
        if (result.success) {
          return result
        }
      } catch (recoveryError) {
        console.warn(`Recovery strategy ${strategy} failed:`, recoveryError)
      }
    }

    return { success: false, error: 'All recovery strategies failed' }
  }

  /**
   * Apply specific error recovery strategy
   */
  private async applyRecoveryStrategy(
    strategy: ErrorRecoveryStrategy,
    provider: string,
    accountId: string,
    originalError: any
  ): Promise<TokenRefreshResult> {
    switch (strategy) {
      case 'RETRY_WITH_BACKOFF':
        return this.retryWithExponentialBackoff(provider, accountId, originalError)
      
      case 'REFRESH_REFRESH_TOKEN':
        return this.refreshRefreshToken(provider, accountId)
      
      case 'REAUTHORIZE_ACCOUNT':
        return this.triggerReauthorization(provider, accountId)
      
      case 'FALLBACK_TO_BACKUP':
        return this.fallbackToBackupCredentials(provider, accountId)
      
      default:
        throw new Error(`Unknown recovery strategy: ${strategy}`)
    }
  }

  /**
   * Retry with exponential backoff
   */
  private async retryWithExponentialBackoff(
    provider: string,
    accountId: string,
    _originalError: any,
    maxRetries: number = 3
  ): Promise<TokenRefreshResult> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      const backoffTime = Math.min(1000 * Math.pow(2, attempt - 1), 30000) // Max 30 seconds
      
      await new Promise(resolve => setTimeout(resolve, backoffTime))
      
      try {
        const tokenKey = `${provider}_${accountId}`
        const refreshToken = this.refreshTokens.get(tokenKey)
        
        if (!refreshToken) {
          throw new Error('No refresh token available for retry')
        }

        const response = await api.post('/auth/oauth/refresh', {
          provider,
          account_id: accountId,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
          retry_attempt: attempt
        })

        return {
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken,
          expiresIn: response.data.expiresIn,
          tokenType: response.data.tokenType,
          scope: response.data.scope,
          success: true
        }
      } catch (retryError) {
        if (attempt === maxRetries) {
          throw retryError
        }
      }
    }

    return { success: false, error: 'Max retries exceeded' }
  }

  /**
   * Refresh the refresh token itself
   */
  private async refreshRefreshToken(provider: string, accountId: string): Promise<TokenRefreshResult> {
    try {
      const response = await api.post('/auth/oauth/refresh-refresh-token', {
        provider,
        account_id: accountId,
        enhanced_security: true
      })

      const tokenKey = `${provider}_${accountId}`
      this.refreshTokens.set(tokenKey, response.data.refreshToken)

      return {
        accessToken: response.data.accessToken,
        refreshToken: response.data.refreshToken,
        expiresIn: response.data.expiresIn,
        tokenType: response.data.tokenType,
        scope: response.data.scope,
        success: true
      }
    } catch (error) {
      return { success: false, error: 'Failed to refresh refresh token' }
    }
  }

  /**
   * Trigger account reauthorization
   */
  private async triggerReauthorization(provider: string, accountId: string): Promise<TokenRefreshResult> {
    try {
      // Notify user that reauthorization is needed
      const response = await api.post('/auth/oauth/reauthorization-required', {
        provider,
        account_id: accountId,
        reason: 'TOKEN_REFRESH_FAILED'
      })

      // This will typically trigger a UI flow for the user to reauthorize
      return {
        success: false,
        error: 'Reauthorization required',
        reauthorizationUrl: response.data.reauthorizationUrl,
        requiresUserAction: true
      }
    } catch (error) {
      return { success: false, error: 'Failed to trigger reauthorization' }
    }
  }

  /**
   * Fallback to backup credentials
   */
  private async fallbackToBackupCredentials(provider: string, accountId: string): Promise<TokenRefreshResult> {
    try {
      const response = await api.post('/auth/oauth/fallback-credentials', {
        provider,
        account_id: accountId
      })

      if (response.data.backupAvailable) {
        return {
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken,
          expiresIn: response.data.expiresIn,
          tokenType: response.data.tokenType,
          scope: response.data.scope,
          success: true,
          isBackupCredentials: true
        }
      }

      return { success: false, error: 'No backup credentials available' }
    } catch (error) {
      return { success: false, error: 'Failed to access backup credentials' }
    }
  }

  /**
   * Handle rate limit errors with intelligent backoff
   */
  private async handleRateLimitError(rateLimitKey: string, error: any): Promise<void> {
    const retryAfter = error.response?.headers['retry-after'] || 
                      error.response?.headers['x-ratelimit-reset'] ||
                      60 // Default to 60 seconds

    const resetTime = Date.now() + (parseInt(retryAfter) * 1000)
    
    this.rateLimitInfo.set(rateLimitKey, {
      isLimited: true,
      resetTime,
      remainingRequests: 0,
      limitWindow: parseInt(retryAfter)
    })

    console.warn(`Rate limit hit for ${rateLimitKey}, reset at ${new Date(resetTime)}`)
  }

  /**
   * Update rate limit information from API response
   */
  private updateRateLimitInfo(rateLimitKey: string, response: any): void {
    const headers = response.headers || {}
    const remaining = parseInt(headers['x-ratelimit-remaining'] || '100')
    const resetTime = parseInt(headers['x-ratelimit-reset'] || '0') * 1000
    const limitWindow = parseInt(headers['x-ratelimit-window'] || '3600')

    this.rateLimitInfo.set(rateLimitKey, {
      isLimited: remaining <= 0,
      resetTime: resetTime || Date.now() + (limitWindow * 1000),
      remainingRequests: remaining,
      limitWindow
    })
  }

  /**
   * Process retry queue after rate limit reset
   */
  private async processRetryQueue(rateLimitKey: string): Promise<void> {
    const retryQueue = this.retryQueues.get(rateLimitKey) || []
    this.retryQueues.delete(rateLimitKey)

    // Reset rate limit status
    const rateLimitInfo = this.rateLimitInfo.get(rateLimitKey)
    if (rateLimitInfo) {
      rateLimitInfo.isLimited = false
      rateLimitInfo.remainingRequests = 100 // Reset to default
    }

    // Process queued requests with staggered execution
    for (let i = 0; i < retryQueue.length; i++) {
      setTimeout(async () => {
        try {
          await retryQueue[i]()
        } catch (error) {
          console.error('Failed to execute queued request:', error)
        }
      }, i * 100) // Stagger by 100ms to avoid immediate rate limiting
    }
  }

  /**
   * Initialize rate limiting for a new account
   */
  private initializeRateLimit(provider: string, accountId: string): void {
    const rateLimitKey = `${provider}_${accountId}`
    this.rateLimitInfo.set(rateLimitKey, {
      isLimited: false,
      resetTime: 0,
      remainingRequests: 100,
      limitWindow: 3600
    })
  }

  /**
   * Store OAuth session securely
   */
  private storeOAuthSession(sessionId: string, session: OAuthSession): void {
    // In a real implementation, this would use secure storage
    sessionStorage.setItem(`oauth_session_${sessionId}`, JSON.stringify(session))
  }

  /**
   * Retrieve OAuth session
   */
  private getOAuthSession(sessionId: string): OAuthSession | null {
    try {
      const sessionData = sessionStorage.getItem(`oauth_session_${sessionId}`)
      return sessionData ? JSON.parse(sessionData) : null
    } catch {
      return null
    }
  }

  /**
   * Remove OAuth session
   */
  private removeOAuthSession(sessionId: string): void {
    sessionStorage.removeItem(`oauth_session_${sessionId}`)
  }

  /**
   * Enhance error with additional context
   */
  private enhanceError(error: any, errorType: string): Error {
    const enhancedError = new Error(`${errorType}: ${error.message}`)
    enhancedError.stack = error.stack
    ;(enhancedError as any).originalError = error
    ;(enhancedError as any).errorType = errorType
    ;(enhancedError as any).timestamp = Date.now()
    return enhancedError
  }

  /**
   * Get current rate limit status
   */
  getRateLimitStatus(provider: string, accountId: string): RateLimitInfo | null {
    return this.rateLimitInfo.get(`${provider}_${accountId}`) || null
  }

  /**
   * Clear all stored tokens (for logout)
   */
  clearAllTokens(): void {
    this.refreshTokens.clear()
    this.rateLimitInfo.clear()
    this.retryQueues.clear()
  }
}

export const enhancedOAuthService = new EnhancedOAuthService()



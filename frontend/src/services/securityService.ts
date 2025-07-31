/**
 * Security Hardening Service
 * Provides comprehensive security monitoring, protection, and hardening capabilities
 */

// Security event types
type SecurityEventType = 
  | 'login_attempt'
  | 'failed_login'
  | 'suspicious_activity'
  | 'data_access'
  | 'permission_violation'
  | 'csrf_attempt'
  | 'xss_attempt'
  | 'rate_limit_exceeded'
  | 'session_hijack'
  | 'malicious_request'
  | 'data_breach_attempt'
  | 'unauthorized_access'

// Security event interface
interface SecurityEvent {
  id: string
  type: SecurityEventType
  severity: 'low' | 'medium' | 'high' | 'critical'
  timestamp: number
  userId?: string
  sessionId: string
  ipAddress: string
  userAgent: string
  details: Record<string, any>
  blocked: boolean
  resolved: boolean
}

// Security rule interface
interface SecurityRule {
  id: string
  name: string
  type: SecurityEventType
  enabled: boolean
  conditions: SecurityCondition[]
  actions: SecurityAction[]
  threshold?: number
  timeWindow?: number // in milliseconds
}

// Security condition
interface SecurityCondition {
  field: string
  operator: 'equals' | 'contains' | 'regex' | 'gt' | 'lt' | 'in'
  value: any
}

// Security action
interface SecurityAction {
  type: 'block' | 'alert' | 'log' | 'throttle' | 'captcha' | 'logout'
  parameters?: Record<string, any>
}

// Rate limiting configuration
interface RateLimitConfig {
  windowMs: number
  maxRequests: number
  skipSuccessfulRequests?: boolean
  skipFailedRequests?: boolean
  keyGenerator?: (req: any) => string
}

// CSP (Content Security Policy) configuration
interface CSPConfig {
  defaultSrc: string[]
  scriptSrc: string[]
  styleSrc: string[]
  imgSrc: string[]
  connectSrc: string[]
  fontSrc: string[]
  objectSrc: string[]
  mediaSrc: string[]
  frameSrc: string[]
}

// Security headers configuration
interface SecurityHeaders {
  'X-Content-Type-Options': string
  'X-Frame-Options': string
  'X-XSS-Protection': string
  'Strict-Transport-Security': string
  'Referrer-Policy': string
  'Permissions-Policy': string
}

/**
 * Comprehensive Security Service
 */
export class SecurityService {
  private events: SecurityEvent[] = []
  private rules: SecurityRule[] = []
  private blockedIPs = new Set<string>()
  private rateLimits = new Map<string, { count: number; resetTime: number }>()
  private sessionTokens = new Map<string, { token: string; expiry: number }>()
  private suspiciousActivities = new Map<string, number>()
  
  private readonly maxEvents = 10000
  private readonly cleanupInterval = 60 * 60 * 1000 // 1 hour

  constructor() {
    this.initializeDefaultRules()
    this.startCleanupTimer()
    this.initializeCSP()
    this.initializeSecurityHeaders()
  }

  /**
   * Log security event
   */
  logEvent(event: Omit<SecurityEvent, 'id' | 'timestamp'>): SecurityEvent {
    const securityEvent: SecurityEvent = {
      id: this.generateEventId(),
      timestamp: Date.now(),
      ...event
    }

    this.events.unshift(securityEvent)
    
    // Keep only recent events
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(0, this.maxEvents)
    }

    // Process security rules
    this.processSecurityRules(securityEvent)

    // Store in localStorage for persistence
    this.persistEvents()

    return securityEvent
  }

  /**
   * Check if request should be blocked
   */
  shouldBlockRequest(
    ipAddress: string,
    userAgent: string,
    endpoint: string,
    method: string = 'GET'
  ): { blocked: boolean; reason?: string } {
    // Check IP blacklist
    if (this.blockedIPs.has(ipAddress)) {
      return { blocked: true, reason: 'IP address blocked' }
    }

    // Check rate limiting
    const rateLimitKey = `${ipAddress}:${endpoint}`
    const rateLimit = this.checkRateLimit(rateLimitKey, {
      windowMs: 60 * 1000, // 1 minute
      maxRequests: method === 'GET' ? 100 : 20
    })

    if (!rateLimit.allowed) {
      this.logEvent({
        type: 'rate_limit_exceeded',
        severity: 'medium',
        sessionId: this.generateSessionId(),
        ipAddress,
        userAgent,
        details: { endpoint, method, limit: rateLimit.limit },
        blocked: true,
        resolved: false
      })
      return { blocked: true, reason: 'Rate limit exceeded' }
    }

    // Check for suspicious patterns
    if (this.detectSuspiciousActivity(ipAddress, userAgent, endpoint)) {
      return { blocked: true, reason: 'Suspicious activity detected' }
    }

    return { blocked: false }
  }

  /**
   * Validate CSRF token
   */
  validateCSRFToken(token: string, sessionId: string): boolean {
    const storedToken = this.sessionTokens.get(sessionId)
    
    if (!storedToken) {
      this.logEvent({
        type: 'csrf_attempt',
        severity: 'high',
        sessionId,
        ipAddress: this.getCurrentIP(),
        userAgent: navigator.userAgent,
        details: { reason: 'No CSRF token found' },
        blocked: true,
        resolved: false
      })
      return false
    }

    if (storedToken.expiry < Date.now()) {
      this.sessionTokens.delete(sessionId)
      this.logEvent({
        type: 'csrf_attempt',
        severity: 'medium',
        sessionId,
        ipAddress: this.getCurrentIP(),
        userAgent: navigator.userAgent,
        details: { reason: 'CSRF token expired' },
        blocked: true,
        resolved: false
      })
      return false
    }

    if (storedToken.token !== token) {
      this.logEvent({
        type: 'csrf_attempt',
        severity: 'high',
        sessionId,
        ipAddress: this.getCurrentIP(),
        userAgent: navigator.userAgent,
        details: { reason: 'Invalid CSRF token' },
        blocked: true,
        resolved: false
      })
      return false
    }

    return true
  }

  /**
   * Generate CSRF token
   */
  generateCSRFToken(sessionId: string): string {
    const token = this.generateSecureToken()
    const expiry = Date.now() + (30 * 60 * 1000) // 30 minutes
    
    this.sessionTokens.set(sessionId, { token, expiry })
    return token
  }

  /**
   * Sanitize input to prevent XSS
   */
  sanitizeInput(input: string): string {
    if (typeof input !== 'string') return input

    // Basic XSS prevention
    return input
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
      .replace(/&/g, '&amp;')
  }

  /**
   * Validate input against XSS patterns
   */
  detectXSS(input: string): boolean {
    const xssPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
      /<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi,
      /<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi,
      /expression\s*\(/gi,
      /vbscript:/gi,
      /data:text\/html/gi
    ]

    return xssPatterns.some(pattern => pattern.test(input))
  }

  /**
   * Monitor for suspicious activity
   */
  detectSuspiciousActivity(
    ipAddress: string,
    userAgent: string,
    endpoint: string
  ): boolean {
    const key = `${ipAddress}:${userAgent}`
    const now = Date.now()
    const timeWindow = 5 * 60 * 1000 // 5 minutes

    // Check for rapid requests
    const recentEvents = this.events.filter(event => 
      event.ipAddress === ipAddress &&
      event.timestamp > now - timeWindow
    )

    if (recentEvents.length > 50) {
      this.suspiciousActivities.set(key, now)
      this.logEvent({
        type: 'suspicious_activity',
        severity: 'high',
        sessionId: this.generateSessionId(),
        ipAddress,
        userAgent,
        details: { 
          reason: 'Rapid requests detected',
          count: recentEvents.length,
          timeWindow: timeWindow / 1000
        },
        blocked: false,
        resolved: false
      })
      return true
    }

    // Check for suspicious user agent
    if (this.isSuspiciousUserAgent(userAgent)) {
      this.logEvent({
        type: 'suspicious_activity',
        severity: 'medium',
        sessionId: this.generateSessionId(),
        ipAddress,
        userAgent,
        details: { reason: 'Suspicious user agent' },
        blocked: false,
        resolved: false
      })
      return true
    }

    // Check for suspicious endpoints
    if (this.isSuspiciousEndpoint(endpoint)) {
      this.logEvent({
        type: 'suspicious_activity',
        severity: 'medium',
        sessionId: this.generateSessionId(),
        ipAddress,
        userAgent,
        details: { reason: 'Suspicious endpoint access', endpoint },
        blocked: false,
        resolved: false
      })
      return true
    }

    return false
  }

  /**
   * Block IP address
   */
  blockIP(ipAddress: string, reason: string): void {
    this.blockedIPs.add(ipAddress)
    
    this.logEvent({
      type: 'unauthorized_access',
      severity: 'high',
      sessionId: this.generateSessionId(),
      ipAddress,
      userAgent: 'System',
      details: { reason, action: 'IP blocked' },
      blocked: true,
      resolved: true
    })

    // Persist blocked IPs
    this.persistBlockedIPs()
  }

  /**
   * Unblock IP address
   */
  unblockIP(ipAddress: string): void {
    this.blockedIPs.delete(ipAddress)
    this.persistBlockedIPs()
  }

  /**
   * Get security events
   */
  getEvents(
    filters?: {
      type?: SecurityEventType
      severity?: string
      userId?: string
      timeRange?: { start: number; end: number }
    }
  ): SecurityEvent[] {
    let filteredEvents = [...this.events]

    if (filters) {
      if (filters.type) {
        filteredEvents = filteredEvents.filter(e => e.type === filters.type)
      }
      if (filters.severity) {
        filteredEvents = filteredEvents.filter(e => e.severity === filters.severity)
      }
      if (filters.userId) {
        filteredEvents = filteredEvents.filter(e => e.userId === filters.userId)
      }
      if (filters.timeRange) {
        filteredEvents = filteredEvents.filter(e => 
          e.timestamp >= filters.timeRange!.start && 
          e.timestamp <= filters.timeRange!.end
        )
      }
    }

    return filteredEvents
  }

  /**
   * Get security statistics
   */
  getSecurityStats(): {
    totalEvents: number
    criticalEvents: number
    blockedRequests: number
    blockedIPs: number
    topThreats: Array<{ type: SecurityEventType; count: number }>
    recentActivity: SecurityEvent[]
  } {
    const now = Date.now()
    const last24Hours = now - (24 * 60 * 60 * 1000)
    
    const recentEvents = this.events.filter(e => e.timestamp > last24Hours)
    const criticalEvents = recentEvents.filter(e => e.severity === 'critical')
    const blockedRequests = recentEvents.filter(e => e.blocked)

    // Count threats by type
    const threatCounts = new Map<SecurityEventType, number>()
    recentEvents.forEach(event => {
      threatCounts.set(event.type, (threatCounts.get(event.type) || 0) + 1)
    })

    const topThreats = Array.from(threatCounts.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    return {
      totalEvents: recentEvents.length,
      criticalEvents: criticalEvents.length,
      blockedRequests: blockedRequests.length,
      blockedIPs: this.blockedIPs.size,
      topThreats,
      recentActivity: this.events.slice(0, 10)
    }
  }

  /**
   * Add security rule
   */
  addSecurityRule(rule: Omit<SecurityRule, 'id'>): SecurityRule {
    const securityRule: SecurityRule = {
      id: this.generateRuleId(),
      ...rule
    }

    this.rules.push(securityRule)
    this.persistRules()
    return securityRule
  }

  /**
   * Update security rule
   */
  updateSecurityRule(id: string, updates: Partial<SecurityRule>): boolean {
    const ruleIndex = this.rules.findIndex(r => r.id === id)
    if (ruleIndex === -1) return false

    this.rules[ruleIndex] = { ...this.rules[ruleIndex], ...updates }
    this.persistRules()
    return true
  }

  /**
   * Delete security rule
   */
  deleteSecurityRule(id: string): boolean {
    const ruleIndex = this.rules.findIndex(r => r.id === id)
    if (ruleIndex === -1) return false

    this.rules.splice(ruleIndex, 1)
    this.persistRules()
    return true
  }

  /**
   * Get security rules
   */
  getSecurityRules(): SecurityRule[] {
    return [...this.rules]
  }

  /**
   * Process security rules against event
   */
  private processSecurityRules(event: SecurityEvent): void {
    for (const rule of this.rules) {
      if (!rule.enabled || rule.type !== event.type) continue

      if (this.evaluateRuleConditions(rule, event)) {
        this.executeRuleActions(rule, event)
      }
    }
  }

  /**
   * Evaluate rule conditions
   */
  private evaluateRuleConditions(rule: SecurityRule, event: SecurityEvent): boolean {
    return rule.conditions.every(condition => {
      const fieldValue = this.getFieldValue(event, condition.field)
      
      switch (condition.operator) {
        case 'equals':
          return fieldValue === condition.value
        case 'contains':
          return String(fieldValue).includes(String(condition.value))
        case 'regex':
          return new RegExp(condition.value).test(String(fieldValue))
        case 'gt':
          return Number(fieldValue) > Number(condition.value)
        case 'lt':
          return Number(fieldValue) < Number(condition.value)
        case 'in':
          return Array.isArray(condition.value) && condition.value.includes(fieldValue)
        default:
          return false
      }
    })
  }

  /**
   * Execute rule actions
   */
  private executeRuleActions(rule: SecurityRule, event: SecurityEvent): void {
    for (const action of rule.actions) {
      switch (action.type) {
        case 'block':
          this.blockIP(event.ipAddress, `Rule: ${rule.name}`)
          break
        case 'alert':
          this.sendSecurityAlert(rule, event)
          break
        case 'log':
          console.warn(`Security Rule Triggered: ${rule.name}`, event)
          break
        case 'throttle':
          this.throttleIP(event.ipAddress, action.parameters?.duration || 300000)
          break
        case 'logout':
          this.forceLogout(event.userId || event.sessionId)
          break
      }
    }
  }

  /**
   * Check rate limiting
   */
  private checkRateLimit(
    key: string,
    config: RateLimitConfig
  ): { allowed: boolean; limit: number; remaining: number; resetTime: number } {
    const now = Date.now()
    const limit = this.rateLimits.get(key)

    if (!limit || now > limit.resetTime) {
      // Reset or create new limit
      this.rateLimits.set(key, {
        count: 1,
        resetTime: now + config.windowMs
      })
      return {
        allowed: true,
        limit: config.maxRequests,
        remaining: config.maxRequests - 1,
        resetTime: now + config.windowMs
      }
    }

    if (limit.count >= config.maxRequests) {
      return {
        allowed: false,
        limit: config.maxRequests,
        remaining: 0,
        resetTime: limit.resetTime
      }
    }

    limit.count++
    return {
      allowed: true,
      limit: config.maxRequests,
      remaining: config.maxRequests - limit.count,
      resetTime: limit.resetTime
    }
  }

  /**
   * Initialize default security rules
   */
  private initializeDefaultRules(): void {
    const defaultRules: Omit<SecurityRule, 'id'>[] = [
      {
        name: 'Block Multiple Failed Logins',
        type: 'failed_login',
        enabled: true,
        threshold: 5,
        timeWindow: 15 * 60 * 1000, // 15 minutes
        conditions: [
          { field: 'severity', operator: 'equals', value: 'high' }
        ],
        actions: [
          { type: 'block' },
          { type: 'alert' }
        ]
      },
      {
        name: 'Detect XSS Attempts',
        type: 'xss_attempt',
        enabled: true,
        conditions: [
          { field: 'blocked', operator: 'equals', value: true }
        ],
        actions: [
          { type: 'block' },
          { type: 'alert' }
        ]
      },
      {
        name: 'Rate Limit Violations',
        type: 'rate_limit_exceeded',
        enabled: true,
        threshold: 3,
        timeWindow: 5 * 60 * 1000, // 5 minutes
        conditions: [],
        actions: [
          { type: 'throttle', parameters: { duration: 600000 } }, // 10 minutes
          { type: 'log' }
        ]
      }
    ]

    defaultRules.forEach(rule => this.addSecurityRule(rule))
  }

  /**
   * Initialize Content Security Policy
   */
  private initializeCSP(): void {
    if (typeof document === 'undefined') return

    const cspConfig: CSPConfig = {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdn.jsdelivr.net"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "wss:", "https:"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }

    const cspString = Object.entries(cspConfig)
      .map(([key, values]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()} ${values.join(' ')}`)
      .join('; ')

    const metaTag = document.createElement('meta')
    metaTag.httpEquiv = 'Content-Security-Policy'
    metaTag.content = cspString
    document.head.appendChild(metaTag)
  }

  /**
   * Initialize security headers
   */
  private initializeSecurityHeaders(): void {
    // These would typically be set by the server, but we can add meta tags
    if (typeof document === 'undefined') return

    const headers: SecurityHeaders = {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
    }

    Object.entries(headers).forEach(([name, value]) => {
      const metaTag = document.createElement('meta')
      metaTag.httpEquiv = name
      metaTag.content = value
      document.head.appendChild(metaTag)
    })
  }

  // Utility methods
  private generateEventId(): string {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private generateRuleId(): string {
    return `rule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private generateSessionId(): string {
    return `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private generateSecureToken(): string {
    const array = new Uint8Array(32)
    crypto.getRandomValues(array)
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
  }

  private getCurrentIP(): string {
    // In a real implementation, this would be provided by the server
    return '127.0.0.1'
  }

  private getFieldValue(event: SecurityEvent, field: string): any {
    const fields = field.split('.')
    let value: any = event
    
    for (const f of fields) {
      value = value?.[f]
    }
    
    return value
  }

  private isSuspiciousUserAgent(userAgent: string): boolean {
    const suspiciousPatterns = [
      /bot/i,
      /crawler/i,
      /spider/i,
      /scraper/i,
      /curl/i,
      /wget/i,
      /python/i,
      /java/i,
      /perl/i,
      /php/i
    ]

    return suspiciousPatterns.some(pattern => pattern.test(userAgent))
  }

  private isSuspiciousEndpoint(endpoint: string): boolean {
    const suspiciousEndpoints = [
      /\/admin/i,
      /\/config/i,
      /\/backup/i,
      /\/debug/i,
      /\/test/i,
      /\.env/i,
      /\.git/i,
      /wp-admin/i,
      /phpmyadmin/i
    ]

    return suspiciousEndpoints.some(pattern => pattern.test(endpoint))
  }

  private sendSecurityAlert(rule: SecurityRule, event: SecurityEvent): void {
    // In a real implementation, this would send alerts via email, SMS, etc.
    console.error(`SECURITY ALERT: ${rule.name}`, {
      rule: rule.name,
      event: event.type,
      severity: event.severity,
      details: event.details
    })
  }

  private throttleIP(ipAddress: string, duration: number): void {
    // Implement IP throttling logic
    setTimeout(() => {
      // Remove throttling after duration
    }, duration)
  }

  private forceLogout(userIdOrSession: string): void {
    // In a real implementation, this would invalidate the user session
    console.warn(`Force logout triggered for: ${userIdOrSession}`)
  }

  private persistEvents(): void {
    if (typeof localStorage === 'undefined') return
    
    try {
      const recentEvents = this.events.slice(0, 1000) // Keep only recent events
      localStorage.setItem('adsellers_security_events', JSON.stringify(recentEvents))
    } catch (error) {
      console.warn('Failed to persist security events:', error)
    }
  }

  private persistRules(): void {
    if (typeof localStorage === 'undefined') return
    
    try {
      localStorage.setItem('adsellers_security_rules', JSON.stringify(this.rules))
    } catch (error) {
      console.warn('Failed to persist security rules:', error)
    }
  }

  private persistBlockedIPs(): void {
    if (typeof localStorage === 'undefined') return
    
    try {
      localStorage.setItem('adsellers_blocked_ips', JSON.stringify(Array.from(this.blockedIPs)))
    } catch (error) {
      console.warn('Failed to persist blocked IPs:', error)
    }
  }

  private startCleanupTimer(): void {
    setInterval(() => {
      const now = Date.now()
      const cutoff = now - (7 * 24 * 60 * 60 * 1000) // 7 days
      
      // Clean old events
      this.events = this.events.filter(event => event.timestamp > cutoff)
      
      // Clean expired rate limits
      for (const [key, limit] of this.rateLimits.entries()) {
        if (now > limit.resetTime) {
          this.rateLimits.delete(key)
        }
      }
      
      // Clean expired CSRF tokens
      for (const [sessionId, token] of this.sessionTokens.entries()) {
        if (now > token.expiry) {
          this.sessionTokens.delete(sessionId)
        }
      }
    }, this.cleanupInterval)
  }
}

// Global security service instance
export const securityService = new SecurityService()

export default securityService



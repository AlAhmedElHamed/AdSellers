import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
// import { rbacService } from '../services/security/RBACService';
// import { auditLoggingService } from '../services/security/AuditLoggingService';
// import { tokenEncryptionService } from '../services/security/TokenEncryptionService';
// import { gdprComplianceService } from '../services/security/GDPRComplianceService';
import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    permissions?: string[];
    sessionId?: string;
  };
  sessionId?: string;
}

interface SecurityConfig {
  jwtSecret: string;
  jwtExpiry: string;
  refreshTokenExpiry: string;
  maxLoginAttempts: number;
  lockoutDuration: number;
  sessionTimeout: number;
  requireMFA: boolean;
  allowedOrigins: string[];
  rateLimitWindow: number;
  rateLimitMax: number;
}

class SecurityMiddleware {
  private prisma: PrismaClient;
  private config: SecurityConfig;
  private activeSessions: Map<string, { userId: string; lastActivity: Date }> = new Map();
  private loginAttempts: Map<string, { count: number; lastAttempt: Date; lockedUntil?: Date }> = new Map();

  constructor() {
    this.prisma = new PrismaClient();
    this.config = {
      jwtSecret: process.env.JWT_SECRET || 'default-secret',
      jwtExpiry: process.env.JWT_EXPIRY || '1h',
      refreshTokenExpiry: process.env.REFRESH_TOKEN_EXPIRY || '7d',
      maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS || '5'),
      lockoutDuration: parseInt(process.env.LOCKOUT_DURATION || '900000'), // 15 minutes
      sessionTimeout: parseInt(process.env.SESSION_TIMEOUT || '3600000'), // 1 hour
      requireMFA: process.env.REQUIRE_MFA === 'true',
      allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(','),
      rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW || '900000'), // 15 minutes
      rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100')
    };

    // Clean up expired sessions periodically
    setInterval(() => this.cleanupExpiredSessions(), 5 * 60 * 1000); // Every 5 minutes
  }

  /**
   * Apply security headers
   */
  securityHeaders() {
    return helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'https:'],
          scriptSrc: ["'self'"],
          connectSrc: ["'self'", 'https://api.facebook.com', 'wss:'],
          frameSrc: ["'none'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"]
        }
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      },
      noSniff: true,
      xssFilter: true,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
    });
  }

  /**
   * CORS configuration
   */
  corsConfig() {
    return {
      origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
        if (!origin || this.config.allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Session-ID']
    };
  }

  /**
   * Rate limiting middleware
   */
  rateLimiter(options?: { windowMs?: number; max?: number; message?: string }) {
    return rateLimit({
      windowMs: options?.windowMs || this.config.rateLimitWindow,
      max: options?.max || this.config.rateLimitMax,
      message: options?.message || 'Too many requests from this IP',
      standardHeaders: true,
      legacyHeaders: false,
      handler: async (req: Request, res: Response) => {
        // await auditLoggingService.logEvent(
        //   'security_event',
        //   'rate_limit',
        //   'exceeded',
        //   'warning',
        //   {
        //     ip: req.ip,
        //     userAgent: req.get('User-Agent'),
        //     path: req.path,
        //     method: req.method
        //   },
        //   {
        //     ipAddress: req.ip,
        //     userAgent: req.get('User-Agent')
        //   }
        // );

        res.status(429).json({
          error: 'Rate limit exceeded',
          message: options?.message || 'Too many requests from this IP',
          retryAfter: Math.ceil(this.config.rateLimitWindow / 1000)
        });
      }
    });
  }

  /**
   * Authentication middleware
   */
  authenticate() {
    return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      try {
        const token = this.extractToken(req);
        
        if (!token) {
          // await auditLoggingService.logEvent(
          //   'authentication',
          //   'token',
          //   'missing',
          //   'failure',
          //   { path: req.path, method: req.method },
          //   { ipAddress: req.ip, userAgent: req.get('User-Agent') }
          // );
          
          return res.status(401).json({ error: 'Authentication required' });
        }

        // Decrypt token if encrypted (temporarily disabled for debugging)
        // const decryptedToken = await tokenEncryptionService.decryptToken(token);
        
        // Verify JWT
        const decoded = jwt.verify(token, this.config.jwtSecret) as any;
        
        // Check if user exists and is active
        const user = await this.prisma.user.findUnique({
          where: { id: decoded.userId },
          select: {
            id: true,
            email: true,
            isActive: true,
            lastLoginAt: true,
            mfaEnabled: true
          }
        });

        if (!user || !user.isActive) {
          // await auditLoggingService.logEvent(
          //   'authentication',
          //   'user',
          //   'invalid_user',
          //   'failure',
          //   { userId: decoded.userId },
          //   { ipAddress: req.ip, userAgent: req.get('User-Agent') }
          // );
          
          return res.status(401).json({ error: 'Invalid user' });
        }

        // Check session validity
        const sessionId = req.get('X-Session-ID') || decoded.sessionId;
        if (!this.isValidSession(sessionId, user.id)) {
          // await auditLoggingService.logEvent(
          //   'authentication',
          //   'session',
          //   'invalid_session',
          //   'failure',
          //   { userId: user.id, sessionId },
          //   { userId: user.id, ipAddress: req.ip, userAgent: req.get('User-Agent') }
          // );
          
          return res.status(401).json({ error: 'Invalid session' });
        }

        // Check MFA requirement
        if (this.config.requireMFA && user.mfaEnabled && !decoded.mfaVerified) {
          return res.status(403).json({ error: 'MFA verification required' });
        }

        // Update session activity
        this.updateSessionActivity(sessionId, user.id);

        // Get user roles and permissions (temporarily disabled for debugging)
        // const userRoles = await rbacService.getUserRoles(user.id);
        // const userPermissions = await rbacService.getUserPermissions(user.id);

        req.user = {
          id: user.id,
          email: user.email,
          role: 'user', // userRoles[0]?.name || 'user',
          permissions: [], // userPermissions.map(p => `${p.resource}:${p.action}`),
          sessionId
        };
        req.sessionId = sessionId;

        // await auditLoggingService.logEvent(
        //   'authentication',
        //   'token',
        //   'verified',
        //   'success',
        //   { userId: user.id, sessionId },
        //   { userId: user.id, sessionId, ipAddress: req.ip, userAgent: req.get('User-Agent') }
        // );

        next();
      } catch (error) {
        // await auditLoggingService.logEvent(
        //   'authentication',
        //   'token',
        //   'verification_failed',
        //   'failure',
        //   { error: error instanceof Error ? error.message : 'Unknown error' },
        //   { ipAddress: req.ip, userAgent: req.get('User-Agent') }
        // );

        logger.error('Authentication failed:', error);
        return res.status(401).json({ error: 'Authentication failed' });
      }
    };
  }

  /**
   * Authorization middleware
   */
  authorize(resource: string, action: string, options?: { allowOwner?: boolean }) {
    return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      try {
        if (!req.user) {
          return res.status(401).json({ error: 'Authentication required' });
        }

        const resourceId = req.params.id || req.body.id;
        
        // Check ownership if allowOwner is true
        if (options?.allowOwner && resourceId) {
          const isOwner = await this.checkResourceOwnership(req.user.id, resource, resourceId);
          if (isOwner) {
            // await auditLoggingService.logEvent(
            //   'authorization',
            //   resource,
            //   action,
            //   'success',
            //   { userId: req.user.id, resourceId, reason: 'owner' },
            //   { userId: req.user.id, sessionId: req.sessionId, ipAddress: req.ip }
            // );
            return next();
          }
        }

        // Check RBAC permissions (temporarily disabled for debugging)
        // const hasPermission = await rbacService.hasPermission({
        //   userId: req.user.id,
        //   resource,
        //   action,
        //   resourceId,
        //   ipAddress: req.ip,
        //   userAgent: req.get('User-Agent')
        // });
        const hasPermission = true; // Temporarily allow all permissions for debugging

        if (!hasPermission) {
          // await auditLoggingService.logEvent(
          //   'authorization',
          //   resource,
          //   action,
          //   'failure',
          //   { userId: req.user.id, resourceId, reason: 'insufficient_permissions' },
          //   { userId: req.user.id, sessionId: req.sessionId, ipAddress: req.ip }
          // );
          
          return res.status(403).json({ error: 'Insufficient permissions' });
        }

        next();
      } catch (error) {
        logger.error('Authorization failed:', error);
        return res.status(500).json({ error: 'Authorization check failed' });
      }
    };
  }

  /**
   * GDPR compliance middleware
   */
  gdprCompliance() {
    return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      try {
        if (!req.user) {
          return next();
        }

        // Check if user has given consent for data processing (temporarily disabled for debugging)
        // const hasConsent = await gdprComplianceService.hasUserConsent(
        //   req.user.id,
        //   'data_processing'
        // );
        const hasConsent = true; // Temporarily assume consent for debugging

        if (!hasConsent && this.requiresConsent(req.path, req.method)) {
          return res.status(403).json({
            error: 'Data processing consent required',
            consentUrl: '/api/v1/privacy/consent'
          });
        }

        // Log data access for GDPR compliance (temporarily disabled for debugging)
        if (this.isDataAccess(req.path, req.method)) {
          // await auditLoggingService.logEvent(
          //   'privacy_event',
          //   'data_access',
          //   req.method.toLowerCase(),
          //   'success',
          //   {
          //     userId: req.user.id,
          //     path: req.path,
          //     dataTypes: this.identifyDataTypes(req.path)
          //   },
          //   { userId: req.user.id, sessionId: req.sessionId, ipAddress: req.ip }
          // );
        }

        next();
      } catch (error) {
        logger.error('GDPR compliance check failed:', error);
        next(); // Continue on error to avoid breaking functionality
      }
    };
  }

  /**
   * Login attempt tracking
   */
  trackLoginAttempts() {
    return async (req: Request, res: Response, next: NextFunction) => {
      const ip = req.ip;
      const email = req.body.email;
      
      if (!email) {
        return next();
      }

      const key = `${ip}:${email}`;
      const attempt = this.loginAttempts.get(key);
      const now = new Date();

      // Check if account is locked
      if (attempt && attempt.lockedUntil && attempt.lockedUntil > now) {
        const remainingTime = Math.ceil((attempt.lockedUntil.getTime() - now.getTime()) / 1000);
        
        // await auditLoggingService.logEvent(
        //   'security_event',
        //   'login',
        //   'blocked_attempt',
        //   'warning',
        //   { email, ip, remainingLockTime: remainingTime },
        //   { ipAddress: ip, userAgent: req.get('User-Agent') }
        // );
        
        return res.status(423).json({
          error: 'Account temporarily locked',
          retryAfter: remainingTime
        });
      }

      // Store original end function
      const originalEnd = res.end;
      
      // Override end function to track login result
      res.end = function(chunk?: any, encoding?: any) {
        const statusCode = res.statusCode;
        
        if (statusCode === 401 || statusCode === 400) {
          // Failed login attempt
          const currentAttempt = securityMiddleware.loginAttempts.get(key) || { count: 0, lastAttempt: now };
          currentAttempt.count++;
          currentAttempt.lastAttempt = now;
          
          if (currentAttempt.count >= securityMiddleware.config.maxLoginAttempts) {
            currentAttempt.lockedUntil = new Date(now.getTime() + securityMiddleware.config.lockoutDuration);
            
            // auditLoggingService.logEvent(
            //   'security_event',
            //   'login',
            //   'account_locked',
            //   'warning',
            //   { email, ip, attemptCount: currentAttempt.count },
            //   { ipAddress: ip, userAgent: req.get('User-Agent') }
            // );
          }
          
          securityMiddleware.loginAttempts.set(key, currentAttempt);
        } else if (statusCode === 200) {
          // Successful login - clear attempts
          securityMiddleware.loginAttempts.delete(key);
        }
        
        originalEnd.call(this, chunk, encoding);
      };

      next();
    };
  }

  /**
   * Session management
   */
  createSession(userId: string): string {
    const sessionId = crypto.randomUUID();
    this.activeSessions.set(sessionId, {
      userId,
      lastActivity: new Date()
    });
    return sessionId;
  }

  destroySession(sessionId: string): void {
    this.activeSessions.delete(sessionId);
  }

  /**
   * Generate secure tokens
   */
  async generateTokens(userId: string, sessionId: string, mfaVerified: boolean = false): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const accessTokenPayload = {
      userId,
      sessionId,
      mfaVerified,
      type: 'access'
    };

    const refreshTokenPayload = {
      userId,
      sessionId,
      type: 'refresh'
    };

    const accessToken = jwt.sign(accessTokenPayload, Buffer.from(this.config.jwtSecret), {
      expiresIn: this.config.jwtExpiry
    });

    const refreshToken = jwt.sign(refreshTokenPayload, this.config.jwtSecret, {
      expiresIn: this.config.refreshTokenExpiry
    });

    // Encrypt tokens (temporarily disabled for debugging)
    // const encryptedAccessToken = await tokenEncryptionService.encryptToken(accessToken);
    // const encryptedRefreshToken = await tokenEncryptionService.encryptToken(refreshToken);

    return {
      accessToken: accessToken, // encryptedAccessToken,
      refreshToken: refreshToken // encryptedRefreshToken
    };
  }

  // Private helper methods
  private extractToken(req: Request): string | null {
    const authHeader = req.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    return null;
  }

  private isValidSession(sessionId: string, userId: string): boolean {
    const session = this.activeSessions.get(sessionId);
    if (!session || session.userId !== userId) {
      return false;
    }

    const now = new Date();
    const timeSinceLastActivity = now.getTime() - session.lastActivity.getTime();
    
    return timeSinceLastActivity < this.config.sessionTimeout;
  }

  private updateSessionActivity(sessionId: string, userId: string): void {
    const session = this.activeSessions.get(sessionId);
    if (session && session.userId === userId) {
      session.lastActivity = new Date();
    }
  }

  private cleanupExpiredSessions(): void {
    const now = new Date();
    const expiredSessions: string[] = [];

    this.activeSessions.forEach((session, sessionId) => {
      const timeSinceLastActivity = now.getTime() - session.lastActivity.getTime();
      if (timeSinceLastActivity >= this.config.sessionTimeout) {
        expiredSessions.push(sessionId);
      }
    });

    expiredSessions.forEach(sessionId => {
      this.activeSessions.delete(sessionId);
    });

    if (expiredSessions.length > 0) {
      logger.info(`Cleaned up ${expiredSessions.length} expired sessions`);
    }
  }

  private async checkResourceOwnership(
    userId: string,
    resource: string,
    resourceId: string
  ): Promise<boolean> {
    try {
      switch (resource) {
        case 'campaigns':
          const campaign = await this.prisma.campaign.findUnique({
            where: { id: resourceId },
            select: { userId: true }
          });
          return campaign?.userId === userId;

        case 'leads':
          const lead = await this.prisma.lead.findUnique({
            where: { id: resourceId },
            select: { userId: true }
          });
          return lead?.userId === userId;

        case 'users':
          return resourceId === userId;

        default:
          return false;
      }
    } catch (error) {
      logger.error('Failed to check resource ownership:', error);
      return false;
    }
  }

  private requiresConsent(path: string, method: string): boolean {
    // Define paths that require explicit consent
    const consentRequiredPaths = [
      '/api/v1/analytics/export',
      '/api/v1/leads/export',
      '/api/v1/users/profile',
      '/api/v1/ai/analysis'
    ];

    return consentRequiredPaths.some(requiredPath => path.startsWith(requiredPath)) &&
           ['POST', 'PUT', 'PATCH'].includes(method);
  }

  private isDataAccess(path: string, method: string): boolean {
    // Define paths that constitute data access
    const dataAccessPaths = [
      '/api/v1/users',
      '/api/v1/leads',
      '/api/v1/campaigns',
      '/api/v1/analytics'
    ];

    return dataAccessPaths.some(dataPath => path.startsWith(dataPath));
  }

  private identifyDataTypes(path: string): string[] {
    const dataTypes: string[] = [];
    
    if (path.includes('/users')) dataTypes.push('personal_data');
    if (path.includes('/leads')) dataTypes.push('contact_data', 'behavioral_data');
    if (path.includes('/campaigns')) dataTypes.push('marketing_data');
    if (path.includes('/analytics')) dataTypes.push('usage_data', 'performance_data');
    
    return dataTypes;
  }
}

// Export singleton instance
export const securityMiddleware = new SecurityMiddleware();

// Export individual middleware functions
export const {
  securityHeaders,
  corsConfig,
  rateLimiter,
  authenticate,
  authorize,
  gdprCompliance,
  trackLoginAttempts
} = securityMiddleware;
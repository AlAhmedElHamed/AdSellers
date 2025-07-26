import helmet from 'helmet';
import cors from 'cors';
import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { logger } from '../utils/logger';
import { prisma } from './database';

/**
 * Security Hardening Configuration
 * Implements Phase 4 security hardening requirements:
 * - HTTPS enforcement
 * - Security headers
 * - CORS configuration
 * - Input validation
 * - XSS protection
 * - CSRF protection
 * - Content Security Policy
 * - Security monitoring
 */

interface SecurityConfig {
  environment: 'development' | 'staging' | 'production';
  allowedOrigins: string[];
  trustedProxies: string[];
  csrfSecret: string;
  sessionSecret: string;
  encryptionKey: string;
}

class SecurityService {
  private config: SecurityConfig;
  private csrfTokens: Map<string, { token: string; expires: Date }> = new Map();

  constructor() {
    this.config = {
      environment: (process.env.NODE_ENV as any) || 'development',
      allowedOrigins: this.parseAllowedOrigins(),
      trustedProxies: this.parseTrustedProxies(),
      csrfSecret: process.env.CSRF_SECRET || this.generateSecret(),
      sessionSecret: process.env.SESSION_SECRET || this.generateSecret(),
      encryptionKey: process.env.ENCRYPTION_KEY || this.generateSecret(),
    };

    this.validateConfig();
  }

  private parseAllowedOrigins(): string[] {
    const origins = process.env.ALLOWED_ORIGINS || '';
    if (!origins) {
      return this.config?.environment === 'production' 
        ? ['https://adsellers.com', 'https://app.adsellers.com']
        : ['http://localhost:3000', 'http://localhost:5173'];
    }
    return origins.split(',').map(origin => origin.trim());
  }

  private parseTrustedProxies(): string[] {
    const proxies = process.env.TRUSTED_PROXIES || '';
    return proxies ? proxies.split(',').map(proxy => proxy.trim()) : [];
  }

  private generateSecret(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  private validateConfig(): void {
    if (this.config.environment === 'production') {
      if (!process.env.CSRF_SECRET) {
        logger.warn('CSRF_SECRET not set in production environment');
      }
      if (!process.env.SESSION_SECRET) {
        logger.warn('SESSION_SECRET not set in production environment');
      }
      if (!process.env.ENCRYPTION_KEY) {
        logger.warn('ENCRYPTION_KEY not set in production environment');
      }
    }
  }

  /**
   * Get Helmet security middleware configuration
   */
  getHelmetConfig() {
    const isProduction = this.config.environment === 'production';
    
    return helmet({
      // Content Security Policy
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: [
            "'self'", 
            "'unsafe-inline'", // Allow inline styles for development
            'https://fonts.googleapis.com',
            'https://cdn.jsdelivr.net'
          ],
          scriptSrc: [
            "'self'",
            ...(isProduction ? [] : ["'unsafe-eval'"]), // Allow eval in development
            'https://js.stripe.com',
            'https://connect.facebook.net'
          ],
          imgSrc: [
            "'self'", 
            'data:', 
            'https:',
            'blob:'
          ],
          fontSrc: [
            "'self'",
            'https://fonts.gstatic.com',
            'data:'
          ],
          connectSrc: [
            "'self'",
            'https://api.stripe.com',
            'https://graph.facebook.com',
            'https://api.openai.com',
            ...(isProduction ? [] : ['ws://localhost:*', 'http://localhost:*'])
          ],
          frameSrc: [
            "'self'",
            'https://js.stripe.com',
            'https://www.facebook.com'
          ],
          objectSrc: ["'none'"],
          upgradeInsecureRequests: isProduction ? [] : null,
        },
      },
      
      // HTTP Strict Transport Security
      hsts: {
        maxAge: 31536000, // 1 year
        includeSubDomains: true,
        preload: true
      },
      
      // X-Frame-Options
      frameguard: {
        action: 'deny'
      },
      
      // X-Content-Type-Options
      noSniff: true,
      
      // X-XSS-Protection
      xssFilter: true,
      
      // Referrer Policy
      referrerPolicy: {
        policy: 'strict-origin-when-cross-origin'
      },
      
      // Hide X-Powered-By header
      hidePoweredBy: true,
      
      // DNS Prefetch Control
      dnsPrefetchControl: {
        allow: false
      },
      
      // Expect-CT
      expectCt: isProduction ? {
        maxAge: 86400, // 24 hours
        enforce: true
      } : false,
      
      // Feature Policy / Permissions Policy
      permissionsPolicy: {
        camera: [],
        microphone: [],
        geolocation: [],
        payment: ['self'],
        usb: [],
        magnetometer: [],
        gyroscope: [],
        accelerometer: []
      }
    });
  }

  /**
   * Get CORS configuration
   */
  getCorsConfig() {
    return cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, Postman, etc.)
        if (!origin) {
          return callback(null, true);
        }
        
        if (this.config.allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          logger.warn('CORS blocked request from origin', { origin });
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: [
        'Origin',
        'X-Requested-With',
        'Content-Type',
        'Accept',
        'Authorization',
        'X-CSRF-Token',
        'X-API-Key'
      ],
      exposedHeaders: [
        'X-RateLimit-Limit',
        'X-RateLimit-Remaining',
        'X-RateLimit-Reset',
        'Retry-After'
      ],
      maxAge: 86400 // 24 hours
    });
  }

  /**
   * HTTPS enforcement middleware
   */
  httpsEnforcement() {
    return (req: Request, res: Response, next: NextFunction) => {
      if (this.config.environment === 'production') {
        if (req.header('x-forwarded-proto') !== 'https') {
          return res.redirect(301, `https://${req.header('host')}${req.url}`);
        }
      }
      next();
    };
  }

  /**
   * Generate CSRF token
   */
  generateCSRFToken(sessionId: string): string {
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 3600000); // 1 hour
    
    this.csrfTokens.set(sessionId, { token, expires });
    
    // Clean up expired tokens
    this.cleanupExpiredTokens();
    
    return token;
  }

  /**
   * Validate CSRF token
   */
  validateCSRFToken(sessionId: string, token: string): boolean {
    const storedToken = this.csrfTokens.get(sessionId);
    
    if (!storedToken) {
      return false;
    }
    
    if (storedToken.expires < new Date()) {
      this.csrfTokens.delete(sessionId);
      return false;
    }
    
    return storedToken.token === token;
  }

  /**
   * CSRF protection middleware
   */
  csrfProtection() {
    return (req: Request, res: Response, next: NextFunction) => {
      // Skip CSRF for GET, HEAD, OPTIONS requests
      if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
      }
      
      // Skip CSRF for API key authenticated requests
      if (req.headers['x-api-key']) {
        return next();
      }
      
      const sessionId = req.sessionID || req.ip;
      const token = req.headers['x-csrf-token'] as string;
      
      if (!token || !this.validateCSRFToken(sessionId, token)) {
        logger.warn('CSRF token validation failed', {
          sessionId,
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          path: req.path
        });
        
        return res.status(403).json({
          error: 'Invalid CSRF token',
          code: 'CSRF_TOKEN_INVALID'
        });
      }
      
      next();
    };
  }

  /**
   * Input sanitization middleware
   */
  inputSanitization() {
    return (req: Request, res: Response, next: NextFunction) => {
      // Sanitize request body
      if (req.body && typeof req.body === 'object') {
        req.body = this.sanitizeObject(req.body);
      }
      
      // Sanitize query parameters
      if (req.query && typeof req.query === 'object') {
        req.query = this.sanitizeObject(req.query);
      }
      
      next();
    };
  }

  /**
   * Sanitize object recursively
   */
  private sanitizeObject(obj: any): any {
    if (typeof obj !== 'object' || obj === null) {
      return this.sanitizeString(obj);
    }
    
    if (Array.isArray(obj)) {
      return obj.map(item => this.sanitizeObject(item));
    }
    
    const sanitized: any = {};
    for (const [key, value] of Object.entries(obj)) {
      const sanitizedKey = this.sanitizeString(key);
      sanitized[sanitizedKey] = this.sanitizeObject(value);
    }
    
    return sanitized;
  }

  /**
   * Sanitize string input
   */
  private sanitizeString(input: any): any {
    if (typeof input !== 'string') {
      return input;
    }
    
    // Remove potentially dangerous characters
    return input
      .replace(/<script[^>]*>.*?<\/script>/gi, '') // Remove script tags
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+\s*=/gi, '') // Remove event handlers
      .trim();
  }

  /**
   * Security headers middleware
   */
  securityHeaders() {
    return (req: Request, res: Response, next: NextFunction) => {
      // Remove server information
      res.removeHeader('X-Powered-By');
      res.removeHeader('Server');
      
      // Add custom security headers
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      res.setHeader('X-Download-Options', 'noopen');
      res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
      
      if (this.config.environment === 'production') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
      }
      
      next();
    };
  }

  /**
   * Request logging middleware for security monitoring
   */
  securityLogging() {
    return (req: Request, res: Response, next: NextFunction) => {
      const startTime = Date.now();
      
      // Log suspicious patterns
      const suspiciousPatterns = [
        /\.\.\//, // Directory traversal
        /<script/i, // XSS attempts
        /union.*select/i, // SQL injection
        /exec\s*\(/i, // Code execution
        /eval\s*\(/i, // Code evaluation
      ];
      
      const url = req.url.toLowerCase();
      const body = JSON.stringify(req.body || {}).toLowerCase();
      
      const isSuspicious = suspiciousPatterns.some(pattern => 
        pattern.test(url) || pattern.test(body)
      );
      
      if (isSuspicious) {
        logger.warn('Suspicious request detected', {
          ip: req.ip,
          method: req.method,
          url: req.url,
          userAgent: req.get('User-Agent'),
          body: req.body,
          headers: req.headers
        });
        
        // Log to database for analysis
        this.logSecurityEvent({
          type: 'SUSPICIOUS_REQUEST',
          severity: 'HIGH',
          ip: req.ip,
          method: req.method,
          url: req.url,
          userAgent: req.get('User-Agent'),
          userId: req.user?.id
        });
      }
      
      // Log response time for monitoring
      res.on('finish', () => {
        const duration = Date.now() - startTime;
        
        if (duration > 5000) { // Log slow requests
          logger.warn('Slow request detected', {
            method: req.method,
            url: req.url,
            duration,
            statusCode: res.statusCode
          });
        }
      });
      
      next();
    };
  }

  /**
   * Log security events to database
   */
  private async logSecurityEvent(event: any) {
    try {
      await prisma.systemActivity.create({
        data: {
          type: event.type,
          severity: event.severity,
          description: `Security event: ${event.type}`,
          metadata: event
        }
      });
    } catch (error) {
      logger.error('Failed to log security event', { error, event });
    }
  }

  /**
   * Clean up expired CSRF tokens
   */
  private cleanupExpiredTokens() {
    const now = new Date();
    for (const [sessionId, tokenData] of this.csrfTokens.entries()) {
      if (tokenData.expires < now) {
        this.csrfTokens.delete(sessionId);
      }
    }
  }

  /**
   * Get security configuration for client
   */
  getClientConfig() {
    return {
      environment: this.config.environment,
      csrfEnabled: true,
      httpsEnforced: this.config.environment === 'production',
      allowedOrigins: this.config.allowedOrigins
    };
  }

  /**
   * Validate API key
   */
  async validateApiKey(apiKey: string): Promise<{ valid: boolean; userId?: string; permissions?: string[] }> {
    try {
      // Hash the API key for comparison
      const hashedKey = crypto.createHash('sha256').update(apiKey).digest('hex');
      
      const apiKeyRecord = await prisma.apiKey.findUnique({
        where: { hashedKey },
        include: { user: true }
      });
      
      if (!apiKeyRecord || !apiKeyRecord.isActive) {
        return { valid: false };
      }
      
      // Check expiration
      if (apiKeyRecord.expiresAt && apiKeyRecord.expiresAt < new Date()) {
        return { valid: false };
      }
      
      // Update last used timestamp
      await prisma.apiKey.update({
        where: { id: apiKeyRecord.id },
        data: { lastUsedAt: new Date() }
      });
      
      return {
        valid: true,
        userId: apiKeyRecord.userId,
        permissions: apiKeyRecord.permissions
      };
    } catch (error) {
      logger.error('Error validating API key', { error });
      return { valid: false };
    }
  }

  /**
   * API key authentication middleware
   */
  apiKeyAuth() {
    return async (req: Request, res: Response, next: NextFunction) => {
      const apiKey = req.headers['x-api-key'] as string;
      
      if (!apiKey) {
        return res.status(401).json({
          error: 'API key required',
          code: 'API_KEY_MISSING'
        });
      }
      
      const validation = await this.validateApiKey(apiKey);
      
      if (!validation.valid) {
        return res.status(401).json({
          error: 'Invalid API key',
          code: 'API_KEY_INVALID'
        });
      }
      
      // Add user info to request
      req.apiKey = {
        userId: validation.userId!,
        permissions: validation.permissions || []
      };
      
      next();
    };
  }
}

// Create singleton instance
const securityService = new SecurityService();

// Export middleware functions
export const helmetConfig = securityService.getHelmetConfig();
export const corsConfig = securityService.getCorsConfig();
export const httpsEnforcement = securityService.httpsEnforcement();
export const csrfProtection = securityService.csrfProtection();
export const inputSanitization = securityService.inputSanitization();
export const securityHeaders = securityService.securityHeaders();
export const securityLogging = securityService.securityLogging();
export const apiKeyAuth = securityService.apiKeyAuth();

// Export service
export { securityService, SecurityService };

// Export types
export type { SecurityConfig };
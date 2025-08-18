import { Request, Response, NextFunction } from 'express';
import { PrismaClient, User } from '@prisma/client';
import { JWTService } from '../utils/jwt';
import { logger } from '../utils/logger';
import { AuthError, AuthErrorCodes } from '../types/auth';
import { AppError } from './errorHandler';
import { TypedRequestUser, isAuthenticated, getAuthUser } from './authTypes';

const prisma = new PrismaClient();

/**
 * Authentication middleware - verifies JWT token and loads user
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Debug logging for authentication
    logger.info('🔐 Authentication middleware called', {
      url: req.url,
      method: req.method,
      hasAuthHeader: !!req.headers.authorization,
      authHeaderPreview: req.headers.authorization ? req.headers.authorization.substring(0, 20) + '...' : 'none'
    });

    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = JWTService.extractTokenFromHeader(authHeader);

    if (!token) {
      logger.warn('🚫 No authentication token provided', {
        url: req.url,
        authHeader: authHeader
      });
      throw new AppError('Authentication token required', 401);
    }

    logger.info('🔑 Token extracted successfully', {
      tokenPreview: token.substring(0, 20) + '...'
    });

    // Verify and decode token
    logger.info('🔍 Verifying JWT token...');
    const payload = JWTService.verifyAccessToken(token);
    logger.info('✅ JWT token verified successfully', {
      userId: payload.userId,
      exp: payload.exp
    });

    // Load user from database
    logger.info('👤 Loading user from database...', { userId: payload.userId });
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: {
        userRoles: {
          include: {
            role: true
          }
        },
        teamMemberships: {
          include: {
            team: true
          }
        }
      }
    });

    if (!user) {
      logger.error('❌ User not found in database', { userId: payload.userId });
      throw new AppError('User not found', 401);
    }

    logger.info('👤 User loaded successfully', {
      userId: user.id,
      email: user.email,
      userRoles: user.userRoles?.map(ur => ({
        roleId: ur.role?.id,
        roleName: ur.role?.name
      })),
      primaryRole: user.userRoles?.[0]?.role?.name || 'unknown',
      totalRoles: user.userRoles?.length || 0,
      teamMemberships: user.teamMemberships?.length || 0
    });

    // Note: isActive field not implemented in current schema
    // Consider adding isActive field to User model for user status management

    // Note: emailVerifiedAt field not implemented in current schema
    // Using emailVerified boolean field instead
    // Check if email is verified (if required)
    if (!user.emailVerified && process.env.REQUIRE_EMAIL_VERIFICATION === 'true') {
      throw new AppError('Email verification required', 401);
    }

    // Transform user object to match frontend expectations
    const transformedUser = {
      ...user,
      role: user.userRoles?.[0]?.role?.name || 'unknown',
      teams: user.teamMemberships?.map(tm => ({
        ...tm.team,
        role: tm.role
      })) || [],
      // Keep userRoles for authorization middleware
      userRoles: user.userRoles,
      // Keep teamMemberships for agency routes
      teamMemberships: user.teamMemberships
    };

    // Attach user and token to request
    (req as TypedRequestUser).user = transformedUser;
    (req as TypedRequestUser).token = token;

    logger.debug('User authenticated successfully', {
      userId: user.id,
      email: user.email
    });

    next();
  } catch (error: any) {
    logger.warn('Authentication failed', {
      error: error.message,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    if (error instanceof AppError) {
      next(error);
    } else if (error.code === AuthErrorCodes.TOKEN_EXPIRED) {
      next(new AppError('Token expired', 401));
    } else if (error.code === AuthErrorCodes.TOKEN_INVALID) {
      next(new AppError('Invalid token', 401));
    } else {
      next(new AppError('Authentication failed', 401));
    }
  }
};

/**
 * Optional authentication middleware - loads user if token is present
 */
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = JWTService.extractTokenFromHeader(authHeader);

    if (token) {
      const payload = JWTService.verifyAccessToken(token);
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        include: {
          userRoles: {
            include: {
              role: true
            }
          },
          teamMemberships: {
            include: {
              team: true
            }
          }
        }
      });

      if (user) {
        (req as TypedRequestUser).user = user;
        (req as TypedRequestUser).token = token;
      }
    }

    next();
  } catch (error: any) {
    // For optional auth, we don't fail on authentication errors
    logger.debug('Optional authentication failed', { error: error.message });
    next();
  }
};

/**
 * Role-based authorization middleware
 */
export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!isAuthenticated(req)) {
      next(new AppError('Authentication required', 401));
      return;
    }
    
    const typedReq = req as TypedRequestUser;

    // Enhanced role checking with multiple fallbacks
    const userRoles = typedReq.user.userRoles?.map((ur: any) => ur.role?.name).filter(Boolean) || [];
    const primaryRole = (typedReq.user as any).role || typedReq.user.userRoles?.[0]?.role?.name;
    
    // Check if user has any of the required roles
    const hasRole = roles.some(role => userRoles.includes(role));
    
    // Enhanced logging for debugging
    logger.info('🔍 Role authorization check', {
      userId: typedReq.user.id,
      email: typedReq.user.email,
      requiredRoles: roles,
      userRoles,
      primaryRole,
      hasRole,
      authorizationResult: hasRole ? 'ALLOWED' : 'DENIED'
    });

    if (!hasRole) {
      logger.warn('❌ Authorization failed - insufficient role', {
        userId: typedReq.user.id,
        email: typedReq.user.email,
        requiredRoles: roles,
        userRoles,
        primaryRole,
        reason: 'User does not have any of the required roles'
      });
      next(new AppError('Insufficient permissions', 403));
      return;
    }

    next();
  };
};

/**
 * Permission-based authorization middleware
 */
export const requirePermission = (resource: string, action: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!isAuthenticated(req)) {
      next(new AppError('Authentication required', 401));
      return;
    }
    
    const typedReq = req as TypedRequestUser;

    const userPermissions = typedReq.user.userRoles?.flatMap(ur => {
      try {
        // Handle permissions which might be stored as a string in the role object
        // This assumes permissions is stored as a JSON string in the database
        const role = ur.role as any; // Cast to any to access potential permissions property
        const permissionsStr = typeof role.permissions === 'string' ? role.permissions : '[]';
        const permissions = JSON.parse(permissionsStr);
        return permissions.map((p: any) => `${p.resource}:${p.action}`);
      } catch {
        return [];
      }
    }) || [];

    const requiredPermission = `${resource}:${action}`;
    const hasPermission = userPermissions.includes(requiredPermission) || 
                         userPermissions.includes(`${resource}:*`) ||
                         userPermissions.includes('*:*');

    if (!hasPermission) {
      logger.warn('Authorization failed - insufficient permission', {
        userId: typedReq.user.id,
        requiredPermission,
        userPermissions
      });
      next(new AppError('Insufficient permissions', 403));
      return;
    }

    next();
  };
};

/**
 * Team membership authorization middleware
 */
export const requireTeamMembership = (teamIdParam: string = 'teamId') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!isAuthenticated(req)) {
      next(new AppError('Authentication required', 401));
      return;
    }
    
    const typedReq = req as TypedRequestUser;

    const teamId = req.params[teamIdParam];
    if (!teamId) {
      next(new AppError('Team ID required', 400));
      return;
    }

    const userTeams = typedReq.user.teamMemberships?.map((tm: any) => tm.teamId) || [];
    const isMember = userTeams.includes(teamId);

    if (!isMember) {
      logger.warn('Authorization failed - not team member', {
        userId: typedReq.user.id,
        teamId,
        userTeams
      });
      next(new AppError('Team membership required', 403));
      return;
    }

    next();
  };
};

/**
 * Team role authorization middleware
 */
export const requireTeamRole = (teamIdParam: string = 'teamId', ...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!isAuthenticated(req)) {
      next(new AppError('Authentication required', 401));
      return;
    }
    
    const typedReq = req as TypedRequestUser;

    const teamId = req.params[teamIdParam];
    if (!teamId) {
      next(new AppError('Team ID required', 400));
      return;
    }

    const teamMembership = typedReq.user.teamMemberships?.find((tm: any) => tm.teamId === teamId);
    if (!teamMembership) {
      next(new AppError('Team membership required', 403));
      return;
    }

    const hasRole = roles.includes(teamMembership.role);
    if (!hasRole) {
      logger.warn('Authorization failed - insufficient team role', {
        userId: typedReq.user.id,
        teamId,
        requiredRoles: roles,
        userRole: teamMembership.role
      });
      next(new AppError('Insufficient team permissions', 403));
      return;
    }

    next();
  };
};

/**
 * Rate limiting middleware for authentication endpoints
 */
export const authRateLimit = (maxAttempts?: number, windowMs?: number) => {
  // Development vs Production settings
  const isDevelopment = process.env.NODE_ENV === 'development';
  const defaultMaxAttempts = isDevelopment ? 1000 : 5; // Very high limit for dev
  const defaultWindowMs = isDevelopment ? 60 * 1000 : 15 * 60 * 1000; // 1 minute for dev, 15 minutes for prod
  
  const finalMaxAttempts = maxAttempts ?? defaultMaxAttempts;
  const finalWindowMs = windowMs ?? defaultWindowMs;
  
  const attempts = new Map<string, { count: number; resetTime: number }>();

  return (req: Request, res: Response, next: NextFunction): void => {
    // Skip rate limiting entirely for localhost in development
    if (isDevelopment && (req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1')) {
      next();
      return;
    }
    
    const key = req.ip + ':' + (req.body.email || 'unknown');
    const now = Date.now();

    const userAttempts = attempts.get(key);
    if (userAttempts && now < userAttempts.resetTime) {
      if (userAttempts.count >= finalMaxAttempts) {
        logger.warn('Rate limit exceeded for authentication', {
          ip: req.ip,
          email: req.body.email,
          attempts: userAttempts.count,
          maxAttempts: finalMaxAttempts,
          windowMs: finalWindowMs,
          environment: process.env.NODE_ENV
        });
        next(new AppError('Too many authentication attempts. Please try again later.', 429));
        return;
      }
      userAttempts.count++;
    } else {
      attempts.set(key, { count: 1, resetTime: now + finalWindowMs });
    }

    // Clean up expired entries
    for (const [k, v] of attempts.entries()) {
      if (now >= v.resetTime) {
        attempts.delete(k);
      }
    }

    next();
  };
};

/**
 * Two-factor authentication middleware
 */
export const requireTwoFactor = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!isAuthenticated(req)) {
      next(new AppError('Authentication required', 401));
      return;
    }
    
    const typedReq = req as TypedRequestUser;

    // Check if user has 2FA enabled
    if (!typedReq.user.twoFactorEnabled) {
      next(); // Skip 2FA if not enabled
      return;
    }

    // Check if 2FA session is valid
    const sessionValid = (req as any).session?.twoFactorAuthenticated && 
                        (req as any).session?.twoFactorUserId === typedReq.user.id;
    if (sessionValid) {
      next();
      return;
    }

    // Require 2FA verification
    next(new AppError('Two-factor authentication required', 403));
  } catch (error) {
    logger.error('Two-factor authentication check failed', error);
    next(new AppError('Authentication error', 500));
  }
};

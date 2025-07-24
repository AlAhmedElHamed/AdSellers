import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { JWTService } from '../utils/jwt';
import { logger } from '../utils/logger';
import { AuthenticatedRequest, AuthError, AuthErrorCodes } from '../types/auth';
import { AppError } from './errorHandler';

const prisma = new PrismaClient();

/**
 * Authentication middleware - verifies JWT token and loads user
 */
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = JWTService.extractTokenFromHeader(authHeader);

    if (!token) {
      throw new AppError('Authentication token required', 401);
    }

    // Verify and decode token
    const payload = JWTService.verifyAccessToken(token);

    // Load user from database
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
      throw new AppError('User not found', 401);
    }

    // Note: isActive field not implemented in current schema
    // Consider adding isActive field to User model for user status management

    // Note: emailVerifiedAt field not implemented in current schema
    // Using emailVerified boolean field instead
    // Check if email is verified (if required)
    if (!user.emailVerified && process.env.REQUIRE_EMAIL_VERIFICATION === 'true') {
      throw new AppError('Email verification required', 401);
    }

    // Attach user and token to request
    req.user = user as any;
    req.token = token;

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
  req: AuthenticatedRequest,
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
        req.user = user as any;
        req.token = token;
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
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401));
      return;
    }

    const userRoles = req.user.userRoles?.map(ur => ur.role.name) || [];
    const hasRole = roles.some(role => userRoles.includes(role));

    if (!hasRole) {
      logger.warn('Authorization failed - insufficient role', {
        userId: req.user.id,
        requiredRoles: roles,
        userRoles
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
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401));
      return;
    }

    const userPermissions = req.user.userRoles?.flatMap(ur => {
      try {
        const permissionsStr = typeof ur.role.permissions === 'string' ? ur.role.permissions : '[]';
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
        userId: req.user.id,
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
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401));
      return;
    }

    const teamId = req.params[teamIdParam];
    if (!teamId) {
      next(new AppError('Team ID required', 400));
      return;
    }

    const userTeams = req.user.teamMemberships?.map(tm => tm.teamId) || [];
    const isMember = userTeams.includes(teamId);

    if (!isMember) {
      logger.warn('Authorization failed - not team member', {
        userId: req.user.id,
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
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401));
      return;
    }

    const teamId = req.params[teamIdParam];
    if (!teamId) {
      next(new AppError('Team ID required', 400));
      return;
    }

    const teamMembership = req.user.teamMemberships?.find(tm => tm.teamId === teamId);
    if (!teamMembership) {
      next(new AppError('Team membership required', 403));
      return;
    }

    const hasRole = roles.includes(teamMembership.role);
    if (!hasRole) {
      logger.warn('Authorization failed - insufficient team role', {
        userId: req.user.id,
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
export const authRateLimit = (maxAttempts: number = 5, windowMs: number = 15 * 60 * 1000) => {
  const attempts = new Map<string, { count: number; resetTime: number }>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip + ':' + (req.body.email || 'unknown');
    const now = Date.now();

    const userAttempts = attempts.get(key);
    if (userAttempts && now < userAttempts.resetTime) {
      if (userAttempts.count >= maxAttempts) {
        logger.warn('Rate limit exceeded for authentication', {
          ip: req.ip,
          email: req.body.email,
          attempts: userAttempts.count
        });
        next(new AppError('Too many authentication attempts. Please try again later.', 429));
        return;
      }
      userAttempts.count++;
    } else {
      attempts.set(key, { count: 1, resetTime: now + windowMs });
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
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError('Authentication required', 401));
      return;
    }

    // Check if user has 2FA enabled
    if (!req.user.twoFactorEnabled) {
      next(); // Skip 2FA if not enabled
      return;
    }

    // Check if 2FA was already verified in this session
    const twoFactorVerified = req.session?.twoFactorVerified;
    if (twoFactorVerified) {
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

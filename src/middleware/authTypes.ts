import { Request } from 'express';
import { User } from '@prisma/client';

/**
 * Extends Express Request with strongly typed user property
 * This ensures proper typing for authenticated requests
 */
export interface TypedRequestUser extends Request {
  user: User & {
    userRoles?: {
      role: {
        id: string;
        name: string;
      }
    }[];
    teamMemberships?: {
      teamId: string;
      role: string;
      team: {
        id: string;
        name: string;
      }
    }[];
  };
  token?: string;
}

/**
 * Type guard to check if request is authenticated
 * @param req Express request
 * @returns Boolean indicating if request has a user property
 */
export function isAuthenticated(req: Request): req is TypedRequestUser {
  return req.user !== undefined;
}

/**
 * Safely get user from request with proper typing
 * @param req Express request
 * @returns Typed user object or undefined
 */
export function getAuthUser(req: Request): TypedRequestUser['user'] | undefined {
  if (isAuthenticated(req)) {
    return req.user;
  }
  return undefined;
}

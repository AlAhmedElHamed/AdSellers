import jwt from 'jsonwebtoken';
import { config } from '../config/index';
import { JwtPayload, AuthError, AuthErrorCodes } from '../types/auth';
import { logger } from './logger';

export class JWTService {
  // Extended token expiry for development to prevent quick expiration during dashboard testing
  private static readonly ACCESS_TOKEN_EXPIRY = process.env.NODE_ENV === 'development' ? '2h' : '15m';
  private static readonly REFRESH_TOKEN_EXPIRY = '7d';
  private static readonly RESET_TOKEN_EXPIRY = '1h';
  private static readonly VERIFY_TOKEN_EXPIRY = '24h';

  /**
   * Generate access token
   */
  static generateAccessToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
    try {
      return jwt.sign(payload, config.jwt.secret, {
        expiresIn: this.ACCESS_TOKEN_EXPIRY,
        issuer: config.app.name,
        audience: config.app.url,
      });
    } catch (error) {
      logger.error('Failed to generate access token', error);
      throw new Error('Token generation failed');
    }
  }

  /**
   * Generate refresh token
   */
  static generateRefreshToken(userId: string): string {
    try {
      return jwt.sign(
        { userId, type: 'refresh' },
        config.jwt.refreshSecret,
        {
          expiresIn: this.REFRESH_TOKEN_EXPIRY,
          issuer: config.app.name,
          audience: config.app.url,
        }
      );
    } catch (error) {
      logger.error('Failed to generate refresh token', error);
      throw new Error('Refresh token generation failed');
    }
  }

  /**
   * Generate password reset token
   */
  static generateResetToken(userId: string, email: string): string {
    try {
      return jwt.sign(
        { userId, email, type: 'reset' },
        config.jwt.secret,
        {
          expiresIn: this.RESET_TOKEN_EXPIRY,
          issuer: config.app.name,
          audience: config.app.url,
        }
      );
    } catch (error) {
      logger.error('Failed to generate reset token', error);
      throw new Error('Reset token generation failed');
    }
  }

  /**
   * Generate email verification token
   */
  static generateVerificationToken(userId: string, email: string): string {
    try {
      return jwt.sign(
        { userId, email, type: 'verify' },
        config.jwt.secret,
        {
          expiresIn: this.VERIFY_TOKEN_EXPIRY,
          issuer: config.app.name,
          audience: config.app.url,
        }
      );
    } catch (error) {
      logger.error('Failed to generate verification token', error);
      throw new Error('Verification token generation failed');
    }
  }

  /**
   * Verify and decode access token
   */
  static verifyAccessToken(token: string): JwtPayload {
    try {
      const decoded = jwt.verify(token, config.jwt.secret, {
        issuer: config.app.name,
        audience: config.app.url,
      }) as JwtPayload;

      return decoded;
    } catch (error) {
      logger.warn('Access token verification failed', { error: error instanceof Error ? error.message : String(error) });
      
      if (error instanceof jwt.TokenExpiredError) {
        const authError: AuthError = new Error('Token expired') as AuthError;
        authError.code = AuthErrorCodes.TOKEN_EXPIRED;
        authError.statusCode = 401;
        throw authError;
      }

      const authError: AuthError = new Error('Invalid token') as AuthError;
      authError.code = AuthErrorCodes.TOKEN_INVALID;
      authError.statusCode = 401;
      throw authError;
    }
  }

  /**
   * Verify refresh token
   */
  static verifyRefreshToken(token: string): { userId: string; type: string } {
    try {
      const decoded = jwt.verify(token, config.jwt.refreshSecret, {
        issuer: config.app.name,
        audience: config.app.url,
      }) as { userId: string; type: string };

      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type');
      }

      return decoded;
    } catch (error) {
      logger.warn('Refresh token verification failed', { error: error instanceof Error ? error.message : String(error) });
      
      const authError: AuthError = new Error('Invalid refresh token') as AuthError;
      authError.code = AuthErrorCodes.TOKEN_INVALID;
      authError.statusCode = 401;
      throw authError;
    }
  }

  /**
   * Verify reset token
   */
  static verifyResetToken(token: string): { userId: string; email: string; type: string } {
    try {
      const decoded = jwt.verify(token, config.jwt.secret, {
        issuer: config.app.name,
        audience: config.app.url,
      }) as { userId: string; email: string; type: string };

      if (decoded.type !== 'reset') {
        throw new Error('Invalid token type');
      }

      return decoded;
    } catch (error) {
      logger.warn('Reset token verification failed', { error: error instanceof Error ? error.message : String(error) });
      
      const authError: AuthError = new Error('Invalid reset token') as AuthError;
      authError.code = AuthErrorCodes.TOKEN_INVALID;
      authError.statusCode = 401;
      throw authError;
    }
  }

  /**
   * Verify email verification token
   */
  static verifyVerificationToken(token: string): { userId: string; email: string; type: string } {
    try {
      const decoded = jwt.verify(token, config.jwt.secret, {
        issuer: config.app.name,
        audience: config.app.url,
      }) as { userId: string; email: string; type: string };

      if (decoded.type !== 'verify') {
        throw new Error('Invalid token type');
      }

      return decoded;
    } catch (error) {
      logger.warn('Verification token verification failed', { error: error instanceof Error ? error.message : String(error) });
      
      const authError: AuthError = new Error('Invalid verification token') as AuthError;
      authError.code = AuthErrorCodes.TOKEN_INVALID;
      authError.statusCode = 401;
      throw authError;
    }
  }

  /**
   * Extract token from Authorization header
   */
  static extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader) {
      return null;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }

    return parts[1];
  }

  /**
   * Get token expiry time in seconds
   */
  static getTokenExpiryTime(expiryString: string): number {
    const unit = expiryString.slice(-1);
    const value = parseInt(expiryString.slice(0, -1));

    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 60 * 60;
      case 'd': return value * 24 * 60 * 60;
      default: return 900; // 15 minutes default
    }
  }

  /**
   * Check if token is expired
   */
  static isTokenExpired(token: string): boolean {
    try {
      const decoded = jwt.decode(token) as { exp: number };
      if (!decoded || !decoded.exp) {
        return true;
      }

      return Date.now() >= decoded.exp * 1000;
    } catch (error) {
      return true;
    }
  }

  /**
   * Get token remaining time in seconds
   */
  static getTokenRemainingTime(token: string): number {
    try {
      const decoded = jwt.decode(token) as { exp: number };
      if (!decoded || !decoded.exp) {
        return 0;
      }

      const remaining = decoded.exp * 1000 - Date.now();
      return Math.max(0, Math.floor(remaining / 1000));
    } catch (error) {
      return 0;
    }
  }
}

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';
import { config } from '../config';
import { AuthErrorCodes } from '../types/auth';

const prisma = new PrismaClient();

export interface LoginRequest {
  email: string;
  password: string;
  twoFactorCode?: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: any;
  accessToken?: string;
  refreshToken?: string;
  message?: string;
  error?: string;
  requiresTwoFactor?: boolean;
  tempToken?: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

class AuthService {
  /**
   * Login user with email and password
   */
  static async login(loginData: LoginRequest): Promise<AuthResponse> {
    try {
      const { email, password, twoFactorCode } = loginData;
      
      logger.info('Attempting login for email:', email);
      
      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        select: {
          id: true,
          email: true,
          password: true,
          name: true,
          status: true,
          emailVerified: true,
          twoFactorEnabled: true,
          twoFactorSecret: true
        }
      });
      
      if (!user) {
        logger.warn('Login failed: User not found', { email });
        return {
          success: false,
          error: AuthErrorCodes.INVALID_CREDENTIALS,
          message: 'Invalid email or password'
        };
      }
      
      if (user.status !== 'active') {
        logger.warn('Login failed: User account is inactive', { email });
        return {
          success: false,
          error: AuthErrorCodes.ACCOUNT_DISABLED,
          message: 'Account is disabled'
        };
      }
      
      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (!isPasswordValid) {
        logger.warn('Login failed: Invalid password', { email });
        return {
          success: false,
          error: AuthErrorCodes.INVALID_CREDENTIALS,
          message: 'Invalid email or password'
        };
      }
      
      // Check if 2FA is enabled and handle verification
      if (user.twoFactorEnabled) {
        if (!twoFactorCode) {
          // First step: password verified, but 2FA required
          logger.info('2FA required for user', { userId: user.id });
          
          // Generate a temporary token for 2FA verification
          const tempToken = jwt.sign(
            { userId: user.id, step: '2fa_pending' },
            config.jwt.secret,
            { expiresIn: '10m' } // 10 minutes to complete 2FA
          );
          
          return {
            success: false,
            requiresTwoFactor: true,
            tempToken,
            message: 'Two-factor authentication required'
          };
        } else {
          // Second step: verify 2FA code
          const { TwoFactorService } = await import('./TwoFactorService');
          const is2FAValid = await TwoFactorService.verify2FAToken(user.id, twoFactorCode);
          
          if (!is2FAValid) {
            logger.warn('Login failed: Invalid 2FA code', { userId: user.id });
            return {
              success: false,
              error: AuthErrorCodes.INVALID_CREDENTIALS,
              message: 'Invalid 2FA code'
            };
          }
          
          logger.info('2FA verification successful', { userId: user.id });
        }
      }
      
      // Get user role from UserRole table
      const userRole = await prisma.userRole.findFirst({
        where: { userId: user.id },
        include: { role: true }
      });
      
      // Generate tokens
      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        role: userRole?.role.name || 'user'
      };
      
      const accessToken = jwt.sign(
        tokenPayload,
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );
      
      const refreshToken = jwt.sign(
        { userId: user.id },
        config.jwt.refreshSecret,
        { expiresIn: config.jwt.refreshExpiresIn }
      );
      
      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() }
      });
      
      logger.info('Login successful', { userId: user.id, email });
      
      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: userRole?.role.name || 'user'
        },
        accessToken,
        refreshToken,
        message: 'Login successful'
      };
      
    } catch (error) {
      logger.error('Login error:', error);
      return {
        success: false,
        error: AuthErrorCodes.INTERNAL_ERROR,
        message: 'Internal server error'
      };
    }
  }
  
  /**
   * Register new user
   */
  static async register(registerData: RegisterRequest): Promise<AuthResponse> {
    try {
      const { email, password, name, role = 'user' } = registerData;
      
      logger.info('Attempting registration for email:', email);
      
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase() }
      });
      
      if (existingUser) {
        logger.warn('Registration failed: User already exists', { email });
        return {
          success: false,
          error: AuthErrorCodes.USER_EXISTS,
          message: 'User with this email already exists'
        };
      }
      
      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      
      // Create user
      const user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          password: hashedPassword,
          name,
          status: 'active',
          emailVerified: null
        },
        select: {
          id: true,
          email: true,
          name: true
        }
      });
      
      // Create user role if specified
      if (role !== 'user') {
        const roleRecord = await prisma.role.findUnique({
          where: { name: role }
        });
        
        if (roleRecord) {
          await prisma.userRole.create({
            data: {
              userId: user.id,
              roleId: roleRecord.id
            }
          });
        }
      }
      
      logger.info('Registration successful', { userId: user.id, email });
      
      return {
        success: true,
        user,
        message: 'Registration successful'
      };
      
    } catch (error) {
      logger.error('Registration error:', error);
      return {
        success: false,
        error: AuthErrorCodes.INTERNAL_ERROR,
        message: 'Internal server error'
      };
    }
  }
  
  /**
   * Logout user (invalidate tokens)
   */
  static async logout(userId: string): Promise<{ success: boolean; message: string }> {
    try {
      logger.info('User logout', { userId });
      
      // In a real implementation, you might want to:
      // 1. Add tokens to a blacklist
      // 2. Update user's last logout time
      // 3. Clear any active sessions
      
      await prisma.user.update({
        where: { id: userId },
        data: { lastLogout: new Date() }
      });
      
      return {
        success: true,
        message: 'Logout successful'
      };
      
    } catch (error) {
      logger.error('Logout error:', error);
      return {
        success: false,
        message: 'Logout failed'
      };
    }
  }
  
  /**
   * Refresh access token
   */
  static async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret) as { userId: string };
      
      // Get user
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          name: true,
          status: true
        }
      });
      
      if (!user || user.status !== 'active') {
        return {
          success: false,
          error: AuthErrorCodes.INVALID_TOKEN,
          message: 'Invalid refresh token'
        };
      }
      
      // Get user role from UserRole table
      const userRole = await prisma.userRole.findFirst({
        where: { userId: user.id },
        include: { role: true }
      });
      
      // Generate new access token
      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        role: userRole?.role.name || 'user'
      };
      
      const accessToken = jwt.sign(
        tokenPayload,
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );
      
      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: userRole?.role.name || 'user'
        },
        accessToken,
        refreshToken,
        message: 'Token refreshed successfully'
      };
      
    } catch (error) {
      logger.error('Token refresh error:', error);
      return {
        success: false,
        error: AuthErrorCodes.INVALID_TOKEN,
        message: 'Invalid refresh token'
      };
    }
  }
  
  /**
   * Verify JWT token
   */
  static async verifyToken(token: string): Promise<TokenPayload | null> {
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as TokenPayload;
      return decoded;
    } catch (error) {
      logger.error('Token verification error:', error);
      return null;
    }
  }
  
  /**
   * Get user by ID
   */
  static async getUserById(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          status: true,
          emailVerified: true,
          createdAt: true,
          lastLoginAt: true
        }
      });
      
      if (!user) return null;
      
      // Get user role
      const userRole = await prisma.userRole.findFirst({
        where: { userId: user.id },
        include: { role: true }
      });
      
      return {
        ...user,
        role: userRole?.role.name || 'user',
        isActive: user.status === 'active'
      };
    } catch (error) {
      logger.error('Get user by ID error:', error);
      return null;
    }
  }
}

export default AuthService;
export { AuthService };
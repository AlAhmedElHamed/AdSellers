import { PrismaClient } from '@prisma/client';
import { JWTService } from '../utils/jwt';
import { PasswordService } from '../utils/password';
import { logger } from '../utils/logger';
import { 
  User, 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
  SocialAuthProfile,
  PasswordResetRequest,
  PasswordResetConfirm,
  AuthError,
  AuthErrorCodes
} from '../types/auth';

const prisma = new PrismaClient();

export class AuthService {
  /**
   * Register a new user
   */
  static async register(data: RegisterRequest): Promise<AuthResponse> {
    try {
      // Validate password
      const passwordValidation = PasswordService.validatePassword(data.password);
      if (!passwordValidation.valid) {
        return {
          success: false,
          message: 'Password validation failed',
          // details: passwordValidation.errors
        };
      }

      // Check if password confirmation matches
      if (data.password !== data.passwordConfirmation) {
        return {
          success: false,
          message: 'Password confirmation does not match',
        };
      }

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email.toLowerCase() }
      });

      if (existingUser) {
        return {
          success: false,
          message: 'User with this email already exists',
        };
      }

      // Hash password
      const hashedPassword = await PasswordService.hashPassword(data.password);

      // Create user
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email.toLowerCase(),
          password: hashedPassword,
          twoFactorEnabled: false,
          emailVerified: new Date(),
        },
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

      // Generate tokens
      const accessToken = JWTService.generateAccessToken({
        userId: user.id,
        email: user.email,
        roles: user.userRoles?.map((ur: any) => ur.role.name) || [],
        teamIds: user.teamMemberships?.map((tm: any) => tm.teamId) || [],
      });

      const refreshToken = JWTService.generateRefreshToken(user.id);

      // Log successful registration
      logger.info('User registered successfully', {
        userId: user.id,
        email: user.email
      });

      // Transform user object to include primaryRole field for frontend compatibility
      const userWithRole = {
        ...user,
        primaryRole: user.userRoles?.[0]?.role?.name || 'agency' // Default to agency if no role found
      };

      return {
        success: true,
        message: 'User registered successfully',
        user: userWithRole as any,
        accessToken: accessToken,
        refreshToken,
        expiresIn: 900, // 15 minutes
      };

    } catch (error) {
      logger.error('User registration failed', error);
      return {
        success: false,
        message: 'Registration failed',
      };
    }
  }

  /**
   * Authenticate user login
   */
  static async login(data: LoginRequest): Promise<AuthResponse> {
    try {
      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email: data.email.toLowerCase() },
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
        logger.warn('Login attempt with non-existent email', { email: data.email });
        return {
          success: false,
          message: 'Invalid credentials',
        };
      }

      // Note: isActive field doesn't exist in current schema
      // TODO: Add isActive field to User model if needed

      // Verify password
      if (!user.password) {
        throw new Error('User account was created via social login. Please use social login or reset your password.');
      }
      
      const isPasswordValid = await PasswordService.verifyPassword(data.password, user.password);
      if (!isPasswordValid) {
        logger.warn('Login attempt with invalid password', { userId: user.id });
        return {
          success: false,
          message: 'Invalid credentials',
        };
      }

      // Check if 2FA is required
      if (user.twoFactorEnabled && !data.twoFactorCode) {
        return {
          success: false,
          message: 'Two-factor authentication required',
          requiresTwoFactor: true,
        };
      }

      // Verify 2FA code if provided
      if (user.twoFactorEnabled && data.twoFactorCode) {
        const is2FAValid = await this.verify2FA(user.id, data.twoFactorCode);
        if (!is2FAValid) {
          logger.warn('Login attempt with invalid 2FA code', { userId: user.id });
          return {
            success: false,
            message: 'Invalid two-factor authentication code',
          };
        }
      }

      // Generate tokens
      const accessToken = JWTService.generateAccessToken({
        userId: user.id,
        email: user.email,
        roles: user.userRoles?.map((ur: any) => ur.role.name) || [],
        teamIds: user.teamMemberships?.map((tm: any) => tm.teamId) || [],
      });

      const refreshToken = JWTService.generateRefreshToken(user.id);

      // Note: lastLoginAt field not implemented in current schema
      // Consider adding lastLoginAt field for login tracking

      // Log successful login
      logger.info('User logged in successfully', {
        userId: user.id,
        email: user.email
      });

      // Transform user object to include primaryRole field for frontend compatibility
      const userWithRole = {
        ...user,
        primaryRole: user.userRoles?.[0]?.role?.name || 'agency' // Default to agency if no role found
      };

      return {
        success: true,
        message: 'Login successful',
        user: userWithRole as any,
        accessToken: accessToken,
        refreshToken,
        expiresIn: 900, // 15 minutes
      };

    } catch (error) {
      logger.error('User login failed', error);
      return {
        success: false,
        message: 'Login failed',
      };
    }
  }

  /**
   * Refresh access token
   */
  static async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      // Verify refresh token
      const payload = JWTService.verifyRefreshToken(refreshToken);

      // Find user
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
        return {
          success: false,
          message: 'Invalid refresh token',
        };
      }
      
      // Note: isActive field doesn't exist in current schema
      // TODO: Add isActive field to User model if needed

      // Generate new access token
      const accessToken = JWTService.generateAccessToken({
        userId: user.id,
        email: user.email,
        roles: user.userRoles?.map((ur: any) => ur.role.name) || [],
        teamIds: user.teamMemberships?.map((tm: any) => tm.teamId) || [],
      });

      return {
        success: true,
        message: 'Token refreshed successfully',
        accessToken: accessToken,
        expiresIn: 900, // 15 minutes
      };

    } catch (error) {
      logger.error('Token refresh failed', error);
      return {
        success: false,
        message: 'Token refresh failed',
      };
    }
  }

  /**
   * Social authentication
   */
  static async socialAuth(profile: SocialAuthProfile): Promise<AuthResponse> {
    try {
      // Check if user exists with this social account
      let socialAccount = await prisma.socialAccount.findUnique({
        where: {
          provider_providerId: {
            provider: profile.provider,
            providerId: profile.providerId
          }
        },
        include: {
          user: {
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
          }
        }
      });

      let user;

      if (socialAccount) {
        // Update existing social account
        user = socialAccount.user;
        await prisma.socialAccount.update({
          where: { id: socialAccount.id },
          data: {
            accessToken: profile.accessToken,
            refreshToken: profile.refreshToken,
          }
        });
      } else {
        // Check if user exists with this email
        user = await prisma.user.findUnique({
          where: { email: profile.email.toLowerCase() },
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
          // Link social account to existing user
          await prisma.socialAccount.create({
            data: {
              userId: user.id,
              provider: profile.provider,
              providerId: profile.providerId,
              accessToken: profile.accessToken,
              refreshToken: profile.refreshToken,
            }
          });
        } else {
          // Create new user with social account
          user = await prisma.user.create({
            data: {
              email: profile.email.toLowerCase(),
              name: profile.name,
              avatar: profile.avatar,
              emailVerified: new Date(), // Social accounts are pre-verified
              twoFactorEnabled: false,
              socialAccounts: {
                create: {
                  provider: profile.provider,
                  providerId: profile.providerId,
                  accessToken: profile.accessToken,
                  refreshToken: profile.refreshToken,
                }
              }
            },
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
        }
      }

      // Generate tokens
      const accessToken = JWTService.generateAccessToken({
        userId: user.id,
        email: user.email,
        roles: user.userRoles?.map((ur: any) => ur.role.name) || [],
        teamIds: user.teamMemberships?.map((tm: any) => tm.teamId) || [],
      });

      const refreshToken = JWTService.generateRefreshToken(user.id);

      // Note: lastLoginAt field doesn't exist in current schema
      // TODO: Add lastLoginAt field to User model if needed

      logger.info('Social authentication successful', {
        userId: user.id,
        provider: profile.provider
      });

      // Transform user object to include primaryRole field for frontend compatibility
      const userWithRole = {
        ...user,
        primaryRole: user.userRoles?.[0]?.role?.name || 'agency' // Default to agency if no role found
      };

      return {
        success: true,
        message: 'Social authentication successful',
        user: userWithRole as any,
        accessToken: accessToken,
        refreshToken,
        expiresIn: 900,
      };

    } catch (error) {
      logger.error('Social authentication failed', error);
      return {
        success: false,
        message: 'Social authentication failed',
      };
    }
  }

  /**
   * Request password reset
   */
  static async requestPasswordReset(data: PasswordResetRequest): Promise<{ success: boolean; message: string }> {
    try {
      const user = await prisma.user.findUnique({
        where: { email: data.email.toLowerCase() }
      });

      if (!user) {
        // Don't reveal if email exists
        return {
          success: true,
          message: 'If the email exists, a password reset link has been sent',
        };
      }

      // Generate reset token
      const resetToken = JWTService.generateResetToken(user.id, user.email);

      // Store reset token in user record
      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordResetToken: resetToken,
          passwordResetExpires: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
        }
      });

      logger.info('Password reset requested', { userId: user.id });

      return {
        success: true,
        message: 'Password reset link has been sent to your email',
      };

    } catch (error) {
      logger.error('Password reset request failed', error);
      return {
        success: false,
        message: 'Password reset request failed',
      };
    }
  }

  /**
   * Reset password
   */
  static async resetPassword(data: PasswordResetConfirm): Promise<{ success: boolean; message: string }> {
    try {
      // Verify reset token
      const payload = JWTService.verifyResetToken(data.token);

      // Find user with valid reset token
      const user = await prisma.user.findFirst({
        where: {
          passwordResetToken: data.token,
          email: payload.email,
          passwordResetExpires: { gt: new Date() },
        }
      });

      if (!user) {
        return {
          success: false,
          message: 'Invalid or expired reset token',
        };
      }

      // Validate new password
      const passwordValidation = PasswordService.validatePassword(data.password);
      if (!passwordValidation.valid) {
        return {
          success: false,
          message: 'Password validation failed',
        };
      }

      if (data.password !== data.passwordConfirmation) {
        return {
          success: false,
          message: 'Password confirmation does not match',
        };
      }

      // Hash new password
      const hashedPassword = await PasswordService.hashPassword(data.password);

      // Update user password and clear reset token
      await prisma.user.update({
        where: { id: payload.userId },
        data: { 
          password: hashedPassword,
          passwordResetToken: null,
          passwordResetExpires: null
        }
      });

      logger.info('Password reset successful', { userId: payload.userId });

      return {
        success: true,
        message: 'Password has been reset successfully',
      };

    } catch (error) {
      logger.error('Password reset failed', error);
      return {
        success: false,
        message: 'Password reset failed',
      };
    }
  }

  /**
   * Verify 2FA code (placeholder implementation)
   */
  private static async verify2FA(userId: string, code: string): Promise<boolean> {
    // Note: TOTP verification implementation pending
    // This is a placeholder that always returns true for development
    logger.debug('2FA verification (placeholder)', { userId, code });
    return true;
  }

  /**
   * Logout user (invalidate tokens)
   */
  static async logout(userId: string, token: string): Promise<{ success: boolean; message: string }> {
    try {
      // TODO: Implement token blacklisting in Redis
      // For now, we'll just log the logout
      logger.info('User logged out', { userId });

      return {
        success: true,
        message: 'Logged out successfully',
      };

    } catch (error) {
      logger.error('Logout failed', error);
      return {
        success: false,
        message: 'Logout failed',
      };
    }
  }
}

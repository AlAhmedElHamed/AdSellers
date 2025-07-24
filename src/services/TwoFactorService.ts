import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { PasswordService } from '../utils/password';
import { config } from '../config/index';
import { TwoFactorSetup } from '../types/auth';

const prisma = new PrismaClient();

export class TwoFactorService {
  /**
   * Generate 2FA secret and QR code for user
   */
  static async setup2FA(userId: string): Promise<TwoFactorSetup> {
    try {
      // Get user details
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Generate secret
      const secret = speakeasy.generateSecret({
        name: `${config.app.name} (${user.email})`,
        issuer: config.app.name,
        length: 32
      });

      // Generate QR code
      const qrCodeUrl = speakeasy.otpauthURL({
        secret: secret.ascii,
        label: user.email,
        issuer: config.app.name,
        encoding: 'ascii'
      });

      const qrCode = await QRCode.toDataURL(qrCodeUrl);

      // Generate backup codes
      const backupCodes = PasswordService.generateBackupCodes(10);
      const hashedBackupCodes = await PasswordService.hashBackupCodes(backupCodes);

      // Store 2FA secret (not enabled yet)
      await prisma.user.update({
        where: { id: userId },
        data: {
          twoFactorSecret: secret.base32,
          twoFactorRecoveryCodes: JSON.stringify(hashedBackupCodes),
          twoFactorEnabled: false, // Will be enabled after verification
        }
      });

      logger.info('2FA setup initiated', { userId });

      return {
        secret: secret.base32,
        qrCode,
        backupCodes
      };

    } catch (error) {
      logger.error('2FA setup failed', error);
      throw new Error('2FA setup failed');
    }
  }

  /**
   * Verify 2FA setup and enable 2FA for user
   */
  static async verify2FASetup(userId: string, token: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user || !user.twoFactorSecret) {
        return false;
      }

      // Verify the token
      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret,
        encoding: 'base32',
        token,
        window: 2 // Allow 2 time steps (60 seconds) tolerance
      });

      if (verified) {
        // Enable 2FA
        await prisma.user.update({
          where: { id: userId },
          data: {
            twoFactorEnabled: true,
            twoFactorConfirmedAt: new Date()
          }
        });

        logger.info('2FA enabled successfully', { userId });
        return true;
      }

      logger.warn('2FA verification failed', { userId });
      return false;

    } catch (error) {
      logger.error('2FA verification error', error);
      return false;
    }
  }

  /**
   * Verify 2FA token during login
   */
  static async verify2FAToken(userId: string, token: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
        return false;
      }

      // Check if it's a backup code
      if (token.length === 8 && /^\d+$/.test(token)) {
        return await this.verifyBackupCode(userId, token);
      }

      // Verify TOTP token
      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret,
        encoding: 'base32',
        token,
        window: 2 // Allow 2 time steps tolerance
      });

      if (verified) {
        logger.info('2FA token verified', { userId });
        return true;
      }

      logger.warn('2FA token verification failed', { userId });
      return false;

    } catch (error) {
      logger.error('2FA token verification error', error);
      return false;
    }
  }

  /**
   * Verify backup code
   */
  static async verifyBackupCode(userId: string, code: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user || !user.twoFactorRecoveryCodes) {
        return false;
      }
      const recoveryCodes = JSON.parse(user.twoFactorRecoveryCodes) as string[];
      // Verify backup code
      const isValid = await PasswordService.verifyBackupCode(code, recoveryCodes);

      if (isValid) {
        // Remove used backup code
        const updatedCodes = recoveryCodes.filter(async (hashedCode) => {
          return !(await PasswordService.verifyPassword(code, hashedCode));
        });

        await prisma.user.update({
          where: { id: userId },
          data: {
            twoFactorRecoveryCodes: JSON.stringify(updatedCodes)
          }
        });

        logger.info('2FA backup code used', { userId });
        return true;
      }

      logger.warn('Invalid 2FA backup code', { userId });
      return false;

    } catch (error) {
      logger.error('2FA backup code verification error', error);
      return false;
    }
  }

  /**
   * Disable 2FA for user
   */
  static async disable2FA(userId: string, password: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return false;
      }

      // Verify password before disabling 2FA
      if (!user.password) {
        return false;
      }

      const isPasswordValid = await PasswordService.verifyPassword(password, user.password);
      if (!isPasswordValid) {
        logger.warn('2FA disable attempt with invalid password', { userId });
        return false;
      }

      // Disable 2FA
      await prisma.user.update({
        where: { id: userId },
        data: {
          twoFactorEnabled: false,
          twoFactorSecret: null,
          twoFactorRecoveryCodes: null,
          twoFactorConfirmedAt: null
        }
      });

      logger.info('2FA disabled', { userId });
      return true;

    } catch (error) {
      logger.error('2FA disable error', error);
      return false;
    }
  }

  /**
   * Generate new backup codes
   */
  static async regenerateBackupCodes(userId: string): Promise<string[]> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user || !user.twoFactorEnabled) {
        throw new Error('2FA not enabled for user');
      }

      // Generate new backup codes
      const backupCodes = PasswordService.generateBackupCodes(10);
      const hashedBackupCodes = await PasswordService.hashBackupCodes(backupCodes);

      // Update user with new backup codes
      await prisma.user.update({
        where: { id: userId },
        data: {
          twoFactorRecoveryCodes: JSON.stringify(hashedBackupCodes)
        }
      });

      logger.info('2FA backup codes regenerated', { userId });
      return backupCodes;

    } catch (error) {
      logger.error('2FA backup code regeneration error', error);
      throw new Error('Failed to regenerate backup codes');
    }
  }

  /**
   * Get 2FA status for user
   */
  static async get2FAStatus(userId: string): Promise<{
    enabled: boolean;
    verified: boolean;
    backupCodesCount: number;
  }> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return {
          enabled: false,
          verified: false,
          backupCodesCount: 0
        };
      }

      return {
        enabled: user.twoFactorEnabled,
        verified: !!user.twoFactorConfirmedAt,
        backupCodesCount: user.twoFactorRecoveryCodes ? JSON.parse(user.twoFactorRecoveryCodes).length : 0
      };

    } catch (error) {
      logger.error('Get 2FA status error', error);
      return {
        enabled: false,
        verified: false,
        backupCodesCount: 0
      };
    }
  }

  /**
   * Send 2FA token via SMS (placeholder)
   */
  static async send2FASMS(userId: string, phoneNumber: string): Promise<boolean> {
    try {
      // Generate 6-digit SMS code
      const smsCode = Math.floor(100000 + Math.random() * 900000).toString();

      // Note: Using EmailVerification model temporarily for SMS storage
      // Consider creating dedicated SmsVerification model for production
      await prisma.emailVerification.create({
        data: {
          userId,
          email: phoneNumber, // Using email field for phone number temporarily
          token: await PasswordService.hashPassword(smsCode),
          type: 'SMS_2FA',
          expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
        }
      });

      // Note: SMS provider integration required for production (Twilio, AWS SNS, etc.)
      logger.info('2FA SMS code generated', { userId, phoneNumber });
      
      // In development, log the code (remove in production)
      if (process.env.NODE_ENV === 'development') {
        logger.debug('2FA SMS Code (DEV ONLY)', { smsCode });
      }

      return true;

    } catch (error) {
      logger.error('2FA SMS send error', error);
      return false;
    }
  }

  /**
   * Verify SMS 2FA code
   */
  static async verify2FASMS(userId: string, code: string): Promise<boolean> {
    try {
      const verification = await prisma.emailVerification.findFirst({
        where: {
          userId,
          type: 'SMS_2FA',
          expiresAt: { gt: new Date() },
          verified: false
        },
        orderBy: { createdAt: 'desc' }
      });

      if (!verification) {
        return false;
      }

      const isValid = await PasswordService.verifyPassword(code, verification.token);

      if (isValid) {
        // Mark as verified
        await prisma.emailVerification.update({
          where: { id: verification.id },
          data: { 
            verified: true,
            verifiedAt: new Date()
          }
        });

        logger.info('2FA SMS code verified', { userId });
        return true;
      }

      logger.warn('Invalid 2FA SMS code', { userId });
      return false;

    } catch (error) {
      logger.error('2FA SMS verification error', error);
      return false;
    }
  }

  /**
   * Send 2FA token via email (placeholder)
   */
  static async send2FAEmail(userId: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return false;
      }

      // Generate 6-digit email code
      const emailCode = Math.floor(100000 + Math.random() * 900000).toString();

      // Store email code with expiration (10 minutes)
      await prisma.emailVerification.create({
        data: {
          userId,
          email: user.email,
          token: await PasswordService.hashPassword(emailCode),
          type: 'TWO_FACTOR',
          expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
        }
      });

      // Note: Email service integration required for production
      logger.info('2FA email code generated', { userId, email: user.email });

      // In development, log the code (remove in production)
      if (process.env.NODE_ENV === 'development') {
        logger.debug('2FA Email Code (DEV ONLY)', { emailCode });
      }

      return true;

    } catch (error) {
      logger.error('2FA email send error', error);
      return false;
    }
  }

  /**
   * Verify email 2FA code
   */
  static async verify2FAEmail(userId: string, code: string): Promise<boolean> {
    try {
      const verification = await prisma.emailVerification.findFirst({
        where: {
          userId,
          type: 'TWO_FACTOR',
          expiresAt: { gt: new Date() },
          verified: false
        },
        orderBy: { createdAt: 'desc' }
      });

      if (!verification) {
        return false;
      }

      const isValid = await PasswordService.verifyPassword(code, verification.token);

      if (isValid) {
        // Mark as verified
        await prisma.emailVerification.update({
          where: { id: verification.id },
          data: { 
            verified: true,
            verifiedAt: new Date()
          }
        });

        logger.info('2FA email code verified', { userId });
        return true;
      }

      logger.warn('Invalid 2FA email code', { userId });
      return false;

    } catch (error) {
      logger.error('2FA email verification error', error);
      return false;
    }
  }
}

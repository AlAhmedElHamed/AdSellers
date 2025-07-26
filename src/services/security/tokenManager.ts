import crypto from 'crypto';
import { logger } from '../../utils/logger';
import { prisma } from '../../config/database';

/**
 * Token encryption and management service for secure ad account token storage
 */
export class TokenManager {
  private static instance: TokenManager;
  private readonly algorithm = 'aes-256-gcm';
  private readonly keyLength = 32;
  private readonly ivLength = 16;
  private readonly tagLength = 16;
  private readonly encryptionKey: Buffer;

  private constructor() {
    // Use environment variable for encryption key or generate one
    const keyString = process.env.TOKEN_ENCRYPTION_KEY;
    if (!keyString) {
      throw new Error('TOKEN_ENCRYPTION_KEY environment variable is required');
    }
    this.encryptionKey = Buffer.from(keyString, 'hex');
    
    if (this.encryptionKey.length !== this.keyLength) {
      throw new Error(`Encryption key must be ${this.keyLength} bytes (${this.keyLength * 2} hex characters)`);
    }
  }

  static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  /**
   * Encrypt a token for secure storage
   */
  encryptToken(token: string): string {
    try {
      const iv = crypto.randomBytes(this.ivLength);
      const cipher = crypto.createCipher(this.algorithm, this.encryptionKey);
      cipher.setAAD(Buffer.from('adsellers-token'));
      
      let encrypted = cipher.update(token, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      const tag = cipher.getAuthTag();
      
      // Combine iv + tag + encrypted data
      const combined = iv.toString('hex') + tag.toString('hex') + encrypted;
      return combined;
    } catch (error) {
      logger.error('Token encryption failed:', error);
      throw new Error('Failed to encrypt token');
    }
  }

  /**
   * Decrypt a token from storage
   */
  decryptToken(encryptedToken: string): string {
    try {
      // Extract components
      const ivHex = encryptedToken.slice(0, this.ivLength * 2);
      const tagHex = encryptedToken.slice(this.ivLength * 2, (this.ivLength + this.tagLength) * 2);
      const encrypted = encryptedToken.slice((this.ivLength + this.tagLength) * 2);
      
      const iv = Buffer.from(ivHex, 'hex');
      const tag = Buffer.from(tagHex, 'hex');
      
      const decipher = crypto.createDecipher(this.algorithm, this.encryptionKey);
      decipher.setAAD(Buffer.from('adsellers-token'));
      decipher.setAuthTag(tag);
      
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      logger.error('Token decryption failed:', error);
      throw new Error('Failed to decrypt token');
    }
  }

  /**
   * Store encrypted ad account tokens
   */
  async storeAdAccountTokens(
    userId: string,
    platform: string,
    tokens: {
      accessToken: string;
      refreshToken?: string;
      expiresAt?: Date;
    },
    permissions: string[] = []
  ): Promise<void> {
    try {
      const encryptedTokens = {
        accessToken: this.encryptToken(tokens.accessToken),
        refreshToken: tokens.refreshToken ? this.encryptToken(tokens.refreshToken) : null,
        expiresAt: tokens.expiresAt
      };

      await prisma.adAccountToken.upsert({
        where: {
          userId_platform: {
            userId,
            platform
          }
        },
        update: {
          encryptedTokens: JSON.stringify(encryptedTokens),
          permissions: JSON.stringify(permissions),
          expiresAt: tokens.expiresAt,
          lastUsed: new Date()
        },
        create: {
          userId,
          platform,
          encryptedTokens: JSON.stringify(encryptedTokens),
          permissions: JSON.stringify(permissions),
          expiresAt: tokens.expiresAt
        }
      });

      logger.info(`Stored encrypted tokens for user ${userId} on platform ${platform}`);
    } catch (error) {
      logger.error('Failed to store ad account tokens:', error);
      throw new Error('Failed to store tokens securely');
    }
  }

  /**
   * Retrieve and decrypt ad account tokens
   */
  async getAdAccountTokens(
    userId: string,
    platform: string
  ): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresAt?: Date;
    permissions: string[];
  } | null> {
    try {
      const tokenRecord = await prisma.adAccountToken.findUnique({
        where: {
          userId_platform: {
            userId,
            platform
          }
        }
      });

      if (!tokenRecord) {
        return null;
      }

      // Check if token is expired
      if (tokenRecord.expiresAt && tokenRecord.expiresAt < new Date()) {
        logger.warn(`Expired token found for user ${userId} on platform ${platform}`);
        return null;
      }

      const encryptedTokens = JSON.parse(tokenRecord.encryptedTokens);
      const permissions = JSON.parse(tokenRecord.permissions || '[]');

      const decryptedTokens = {
        accessToken: this.decryptToken(encryptedTokens.accessToken),
        refreshToken: encryptedTokens.refreshToken ? this.decryptToken(encryptedTokens.refreshToken) : undefined,
        expiresAt: tokenRecord.expiresAt,
        permissions
      };

      // Update last used timestamp
      await prisma.adAccountToken.update({
        where: { id: tokenRecord.id },
        data: { lastUsed: new Date() }
      });

      return decryptedTokens;
    } catch (error) {
      logger.error('Failed to retrieve ad account tokens:', error);
      throw new Error('Failed to retrieve tokens');
    }
  }

  /**
   * Validate token permissions
   */
  validatePermissions(requiredPermissions: string[], userPermissions: string[]): boolean {
    return requiredPermissions.every(permission => userPermissions.includes(permission));
  }

  /**
   * Refresh expired tokens
   */
  async refreshTokens(
    userId: string,
    platform: string,
    refreshTokenCallback: (refreshToken: string) => Promise<{
      accessToken: string;
      refreshToken?: string;
      expiresAt?: Date;
    }>
  ): Promise<boolean> {
    try {
      const currentTokens = await this.getAdAccountTokens(userId, platform);
      if (!currentTokens?.refreshToken) {
        return false;
      }

      const newTokens = await refreshTokenCallback(currentTokens.refreshToken);
      
      await this.storeAdAccountTokens(
        userId,
        platform,
        newTokens,
        currentTokens.permissions
      );

      logger.info(`Successfully refreshed tokens for user ${userId} on platform ${platform}`);
      return true;
    } catch (error) {
      logger.error('Token refresh failed:', error);
      return false;
    }
  }

  /**
   * Revoke and delete tokens
   */
  async revokeTokens(userId: string, platform: string): Promise<void> {
    try {
      await prisma.adAccountToken.delete({
        where: {
          userId_platform: {
            userId,
            platform
          }
        }
      });

      logger.info(`Revoked tokens for user ${userId} on platform ${platform}`);
    } catch (error) {
      logger.error('Failed to revoke tokens:', error);
      throw new Error('Failed to revoke tokens');
    }
  }

  /**
   * Clean up expired tokens
   */
  async cleanupExpiredTokens(): Promise<number> {
    try {
      const result = await prisma.adAccountToken.deleteMany({
        where: {
          expiresAt: {
            lt: new Date()
          }
        }
      });

      logger.info(`Cleaned up ${result.count} expired tokens`);
      return result.count;
    } catch (error) {
      logger.error('Failed to cleanup expired tokens:', error);
      return 0;
    }
  }

  /**
   * Generate a new encryption key (for setup)
   */
  static generateEncryptionKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }
}

export const tokenManager = TokenManager.getInstance();
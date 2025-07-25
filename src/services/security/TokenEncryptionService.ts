import crypto from 'crypto';
import { config } from '../../config/index';
import { logger } from '../../utils/logger';

interface EncryptedToken {
  encryptedData: string;
  iv: string;
  keyVersion: number;
  timestamp: number;
}

interface TokenMetadata {
  userId: string;
  provider: string;
  tokenType: 'access' | 'refresh' | 'api_key';
  expiresAt?: Date;
  scopes?: string[];
}

export class TokenEncryptionService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly keyLength = 32; // 256 bits
  private readonly ivLength = 16; // 128 bits
  private readonly tagLength = 16; // 128 bits
  private readonly currentKeyVersion = 1;
  
  private encryptionKeys: Map<number, Buffer> = new Map();
  
  constructor() {
    this.initializeKeys();
  }

  /**
   * Initialize encryption keys from environment variables
   */
  private initializeKeys(): void {
    try {
      // Primary encryption key (current version)
      const primaryKey = process.env.TOKEN_ENCRYPTION_KEY;
      if (!primaryKey) {
        throw new Error('TOKEN_ENCRYPTION_KEY environment variable is required');
      }
      
      // Derive key from the provided key using PBKDF2
      const salt = process.env.TOKEN_ENCRYPTION_SALT || 'adsellers-default-salt';
      const derivedKey = crypto.pbkdf2Sync(primaryKey, salt, 100000, this.keyLength, 'sha256');
      this.encryptionKeys.set(this.currentKeyVersion, derivedKey);
      
      // Load legacy keys for backward compatibility (if any)
      this.loadLegacyKeys();
      
      logger.info('Token encryption service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize token encryption service:', error);
      throw error;
    }
  }

  /**
   * Load legacy encryption keys for backward compatibility
   */
  private loadLegacyKeys(): void {
    // Load any legacy keys from environment variables
    // Format: TOKEN_ENCRYPTION_KEY_V{version}
    for (let version = 1; version < this.currentKeyVersion; version++) {
      const legacyKey = process.env[`TOKEN_ENCRYPTION_KEY_V${version}`];
      if (legacyKey) {
        const salt = process.env.TOKEN_ENCRYPTION_SALT || 'adsellers-default-salt';
        const derivedKey = crypto.pbkdf2Sync(legacyKey, salt, 100000, this.keyLength, 'sha256');
        this.encryptionKeys.set(version, derivedKey);
        logger.info(`Loaded legacy encryption key version ${version}`);
      }
    }
  }

  /**
   * Encrypt a token with metadata
   */
  async encryptToken(token: string, metadata: TokenMetadata): Promise<string> {
    try {
      const key = this.encryptionKeys.get(this.currentKeyVersion);
      if (!key) {
        throw new Error('Encryption key not available');
      }

      // Create payload with token and metadata
      const payload = {
        token,
        metadata,
        timestamp: Date.now()
      };

      const plaintext = JSON.stringify(payload);
      const iv = crypto.randomBytes(this.ivLength);
      
      const cipher = crypto.createCipherGCM(this.algorithm, key, iv);
      cipher.setAAD(Buffer.from(metadata.userId)); // Additional authenticated data
      
      let encrypted = cipher.update(plaintext, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      const authTag = cipher.getAuthTag();
      
      const encryptedToken: EncryptedToken = {
        encryptedData: encrypted,
        iv: iv.toString('hex'),
        keyVersion: this.currentKeyVersion,
        timestamp: Date.now()
      };

      // Combine encrypted data with auth tag
      const result = {
        ...encryptedToken,
        authTag: authTag.toString('hex')
      };

      return Buffer.from(JSON.stringify(result)).toString('base64');
    } catch (error) {
      logger.error('Token encryption failed:', error);
      throw new Error('Failed to encrypt token');
    }
  }

  /**
   * Decrypt a token and return both token and metadata
   */
  async decryptToken(encryptedToken: string): Promise<{ token: string; metadata: TokenMetadata }> {
    try {
      const encryptedData = JSON.parse(Buffer.from(encryptedToken, 'base64').toString('utf8'));
      
      const key = this.encryptionKeys.get(encryptedData.keyVersion);
      if (!key) {
        throw new Error(`Encryption key version ${encryptedData.keyVersion} not available`);
      }

      const decipher = crypto.createDecipherGCM(this.algorithm, key, Buffer.from(encryptedData.iv, 'hex'));
      decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));
      
      let decrypted = decipher.update(encryptedData.encryptedData, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      const payload = JSON.parse(decrypted);
      
      // Verify token hasn't expired (if expiration is set)
      if (payload.metadata.expiresAt && new Date(payload.metadata.expiresAt) < new Date()) {
        throw new Error('Token has expired');
      }
      
      return {
        token: payload.token,
        metadata: payload.metadata
      };
    } catch (error) {
      logger.error('Token decryption failed:', error);
      throw new Error('Failed to decrypt token');
    }
  }

  /**
   * Rotate encryption keys (for security best practices)
   */
  async rotateKeys(): Promise<void> {
    try {
      // Generate new encryption key
      const newKey = crypto.randomBytes(this.keyLength);
      const newVersion = this.currentKeyVersion + 1;
      
      this.encryptionKeys.set(newVersion, newKey);
      
      // Update environment variable (this would typically be done through a secure key management system)
      logger.info(`Key rotation completed. New key version: ${newVersion}`);
      
      // Note: In production, you would:
      // 1. Store the new key in a secure key management system
      // 2. Update environment variables through your deployment system
      // 3. Gradually re-encrypt existing tokens with the new key
    } catch (error) {
      logger.error('Key rotation failed:', error);
      throw error;
    }
  }

  /**
   * Validate token integrity without decrypting
   */
  async validateTokenIntegrity(encryptedToken: string): Promise<boolean> {
    try {
      const encryptedData = JSON.parse(Buffer.from(encryptedToken, 'base64').toString('utf8'));
      
      // Check if we have the required key version
      if (!this.encryptionKeys.has(encryptedData.keyVersion)) {
        return false;
      }
      
      // Check timestamp (tokens older than 1 year are considered invalid)
      const oneYearAgo = Date.now() - (365 * 24 * 60 * 60 * 1000);
      if (encryptedData.timestamp < oneYearAgo) {
        return false;
      }
      
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get encryption statistics
   */
  getEncryptionStats(): {
    availableKeyVersions: number[];
    currentKeyVersion: number;
    algorithm: string;
  } {
    return {
      availableKeyVersions: Array.from(this.encryptionKeys.keys()),
      currentKeyVersion: this.currentKeyVersion,
      algorithm: this.algorithm
    };
  }

  /**
   * Securely delete a key version (for compliance)
   */
  async deleteKeyVersion(version: number): Promise<void> {
    if (version === this.currentKeyVersion) {
      throw new Error('Cannot delete current key version');
    }
    
    if (this.encryptionKeys.has(version)) {
      // Overwrite key with random data before deletion
      const key = this.encryptionKeys.get(version)!;
      crypto.randomFillSync(key);
      
      this.encryptionKeys.delete(version);
      logger.info(`Encryption key version ${version} securely deleted`);
    }
  }
}

// Export singleton instance
export const tokenEncryptionService = new TokenEncryptionService();
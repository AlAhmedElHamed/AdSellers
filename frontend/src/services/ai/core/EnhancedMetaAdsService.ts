import * as bizSdk from 'facebook-nodejs-business-sdk';
import { logger } from '../../../utils/logger';
import { config } from '../../../config/index';
import { errorHandlingService, ErrorContext, FallbackStrategy } from './ErrorHandlingService';
import { AppError } from '../../../middleware/errorHandler';
import { db as prisma } from '../../../config/database';

// Handle different import structures
const sdk = bizSdk.default || bizSdk;
const {
  AdAccount,
  Campaign,
  AdSet,
  Ad,
  AdCreative,
  User,
  FacebookAdsApi
} = sdk || {};

export interface EnhancedMetaAdsConfig {
  appId: string;
  appSecret: string;
  accessToken?: string;
  adAccountId?: string;
  userId?: string;
}

export interface TokenInfo {
  accessToken: string;
  expiresAt: Date;
  refreshToken?: string;
  scopes: string[];
}

export interface ConnectionStatus {
  isConnected: boolean;
  lastChecked: Date;
  errorCount: number;
  lastError?: string;
}

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

export class EnhancedMetaAdsService {
  private api: typeof FacebookAdsApi;
  private config: EnhancedMetaAdsConfig;
  private isInitialized: boolean = false;
  private connectionStatus: ConnectionStatus;
  private tokenInfo?: TokenInfo;
  private retryConfig: RetryConfig;

  constructor(config: EnhancedMetaAdsConfig) {
    this.config = config;
    this.api = FacebookAdsApi;
    this.connectionStatus = {
      isConnected: false,
      lastChecked: new Date(),
      errorCount: 0
    };
    this.retryConfig = {
      maxRetries: 3,
      baseDelay: 1000,
      maxDelay: 10000,
      backoffMultiplier: 2
    };
    
    this.registerFallbacks();
  }

  /**
   * Register fallback strategies
   */
  private registerFallbacks(): void {
    const fallbackStrategies: FallbackStrategy[] = [
      {
        name: 'token-refresh',
        execute: () => this.refreshAccessToken(),
        priority: 90,
        timeout: 10000
      },
      {
        name: 'manual-mode',
        execute: () => this.enableManualMode(),
        priority: 20,
        timeout: 5000
      },
      {
        name: 'cached-campaign-data',
        execute: () => this.getCachedCampaignData(),
        priority: 15,
        timeout: 3000
      }
    ];

    fallbackStrategies.forEach(strategy => {
      errorHandlingService.registerFallback('meta-ads-connection', strategy);
      errorHandlingService.registerFallback('meta-ads-api-call', strategy);
    });
  }

  /**
   * Initialize the Meta Ads API with enhanced error handling
   */
  async initialize(): Promise<void> {
    try {
      if (!this.config.appId || !this.config.appSecret) {
        throw new AppError('Meta Ads API credentials are required', 400, 'MISSING_CREDENTIALS');
      }

      this.api.init(this.config.appId, this.config.appSecret, this.config.accessToken);
      
      // Validate connection
      await this.validateConnection();
      
      this.isInitialized = true;
      this.connectionStatus.isConnected = true;
      this.connectionStatus.errorCount = 0;
      this.connectionStatus.lastChecked = new Date();
      
      logger.info('Enhanced Meta Ads API initialized successfully', {
        userId: this.config.userId,
        hasToken: !!this.config.accessToken
      });
    } catch (error) {
      this.connectionStatus.isConnected = false;
      this.connectionStatus.errorCount++;
      this.connectionStatus.lastError = error.message;
      
      logger.error('Failed to initialize Enhanced Meta Ads API:', error);
      throw error;
    }
  }

  /**
   * Validate API connection
   */
  private async validateConnection(): Promise<void> {
    if (!this.config.accessToken) {
      throw new AppError('Access token is required for validation', 401, 'MISSING_TOKEN');
    }

    try {
      const user = new User('me');
      await user.get(['id', 'name']);
    } catch (error) {
      if (error.message.includes('expired')) {
        throw new AppError('Access token has expired', 401, 'TOKEN_EXPIRED');
      }
      if (error.message.includes('invalid')) {
        throw new AppError('Access token is invalid', 401, 'TOKEN_INVALID');
      }
      throw error;
    }
  }

  /**
   * Execute API call with retry logic and error handling
   */
  async executeWithRetry<T>(operation: () => Promise<T>, operationName: string): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= this.retryConfig.maxRetries; attempt++) {
      try {
        const result = await operation();
        
        // Reset error count on success
        this.connectionStatus.errorCount = 0;
        this.connectionStatus.lastChecked = new Date();
        
        return result;
      } catch (error) {
        lastError = error;
        this.connectionStatus.errorCount++;
        this.connectionStatus.lastError = error.message;
        
        logger.warn(`Meta Ads API call failed (attempt ${attempt}/${this.retryConfig.maxRetries}):`, {
          operation: operationName,
          error: error.message,
          userId: this.config.userId
        });
        
        // Check if error is retryable
        if (!this.isRetryableError(error)) {
          break;
        }
        
        // Wait before retry (exponential backoff)
        if (attempt < this.retryConfig.maxRetries) {
          const delay = Math.min(
            this.retryConfig.baseDelay * Math.pow(this.retryConfig.backoffMultiplier, attempt - 1),
            this.retryConfig.maxDelay
          );
          await this.sleep(delay);
        }
      }
    }
    
    // All retries failed, try fallback strategies
    try {
      return await errorHandlingService.handleWithFallback<T>({
        userId: this.config.userId,
        operation: 'meta-ads-api-call',
        service: 'meta-ads',
        originalError: lastError,
        metadata: { operationName, retryAttempts: this.retryConfig.maxRetries }
      });
    } catch (fallbackError) {
      throw new AppError(
        `Meta Ads API operation '${operationName}' failed after ${this.retryConfig.maxRetries} retries and all fallbacks`,
        500,
        'API_OPERATION_FAILED'
      );
    }
  }

  /**
   * Check if error is retryable
   */
  private isRetryableError(error: Error): boolean {
    const retryableErrors = [
      'rate limit',
      'timeout',
      'network',
      'temporary',
      'service unavailable',
      'internal server error'
    ];
    
    const errorMessage = error.message.toLowerCase();
    return retryableErrors.some(retryableError => errorMessage.includes(retryableError));
  }

  /**
   * Sleep for specified milliseconds
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Refresh access token
   */
  private async refreshAccessToken(): Promise<any> {
    if (!this.tokenInfo?.refreshToken) {
      throw new Error('No refresh token available');
    }
    
    try {
      const response = await fetch('https://graph.facebook.com/v18.0/oauth/access_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: this.tokenInfo.refreshToken,
          client_id: this.config.appId,
          client_secret: this.config.appSecret
        })
      });
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(`Token refresh failed: ${data.error.message}`);
      }
      
      // Update token info
      this.config.accessToken = data.access_token;
      this.tokenInfo = {
        accessToken: data.access_token,
        expiresAt: new Date(Date.now() + (data.expires_in * 1000)),
        refreshToken: data.refresh_token || this.tokenInfo.refreshToken,
        scopes: this.tokenInfo.scopes
      };
      
      // Reinitialize API with new token
      await this.initialize();
      
      // Store updated token
      await this.storeTokenInfo();
      
      logger.info('Access token refreshed successfully', {
        userId: this.config.userId,
        expiresAt: this.tokenInfo.expiresAt
      });
      
      return { success: true, message: 'Token refreshed successfully' };
    } catch (error) {
      logger.error('Failed to refresh access token:', error);
      throw error;
    }
  }

  /**
   * Enable manual mode (fallback)
   */
  private async enableManualMode(): Promise<any> {
    logger.info('Enabling manual mode for Meta Ads', {
      userId: this.config.userId
    });
    
    return {
      mode: 'manual',
      message: 'Meta Ads API unavailable. Manual campaign creation required.',
      instructions: [
        '1. Log into Meta Ads Manager manually',
        '2. Create campaigns using the provided recommendations',
        '3. Return to update campaign status'
      ]
    };
  }

  /**
   * Get cached campaign data (fallback)
   */
  private async getCachedCampaignData(): Promise<any> {
    if (!this.config.userId) {
      throw new Error('User ID required for cached data');
    }
    
    try {
      // This would typically fetch from a cache or database
      const cachedData = await prisma.userActivity.findMany({
        where: {
          userId: this.config.userId,
          action: 'campaign_created',
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 5
      });
      
      if (cachedData.length === 0) {
        throw new Error('No cached campaign data available');
      }
      
      return {
        source: 'cache',
        campaigns: cachedData.map(item => JSON.parse(item.metadata as string)),
        message: 'Using cached campaign data due to API unavailability'
      };
    } catch (error) {
      logger.error('Failed to get cached campaign data:', error);
      throw error;
    }
  }

  /**
   * Store token information securely
   */
  private async storeTokenInfo(): Promise<void> {
    if (!this.config.userId || !this.tokenInfo) {
      return;
    }
    
    try {
      // In a real implementation, tokens should be encrypted
      await prisma.userActivity.create({
        data: {
          userId: this.config.userId,
          action: 'token_updated',
          resource: 'meta_ads',
          metadata: JSON.stringify({
            expiresAt: this.tokenInfo.expiresAt,
            scopes: this.tokenInfo.scopes,
            // Note: Never store actual tokens in logs/database in production
            hasToken: true
          })
        }
      });
    } catch (error) {
      logger.error('Failed to store token info:', error);
    }
  }

  /**
   * Get connection status
   */
  getConnectionStatus(): ConnectionStatus {
    return { ...this.connectionStatus };
  }

  /**
   * Check if token needs refresh
   */
  needsTokenRefresh(): boolean {
    if (!this.tokenInfo) return false;
    
    const now = new Date();
    const refreshThreshold = new Date(this.tokenInfo.expiresAt.getTime() - (5 * 60 * 1000)); // 5 minutes before expiry
    
    return now >= refreshThreshold;
  }

  /**
   * Enhanced campaign creation with error handling
   */
  async createCampaignWithFallback(campaignData: any): Promise<any> {
    return this.executeWithRetry(async () => {
      this.ensureInitialized();
      this.ensureAdAccount();
      
      // Check if token needs refresh
      if (this.needsTokenRefresh()) {
        await this.refreshAccessToken();
      }
      
      const adAccount = new AdAccount(this.config.adAccountId!);
      
      const campaignParams = {
        name: campaignData.name,
        objective: campaignData.objective,
        status: campaignData.status || 'PAUSED',
        special_ad_categories: []
      };
      
      if (campaignData.dailyBudget) {
        campaignParams['daily_budget'] = campaignData.dailyBudget * 100;
      }
      
      if (campaignData.lifetimeBudget) {
        campaignParams['lifetime_budget'] = campaignData.lifetimeBudget * 100;
      }
      
      const campaign = await adAccount.createCampaign([], campaignParams);
      
      // Store campaign creation activity
      if (this.config.userId) {
        await prisma.userActivity.create({
          data: {
            userId: this.config.userId,
            action: 'campaign_created',
            resource: 'meta_ads',
            metadata: JSON.stringify({
              campaignId: campaign.id,
              campaignName: campaignData.name,
              objective: campaignData.objective,
              budget: campaignData.dailyBudget || campaignData.lifetimeBudget
            })
          }
        });
      }
      
      logger.info(`Enhanced campaign created successfully: ${campaign.id}`, {
        userId: this.config.userId,
        campaignName: campaignData.name
      });
      
      return campaign.id;
    }, 'createCampaign');
  }

  /**
   * Ensure the service is initialized
   */
  private ensureInitialized(): void {
    if (!this.isInitialized) {
      throw new AppError('Meta Ads service is not initialized. Call initialize() first.', 500, 'SERVICE_NOT_INITIALIZED');
    }
  }

  /**
   * Ensure an ad account is set
   */
  private ensureAdAccount(): void {
    if (!this.config.adAccountId) {
      throw new AppError('No ad account selected. Call setAdAccount() first.', 400, 'NO_AD_ACCOUNT');
    }
  }

  /**
   * Set ad account with validation
   */
  async setAdAccount(adAccountId: string): Promise<void> {
    try {
      // Validate ad account access
      const adAccount = new AdAccount(adAccountId);
      await adAccount.get(['id', 'name', 'account_status']);
      
      this.config.adAccountId = adAccountId;
      
      logger.info('Ad account set successfully', {
        userId: this.config.userId,
        adAccountId
      });
    } catch (error) {
      throw new AppError(`Failed to set ad account: ${error.message}`, 400, 'INVALID_AD_ACCOUNT');
    }
  }
}

export default EnhancedMetaAdsService;
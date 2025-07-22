import { Request, Response } from 'express';
import { logger } from '../utils/logger.js';
import MetaAdsService, { MetaAdsConfig, CampaignData } from '../services/ai/MetaAdsService.js';
import CampaignConverter from '../services/ai/CampaignConverter.js';
import { config } from '../config/index.js';

// Store user sessions and tokens (in production, use Redis or database)
const userSessions = new Map<string, { accessToken: string; adAccountId?: string; service: MetaAdsService }>();

export class MetaAdsController {
  /**
   * Initialize OAuth flow for Meta Ads
   */
  static async initializeOAuth(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      const metaConfig: MetaAdsConfig = {
        appId: config.meta.appId,
        appSecret: config.meta.appSecret
      };

      const metaService = new MetaAdsService(metaConfig);
      const redirectUri = `${config.app.baseUrl}/api/meta-ads/oauth/callback`;
      const oauthUrl = metaService.generateOAuthUrl(redirectUri);

      // Store service instance temporarily
      userSessions.set(userId, { accessToken: '', service: metaService });

      res.json({
        success: true,
        oauthUrl,
        message: 'Redirect user to this URL to authorize Meta Ads access'
      });
    } catch (error) {
      logger.error('Failed to initialize OAuth:', error);
      res.status(500).json({ error: 'Failed to initialize OAuth flow' });
    }
  }

  /**
   * Handle OAuth callback from Meta
   */
  static async handleOAuthCallback(req: Request, res: Response): Promise<void> {
    try {
      const { code, state, error } = req.query;
      const { userId } = req.body;

      if (error) {
        logger.error('OAuth error:', error);
        res.status(400).json({ error: `OAuth error: ${error}` });
        return;
      }

      if (!code || !userId) {
        res.status(400).json({ error: 'Authorization code and user ID are required' });
        return;
      }

      const userSession = userSessions.get(userId);
      if (!userSession) {
        res.status(400).json({ error: 'Invalid session. Please restart OAuth flow.' });
        return;
      }

      const redirectUri = `${config.app.baseUrl}/api/meta-ads/oauth/callback`;
      const accessToken = await userSession.service.exchangeCodeForToken(code as string, redirectUri);

      // Update session with access token
      userSession.accessToken = accessToken;
      userSessions.set(userId, userSession);

      res.json({
        success: true,
        message: 'Meta Ads account connected successfully',
        hasAccess: true
      });
    } catch (error) {
      logger.error('Failed to handle OAuth callback:', error);
      res.status(500).json({ error: 'Failed to complete OAuth flow' });
    }
  }

  /**
   * Get user's Meta ad accounts
   */
  static async getAdAccounts(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Meta Ads account not connected. Please authorize first.' });
        return;
      }

      const accounts = await userSession.service.getAdAccounts();
      
      res.json({
        success: true,
        accounts: accounts.map(account => ({
          id: account.id,
          name: account.name,
          status: account.account_status,
          currency: account.currency,
          timezone: account.timezone_name,
          balance: account.balance,
          amountSpent: account.amount_spent
        }))
      });
    } catch (error) {
      logger.error('Failed to get ad accounts:', error);
      res.status(500).json({ error: 'Failed to retrieve ad accounts' });
    }
  }

  /**
   * Set active ad account for user
   */
  static async setAdAccount(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { adAccountId } = req.body;
      
      if (!adAccountId) {
        res.status(400).json({ error: 'Ad account ID is required' });
        return;
      }

      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Meta Ads account not connected' });
        return;
      }

      userSession.service.setAdAccount(adAccountId);
      userSession.adAccountId = adAccountId;
      userSessions.set(userId, userSession);

      res.json({
        success: true,
        message: 'Ad account set successfully',
        adAccountId
      });
    } catch (error) {
      logger.error('Failed to set ad account:', error);
      res.status(500).json({ error: 'Failed to set ad account' });
    }
  }

  /**
   * Convert AI recommendations to Meta Ads campaigns
   */
  static async convertRecommendations(req: Request, res: Response): Promise<void> {
    try {
      const { recommendations, options } = req.body;
      
      if (!recommendations) {
        res.status(400).json({ error: 'AI recommendations are required' });
        return;
      }

      const campaigns = CampaignConverter.convertRecommendationsToCampaigns(recommendations, options);
      
      // Validate campaigns
      const validationResults = campaigns.map(campaign => 
        CampaignConverter.validateCampaignData(campaign)
      );

      const hasErrors = validationResults.some(result => !result.isValid);
      
      if (hasErrors) {
        res.status(400).json({
          error: 'Campaign validation failed',
          validationResults
        });
        return;
      }

      // Generate previews
      const previews = campaigns.map(campaign => 
        CampaignConverter.generateCampaignPreview(campaign)
      );

      res.json({
        success: true,
        campaigns,
        previews,
        message: `Successfully converted ${campaigns.length} recommendations to Meta Ads campaigns`
      });
    } catch (error) {
      logger.error('Failed to convert recommendations:', error);
      res.status(500).json({ error: 'Failed to convert AI recommendations' });
    }
  }

  /**
   * Create and deploy campaigns to Meta Ads
   */
  static async deployCampaigns(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { campaigns } = req.body;
      
      if (!campaigns || !Array.isArray(campaigns)) {
        res.status(400).json({ error: 'Campaigns array is required' });
        return;
      }

      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken || !userSession.adAccountId) {
        res.status(401).json({ error: 'Meta Ads account not connected or ad account not selected' });
        return;
      }

      const deploymentResults = [];
      
      for (const campaign of campaigns) {
        try {
          const result = await userSession.service.deployCampaign(campaign);
          deploymentResults.push({
            campaignName: campaign.name,
            success: true,
            ...result
          });
        } catch (error) {
          logger.error(`Failed to deploy campaign ${campaign.name}:`, error);
          deploymentResults.push({
            campaignName: campaign.name,
            success: false,
            error: error.message
          });
        }
      }

      const successCount = deploymentResults.filter(r => r.success).length;
      const failureCount = deploymentResults.length - successCount;

      res.json({
        success: successCount > 0,
        message: `Deployed ${successCount} campaigns successfully${failureCount > 0 ? `, ${failureCount} failed` : ''}`,
        results: deploymentResults,
        summary: {
          total: deploymentResults.length,
          successful: successCount,
          failed: failureCount
        }
      });
    } catch (error) {
      logger.error('Failed to deploy campaigns:', error);
      res.status(500).json({ error: 'Failed to deploy campaigns' });
    }
  }

  /**
   * Get campaign performance data
   */
  static async getCampaignPerformance(req: Request, res: Response): Promise<void> {
    try {
      const { userId, campaignId } = req.params;
      const { dateRange } = req.query;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Meta Ads account not connected' });
        return;
      }

      let parsedDateRange;
      if (dateRange && typeof dateRange === 'string') {
        try {
          parsedDateRange = JSON.parse(dateRange);
        } catch (e) {
          // Use default date range if parsing fails
        }
      }

      const performance = await userSession.service.getCampaignPerformance(campaignId, parsedDateRange);
      
      res.json({
        success: true,
        performance,
        message: 'Campaign performance retrieved successfully'
      });
    } catch (error) {
      logger.error('Failed to get campaign performance:', error);
      res.status(500).json({ error: 'Failed to retrieve campaign performance' });
    }
  }

  /**
   * Get connection status for user
   */
  static async getConnectionStatus(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      
      const userSession = userSessions.get(userId);
      const isConnected = userSession && userSession.accessToken;
      const hasAdAccount = isConnected && userSession.adAccountId;

      res.json({
        success: true,
        status: {
          isConnected: !!isConnected,
          hasAdAccount: !!hasAdAccount,
          adAccountId: userSession?.adAccountId || null
        }
      });
    } catch (error) {
      logger.error('Failed to get connection status:', error);
      res.status(500).json({ error: 'Failed to get connection status' });
    }
  }

  /**
   * Disconnect Meta Ads account
   */
  static async disconnect(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      
      userSessions.delete(userId);
      
      res.json({
        success: true,
        message: 'Meta Ads account disconnected successfully'
      });
    } catch (error) {
      logger.error('Failed to disconnect account:', error);
      res.status(500).json({ error: 'Failed to disconnect account' });
    }
  }

  /**
   * Test Meta Ads API connection
   */
  static async testConnection(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Meta Ads account not connected' });
        return;
      }

      // Test by fetching ad accounts
      const accounts = await userSession.service.getAdAccounts();
      
      res.json({
        success: true,
        message: 'Meta Ads API connection is working',
        accountCount: accounts.length
      });
    } catch (error) {
      logger.error('Meta Ads API connection test failed:', error);
      res.status(500).json({ 
        error: 'Meta Ads API connection test failed',
        details: error.message
      });
    }
  }
}

export default MetaAdsController;
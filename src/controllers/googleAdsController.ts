import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import GoogleAdsService, { GoogleAdsConfig, CampaignData } from '../services/ai/GoogleAdsService';
import CampaignConverter from '../services/ai/CampaignConverter';
import { config } from '../config/index';

// Store user sessions and tokens (in production, use Redis or database)
const userSessions = new Map<string, { accessToken: string; refreshToken: string; customerId?: string; service: GoogleAdsService }>();

export class GoogleAdsController {
  /**
   * Initialize OAuth flow for Google Ads
   */
  static async initializeOAuth(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      const googleAdsConfig: GoogleAdsConfig = {
        clientId: config.googleAds.clientId,
        clientSecret: config.googleAds.clientSecret,
        developerToken: config.googleAds.developerToken
      };

      const googleAdsService = new GoogleAdsService(googleAdsConfig);
      const redirectUri = `${config.app.url}/api/google-ads/oauth/callback`;
      const oauthUrl = googleAdsService.generateOAuthUrl(redirectUri);

      // Store service instance temporarily
      userSessions.set(userId, { accessToken: '', refreshToken: '', service: googleAdsService });

      res.json({
        success: true,
        oauthUrl,
        message: 'Redirect user to this URL to authorize Google Ads access'
      });
    } catch (error) {
      logger.error('Failed to initialize OAuth:', error);
      res.status(500).json({ error: 'Failed to initialize OAuth flow' });
    }
  }

  /**
   * Handle OAuth callback from Google
   */
  static async handleOAuthCallback(req: Request, res: Response): Promise<void> {
    try {
      const { code, error } = req.query;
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

      const redirectUri = `${config.app.url}/api/google-ads/oauth/callback`;
      const tokens = await userSession.service.exchangeCodeForTokens(code as string, redirectUri);

      // Update session with tokens
      userSession.accessToken = tokens.access_token;
      userSession.refreshToken = tokens.refresh_token;
      userSessions.set(userId, userSession);

      res.json({
        success: true,
        message: 'Google Ads account connected successfully',
        hasAccess: true
      });
    } catch (error) {
      logger.error('Failed to handle OAuth callback:', error);
      res.status(500).json({ error: 'Failed to complete OAuth flow' });
    }
  }

  /**
   * Get user's Google Ads accounts
   */
  static async getAdAccounts(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected. Please authorize first.' });
        return;
      }

      const accounts = await userSession.service.getCustomerClients();
      
      res.json({
        success: true,
        accounts: accounts.map(account => ({
          id: account.id,
          name: account.descriptive_name,
          status: account.status,
          currency: account.currency_code,
          timezone: account.time_zone,
          testAccount: account.test_account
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
      const { customerId } = req.body;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      userSession.customerId = customerId;
      userSessions.set(userId, userSession);

      res.json({
        success: true,
        message: 'Google Ads account selected successfully',
        customerId
      });
    } catch (error) {
      logger.error('Failed to set ad account:', error);
      res.status(500).json({ error: 'Failed to set ad account' });
    }
  }

  /**
   * Get campaigns for a customer
   */
  static async getCampaigns(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      const campaigns = await userSession.service.getCampaigns(customerId);
      
      res.json({
        success: true,
        campaigns: campaigns.map(campaign => ({
          id: campaign.id,
          name: campaign.name,
          status: campaign.status,
          advertisingChannelType: campaign.advertising_channel_type,
          budget: campaign.campaign_budget,
          biddingStrategy: campaign.bidding_strategy_type,
          startDate: campaign.start_date,
          endDate: campaign.end_date
        }))
      });
    } catch (error) {
      logger.error('Failed to get campaigns:', error);
      res.status(500).json({ error: 'Failed to retrieve campaigns' });
    }
  }

  /**
   * Create a new campaign
   */
  static async createCampaign(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const { name, advertisingChannelType, budget, biddingStrategy, targetingCriteria } = req.body;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      const campaignData: CampaignData = {
        name,
        advertisingChannelType,
        budget,
        biddingStrategy,
        targetingCriteria
      };

      const result = await userSession.service.createCampaign(customerId, campaignData);
      
      res.json({
        success: true,
        campaign: result,
        message: 'Campaign created successfully'
      });
    } catch (error) {
      logger.error('Failed to create campaign:', error);
      res.status(500).json({ error: 'Failed to create campaign' });
    }
  }

  /**
   * Get ad groups for a customer
   */
  static async getAdGroups(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const { campaignId } = req.query;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      const adGroups = await userSession.service.getAdGroups(customerId, campaignId as string);
      
      res.json({
        success: true,
        adGroups: adGroups.map(adGroup => ({
          id: adGroup.id,
          name: adGroup.name,
          status: adGroup.status,
          campaignId: adGroup.campaign,
          cpcBidMicros: adGroup.cpc_bid_micros,
          targetCpaMicros: adGroup.target_cpa_micros
        }))
      });
    } catch (error) {
      logger.error('Failed to get ad groups:', error);
      res.status(500).json({ error: 'Failed to retrieve ad groups' });
    }
  }

  /**
   * Create a new ad group
   */
  static async createAdGroup(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const { campaignId, name, cpcBidMicros, status } = req.body;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      const adGroupData = {
        campaignId,
        name,
        cpcBidMicros,
        status: status || 'ENABLED'
      };

      const result = await userSession.service.createAdGroup(customerId, adGroupData);
      
      res.json({
        success: true,
        adGroup: result,
        message: 'Ad group created successfully'
      });
    } catch (error) {
      logger.error('Failed to create ad group:', error);
      res.status(500).json({ error: 'Failed to create ad group' });
    }
  }

  /**
   * Get ads for a customer
   */
  static async getAds(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const { adGroupId } = req.query;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      const ads = await userSession.service.getAds(customerId, adGroupId as string);
      
      res.json({
        success: true,
        ads: ads.map(ad => ({
          id: ad.id,
          status: ad.status,
          adGroupId: ad.ad_group,
          type: ad.type,
          headlines: ad.responsive_search_ad?.headlines,
          descriptions: ad.responsive_search_ad?.descriptions,
          finalUrls: ad.final_urls
        }))
      });
    } catch (error) {
      logger.error('Failed to get ads:', error);
      res.status(500).json({ error: 'Failed to retrieve ads' });
    }
  }

  /**
   * Create a new ad
   */
  static async createAd(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const { adGroupId, adType, headlines, descriptions, finalUrls } = req.body;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      const adData = {
        adGroupId,
        adType,
        headlines,
        descriptions,
        finalUrls
      };

      const result = await userSession.service.createAd(customerId, adData);
      
      res.json({
        success: true,
        ad: result,
        message: 'Ad created successfully'
      });
    } catch (error) {
      logger.error('Failed to create ad:', error);
      res.status(500).json({ error: 'Failed to create ad' });
    }
  }

  /**
   * Get keywords for a customer
   */
  static async getKeywords(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const { adGroupId } = req.query;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      const keywords = await userSession.service.getKeywords(customerId, adGroupId as string);
      
      res.json({
        success: true,
        keywords: keywords.map(keyword => ({
          id: keyword.id,
          adGroupId: keyword.ad_group,
          text: keyword.keyword?.text,
          matchType: keyword.keyword?.match_type,
          status: keyword.status,
          cpcBidMicros: keyword.cpc_bid_micros
        }))
      });
    } catch (error) {
      logger.error('Failed to get keywords:', error);
      res.status(500).json({ error: 'Failed to retrieve keywords' });
    }
  }

  /**
   * Add keywords to an ad group
   */
  static async addKeywords(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const { adGroupId, keywords, matchType } = req.body;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      const keywordData = {
        adGroupId,
        keywords,
        matchType: matchType || 'BROAD'
      };

      const results = await userSession.service.addKeywords(customerId, keywordData);
      
      res.json({
        success: true,
        keywords: results,
        message: `${results.length} keywords added successfully`
      });
    } catch (error) {
      logger.error('Failed to add keywords:', error);
      res.status(500).json({ error: 'Failed to add keywords' });
    }
  }

  /**
   * Get reports
   */
  static async getReports(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const { reportType, dateRange, fields } = req.query;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      const reportData = await userSession.service.getReports(
        customerId,
        reportType as string,
        dateRange as string,
        fields as string
      );
      
      res.json({
        success: true,
        data: reportData,
        message: 'Report generated successfully'
      });
    } catch (error) {
      logger.error('Failed to get reports:', error);
      res.status(500).json({ error: 'Failed to generate reports' });
    }
  }

  /**
   * Convert AI recommendations to Google Ads campaigns
   */
  static async convertRecommendations(req: Request, res: Response): Promise<void> {
    try {
      const { recommendations, customerId, options } = req.body;

      const converter = new CampaignConverter();
      const googleAdsCampaigns = await converter.convertToGoogleAds(recommendations, options);

      res.json({
        success: true,
        campaigns: googleAdsCampaigns,
        message: 'AI recommendations converted to Google Ads campaigns successfully'
      });
    } catch (error) {
      logger.error('Failed to convert recommendations:', error);
      res.status(500).json({ error: 'Failed to convert AI recommendations' });
    }
  }

  /**
   * Deploy campaigns to Google Ads
   */
  static async deployCampaigns(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { campaigns, customerId } = req.body;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      const deploymentResults = [];
      
      for (const campaign of campaigns) {
        try {
          const result = await userSession.service.createCampaign(customerId, campaign);
          deploymentResults.push({
            success: true,
            campaignId: result.id,
            campaignName: campaign.name,
            message: 'Campaign deployed successfully'
          });
        } catch (error) {
          logger.error(`Failed to deploy campaign ${campaign.name}:`, error);
          deploymentResults.push({
            success: false,
            campaignName: campaign.name,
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
      const { dateRange, customerId } = req.query;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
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

      const performance = await userSession.service.getCampaignPerformance(
        customerId as string,
        campaignId,
        parsedDateRange
      );
      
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
      const hasCustomer = isConnected && userSession.customerId;

      res.json({
        success: true,
        status: {
          isConnected: !!isConnected,
          hasCustomer: !!hasCustomer,
          customerId: userSession?.customerId || null
        }
      });
    } catch (error) {
      logger.error('Failed to get connection status:', error);
      res.status(500).json({ error: 'Failed to get connection status' });
    }
  }

  /**
   * Disconnect Google Ads account
   */
  static async disconnect(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      
      userSessions.delete(userId);
      
      res.json({
        success: true,
        message: 'Google Ads account disconnected successfully'
      });
    } catch (error) {
      logger.error('Failed to disconnect account:', error);
      res.status(500).json({ error: 'Failed to disconnect account' });
    }
  }

  /**
   * Test Google Ads API connection
   */
  static async testConnection(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'Google Ads account not connected' });
        return;
      }

      // Test by fetching customer clients
      const accounts = await userSession.service.getCustomerClients();
      
      res.json({
        success: true,
        message: 'Google Ads API connection is working',
        accountCount: accounts.length
      });
    } catch (error) {
      logger.error('Google Ads API connection test failed:', error);
      res.status(500).json({ 
        error: 'Google Ads API connection test failed',
        details: error.message
      });
    }
  }

  /**
   * Generate campaign recommendations
   */
  static async generateCampaignRecommendations(req: Request, res: Response): Promise<void> {
    try {
      const { businessType, targetAudience, budget, objective, keywords } = req.body;

      // This would integrate with AI services to generate recommendations
      const recommendations = {
        campaigns: [
          {
            name: `${businessType} - ${objective} Campaign`,
            advertisingChannelType: 'SEARCH',
            budget: budget,
            keywords: keywords || [],
            targetAudience,
            objective
          }
        ],
        estimatedPerformance: {
          impressions: Math.floor(budget * 10),
          clicks: Math.floor(budget * 0.5),
          conversions: Math.floor(budget * 0.05)
        }
      };

      res.json({
        success: true,
        recommendations,
        message: 'Campaign recommendations generated successfully'
      });
    } catch (error) {
      logger.error('Failed to generate recommendations:', error);
      res.status(500).json({ error: 'Failed to generate campaign recommendations' });
    }
  }
}

export default GoogleAdsController;

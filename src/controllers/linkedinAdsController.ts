import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import LinkedinAdsService, { LinkedinAdsConfig, CampaignData } from '../services/ai/LinkedinAdsService';
import CampaignConverter from '../services/ai/CampaignConverter';
import { config } from '../config/index';

// Store user sessions and tokens (in production, use Redis or database)
const userSessions = new Map<string, { accessToken: string; refreshToken: string; accountId?: string; service: LinkedinAdsService }>();

export class LinkedinAdsController {
  /**
   * Initialize OAuth flow for LinkedIn Ads
   */
  static async initializeOAuth(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        res.status(400).json({ error: 'User ID is required' });
        return;
      }

      const linkedinAdsConfig: LinkedinAdsConfig = {
        clientId: config.linkedinAds.clientId,
        clientSecret: config.linkedinAds.clientSecret,
        redirectUri: config.linkedinAds.redirectUri
      };

      const linkedinAdsService = new LinkedinAdsService(linkedinAdsConfig);
      const redirectUri = `${config.app.url}/api/linkedin-ads/oauth/callback`;
      const oauthUrl = linkedinAdsService.generateOAuthUrl(redirectUri);

      // Store service instance temporarily
      userSessions.set(userId, { accessToken: '', refreshToken: '', service: linkedinAdsService });

      res.json({
        success: true,
        oauthUrl,
        message: 'Redirect user to this URL to authorize LinkedIn Ads access'
      });
    } catch (error) {
      logger.error('Failed to initialize OAuth:', error);
      res.status(500).json({ error: 'Failed to initialize OAuth flow' });
    }
  }

  /**
   * Handle OAuth callback from LinkedIn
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

      const redirectUri = `${config.app.url}/api/linkedin-ads/oauth/callback`;
      const tokens = await userSession.service.exchangeCodeForTokens(code as string, redirectUri);

      // Update session with tokens
      userSession.accessToken = tokens.access_token;
      userSession.refreshToken = tokens.refresh_token;
      userSessions.set(userId, userSession);

      res.json({
        success: true,
        message: 'LinkedIn Ads account connected successfully',
        hasAccess: true
      });
    } catch (error) {
      logger.error('Failed to handle OAuth callback:', error);
      res.status(500).json({ error: 'Failed to complete OAuth flow' });
    }
  }

  /**
   * Get user's LinkedIn ad accounts
   */
  static async getAdAccounts(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected. Please authorize first.' });
        return;
      }

      const accounts = await userSession.service.getAdAccounts();
      
      res.json({
        success: true,
        accounts: accounts.map(account => ({
          id: account.id,
          name: account.name,
          status: account.status,
          currency: account.currency,
          type: account.type,
          totalBudget: account.totalBudget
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
      const { accountId } = req.body;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      userSession.accountId = accountId;
      userSessions.set(userId, userSession);

      res.json({
        success: true,
        message: 'LinkedIn Ads account selected successfully',
        accountId
      });
    } catch (error) {
      logger.error('Failed to set ad account:', error);
      res.status(500).json({ error: 'Failed to set ad account' });
    }
  }

  /**
   * Get campaigns for an account
   */
  static async getCampaigns(req: Request, res: Response): Promise<void> {
    try {
      const { accountId } = req.params;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const campaigns = await userSession.service.getCampaigns(accountId);
      
      res.json({
        success: true,
        campaigns: campaigns.map(campaign => ({
          id: campaign.id,
          name: campaign.name,
          status: campaign.status,
          type: campaign.type,
          costType: campaign.costType,
          dailyBudget: campaign.dailyBudget,
          totalBudget: campaign.totalBudget,
          startAt: campaign.startAt,
          endAt: campaign.endAt,
          targetAudience: campaign.targetAudience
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
      const { accountId } = req.params;
      const { name, type, costType, dailyBudget, targetAudience, creativeElements } = req.body;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const campaignData: CampaignData = {
        name,
        type,
        costType,
        dailyBudget,
        targetAudience,
        creativeElements
      };

      const result = await userSession.service.createCampaign(accountId, campaignData);
      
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
   * Get creatives for an account
   */
  static async getCreatives(req: Request, res: Response): Promise<void> {
    try {
      const { accountId } = req.params;
      const { campaignId } = req.query;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const creatives = await userSession.service.getCreatives(accountId, campaignId as string);
      
      res.json({
        success: true,
        creatives: creatives.map(creative => ({
          id: creative.id,
          status: creative.status,
          campaignId: creative.campaign,
          type: creative.type,
          content: creative.content,
          callToAction: creative.callToAction
        }))
      });
    } catch (error) {
      logger.error('Failed to get creatives:', error);
      res.status(500).json({ error: 'Failed to retrieve creatives' });
    }
  }

  /**
   * Create a new creative
   */
  static async createCreative(req: Request, res: Response): Promise<void> {
    try {
      const { accountId } = req.params;
      const { campaignId, type, content, callToAction } = req.body;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const creativeData = {
        campaignId,
        type,
        content,
        callToAction
      };

      const result = await userSession.service.createCreative(accountId, creativeData);
      
      res.json({
        success: true,
        creative: result,
        message: 'Creative created successfully'
      });
    } catch (error) {
      logger.error('Failed to create creative:', error);
      res.status(500).json({ error: 'Failed to create creative' });
    }
  }

  /**
   * Get audience insights
   */
  static async getAudienceInsights(req: Request, res: Response): Promise<void> {
    try {
      const { accountId } = req.params;
      const { targetingCriteria } = req.query;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const insights = await userSession.service.getAudienceInsights(
        accountId,
        JSON.parse(targetingCriteria as string)
      );
      
      res.json({
        success: true,
        insights,
        message: 'Audience insights retrieved successfully'
      });
    } catch (error) {
      logger.error('Failed to get audience insights:', error);
      res.status(500).json({ error: 'Failed to retrieve audience insights' });
    }
  }

  /**
   * Get targeting options
   */
  static async getTargetingOptions(req: Request, res: Response): Promise<void> {
    try {
      const { accountId } = req.params;
      const { facetType } = req.query;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const options = await userSession.service.getTargetingOptions(accountId, facetType as string);
      
      res.json({
        success: true,
        options,
        message: 'Targeting options retrieved successfully'
      });
    } catch (error) {
      logger.error('Failed to get targeting options:', error);
      res.status(500).json({ error: 'Failed to retrieve targeting options' });
    }
  }

  /**
   * Get analytics
   */
  static async getAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { accountId } = req.params;
      const { campaigns, dateRange, fields, pivot } = req.query;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const analytics = await userSession.service.getAnalytics(
        accountId,
        campaigns as string,
        dateRange as string,
        fields as string,
        pivot as string
      );
      
      res.json({
        success: true,
        analytics,
        message: 'Analytics retrieved successfully'
      });
    } catch (error) {
      logger.error('Failed to get analytics:', error);
      res.status(500).json({ error: 'Failed to retrieve analytics' });
    }
  }

  /**
   * Get conversion tracking
   */
  static async getConversionTracking(req: Request, res: Response): Promise<void> {
    try {
      const { accountId } = req.params;
      const { conversionId } = req.query;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const conversions = await userSession.service.getConversionTracking(accountId, conversionId as string);
      
      res.json({
        success: true,
        conversions,
        message: 'Conversion tracking data retrieved successfully'
      });
    } catch (error) {
      logger.error('Failed to get conversion tracking:', error);
      res.status(500).json({ error: 'Failed to retrieve conversion tracking' });
    }
  }

  /**
   * Create conversion tracking
   */
  static async createConversionTracking(req: Request, res: Response): Promise<void> {
    try {
      const { accountId } = req.params;
      const { name, type, attribution } = req.body;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const conversionData = {
        name,
        type,
        attribution
      };

      const result = await userSession.service.createConversionTracking(accountId, conversionData);
      
      res.json({
        success: true,
        conversion: result,
        message: 'Conversion tracking created successfully'
      });
    } catch (error) {
      logger.error('Failed to create conversion tracking:', error);
      res.status(500).json({ error: 'Failed to create conversion tracking' });
    }
  }

  /**
   * Get lead generation forms
   */
  static async getLeadGenForms(req: Request, res: Response): Promise<void> {
    try {
      const { accountId } = req.params;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const forms = await userSession.service.getLeadGenForms(accountId);
      
      res.json({
        success: true,
        forms: forms.map(form => ({
          id: form.id,
          name: form.name,
          status: form.status,
          headline: form.headline,
          description: form.description,
          fields: form.fields,
          privacyPolicyUrl: form.privacyPolicyUrl
        }))
      });
    } catch (error) {
      logger.error('Failed to get lead gen forms:', error);
      res.status(500).json({ error: 'Failed to retrieve lead generation forms' });
    }
  }

  /**
   * Create lead generation form
   */
  static async createLeadGenForm(req: Request, res: Response): Promise<void> {
    try {
      const { accountId } = req.params;
      const { name, headline, description, fields, privacyPolicyUrl } = req.body;
      const userId = req.body.userId || req.query.userId;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const formData = {
        name,
        headline,
        description,
        fields,
        privacyPolicyUrl
      };

      const result = await userSession.service.createLeadGenForm(accountId, formData);
      
      res.json({
        success: true,
        form: result,
        message: 'Lead generation form created successfully'
      });
    } catch (error) {
      logger.error('Failed to create lead gen form:', error);
      res.status(500).json({ error: 'Failed to create lead generation form' });
    }
  }

  /**
   * Convert AI recommendations to LinkedIn campaigns
   */
  static async convertRecommendations(req: Request, res: Response): Promise<void> {
    try {
      const { recommendations, accountId, options } = req.body;

      const converter = new CampaignConverter();
      const linkedinCampaigns = await converter.convertToLinkedIn(recommendations, options);

      res.json({
        success: true,
        campaigns: linkedinCampaigns,
        message: 'AI recommendations converted to LinkedIn campaigns successfully'
      });
    } catch (error) {
      logger.error('Failed to convert recommendations:', error);
      res.status(500).json({ error: 'Failed to convert AI recommendations' });
    }
  }

  /**
   * Deploy campaigns to LinkedIn Ads
   */
  static async deployCampaigns(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { campaigns, accountId } = req.body;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      const deploymentResults = [];
      
      for (const campaign of campaigns) {
        try {
          const result = await userSession.service.createCampaign(accountId, campaign);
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
      const { dateRange, accountId } = req.query;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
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
        accountId as string,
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
      const hasAccount = isConnected && userSession.accountId;

      res.json({
        success: true,
        status: {
          isConnected: !!isConnected,
          hasAccount: !!hasAccount,
          accountId: userSession?.accountId || null
        }
      });
    } catch (error) {
      logger.error('Failed to get connection status:', error);
      res.status(500).json({ error: 'Failed to get connection status' });
    }
  }

  /**
   * Disconnect LinkedIn Ads account
   */
  static async disconnect(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      
      userSessions.delete(userId);
      
      res.json({
        success: true,
        message: 'LinkedIn Ads account disconnected successfully'
      });
    } catch (error) {
      logger.error('Failed to disconnect account:', error);
      res.status(500).json({ error: 'Failed to disconnect account' });
    }
  }

  /**
   * Test LinkedIn Ads API connection
   */
  static async testConnection(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      
      const userSession = userSessions.get(userId);
      if (!userSession || !userSession.accessToken) {
        res.status(401).json({ error: 'LinkedIn Ads account not connected' });
        return;
      }

      // Test by fetching ad accounts
      const accounts = await userSession.service.getAdAccounts();
      
      res.json({
        success: true,
        message: 'LinkedIn Ads API connection is working',
        accountCount: accounts.length
      });
    } catch (error) {
      logger.error('LinkedIn Ads API connection test failed:', error);
      res.status(500).json({ 
        error: 'LinkedIn Ads API connection test failed',
        details: error.message
      });
    }
  }

  /**
   * Generate campaign recommendations
   */
  static async generateCampaignRecommendations(req: Request, res: Response): Promise<void> {
    try {
      const { businessType, targetAudience, budget, objective, industry } = req.body;

      // This would integrate with AI services to generate recommendations
      const recommendations = {
        campaigns: [
          {
            name: `${businessType} - ${objective} Campaign`,
            type: 'SPONSORED_CONTENT',
            costType: 'CPC',
            dailyBudget: budget / 30, // Assume 30-day campaign
            targetAudience,
            objective,
            industry
          }
        ],
        estimatedPerformance: {
          impressions: Math.floor(budget * 20),
          clicks: Math.floor(budget * 1),
          leads: Math.floor(budget * 0.1)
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

export default LinkedinAdsController;

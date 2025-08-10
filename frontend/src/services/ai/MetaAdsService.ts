import * as bizSdk from 'facebook-nodejs-business-sdk';
import { logger } from '../../utils/logger';
import { config } from '../../config/index';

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

export interface MetaAdsConfig {
  appId: string;
  appSecret: string;
  accessToken?: string;
  adAccountId?: string;
}

export interface CampaignData {
  name: string;
  objective: string;
  status: string;
  dailyBudget?: number;
  lifetimeBudget?: number;
  bidStrategy?: string;
  targeting?: {
    ageMin?: number;
    ageMax?: number;
    genders?: number[];
    interests?: string[];
    behaviors?: string[];
    locations?: string[];
    customAudiences?: string[];
  };
  adSets?: AdSetData[];
}

export interface AdSetData {
  name: string;
  dailyBudget?: number;
  lifetimeBudget?: number;
  bidAmount?: number;
  optimizationGoal: string;
  billingEvent: string;
  targeting: {
    ageMin?: number;
    ageMax?: number;
    genders?: number[];
    interests?: string[];
    behaviors?: string[];
    locations?: string[];
  };
  ads?: AdData[];
}

export interface AdData {
  name: string;
  creative: {
    title: string;
    body: string;
    imageUrl?: string;
    videoUrl?: string;
    callToActionType?: string;
    linkUrl?: string;
  };
}

export interface CampaignPerformance {
  campaignId: string;
  impressions: number;
  clicks: number;
  spend: number;
  ctr: number;
  cpc: number;
  cpm: number;
  conversions?: number;
  conversionRate?: number;
  roas?: number;
}

export class MetaAdsService {
  private api: typeof FacebookAdsApi;
  private config: MetaAdsConfig;
  private isInitialized: boolean = false;

  constructor(config: MetaAdsConfig) {
    this.config = config;
    this.api = FacebookAdsApi;
  }

  /**
   * Initialize the Meta Ads API with credentials
   */
  async initialize(): Promise<void> {
    try {
      if (!this.config.appId || !this.config.appSecret) {
        throw new Error('Meta Ads API credentials are required');
      }

      this.api.init(this.config.appId, this.config.appSecret, this.config.accessToken);
      this.isInitialized = true;
      
      logger.info('Meta Ads API initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize Meta Ads API:', error);
      throw error;
    }
  }

  /**
   * Generate OAuth URL for user authorization
   */
  generateOAuthUrl(redirectUri: string, scopes: string[] = ['ads_management', 'ads_read']): string {
    const baseUrl = 'https://www.facebook.com/v18.0/dialog/oauth';
    const params = new URLSearchParams({
      client_id: this.config.appId,
      redirect_uri: redirectUri,
      scope: scopes.join(','),
      response_type: 'code',
      state: this.generateState()
    });

    return `${baseUrl}?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code: string, redirectUri: string): Promise<string> {
    try {
      const response = await fetch('https://graph.facebook.com/v18.0/oauth/access_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: this.config.appId,
          client_secret: this.config.appSecret,
          redirect_uri: redirectUri,
          code: code
        })
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(`OAuth error: ${data.error.message}`);
      }

      this.config.accessToken = data.access_token;
      await this.initialize();
      
      return data.access_token;
    } catch (error) {
      logger.error('Failed to exchange code for token:', error);
      throw error;
    }
  }

  /**
   * Get user's ad accounts
   */
  async getAdAccounts(): Promise<any[]> {
    this.ensureInitialized();
    
    try {
      const user = new User('me');
      const accounts = await user.getAdAccounts([
        'id',
        'name',
        'account_status',
        'currency',
        'timezone_name',
        'amount_spent',
        'balance'
      ]);

      return accounts;
    } catch (error) {
      logger.error('Failed to get ad accounts:', error);
      throw error;
    }
  }

  /**
   * Set the active ad account
   */
  setAdAccount(adAccountId: string): void {
    this.config.adAccountId = adAccountId;
  }

  /**
   * Create a new campaign
   */
  async createCampaign(campaignData: CampaignData): Promise<string> {
    this.ensureInitialized();
    this.ensureAdAccount();

    try {
      const adAccount = new AdAccount(this.config.adAccountId!);
      
      const campaignParams = {
        name: campaignData.name,
        objective: campaignData.objective,
        status: campaignData.status || 'PAUSED',
        special_ad_categories: []
      };

      if (campaignData.dailyBudget) {
        campaignParams['daily_budget'] = campaignData.dailyBudget * 100; // Convert to cents
      }

      if (campaignData.lifetimeBudget) {
        campaignParams['lifetime_budget'] = campaignData.lifetimeBudget * 100; // Convert to cents
      }

      const campaign = await adAccount.createCampaign([], campaignParams);
      
      logger.info(`Campaign created successfully: ${campaign.id}`);
      return campaign.id;
    } catch (error) {
      logger.error('Failed to create campaign:', error);
      throw error;
    }
  }

  /**
   * Create ad sets for a campaign
   */
  async createAdSet(campaignId: string, adSetData: AdSetData): Promise<string> {
    this.ensureInitialized();
    this.ensureAdAccount();

    try {
      const adAccount = new AdAccount(this.config.adAccountId!);
      
      const adSetParams = {
        name: adSetData.name,
        campaign_id: campaignId,
        optimization_goal: adSetData.optimizationGoal,
        billing_event: adSetData.billingEvent,
        bid_amount: adSetData.bidAmount ? adSetData.bidAmount * 100 : undefined,
        status: 'PAUSED',
        targeting: this.formatTargeting(adSetData.targeting)
      };

      if (adSetData.dailyBudget) {
        adSetParams['daily_budget'] = adSetData.dailyBudget * 100;
      }

      if (adSetData.lifetimeBudget) {
        adSetParams['lifetime_budget'] = adSetData.lifetimeBudget * 100;
      }

      const adSet = await adAccount.createAdSet([], adSetParams);
      
      logger.info(`Ad set created successfully: ${adSet.id}`);
      return adSet.id;
    } catch (error) {
      logger.error('Failed to create ad set:', error);
      throw error;
    }
  }

  /**
   * Create an ad creative
   */
  async createAdCreative(adData: AdData): Promise<string> {
    this.ensureInitialized();
    this.ensureAdAccount();

    try {
      const adAccount = new AdAccount(this.config.adAccountId!);
      
      const creativeParams = {
        name: `${adData.name} Creative`,
        object_story_spec: {
          page_id: this.config.appId, // This should be the page ID
          link_data: {
            message: adData.creative.body,
            name: adData.creative.title,
            link: adData.creative.linkUrl,
            call_to_action: {
              type: adData.creative.callToActionType || 'LEARN_MORE'
            }
          }
        }
      };

      if (adData.creative.imageUrl) {
        creativeParams.object_story_spec.link_data['image_hash'] = adData.creative.imageUrl;
      }

      const creative = await adAccount.createAdCreative([], creativeParams);
      
      logger.info(`Ad creative created successfully: ${creative.id}`);
      return creative.id;
    } catch (error) {
      logger.error('Failed to create ad creative:', error);
      throw error;
    }
  }

  /**
   * Create an ad
   */
  async createAd(adSetId: string, creativeId: string, adName: string): Promise<string> {
    this.ensureInitialized();
    this.ensureAdAccount();

    try {
      const adAccount = new AdAccount(this.config.adAccountId!);
      
      const adParams = {
        name: adName,
        adset_id: adSetId,
        creative: { creative_id: creativeId },
        status: 'PAUSED'
      };

      const ad = await adAccount.createAd([], adParams);
      
      logger.info(`Ad created successfully: ${ad.id}`);
      return ad.id;
    } catch (error) {
      logger.error('Failed to create ad:', error);
      throw error;
    }
  }

  /**
   * Get campaign performance data
   */
  async getCampaignPerformance(campaignId: string, dateRange?: { since: string; until: string }): Promise<CampaignPerformance> {
    this.ensureInitialized();

    try {
      const campaign = new Campaign(campaignId);
      
      const params = {
        fields: [
          'impressions',
          'clicks',
          'spend',
          'ctr',
          'cpc',
          'cpm',
          'conversions',
          'conversion_rate_ranking'
        ],
        time_range: dateRange || {
          since: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          until: new Date().toISOString().split('T')[0]
        }
      };

      const insights = await campaign.getInsights([], params);
      
      if (insights.length === 0) {
        throw new Error('No performance data available');
      }

      const data = insights[0];
      
      return {
        campaignId,
        impressions: parseInt(data.impressions || '0'),
        clicks: parseInt(data.clicks || '0'),
        spend: parseFloat(data.spend || '0'),
        ctr: parseFloat(data.ctr || '0'),
        cpc: parseFloat(data.cpc || '0'),
        cpm: parseFloat(data.cpm || '0'),
        conversions: parseInt(data.conversions || '0'),
        conversionRate: parseFloat(data.conversion_rate_ranking || '0')
      };
    } catch (error) {
      logger.error('Failed to get campaign performance:', error);
      throw error;
    }
  }

  /**
   * Deploy a complete campaign with ad sets and ads
   */
  async deployCampaign(campaignData: CampaignData): Promise<{ campaignId: string; adSetIds: string[]; adIds: string[] }> {
    try {
      // Create campaign
      const campaignId = await this.createCampaign(campaignData);
      
      const adSetIds: string[] = [];
      const adIds: string[] = [];

      // Create ad sets and ads
      if (campaignData.adSets) {
        for (const adSetData of campaignData.adSets) {
          const adSetId = await this.createAdSet(campaignId, adSetData);
          adSetIds.push(adSetId);

          // Create ads for this ad set
          if (adSetData.ads) {
            for (const adData of adSetData.ads) {
              const creativeId = await this.createAdCreative(adData);
              const adId = await this.createAd(adSetId, creativeId, adData.name);
              adIds.push(adId);
            }
          }
        }
      }

      logger.info(`Campaign deployed successfully: ${campaignId}`);
      
      return {
        campaignId,
        adSetIds,
        adIds
      };
    } catch (error) {
      logger.error('Failed to deploy campaign:', error);
      throw error;
    }
  }

  /**
   * Format targeting parameters for Meta Ads API
   */
  private formatTargeting(targeting: any): any {
    const formatted: any = {};

    if (targeting.ageMin) formatted.age_min = targeting.ageMin;
    if (targeting.ageMax) formatted.age_max = targeting.ageMax;
    if (targeting.genders) formatted.genders = targeting.genders;
    
    if (targeting.interests && targeting.interests.length > 0) {
      formatted.interests = targeting.interests.map((interest: string) => ({ name: interest }));
    }
    
    if (targeting.behaviors && targeting.behaviors.length > 0) {
      formatted.behaviors = targeting.behaviors.map((behavior: string) => ({ name: behavior }));
    }
    
    if (targeting.locations && targeting.locations.length > 0) {
      formatted.geo_locations = {
        countries: targeting.locations
      };
    }

    return formatted;
  }

  /**
   * Generate a random state for OAuth
   */
  private generateState(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }

  /**
   * Ensure the service is initialized
   */
  private ensureInitialized(): void {
    if (!this.isInitialized) {
      throw new Error('Meta Ads service is not initialized. Call initialize() first.');
    }
  }

  /**
   * Ensure an ad account is set
   */
  private ensureAdAccount(): void {
    if (!this.config.adAccountId) {
      throw new Error('No ad account selected. Call setAdAccount() first.');
    }
  }
}

export default MetaAdsService;
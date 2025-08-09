import axios, { AxiosInstance } from 'axios';
import { logger } from '../../utils/logger';

export interface GoogleAdsConfig {
  clientId: string;
  clientSecret: string;
  developerToken: string;
  refreshToken?: string;
  customerId?: string;
}

export interface CampaignData {
  name: string;
  advertisingChannelType: string;
  budget: number;
  biddingStrategy?: any;
  targetingCriteria?: any[];
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export default class GoogleAdsService {
  private config: GoogleAdsConfig;
  private apiClient: AxiosInstance;
  private accessToken?: string;

  constructor(config: GoogleAdsConfig) {
    this.config = config;
    this.apiClient = axios.create({
      baseURL: 'https://googleads.googleapis.com/v15',
      headers: {
        'Content-Type': 'application/json',
        'developer-token': config.developerToken
      }
    });

    // Add request interceptor to include access token
    this.apiClient.interceptors.request.use((config) => {
      if (this.accessToken) {
        config.headers.Authorization = `Bearer ${this.accessToken}`;
      }
      return config;
    });

    // Add response interceptor for error handling
    this.apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        logger.error('Google Ads API error:', error.response?.data || error.message);
        throw error;
      }
    );
  }

  /**
   * Generate OAuth URL for user authorization
   */
  generateOAuthUrl(redirectUri: string): string {
    const scopes = 'https://www.googleapis.com/auth/adwords';
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: redirectUri,
      scope: scopes,
      response_type: 'code',
      access_type: 'offline',
      prompt: 'consent'
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access and refresh tokens
   */
  async exchangeCodeForTokens(code: string, redirectUri: string): Promise<TokenResponse> {
    try {
      const response = await axios.post('https://oauth2.googleapis.com/token', {
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri
      });

      this.accessToken = response.data.access_token;
      return response.data;
    } catch (error) {
      logger.error('Failed to exchange code for tokens:', error);
      throw new Error('Failed to obtain access tokens');
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(refreshToken: string): Promise<TokenResponse> {
    try {
      const response = await axios.post('https://oauth2.googleapis.com/token', {
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token'
      });

      this.accessToken = response.data.access_token;
      return response.data;
    } catch (error) {
      logger.error('Failed to refresh access token:', error);
      throw new Error('Failed to refresh access token');
    }
  }

  /**
   * Set access token for API calls
   */
  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  /**
   * Get customer clients (ad accounts)
   */
  async getCustomerClients(): Promise<any[]> {
    try {
      const response = await this.apiClient.get('/customers:listAccessibleCustomers');
      return response.data.resourceNames || [];
    } catch (error) {
      logger.error('Failed to get customer clients:', error);
      throw new Error('Failed to retrieve customer accounts');
    }
  }

  /**
   * Get campaigns for a customer
   */
  async getCampaigns(customerId: string): Promise<any[]> {
    try {
      const query = `
        SELECT 
          campaign.id,
          campaign.name,
          campaign.status,
          campaign.advertising_channel_type,
          campaign.campaign_budget,
          campaign.bidding_strategy_type,
          campaign.start_date,
          campaign.end_date
        FROM campaign
        WHERE campaign.status != 'REMOVED'
      `;

      const response = await this.apiClient.post(`/customers/${customerId}/googleAds:search`, {
        query
      });

      return response.data.results || [];
    } catch (error) {
      logger.error('Failed to get campaigns:', error);
      throw new Error('Failed to retrieve campaigns');
    }
  }

  /**
   * Create a new campaign
   */
  async createCampaign(customerId: string, campaignData: CampaignData): Promise<any> {
    try {
      const operations = [{
        create: {
          name: campaignData.name,
          advertisingChannelType: campaignData.advertisingChannelType,
          status: 'ENABLED',
          campaignBudget: `customers/${customerId}/campaignBudgets/${Date.now()}`,
          biddingStrategyType: campaignData.biddingStrategy?.type || 'MANUAL_CPC'
        }
      }];

      const response = await this.apiClient.post(`/customers/${customerId}/campaigns:mutate`, {
        operations
      });

      return response.data.results[0];
    } catch (error) {
      logger.error('Failed to create campaign:', error);
      throw new Error('Failed to create campaign');
    }
  }

  /**
   * Get ad groups for a customer
   */
  async getAdGroups(customerId: string, campaignId?: string): Promise<any[]> {
    try {
      let query = `
        SELECT 
          ad_group.id,
          ad_group.name,
          ad_group.status,
          ad_group.campaign,
          ad_group.cpc_bid_micros,
          ad_group.target_cpa_micros
        FROM ad_group
        WHERE ad_group.status != 'REMOVED'
      `;

      if (campaignId) {
        query += ` AND ad_group.campaign = 'customers/${customerId}/campaigns/${campaignId}'`;
      }

      const response = await this.apiClient.post(`/customers/${customerId}/googleAds:search`, {
        query
      });

      return response.data.results || [];
    } catch (error) {
      logger.error('Failed to get ad groups:', error);
      throw new Error('Failed to retrieve ad groups');
    }
  }

  /**
   * Create a new ad group
   */
  async createAdGroup(customerId: string, adGroupData: any): Promise<any> {
    try {
      const operations = [{
        create: {
          name: adGroupData.name,
          campaign: `customers/${customerId}/campaigns/${adGroupData.campaignId}`,
          status: adGroupData.status || 'ENABLED',
          cpcBidMicros: adGroupData.cpcBidMicros
        }
      }];

      const response = await this.apiClient.post(`/customers/${customerId}/adGroups:mutate`, {
        operations
      });

      return response.data.results[0];
    } catch (error) {
      logger.error('Failed to create ad group:', error);
      throw new Error('Failed to create ad group');
    }
  }

  /**
   * Get ads for a customer
   */
  async getAds(customerId: string, adGroupId?: string): Promise<any[]> {
    try {
      let query = `
        SELECT 
          ad_group_ad.ad.id,
          ad_group_ad.status,
          ad_group_ad.ad_group,
          ad_group_ad.ad.type,
          ad_group_ad.ad.responsive_search_ad.headlines,
          ad_group_ad.ad.responsive_search_ad.descriptions,
          ad_group_ad.ad.final_urls
        FROM ad_group_ad
        WHERE ad_group_ad.status != 'REMOVED'
      `;

      if (adGroupId) {
        query += ` AND ad_group_ad.ad_group = 'customers/${customerId}/adGroups/${adGroupId}'`;
      }

      const response = await this.apiClient.post(`/customers/${customerId}/googleAds:search`, {
        query
      });

      return response.data.results || [];
    } catch (error) {
      logger.error('Failed to get ads:', error);
      throw new Error('Failed to retrieve ads');
    }
  }

  /**
   * Create a new ad
   */
  async createAd(customerId: string, adData: any): Promise<any> {
    try {
      const operations = [{
        create: {
          adGroup: `customers/${customerId}/adGroups/${adData.adGroupId}`,
          status: 'ENABLED',
          ad: {
            type: adData.adType,
            responsiveSearchAd: {
              headlines: adData.headlines.map((text: string) => ({ text })),
              descriptions: adData.descriptions.map((text: string) => ({ text }))
            },
            finalUrls: adData.finalUrls
          }
        }
      }];

      const response = await this.apiClient.post(`/customers/${customerId}/adGroupAds:mutate`, {
        operations
      });

      return response.data.results[0];
    } catch (error) {
      logger.error('Failed to create ad:', error);
      throw new Error('Failed to create ad');
    }
  }

  /**
   * Get keywords for a customer
   */
  async getKeywords(customerId: string, adGroupId?: string): Promise<any[]> {
    try {
      let query = `
        SELECT 
          ad_group_criterion.criterion_id,
          ad_group_criterion.ad_group,
          ad_group_criterion.keyword.text,
          ad_group_criterion.keyword.match_type,
          ad_group_criterion.status,
          ad_group_criterion.cpc_bid_micros
        FROM ad_group_criterion
        WHERE ad_group_criterion.type = 'KEYWORD'
        AND ad_group_criterion.status != 'REMOVED'
      `;

      if (adGroupId) {
        query += ` AND ad_group_criterion.ad_group = 'customers/${customerId}/adGroups/${adGroupId}'`;
      }

      const response = await this.apiClient.post(`/customers/${customerId}/googleAds:search`, {
        query
      });

      return response.data.results || [];
    } catch (error) {
      logger.error('Failed to get keywords:', error);
      throw new Error('Failed to retrieve keywords');
    }
  }

  /**
   * Add keywords to an ad group
   */
  async addKeywords(customerId: string, keywordData: any): Promise<any[]> {
    try {
      const operations = keywordData.keywords.map((keyword: string) => ({
        create: {
          adGroup: `customers/${customerId}/adGroups/${keywordData.adGroupId}`,
          status: 'ENABLED',
          keyword: {
            text: keyword,
            matchType: keywordData.matchType
          }
        }
      }));

      const response = await this.apiClient.post(`/customers/${customerId}/adGroupCriteria:mutate`, {
        operations
      });

      return response.data.results || [];
    } catch (error) {
      logger.error('Failed to add keywords:', error);
      throw new Error('Failed to add keywords');
    }
  }

  /**
   * Get reports
   */
  async getReports(customerId: string, reportType: string, dateRange: string, fields?: string): Promise<any> {
    try {
      const defaultFields = 'campaign.id,campaign.name,metrics.impressions,metrics.clicks,metrics.cost_micros';
      const selectedFields = fields || defaultFields;

      const query = `
        SELECT ${selectedFields}
        FROM ${reportType}
        WHERE segments.date DURING ${dateRange}
      `;

      const response = await this.apiClient.post(`/customers/${customerId}/googleAds:search`, {
        query
      });

      return response.data.results || [];
    } catch (error) {
      logger.error('Failed to get reports:', error);
      throw new Error('Failed to generate reports');
    }
  }

  /**
   * Get campaign performance data
   */
  async getCampaignPerformance(customerId: string, campaignId: string, dateRange?: any): Promise<any> {
    try {
      const range = dateRange || 'LAST_30_DAYS';
      const query = `
        SELECT 
          campaign.id,
          campaign.name,
          metrics.impressions,
          metrics.clicks,
          metrics.cost_micros,
          metrics.conversions,
          metrics.ctr,
          metrics.average_cpc,
          metrics.cost_per_conversion
        FROM campaign
        WHERE campaign.id = ${campaignId}
        AND segments.date DURING ${range}
      `;

      const response = await this.apiClient.post(`/customers/${customerId}/googleAds:search`, {
        query
      });

      return response.data.results[0] || null;
    } catch (error) {
      logger.error('Failed to get campaign performance:', error);
      throw new Error('Failed to retrieve campaign performance');
    }
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.getCustomerClients();
      return true;
    } catch (error) {
      logger.error('Google Ads API connection test failed:', error);
      return false;
    }
  }
}

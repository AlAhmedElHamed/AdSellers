import axios, { AxiosInstance } from 'axios';
import { logger } from '../../utils/logger';

export interface LinkedinAdsConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  apiVersion?: string;
}

export interface CampaignData {
  name: string;
  type: string;
  costType: string;
  dailyBudget: number;
  targetAudience: any;
  creativeElements: any[];
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export default class LinkedinAdsService {
  private config: LinkedinAdsConfig;
  private apiClient: AxiosInstance;
  private accessToken?: string;

  constructor(config: LinkedinAdsConfig) {
    this.config = config;
    const apiVersion = config.apiVersion || '202312';
    
    this.apiClient = axios.create({
      baseURL: `https://api.linkedin.com/rest`,
      headers: {
        'Content-Type': 'application/json',
        'LinkedIn-Version': apiVersion,
        'X-Restli-Protocol-Version': '2.0.0'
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
        logger.error('LinkedIn Ads API error:', error.response?.data || error.message);
        throw error;
      }
    );
  }

  /**
   * Generate OAuth URL for user authorization
   */
  generateOAuthUrl(redirectUri: string): string {
    const scopes = 'r_ads,r_ads_reporting,rw_ads,w_member_social';
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.config.clientId,
      redirect_uri: redirectUri,
      scope: scopes,
      state: Math.random().toString(36).substring(7)
    });

    return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access and refresh tokens
   */
  async exchangeCodeForTokens(code: string, redirectUri: string): Promise<TokenResponse> {
    try {
      const response = await axios.post('https://www.linkedin.com/oauth/v2/accessToken', 
        new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
          redirect_uri: redirectUri
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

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
      const response = await axios.post('https://www.linkedin.com/oauth/v2/accessToken',
        new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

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
   * Get ad accounts
   */
  async getAdAccounts(): Promise<any[]> {
    try {
      const response = await this.apiClient.get('/adAccounts?q=search&search.type.values[0]=BUSINESS&search.status.values[0]=ACTIVE');
      return response.data.elements || [];
    } catch (error) {
      logger.error('Failed to get ad accounts:', error);
      throw new Error('Failed to retrieve ad accounts');
    }
  }

  /**
   * Get campaigns for an account
   */
  async getCampaigns(accountId: string): Promise<any[]> {
    try {
      const response = await this.apiClient.get(`/adCampaigns?q=search&search.account.values[0]=urn:li:sponsoredAccount:${accountId}&search.status.values[0]=ACTIVE`);
      return response.data.elements || [];
    } catch (error) {
      logger.error('Failed to get campaigns:', error);
      throw new Error('Failed to retrieve campaigns');
    }
  }

  /**
   * Create a new campaign
   */
  async createCampaign(accountId: string, campaignData: CampaignData): Promise<any> {
    try {
      const payload = {
        account: `urn:li:sponsoredAccount:${accountId}`,
        name: campaignData.name,
        type: campaignData.type,
        costType: campaignData.costType,
        dailyBudget: {
          amount: campaignData.dailyBudget.toString(),
          currencyCode: 'USD'
        },
        targetAudience: campaignData.targetAudience,
        status: 'ACTIVE',
        creativeSelection: 'OPTIMIZED'
      };

      const response = await this.apiClient.post('/adCampaigns', payload);
      return response.data;
    } catch (error) {
      logger.error('Failed to create campaign:', error);
      throw new Error('Failed to create campaign');
    }
  }

  /**
   * Get creatives for an account
   */
  async getCreatives(accountId: string, campaignId?: string): Promise<any[]> {
    try {
      let url = `/adCreatives?q=search&search.account.values[0]=urn:li:sponsoredAccount:${accountId}`;
      if (campaignId) {
        url += `&search.campaign.values[0]=urn:li:sponsoredCampaign:${campaignId}`;
      }

      const response = await this.apiClient.get(url);
      return response.data.elements || [];
    } catch (error) {
      logger.error('Failed to get creatives:', error);
      throw new Error('Failed to retrieve creatives');
    }
  }

  /**
   * Create a new creative
   */
  async createCreative(accountId: string, creativeData: any): Promise<any> {
    try {
      const payload = {
        account: `urn:li:sponsoredAccount:${accountId}`,
        campaign: `urn:li:sponsoredCampaign:${creativeData.campaignId}`,
        type: creativeData.type,
        content: creativeData.content,
        callToAction: creativeData.callToAction,
        status: 'ACTIVE'
      };

      const response = await this.apiClient.post('/adCreatives', payload);
      return response.data;
    } catch (error) {
      logger.error('Failed to create creative:', error);
      throw new Error('Failed to create creative');
    }
  }

  /**
   * Get audience insights
   */
  async getAudienceInsights(accountId: string, targetingCriteria: any): Promise<any> {
    try {
      const response = await this.apiClient.post('/audienceInsights', {
        account: `urn:li:sponsoredAccount:${accountId}`,
        targetingCriteria
      });
      return response.data;
    } catch (error) {
      logger.error('Failed to get audience insights:', error);
      throw new Error('Failed to retrieve audience insights');
    }
  }

  /**
   * Get targeting options
   */
  async getTargetingOptions(accountId: string, facetType: string): Promise<any> {
    try {
      const response = await this.apiClient.get(`/adTargetingFacets?q=search&search.account.values[0]=urn:li:sponsoredAccount:${accountId}&search.facetType=${facetType}`);
      return response.data.elements || [];
    } catch (error) {
      logger.error('Failed to get targeting options:', error);
      throw new Error('Failed to retrieve targeting options');
    }
  }

  /**
   * Get analytics
   */
  async getAnalytics(accountId: string, campaigns: string, dateRange: string, fields?: string, pivot?: string): Promise<any> {
    try {
      const campaignUrns = campaigns.split(',').map(id => `urn:li:sponsoredCampaign:${id}`);
      const params = new URLSearchParams({
        q: 'analytics',
        'campaigns[0]': campaignUrns[0],
        dateRange: dateRange,
        fields: fields || 'impressions,clicks,costInUsd,externalWebsiteConversions'
      });

      if (pivot) {
        params.append('pivot', pivot);
      }

      const response = await this.apiClient.get(`/adAnalytics?${params.toString()}`);
      return response.data.elements || [];
    } catch (error) {
      logger.error('Failed to get analytics:', error);
      throw new Error('Failed to retrieve analytics');
    }
  }

  /**
   * Get conversion tracking
   */
  async getConversionTracking(accountId: string, conversionId?: string): Promise<any> {
    try {
      let url = `/conversions?q=search&search.account.values[0]=urn:li:sponsoredAccount:${accountId}`;
      if (conversionId) {
        url += `&search.id.values[0]=${conversionId}`;
      }

      const response = await this.apiClient.get(url);
      return response.data.elements || [];
    } catch (error) {
      logger.error('Failed to get conversion tracking:', error);
      throw new Error('Failed to retrieve conversion tracking');
    }
  }

  /**
   * Create conversion tracking
   */
  async createConversionTracking(accountId: string, conversionData: any): Promise<any> {
    try {
      const payload = {
        account: `urn:li:sponsoredAccount:${accountId}`,
        name: conversionData.name,
        type: conversionData.type,
        attribution: conversionData.attribution
      };

      const response = await this.apiClient.post('/conversions', payload);
      return response.data;
    } catch (error) {
      logger.error('Failed to create conversion tracking:', error);
      throw new Error('Failed to create conversion tracking');
    }
  }

  /**
   * Get lead generation forms
   */
  async getLeadGenForms(accountId: string): Promise<any[]> {
    try {
      const response = await this.apiClient.get(`/leadGenForms?q=search&search.account.values[0]=urn:li:sponsoredAccount:${accountId}`);
      return response.data.elements || [];
    } catch (error) {
      logger.error('Failed to get lead gen forms:', error);
      throw new Error('Failed to retrieve lead generation forms');
    }
  }

  /**
   * Create lead generation form
   */
  async createLeadGenForm(accountId: string, formData: any): Promise<any> {
    try {
      const payload = {
        account: `urn:li:sponsoredAccount:${accountId}`,
        name: formData.name,
        headline: formData.headline,
        description: formData.description,
        fields: formData.fields,
        privacyPolicyUrl: formData.privacyPolicyUrl,
        status: 'ACTIVE'
      };

      const response = await this.apiClient.post('/leadGenForms', payload);
      return response.data;
    } catch (error) {
      logger.error('Failed to create lead gen form:', error);
      throw new Error('Failed to create lead generation form');
    }
  }

  /**
   * Get campaign performance data
   */
  async getCampaignPerformance(accountId: string, campaignId: string, dateRange?: any): Promise<any> {
    try {
      const range = dateRange || { start: '2024-01-01', end: '2024-12-31' };
      const params = new URLSearchParams({
        q: 'analytics',
        'campaigns[0]': `urn:li:sponsoredCampaign:${campaignId}`,
        'dateRange.start.day': range.start.split('-')[2],
        'dateRange.start.month': range.start.split('-')[1],
        'dateRange.start.year': range.start.split('-')[0],
        'dateRange.end.day': range.end.split('-')[2],
        'dateRange.end.month': range.end.split('-')[1],
        'dateRange.end.year': range.end.split('-')[0],
        fields: 'impressions,clicks,costInUsd,externalWebsiteConversions,clickThroughRate,costPerClick'
      });

      const response = await this.apiClient.get(`/adAnalytics?${params.toString()}`);
      return response.data.elements[0] || null;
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
      await this.getAdAccounts();
      return true;
    } catch (error) {
      logger.error('LinkedIn Ads API connection test failed:', error);
      return false;
    }
  }
}

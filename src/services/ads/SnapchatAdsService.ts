import { logger } from '../../utils/logger.js';

export interface SnapchatAdAccount {
  id: string;
  name: string;
  status: string;
  currency: string;
  timezone: string;
}

export interface SnapchatCampaign {
  id: string;
  name: string;
  status: string;
  objective: string;
  dailyBudget: number;
  totalBudget?: number;
  startTime: string;
  endTime?: string;
}

export interface SnapchatAdSet {
  id: string;
  name: string;
  campaignId: string;
  status: string;
  bidMicro: number;
  dailyBudgetMicro: number;
  targeting: any;
}

export interface SnapchatAd {
  id: string;
  name: string;
  adSetId: string;
  status: string;
  creativeId: string;
  type: string;
}

export interface SnapchatInsights {
  impressions: number;
  clicks: number;
  spend: number;
  ctr: number;
  cpm: number;
  cpc: number;
  conversions: number;
  conversionRate: number;
}

class SnapchatAdsService {
  private accessToken: string | null = null;
  private readonly baseUrl = 'https://adsapi.snapchat.com/v1';

  constructor() {
    this.accessToken = process.env.SNAPCHAT_ACCESS_TOKEN || null;
  }

  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    if (!this.accessToken) {
      throw new Error('Snapchat access token not set');
    }

    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json',
      ...options.headers
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Snapchat API error: ${response.status} - ${errorData.message || response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      logger.error('Snapchat API request failed:', error);
      throw error;
    }
  }

  async getAdAccounts(): Promise<SnapchatAdAccount[]> {
    try {
      logger.info('Fetching Snapchat ad accounts');
      const response = await this.makeRequest('/me/adaccounts');
      return response.adaccounts || [];
    } catch (error) {
      logger.error('Error fetching Snapchat ad accounts:', error);
      throw new Error('Failed to fetch ad accounts');
    }
  }

  async getCampaigns(adAccountId: string): Promise<SnapchatCampaign[]> {
    try {
      logger.info(`Fetching campaigns for ad account ${adAccountId}`);
      const response = await this.makeRequest(`/adaccounts/${adAccountId}/campaigns`);
      return response.campaigns || [];
    } catch (error) {
      logger.error('Error fetching Snapchat campaigns:', error);
      throw new Error('Failed to fetch campaigns');
    }
  }

  async getAdSets(campaignId: string): Promise<SnapchatAdSet[]> {
    try {
      logger.info(`Fetching ad sets for campaign ${campaignId}`);
      const response = await this.makeRequest(`/campaigns/${campaignId}/adsquads`);
      return response.adsquads || [];
    } catch (error) {
      logger.error('Error fetching Snapchat ad sets:', error);
      throw new Error('Failed to fetch ad sets');
    }
  }

  async getAds(adSetId: string): Promise<SnapchatAd[]> {
    try {
      logger.info(`Fetching ads for ad set ${adSetId}`);
      const response = await this.makeRequest(`/adsquads/${adSetId}/ads`);
      return response.ads || [];
    } catch (error) {
      logger.error('Error fetching Snapchat ads:', error);
      throw new Error('Failed to fetch ads');
    }
  }

  async getInsights(
    entityId: string,
    entityType: 'campaign' | 'adsquad' | 'ad',
    startDate: string,
    endDate: string
  ): Promise<SnapchatInsights> {
    try {
      logger.info(`Fetching insights for ${entityType} ${entityId}`);
      
      const endpoint = `/${entityType}s/${entityId}/stats`;
      const params = new URLSearchParams({
        granularity: 'TOTAL',
        start_time: startDate,
        end_time: endDate,
        fields: 'impressions,swipes,spend,quartile_1,quartile_2,quartile_3,view_completion,video_views'
      });

      const response = await this.makeRequest(`${endpoint}?${params}`);
      const stats = response.total_stats?.[0] || {};

      return {
        impressions: stats.impressions || 0,
        clicks: stats.swipes || 0,
        spend: (stats.spend || 0) / 1000000, // Convert from micro currency
        ctr: stats.impressions ? (stats.swipes / stats.impressions) * 100 : 0,
        cpm: stats.impressions ? ((stats.spend || 0) / 1000000) / (stats.impressions / 1000) : 0,
        cpc: stats.swipes ? ((stats.spend || 0) / 1000000) / stats.swipes : 0,
        conversions: 0, // Snapchat doesn't provide conversion data in basic stats
        conversionRate: 0
      };
    } catch (error) {
      logger.error('Error fetching Snapchat insights:', error);
      throw new Error('Failed to fetch insights');
    }
  }

  async createCampaign(
    adAccountId: string,
    campaignData: Partial<SnapchatCampaign>
  ): Promise<SnapchatCampaign> {
    try {
      logger.info(`Creating campaign in ad account ${adAccountId}`);
      
      const payload = {
        campaigns: [{
          name: campaignData.name,
          status: campaignData.status || 'PAUSED',
          objective: campaignData.objective || 'WEBSITE_CONVERSIONS',
          daily_budget_micro: (campaignData.dailyBudget || 0) * 1000000,
          start_time: campaignData.startTime,
          end_time: campaignData.endTime
        }]
      };

      const response = await this.makeRequest(`/adaccounts/${adAccountId}/campaigns`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      return response.campaigns?.[0] || {};
    } catch (error) {
      logger.error('Error creating Snapchat campaign:', error);
      throw new Error('Failed to create campaign');
    }
  }

  async updateCampaign(
    campaignId: string,
    updates: Partial<SnapchatCampaign>
  ): Promise<SnapchatCampaign> {
    try {
      logger.info(`Updating campaign ${campaignId}`);
      
      const payload = {
        campaigns: [{
          id: campaignId,
          ...updates,
          daily_budget_micro: updates.dailyBudget ? updates.dailyBudget * 1000000 : undefined
        }]
      };

      const response = await this.makeRequest(`/campaigns`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      return response.campaigns?.[0] || {};
    } catch (error) {
      logger.error('Error updating Snapchat campaign:', error);
      throw new Error('Failed to update campaign');
    }
  }

  async deleteCampaign(campaignId: string): Promise<void> {
    try {
      logger.info(`Deleting campaign ${campaignId}`);
      
      await this.updateCampaign(campaignId, { status: 'DELETED' });
      
      logger.info('Campaign deleted successfully');
    } catch (error) {
      logger.error('Error deleting Snapchat campaign:', error);
      throw new Error('Failed to delete campaign');
    }
  }

  async pauseCampaign(campaignId: string): Promise<void> {
    try {
      logger.info(`Pausing campaign ${campaignId}`);
      await this.updateCampaign(campaignId, { status: 'PAUSED' });
    } catch (error) {
      logger.error('Error pausing Snapchat campaign:', error);
      throw new Error('Failed to pause campaign');
    }
  }

  async resumeCampaign(campaignId: string): Promise<void> {
    try {
      logger.info(`Resuming campaign ${campaignId}`);
      await this.updateCampaign(campaignId, { status: 'ACTIVE' });
    } catch (error) {
      logger.error('Error resuming Snapchat campaign:', error);
      throw new Error('Failed to resume campaign');
    }
  }
}

export const snapchatAdsService = new SnapchatAdsService();
export default SnapchatAdsService;
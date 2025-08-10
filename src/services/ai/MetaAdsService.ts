import { logger } from '../../utils/logger.js';

export interface MetaAdAccount {
  id: string;
  name: string;
  account_status: number;
  currency: string;
  timezone_name: string;
  business?: {
    id: string;
    name: string;
  };
}

export interface MetaCampaign {
  id: string;
  name: string;
  status: string;
  objective: string;
  daily_budget?: string;
  lifetime_budget?: string;
  start_time?: string;
  stop_time?: string;
  created_time: string;
  updated_time: string;
}

export interface MetaAdSet {
  id: string;
  name: string;
  campaign_id: string;
  status: string;
  daily_budget?: string;
  lifetime_budget?: string;
  bid_amount?: number;
  targeting?: any;
  optimization_goal: string;
  billing_event: string;
}

export interface MetaAd {
  id: string;
  name: string;
  adset_id: string;
  status: string;
  creative?: {
    id: string;
    name: string;
  };
  created_time: string;
  updated_time: string;
}

export interface MetaInsights {
  impressions: number;
  clicks: number;
  spend: number;
  ctr: number;
  cpm: number;
  cpc: number;
  conversions: number;
  conversionRate: number;
  reach: number;
  frequency: number;
}

class MetaAdsService {
  private accessToken: string | null = null;
  private readonly baseUrl = 'https://graph.facebook.com/v18.0';

  constructor() {
    this.accessToken = process.env.META_ACCESS_TOKEN || null;
  }

  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    if (!this.accessToken) {
      throw new Error('Meta access token not set');
    }

    const url = `${this.baseUrl}${endpoint}`;
    const separator = endpoint.includes('?') ? '&' : '?';
    const urlWithToken = `${url}${separator}access_token=${this.accessToken}`;

    try {
      const response = await fetch(urlWithToken, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Meta API error: ${response.status} - ${errorData.error?.message || response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      logger.error('Meta API request failed:', error);
      throw error;
    }
  }

  async getAdAccounts(): Promise<MetaAdAccount[]> {
    try {
      logger.info('Fetching Meta ad accounts');
      const response = await this.makeRequest('/me/adaccounts?fields=id,name,account_status,currency,timezone_name,business');
      return response.data || [];
    } catch (error) {
      logger.error('Error fetching Meta ad accounts:', error);
      throw new Error('Failed to fetch ad accounts');
    }
  }

  async getCampaigns(adAccountId: string): Promise<MetaCampaign[]> {
    try {
      logger.info(`Fetching campaigns for ad account ${adAccountId}`);
      const response = await this.makeRequest(
        `/${adAccountId}/campaigns?fields=id,name,status,objective,daily_budget,lifetime_budget,start_time,stop_time,created_time,updated_time`
      );
      return response.data || [];
    } catch (error) {
      logger.error('Error fetching Meta campaigns:', error);
      throw new Error('Failed to fetch campaigns');
    }
  }

  async getAdSets(campaignId: string): Promise<MetaAdSet[]> {
    try {
      logger.info(`Fetching ad sets for campaign ${campaignId}`);
      const response = await this.makeRequest(
        `/${campaignId}/adsets?fields=id,name,campaign_id,status,daily_budget,lifetime_budget,bid_amount,targeting,optimization_goal,billing_event`
      );
      return response.data || [];
    } catch (error) {
      logger.error('Error fetching Meta ad sets:', error);
      throw new Error('Failed to fetch ad sets');
    }
  }

  async getAds(adSetId: string): Promise<MetaAd[]> {
    try {
      logger.info(`Fetching ads for ad set ${adSetId}`);
      const response = await this.makeRequest(
        `/${adSetId}/ads?fields=id,name,adset_id,status,creative,created_time,updated_time`
      );
      return response.data || [];
    } catch (error) {
      logger.error('Error fetching Meta ads:', error);
      throw new Error('Failed to fetch ads');
    }
  }

  async getInsights(
    entityId: string,
    level: 'account' | 'campaign' | 'adset' | 'ad',
    startDate: string,
    endDate: string
  ): Promise<MetaInsights> {
    try {
      logger.info(`Fetching insights for ${level} ${entityId}`);
      
      const fields = [
        'impressions',
        'clicks',
        'spend',
        'ctr',
        'cpm',
        'cpc',
        'conversions',
        'conversion_rate',
        'reach',
        'frequency'
      ].join(',');

      const response = await this.makeRequest(
        `/${entityId}/insights?fields=${fields}&time_range={"since":"${startDate}","until":"${endDate}"}&level=${level}`
      );

      const data = response.data?.[0] || {};

      return {
        impressions: parseInt(data.impressions) || 0,
        clicks: parseInt(data.clicks) || 0,
        spend: parseFloat(data.spend) || 0,
        ctr: parseFloat(data.ctr) || 0,
        cpm: parseFloat(data.cpm) || 0,
        cpc: parseFloat(data.cpc) || 0,
        conversions: parseInt(data.conversions) || 0,
        conversionRate: parseFloat(data.conversion_rate) || 0,
        reach: parseInt(data.reach) || 0,
        frequency: parseFloat(data.frequency) || 0
      };
    } catch (error) {
      logger.error('Error fetching Meta insights:', error);
      throw new Error('Failed to fetch insights');
    }
  }

  async createCampaign(
    adAccountId: string,
    campaignData: Partial<MetaCampaign>
  ): Promise<MetaCampaign> {
    try {
      logger.info(`Creating campaign in ad account ${adAccountId}`);
      
      const payload = {
        name: campaignData.name,
        objective: campaignData.objective || 'CONVERSIONS',
        status: campaignData.status || 'PAUSED',
        daily_budget: campaignData.daily_budget,
        lifetime_budget: campaignData.lifetime_budget,
        start_time: campaignData.start_time,
        stop_time: campaignData.stop_time
      };

      // Remove undefined values
      Object.keys(payload).forEach(key => {
        if (payload[key as keyof typeof payload] === undefined) {
          delete payload[key as keyof typeof payload];
        }
      });

      const response = await this.makeRequest(`/${adAccountId}/campaigns`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      return {
        id: response.id,
        ...campaignData,
        created_time: new Date().toISOString(),
        updated_time: new Date().toISOString()
      } as MetaCampaign;
    } catch (error) {
      logger.error('Error creating Meta campaign:', error);
      throw new Error('Failed to create campaign');
    }
  }

  async updateCampaign(
    campaignId: string,
    updates: Partial<MetaCampaign>
  ): Promise<MetaCampaign> {
    try {
      logger.info(`Updating campaign ${campaignId}`);
      
      const payload = { ...updates };
      delete payload.id;
      delete payload.created_time;
      delete payload.updated_time;

      // Remove undefined values
      Object.keys(payload).forEach(key => {
        if (payload[key as keyof typeof payload] === undefined) {
          delete payload[key as keyof typeof payload];
        }
      });

      const response = await this.makeRequest(`/${campaignId}`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      return {
        id: campaignId,
        ...updates,
        updated_time: new Date().toISOString()
      } as MetaCampaign;
    } catch (error) {
      logger.error('Error updating Meta campaign:', error);
      throw new Error('Failed to update campaign');
    }
  }

  async deleteCampaign(campaignId: string): Promise<void> {
    try {
      logger.info(`Deleting campaign ${campaignId}`);
      
      await this.makeRequest(`/${campaignId}`, {
        method: 'DELETE'
      });
      
      logger.info('Campaign deleted successfully');
    } catch (error) {
      logger.error('Error deleting Meta campaign:', error);
      throw new Error('Failed to delete campaign');
    }
  }

  async pauseCampaign(campaignId: string): Promise<void> {
    try {
      logger.info(`Pausing campaign ${campaignId}`);
      await this.updateCampaign(campaignId, { status: 'PAUSED' });
    } catch (error) {
      logger.error('Error pausing Meta campaign:', error);
      throw new Error('Failed to pause campaign');
    }
  }

  async resumeCampaign(campaignId: string): Promise<void> {
    try {
      logger.info(`Resuming campaign ${campaignId}`);
      await this.updateCampaign(campaignId, { status: 'ACTIVE' });
    } catch (error) {
      logger.error('Error resuming Meta campaign:', error);
      throw new Error('Failed to resume campaign');
    }
  }

  async createAdSet(
    campaignId: string,
    adSetData: Partial<MetaAdSet>
  ): Promise<MetaAdSet> {
    try {
      logger.info(`Creating ad set for campaign ${campaignId}`);
      
      const payload = {
        name: adSetData.name,
        campaign_id: campaignId,
        status: adSetData.status || 'PAUSED',
        daily_budget: adSetData.daily_budget,
        lifetime_budget: adSetData.lifetime_budget,
        bid_amount: adSetData.bid_amount,
        targeting: adSetData.targeting,
        optimization_goal: adSetData.optimization_goal || 'CONVERSIONS',
        billing_event: adSetData.billing_event || 'IMPRESSIONS'
      };

      // Remove undefined values
      Object.keys(payload).forEach(key => {
        if (payload[key as keyof typeof payload] === undefined) {
          delete payload[key as keyof typeof payload];
        }
      });

      const response = await this.makeRequest(`/act_${campaignId.replace('act_', '')}/adsets`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      return {
        id: response.id,
        ...adSetData,
        campaign_id: campaignId
      } as MetaAdSet;
    } catch (error) {
      logger.error('Error creating Meta ad set:', error);
      throw new Error('Failed to create ad set');
    }
  }

  async getTargetingOptions(type: string, query?: string): Promise<any[]> {
    try {
      logger.info(`Fetching targeting options for type: ${type}`);
      
      let endpoint = `/search?type=adTargetingCategory&class=${type}`;
      if (query) {
        endpoint += `&q=${encodeURIComponent(query)}`;
      }

      const response = await this.makeRequest(endpoint);
      return response.data || [];
    } catch (error) {
      logger.error('Error fetching targeting options:', error);
      throw new Error('Failed to fetch targeting options');
    }
  }
}

export const metaAdsService = new MetaAdsService();
export default MetaAdsService;
import { logger } from '../../utils/logger.js';

export interface TikTokAdvertiser {
  advertiser_id: string;
  advertiser_name: string;
  status: string;
  currency: string;
  timezone: string;
}

export interface TikTokCampaign {
  campaign_id: string;
  campaign_name: string;
  advertiser_id: string;
  status: string;
  objective_type: string;
  budget: number;
  budget_mode: string;
  schedule_type: string;
  schedule_start_time: string;
  schedule_end_time?: string;
}

export interface TikTokAdGroup {
  adgroup_id: string;
  adgroup_name: string;
  campaign_id: string;
  status: string;
  bid_type: string;
  bid_price: number;
  budget: number;
  schedule_type: string;
  targeting: any;
}

export interface TikTokAd {
  ad_id: string;
  ad_name: string;
  adgroup_id: string;
  status: string;
  ad_format: string;
  creative_material_mode: string;
}

export interface TikTokInsights {
  impressions: number;
  clicks: number;
  spend: number;
  ctr: number;
  cpm: number;
  cpc: number;
  conversions: number;
  conversionRate: number;
  videoViews: number;
  videoViewRate: number;
}

class TikTokAdsService {
  private accessToken: string | null = null;
  private readonly baseUrl = 'https://business-api.tiktok.com/open_api/v1.3';

  constructor() {
    this.accessToken = process.env.TIKTOK_ACCESS_TOKEN || null;
  }

  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    if (!this.accessToken) {
      throw new Error('TikTok access token not set');
    }

    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Access-Token': this.accessToken,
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
        throw new Error(`TikTok API error: ${response.status} - ${errorData.message || response.statusText}`);
      }

      const data = await response.json();
      
      if (data.code !== 0) {
        throw new Error(`TikTok API error: ${data.message || 'Unknown error'}`);
      }

      return data.data;
    } catch (error) {
      logger.error('TikTok API request failed:', error);
      throw error;
    }
  }

  async getAdvertisers(): Promise<TikTokAdvertiser[]> {
    try {
      logger.info('Fetching TikTok advertisers');
      const response = await this.makeRequest('/oauth2/advertiser/get/');
      return response.list || [];
    } catch (error) {
      logger.error('Error fetching TikTok advertisers:', error);
      throw new Error('Failed to fetch advertisers');
    }
  }

  async getCampaigns(advertiserId: string): Promise<TikTokCampaign[]> {
    try {
      logger.info(`Fetching campaigns for advertiser ${advertiserId}`);
      const response = await this.makeRequest('/campaign/get/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return response.list || [];
    } catch (error) {
      logger.error('Error fetching TikTok campaigns:', error);
      throw new Error('Failed to fetch campaigns');
    }
  }

  async getAdGroups(campaignId: string): Promise<TikTokAdGroup[]> {
    try {
      logger.info(`Fetching ad groups for campaign ${campaignId}`);
      const response = await this.makeRequest('/adgroup/get/', {
        method: 'GET'
      });
      return response.list || [];
    } catch (error) {
      logger.error('Error fetching TikTok ad groups:', error);
      throw new Error('Failed to fetch ad groups');
    }
  }

  async getAds(adGroupId: string): Promise<TikTokAd[]> {
    try {
      logger.info(`Fetching ads for ad group ${adGroupId}`);
      const response = await this.makeRequest('/ad/get/', {
        method: 'GET'
      });
      return response.list || [];
    } catch (error) {
      logger.error('Error fetching TikTok ads:', error);
      throw new Error('Failed to fetch ads');
    }
  }

  async getInsights(
    advertiserId: string,
    entityIds: string[],
    entityType: 'CAMPAIGN' | 'ADGROUP' | 'AD',
    startDate: string,
    endDate: string
  ): Promise<TikTokInsights[]> {
    try {
      logger.info(`Fetching insights for ${entityType}s`);
      
      const payload = {
        advertiser_id: advertiserId,
        data_level: entityType,
        dimensions: [entityType + '_ID'],
        metrics: [
          'impressions',
          'clicks',
          'spend',
          'ctr',
          'cpm',
          'cpc',
          'conversions',
          'conversion_rate',
          'video_play_actions',
          'video_watched_2s',
          'video_watched_6s'
        ],
        start_date: startDate,
        end_date: endDate,
        filters: {
          [`${entityType.toLowerCase()}_ids`]: entityIds
        }
      };

      const response = await this.makeRequest('/report/integrated/get/', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      return (response.list || []).map((item: any) => ({
        impressions: parseInt(item.metrics.impressions) || 0,
        clicks: parseInt(item.metrics.clicks) || 0,
        spend: parseFloat(item.metrics.spend) || 0,
        ctr: parseFloat(item.metrics.ctr) || 0,
        cpm: parseFloat(item.metrics.cpm) || 0,
        cpc: parseFloat(item.metrics.cpc) || 0,
        conversions: parseInt(item.metrics.conversions) || 0,
        conversionRate: parseFloat(item.metrics.conversion_rate) || 0,
        videoViews: parseInt(item.metrics.video_play_actions) || 0,
        videoViewRate: item.metrics.impressions ? 
          (parseInt(item.metrics.video_play_actions) / parseInt(item.metrics.impressions)) * 100 : 0
      }));
    } catch (error) {
      logger.error('Error fetching TikTok insights:', error);
      throw new Error('Failed to fetch insights');
    }
  }

  async createCampaign(
    advertiserId: string,
    campaignData: Partial<TikTokCampaign>
  ): Promise<TikTokCampaign> {
    try {
      logger.info(`Creating campaign for advertiser ${advertiserId}`);
      
      const payload = {
        advertiser_id: advertiserId,
        campaign_name: campaignData.campaign_name,
        objective_type: campaignData.objective_type || 'CONVERSIONS',
        budget_mode: campaignData.budget_mode || 'BUDGET_MODE_DAY',
        budget: campaignData.budget || 100,
        schedule_type: campaignData.schedule_type || 'SCHEDULE_FROM_NOW',
        schedule_start_time: campaignData.schedule_start_time,
        schedule_end_time: campaignData.schedule_end_time
      };

      const response = await this.makeRequest('/campaign/create/', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      return response.campaign_id ? {
        campaign_id: response.campaign_id,
        ...campaignData
      } as TikTokCampaign : {};
    } catch (error) {
      logger.error('Error creating TikTok campaign:', error);
      throw new Error('Failed to create campaign');
    }
  }

  async updateCampaign(
    advertiserId: string,
    campaignId: string,
    updates: Partial<TikTokCampaign>
  ): Promise<TikTokCampaign> {
    try {
      logger.info(`Updating campaign ${campaignId}`);
      
      const payload = {
        advertiser_id: advertiserId,
        campaign_id: campaignId,
        ...updates
      };

      const response = await this.makeRequest('/campaign/update/', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      return response;
    } catch (error) {
      logger.error('Error updating TikTok campaign:', error);
      throw new Error('Failed to update campaign');
    }
  }

  async pauseCampaign(advertiserId: string, campaignId: string): Promise<void> {
    try {
      logger.info(`Pausing campaign ${campaignId}`);
      await this.updateCampaign(advertiserId, campaignId, { status: 'CAMPAIGN_STATUS_DISABLE' });
    } catch (error) {
      logger.error('Error pausing TikTok campaign:', error);
      throw new Error('Failed to pause campaign');
    }
  }

  async resumeCampaign(advertiserId: string, campaignId: string): Promise<void> {
    try {
      logger.info(`Resuming campaign ${campaignId}`);
      await this.updateCampaign(advertiserId, campaignId, { status: 'CAMPAIGN_STATUS_ENABLE' });
    } catch (error) {
      logger.error('Error resuming TikTok campaign:', error);
      throw new Error('Failed to resume campaign');
    }
  }

  async deleteCampaign(advertiserId: string, campaignId: string): Promise<void> {
    try {
      logger.info(`Deleting campaign ${campaignId}`);
      
      const payload = {
        advertiser_id: advertiserId,
        campaign_ids: [campaignId]
      };

      await this.makeRequest('/campaign/delete/', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      
      logger.info('Campaign deleted successfully');
    } catch (error) {
      logger.error('Error deleting TikTok campaign:', error);
      throw new Error('Failed to delete campaign');
    }
  }

  async uploadImage(advertiserId: string, imageFile: Buffer, fileName: string): Promise<string> {
    try {
      logger.info(`Uploading image ${fileName} for advertiser ${advertiserId}`);
      
      const formData = new FormData();
      formData.append('advertiser_id', advertiserId);
      formData.append('upload_type', 'UPLOAD_BY_FILE');
      formData.append('image_file', new Blob([imageFile]), fileName);

      const response = await this.makeRequest('/file/image/ad/upload/', {
        method: 'POST',
        body: formData,
        headers: {
          'Access-Token': this.accessToken!
          // Don't set Content-Type, let browser set it with boundary
        }
      });

      return response.image_id || '';
    } catch (error) {
      logger.error('Error uploading image to TikTok:', error);
      throw new Error('Failed to upload image');
    }
  }

  async uploadVideo(advertiserId: string, videoFile: Buffer, fileName: string): Promise<string> {
    try {
      logger.info(`Uploading video ${fileName} for advertiser ${advertiserId}`);
      
      const formData = new FormData();
      formData.append('advertiser_id', advertiserId);
      formData.append('upload_type', 'UPLOAD_BY_FILE');
      formData.append('video_file', new Blob([videoFile]), fileName);

      const response = await this.makeRequest('/file/video/ad/upload/', {
        method: 'POST',
        body: formData,
        headers: {
          'Access-Token': this.accessToken!
        }
      });

      return response.video_id || '';
    } catch (error) {
      logger.error('Error uploading video to TikTok:', error);
      throw new Error('Failed to upload video');
    }
  }
}

export const tikTokAdsService = new TikTokAdsService();
export default TikTokAdsService;
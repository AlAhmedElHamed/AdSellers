import axios, { AxiosInstance } from 'axios';
import { logger } from '../../utils/logger';
import { config } from '../../config/index';

/**
 * TikTok Ads API Service
 * Handles TikTok for Business API integration
 */

export interface TikTokAdAccount {
  advertiser_id: string;
  advertiser_name: string;
  status: 'ENABLE' | 'DISABLE';
  currency: string;
  timezone: string;
  balance: number;
}

export interface TikTokCampaign {
  campaign_id: string;
  campaign_name: string;
  objective_type: 'REACH' | 'TRAFFIC' | 'APP_INSTALL' | 'VIDEO_VIEW' | 'LEAD_GENERATION' | 'CONVERSIONS';
  status: 'ENABLE' | 'DISABLE' | 'PAUSE';
  budget: number;
  budget_mode: 'BUDGET_MODE_DAY' | 'BUDGET_MODE_TOTAL';
  bid_type: 'BID_TYPE_NO_BID' | 'BID_TYPE_CUSTOM';
  create_time: string;
  modify_time: string;
}

export interface TikTokAdGroup {
  adgroup_id: string;
  adgroup_name: string;
  campaign_id: string;
  status: 'ENABLE' | 'DISABLE' | 'PAUSE';
  budget: number;
  bid_price: number;
  targeting: {
    age_groups: string[];
    genders: string[];
    locations: string[];
    interests: string[];
    behaviors: string[];
  };
  placements: string[];
  schedule_type: 'SCHEDULE_FROM_NOW' | 'SCHEDULE_START_END';
  schedule_start_time?: string;
  schedule_end_time?: string;
}

export interface TikTokAd {
  ad_id: string;
  ad_name: string;
  adgroup_id: string;
  status: 'ENABLE' | 'DISABLE' | 'PAUSE';
  ad_format: 'SINGLE_IMAGE' | 'SINGLE_VIDEO' | 'SPARK_AD' | 'COLLECTION_AD';
  creative_material_mode: 'CUSTOM' | 'DYNAMIC';
  identity_type: 'AUTH_CODE' | 'TT_USER';
  identity_id: string;
  call_to_action: 'LEARN_MORE' | 'SHOP_NOW' | 'SIGN_UP' | 'DOWNLOAD' | 'BOOK_NOW';
  landing_page_url: string;
  display_name: string;
  profile_image: string;
  video_id?: string;
  image_ids?: string[];
  ad_text: string;
}

export interface TikTokCreative {
  creative_id: string;
  creative_name: string;
  ad_format: string;
  video_info?: {
    video_id: string;
    video_url: string;
    duration: number;
    width: number;
    height: number;
  };
  image_info?: {
    image_id: string;
    image_url: string;
    width: number;
    height: number;
  }[];
  ad_text: string;
  call_to_action: string;
}

export interface TikTokInsights {
  campaign_id?: string;
  adgroup_id?: string;
  ad_id?: string;
  metrics: {
    impressions: number;
    clicks: number;
    ctr: number;
    spend: number;
    cpc: number;
    cpm: number;
    conversions: number;
    conversion_rate: number;
    cost_per_conversion: number;
    video_play_actions: number;
    video_watched_2s: number;
    video_watched_6s: number;
    video_views_p25: number;
    video_views_p50: number;
    video_views_p75: number;
    video_views_p100: number;
  };
  date_range: {
    start_date: string;
    end_date: string;
  };
}

export interface TikTokAudienceInsight {
  age_distribution: { age_group: string; percentage: number }[];
  gender_distribution: { gender: string; percentage: number }[];
  location_distribution: { location: string; percentage: number }[];
  interest_distribution: { interest: string; percentage: number }[];
  device_distribution: { device_type: string; percentage: number }[];
  playtime_distribution: { time_period: string; percentage: number }[];
}

class TikTokAdsService {
  private client: AxiosInstance;
  private accessToken: string;
  private baseURL = 'https://business-api.tiktok.com/open_api/v1.3';

  constructor() {
    this.accessToken = config.tiktok?.accessToken || '';
    
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Access-Token': this.accessToken,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    // Request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        logger.info('TikTok API Request:', {
          method: config.method,
          url: config.url,
          params: config.params,
        });
        return config;
      },
      (error) => {
        logger.error('TikTok API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => {
        logger.info('TikTok API Response:', {
          status: response.status,
          url: response.config.url,
        });
        return response;
      },
      (error) => {
        logger.error('TikTok API Response Error:', {
          status: error.response?.status,
          message: error.response?.data?.message,
          url: error.config?.url,
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Get advertiser accounts
   */
  async getAdAccounts(): Promise<TikTokAdAccount[]> {
    try {
      const response = await this.client.get('/advertiser/info/');
      
      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      return response.data.data.list || [];
    } catch (error: any) {
      logger.error('Failed to get TikTok ad accounts:', error);
      throw new Error(`Failed to get TikTok ad accounts: ${error.message}`);
    }
  }

  /**
   * Get campaigns for an advertiser
   */
  async getCampaigns(advertiserId: string): Promise<TikTokCampaign[]> {
    try {
      const response = await this.client.get('/campaign/get/', {
        params: {
          advertiser_id: advertiserId,
          filtering: {
            campaign_ids: [],
            primary_status: 'STATUS_NOT_DELETE',
          },
        },
      });

      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      return response.data.data.list || [];
    } catch (error: any) {
      logger.error('Failed to get TikTok campaigns:', error);
      throw new Error(`Failed to get TikTok campaigns: ${error.message}`);
    }
  }

  /**
   * Create a new campaign
   */
  async createCampaign(
    advertiserId: string,
    campaignData: Partial<TikTokCampaign>
  ): Promise<TikTokCampaign> {
    try {
      const response = await this.client.post('/campaign/create/', {
        advertiser_id: advertiserId,
        campaign_name: campaignData.campaign_name,
        objective_type: campaignData.objective_type,
        budget: campaignData.budget,
        budget_mode: campaignData.budget_mode || 'BUDGET_MODE_DAY',
      });

      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      return response.data.data;
    } catch (error: any) {
      logger.error('Failed to create TikTok campaign:', error);
      throw new Error(`Failed to create TikTok campaign: ${error.message}`);
    }
  }

  /**
   * Get ad groups for a campaign
   */
  async getAdGroups(advertiserId: string, campaignId?: string): Promise<TikTokAdGroup[]> {
    try {
      const params: any = {
        advertiser_id: advertiserId,
        filtering: {
          primary_status: 'STATUS_NOT_DELETE',
        },
      };

      if (campaignId) {
        params.filtering.campaign_ids = [campaignId];
      }

      const response = await this.client.get('/adgroup/get/', { params });

      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      return response.data.data.list || [];
    } catch (error: any) {
      logger.error('Failed to get TikTok ad groups:', error);
      throw new Error(`Failed to get TikTok ad groups: ${error.message}`);
    }
  }

  /**
   * Create a new ad group
   */
  async createAdGroup(
    advertiserId: string,
    adGroupData: Partial<TikTokAdGroup>
  ): Promise<TikTokAdGroup> {
    try {
      const response = await this.client.post('/adgroup/create/', {
        advertiser_id: advertiserId,
        campaign_id: adGroupData.campaign_id,
        adgroup_name: adGroupData.adgroup_name,
        budget: adGroupData.budget,
        bid_price: adGroupData.bid_price,
        targeting: adGroupData.targeting,
        placements: adGroupData.placements || ['PLACEMENT_TIKTOK'],
        schedule_type: adGroupData.schedule_type || 'SCHEDULE_FROM_NOW',
      });

      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      return response.data.data;
    } catch (error: any) {
      logger.error('Failed to create TikTok ad group:', error);
      throw new Error(`Failed to create TikTok ad group: ${error.message}`);
    }
  }

  /**
   * Get ads for an ad group
   */
  async getAds(advertiserId: string, adGroupId?: string): Promise<TikTokAd[]> {
    try {
      const params: any = {
        advertiser_id: advertiserId,
        filtering: {
          primary_status: 'STATUS_NOT_DELETE',
        },
      };

      if (adGroupId) {
        params.filtering.adgroup_ids = [adGroupId];
      }

      const response = await this.client.get('/ad/get/', { params });

      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      return response.data.data.list || [];
    } catch (error: any) {
      logger.error('Failed to get TikTok ads:', error);
      throw new Error(`Failed to get TikTok ads: ${error.message}`);
    }
  }

  /**
   * Create a new ad
   */
  async createAd(
    advertiserId: string,
    adData: Partial<TikTokAd>
  ): Promise<TikTokAd> {
    try {
      const response = await this.client.post('/ad/create/', {
        advertiser_id: advertiserId,
        adgroup_id: adData.adgroup_id,
        ad_name: adData.ad_name,
        ad_format: adData.ad_format,
        creative_material_mode: adData.creative_material_mode || 'CUSTOM',
        identity_type: adData.identity_type || 'AUTH_CODE',
        identity_id: adData.identity_id,
        call_to_action: adData.call_to_action,
        landing_page_url: adData.landing_page_url,
        display_name: adData.display_name,
        profile_image: adData.profile_image,
        video_id: adData.video_id,
        image_ids: adData.image_ids,
        ad_text: adData.ad_text,
      });

      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      return response.data.data;
    } catch (error: any) {
      logger.error('Failed to create TikTok ad:', error);
      throw new Error(`Failed to create TikTok ad: ${error.message}`);
    }
  }

  /**
   * Get campaign insights/reports
   */
  async getInsights(
    advertiserId: string,
    level: 'AUCTION_CAMPAIGN' | 'AUCTION_ADGROUP' | 'AUCTION_AD',
    startDate: string,
    endDate: string,
    entityIds?: string[]
  ): Promise<TikTokInsights[]> {
    try {
      const params: any = {
        advertiser_id: advertiserId,
        report_type: level,
        data_level: level,
        dimensions: ['stat_time_day'],
        metrics: [
          'impressions',
          'clicks',
          'ctr',
          'spend',
          'cpc',
          'cpm',
          'conversions',
          'conversion_rate',
          'cost_per_conversion',
          'video_play_actions',
          'video_watched_2s',
          'video_watched_6s',
          'video_views_p25',
          'video_views_p50',
          'video_views_p75',
          'video_views_p100',
        ],
        start_date: startDate,
        end_date: endDate,
        filtering: {},
      };

      if (entityIds && entityIds.length > 0) {
        if (level === 'AUCTION_CAMPAIGN') {
          params.filtering.campaign_ids = entityIds;
        } else if (level === 'AUCTION_ADGROUP') {
          params.filtering.adgroup_ids = entityIds;
        } else if (level === 'AUCTION_AD') {
          params.filtering.ad_ids = entityIds;
        }
      }

      const response = await this.client.get('/report/integrated/get/', { params });

      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      return response.data.data.list || [];
    } catch (error: any) {
      logger.error('Failed to get TikTok insights:', error);
      throw new Error(`Failed to get TikTok insights: ${error.message}`);
    }
  }

  /**
   * Get audience insights
   */
  async getAudienceInsights(
    advertiserId: string,
    campaignIds: string[],
    startDate: string,
    endDate: string
  ): Promise<TikTokAudienceInsight> {
    try {
      const response = await this.client.get('/report/audience/get/', {
        params: {
          advertiser_id: advertiserId,
          campaign_ids: campaignIds,
          start_date: startDate,
          end_date: endDate,
          dimensions: ['age', 'gender', 'country', 'interest_category', 'ac_subtype', 'playtime_detail'],
        },
      });

      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      const data = response.data.data.list || [];
      
      // Process and structure the audience data
      const audienceInsight: TikTokAudienceInsight = {
        age_distribution: [],
        gender_distribution: [],
        location_distribution: [],
        interest_distribution: [],
        device_distribution: [],
        playtime_distribution: [],
      };

      data.forEach((item: any) => {
        if (item.dimension === 'age') {
          audienceInsight.age_distribution.push({
            age_group: item.dimension_value,
            percentage: item.metrics.impressions_rate * 100,
          });
        } else if (item.dimension === 'gender') {
          audienceInsight.gender_distribution.push({
            gender: item.dimension_value,
            percentage: item.metrics.impressions_rate * 100,
          });
        }
        // Add more dimension processing as needed
      });

      return audienceInsight;
    } catch (error: any) {
      logger.error('Failed to get TikTok audience insights:', error);
      throw new Error(`Failed to get TikTok audience insights: ${error.message}`);
    }
  }

  /**
   * Upload video creative
   */
  async uploadVideo(
    advertiserId: string,
    videoFile: Buffer,
    fileName: string
  ): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('advertiser_id', advertiserId);
      formData.append('upload_type', 'UPLOAD_BY_FILE');
      formData.append('video_file', new Blob([videoFile]), fileName);

      const response = await this.client.post('/file/video/ad/upload/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      return response.data.data.video_id;
    } catch (error: any) {
      logger.error('Failed to upload TikTok video:', error);
      throw new Error(`Failed to upload TikTok video: ${error.message}`);
    }
  }

  /**
   * Upload image creative
   */
  async uploadImage(
    advertiserId: string,
    imageFile: Buffer,
    fileName: string
  ): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('advertiser_id', advertiserId);
      formData.append('upload_type', 'UPLOAD_BY_FILE');
      formData.append('image_file', new Blob([imageFile]), fileName);

      const response = await this.client.post('/file/image/ad/upload/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      return response.data.data.image_id;
    } catch (error: any) {
      logger.error('Failed to upload TikTok image:', error);
      throw new Error(`Failed to upload TikTok image: ${error.message}`);
    }
  }

  /**
   * Get targeting options
   */
  async getTargetingOptions(advertiserId: string, type: 'INTEREST' | 'BEHAVIOR' | 'LOCATION'): Promise<any[]> {
    try {
      const response = await this.client.get('/tool/targeting/get/', {
        params: {
          advertiser_id: advertiserId,
          type: type,
        },
      });

      if (response.data.code !== 0) {
        throw new Error(`TikTok API Error: ${response.data.message}`);
      }

      return response.data.data.list || [];
    } catch (error: any) {
      logger.error('Failed to get TikTok targeting options:', error);
      throw new Error(`Failed to get TikTok targeting options: ${error.message}`);
    }
  }

  /**
   * Check service availability
   */
  async isAvailable(): Promise<boolean> {
    try {
      if (!this.accessToken) {
        return false;
      }

      const response = await this.client.get('/advertiser/info/', {
        timeout: 5000,
      });

      return response.status === 200 && response.data.code === 0;
    } catch (error) {
      logger.error('TikTok Ads service unavailable:', error);
      return false;
    }
  }

  /**
   * Get service status
   */
  getStatus(): { available: boolean; configured: boolean } {
    return {
      available: !!this.accessToken,
      configured: !!config.tiktok?.accessToken,
    };
  }
}

export const tikTokAdsService = new TikTokAdsService();
export default tikTokAdsService;
import axios, { AxiosInstance } from 'axios';
import { config } from '../../config/index';
import { logger } from '../../utils/logger';

// Snapchat Ads API interfaces
export interface SnapchatAdAccount {
  id: string;
  name: string;
  type: string;
  status: string;
  currency: string;
  timezone: string;
  advertiser_id: string;
  funding_source_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface SnapchatCampaign {
  id: string;
  name: string;
  ad_account_id: string;
  status: string;
  objective: string;
  daily_budget_micro: number;
  lifetime_budget_micro: number;
  start_time: string;
  end_time?: string;
  created_at: string;
  updated_at: string;
}

export interface SnapchatAdSquad {
  id: string;
  name: string;
  campaign_id: string;
  status: string;
  type: string;
  placement_v2: {
    config: string;
    platforms: string[];
  };
  billing_event: string;
  bid_micro: number;
  daily_budget_micro: number;
  lifetime_budget_micro: number;
  start_time: string;
  end_time?: string;
  targeting: SnapchatTargeting;
  created_at: string;
  updated_at: string;
}

export interface SnapchatAd {
  id: string;
  name: string;
  ad_squad_id: string;
  status: string;
  type: string;
  creative: {
    id: string;
    type: string;
    headline?: string;
    brand_name?: string;
    call_to_action?: string;
    top_snap_media_id?: string;
    top_snap_crop_position?: string;
  };
  created_at: string;
  updated_at: string;
}

export interface SnapchatTargeting {
  geos?: {
    country_codes?: string[];
    metro_ids?: string[];
    postal_codes?: string[];
  };
  demographics?: {
    age_groups?: string[];
    gender?: string[];
    languages?: string[];
  };
  interests?: {
    interest_categories?: string[];
  };
  behaviors?: {
    behavior_categories?: string[];
  };
  device_targeting?: {
    operating_systems?: string[];
    device_makes?: string[];
    connection_types?: string[];
  };
  audience_segments?: {
    segment_ids?: string[];
  };
}

export interface SnapchatCreative {
  id: string;
  name: string;
  ad_account_id: string;
  type: string;
  packaging_status: string;
  review_status: string;
  shareable: boolean;
  media?: {
    media_id: string;
    media_url: string;
  };
  headline?: string;
  brand_name?: string;
  call_to_action?: string;
  created_at: string;
  updated_at: string;
}

export interface SnapchatInsights {
  id: string;
  type: string;
  granularity: string;
  start_time: string;
  end_time: string;
  finalized_data_end_time: string;
  timeseries_stats: {
    timeseries_stat: {
      start_time: string;
      end_time: string;
      stats: SnapchatStats;
    }[];
  }[];
  total_stats: SnapchatStats[];
}

export interface SnapchatStats {
  impressions?: number;
  swipes?: number;
  spend?: number;
  quartile_1?: number;
  quartile_2?: number;
  quartile_3?: number;
  view_completion?: number;
  screen_time_millis?: number;
  conversion_purchases?: number;
  conversion_purchases_value?: number;
  conversion_save?: number;
  conversion_start_checkout?: number;
  conversion_add_cart?: number;
  conversion_view_content?: number;
  conversion_add_billing?: number;
  conversion_sign_ups?: number;
  conversion_searches?: number;
  conversion_level_completes?: number;
  conversion_app_opens?: number;
  conversion_page_views?: number;
}

export interface SnapchatAudienceInsights {
  request_id: string;
  audience_insights: {
    audience_size_minimum: number;
    audience_size_maximum: number;
    demographics: {
      age_groups: {
        age_group: string;
        percentage: number;
      }[];
      genders: {
        gender: string;
        percentage: number;
      }[];
    };
    interests: {
      interest: string;
      affinity_score: number;
    }[];
    behaviors: {
      behavior: string;
      index: number;
    }[];
  };
}

export class SnapchatAdsService {
  private client: AxiosInstance;
  private baseURL = 'https://adsapi.snapchat.com/v1';

  constructor() {
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${config.snapchatAds.accessToken}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    // Request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        logger.info('Snapchat Ads API Request', {
          method: config.method,
          url: config.url,
          params: config.params,
        });
        return config;
      },
      (error) => {
        logger.error('Snapchat Ads API Request Error', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging
    this.client.interceptors.response.use(
      (response) => {
        logger.info('Snapchat Ads API Response', {
          status: response.status,
          url: response.config.url,
        });
        return response;
      },
      (error) => {
        logger.error('Snapchat Ads API Response Error', {
          status: error.response?.status,
          message: error.response?.data?.request_status?.message || error.message,
          url: error.config?.url,
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Get all ad accounts
   */
  async getAdAccounts(): Promise<SnapchatAdAccount[]> {
    try {
      const response = await this.client.get('/me/adaccounts');
      return response.data.adaccounts || [];
    } catch (error) {
      logger.error('Failed to get Snapchat ad accounts', error);
      throw new Error('Failed to retrieve Snapchat ad accounts');
    }
  }

  /**
   * Get campaigns for an ad account
   */
  async getCampaigns(adAccountId: string): Promise<SnapchatCampaign[]> {
    try {
      const response = await this.client.get(`/adaccounts/${adAccountId}/campaigns`);
      return response.data.campaigns || [];
    } catch (error) {
      logger.error('Failed to get Snapchat campaigns', error);
      throw new Error('Failed to retrieve Snapchat campaigns');
    }
  }

  /**
   * Create a new campaign
   */
  async createCampaign(
    adAccountId: string,
    campaignData: Partial<SnapchatCampaign>
  ): Promise<SnapchatCampaign> {
    try {
      const response = await this.client.post(`/adaccounts/${adAccountId}/campaigns`, {
        campaigns: [campaignData],
      });
      return response.data.campaigns[0];
    } catch (error) {
      logger.error('Failed to create Snapchat campaign', error);
      throw new Error('Failed to create Snapchat campaign');
    }
  }

  /**
   * Get ad squads for an ad account
   */
  async getAdSquads(adAccountId: string, campaignId?: string): Promise<SnapchatAdSquad[]> {
    try {
      let url = `/adaccounts/${adAccountId}/adsquads`;
      const params: any = {};
      
      if (campaignId) {
        params.campaign_id = campaignId;
      }

      const response = await this.client.get(url, { params });
      return response.data.adsquads || [];
    } catch (error) {
      logger.error('Failed to get Snapchat ad squads', error);
      throw new Error('Failed to retrieve Snapchat ad squads');
    }
  }

  /**
   * Create a new ad squad
   */
  async createAdSquad(
    adAccountId: string,
    adSquadData: Partial<SnapchatAdSquad>
  ): Promise<SnapchatAdSquad> {
    try {
      const response = await this.client.post(`/adaccounts/${adAccountId}/adsquads`, {
        adsquads: [adSquadData],
      });
      return response.data.adsquads[0];
    } catch (error) {
      logger.error('Failed to create Snapchat ad squad', error);
      throw new Error('Failed to create Snapchat ad squad');
    }
  }

  /**
   * Get ads for an ad account
   */
  async getAds(adAccountId: string, adSquadId?: string): Promise<SnapchatAd[]> {
    try {
      let url = `/adaccounts/${adAccountId}/ads`;
      const params: any = {};
      
      if (adSquadId) {
        params.ad_squad_id = adSquadId;
      }

      const response = await this.client.get(url, { params });
      return response.data.ads || [];
    } catch (error) {
      logger.error('Failed to get Snapchat ads', error);
      throw new Error('Failed to retrieve Snapchat ads');
    }
  }

  /**
   * Create a new ad
   */
  async createAd(
    adAccountId: string,
    adData: Partial<SnapchatAd>
  ): Promise<SnapchatAd> {
    try {
      const response = await this.client.post(`/adaccounts/${adAccountId}/ads`, {
        ads: [adData],
      });
      return response.data.ads[0];
    } catch (error) {
      logger.error('Failed to create Snapchat ad', error);
      throw new Error('Failed to create Snapchat ad');
    }
  }

  /**
   * Get insights/reports
   */
  async getInsights(
    adAccountId: string,
    level: 'CAMPAIGN' | 'ADSQUAD' | 'AD',
    startDate: string,
    endDate: string,
    entityIds?: string[]
  ): Promise<SnapchatInsights> {
    try {
      const params: any = {
        granularity: 'DAY',
        fields: [
          'impressions',
          'swipes',
          'spend',
          'quartile_1',
          'quartile_2',
          'quartile_3',
          'view_completion',
          'screen_time_millis',
          'conversion_purchases',
          'conversion_purchases_value',
          'conversion_save',
          'conversion_start_checkout',
          'conversion_add_cart',
          'conversion_view_content',
          'conversion_add_billing',
          'conversion_sign_ups',
          'conversion_searches',
          'conversion_level_completes',
          'conversion_app_opens',
          'conversion_page_views'
        ].join(','),
        start_time: startDate,
        end_time: endDate,
      };

      if (entityIds && entityIds.length > 0) {
        params[level.toLowerCase() + '_ids'] = entityIds.join(',');
      }

      let endpoint = '';
      switch (level) {
        case 'CAMPAIGN':
          endpoint = `/adaccounts/${adAccountId}/campaigns/stats`;
          break;
        case 'ADSQUAD':
          endpoint = `/adaccounts/${adAccountId}/adsquads/stats`;
          break;
        case 'AD':
          endpoint = `/adaccounts/${adAccountId}/ads/stats`;
          break;
      }

      const response = await this.client.get(endpoint, { params });
      return response.data;
    } catch (error) {
      logger.error('Failed to get Snapchat insights', error);
      throw new Error('Failed to retrieve Snapchat insights');
    }
  }

  /**
   * Get audience insights
   */
  async getAudienceInsights(
    adAccountId: string,
    campaignIds: string[],
    startDate: string,
    endDate: string
  ): Promise<SnapchatAudienceInsights> {
    try {
      const params = {
        campaign_ids: campaignIds.join(','),
        start_time: startDate,
        end_time: endDate,
      };

      const response = await this.client.get(
        `/adaccounts/${adAccountId}/audience_insights`,
        { params }
      );
      return response.data;
    } catch (error) {
      logger.error('Failed to get Snapchat audience insights', error);
      throw new Error('Failed to retrieve Snapchat audience insights');
    }
  }

  /**
   * Upload media (image/video)
   */
  async uploadMedia(
    adAccountId: string,
    mediaFile: Buffer,
    mediaType: 'IMAGE' | 'VIDEO',
    fileName: string
  ): Promise<{ media_id: string; media_url: string }> {
    try {
      const formData = new FormData();
      formData.append('media', new Blob([mediaFile]), fileName);
      formData.append('type', mediaType);

      const response = await this.client.post(
        `/adaccounts/${adAccountId}/media`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      return {
        media_id: response.data.media[0].id,
        media_url: response.data.media[0].download_link,
      };
    } catch (error) {
      logger.error('Failed to upload Snapchat media', error);
      throw new Error('Failed to upload media to Snapchat');
    }
  }

  /**
   * Get targeting options
   */
  async getTargetingOptions(
    adAccountId: string,
    type: 'INTEREST' | 'BEHAVIOR' | 'LOCATION' | 'DEMOGRAPHIC'
  ): Promise<any[]> {
    try {
      let endpoint = '';
      switch (type) {
        case 'INTEREST':
          endpoint = `/adaccounts/${adAccountId}/targeting/interests`;
          break;
        case 'BEHAVIOR':
          endpoint = `/adaccounts/${adAccountId}/targeting/behaviors`;
          break;
        case 'LOCATION':
          endpoint = `/adaccounts/${adAccountId}/targeting/geos`;
          break;
        case 'DEMOGRAPHIC':
          endpoint = `/adaccounts/${adAccountId}/targeting/demographics`;
          break;
      }

      const response = await this.client.get(endpoint);
      return response.data.targeting_dimensions || [];
    } catch (error) {
      logger.error('Failed to get Snapchat targeting options', error);
      throw new Error('Failed to retrieve Snapchat targeting options');
    }
  }

  /**
   * Check if service is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      await this.client.get('/me');
      return true;
    } catch (error) {
      logger.error('Snapchat Ads service is not available', error);
      return false;
    }
  }

  /**
   * Get service status
   */
  async getServiceStatus(): Promise<{
    available: boolean;
    authenticated: boolean;
    rateLimit?: {
      remaining: number;
      resetTime: string;
    };
  }> {
    try {
      const response = await this.client.get('/me');
      return {
        available: true,
        authenticated: !!response.data.me,
        rateLimit: {
          remaining: parseInt(response.headers['x-ratelimit-remaining'] || '0'),
          resetTime: response.headers['x-ratelimit-reset'] || '',
        },
      };
    } catch (error) {
      return {
        available: false,
        authenticated: false,
      };
    }
  }

  /**
   * Estimate cost for campaign
   */
  estimateCost(
    impressions: number,
    cpm: number = 5.0 // Default CPM for Snapchat
  ): number {
    return (impressions / 1000) * cpm;
  }

  /**
   * Generate AI-powered campaign recommendations
   */
  async generateCampaignRecommendations(params: {
    businessType: string;
    targetAudience: string[];
    budget: number;
    objective: 'awareness' | 'traffic' | 'conversions' | 'engagement';
  }): Promise<{
    recommendedCampaigns: any[];
    targetingRecommendations: SnapchatTargeting;
    budgetAllocation: { [key: string]: number };
    estimatedPerformance: {
      estimatedReach: number;
      estimatedImpressions: number;
      estimatedSwipes: number;
      estimatedCost: number;
    };
  }> {
    try {
      // This would integrate with AI service for recommendations
      // For now, return mock recommendations based on business logic
      
      const baseTargeting: SnapchatTargeting = {
        demographics: {
          age_groups: ['18-24', '25-34'],
          gender: ['MALE', 'FEMALE'],
        },
        geos: {
          country_codes: ['US'],
        },
      };

      // Adjust targeting based on business type
      if (params.businessType.toLowerCase().includes('fashion')) {
        baseTargeting.interests = {
          interest_categories: ['FASHION', 'BEAUTY', 'LIFESTYLE'],
        };
        baseTargeting.demographics!.age_groups = ['18-24', '25-34', '35-44'];
      } else if (params.businessType.toLowerCase().includes('tech')) {
        baseTargeting.interests = {
          interest_categories: ['TECHNOLOGY', 'GAMING', 'BUSINESS'],
        };
        baseTargeting.demographics!.age_groups = ['25-34', '35-44', '45-54'];
      }

      const estimatedReach = Math.floor(params.budget * 100); // Rough estimate
      const estimatedImpressions = estimatedReach * 3;
      const estimatedSwipes = Math.floor(estimatedImpressions * 0.02); // 2% swipe rate
      const estimatedCost = params.budget;

      return {
        recommendedCampaigns: [
          {
            name: `${params.businessType} - ${params.objective} Campaign`,
            objective: params.objective.toUpperCase(),
            daily_budget_micro: (params.budget / 30) * 1000000, // Convert to micro currency
            targeting: baseTargeting,
          },
        ],
        targetingRecommendations: baseTargeting,
        budgetAllocation: {
          campaign: params.budget * 0.8,
          creative: params.budget * 0.15,
          testing: params.budget * 0.05,
        },
        estimatedPerformance: {
          estimatedReach,
          estimatedImpressions,
          estimatedSwipes,
          estimatedCost,
        },
      };
    } catch (error) {
      logger.error('Failed to generate Snapchat campaign recommendations', error);
      throw new Error('Failed to generate campaign recommendations');
    }
  }
}

export const snapchatAdsService = new SnapchatAdsService();
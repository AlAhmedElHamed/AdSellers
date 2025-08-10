import { logger } from '../../utils/logger.js';
import { MetaCampaign, MetaAdSet, MetaAd } from './MetaAdsService.js';
import { TikTokCampaign, TikTokAdGroup, TikTokAd } from '../ads/TikTokAdsService.js';
import { SnapchatCampaign, SnapchatAdSet, SnapchatAd } from '../ads/SnapchatAdsService.js';

export interface UniversalCampaign {
  id: string;
  name: string;
  status: string;
  objective: string;
  budget: {
    daily?: number;
    lifetime?: number;
    currency: string;
  };
  schedule: {
    startTime?: string;
    endTime?: string;
  };
  platform: 'meta' | 'tiktok' | 'snapchat' | 'google' | 'linkedin';
  originalData: any;
}

export interface UniversalAdSet {
  id: string;
  name: string;
  campaignId: string;
  status: string;
  budget: {
    daily?: number;
    lifetime?: number;
    currency: string;
  };
  bidding: {
    strategy: string;
    amount?: number;
  };
  targeting: any;
  platform: 'meta' | 'tiktok' | 'snapchat' | 'google' | 'linkedin';
  originalData: any;
}

export interface UniversalAd {
  id: string;
  name: string;
  adSetId: string;
  status: string;
  creative: {
    id?: string;
    type: string;
    title?: string;
    description?: string;
    imageUrl?: string;
    videoUrl?: string;
  };
  platform: 'meta' | 'tiktok' | 'snapchat' | 'google' | 'linkedin';
  originalData: any;
}

export interface ConversionMapping {
  sourceField: string;
  targetField: string;
  transform?: (value: any) => any;
  defaultValue?: any;
}

export interface PlatformMapping {
  campaigns: ConversionMapping[];
  adSets: ConversionMapping[];
  ads: ConversionMapping[];
}

class CampaignConverter {
  private platformMappings: Record<string, PlatformMapping> = {
    meta: {
      campaigns: [
        { sourceField: 'id', targetField: 'id' },
        { sourceField: 'name', targetField: 'name' },
        { sourceField: 'status', targetField: 'status', transform: this.normalizeStatus },
        { sourceField: 'objective', targetField: 'objective' },
        { sourceField: 'daily_budget', targetField: 'budget.daily', transform: (v) => v ? parseFloat(v) / 100 : undefined },
        { sourceField: 'lifetime_budget', targetField: 'budget.lifetime', transform: (v) => v ? parseFloat(v) / 100 : undefined },
        { sourceField: 'start_time', targetField: 'schedule.startTime' },
        { sourceField: 'stop_time', targetField: 'schedule.endTime' }
      ],
      adSets: [
        { sourceField: 'id', targetField: 'id' },
        { sourceField: 'name', targetField: 'name' },
        { sourceField: 'campaign_id', targetField: 'campaignId' },
        { sourceField: 'status', targetField: 'status', transform: this.normalizeStatus },
        { sourceField: 'daily_budget', targetField: 'budget.daily', transform: (v) => v ? parseFloat(v) / 100 : undefined },
        { sourceField: 'lifetime_budget', targetField: 'budget.lifetime', transform: (v) => v ? parseFloat(v) / 100 : undefined },
        { sourceField: 'bid_amount', targetField: 'bidding.amount', transform: (v) => v ? parseFloat(v) / 100 : undefined },
        { sourceField: 'targeting', targetField: 'targeting' }
      ],
      ads: [
        { sourceField: 'id', targetField: 'id' },
        { sourceField: 'name', targetField: 'name' },
        { sourceField: 'adset_id', targetField: 'adSetId' },
        { sourceField: 'status', targetField: 'status', transform: this.normalizeStatus },
        { sourceField: 'creative', targetField: 'creative' }
      ]
    },
    tiktok: {
      campaigns: [
        { sourceField: 'campaign_id', targetField: 'id' },
        { sourceField: 'campaign_name', targetField: 'name' },
        { sourceField: 'status', targetField: 'status', transform: this.normalizeTikTokStatus },
        { sourceField: 'objective_type', targetField: 'objective' },
        { sourceField: 'budget', targetField: 'budget.daily' },
        { sourceField: 'schedule_start_time', targetField: 'schedule.startTime' },
        { sourceField: 'schedule_end_time', targetField: 'schedule.endTime' }
      ],
      adSets: [
        { sourceField: 'adgroup_id', targetField: 'id' },
        { sourceField: 'adgroup_name', targetField: 'name' },
        { sourceField: 'campaign_id', targetField: 'campaignId' },
        { sourceField: 'status', targetField: 'status', transform: this.normalizeTikTokStatus },
        { sourceField: 'budget', targetField: 'budget.daily' },
        { sourceField: 'bid_price', targetField: 'bidding.amount' },
        { sourceField: 'targeting', targetField: 'targeting' }
      ],
      ads: [
        { sourceField: 'ad_id', targetField: 'id' },
        { sourceField: 'ad_name', targetField: 'name' },
        { sourceField: 'adgroup_id', targetField: 'adSetId' },
        { sourceField: 'status', targetField: 'status', transform: this.normalizeTikTokStatus }
      ]
    },
    snapchat: {
      campaigns: [
        { sourceField: 'id', targetField: 'id' },
        { sourceField: 'name', targetField: 'name' },
        { sourceField: 'status', targetField: 'status', transform: this.normalizeSnapchatStatus },
        { sourceField: 'objective', targetField: 'objective' },
        { sourceField: 'dailyBudget', targetField: 'budget.daily' },
        { sourceField: 'totalBudget', targetField: 'budget.lifetime' },
        { sourceField: 'startTime', targetField: 'schedule.startTime' },
        { sourceField: 'endTime', targetField: 'schedule.endTime' }
      ],
      adSets: [
        { sourceField: 'id', targetField: 'id' },
        { sourceField: 'name', targetField: 'name' },
        { sourceField: 'campaignId', targetField: 'campaignId' },
        { sourceField: 'status', targetField: 'status', transform: this.normalizeSnapchatStatus },
        { sourceField: 'dailyBudgetMicro', targetField: 'budget.daily', transform: (v) => v ? v / 1000000 : undefined },
        { sourceField: 'bidMicro', targetField: 'bidding.amount', transform: (v) => v ? v / 1000000 : undefined },
        { sourceField: 'targeting', targetField: 'targeting' }
      ],
      ads: [
        { sourceField: 'id', targetField: 'id' },
        { sourceField: 'name', targetField: 'name' },
        { sourceField: 'adSetId', targetField: 'adSetId' },
        { sourceField: 'status', targetField: 'status', transform: this.normalizeSnapchatStatus }
      ]
    }
  };

  private normalizeStatus(status: string): string {
    const statusMap: Record<string, string> = {
      'ACTIVE': 'active',
      'PAUSED': 'paused',
      'DELETED': 'deleted',
      'ARCHIVED': 'archived',
      'PENDING_REVIEW': 'pending',
      'DISAPPROVED': 'rejected',
      'PREAPPROVED': 'pending'
    };
    return statusMap[status?.toUpperCase()] || status?.toLowerCase() || 'unknown';
  }

  private normalizeTikTokStatus(status: string): string {
    const statusMap: Record<string, string> = {
      'CAMPAIGN_STATUS_ENABLE': 'active',
      'CAMPAIGN_STATUS_DISABLE': 'paused',
      'CAMPAIGN_STATUS_DELETE': 'deleted',
      'ADGROUP_STATUS_ENABLE': 'active',
      'ADGROUP_STATUS_DISABLE': 'paused',
      'ADGROUP_STATUS_DELETE': 'deleted',
      'AD_STATUS_ENABLE': 'active',
      'AD_STATUS_DISABLE': 'paused',
      'AD_STATUS_DELETE': 'deleted'
    };
    return statusMap[status] || status?.toLowerCase() || 'unknown';
  }

  private normalizeSnapchatStatus(status: string): string {
    const statusMap: Record<string, string> = {
      'ACTIVE': 'active',
      'PAUSED': 'paused',
      'PENDING': 'pending',
      'SUSPENDED': 'paused',
      'DELETED': 'deleted'
    };
    return statusMap[status?.toUpperCase()] || status?.toLowerCase() || 'unknown';
  }

  private applyMapping(data: any, mappings: ConversionMapping[]): any {
    const result: any = {};
    
    for (const mapping of mappings) {
      const sourceValue = this.getNestedValue(data, mapping.sourceField);
      let targetValue = sourceValue;
      
      if (mapping.transform && sourceValue !== undefined) {
        targetValue = mapping.transform(sourceValue);
      }
      
      if (targetValue === undefined && mapping.defaultValue !== undefined) {
        targetValue = mapping.defaultValue;
      }
      
      if (targetValue !== undefined) {
        this.setNestedValue(result, mapping.targetField, targetValue);
      }
    }
    
    return result;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private setNestedValue(obj: any, path: string, value: any): void {
    const keys = path.split('.');
    const lastKey = keys.pop()!;
    const target = keys.reduce((current, key) => {
      if (!current[key]) current[key] = {};
      return current[key];
    }, obj);
    target[lastKey] = value;
  }

  convertCampaignToUniversal(
    campaign: MetaCampaign | TikTokCampaign | SnapchatCampaign,
    platform: 'meta' | 'tiktok' | 'snapchat'
  ): UniversalCampaign {
    try {
      logger.info(`Converting ${platform} campaign to universal format`);
      
      const mapping = this.platformMappings[platform];
      if (!mapping) {
        throw new Error(`No mapping found for platform: ${platform}`);
      }

      const converted = this.applyMapping(campaign, mapping.campaigns);
      
      return {
        ...converted,
        budget: {
          ...converted.budget,
          currency: 'USD' // Default currency, should be extracted from platform data
        },
        platform,
        originalData: campaign
      };
    } catch (error) {
      logger.error(`Error converting ${platform} campaign:`, error);
      throw new Error(`Failed to convert ${platform} campaign`);
    }
  }

  convertAdSetToUniversal(
    adSet: MetaAdSet | TikTokAdGroup | SnapchatAdSet,
    platform: 'meta' | 'tiktok' | 'snapchat'
  ): UniversalAdSet {
    try {
      logger.info(`Converting ${platform} ad set to universal format`);
      
      const mapping = this.platformMappings[platform];
      if (!mapping) {
        throw new Error(`No mapping found for platform: ${platform}`);
      }

      const converted = this.applyMapping(adSet, mapping.adSets);
      
      return {
        ...converted,
        budget: {
          ...converted.budget,
          currency: 'USD'
        },
        bidding: {
          strategy: 'automatic',
          ...converted.bidding
        },
        platform,
        originalData: adSet
      };
    } catch (error) {
      logger.error(`Error converting ${platform} ad set:`, error);
      throw new Error(`Failed to convert ${platform} ad set`);
    }
  }

  convertAdToUniversal(
    ad: MetaAd | TikTokAd | SnapchatAd,
    platform: 'meta' | 'tiktok' | 'snapchat'
  ): UniversalAd {
    try {
      logger.info(`Converting ${platform} ad to universal format`);
      
      const mapping = this.platformMappings[platform];
      if (!mapping) {
        throw new Error(`No mapping found for platform: ${platform}`);
      }

      const converted = this.applyMapping(ad, mapping.ads);
      
      return {
        ...converted,
        creative: {
          type: 'unknown',
          ...converted.creative
        },
        platform,
        originalData: ad
      };
    } catch (error) {
      logger.error(`Error converting ${platform} ad:`, error);
      throw new Error(`Failed to convert ${platform} ad`);
    }
  }

  convertUniversalToPlatform(
    universal: UniversalCampaign | UniversalAdSet | UniversalAd,
    targetPlatform: 'meta' | 'tiktok' | 'snapchat'
  ): any {
    try {
      logger.info(`Converting universal format to ${targetPlatform}`);
      
      // This is a reverse mapping - would need to implement reverse mappings
      // For now, return the original data if it matches the target platform
      if (universal.platform === targetPlatform) {
        return universal.originalData;
      }
      
      // TODO: Implement cross-platform conversion
      throw new Error(`Cross-platform conversion from ${universal.platform} to ${targetPlatform} not yet implemented`);
    } catch (error) {
      logger.error(`Error converting to ${targetPlatform}:`, error);
      throw new Error(`Failed to convert to ${targetPlatform}`);
    }
  }

  batchConvertCampaigns(
    campaigns: (MetaCampaign | TikTokCampaign | SnapchatCampaign)[],
    platform: 'meta' | 'tiktok' | 'snapchat'
  ): UniversalCampaign[] {
    try {
      logger.info(`Batch converting ${campaigns.length} ${platform} campaigns`);
      
      return campaigns.map(campaign => 
        this.convertCampaignToUniversal(campaign, platform)
      );
    } catch (error) {
      logger.error(`Error in batch campaign conversion:`, error);
      throw new Error('Failed to batch convert campaigns');
    }
  }

  batchConvertAdSets(
    adSets: (MetaAdSet | TikTokAdGroup | SnapchatAdSet)[],
    platform: 'meta' | 'tiktok' | 'snapchat'
  ): UniversalAdSet[] {
    try {
      logger.info(`Batch converting ${adSets.length} ${platform} ad sets`);
      
      return adSets.map(adSet => 
        this.convertAdSetToUniversal(adSet, platform)
      );
    } catch (error) {
      logger.error(`Error in batch ad set conversion:`, error);
      throw new Error('Failed to batch convert ad sets');
    }
  }

  batchConvertAds(
    ads: (MetaAd | TikTokAd | SnapchatAd)[],
    platform: 'meta' | 'tiktok' | 'snapchat'
  ): UniversalAd[] {
    try {
      logger.info(`Batch converting ${ads.length} ${platform} ads`);
      
      return ads.map(ad => 
        this.convertAdToUniversal(ad, platform)
      );
    } catch (error) {
      logger.error(`Error in batch ad conversion:`, error);
      throw new Error('Failed to batch convert ads');
    }
  }

  getSupportedPlatforms(): string[] {
    return Object.keys(this.platformMappings);
  }

  validateConversion(original: any, converted: any, platform: string): boolean {
    try {
      // Basic validation - check if essential fields are present
      const requiredFields = ['id', 'name', 'status'];
      
      for (const field of requiredFields) {
        if (!converted[field]) {
          logger.warn(`Missing required field '${field}' in converted data`);
          return false;
        }
      }
      
      return true;
    } catch (error) {
      logger.error('Error validating conversion:', error);
      return false;
    }
  }
}

export const campaignConverter = new CampaignConverter();
export default CampaignConverter;
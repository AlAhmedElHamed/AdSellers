import { logger } from '../../utils/logger.js';
import { CampaignData, AdSetData, AdData } from './MetaAdsService.js';

export interface AIRecommendation {
  websiteUrl: string;
  businessType: string;
  targetAudience: {
    demographics: {
      ageRange: { min: number; max: number };
      gender: string[];
      location: string[];
    };
    interests: string[];
    behaviors: string[];
    psychographics: string[];
  };
  campaigns: {
    name: string;
    objective: string;
    budget: {
      daily?: number;
      lifetime?: number;
      recommended: number;
    };
    targeting: {
      primary: string[];
      secondary: string[];
      lookalike?: boolean;
    };
    creatives: {
      headlines: string[];
      descriptions: string[];
      callToActions: string[];
      visualStyle: string;
      tone: string;
    };
    adSets: {
      name: string;
      budget: number;
      targeting: any;
      optimization: string;
    }[];
  }[];
  keyMessages: string[];
  competitiveAdvantages: string[];
  brandVoice: string;
}

export interface ConversionOptions {
  currency: string;
  timezone: string;
  campaignStatus: 'ACTIVE' | 'PAUSED';
  adSetStatus: 'ACTIVE' | 'PAUSED';
  adStatus: 'ACTIVE' | 'PAUSED';
  bidStrategy: 'LOWEST_COST_WITHOUT_CAP' | 'LOWEST_COST_WITH_BID_CAP' | 'TARGET_COST';
  optimizationGoal: 'REACH' | 'IMPRESSIONS' | 'CLICKS' | 'CONVERSIONS' | 'LINK_CLICKS';
  billingEvent: 'IMPRESSIONS' | 'CLICKS' | 'LINK_CLICKS';
}

export class CampaignConverter {
  private static readonly DEFAULT_OPTIONS: ConversionOptions = {
    currency: 'USD',
    timezone: 'America/New_York',
    campaignStatus: 'PAUSED',
    adSetStatus: 'PAUSED',
    adStatus: 'PAUSED',
    bidStrategy: 'LOWEST_COST_WITHOUT_CAP',
    optimizationGoal: 'LINK_CLICKS',
    billingEvent: 'IMPRESSIONS'
  };

  /**
   * Convert AI recommendations to Meta Ads campaign format
   */
  static convertRecommendationsToCampaigns(
    recommendations: AIRecommendation,
    options: Partial<ConversionOptions> = {}
  ): CampaignData[] {
    const opts = { ...this.DEFAULT_OPTIONS, ...options };
    
    try {
      const campaigns: CampaignData[] = [];

      for (const aiCampaign of recommendations.campaigns) {
        const campaign: CampaignData = {
          name: aiCampaign.name,
          objective: this.mapObjective(aiCampaign.objective),
          status: opts.campaignStatus,
          dailyBudget: aiCampaign.budget.daily,
          lifetimeBudget: aiCampaign.budget.lifetime,
          bidStrategy: opts.bidStrategy,
          targeting: this.convertTargeting(recommendations.targetAudience),
          adSets: this.convertAdSets(aiCampaign, recommendations, opts)
        };

        campaigns.push(campaign);
      }

      logger.info(`Converted ${campaigns.length} AI recommendations to Meta Ads campaigns`);
      return campaigns;
    } catch (error) {
      logger.error('Failed to convert recommendations to campaigns:', error);
      throw error;
    }
  }

  /**
   * Convert AI ad sets to Meta Ads format
   */
  private static convertAdSets(
    aiCampaign: any,
    recommendations: AIRecommendation,
    options: ConversionOptions
  ): AdSetData[] {
    const adSets: AdSetData[] = [];

    for (const aiAdSet of aiCampaign.adSets) {
      const adSet: AdSetData = {
        name: aiAdSet.name,
        dailyBudget: aiAdSet.budget,
        optimizationGoal: options.optimizationGoal,
        billingEvent: options.billingEvent,
        targeting: this.convertDetailedTargeting(aiAdSet.targeting, recommendations.targetAudience),
        ads: this.convertAds(aiCampaign, recommendations)
      };

      adSets.push(adSet);
    }

    return adSets;
  }

  /**
   * Convert AI creatives to Meta Ads format
   */
  private static convertAds(
    aiCampaign: any,
    recommendations: AIRecommendation
  ): AdData[] {
    const ads: AdData[] = [];
    const creatives = aiCampaign.creatives;

    // Create multiple ad variations
    for (let i = 0; i < Math.min(creatives.headlines.length, 3); i++) {
      const ad: AdData = {
        name: `${aiCampaign.name} - Ad ${i + 1}`,
        creative: {
          title: creatives.headlines[i] || creatives.headlines[0],
          body: creatives.descriptions[i] || creatives.descriptions[0],
          callToActionType: this.mapCallToAction(creatives.callToActions[i] || creatives.callToActions[0]),
          linkUrl: recommendations.websiteUrl
        }
      };

      ads.push(ad);
    }

    return ads;
  }

  /**
   * Convert AI targeting to Meta Ads targeting format
   */
  private static convertTargeting(targetAudience: any): any {
    return {
      ageMin: targetAudience.demographics.ageRange.min,
      ageMax: targetAudience.demographics.ageRange.max,
      genders: this.mapGenders(targetAudience.demographics.gender),
      interests: targetAudience.interests,
      behaviors: targetAudience.behaviors,
      locations: targetAudience.demographics.location
    };
  }

  /**
   * Convert detailed targeting for ad sets
   */
  private static convertDetailedTargeting(aiTargeting: any, baseTargeting: any): any {
    const targeting = this.convertTargeting(baseTargeting);

    // Add specific targeting from AI recommendations
    if (aiTargeting.primary) {
      targeting.interests = [...(targeting.interests || []), ...aiTargeting.primary];
    }

    if (aiTargeting.secondary) {
      targeting.behaviors = [...(targeting.behaviors || []), ...aiTargeting.secondary];
    }

    // Remove duplicates
    targeting.interests = [...new Set(targeting.interests)];
    targeting.behaviors = [...new Set(targeting.behaviors)];

    return targeting;
  }

  /**
   * Map AI campaign objectives to Meta Ads objectives
   */
  private static mapObjective(aiObjective: string): string {
    const objectiveMap: { [key: string]: string } = {
      'awareness': 'REACH',
      'traffic': 'LINK_CLICKS',
      'engagement': 'ENGAGEMENT',
      'leads': 'LEAD_GENERATION',
      'conversions': 'CONVERSIONS',
      'sales': 'CONVERSIONS',
      'app_installs': 'APP_INSTALLS',
      'video_views': 'VIDEO_VIEWS',
      'brand_awareness': 'BRAND_AWARENESS',
      'reach': 'REACH'
    };

    const normalized = aiObjective.toLowerCase().replace(/[\s_-]/g, '_');
    return objectiveMap[normalized] || 'LINK_CLICKS';
  }

  /**
   * Map AI call-to-actions to Meta Ads format
   */
  private static mapCallToAction(aiCta: string): string {
    const ctaMap: { [key: string]: string } = {
      'learn_more': 'LEARN_MORE',
      'shop_now': 'SHOP_NOW',
      'sign_up': 'SIGN_UP',
      'download': 'DOWNLOAD',
      'get_quote': 'GET_QUOTE',
      'contact_us': 'CONTACT_US',
      'apply_now': 'APPLY_NOW',
      'book_travel': 'BOOK_TRAVEL',
      'listen_music': 'LISTEN_MUSIC',
      'watch_video': 'WATCH_VIDEO',
      'get_offer': 'GET_OFFER',
      'subscribe': 'SUBSCRIBE',
      'start_order': 'ORDER_NOW',
      'call_now': 'CALL_NOW'
    };

    const normalized = aiCta.toLowerCase().replace(/[\s-]/g, '_');
    return ctaMap[normalized] || 'LEARN_MORE';
  }

  /**
   * Map AI gender targeting to Meta Ads format
   */
  private static mapGenders(aiGenders: string[]): number[] {
    const genderMap: { [key: string]: number } = {
      'male': 1,
      'female': 2,
      'all': 0
    };

    if (!aiGenders || aiGenders.length === 0) {
      return [0]; // All genders
    }

    const metaGenders = aiGenders
      .map(gender => genderMap[gender.toLowerCase()])
      .filter(g => g !== undefined);

    return metaGenders.length > 0 ? metaGenders : [0];
  }

  /**
   * Validate converted campaign data
   */
  static validateCampaignData(campaign: CampaignData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Required fields validation
    if (!campaign.name || campaign.name.trim().length === 0) {
      errors.push('Campaign name is required');
    }

    if (!campaign.objective) {
      errors.push('Campaign objective is required');
    }

    if (!campaign.dailyBudget && !campaign.lifetimeBudget) {
      errors.push('Either daily budget or lifetime budget is required');
    }

    if (campaign.dailyBudget && campaign.dailyBudget < 1) {
      errors.push('Daily budget must be at least $1');
    }

    if (campaign.lifetimeBudget && campaign.lifetimeBudget < 1) {
      errors.push('Lifetime budget must be at least $1');
    }

    // Validate ad sets
    if (!campaign.adSets || campaign.adSets.length === 0) {
      errors.push('At least one ad set is required');
    } else {
      campaign.adSets.forEach((adSet, index) => {
        if (!adSet.name || adSet.name.trim().length === 0) {
          errors.push(`Ad set ${index + 1}: Name is required`);
        }

        if (!adSet.dailyBudget && !adSet.lifetimeBudget) {
          errors.push(`Ad set ${index + 1}: Budget is required`);
        }

        if (!adSet.targeting) {
          errors.push(`Ad set ${index + 1}: Targeting is required`);
        }

        // Validate ads
        if (!adSet.ads || adSet.ads.length === 0) {
          errors.push(`Ad set ${index + 1}: At least one ad is required`);
        } else {
          adSet.ads.forEach((ad, adIndex) => {
            if (!ad.name || ad.name.trim().length === 0) {
              errors.push(`Ad set ${index + 1}, Ad ${adIndex + 1}: Name is required`);
            }

            if (!ad.creative.title || ad.creative.title.trim().length === 0) {
              errors.push(`Ad set ${index + 1}, Ad ${adIndex + 1}: Title is required`);
            }

            if (!ad.creative.body || ad.creative.body.trim().length === 0) {
              errors.push(`Ad set ${index + 1}, Ad ${adIndex + 1}: Body text is required`);
            }
          });
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Generate campaign preview for user review
   */
  static generateCampaignPreview(campaign: CampaignData): any {
    return {
      name: campaign.name,
      objective: campaign.objective,
      budget: {
        daily: campaign.dailyBudget,
        lifetime: campaign.lifetimeBudget
      },
      targeting: {
        ageRange: `${campaign.targeting?.ageMin || 18}-${campaign.targeting?.ageMax || 65}`,
        genders: campaign.targeting?.genders?.map(g => g === 1 ? 'Male' : g === 2 ? 'Female' : 'All').join(', ') || 'All',
        locations: campaign.targeting?.locations?.join(', ') || 'Not specified',
        interests: campaign.targeting?.interests?.slice(0, 5).join(', ') + (campaign.targeting?.interests?.length > 5 ? '...' : '') || 'Not specified'
      },
      adSets: campaign.adSets?.map(adSet => ({
        name: adSet.name,
        budget: adSet.dailyBudget || adSet.lifetimeBudget,
        ads: adSet.ads?.map(ad => ({
          name: ad.name,
          title: ad.creative.title,
          description: ad.creative.body,
          callToAction: ad.creative.callToActionType
        }))
      })) || []
    };
  }
}

export default CampaignConverter;
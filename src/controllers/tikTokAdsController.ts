import { Request, Response } from 'express';
import { tikTokAdsService } from '../services/ads/TikTokAdsService';
import { logger } from '../utils/logger';
import { validationResult } from 'express-validator';

/**
 * TikTok Ads Controller
 * Handles TikTok for Business API endpoints
 */

/**
 * Get TikTok ad accounts
 */
export const getAdAccounts = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const accounts = await tikTokAdsService.getAdAccounts();

    res.json({
      success: true,
      data: accounts,
      message: 'TikTok ad accounts retrieved successfully',
    });
  } catch (error: any) {
    logger.error('Error getting TikTok ad accounts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get TikTok ad accounts',
      error: error.message,
    });
  }
};

/**
 * Get TikTok campaigns
 */
export const getCampaigns = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { advertiserId } = req.params;
    const campaigns = await tikTokAdsService.getCampaigns(advertiserId);

    res.json({
      success: true,
      data: campaigns,
      message: 'TikTok campaigns retrieved successfully',
    });
  } catch (error: any) {
    logger.error('Error getting TikTok campaigns:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get TikTok campaigns',
      error: error.message,
    });
  }
};

/**
 * Create TikTok campaign
 */
export const createCampaign = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { advertiserId } = req.params;
    const campaignData = req.body;

    const campaign = await tikTokAdsService.createCampaign(advertiserId, campaignData);

    res.status(201).json({
      success: true,
      data: campaign,
      message: 'TikTok campaign created successfully',
    });
  } catch (error: any) {
    logger.error('Error creating TikTok campaign:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create TikTok campaign',
      error: error.message,
    });
  }
};

/**
 * Get TikTok ad groups
 */
export const getAdGroups = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { advertiserId } = req.params;
    const { campaignId } = req.query;

    const adGroups = await tikTokAdsService.getAdGroups(
      advertiserId,
      campaignId as string
    );

    res.json({
      success: true,
      data: adGroups,
      message: 'TikTok ad groups retrieved successfully',
    });
  } catch (error: any) {
    logger.error('Error getting TikTok ad groups:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get TikTok ad groups',
      error: error.message,
    });
  }
};

/**
 * Create TikTok ad group
 */
export const createAdGroup = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { advertiserId } = req.params;
    const adGroupData = req.body;

    const adGroup = await tikTokAdsService.createAdGroup(advertiserId, adGroupData);

    res.status(201).json({
      success: true,
      data: adGroup,
      message: 'TikTok ad group created successfully',
    });
  } catch (error: any) {
    logger.error('Error creating TikTok ad group:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create TikTok ad group',
      error: error.message,
    });
  }
};

/**
 * Get TikTok ads
 */
export const getAds = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { advertiserId } = req.params;
    const { adGroupId } = req.query;

    const ads = await tikTokAdsService.getAds(
      advertiserId,
      adGroupId as string
    );

    res.json({
      success: true,
      data: ads,
      message: 'TikTok ads retrieved successfully',
    });
  } catch (error: any) {
    logger.error('Error getting TikTok ads:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get TikTok ads',
      error: error.message,
    });
  }
};

/**
 * Create TikTok ad
 */
export const createAd = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { advertiserId } = req.params;
    const adData = req.body;

    const ad = await tikTokAdsService.createAd(advertiserId, adData);

    res.status(201).json({
      success: true,
      data: ad,
      message: 'TikTok ad created successfully',
    });
  } catch (error: any) {
    logger.error('Error creating TikTok ad:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create TikTok ad',
      error: error.message,
    });
  }
};

/**
 * Get TikTok insights/reports
 */
export const getInsights = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { advertiserId } = req.params;
    const { level, startDate, endDate, entityIds } = req.query;

    const insights = await tikTokAdsService.getInsights(
      advertiserId,
      level as 'AUCTION_CAMPAIGN' | 'AUCTION_ADGROUP' | 'AUCTION_AD',
      startDate as string,
      endDate as string,
      entityIds ? (entityIds as string).split(',') : undefined
    );

    res.json({
      success: true,
      data: insights,
      message: 'TikTok insights retrieved successfully',
    });
  } catch (error: any) {
    logger.error('Error getting TikTok insights:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get TikTok insights',
      error: error.message,
    });
  }
};

/**
 * Get TikTok audience insights
 */
export const getAudienceInsights = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { advertiserId } = req.params;
    const { campaignIds, startDate, endDate } = req.query;

    const audienceInsights = await tikTokAdsService.getAudienceInsights(
      advertiserId,
      (campaignIds as string).split(','),
      startDate as string,
      endDate as string
    );

    res.json({
      success: true,
      data: audienceInsights,
      message: 'TikTok audience insights retrieved successfully',
    });
  } catch (error: any) {
    logger.error('Error getting TikTok audience insights:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get TikTok audience insights',
      error: error.message,
    });
  }
};

/**
 * Upload TikTok video creative
 */
export const uploadVideo = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { advertiserId } = req.params;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No video file provided',
      });
    }

    const videoId = await tikTokAdsService.uploadVideo(
      advertiserId,
      req.file.buffer,
      req.file.originalname
    );

    res.json({
      success: true,
      data: { video_id: videoId },
      message: 'TikTok video uploaded successfully',
    });
  } catch (error: any) {
    logger.error('Error uploading TikTok video:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload TikTok video',
      error: error.message,
    });
  }
};

/**
 * Upload TikTok image creative
 */
export const uploadImage = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { advertiserId } = req.params;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided',
      });
    }

    const imageId = await tikTokAdsService.uploadImage(
      advertiserId,
      req.file.buffer,
      req.file.originalname
    );

    res.json({
      success: true,
      data: { image_id: imageId },
      message: 'TikTok image uploaded successfully',
    });
  } catch (error: any) {
    logger.error('Error uploading TikTok image:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload TikTok image',
      error: error.message,
    });
  }
};

/**
 * Get TikTok targeting options
 */
export const getTargetingOptions = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { advertiserId } = req.params;
    const { type } = req.query;

    const options = await tikTokAdsService.getTargetingOptions(
      advertiserId,
      type as 'INTEREST' | 'BEHAVIOR' | 'LOCATION'
    );

    res.json({
      success: true,
      data: options,
      message: 'TikTok targeting options retrieved successfully',
    });
  } catch (error: any) {
    logger.error('Error getting TikTok targeting options:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get TikTok targeting options',
      error: error.message,
    });
  }
};

/**
 * Check TikTok service status
 */
export const getServiceStatus = async (req: Request, res: Response) => {
  try {
    const status = tikTokAdsService.getStatus();
    const isAvailable = await tikTokAdsService.isAvailable();

    res.json({
      success: true,
      data: {
        ...status,
        online: isAvailable,
      },
      message: 'TikTok service status retrieved successfully',
    });
  } catch (error: any) {
    logger.error('Error getting TikTok service status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get TikTok service status',
      error: error.message,
    });
  }
};

/**
 * Generate TikTok campaign recommendations using AI
 */
export const generateCampaignRecommendations = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { businessType, targetAudience, budget, objective } = req.body;

    // This would integrate with the AI service to generate TikTok-specific recommendations
    const recommendations = {
      campaign_structure: {
        objective_type: objective === 'awareness' ? 'REACH' : 
                       objective === 'traffic' ? 'TRAFFIC' : 
                       objective === 'conversions' ? 'CONVERSIONS' : 'VIDEO_VIEW',
        budget_recommendation: {
          daily_budget: Math.max(budget * 0.1, 20), // Minimum $20/day
          total_budget: budget,
          budget_mode: 'BUDGET_MODE_DAY',
        },
      },
      targeting_recommendations: {
        age_groups: targetAudience.includes('young') ? ['AGE_13_17', 'AGE_18_24'] : 
                   targetAudience.includes('adult') ? ['AGE_25_34', 'AGE_35_44'] : 
                   ['AGE_18_24', 'AGE_25_34'],
        interests: businessType === 'ecommerce' ? ['Shopping', 'Fashion', 'Technology'] :
                  businessType === 'service' ? ['Business', 'Lifestyle', 'Education'] :
                  ['Entertainment', 'Music', 'Gaming'],
        placements: ['PLACEMENT_TIKTOK', 'PLACEMENT_PANGLE'],
      },
      creative_recommendations: {
        ad_format: 'SINGLE_VIDEO',
        video_duration: '15-30 seconds',
        creative_tips: [
          'Use vertical video format (9:16)',
          'Hook viewers in the first 3 seconds',
          'Include trending music or sounds',
          'Use authentic, user-generated content style',
          'Add captions for accessibility',
          'Include clear call-to-action',
        ],
        hashtag_strategy: [
          '#ForYou',
          '#TikTokMadeMeBuyIt',
          `#${businessType}`,
          '#Trending',
        ],
      },
      optimization_tips: [
        'Test multiple creative variations',
        'Monitor video completion rates',
        'Optimize for TikTok-specific metrics',
        'Engage with comments quickly',
        'Use TikTok Pixel for conversion tracking',
      ],
    };

    res.json({
      success: true,
      data: recommendations,
      message: 'TikTok campaign recommendations generated successfully',
    });
  } catch (error: any) {
    logger.error('Error generating TikTok campaign recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate TikTok campaign recommendations',
      error: error.message,
    });
  }
};
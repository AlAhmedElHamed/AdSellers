import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { snapchatAdsService } from '../services/ads/SnapchatAdsService';
import { logger } from '../utils/logger';
import { asyncHandler } from '../middleware/errorHandler';

/**
 * Get Snapchat ad accounts
 */
export const getAdAccounts = asyncHandler(async (req: Request, res: Response) => {
  try {
    const accounts = await snapchatAdsService.getAdAccounts();
    
    res.status(200).json({
      success: true,
      data: accounts,
      message: 'Snapchat ad accounts retrieved successfully',
    });
  } catch (error) {
    logger.error('Failed to get Snapchat ad accounts', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve Snapchat ad accounts',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get Snapchat campaigns
 */
export const getCampaigns = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  try {
    const { adAccountId } = req.params;
    const campaigns = await snapchatAdsService.getCampaigns(adAccountId);
    
    res.status(200).json({
      success: true,
      data: campaigns,
      message: 'Snapchat campaigns retrieved successfully',
    });
  } catch (error) {
    logger.error('Failed to get Snapchat campaigns', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve Snapchat campaigns',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Create a new Snapchat campaign
 */
export const createCampaign = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  try {
    const { adAccountId } = req.params;
    const campaignData = req.body;
    
    // Convert budget to micro currency (Snapchat uses micro currency)
    if (campaignData.daily_budget) {
      campaignData.daily_budget_micro = campaignData.daily_budget * 1000000;
      delete campaignData.daily_budget;
    }
    if (campaignData.lifetime_budget) {
      campaignData.lifetime_budget_micro = campaignData.lifetime_budget * 1000000;
      delete campaignData.lifetime_budget;
    }
    
    const campaign = await snapchatAdsService.createCampaign(adAccountId, campaignData);
    
    res.status(201).json({
      success: true,
      data: campaign,
      message: 'Snapchat campaign created successfully',
    });
  } catch (error) {
    logger.error('Failed to create Snapchat campaign', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create Snapchat campaign',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get Snapchat ad squads
 */
export const getAdSquads = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  try {
    const { adAccountId } = req.params;
    const { campaignId } = req.query;
    
    const adSquads = await snapchatAdsService.getAdSquads(
      adAccountId,
      campaignId as string
    );
    
    res.status(200).json({
      success: true,
      data: adSquads,
      message: 'Snapchat ad squads retrieved successfully',
    });
  } catch (error) {
    logger.error('Failed to get Snapchat ad squads', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve Snapchat ad squads',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Create a new Snapchat ad squad
 */
export const createAdSquad = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  try {
    const { adAccountId } = req.params;
    const adSquadData = req.body;
    
    // Convert budget and bid to micro currency
    if (adSquadData.daily_budget) {
      adSquadData.daily_budget_micro = adSquadData.daily_budget * 1000000;
      delete adSquadData.daily_budget;
    }
    if (adSquadData.lifetime_budget) {
      adSquadData.lifetime_budget_micro = adSquadData.lifetime_budget * 1000000;
      delete adSquadData.lifetime_budget;
    }
    if (adSquadData.bid_price) {
      adSquadData.bid_micro = adSquadData.bid_price * 1000000;
      delete adSquadData.bid_price;
    }
    
    const adSquad = await snapchatAdsService.createAdSquad(adAccountId, adSquadData);
    
    res.status(201).json({
      success: true,
      data: adSquad,
      message: 'Snapchat ad squad created successfully',
    });
  } catch (error) {
    logger.error('Failed to create Snapchat ad squad', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create Snapchat ad squad',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get Snapchat ads
 */
export const getAds = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  try {
    const { adAccountId } = req.params;
    const { adSquadId } = req.query;
    
    const ads = await snapchatAdsService.getAds(
      adAccountId,
      adSquadId as string
    );
    
    res.status(200).json({
      success: true,
      data: ads,
      message: 'Snapchat ads retrieved successfully',
    });
  } catch (error) {
    logger.error('Failed to get Snapchat ads', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve Snapchat ads',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Create a new Snapchat ad
 */
export const createAd = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  try {
    const { adAccountId } = req.params;
    const adData = req.body;
    
    const ad = await snapchatAdsService.createAd(adAccountId, adData);
    
    res.status(201).json({
      success: true,
      data: ad,
      message: 'Snapchat ad created successfully',
    });
  } catch (error) {
    logger.error('Failed to create Snapchat ad', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create Snapchat ad',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get Snapchat insights/reports
 */
export const getInsights = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  try {
    const { adAccountId } = req.params;
    const { level, startDate, endDate, entityIds } = req.query;
    
    const entityIdArray = entityIds ? (entityIds as string).split(',') : undefined;
    
    const insights = await snapchatAdsService.getInsights(
      adAccountId,
      level as 'CAMPAIGN' | 'ADSQUAD' | 'AD',
      startDate as string,
      endDate as string,
      entityIdArray
    );
    
    res.status(200).json({
      success: true,
      data: insights,
      message: 'Snapchat insights retrieved successfully',
    });
  } catch (error) {
    logger.error('Failed to get Snapchat insights', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve Snapchat insights',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get Snapchat audience insights
 */
export const getAudienceInsights = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  try {
    const { adAccountId } = req.params;
    const { campaignIds, startDate, endDate } = req.query;
    
    const campaignIdArray = (campaignIds as string).split(',');
    
    const audienceInsights = await snapchatAdsService.getAudienceInsights(
      adAccountId,
      campaignIdArray,
      startDate as string,
      endDate as string
    );
    
    res.status(200).json({
      success: true,
      data: audienceInsights,
      message: 'Snapchat audience insights retrieved successfully',
    });
  } catch (error) {
    logger.error('Failed to get Snapchat audience insights', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve Snapchat audience insights',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Upload Snapchat media (image/video)
 */
export const uploadMedia = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  try {
    const { adAccountId } = req.params;
    const { mediaType } = req.body;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No media file provided',
      });
    }
    
    const mediaResult = await snapchatAdsService.uploadMedia(
      adAccountId,
      req.file.buffer,
      mediaType as 'IMAGE' | 'VIDEO',
      req.file.originalname
    );
    
    res.status(200).json({
      success: true,
      data: mediaResult,
      message: 'Media uploaded successfully to Snapchat',
    });
  } catch (error) {
    logger.error('Failed to upload media to Snapchat', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload media to Snapchat',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get Snapchat targeting options
 */
export const getTargetingOptions = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  try {
    const { adAccountId } = req.params;
    const { type } = req.query;
    
    const targetingOptions = await snapchatAdsService.getTargetingOptions(
      adAccountId,
      type as 'INTEREST' | 'BEHAVIOR' | 'LOCATION' | 'DEMOGRAPHIC'
    );
    
    res.status(200).json({
      success: true,
      data: targetingOptions,
      message: 'Snapchat targeting options retrieved successfully',
    });
  } catch (error) {
    logger.error('Failed to get Snapchat targeting options', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve Snapchat targeting options',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get Snapchat service status
 */
export const getServiceStatus = asyncHandler(async (req: Request, res: Response) => {
  try {
    const status = await snapchatAdsService.getServiceStatus();
    
    res.status(200).json({
      success: true,
      data: status,
      message: 'Snapchat service status retrieved successfully',
    });
  } catch (error) {
    logger.error('Failed to get Snapchat service status', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve Snapchat service status',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Generate Snapchat campaign recommendations using AI
 */
export const generateCampaignRecommendations = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }

  try {
    const { businessType, targetAudience, budget, objective } = req.body;
    
    const recommendations = await snapchatAdsService.generateCampaignRecommendations({
      businessType,
      targetAudience,
      budget,
      objective,
    });
    
    res.status(200).json({
      success: true,
      data: recommendations,
      message: 'Snapchat campaign recommendations generated successfully',
    });
  } catch (error) {
    logger.error('Failed to generate Snapchat campaign recommendations', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate Snapchat campaign recommendations',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});
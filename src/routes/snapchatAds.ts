import express from 'express';
import { body, param, query } from 'express-validator';
import multer from 'multer';
import * as snapchatAdsController from '../controllers/snapchatAdsController';
import { authenticate } from '../middleware/auth';
import { rateLimiter } from '../middleware/security';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit for videos
  },
  fileFilter: (req, file, cb) => {
    // Allow video and image files
    if (file.mimetype.startsWith('video/') || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video and image files are allowed'));
    }
  },
});

// Apply authentication and rate limiting to all routes
router.use(authenticate);
router.use(rateLimiter);

/**
 * @route GET /api/snapchat/accounts
 * @desc Get Snapchat ad accounts
 * @access Private
 */
router.get('/accounts', snapchatAdsController.getAdAccounts);

/**
 * @route GET /api/snapchat/:adAccountId/campaigns
 * @desc Get Snapchat campaigns for an ad account
 * @access Private
 */
router.get(
  '/:adAccountId/campaigns',
  [
    param('adAccountId')
      .notEmpty()
      .withMessage('Ad Account ID is required')
      .isString()
      .withMessage('Ad Account ID must be a string'),
  ],
  snapchatAdsController.getCampaigns
);

/**
 * @route POST /api/snapchat/:adAccountId/campaigns
 * @desc Create a new Snapchat campaign
 * @access Private
 */
router.post(
  '/:adAccountId/campaigns',
  [
    param('adAccountId')
      .notEmpty()
      .withMessage('Ad Account ID is required')
      .isString()
      .withMessage('Ad Account ID must be a string'),
    body('name')
      .notEmpty()
      .withMessage('Campaign name is required')
      .isLength({ min: 1, max: 255 })
      .withMessage('Campaign name must be between 1 and 255 characters'),
    body('objective')
      .notEmpty()
      .withMessage('Objective is required')
      .isIn(['AWARENESS', 'VIDEO_VIEW', 'REACH', 'WEBSITE_VISITS', 'APP_INSTALLS', 'LEAD_GENERATION', 'CONVERSIONS'])
      .withMessage('Invalid objective'),
    body('daily_budget')
      .optional()
      .isFloat({ min: 5 })
      .withMessage('Daily budget must be at least $5'),
    body('lifetime_budget')
      .optional()
      .isFloat({ min: 50 })
      .withMessage('Lifetime budget must be at least $50'),
    body('start_time')
      .notEmpty()
      .withMessage('Start time is required')
      .isISO8601()
      .withMessage('Start time must be a valid ISO 8601 date'),
    body('end_time')
      .optional()
      .isISO8601()
      .withMessage('End time must be a valid ISO 8601 date'),
  ],
  snapchatAdsController.createCampaign
);

/**
 * @route GET /api/snapchat/:adAccountId/adsquads
 * @desc Get Snapchat ad squads for an ad account
 * @access Private
 */
router.get(
  '/:adAccountId/adsquads',
  [
    param('adAccountId')
      .notEmpty()
      .withMessage('Ad Account ID is required')
      .isString()
      .withMessage('Ad Account ID must be a string'),
    query('campaignId')
      .optional()
      .isString()
      .withMessage('Campaign ID must be a string'),
  ],
  snapchatAdsController.getAdSquads
);

/**
 * @route POST /api/snapchat/:adAccountId/adsquads
 * @desc Create a new Snapchat ad squad
 * @access Private
 */
router.post(
  '/:adAccountId/adsquads',
  [
    param('adAccountId')
      .notEmpty()
      .withMessage('Ad Account ID is required')
      .isString()
      .withMessage('Ad Account ID must be a string'),
    body('name')
      .notEmpty()
      .withMessage('Ad squad name is required')
      .isLength({ min: 1, max: 255 })
      .withMessage('Ad squad name must be between 1 and 255 characters'),
    body('campaign_id')
      .notEmpty()
      .withMessage('Campaign ID is required')
      .isString()
      .withMessage('Campaign ID must be a string'),
    body('type')
      .notEmpty()
      .withMessage('Ad squad type is required')
      .isIn(['SNAP_ADS', 'STORY_ADS', 'COLLECTION_ADS', 'DYNAMIC_ADS'])
      .withMessage('Invalid ad squad type'),
    body('placement_v2')
      .notEmpty()
      .withMessage('Placement is required')
      .isObject()
      .withMessage('Placement must be an object'),
    body('billing_event')
      .notEmpty()
      .withMessage('Billing event is required')
      .isIn(['IMPRESSION', 'SWIPE', 'VIDEO_VIEW', 'PIXEL_PURCHASE', 'APP_INSTALL'])
      .withMessage('Invalid billing event'),
    body('bid_price')
      .notEmpty()
      .withMessage('Bid price is required')
      .isFloat({ min: 0.01 })
      .withMessage('Bid price must be at least $0.01'),
    body('daily_budget')
      .optional()
      .isFloat({ min: 5 })
      .withMessage('Daily budget must be at least $5'),
    body('lifetime_budget')
      .optional()
      .isFloat({ min: 50 })
      .withMessage('Lifetime budget must be at least $50'),
    body('targeting')
      .notEmpty()
      .withMessage('Targeting is required')
      .isObject()
      .withMessage('Targeting must be an object'),
    body('start_time')
      .notEmpty()
      .withMessage('Start time is required')
      .isISO8601()
      .withMessage('Start time must be a valid ISO 8601 date'),
    body('end_time')
      .optional()
      .isISO8601()
      .withMessage('End time must be a valid ISO 8601 date'),
  ],
  snapchatAdsController.createAdSquad
);

/**
 * @route GET /api/snapchat/:adAccountId/ads
 * @desc Get Snapchat ads for an ad account
 * @access Private
 */
router.get(
  '/:adAccountId/ads',
  [
    param('adAccountId')
      .notEmpty()
      .withMessage('Ad Account ID is required')
      .isString()
      .withMessage('Ad Account ID must be a string'),
    query('adSquadId')
      .optional()
      .isString()
      .withMessage('Ad squad ID must be a string'),
  ],
  snapchatAdsController.getAds
);

/**
 * @route POST /api/snapchat/:adAccountId/ads
 * @desc Create a new Snapchat ad
 * @access Private
 */
router.post(
  '/:adAccountId/ads',
  [
    param('adAccountId')
      .notEmpty()
      .withMessage('Ad Account ID is required')
      .isString()
      .withMessage('Ad Account ID must be a string'),
    body('name')
      .notEmpty()
      .withMessage('Ad name is required')
      .isLength({ min: 1, max: 255 })
      .withMessage('Ad name must be between 1 and 255 characters'),
    body('ad_squad_id')
      .notEmpty()
      .withMessage('Ad squad ID is required')
      .isString()
      .withMessage('Ad squad ID must be a string'),
    body('type')
      .notEmpty()
      .withMessage('Ad type is required')
      .isIn(['SNAP_AD', 'STORY_AD', 'COLLECTION_AD', 'DYNAMIC_AD'])
      .withMessage('Invalid ad type'),
    body('creative')
      .notEmpty()
      .withMessage('Creative is required')
      .isObject()
      .withMessage('Creative must be an object'),
  ],
  snapchatAdsController.createAd
);

/**
 * @route GET /api/snapchat/:adAccountId/insights
 * @desc Get Snapchat insights/reports
 * @access Private
 */
router.get(
  '/:adAccountId/insights',
  [
    param('adAccountId')
      .notEmpty()
      .withMessage('Ad Account ID is required')
      .isString()
      .withMessage('Ad Account ID must be a string'),
    query('level')
      .notEmpty()
      .withMessage('Report level is required')
      .isIn(['CAMPAIGN', 'ADSQUAD', 'AD'])
      .withMessage('Invalid report level'),
    query('startDate')
      .notEmpty()
      .withMessage('Start date is required')
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate')
      .notEmpty()
      .withMessage('End date is required')
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date'),
    query('entityIds')
      .optional()
      .isString()
      .withMessage('Entity IDs must be a comma-separated string'),
  ],
  snapchatAdsController.getInsights
);

/**
 * @route GET /api/snapchat/:adAccountId/audience-insights
 * @desc Get Snapchat audience insights
 * @access Private
 */
router.get(
  '/:adAccountId/audience-insights',
  [
    param('adAccountId')
      .notEmpty()
      .withMessage('Ad Account ID is required')
      .isString()
      .withMessage('Ad Account ID must be a string'),
    query('campaignIds')
      .notEmpty()
      .withMessage('Campaign IDs are required')
      .isString()
      .withMessage('Campaign IDs must be a comma-separated string'),
    query('startDate')
      .notEmpty()
      .withMessage('Start date is required')
      .isISO8601()
      .withMessage('Start date must be a valid ISO 8601 date'),
    query('endDate')
      .notEmpty()
      .withMessage('End date is required')
      .isISO8601()
      .withMessage('End date must be a valid ISO 8601 date'),
  ],
  snapchatAdsController.getAudienceInsights
);

/**
 * @route POST /api/snapchat/:adAccountId/upload/media
 * @desc Upload Snapchat media (image/video)
 * @access Private
 */
router.post(
  '/:adAccountId/upload/media',
  [
    param('adAccountId')
      .notEmpty()
      .withMessage('Ad Account ID is required')
      .isString()
      .withMessage('Ad Account ID must be a string'),
    body('mediaType')
      .notEmpty()
      .withMessage('Media type is required')
      .isIn(['IMAGE', 'VIDEO'])
      .withMessage('Media type must be IMAGE or VIDEO'),
  ],
  upload.single('media'),
  snapchatAdsController.uploadMedia
);

/**
 * @route GET /api/snapchat/:adAccountId/targeting
 * @desc Get Snapchat targeting options
 * @access Private
 */
router.get(
  '/:adAccountId/targeting',
  [
    param('adAccountId')
      .notEmpty()
      .withMessage('Ad Account ID is required')
      .isString()
      .withMessage('Ad Account ID must be a string'),
    query('type')
      .notEmpty()
      .withMessage('Targeting type is required')
      .isIn(['INTEREST', 'BEHAVIOR', 'LOCATION', 'DEMOGRAPHIC'])
      .withMessage('Invalid targeting type'),
  ],
  snapchatAdsController.getTargetingOptions
);

/**
 * @route GET /api/snapchat/status
 * @desc Get Snapchat service status
 * @access Private
 */
router.get('/status', snapchatAdsController.getServiceStatus);

/**
 * @route POST /api/snapchat/recommendations
 * @desc Generate Snapchat campaign recommendations
 * @access Private
 */
router.post(
  '/recommendations',
  [
    body('businessType')
      .notEmpty()
      .withMessage('Business type is required')
      .isString()
      .withMessage('Business type must be a string'),
    body('targetAudience')
      .notEmpty()
      .withMessage('Target audience is required')
      .isArray()
      .withMessage('Target audience must be an array'),
    body('budget')
      .notEmpty()
      .withMessage('Budget is required')
      .isFloat({ min: 100 })
      .withMessage('Budget must be at least $100'),
    body('objective')
      .notEmpty()
      .withMessage('Objective is required')
      .isIn(['awareness', 'traffic', 'conversions', 'engagement'])
      .withMessage('Invalid objective'),
  ],
  snapchatAdsController.generateCampaignRecommendations
);

export default router;
import express from 'express';
import { body, param, query } from 'express-validator';
import multer from 'multer';
import * as tikTokAdsController from '../controllers/tikTokAdsController';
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
 * @route GET /api/tiktok/accounts
 * @desc Get TikTok ad accounts
 * @access Private
 */
router.get('/accounts', tikTokAdsController.getAdAccounts);

/**
 * @route GET /api/tiktok/:advertiserId/campaigns
 * @desc Get TikTok campaigns for an advertiser
 * @access Private
 */
router.get(
  '/:advertiserId/campaigns',
  [
    param('advertiserId')
      .notEmpty()
      .withMessage('Advertiser ID is required')
      .isString()
      .withMessage('Advertiser ID must be a string'),
  ],
  tikTokAdsController.getCampaigns
);

/**
 * @route POST /api/tiktok/:advertiserId/campaigns
 * @desc Create a new TikTok campaign
 * @access Private
 */
router.post(
  '/:advertiserId/campaigns',
  [
    param('advertiserId')
      .notEmpty()
      .withMessage('Advertiser ID is required')
      .isString()
      .withMessage('Advertiser ID must be a string'),
    body('campaign_name')
      .notEmpty()
      .withMessage('Campaign name is required')
      .isLength({ min: 1, max: 512 })
      .withMessage('Campaign name must be between 1 and 512 characters'),
    body('objective_type')
      .notEmpty()
      .withMessage('Objective type is required')
      .isIn(['REACH', 'TRAFFIC', 'APP_INSTALL', 'VIDEO_VIEW', 'LEAD_GENERATION', 'CONVERSIONS'])
      .withMessage('Invalid objective type'),
    body('budget')
      .notEmpty()
      .withMessage('Budget is required')
      .isFloat({ min: 20 })
      .withMessage('Budget must be at least $20'),
    body('budget_mode')
      .optional()
      .isIn(['BUDGET_MODE_DAY', 'BUDGET_MODE_TOTAL'])
      .withMessage('Invalid budget mode'),
  ],
  tikTokAdsController.createCampaign
);

/**
 * @route GET /api/tiktok/:advertiserId/adgroups
 * @desc Get TikTok ad groups for an advertiser
 * @access Private
 */
router.get(
  '/:advertiserId/adgroups',
  [
    param('advertiserId')
      .notEmpty()
      .withMessage('Advertiser ID is required')
      .isString()
      .withMessage('Advertiser ID must be a string'),
    query('campaignId')
      .optional()
      .isString()
      .withMessage('Campaign ID must be a string'),
  ],
  tikTokAdsController.getAdGroups
);

/**
 * @route POST /api/tiktok/:advertiserId/adgroups
 * @desc Create a new TikTok ad group
 * @access Private
 */
router.post(
  '/:advertiserId/adgroups',
  [
    param('advertiserId')
      .notEmpty()
      .withMessage('Advertiser ID is required')
      .isString()
      .withMessage('Advertiser ID must be a string'),
    body('campaign_id')
      .notEmpty()
      .withMessage('Campaign ID is required')
      .isString()
      .withMessage('Campaign ID must be a string'),
    body('adgroup_name')
      .notEmpty()
      .withMessage('Ad group name is required')
      .isLength({ min: 1, max: 512 })
      .withMessage('Ad group name must be between 1 and 512 characters'),
    body('budget')
      .notEmpty()
      .withMessage('Budget is required')
      .isFloat({ min: 20 })
      .withMessage('Budget must be at least $20'),
    body('bid_price')
      .notEmpty()
      .withMessage('Bid price is required')
      .isFloat({ min: 0.01 })
      .withMessage('Bid price must be at least $0.01'),
    body('targeting')
      .notEmpty()
      .withMessage('Targeting is required')
      .isObject()
      .withMessage('Targeting must be an object'),
  ],
  tikTokAdsController.createAdGroup
);

/**
 * @route GET /api/tiktok/:advertiserId/ads
 * @desc Get TikTok ads for an advertiser
 * @access Private
 */
router.get(
  '/:advertiserId/ads',
  [
    param('advertiserId')
      .notEmpty()
      .withMessage('Advertiser ID is required')
      .isString()
      .withMessage('Advertiser ID must be a string'),
    query('adGroupId')
      .optional()
      .isString()
      .withMessage('Ad group ID must be a string'),
  ],
  tikTokAdsController.getAds
);

/**
 * @route POST /api/tiktok/:advertiserId/ads
 * @desc Create a new TikTok ad
 * @access Private
 */
router.post(
  '/:advertiserId/ads',
  [
    param('advertiserId')
      .notEmpty()
      .withMessage('Advertiser ID is required')
      .isString()
      .withMessage('Advertiser ID must be a string'),
    body('adgroup_id')
      .notEmpty()
      .withMessage('Ad group ID is required')
      .isString()
      .withMessage('Ad group ID must be a string'),
    body('ad_name')
      .notEmpty()
      .withMessage('Ad name is required')
      .isLength({ min: 1, max: 512 })
      .withMessage('Ad name must be between 1 and 512 characters'),
    body('ad_format')
      .notEmpty()
      .withMessage('Ad format is required')
      .isIn(['SINGLE_IMAGE', 'SINGLE_VIDEO', 'SPARK_AD', 'COLLECTION_AD'])
      .withMessage('Invalid ad format'),
    body('call_to_action')
      .notEmpty()
      .withMessage('Call to action is required')
      .isIn(['LEARN_MORE', 'SHOP_NOW', 'SIGN_UP', 'DOWNLOAD', 'BOOK_NOW'])
      .withMessage('Invalid call to action'),
    body('landing_page_url')
      .notEmpty()
      .withMessage('Landing page URL is required')
      .isURL()
      .withMessage('Landing page URL must be a valid URL'),
    body('ad_text')
      .notEmpty()
      .withMessage('Ad text is required')
      .isLength({ min: 1, max: 100 })
      .withMessage('Ad text must be between 1 and 100 characters'),
  ],
  tikTokAdsController.createAd
);

/**
 * @route GET /api/tiktok/:advertiserId/insights
 * @desc Get TikTok insights/reports
 * @access Private
 */
router.get(
  '/:advertiserId/insights',
  [
    param('advertiserId')
      .notEmpty()
      .withMessage('Advertiser ID is required')
      .isString()
      .withMessage('Advertiser ID must be a string'),
    query('level')
      .notEmpty()
      .withMessage('Report level is required')
      .isIn(['AUCTION_CAMPAIGN', 'AUCTION_ADGROUP', 'AUCTION_AD'])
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
  tikTokAdsController.getInsights
);

/**
 * @route GET /api/tiktok/:advertiserId/audience-insights
 * @desc Get TikTok audience insights
 * @access Private
 */
router.get(
  '/:advertiserId/audience-insights',
  [
    param('advertiserId')
      .notEmpty()
      .withMessage('Advertiser ID is required')
      .isString()
      .withMessage('Advertiser ID must be a string'),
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
  tikTokAdsController.getAudienceInsights
);

/**
 * @route POST /api/tiktok/:advertiserId/upload/video
 * @desc Upload TikTok video creative
 * @access Private
 */
router.post(
  '/:advertiserId/upload/video',
  [
    param('advertiserId')
      .notEmpty()
      .withMessage('Advertiser ID is required')
      .isString()
      .withMessage('Advertiser ID must be a string'),
  ],
  upload.single('video'),
  tikTokAdsController.uploadVideo
);

/**
 * @route POST /api/tiktok/:advertiserId/upload/image
 * @desc Upload TikTok image creative
 * @access Private
 */
router.post(
  '/:advertiserId/upload/image',
  [
    param('advertiserId')
      .notEmpty()
      .withMessage('Advertiser ID is required')
      .isString()
      .withMessage('Advertiser ID must be a string'),
  ],
  upload.single('image'),
  tikTokAdsController.uploadImage
);

/**
 * @route GET /api/tiktok/:advertiserId/targeting
 * @desc Get TikTok targeting options
 * @access Private
 */
router.get(
  '/:advertiserId/targeting',
  [
    param('advertiserId')
      .notEmpty()
      .withMessage('Advertiser ID is required')
      .isString()
      .withMessage('Advertiser ID must be a string'),
    query('type')
      .notEmpty()
      .withMessage('Targeting type is required')
      .isIn(['INTEREST', 'BEHAVIOR', 'LOCATION'])
      .withMessage('Invalid targeting type'),
  ],
  tikTokAdsController.getTargetingOptions
);

/**
 * @route GET /api/tiktok/status
 * @desc Get TikTok service status
 * @access Private
 */
router.get('/status', tikTokAdsController.getServiceStatus);

/**
 * @route POST /api/tiktok/recommendations
 * @desc Generate TikTok campaign recommendations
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
  tikTokAdsController.generateCampaignRecommendations
);

export default router;
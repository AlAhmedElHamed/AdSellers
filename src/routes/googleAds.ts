import { Router } from 'express';
import { GoogleAdsController } from '../controllers/googleAdsController';
import { authenticate } from '../middleware/auth';
import { body, param, query } from 'express-validator';
import { errorHandler } from '../middleware/errorHandler';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticate);

/**
 * @route POST /api/google-ads/oauth/init
 * @desc Initialize OAuth flow for Google Ads
 * @access Private
 */
router.post('/oauth/init',
  [
    body('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  GoogleAdsController.initializeOAuth
);

/**
 * @route POST /api/google-ads/oauth/callback
 * @desc Handle OAuth callback from Google
 * @access Private
 */
router.post('/oauth/callback',
  [
    body('userId').notEmpty().withMessage('User ID is required'),
    body('code').notEmpty().withMessage('Authorization code is required')
  ],
  errorHandler,
  GoogleAdsController.handleOAuthCallback
);

/**
 * @route GET /api/google-ads/accounts/:userId
 * @desc Get user's Google Ads accounts
 * @access Private
 */
router.get('/accounts/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  GoogleAdsController.getAdAccounts
);

/**
 * @route POST /api/google-ads/accounts/:userId/select
 * @desc Set active Google Ads account for user
 * @access Private
 */
router.post('/accounts/:userId/select',
  [
    param('userId').notEmpty().withMessage('User ID is required'),
    body('customerId').notEmpty().withMessage('Customer ID is required')
  ],
  errorHandler,
  GoogleAdsController.setAdAccount
);

/**
 * @route GET /api/google-ads/:customerId/campaigns
 * @desc Get Google Ads campaigns for a customer
 * @access Private
 */
router.get('/:customerId/campaigns',
  [
    param('customerId').notEmpty().withMessage('Customer ID is required')
  ],
  errorHandler,
  GoogleAdsController.getCampaigns
);

/**
 * @route POST /api/google-ads/:customerId/campaigns
 * @desc Create a new Google Ads campaign
 * @access Private
 */
router.post('/:customerId/campaigns',
  [
    param('customerId').notEmpty().withMessage('Customer ID is required'),
    body('name').notEmpty().withMessage('Campaign name is required'),
    body('advertisingChannelType').notEmpty().withMessage('Advertising channel type is required'),
    body('budget').isFloat({ min: 1 }).withMessage('Budget must be a positive number'),
    body('biddingStrategy').optional().isObject().withMessage('Bidding strategy must be an object'),
    body('targetingCriteria').optional().isArray().withMessage('Targeting criteria must be an array')
  ],
  errorHandler,
  GoogleAdsController.createCampaign
);

/**
 * @route GET /api/google-ads/:customerId/adgroups
 * @desc Get Google Ads ad groups for a customer
 * @access Private
 */
router.get('/:customerId/adgroups',
  [
    param('customerId').notEmpty().withMessage('Customer ID is required'),
    query('campaignId').optional().isString().withMessage('Campaign ID must be a string')
  ],
  errorHandler,
  GoogleAdsController.getAdGroups
);

/**
 * @route POST /api/google-ads/:customerId/adgroups
 * @desc Create a new Google Ads ad group
 * @access Private
 */
router.post('/:customerId/adgroups',
  [
    param('customerId').notEmpty().withMessage('Customer ID is required'),
    body('campaignId').notEmpty().withMessage('Campaign ID is required'),
    body('name').notEmpty().withMessage('Ad group name is required'),
    body('cpcBidMicros').isInt({ min: 1 }).withMessage('CPC bid must be a positive integer'),
    body('status').optional().isIn(['ENABLED', 'PAUSED', 'REMOVED']).withMessage('Invalid status')
  ],
  errorHandler,
  GoogleAdsController.createAdGroup
);

/**
 * @route GET /api/google-ads/:customerId/ads
 * @desc Get Google Ads for a customer
 * @access Private
 */
router.get('/:customerId/ads',
  [
    param('customerId').notEmpty().withMessage('Customer ID is required'),
    query('adGroupId').optional().isString().withMessage('Ad group ID must be a string')
  ],
  errorHandler,
  GoogleAdsController.getAds
);

/**
 * @route POST /api/google-ads/:customerId/ads
 * @desc Create a new Google Ad
 * @access Private
 */
router.post('/:customerId/ads',
  [
    param('customerId').notEmpty().withMessage('Customer ID is required'),
    body('adGroupId').notEmpty().withMessage('Ad group ID is required'),
    body('adType').notEmpty().withMessage('Ad type is required'),
    body('headlines').isArray({ min: 1 }).withMessage('Headlines must be an array with at least one item'),
    body('descriptions').isArray({ min: 1 }).withMessage('Descriptions must be an array with at least one item'),
    body('finalUrls').isArray({ min: 1 }).withMessage('Final URLs must be an array with at least one item')
  ],
  errorHandler,
  GoogleAdsController.createAd
);

/**
 * @route GET /api/google-ads/:customerId/keywords
 * @desc Get keywords for a customer
 * @access Private
 */
router.get('/:customerId/keywords',
  [
    param('customerId').notEmpty().withMessage('Customer ID is required'),
    query('adGroupId').optional().isString().withMessage('Ad group ID must be a string')
  ],
  errorHandler,
  GoogleAdsController.getKeywords
);

/**
 * @route POST /api/google-ads/:customerId/keywords
 * @desc Add keywords to an ad group
 * @access Private
 */
router.post('/:customerId/keywords',
  [
    param('customerId').notEmpty().withMessage('Customer ID is required'),
    body('adGroupId').notEmpty().withMessage('Ad group ID is required'),
    body('keywords').isArray({ min: 1 }).withMessage('Keywords must be an array with at least one item'),
    body('matchType').optional().isIn(['EXACT', 'PHRASE', 'BROAD']).withMessage('Invalid match type')
  ],
  errorHandler,
  GoogleAdsController.addKeywords
);

/**
 * @route GET /api/google-ads/:customerId/reports
 * @desc Get Google Ads reports
 * @access Private
 */
router.get('/:customerId/reports',
  [
    param('customerId').notEmpty().withMessage('Customer ID is required'),
    query('reportType').notEmpty().withMessage('Report type is required'),
    query('dateRange').notEmpty().withMessage('Date range is required'),
    query('fields').optional().isString().withMessage('Fields must be a comma-separated string')
  ],
  errorHandler,
  GoogleAdsController.getReports
);

/**
 * @route POST /api/google-ads/convert
 * @desc Convert AI recommendations to Google Ads campaigns
 * @access Private
 */
router.post('/convert',
  [
    body('recommendations').notEmpty().withMessage('AI recommendations are required'),
    body('customerId').notEmpty().withMessage('Customer ID is required'),
    body('options').optional().isObject().withMessage('Options must be an object')
  ],
  errorHandler,
  GoogleAdsController.convertRecommendations
);

/**
 * @route POST /api/google-ads/deploy/:userId
 * @desc Deploy campaigns to Google Ads
 * @access Private
 */
router.post('/deploy/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required'),
    body('campaigns').isArray().withMessage('Campaigns must be an array'),
    body('campaigns').notEmpty().withMessage('At least one campaign is required'),
    body('customerId').notEmpty().withMessage('Customer ID is required')
  ],
  errorHandler,
  GoogleAdsController.deployCampaigns
);

/**
 * @route GET /api/google-ads/performance/:userId/:campaignId
 * @desc Get campaign performance data
 * @access Private
 */
router.get('/performance/:userId/:campaignId',
  [
    param('userId').notEmpty().withMessage('User ID is required'),
    param('campaignId').notEmpty().withMessage('Campaign ID is required'),
    query('dateRange').optional().isJSON().withMessage('Date range must be valid JSON'),
    query('customerId').notEmpty().withMessage('Customer ID is required')
  ],
  errorHandler,
  GoogleAdsController.getCampaignPerformance
);

/**
 * @route GET /api/google-ads/status/:userId
 * @desc Get Google Ads connection status for user
 * @access Private
 */
router.get('/status/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  GoogleAdsController.getConnectionStatus
);

/**
 * @route POST /api/google-ads/disconnect/:userId
 * @desc Disconnect Google Ads account
 * @access Private
 */
router.post('/disconnect/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  GoogleAdsController.disconnect
);

/**
 * @route GET /api/google-ads/test/:userId
 * @desc Test Google Ads API connection
 * @access Private
 */
router.get('/test/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  GoogleAdsController.testConnection
);

/**
 * @route POST /api/google-ads/recommendations
 * @desc Generate Google Ads campaign recommendations
 * @access Private
 */
router.post('/recommendations',
  [
    body('businessType').notEmpty().withMessage('Business type is required'),
    body('targetAudience').notEmpty().withMessage('Target audience is required'),
    body('budget').isFloat({ min: 100 }).withMessage('Budget must be at least $100'),
    body('objective').notEmpty().withMessage('Objective is required'),
    body('keywords').optional().isArray().withMessage('Keywords must be an array')
  ],
  errorHandler,
  GoogleAdsController.generateCampaignRecommendations
);

export default router;

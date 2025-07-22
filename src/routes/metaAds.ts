import { Router } from 'express';
import { MetaAdsController } from '../controllers/metaAdsController.js';
import { authenticate } from '../middleware/auth.js';
import { body, param, query } from 'express-validator';
import { errorHandler } from '../middleware/errorHandler.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticate);

/**
 * @route POST /api/meta-ads/oauth/init
 * @desc Initialize OAuth flow for Meta Ads
 * @access Private
 */
router.post('/oauth/init',
  [
    body('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  MetaAdsController.initializeOAuth
);

/**
 * @route POST /api/meta-ads/oauth/callback
 * @desc Handle OAuth callback from Meta
 * @access Private
 */
router.post('/oauth/callback',
  [
    body('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  MetaAdsController.handleOAuthCallback
);

/**
 * @route GET /api/meta-ads/accounts/:userId
 * @desc Get user's Meta ad accounts
 * @access Private
 */
router.get('/accounts/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  MetaAdsController.getAdAccounts
);

/**
 * @route POST /api/meta-ads/accounts/:userId/select
 * @desc Set active ad account for user
 * @access Private
 */
router.post('/accounts/:userId/select',
  [
    param('userId').notEmpty().withMessage('User ID is required'),
    body('adAccountId').notEmpty().withMessage('Ad account ID is required')
  ],
  errorHandler,
  MetaAdsController.setAdAccount
);

/**
 * @route POST /api/meta-ads/convert
 * @desc Convert AI recommendations to Meta Ads campaigns
 * @access Private
 */
router.post('/convert',
  [
    body('recommendations').notEmpty().withMessage('AI recommendations are required'),
    body('options').optional().isObject().withMessage('Options must be an object')
  ],
  errorHandler,
  MetaAdsController.convertRecommendations
);

/**
 * @route POST /api/meta-ads/deploy/:userId
 * @desc Deploy campaigns to Meta Ads
 * @access Private
 */
router.post('/deploy/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required'),
    body('campaigns').isArray().withMessage('Campaigns must be an array'),
    body('campaigns').notEmpty().withMessage('At least one campaign is required')
  ],
  errorHandler,
  MetaAdsController.deployCampaigns
);

/**
 * @route GET /api/meta-ads/performance/:userId/:campaignId
 * @desc Get campaign performance data
 * @access Private
 */
router.get('/performance/:userId/:campaignId',
  [
    param('userId').notEmpty().withMessage('User ID is required'),
    param('campaignId').notEmpty().withMessage('Campaign ID is required'),
    query('dateRange').optional().isJSON().withMessage('Date range must be valid JSON')
  ],
  errorHandler,
  MetaAdsController.getCampaignPerformance
);

/**
 * @route GET /api/meta-ads/status/:userId
 * @desc Get Meta Ads connection status for user
 * @access Private
 */
router.get('/status/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  MetaAdsController.getConnectionStatus
);

/**
 * @route POST /api/meta-ads/disconnect/:userId
 * @desc Disconnect Meta Ads account
 * @access Private
 */
router.post('/disconnect/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  MetaAdsController.disconnect
);

/**
 * @route GET /api/meta-ads/test/:userId
 * @desc Test Meta Ads API connection
 * @access Private
 */
router.get('/test/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  MetaAdsController.testConnection
);

export default router;
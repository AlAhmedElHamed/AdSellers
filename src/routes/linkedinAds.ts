import { Router } from 'express';
import { LinkedinAdsController } from '../controllers/linkedinAdsController';
import { authenticate } from '../middleware/auth';
import { body, param, query } from 'express-validator';
import { errorHandler } from '../middleware/errorHandler';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticate);

/**
 * @route POST /api/linkedin-ads/oauth/init
 * @desc Initialize OAuth flow for LinkedIn Ads
 * @access Private
 */
router.post('/oauth/init',
  [
    body('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  LinkedinAdsController.initializeOAuth
);

/**
 * @route POST /api/linkedin-ads/oauth/callback
 * @desc Handle OAuth callback from LinkedIn
 * @access Private
 */
router.post('/oauth/callback',
  [
    body('userId').notEmpty().withMessage('User ID is required'),
    body('code').notEmpty().withMessage('Authorization code is required')
  ],
  errorHandler,
  LinkedinAdsController.handleOAuthCallback
);

/**
 * @route GET /api/linkedin-ads/accounts/:userId
 * @desc Get user's LinkedIn ad accounts
 * @access Private
 */
router.get('/accounts/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  LinkedinAdsController.getAdAccounts
);

/**
 * @route POST /api/linkedin-ads/accounts/:userId/select
 * @desc Set active LinkedIn ad account for user
 * @access Private
 */
router.post('/accounts/:userId/select',
  [
    param('userId').notEmpty().withMessage('User ID is required'),
    body('accountId').notEmpty().withMessage('Account ID is required')
  ],
  errorHandler,
  LinkedinAdsController.setAdAccount
);

/**
 * @route GET /api/linkedin-ads/:accountId/campaigns
 * @desc Get LinkedIn campaigns for an account
 * @access Private
 */
router.get('/:accountId/campaigns',
  [
    param('accountId').notEmpty().withMessage('Account ID is required')
  ],
  errorHandler,
  LinkedinAdsController.getCampaigns
);

/**
 * @route POST /api/linkedin-ads/:accountId/campaigns
 * @desc Create a new LinkedIn campaign
 * @access Private
 */
router.post('/:accountId/campaigns',
  [
    param('accountId').notEmpty().withMessage('Account ID is required'),
    body('name').notEmpty().withMessage('Campaign name is required'),
    body('type').isIn(['SPONSORED_CONTENT', 'SPONSORED_MESSAGING', 'TEXT_ADS', 'DYNAMIC_ADS']).withMessage('Invalid campaign type'),
    body('costType').isIn(['CPM', 'CPC', 'CPV']).withMessage('Invalid cost type'),
    body('dailyBudget').isFloat({ min: 10 }).withMessage('Daily budget must be at least $10'),
    body('targetAudience').isObject().withMessage('Target audience must be an object'),
    body('creativeElements').isArray().withMessage('Creative elements must be an array')
  ],
  errorHandler,
  LinkedinAdsController.createCampaign
);

/**
 * @route GET /api/linkedin-ads/:accountId/creatives
 * @desc Get LinkedIn creatives for an account
 * @access Private
 */
router.get('/:accountId/creatives',
  [
    param('accountId').notEmpty().withMessage('Account ID is required'),
    query('campaignId').optional().isString().withMessage('Campaign ID must be a string')
  ],
  errorHandler,
  LinkedinAdsController.getCreatives
);

/**
 * @route POST /api/linkedin-ads/:accountId/creatives
 * @desc Create a new LinkedIn creative
 * @access Private
 */
router.post('/:accountId/creatives',
  [
    param('accountId').notEmpty().withMessage('Account ID is required'),
    body('campaignId').notEmpty().withMessage('Campaign ID is required'),
    body('type').isIn(['SINGLE_IMAGE_AD', 'CAROUSEL_AD', 'VIDEO_AD', 'TEXT_AD']).withMessage('Invalid creative type'),
    body('content').isObject().withMessage('Content must be an object'),
    body('callToAction').optional().isObject().withMessage('Call to action must be an object')
  ],
  errorHandler,
  LinkedinAdsController.createCreative
);

/**
 * @route GET /api/linkedin-ads/:accountId/audience-insights
 * @desc Get LinkedIn audience insights
 * @access Private
 */
router.get('/:accountId/audience-insights',
  [
    param('accountId').notEmpty().withMessage('Account ID is required'),
    query('targetingCriteria').notEmpty().withMessage('Targeting criteria is required')
  ],
  errorHandler,
  LinkedinAdsController.getAudienceInsights
);

/**
 * @route GET /api/linkedin-ads/:accountId/targeting-options
 * @desc Get LinkedIn targeting options
 * @access Private
 */
router.get('/:accountId/targeting-options',
  [
    param('accountId').notEmpty().withMessage('Account ID is required'),
    query('facetType').notEmpty().withMessage('Facet type is required')
  ],
  errorHandler,
  LinkedinAdsController.getTargetingOptions
);

/**
 * @route GET /api/linkedin-ads/:accountId/analytics
 * @desc Get LinkedIn campaign analytics
 * @access Private
 */
router.get('/:accountId/analytics',
  [
    param('accountId').notEmpty().withMessage('Account ID is required'),
    query('campaigns').notEmpty().withMessage('Campaign IDs are required'),
    query('dateRange').notEmpty().withMessage('Date range is required'),
    query('fields').optional().isString().withMessage('Fields must be a comma-separated string'),
    query('pivot').optional().isIn(['CAMPAIGN', 'CREATIVE', 'ACCOUNT']).withMessage('Invalid pivot type')
  ],
  errorHandler,
  LinkedinAdsController.getAnalytics
);

/**
 * @route GET /api/linkedin-ads/:accountId/conversion-tracking
 * @desc Get LinkedIn conversion tracking data
 * @access Private
 */
router.get('/:accountId/conversion-tracking',
  [
    param('accountId').notEmpty().withMessage('Account ID is required'),
    query('conversionId').optional().isString().withMessage('Conversion ID must be a string')
  ],
  errorHandler,
  LinkedinAdsController.getConversionTracking
);

/**
 * @route POST /api/linkedin-ads/:accountId/conversion-tracking
 * @desc Create LinkedIn conversion tracking
 * @access Private
 */
router.post('/:accountId/conversion-tracking',
  [
    param('accountId').notEmpty().withMessage('Account ID is required'),
    body('name').notEmpty().withMessage('Conversion name is required'),
    body('type').isIn(['LEAD_GENERATION', 'PURCHASE', 'SIGN_UP', 'DOWNLOAD']).withMessage('Invalid conversion type'),
    body('attribution').isObject().withMessage('Attribution must be an object')
  ],
  errorHandler,
  LinkedinAdsController.createConversionTracking
);

/**
 * @route GET /api/linkedin-ads/:accountId/lead-gen-forms
 * @desc Get LinkedIn lead generation forms
 * @access Private
 */
router.get('/:accountId/lead-gen-forms',
  [
    param('accountId').notEmpty().withMessage('Account ID is required')
  ],
  errorHandler,
  LinkedinAdsController.getLeadGenForms
);

/**
 * @route POST /api/linkedin-ads/:accountId/lead-gen-forms
 * @desc Create LinkedIn lead generation form
 * @access Private
 */
router.post('/:accountId/lead-gen-forms',
  [
    param('accountId').notEmpty().withMessage('Account ID is required'),
    body('name').notEmpty().withMessage('Form name is required'),
    body('headline').notEmpty().withMessage('Headline is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('fields').isArray({ min: 1 }).withMessage('Fields must be an array with at least one item'),
    body('privacyPolicyUrl').isURL().withMessage('Privacy policy URL must be valid')
  ],
  errorHandler,
  LinkedinAdsController.createLeadGenForm
);

/**
 * @route POST /api/linkedin-ads/convert
 * @desc Convert AI recommendations to LinkedIn campaigns
 * @access Private
 */
router.post('/convert',
  [
    body('recommendations').notEmpty().withMessage('AI recommendations are required'),
    body('accountId').notEmpty().withMessage('Account ID is required'),
    body('options').optional().isObject().withMessage('Options must be an object')
  ],
  errorHandler,
  LinkedinAdsController.convertRecommendations
);

/**
 * @route POST /api/linkedin-ads/deploy/:userId
 * @desc Deploy campaigns to LinkedIn Ads
 * @access Private
 */
router.post('/deploy/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required'),
    body('campaigns').isArray().withMessage('Campaigns must be an array'),
    body('campaigns').notEmpty().withMessage('At least one campaign is required'),
    body('accountId').notEmpty().withMessage('Account ID is required')
  ],
  errorHandler,
  LinkedinAdsController.deployCampaigns
);

/**
 * @route GET /api/linkedin-ads/performance/:userId/:campaignId
 * @desc Get campaign performance data
 * @access Private
 */
router.get('/performance/:userId/:campaignId',
  [
    param('userId').notEmpty().withMessage('User ID is required'),
    param('campaignId').notEmpty().withMessage('Campaign ID is required'),
    query('dateRange').optional().isJSON().withMessage('Date range must be valid JSON'),
    query('accountId').notEmpty().withMessage('Account ID is required')
  ],
  errorHandler,
  LinkedinAdsController.getCampaignPerformance
);

/**
 * @route GET /api/linkedin-ads/status/:userId
 * @desc Get LinkedIn Ads connection status for user
 * @access Private
 */
router.get('/status/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  LinkedinAdsController.getConnectionStatus
);

/**
 * @route POST /api/linkedin-ads/disconnect/:userId
 * @desc Disconnect LinkedIn Ads account
 * @access Private
 */
router.post('/disconnect/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  LinkedinAdsController.disconnect
);

/**
 * @route GET /api/linkedin-ads/test/:userId
 * @desc Test LinkedIn Ads API connection
 * @access Private
 */
router.get('/test/:userId',
  [
    param('userId').notEmpty().withMessage('User ID is required')
  ],
  errorHandler,
  LinkedinAdsController.testConnection
);

/**
 * @route POST /api/linkedin-ads/recommendations
 * @desc Generate LinkedIn campaign recommendations
 * @access Private
 */
router.post('/recommendations',
  [
    body('businessType').notEmpty().withMessage('Business type is required'),
    body('targetAudience').notEmpty().withMessage('Target audience is required'),
    body('budget').isFloat({ min: 100 }).withMessage('Budget must be at least $100'),
    body('objective').isIn(['BRAND_AWARENESS', 'WEBSITE_VISITS', 'ENGAGEMENT', 'VIDEO_VIEWS', 'LEAD_GENERATION', 'WEBSITE_CONVERSIONS', 'JOB_APPLICANTS']).withMessage('Invalid objective'),
    body('industry').optional().isString().withMessage('Industry must be a string')
  ],
  errorHandler,
  LinkedinAdsController.generateCampaignRecommendations
);

export default router;

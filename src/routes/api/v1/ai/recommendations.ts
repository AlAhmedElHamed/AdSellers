import { Router, Request, Response } from 'express';
import { RecommendationRequest } from '../../../../services/ai/recommendations/RecommendationEngineService';
import { CampaignRecommendation } from '../../../../models/ai/CampaignRecommendation';
import { BudgetOptimization } from '../../../../models/ai/BudgetOptimization';
import { AudienceInsight } from '../../../../models/ai/AudienceInsight';
import { authenticate } from '../../../../middleware/auth';
import { handleValidationErrors } from '../../../../middleware/validation';
import { logger } from '../../../../utils/logger';
import { body, param, query } from 'express-validator';

const router = Router();

// Lazy load services to avoid circular dependencies
const getRecommendationEngine = async () => {
  const { RecommendationEngineService } = await import('../../../../services/ai/recommendations/RecommendationEngineService');
  return new RecommendationEngineService();
};

const getCampaignObjectiveService = async () => {
  const { CampaignObjectiveService } = await import('../../../../services/ai/recommendations/CampaignObjectiveService');
  return new CampaignObjectiveService();
};

const getBudgetOptimizationService = async () => {
  const { BudgetOptimizationService } = await import('../../../../services/ai/recommendations/BudgetOptimizationService');
  return new BudgetOptimizationService();
};

const getAudienceTargetingService = async () => {
  const { AudienceTargetingService } = await import('../../../../services/ai/recommendations/AudienceTargetingService');
  return new AudienceTargetingService();
};

const getConversionPredictionService = async () => {
  const { ConversionPredictionService } = await import('../../../../services/ai/recommendations/ConversionPredictionService');
  return new ConversionPredictionService();
};

// Validation schemas
const comprehensiveRecommendationValidation = [
  body('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required'),
  body('preferences.budget.total').optional().isFloat({ min: 100 }).withMessage('Budget must be at least $100'),
  body('preferences.budget.timeframe').optional().isIn(['daily', 'weekly', 'monthly', 'quarterly']).withMessage('Invalid timeframe'),
  body('preferences.platforms').optional().isArray().withMessage('Platforms must be an array'),
  body('preferences.objectives').optional().isArray().withMessage('Objectives must be an array'),
  body('preferences.targetMarkets').optional().isArray().withMessage('Target markets must be an array'),
  body('adAccountIds').optional().isArray().withMessage('Ad account IDs must be an array'),
  body('priority').optional().isIn(['speed', 'accuracy', 'comprehensive']).withMessage('Invalid priority')
];

const updateRecommendationValidation = [
  param('recommendationId').isUUID().withMessage('Valid recommendation ID is required'),
  body('status').isIn(['pending', 'accepted', 'rejected', 'implemented']).withMessage('Invalid status'),
  body('feedback').optional().isString().withMessage('Feedback must be a string')
];

const optimizeConversionsValidation = [
  body('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required'),
  body('currentPerformance.conversionRate').isFloat({ min: 0, max: 1 }).withMessage('Conversion rate must be between 0 and 1'),
  body('currentPerformance.costPerConversion').isFloat({ min: 0 }).withMessage('Cost per conversion must be positive'),
  body('currentPerformance.volume').isInt({ min: 0 }).withMessage('Volume must be a positive integer'),
  body('targetImprovement').optional().isFloat({ min: 0, max: 2 }).withMessage('Target improvement must be between 0 and 200%')
];

/**
 * @route POST /api/v1/ai/recommendations/comprehensive
 * @desc Generate comprehensive campaign recommendations
 * @access Private
 */
router.post('/comprehensive', 
  authenticate,
  comprehensiveRecommendationValidation,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const request: RecommendationRequest = {
        websiteAnalysisId: req.body.websiteAnalysisId,
        userId,
        preferences: req.body.preferences,
        adAccountIds: req.body.adAccountIds,
        priority: req.body.priority || 'comprehensive'
      };

      logger.info('Generating comprehensive recommendations', {
        userId,
        websiteAnalysisId: request.websiteAnalysisId,
        priority: request.priority
      });

      const recommendationEngine = await getRecommendationEngine();
      const recommendation = await recommendationEngine.generateComprehensiveRecommendations(request);

      res.status(201).json({
        success: true,
        data: recommendation,
        message: 'Comprehensive recommendations generated successfully'
      });
    } catch (error) {
      logger.error('Error generating comprehensive recommendations', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to generate comprehensive recommendations',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/v1/ai/recommendations/quick
 * @desc Generate quick campaign recommendations
 * @access Private
 */
router.post('/quick',
  authenticate,
  [
    body('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required'),
    body('budget').optional().isFloat({ min: 100 }).withMessage('Budget must be at least $100')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const { websiteAnalysisId, budget = 2500 } = req.body;

      logger.info('Generating quick recommendations', {
        userId,
        websiteAnalysisId,
        budget
      });

      const recommendationEngine = await getRecommendationEngine();
      const recommendation = await recommendationEngine.generateQuickRecommendations(
        websiteAnalysisId,
        userId,
        budget
      );

      res.status(201).json({
        success: true,
        data: recommendation,
        message: 'Quick recommendations generated successfully'
      });
    } catch (error) {
      logger.error('Error generating quick recommendations', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to generate quick recommendations',
        details: error.message
      });
    }
  }
);

/**
 * @route GET /api/v1/ai/recommendations/:recommendationId
 * @desc Get recommendation by ID
 * @access Private
 */
router.get('/:recommendationId',
  authenticate,
  [
    param('recommendationId').isUUID().withMessage('Valid recommendation ID is required')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { recommendationId } = req.params;
      const userId = req.user?.id;

      const recommendationEngine = await getRecommendationEngine();
      const recommendation = await recommendationEngine.getRecommendation(recommendationId);

      if (!recommendation) {
        return res.status(404).json({
          success: false,
          error: 'Recommendation not found'
        });
      }

      // Verify user owns this recommendation
      if (recommendation.userId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }

      res.json({
        success: true,
        data: recommendation
      });
    } catch (error) {
      logger.error('Error fetching recommendation', {
        error: error.message,
        recommendationId: req.params.recommendationId,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        error: 'Failed to fetch recommendation',
        details: error.message
      });
    }
  }
);

/**
 * @route GET /api/v1/ai/recommendations
 * @desc Get user recommendations with pagination
 * @access Private
 */
router.get('/',
  authenticate,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('type').optional().isString().withMessage('Type must be a string'),
    query('status').optional().isString().withMessage('Status must be a string')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const recommendationEngine = await getRecommendationEngine();
      const result = await recommendationEngine.getUserRecommendations(userId, page, limit);

      res.json({
        success: true,
        data: result.recommendations,
        pagination: {
          page: result.page,
          limit,
          total: result.total,
          totalPages: result.totalPages
        }
      });
    } catch (error) {
      logger.error('Error fetching user recommendations', {
        error: error.message,
        userId: req.user?.id,
        query: req.query
      });

      res.status(500).json({
        success: false,
        error: 'Failed to fetch recommendations',
        details: error.message
      });
    }
  }
);

/**
 * @route PUT /api/v1/ai/recommendations/:recommendationId/status
 * @desc Update recommendation status
 * @access Private
 */
router.put('/:recommendationId/status',
  authenticate,
  updateRecommendationValidation,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { recommendationId } = req.params;
      const { status, feedback } = req.body;
      const userId = req.user?.id;

      // Verify user owns this recommendation
      const recommendationEngine = await getRecommendationEngine();
      const recommendation = await recommendationEngine.getRecommendation(recommendationId);
      if (!recommendation || recommendation.userId !== userId) {
        return res.status(404).json({
          success: false,
          error: 'Recommendation not found or access denied'
        });
      }

      await recommendationEngine.updateRecommendationStatus(recommendationId, status, feedback);

      logger.info('Recommendation status updated', {
        recommendationId,
        status,
        userId
      });

      res.json({
        success: true,
        message: 'Recommendation status updated successfully'
      });
    } catch (error) {
      logger.error('Error updating recommendation status', {
        error: error.message,
        recommendationId: req.params.recommendationId,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        error: 'Failed to update recommendation status',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/v1/ai/recommendations/campaign-objectives
 * @desc Generate campaign objective recommendations
 * @access Private
 */
router.post('/campaign-objectives',
  authenticate,
  [
    body('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required'),
    body('adAccountId').optional().isUUID().withMessage('Ad account ID must be valid UUID'),
    body('preferences').optional().isObject().withMessage('Preferences must be an object')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const { websiteAnalysisId, adAccountId, preferences } = req.body;

      const campaignObjectiveService = await getCampaignObjectiveService();
      const recommendation = await campaignObjectiveService.generateObjectiveRecommendations(
        websiteAnalysisId,
        adAccountId,
        preferences
      );

      res.status(201).json({
        success: true,
        data: recommendation,
        message: 'Campaign objective recommendations generated successfully'
      });
    } catch (error) {
      logger.error('Error generating campaign objective recommendations', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to generate campaign objective recommendations',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/v1/ai/recommendations/budget-optimization
 * @desc Generate budget optimization recommendations
 * @access Private
 */
router.post('/budget-optimization',
  authenticate,
  [
    body('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required'),
    body('totalBudget').isFloat({ min: 100 }).withMessage('Total budget must be at least $100'),
    body('timeframe').isIn(['daily', 'weekly', 'monthly', 'quarterly']).withMessage('Invalid timeframe'),
    body('adAccountIds').optional().isArray().withMessage('Ad account IDs must be an array')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const { websiteAnalysisId, campaignObjective, totalBudget, timeframe, adAccountIds = [] } = req.body;

      const budgetOptimizationService = await getBudgetOptimizationService();
      const recommendation = await budgetOptimizationService.generateBudgetRecommendations(
        websiteAnalysisId,
        campaignObjective,
        totalBudget,
        timeframe,
        adAccountIds
      );

      res.status(201).json({
        success: true,
        data: recommendation,
        message: 'Budget optimization recommendations generated successfully'
      });
    } catch (error) {
      logger.error('Error generating budget optimization recommendations', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to generate budget optimization recommendations',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/v1/ai/recommendations/audience-targeting
 * @desc Generate audience targeting recommendations
 * @access Private
 */
router.post('/audience-targeting',
  authenticate,
  [
    body('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required'),
    body('adAccountIds').optional().isArray().withMessage('Ad account IDs must be an array'),
    body('targetMarkets').optional().isArray().withMessage('Target markets must be an array')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const { websiteAnalysisId, campaignObjective, adAccountIds = [], targetMarkets = ['US'] } = req.body;

      const audienceTargetingService = await getAudienceTargetingService();
      const recommendation = await audienceTargetingService.generateAudienceRecommendations(
        websiteAnalysisId,
        campaignObjective,
        adAccountIds,
        targetMarkets
      );

      res.status(201).json({
        success: true,
        data: recommendation,
        message: 'Audience targeting recommendations generated successfully'
      });
    } catch (error) {
      logger.error('Error generating audience targeting recommendations', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to generate audience targeting recommendations',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/v1/ai/recommendations/conversion-predictions
 * @desc Generate conversion predictions and optimization recommendations
 * @access Private
 */
router.post('/conversion-predictions',
  authenticate,
  [
    body('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required'),
    body('budget').optional().isFloat({ min: 100 }).withMessage('Budget must be at least $100'),
    body('adAccountIds').optional().isArray().withMessage('Ad account IDs must be an array')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const { websiteAnalysisId, campaignObjective, audienceTargeting, adAccountIds = [], budget = 2500 } = req.body;

      const conversionPredictionService = await getConversionPredictionService();
      const recommendation = await conversionPredictionService.generateConversionPredictions(
        websiteAnalysisId,
        campaignObjective,
        audienceTargeting,
        adAccountIds,
        budget
      );

      res.status(201).json({
        success: true,
        data: recommendation,
        message: 'Conversion predictions generated successfully'
      });
    } catch (error) {
      logger.error('Error generating conversion predictions', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to generate conversion predictions',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/v1/ai/recommendations/optimize-conversions
 * @desc Optimize existing conversion performance
 * @access Private
 */
router.post('/optimize-conversions',
  authenticate,
  optimizeConversionsValidation,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const { websiteAnalysisId, currentPerformance, targetImprovement = 0.25 } = req.body;

      const conversionPredictionService = await getConversionPredictionService();
      const optimization = await conversionPredictionService.optimizeConversions(
        websiteAnalysisId,
        currentPerformance,
        targetImprovement
      );

      res.status(201).json({
        success: true,
        data: optimization,
        message: 'Conversion optimization recommendations generated successfully'
      });
    } catch (error) {
      logger.error('Error optimizing conversions', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to optimize conversions',
        details: error.message
      });
    }
  }
);

/**
 * @route GET /api/v1/ai/recommendations/analytics/summary
 * @desc Get recommendation analytics summary
 * @access Private
 */
router.get('/analytics/summary',
  authenticate,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const [campaignStats, budgetSummary, audienceAnalytics] = await Promise.all([
        CampaignRecommendation.getRecommendationStats(userId),
        BudgetOptimization.getBudgetSummary(userId),
        AudienceInsight.getAudienceAnalytics(userId)
      ]);

      const summary = {
        campaigns: campaignStats,
        budgets: budgetSummary,
        audiences: audienceAnalytics,
        generatedAt: new Date()
      };

      res.json({
        success: true,
        data: summary
      });
    } catch (error) {
      logger.error('Error fetching recommendation analytics', {
        error: error.message,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        error: 'Failed to fetch recommendation analytics',
        details: error.message
      });
    }
  }
);

export default router;
import { Router, Request, Response } from 'express';
import { authenticate } from '../../../../middleware/auth';
import { handleValidationErrors } from '../../../../middleware/validation';
import { logger } from '../../../../utils/logger';
import { body, param, query } from 'express-validator';

const router = Router();

// Lazy load services to avoid circular dependencies
const getCreativeContentService = async () => {
  const { CreativeContentService } = await import('../../../../services/ai/creative/CreativeContentService');
  return new CreativeContentService();
};

const getABTestingService = async () => {
  const { ABTestingService } = await import('../../../../services/ai/creative/ABTestingService');
  return new ABTestingService();
};

const getCreativeOptimizationService = async () => {
  const { CreativeOptimizationService } = await import('../../../../services/ai/creative/CreativeOptimizationService');
  return new CreativeOptimizationService();
};

// Validation schemas
const generateAdCopyValidation = [
  body('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required'),
  body('campaignObjective').isString().notEmpty().withMessage('Campaign objective is required'),
  body('platform').isIn(['facebook', 'google', 'linkedin', 'tiktok', 'twitter', 'instagram']).withMessage('Invalid platform'),
  body('adFormat').isString().notEmpty().withMessage('Ad format is required'),
  body('targetAudience').optional().isObject().withMessage('Target audience must be an object'),
  body('brandGuidelines').optional().isObject().withMessage('Brand guidelines must be an object'),
  body('variations').optional().isInt({ min: 1, max: 10 }).withMessage('Variations must be between 1 and 10')
];

const generateVisualContentValidation = [
  body('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required'),
  body('adCopyId').optional().isUUID().withMessage('Ad copy ID must be valid UUID'),
  body('visualType').isIn(['image', 'video', 'carousel', 'story']).withMessage('Invalid visual type'),
  body('dimensions').isObject().withMessage('Dimensions are required'),
  body('style').optional().isString().withMessage('Style must be a string'),
  body('colorScheme').optional().isArray().withMessage('Color scheme must be an array')
];

const createABTestValidation = [
  body('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required'),
  body('testType').isIn(['ad_copy', 'visual', 'audience', 'placement', 'budget']).withMessage('Invalid test type'),
  body('variants').isArray({ min: 2, max: 5 }).withMessage('Must have 2-5 test variants'),
  body('testDuration').isInt({ min: 3, max: 30 }).withMessage('Test duration must be between 3 and 30 days'),
  body('budget').isFloat({ min: 100 }).withMessage('Budget must be at least $100'),
  body('successMetric').isString().notEmpty().withMessage('Success metric is required')
];

const optimizeCreativeValidation = [
  body('creativeId').isUUID().withMessage('Valid creative ID is required'),
  body('performanceData').isObject().withMessage('Performance data is required'),
  body('optimizationGoal').isIn(['ctr', 'cpc', 'cpm', 'conversions', 'roas']).withMessage('Invalid optimization goal'),
  body('targetImprovement').optional().isFloat({ min: 0.1, max: 2 }).withMessage('Target improvement must be between 10% and 200%')
];

/**
 * @route POST /api/v1/ai/creative/ad-copy
 * @desc Generate AI-powered ad copy
 * @access Private
 */
router.post('/ad-copy',
  authenticate,
  generateAdCopyValidation,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const {
        websiteAnalysisId,
        campaignObjective,
        platform,
        adFormat,
        targetAudience,
        brandGuidelines,
        variations = 3
      } = req.body;

      logger.info('Generating ad copy', {
        userId,
        websiteAnalysisId,
        platform,
        adFormat,
        variations
      });

      const creativeContentService = await getCreativeContentService();
      const adCopy = await creativeContentService.generateAdCopy(
        websiteAnalysisId,
        campaignObjective,
        platform,
        adFormat,
        targetAudience,
        brandGuidelines,
        variations
      );

      res.status(201).json({
        success: true,
        data: adCopy,
        message: 'Ad copy generated successfully'
      });
    } catch (error) {
      logger.error('Error generating ad copy', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to generate ad copy',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/v1/ai/creative/visual-content
 * @desc Generate visual content suggestions
 * @access Private
 */
router.post('/visual-content',
  authenticate,
  generateVisualContentValidation,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const {
        websiteAnalysisId,
        adCopyId,
        visualType,
        dimensions,
        style,
        colorScheme
      } = req.body;

      logger.info('Generating visual content suggestions', {
        userId,
        websiteAnalysisId,
        visualType,
        dimensions
      });

      const creativeContentService = await getCreativeContentService();
      const visualContent = await creativeContentService.generateVisualContent(
        websiteAnalysisId,
        adCopyId,
        visualType,
        dimensions,
        style,
        colorScheme
      );

      res.status(201).json({
        success: true,
        data: visualContent,
        message: 'Visual content suggestions generated successfully'
      });
    } catch (error) {
      logger.error('Error generating visual content', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to generate visual content suggestions',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/v1/ai/creative/ab-test
 * @desc Create A/B testing strategy
 * @access Private
 */
router.post('/ab-test',
  authenticate,
  createABTestValidation,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const {
        websiteAnalysisId,
        testType,
        variants,
        testDuration,
        budget,
        successMetric,
        targetAudience
      } = req.body;

      logger.info('Creating A/B test strategy', {
        userId,
        websiteAnalysisId,
        testType,
        variantCount: variants.length,
        testDuration
      });

      const abTestingService = await getABTestingService();
      const abTest = await abTestingService.createABTestStrategy(
          websiteAnalysisId,
          testType,
          variants,
          testDuration,
          budget,
          successMetric
        );

      res.status(201).json({
        success: true,
        data: abTest,
        message: 'A/B testing strategy created successfully'
      });
    } catch (error) {
      logger.error('Error creating A/B test strategy', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to create A/B testing strategy',
        details: error.message
      });
    }
  }
);

/**
 * @route GET /api/v1/ai/creative/ab-test/:testId
 * @desc Get A/B test results and analysis
 * @access Private
 */
router.get('/ab-test/:testId',
  authenticate,
  [
    param('testId').isUUID().withMessage('Valid test ID is required')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { testId } = req.params;
      const userId = req.user?.id;

      const abTestingService = await getABTestingService();
      const testResults = await abTestingService.getTestResults(testId);

      if (!testResults) {
        return res.status(404).json({
          success: false,
          error: 'A/B test not found'
        });
      }

      // Verify user owns this test
      if (testResults.userId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }

      res.json({
        success: true,
        data: testResults
      });
    } catch (error) {
      logger.error('Error fetching A/B test results', {
        error: error.message,
        testId: req.params.testId,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        error: 'Failed to fetch A/B test results',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/v1/ai/creative/optimize
 * @desc Optimize creative performance
 * @access Private
 */
router.post('/optimize',
  authenticate,
  optimizeCreativeValidation,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const {
        creativeId,
        performanceData,
        optimizationGoal,
        targetImprovement = 0.25
      } = req.body;

      logger.info('Optimizing creative performance', {
        userId,
        creativeId,
        optimizationGoal,
        targetImprovement
      });

      const creativeOptimizationService = await getCreativeOptimizationService();
      const optimization = await creativeOptimizationService.optimizeCreative(
        creativeId,
        performanceData,
        optimizationGoal,
        targetImprovement
      );

      res.status(201).json({
        success: true,
        data: optimization,
        message: 'Creative optimization completed successfully'
      });
    } catch (error) {
      logger.error('Error optimizing creative', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to optimize creative',
        details: error.message
      });
    }
  }
);

/**
 * @route GET /api/v1/ai/creative/performance/:creativeId
 * @desc Track creative performance metrics
 * @access Private
 */
router.get('/performance/:creativeId',
  authenticate,
  [
    param('creativeId').isUUID().withMessage('Valid creative ID is required'),
    query('timeframe').optional().isIn(['7d', '14d', '30d', '90d']).withMessage('Invalid timeframe')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { creativeId } = req.params;
      const timeframe = req.query.timeframe as string || '30d';
      const userId = req.user?.id;

      const creativeOptimizationService = await getCreativeOptimizationService();
      const performance = await creativeOptimizationService.trackCreativePerformance(
        creativeId,
        timeframe
      );

      if (!performance) {
        return res.status(404).json({
          success: false,
          error: 'Creative performance data not found'
        });
      }

      res.json({
        success: true,
        data: performance
      });
    } catch (error) {
      logger.error('Error fetching creative performance', {
        error: error.message,
        creativeId: req.params.creativeId,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        error: 'Failed to fetch creative performance',
        details: error.message
      });
    }
  }
);

/**
 * @route GET /api/v1/ai/creative/templates
 * @desc Get creative templates by platform and format
 * @access Private
 */
router.get('/templates',
  authenticate,
  [
    query('platform').optional().isString().withMessage('Platform must be a string'),
    query('format').optional().isString().withMessage('Format must be a string'),
    query('industry').optional().isString().withMessage('Industry must be a string')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { platform, format, industry } = req.query;

      const creativeContentService = await getCreativeContentService();
      const templates = await creativeContentService.getCreativeTemplates(
        platform as string,
        format as string,
        industry as string
      );

      res.json({
        success: true,
        data: templates
      });
    } catch (error) {
      logger.error('Error fetching creative templates', {
        error: error.message,
        query: req.query,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        error: 'Failed to fetch creative templates',
        details: error.message
      });
    }
  }
);

/**
 * @route GET /api/v1/ai/creative/brand-voice/:websiteAnalysisId
 * @desc Get brand voice analysis for creative generation
 * @access Private
 */
router.get('/brand-voice/:websiteAnalysisId',
  authenticate,
  [
    param('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { websiteAnalysisId } = req.params;
      const userId = req.user?.id;

      const creativeContentService = await getCreativeContentService();
      const brandVoice = await creativeContentService.getBrandVoiceAnalysis(websiteAnalysisId);

      if (!brandVoice) {
        return res.status(404).json({
          success: false,
          error: 'Brand voice analysis not found'
        });
      }

      res.json({
        success: true,
        data: brandVoice
      });
    } catch (error) {
      logger.error('Error fetching brand voice analysis', {
        error: error.message,
        websiteAnalysisId: req.params.websiteAnalysisId,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        error: 'Failed to fetch brand voice analysis',
        details: error.message
      });
    }
  }
);

/**
 * @route POST /api/v1/ai/creative/batch-generate
 * @desc Generate multiple creative variations in batch
 * @access Private
 */
router.post('/batch-generate',
  authenticate,
  [
    body('websiteAnalysisId').isUUID().withMessage('Valid website analysis ID is required'),
    body('requests').isArray({ min: 1, max: 10 }).withMessage('Must have 1-10 generation requests'),
    body('requests.*.type').isIn(['ad_copy', 'visual']).withMessage('Invalid generation type'),
    body('requests.*.platform').isString().notEmpty().withMessage('Platform is required for each request')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const { websiteAnalysisId, requests } = req.body;

      logger.info('Batch generating creative content', {
        userId,
        websiteAnalysisId,
        requestCount: requests.length
      });

      const creativeContentService = await getCreativeContentService();
      const results = await creativeContentService.batchGenerateCreatives(
        websiteAnalysisId,
        requests
      );

      res.status(201).json({
        success: true,
        data: results,
        message: 'Batch creative generation completed successfully'
      });
    } catch (error) {
      logger.error('Error in batch creative generation', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to generate creative content in batch',
        details: error.message
      });
    }
  }
);

/**
 * @route GET /api/v1/ai/creative/analytics/summary
 * @desc Get creative analytics summary
 * @access Private
 */
router.get('/analytics/summary',
  authenticate,
  [
    query('timeframe').optional().isIn(['7d', '14d', '30d', '90d']).withMessage('Invalid timeframe')
  ],
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const timeframe = req.query.timeframe as string || '30d';

      const creativeOptimizationService = await getCreativeOptimizationService();
      const analytics = await creativeOptimizationService.getCreativeAnalytics(
        userId,
        timeframe
      );

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      logger.error('Error fetching creative analytics', {
        error: error.message,
        userId: req.user?.id,
        query: req.query
      });

      res.status(500).json({
        success: false,
        error: 'Failed to fetch creative analytics',
        details: error.message
      });
    }
  }
);

export default router;
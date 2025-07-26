import { Router } from 'express';
import { authenticate } from '../../../../middleware/auth';
import { handleValidationErrors } from '../../../../middleware/validation';
import { logger } from '../../../../utils/logger';
import { body, param, query } from 'express-validator';

const router = Router();

// Lazy load service to avoid circular dependencies
const getDecisionFlowService = async () => {
  const { UserDecisionFlowService } = await import('../../../../services/ai/decisions/UserDecisionFlowService');
  return new UserDecisionFlowService();
};

// Apply authentication middleware to all routes
router.use(authenticate);

/**
 * Create a new decision flow
 * POST /api/v1/ai/decisions/flows
 */
router.post('/flows',
  [
    body('type')
      .isIn(['campaign_creation', 'optimization', 'troubleshooting', 'exploration'])
      .withMessage('Invalid flow type'),
    body('context')
      .isObject()
      .withMessage('Context must be an object'),
    body('websiteAnalysisId')
      .optional()
      .isUUID()
      .withMessage('Website analysis ID must be a valid UUID')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { type, context, websiteAnalysisId } = req.body;
      const userId = req.user.id;

      logger.info('Creating decision flow', {
        userId,
        type,
        websiteAnalysisId
      });

      const decisionFlowService = await getDecisionFlowService();
      const flow = await decisionFlowService.createDecisionFlow(
        userId,
        type,
        context,
        websiteAnalysisId
      );

      res.status(201).json({
        success: true,
        data: {
          flow,
          currentStep: flow.steps[0] || null
        },
        message: 'Decision flow created successfully'
      });
    } catch (error) {
      logger.error('Error creating decision flow', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to create decision flow',
        details: error.message
      });
    }
  }
);

/**
 * Get decision flow by ID
 * GET /api/v1/ai/decisions/flows/:flowId
 */
router.get('/flows/:flowId',
  [
    param('flowId')
      .isUUID()
      .withMessage('Flow ID must be a valid UUID')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { flowId } = req.params;
      const userId = req.user.id;

      // This would get the flow from database
      // For now, return a mock response
      const flow = {
        id: flowId,
        userId,
        type: 'campaign_creation',
        title: 'Create New Campaign',
        description: 'Let\'s create a high-performing campaign tailored to your goals.',
        currentStepIndex: 0,
        status: 'active',
        progress: {
          completedSteps: 0,
          totalSteps: 5,
          estimatedTimeRemaining: 300,
          confidence: 0.8
        }
      };

      res.json({
        success: true,
        data: { flow },
        message: 'Decision flow retrieved successfully'
      });
    } catch (error) {
      logger.error('Error getting decision flow', {
        error: error.message,
        flowId: req.params.flowId,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        error: 'Failed to get decision flow',
        details: error.message
      });
    }
  }
);

/**
 * Process step response
 * POST /api/v1/ai/decisions/flows/:flowId/steps/:stepId/response
 */
router.post('/flows/:flowId/steps/:stepId/response',
  [
    param('flowId')
      .isUUID()
      .withMessage('Flow ID must be a valid UUID'),
    param('stepId')
      .notEmpty()
      .withMessage('Step ID is required'),
    body('response')
      .notEmpty()
      .withMessage('Response is required')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { flowId, stepId } = req.params;
      const { response } = req.body;
      const userId = req.user.id;

      logger.info('Processing step response', {
        userId,
        flowId,
        stepId,
        responseType: typeof response
      });

      const decisionFlowService = await getDecisionFlowService();
      const result = await decisionFlowService.processStepResponse(
        flowId,
        stepId,
        response
      );

      res.json({
        success: true,
        data: result,
        message: 'Step response processed successfully'
      });
    } catch (error) {
      logger.error('Error processing step response', {
        error: error.message,
        flowId: req.params.flowId,
        stepId: req.params.stepId,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        error: 'Failed to process step response',
        details: error.message
      });
    }
  }
);

/**
 * Get user's decision flows
 * GET /api/v1/ai/decisions/flows
 */
router.get('/flows',
  [
    query('status')
      .optional()
      .isIn(['active', 'completed', 'abandoned', 'paused'])
      .withMessage('Invalid status filter'),
    query('type')
      .optional()
      .isIn(['campaign_creation', 'optimization', 'troubleshooting', 'exploration'])
      .withMessage('Invalid type filter'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('offset')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Offset must be a non-negative integer')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { status, type, limit = 20, offset = 0 } = req.query;

      logger.info('Getting user decision flows', {
        userId,
        filters: { status, type },
        pagination: { limit, offset }
      });

      // This would query the database
      // For now, return mock data
      const flows = [
        {
          id: 'flow_1',
          userId,
          type: 'campaign_creation',
          title: 'Create New Campaign',
          status: 'completed',
          progress: {
            completedSteps: 5,
            totalSteps: 5,
            estimatedTimeRemaining: 0,
            confidence: 0.9
          },
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      res.json({
        success: true,
        data: {
          flows,
          pagination: {
            total: flows.length,
            limit: parseInt(limit as string),
            offset: parseInt(offset as string),
            hasMore: false
          }
        },
        message: 'Decision flows retrieved successfully'
      });
    } catch (error) {
      logger.error('Error getting user decision flows', {
        error: error.message,
        userId: req.user?.id,
        query: req.query
      });

      res.status(500).json({
        success: false,
        error: 'Failed to get decision flows',
        details: error.message
      });
    }
  }
);

/**
 * Update flow status
 * PATCH /api/v1/ai/decisions/flows/:flowId/status
 */
router.patch('/flows/:flowId/status',
  [
    param('flowId')
      .isUUID()
      .withMessage('Flow ID must be a valid UUID'),
    body('status')
      .isIn(['active', 'completed', 'abandoned', 'paused'])
      .withMessage('Invalid status')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { flowId } = req.params;
      const { status } = req.body;
      const userId = req.user.id;

      logger.info('Updating flow status', {
        userId,
        flowId,
        status
      });

      // This would update the database
      // For now, return success response
      res.json({
        success: true,
        data: {
          flowId,
          status,
          updatedAt: new Date()
        },
        message: 'Flow status updated successfully'
      });
    } catch (error) {
      logger.error('Error updating flow status', {
        error: error.message,
        flowId: req.params.flowId,
        userId: req.user?.id
      });

      res.status(500).json({
        success: false,
        error: 'Failed to update flow status',
        details: error.message
      });
    }
  }
);

/**
 * Get user preferences
 * GET /api/v1/ai/decisions/preferences
 */
router.get('/preferences',
  [
    query('category')
      .optional()
      .isIn(['campaign_objectives', 'budget_allocation', 'audience_targeting', 'creative_style', 'platform_preference'])
      .withMessage('Invalid category filter')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { category } = req.query;

      logger.info('Getting user preferences', {
        userId,
        category
      });

      const decisionFlowService = await getDecisionFlowService();
      const preferences = await decisionFlowService.getUserPreferences(userId);
      
      const filteredPreferences = category ?
        preferences.filter(pref => pref.category === category) :
        preferences;

      res.json({
        success: true,
        data: { preferences: filteredPreferences },
        message: 'User preferences retrieved successfully'
      });
    } catch (error) {
      logger.error('Error getting user preferences', {
        error: error.message,
        userId: req.user?.id,
        category
      });

      res.status(500).json({
        success: false,
        error: 'Failed to get user preferences',
        details: error.message
      });
    }
  }
);

/**
 * Submit user feedback
 * POST /api/v1/ai/decisions/feedback
 */
router.post('/feedback',
  [
    body('flowId')
      .isUUID()
      .withMessage('Flow ID must be a valid UUID'),
    body('type')
      .isIn(['rating', 'comment', 'suggestion', 'issue', 'preference'])
      .withMessage('Invalid feedback type'),
    body('content')
      .isObject()
      .withMessage('Content must be an object'),
    body('stepId')
      .optional()
      .notEmpty()
      .withMessage('Step ID cannot be empty'),
    body('recommendationId')
      .optional()
      .isUUID()
      .withMessage('Recommendation ID must be a valid UUID')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { flowId, type, content, stepId, recommendationId } = req.body;

      logger.info('Collecting user feedback', {
        userId,
        flowId,
        type,
        stepId,
        recommendationId
      });

      const decisionFlowService = await getDecisionFlowService();
      const feedback = await decisionFlowService.collectFeedback(
        userId,
        flowId,
        {
          type,
          content,
          stepId,
          recommendationId,
          metadata: {
            context: req.body.context || {},
            source: 'explicit'
          }
        }
      );

      res.status(201).json({
        success: true,
        data: { feedback },
        message: 'Feedback submitted successfully'
      });
    } catch (error) {
      logger.error('Error collecting feedback', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to submit feedback',
        details: error.message
      });
    }
  }
);

/**
 * Get decision analytics
 * GET /api/v1/ai/decisions/analytics
 */
router.get('/analytics',
  [
    query('timeframe')
      .optional()
      .isIn(['7d', '30d', '90d', '1y'])
      .withMessage('Invalid timeframe')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { timeframe = '30d' } = req.query;

      logger.info('Getting decision analytics', {
        userId,
        timeframe
      });

      const decisionFlowService = await getDecisionFlowService();
      const analytics = await decisionFlowService.getDecisionAnalytics(
        userId,
        timeframe as string
      );

      res.json({
        success: true,
        data: { analytics },
        message: 'Decision analytics retrieved successfully'
      });
    } catch (error) {
      logger.error('Error getting decision analytics', {
        error: error.message,
        userId: req.user?.id,
        timeframe
      });

      res.status(500).json({
        success: false,
        error: 'Failed to get decision analytics',
        details: error.message
      });
    }
  }
);

/**
 * Get quick recommendations
 * POST /api/v1/ai/decisions/quick-recommendations
 */
router.post('/quick-recommendations',
  [
    body('goal')
      .notEmpty()
      .withMessage('Goal is required'),
    body('context')
      .optional()
      .isObject()
      .withMessage('Context must be an object'),
    body('websiteAnalysisId')
      .optional()
      .isUUID()
      .withMessage('Website analysis ID must be a valid UUID')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { goal, context = {}, websiteAnalysisId } = req.body;

      logger.info('Getting quick recommendations', {
        userId,
        goal,
        websiteAnalysisId
      });

      // Create a simplified flow for quick recommendations
      const decisionFlowService = await getDecisionFlowService();
      const quickFlow = await decisionFlowService.createDecisionFlow(
        userId,
        'exploration',
        { goal, ...context, quick: true },
        websiteAnalysisId
      );

      // Generate immediate recommendations without full flow
      const recommendations = [
        {
          id: 'quick_rec_1',
          type: 'campaign_objective',
          title: 'Focus on Lead Generation',
          description: 'Based on your goal, we recommend starting with lead generation campaigns.',
          confidence: 0.85,
          priority: 'high',
          implementation: {
            steps: ['Set up lead capture forms', 'Create compelling offers', 'Target relevant audiences'],
            timeline: '1-2 weeks',
            resources: ['Landing page', 'Ad creative', 'Tracking setup']
          }
        },
        {
          id: 'quick_rec_2',
          type: 'budget_allocation',
          title: 'Start with Conservative Budget',
          description: 'Begin with a modest budget to test and optimize before scaling.',
          confidence: 0.75,
          priority: 'medium',
          implementation: {
            steps: ['Set daily budget limits', 'Monitor performance closely', 'Scale successful campaigns'],
            timeline: '1 week',
            resources: ['Budget planning', 'Performance monitoring']
          }
        }
      ];

      res.json({
        success: true,
        data: {
          recommendations,
          flowId: quickFlow.id,
          context: {
            goal,
            generatedAt: new Date(),
            confidence: 0.8
          }
        },
        message: 'Quick recommendations generated successfully'
      });
    } catch (error) {
      logger.error('Error getting quick recommendations', {
        error: error.message,
        userId: req.user?.id,
        body: req.body
      });

      res.status(500).json({
        success: false,
        error: 'Failed to get quick recommendations',
        details: error.message
      });
    }
  }
);

/**
 * Get personalized flow templates
 * GET /api/v1/ai/decisions/templates
 */
router.get('/templates',
  [
    query('type')
      .optional()
      .isIn(['campaign_creation', 'optimization', 'troubleshooting', 'exploration'])
      .withMessage('Invalid template type'),
    query('experience')
      .optional()
      .isIn(['beginner', 'intermediate', 'advanced'])
      .withMessage('Invalid experience level')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { type, experience } = req.query;

      logger.info('Getting flow templates', {
        userId,
        type,
        experience
      });

      // Get user preferences to personalize templates
      const decisionFlowService = await getDecisionFlowService();
      const userPreferences = await decisionFlowService.getUserPreferences(userId);

      // Generate personalized templates
      const templates = [
        {
          id: 'template_campaign_creation',
          type: 'campaign_creation',
          title: 'Create High-Converting Campaign',
          description: 'Step-by-step guide to create campaigns that convert.',
          estimatedTime: 300,
          difficulty: 'intermediate',
          steps: 6,
          categories: ['goal_setting', 'audience_targeting', 'budget_planning', 'creative_strategy'],
          personalized: true,
          matchScore: 0.9
        },
        {
          id: 'template_optimization',
          type: 'optimization',
          title: 'Optimize Campaign Performance',
          description: 'Identify and fix performance issues in your campaigns.',
          estimatedTime: 240,
          difficulty: 'advanced',
          steps: 5,
          categories: ['performance_analysis', 'optimization_opportunities', 'implementation'],
          personalized: false,
          matchScore: 0.7
        }
      ];

      // Filter templates based on query parameters
      let filteredTemplates = templates;
      if (type) {
        filteredTemplates = filteredTemplates.filter(t => t.type === type);
      }
      if (experience) {
        filteredTemplates = filteredTemplates.filter(t => t.difficulty === experience);
      }

      res.json({
        success: true,
        data: {
          templates: filteredTemplates,
          personalization: {
            basedOnPreferences: userPreferences.length > 0,
            preferenceCount: userPreferences.length,
            recommendedType: 'campaign_creation'
          }
        },
        message: 'Flow templates retrieved successfully'
      });
    } catch (error) {
      logger.error('Error getting flow templates', {
        error: error.message,
        userId: req.user?.id,
        query: req.query
      });

      res.status(500).json({
        success: false,
        error: 'Failed to get flow templates',
        details: error.message
      });
    }
  }
);

/**
 * Export user decision data
 * GET /api/v1/ai/decisions/export
 */
router.get('/export',
  [
    query('format')
      .optional()
      .isIn(['json', 'csv'])
      .withMessage('Invalid export format'),
    query('timeframe')
      .optional()
      .isIn(['7d', '30d', '90d', '1y', 'all'])
      .withMessage('Invalid timeframe')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { format = 'json', timeframe = '30d' } = req.query;

      logger.info('Exporting user decision data', {
        userId,
        format,
        timeframe
      });

      // This would generate export data
      const exportData = {
        userId,
        exportedAt: new Date(),
        timeframe,
        data: {
          flows: [],
          preferences: [],
          feedback: [],
          analytics: {}
        }
      };

      if (format === 'json') {
        res.json({
          success: true,
          data: exportData,
          message: 'Decision data exported successfully'
        });
      } else {
        // For CSV format, you would convert to CSV and set appropriate headers
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="decision-data-${userId}-${timeframe}.csv"`);
        res.send('CSV data would be generated here');
      }
    } catch (error) {
      logger.error('Error exporting decision data', {
        error: error.message,
        userId: req.user?.id,
        query: req.query
      });

      res.status(500).json({
        success: false,
        error: 'Failed to export decision data',
        details: error.message
      });
    }
  }
);

export default router;
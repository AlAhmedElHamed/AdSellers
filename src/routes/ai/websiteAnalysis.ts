import { Router, Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { authenticate } from '../../middleware/auth';
import { rateLimit } from 'express-rate-limit';
import { WebsiteAnalysis } from '../../models/ai/WebsiteAnalysis';
import { logger } from '../../utils/logger';

// Lazy load service to avoid circular dependencies
const getWebsiteAnalysisService = async () => {
  const { websiteAnalysisService } = await import('../../services/ai/analysis/WebsiteAnalysisService');
  return websiteAnalysisService;
};

const router = Router();

// Rate limiting for AI operations
const aiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each user to 10 AI requests per windowMs
  message: {
    error: 'Too many AI requests, please try again later.',
    retryAfter: 15 * 60 // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Validation middleware
const validateWebsiteAnalysis = [
  body('url')
    .isURL()
    .withMessage('Valid URL is required')
    .isLength({ max: 2048 })
    .withMessage('URL too long'),
  body('options.includeCompetitorAnalysis')
    .optional()
    .isBoolean()
    .withMessage('includeCompetitorAnalysis must be boolean'),
  body('options.includeKeywordResearch')
    .optional()
    .isBoolean()
    .withMessage('includeKeywordResearch must be boolean'),
  body('options.depth')
    .optional()
    .isIn(['basic', 'comprehensive'])
    .withMessage('depth must be basic or comprehensive'),
];

const validateAnalysisId = [
  param('id')
    .isUUID()
    .withMessage('Valid analysis ID is required'),
];

const validateListQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('status')
    .optional()
    .isIn(['pending', 'completed', 'failed'])
    .withMessage('Invalid status'),
  query('businessType')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Business type too long'),
  query('industry')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Industry too long'),
];

// POST /api/ai/website-analysis
// Analyze a website using AI
router.post(
  '/',
  authenticate,
  aiRateLimit,
  validateWebsiteAnalysis,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { url, options = {} } = req.body;
      const userId = req.user!.id;

      logger.info('Website analysis requested', {
        userId,
        url,
        options
      });

      // Check if user has recent analysis for the same URL
      const recentAnalysis = await WebsiteAnalysis.findOne({
        where: {
          userId,
          url,
          status: 'completed',
          createdAt: {
            [require('sequelize').Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) // 24 hours ago
          }
        },
        order: [['createdAt', 'DESC']]
      });

      if (recentAnalysis) {
        logger.info('Returning cached website analysis', {
          userId,
          url,
          analysisId: recentAnalysis.id
        });

        return res.json({
          success: true,
          data: recentAnalysis,
          cached: true,
          message: 'Recent analysis found, returning cached result'
        });
      }

      // Create pending analysis record
      const analysisRecord = await WebsiteAnalysis.create({
        userId,
        url,
        businessType: 'Unknown',
        industry: 'General',
        targetAudience: { demographics: [], interests: [], behaviors: [] },
        brandVoice: { tone: '', personality: [], values: [] },
        competitiveAdvantages: [],
        marketingOpportunities: { channels: [], strategies: [], keywords: [] },
        contentThemes: [],
        recommendedBudget: { min: 0, max: 0, allocation: { search: 0, social: 0, display: 0 } },
        confidence: 0,
        analysisData: {},
        status: 'pending',
        processingTime: 0,
        aiProvider: 'openai',
        aiModel: 'gpt-4',
        tokensUsed: 0,
        cost: 0
      });

      // Start analysis asynchronously
      setImmediate(async () => {
        try {
          const startTime = Date.now();
          const websiteAnalysisService = await getWebsiteAnalysisService();
          const result = await websiteAnalysisService.analyzeWebsite(url, userId, options);
          const processingTime = Date.now() - startTime;

          await analysisRecord.update({
            businessType: result.businessType,
            industry: result.industry,
            targetAudience: result.targetAudience,
            brandVoice: result.brandVoice,
            competitiveAdvantages: result.competitiveAdvantages,
            marketingOpportunities: result.marketingOpportunities,
            contentThemes: result.contentThemes,
            recommendedBudget: result.recommendedBudget,
            confidence: result.confidence,
            analysisData: result,
            status: 'completed',
            processingTime
          });

          logger.info('Website analysis completed', {
            userId,
            url,
            analysisId: analysisRecord.id,
            processingTime,
            confidence: result.confidence
          });
        } catch (error: any) {
          await analysisRecord.update({
            status: 'failed',
            errorMessage: error.message
          });

          logger.error('Website analysis failed', {
            userId,
            url,
            analysisId: analysisRecord.id,
            error: error.message
          });
        }
      });

      res.status(202).json({
        success: true,
        data: {
          id: analysisRecord.id,
          status: 'pending',
          url,
          estimatedCompletionTime: '30-60 seconds'
        },
        message: 'Website analysis started. Check status using the analysis ID.'
      });

    } catch (error: any) {
      logger.error('Website analysis request failed', {
        userId: req.user?.id,
        error: error.message,
        stack: error.stack
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to start website analysis'
      });
    }
  }
);

// GET /api/ai/website-analysis/:id
// Get specific website analysis by ID
router.get(
  '/:id',
  authenticate,
  validateAnalysisId,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { id } = req.params;
      const userId = req.user!.id;

      const analysis = await WebsiteAnalysis.findOne({
        where: {
          id,
          userId
        }
      });

      if (!analysis) {
        return res.status(404).json({
          error: 'Analysis not found'
        });
      }

      res.json({
        success: true,
        data: analysis
      });

    } catch (error: any) {
      logger.error('Failed to retrieve website analysis', {
        userId: req.user?.id,
        analysisId: req.params.id,
        error: error.message
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to retrieve analysis'
      });
    }
  }
);

// GET /api/ai/website-analysis
// List user's website analyses with pagination and filtering
router.get(
  '/',
  authenticate,
  validateListQuery,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const userId = req.user!.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = (page - 1) * limit;

      // Build where clause
      const where: any = { userId };
      
      if (req.query.status) {
        where.status = req.query.status;
      }
      
      if (req.query.businessType) {
        where.businessType = req.query.businessType;
      }
      
      if (req.query.industry) {
        where.industry = req.query.industry;
      }

      const { count, rows: analyses } = await WebsiteAnalysis.findAndCountAll({
        where,
        limit,
        offset,
        order: [['createdAt', 'DESC']],
        attributes: {
          exclude: ['analysisData'] // Exclude large data field from list view
        }
      });

      const totalPages = Math.ceil(count / limit);

      res.json({
        success: true,
        data: {
          analyses,
          pagination: {
            page,
            limit,
            total: count,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1
          }
        }
      });

    } catch (error: any) {
      logger.error('Failed to list website analyses', {
        userId: req.user?.id,
        error: error.message
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to retrieve analyses'
      });
    }
  }
);

// DELETE /api/ai/website-analysis/:id
// Delete a website analysis
router.delete(
  '/:id',
  authenticate,
  validateAnalysisId,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { id } = req.params;
      const userId = req.user!.id;

      const analysis = await WebsiteAnalysis.findOne({
        where: {
          id,
          userId
        }
      });

      if (!analysis) {
        return res.status(404).json({
          error: 'Analysis not found'
        });
      }

      await analysis.destroy();

      logger.info('Website analysis deleted', {
        userId,
        analysisId: id
      });

      res.json({
        success: true,
        message: 'Analysis deleted successfully'
      });

    } catch (error: any) {
      logger.error('Failed to delete website analysis', {
        userId: req.user?.id,
        analysisId: req.params.id,
        error: error.message
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to delete analysis'
      });
    }
  }
);

// GET /api/ai/website-analysis/:id/recommendations
// Get AI recommendations based on website analysis
router.get(
  '/:id/recommendations',
  authenticate,
  validateAnalysisId,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { id } = req.params;
      const userId = req.user!.id;

      const analysis = await WebsiteAnalysis.findOne({
        where: {
          id,
          userId,
          status: 'completed'
        }
      });

      if (!analysis) {
        return res.status(404).json({
          error: 'Completed analysis not found'
        });
      }

      // Get associated recommendations
      const { AIRecommendation } = require('../../models/ai/AIRecommendation');
      const recommendations = await AIRecommendation.findAll({
        where: {
          websiteAnalysisId: id,
          userId
        },
        order: [['priority', 'DESC'], ['createdAt', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          analysis: {
            id: analysis.id,
            url: analysis.url,
            businessType: analysis.businessType,
            industry: analysis.industry,
            confidence: analysis.confidence
          },
          recommendations
        }
      });

    } catch (error: any) {
      logger.error('Failed to retrieve analysis recommendations', {
        userId: req.user?.id,
        analysisId: req.params.id,
        error: error.message
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to retrieve recommendations'
      });
    }
  }
);

export default router;
import { Router, Request, Response } from 'express';
import { body, query, validationResult } from 'express-validator';
import { authenticate } from '../../middleware/auth';
import { smartRecommendationEngine, RecommendationRequest } from '../../services/ai/intelligence/SmartRecommendationEngine';
import { logger } from '../../utils/logger';
import { enhancedCostManagementService } from '../../services/ai/core/EnhancedCostManagementService';

const router = Router();

// Validation middleware
const validateRecommendationRequest = [
  body('businessInfo.industry').notEmpty().withMessage('Industry is required'),
  body('businessInfo.productType').notEmpty().withMessage('Product type is required'),
  body('businessInfo.targetMarket').notEmpty().withMessage('Target market is required'),
  body('businessInfo.businessModel').notEmpty().withMessage('Business model is required'),
  body('businessInfo.monthlyBudget')
    .isNumeric()
    .isFloat({ min: 100 })
    .withMessage('Monthly budget must be at least $100'),
  body('businessInfo.goals')
    .isArray({ min: 1 })
    .withMessage('At least one goal is required'),
  body('preferences.platforms')
    .isArray({ min: 1 })
    .withMessage('At least one platform is required'),
  body('preferences.adTypes')
    .isArray({ min: 1 })
    .withMessage('At least one ad type is required'),
  body('preferences.riskTolerance')
    .isIn(['low', 'medium', 'high'])
    .withMessage('Risk tolerance must be low, medium, or high'),
  body('preferences.timeframe')
    .isIn(['immediate', 'short', 'medium', 'long'])
    .withMessage('Timeframe must be immediate, short, medium, or long'),
  body('preferences.focusArea')
    .isIn(['awareness', 'consideration', 'conversion', 'retention'])
    .withMessage('Focus area must be awareness, consideration, conversion, or retention'),
  body('analysisDepth')
    .isIn(['quick', 'standard', 'comprehensive'])
    .withMessage('Analysis depth must be quick, standard, or comprehensive')
];

const validateHistoryRequest = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

/**
 * @route POST /api/v1/ai/recommendations/generate
 * @desc Generate smart campaign recommendations
 * @access Private
 */
router.post('/generate', authenticate, validateRecommendationRequest, async (req: Request, res: Response) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const userId = (req as any).user.id;
    
    // Check cost limits before processing
    const canProceed = await enhancedCostManagementService.checkCostLimits(
      userId,
      'smart_recommendations',
      {
        analysisDepth: req.body.analysisDepth,
        includeCompetitor: req.body.includeCompetitorAnalysis,
        includeAudience: req.body.includeAudienceSegmentation,
        includeWebsite: req.body.includeWebsiteAnalysis
      }
    );

    if (!canProceed.allowed) {
      return res.status(429).json({
        success: false,
        message: 'Cost limit exceeded',
        details: canProceed.reason,
        limits: canProceed.limits
      });
    }

    // Prepare recommendation request
    const recommendationRequest: RecommendationRequest = {
      userId,
      businessInfo: {
        website: req.body.businessInfo.website,
        industry: req.body.businessInfo.industry,
        productType: req.body.businessInfo.productType,
        targetMarket: req.body.businessInfo.targetMarket,
        businessModel: req.body.businessInfo.businessModel,
        monthlyBudget: req.body.businessInfo.monthlyBudget,
        goals: req.body.businessInfo.goals,
        currentChallenges: req.body.businessInfo.currentChallenges || []
      },
      currentCampaigns: req.body.currentCampaigns,
      preferences: {
        platforms: req.body.preferences.platforms,
        adTypes: req.body.preferences.adTypes,
        riskTolerance: req.body.preferences.riskTolerance,
        timeframe: req.body.preferences.timeframe,
        focusArea: req.body.preferences.focusArea
      },
      analysisDepth: req.body.analysisDepth,
      includeCompetitorAnalysis: req.body.includeCompetitorAnalysis || false,
      includeAudienceSegmentation: req.body.includeAudienceSegmentation || false,
      includeWebsiteAnalysis: req.body.includeWebsiteAnalysis || false
    };

    logger.info('Generating smart recommendations', {
      userId,
      industry: recommendationRequest.businessInfo.industry,
      budget: recommendationRequest.businessInfo.monthlyBudget,
      analysisDepth: recommendationRequest.analysisDepth
    });

    // Generate recommendations
    const recommendations = await smartRecommendationEngine.generateRecommendations(recommendationRequest);

    // Log successful generation
    logger.info('Smart recommendations generated successfully', {
      userId,
      campaignCount: recommendations.campaigns.length,
      confidence: recommendations.confidence,
      platforms: [...new Set(recommendations.campaigns.map(c => c.platform))]
    });

    res.json({
      success: true,
      message: 'Smart recommendations generated successfully',
      data: {
        recommendations,
        usage: await enhancedCostManagementService.getUserUsage(userId),
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Smart recommendation generation failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate recommendations',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route GET /api/v1/ai/recommendations/history
 * @desc Get user's recommendation history
 * @access Private
 */
router.get('/history', authenticate, validateHistoryRequest, async (req: Request, res: Response) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const userId = (req as any).user.id;
    const limit = parseInt(req.query.limit as string) || 10;

    const history = await smartRecommendationEngine.getRecommendationHistory(userId, limit);

    res.json({
      success: true,
      message: 'Recommendation history retrieved successfully',
      data: {
        history,
        total: history.length,
        limit
      }
    });
  } catch (error) {
    logger.error('Failed to get recommendation history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve recommendation history',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route POST /api/v1/ai/recommendations/quick
 * @desc Generate quick recommendations with minimal input
 * @access Private
 */
router.post('/quick', authenticate, [
  body('industry').notEmpty().withMessage('Industry is required'),
  body('monthlyBudget')
    .isNumeric()
    .isFloat({ min: 100 })
    .withMessage('Monthly budget must be at least $100'),
  body('goal')
    .isIn(['awareness', 'leads', 'sales', 'traffic'])
    .withMessage('Goal must be awareness, leads, sales, or traffic')
], async (req: Request, res: Response) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const userId = (req as any).user.id;
    
    // Check cost limits
    const canProceed = await enhancedCostManagementService.checkCostLimits(
      userId,
      'smart_recommendations',
      { analysisDepth: 'quick' }
    );

    if (!canProceed.allowed) {
      return res.status(429).json({
        success: false,
        message: 'Cost limit exceeded',
        details: canProceed.reason
      });
    }

    // Create simplified recommendation request
    const recommendationRequest: RecommendationRequest = {
      userId,
      businessInfo: {
        industry: req.body.industry,
        productType: req.body.productType || 'General',
        targetMarket: req.body.targetMarket || 'General Market',
        businessModel: req.body.businessModel || 'B2C',
        monthlyBudget: req.body.monthlyBudget,
        goals: [req.body.goal],
        currentChallenges: []
      },
      preferences: {
        platforms: req.body.platforms || ['Facebook', 'Google'],
        adTypes: req.body.adTypes || ['image', 'text'],
        riskTolerance: req.body.riskTolerance || 'medium',
        timeframe: req.body.timeframe || 'short',
        focusArea: req.body.goal === 'awareness' ? 'awareness' : 'conversion'
      },
      analysisDepth: 'quick',
      includeCompetitorAnalysis: false,
      includeAudienceSegmentation: false,
      includeWebsiteAnalysis: false
    };

    const recommendations = await smartRecommendationEngine.generateRecommendations(recommendationRequest);

    // Return simplified response
    res.json({
      success: true,
      message: 'Quick recommendations generated',
      data: {
        campaigns: recommendations.campaigns.slice(0, 2), // Limit to top 2 campaigns
        budgetAllocation: recommendations.budgetAllocation,
        nextSteps: recommendations.nextSteps.immediate,
        summary: recommendations.summary,
        confidence: recommendations.confidence
      }
    });
  } catch (error) {
    logger.error('Quick recommendation generation failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate quick recommendations',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route GET /api/v1/ai/recommendations/templates
 * @desc Get recommendation request templates for different industries
 * @access Private
 */
router.get('/templates', authenticate, async (req: Request, res: Response) => {
  try {
    const templates = {
      ecommerce: {
        businessInfo: {
          industry: 'E-commerce',
          productType: 'Consumer Products',
          targetMarket: 'Online Shoppers',
          businessModel: 'B2C',
          goals: ['sales', 'traffic', 'awareness'],
          currentChallenges: ['competition', 'customer acquisition cost']
        },
        preferences: {
          platforms: ['Facebook', 'Google', 'Instagram'],
          adTypes: ['image', 'video', 'carousel'],
          riskTolerance: 'medium',
          timeframe: 'short',
          focusArea: 'conversion'
        },
        analysisDepth: 'standard',
        includeCompetitorAnalysis: true,
        includeAudienceSegmentation: true,
        includeWebsiteAnalysis: true
      },
      saas: {
        businessInfo: {
          industry: 'Software/SaaS',
          productType: 'Software Solution',
          targetMarket: 'Business Professionals',
          businessModel: 'B2B',
          goals: ['leads', 'trials', 'awareness'],
          currentChallenges: ['lead quality', 'conversion rates']
        },
        preferences: {
          platforms: ['LinkedIn', 'Google', 'Facebook'],
          adTypes: ['text', 'video', 'lead_form'],
          riskTolerance: 'medium',
          timeframe: 'medium',
          focusArea: 'consideration'
        },
        analysisDepth: 'comprehensive',
        includeCompetitorAnalysis: true,
        includeAudienceSegmentation: true,
        includeWebsiteAnalysis: true
      },
      local_business: {
        businessInfo: {
          industry: 'Local Services',
          productType: 'Professional Services',
          targetMarket: 'Local Community',
          businessModel: 'B2C',
          goals: ['leads', 'awareness', 'calls'],
          currentChallenges: ['local competition', 'online presence']
        },
        preferences: {
          platforms: ['Google', 'Facebook'],
          adTypes: ['text', 'image', 'call'],
          riskTolerance: 'low',
          timeframe: 'immediate',
          focusArea: 'conversion'
        },
        analysisDepth: 'standard',
        includeCompetitorAnalysis: true,
        includeAudienceSegmentation: false,
        includeWebsiteAnalysis: true
      },
      startup: {
        businessInfo: {
          industry: 'Technology',
          productType: 'Innovative Solution',
          targetMarket: 'Early Adopters',
          businessModel: 'B2C',
          goals: ['awareness', 'engagement', 'validation'],
          currentChallenges: ['market education', 'budget constraints']
        },
        preferences: {
          platforms: ['Facebook', 'Instagram', 'TikTok'],
          adTypes: ['video', 'image', 'story'],
          riskTolerance: 'high',
          timeframe: 'long',
          focusArea: 'awareness'
        },
        analysisDepth: 'comprehensive',
        includeCompetitorAnalysis: true,
        includeAudienceSegmentation: true,
        includeWebsiteAnalysis: false
      }
    };

    res.json({
      success: true,
      message: 'Recommendation templates retrieved successfully',
      data: {
        templates,
        industries: Object.keys(templates),
        description: 'Pre-configured templates for common business types'
      }
    });
  } catch (error) {
    logger.error('Failed to get recommendation templates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve templates',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route DELETE /api/v1/ai/recommendations/cache
 * @desc Clear recommendation cache (admin only)
 * @access Private
 */
router.delete('/cache', authenticate, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    
    // Check if user has admin privileges (you may want to implement proper role checking)
    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    smartRecommendationEngine.clearCache();

    res.json({
      success: true,
      message: 'Recommendation cache cleared successfully'
    });
  } catch (error) {
    logger.error('Failed to clear recommendation cache:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear cache',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route GET /api/v1/ai/recommendations/status
 * @desc Get recommendation service status and statistics
 * @access Private
 */
router.get('/status', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const userUsage = await enhancedCostManagementService.getUserUsage(userId);
    const recentHistory = await smartRecommendationEngine.getRecommendationHistory(userId, 5);

    res.json({
      success: true,
      message: 'Recommendation service status retrieved',
      data: {
        service: {
          status: 'operational',
          version: '1.0.0',
          features: {
            multiProviderAI: true,
            competitorAnalysis: true,
            audienceSegmentation: true,
            websiteAnalysis: true,
            smartRecommendations: true
          }
        },
        userStats: {
          totalRecommendations: recentHistory.length,
          lastGenerated: recentHistory[0]?.date || null,
          averageConfidence: recentHistory.length > 0 
            ? recentHistory.reduce((sum, h) => sum + h.confidence, 0) / recentHistory.length 
            : 0,
          totalBudgetAnalyzed: recentHistory.reduce((sum, h) => sum + h.totalBudget, 0)
        },
        usage: userUsage,
        limits: {
          dailyRecommendations: 10,
          monthlyRecommendations: 100,
          maxBudgetPerRecommendation: 100000
        }
      }
    });
  } catch (error) {
    logger.error('Failed to get recommendation status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

export default router;
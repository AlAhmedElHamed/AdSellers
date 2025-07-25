import { Response } from 'express';
import { AuthenticatedRequest } from '../types/auth';
import { aiServiceManager } from '../services/ai/AIServiceManager';
import { logger } from '../utils/logger';
import { performanceOptimizationService } from '../services/PerformanceOptimizationService';
import { z } from 'zod';

// Validation schemas
const analyzeWebsiteSchema = z.object({
  url: z.string().url('Invalid URL format'),
  options: z.object({
    includeBusinessClassification: z.boolean().optional(),
    includeBrandVoice: z.boolean().optional(),
    includeCompetitorAnalysis: z.boolean().optional(),
    includeCampaignRecommendations: z.boolean().optional(),
    saveToDatabase: z.boolean().optional().default(true)
  }).optional().default({})
});

const quickAnalyzeSchema = z.object({
  url: z.string().url('Invalid URL format')
});

const testAccessSchema = z.object({
  url: z.string().url('Invalid URL format')
});

/**
 * Analyze website with comprehensive AI analysis
 */
export const analyzeWebsite = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Validate request body
    const validation = analyzeWebsiteSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: validation.error.errors
      });
    }

    const { url, options } = validation.data;
    const userId = req.user?.id;

    logger.info('Website analysis request received', {
      url,
      userId,
      options
    });

    // Check cache first for comprehensive analysis
    const cacheInput = { url, options, userId };
    const cachedResult = await performanceOptimizationService.getCachedAIResponse(
      'website-analysis',
      cacheInput
    );

    if (cachedResult) {
      logger.info('Serving cached website analysis', { url, userId });
      return res.json({
        success: true,
        data: cachedResult,
        cached: true
      });
    }

    // Perform analysis
    const result = await aiServiceManager.analyzeWebsite(url, {
      ...options,
      userId,
      saveToDatabase: options.saveToDatabase
    });

    // Cache the result for 1 hour (comprehensive analysis is expensive)
    await performanceOptimizationService.cacheAIResponse(
      'website-analysis',
      cacheInput,
      result,
      3600 // 1 hour
    );

    // Return result
    res.json({
      success: true,
      data: result,
      cached: false
    });

  } catch (error: any) {
    logger.error('Website analysis failed:', {
      error: error.message,
      stack: error.stack,
      url: req.body?.url,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Website analysis failed',
      message: error.message
    });
  }
};

/**
 * Quick website analysis (content extraction only)
 */
export const quickAnalyze = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Validate request body
    const validation = quickAnalyzeSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: validation.error.errors
      });
    }

    const { url } = validation.data;
    const userId = req.user?.id;

    logger.info('Quick analysis request received', {
      url,
      userId
    });

    // Check cache first for quick analysis
    const cacheInput = { url };
    const cachedResult = await performanceOptimizationService.getCachedAIResponse(
      'quick-analysis',
      cacheInput
    );

    if (cachedResult) {
      logger.info('Serving cached quick analysis', { url, userId });
      return res.json({
        success: true,
        data: cachedResult,
        cached: true
      });
    }

    // Perform quick analysis
    const result = await aiServiceManager.quickAnalyze(url);

    // Check if analysis failed
    if ('error' in result) {
      return res.status(400).json({
        success: false,
        error: 'Website analysis failed',
        details: {
          code: result.code,
          message: result.error,
          url: result.url
        }
      });
    }

    // Cache the successful result for 30 minutes (quick analysis is less expensive)
    await performanceOptimizationService.cacheAIResponse(
      'quick-analysis',
      cacheInput,
      result,
      1800 // 30 minutes
    );

    // Return successful result
    res.json({
      success: true,
      data: result,
      cached: false
    });

  } catch (error: any) {
    logger.error('Quick analysis failed:', {
      error: error.message,
      stack: error.stack,
      url: req.body?.url,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Quick analysis failed',
      message: error.message
    });
  }
};

/**
 * Test website accessibility
 */
export const testWebsiteAccess = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Validate request body
    const validation = testAccessSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: validation.error.errors
      });
    }

    const { url } = validation.data;
    const userId = req.user?.id;

    logger.info('Website access test request received', {
      url,
      userId
    });

    // Test website access
    const result = await aiServiceManager.testWebsiteAccess(url);

    res.json({
      success: true,
      data: result
    });

  } catch (error: any) {
    logger.error('Website access test failed:', {
      error: error.message,
      stack: error.stack,
      url: req.body?.url,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Website access test failed',
      message: error.message
    });
  }
};

/**
 * Get analysis by ID
 */
export const getAnalysisById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { analysisId } = req.params;
    const userId = req.user?.id;

    if (!analysisId) {
      return res.status(400).json({
        success: false,
        error: 'Analysis ID is required'
      });
    }

    logger.info('Get analysis request received', {
      analysisId,
      userId
    });

    // Get analysis (with user restriction if not admin)
    const result = await aiServiceManager.getAnalysisById(
      analysisId,
      req.user?.userRoles?.some(ur => ur.role.name === 'admin') ? undefined : userId
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        error: 'Analysis not found'
      });
    }

    res.json({
      success: true,
      data: result
    });

  } catch (error: any) {
    logger.error('Get analysis failed:', {
      error: error.message,
      stack: error.stack,
      analysisId: req.params.analysisId,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get analysis',
      message: error.message
    });
  }
};

/**
 * Get user's analysis history
 */
export const getAnalysisHistory = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = parseInt(req.query.offset as string) || 0;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    // Validate pagination parameters
    if (limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        error: 'Limit must be between 1 and 100'
      });
    }

    if (offset < 0) {
      return res.status(400).json({
        success: false,
        error: 'Offset must be non-negative'
      });
    }

    logger.info('Get analysis history request received', {
      userId,
      limit,
      offset
    });

    // Get user's analysis history
    const results = await aiServiceManager.getUserAnalysisHistory(
      userId,
      limit,
      offset
    );

    res.json({
      success: true,
      data: {
        analyses: results,
        pagination: {
          limit,
          offset,
          count: results.length
        }
      }
    });

  } catch (error: any) {
    logger.error('Get analysis history failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get analysis history',
      message: error.message
    });
  }
};

/**
 * Get AI service health status
 */
export const getServiceHealth = async (req: AuthenticatedRequest, res: Response) => {
  try {
    logger.info('Service health check request received', {
      userId: req.user?.id
    });

    // Get service health status
    const health = await aiServiceManager.getServiceHealth();

    res.json({
      success: true,
      data: health
    });

  } catch (error: any) {
    logger.error('Service health check failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Service health check failed',
      message: error.message
    });
  }
};

/**
 * Generate campaign recommendations using OpenAI (alternative endpoint)
 */
export const generateOpenAIRecommendations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { websiteContent, businessContext } = req.body;
    const userId = req.user?.id;

    if (!websiteContent) {
      return res.status(400).json({
        success: false,
        error: 'Website content is required'
      });
    }

    logger.info('OpenAI recommendations request received', {
      url: websiteContent.url,
      userId
    });

    // Generate recommendations using OpenAI
    const recommendations = await aiServiceManager.generateOpenAICampaignRecommendations(
      websiteContent,
      businessContext
    );

    res.json({
      success: true,
      data: recommendations
    });

  } catch (error: any) {
    logger.error('OpenAI recommendations failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate OpenAI recommendations',
      message: error.message
    });
  }
};

/**
 * Analyze website content using OpenAI (alternative endpoint)
 */
export const analyzeWithOpenAI = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { websiteContent } = req.body;
    const userId = req.user?.id;

    if (!websiteContent) {
      return res.status(400).json({
        success: false,
        error: 'Website content is required'
      });
    }

    logger.info('OpenAI analysis request received', {
      url: websiteContent.url,
      userId
    });

    // Analyze using OpenAI
    const analysis = await aiServiceManager.analyzeWebsiteContentWithOpenAI(
      websiteContent
    );

    res.json({
      success: true,
      data: analysis
    });

  } catch (error: any) {
    logger.error('OpenAI analysis failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to analyze with OpenAI',
      message: error.message
    });
  }
};

/**
 * Initialize AI services (admin only)
 */
export const initializeServices = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Check if user is admin
    if (!req.user?.userRoles?.some(ur => ur.role.name === 'admin')) {
      return res.status(403).json({
        success: false,
        error: 'Admin access required'
      });
    }

    logger.info('AI services initialization request received', {
      userId: req.user?.id
    });

    // Initialize AI services
    await aiServiceManager.initialize();

    res.json({
      success: true,
      message: 'AI services initialized successfully'
    });

  } catch (error: any) {
    logger.error('AI services initialization failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to initialize AI services',
      message: error.message
    });
  }
};

/**
 * ALPHA PHASE: Perform advanced content analysis
 */
export const performAdvancedContentAnalysis = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { websiteContent } = req.body;
    const userId = req.user?.id;

    if (!websiteContent) {
      return res.status(400).json({
        success: false,
        error: 'Website content is required'
      });
    }

    logger.info('Advanced content analysis request received', {
      url: websiteContent.url,
      userId
    });

    const analysis = await aiServiceManager.performAdvancedContentAnalysis(websiteContent);

    res.json({
      success: true,
      data: analysis
    });

  } catch (error: any) {
    logger.error('Advanced content analysis failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to perform advanced content analysis',
      message: error.message
    });
  }
};

/**
 * ALPHA PHASE: Research competitors
 */
export const researchCompetitors = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { websiteContent, maxCompetitors = 5 } = req.body;
    const userId = req.user?.id;

    if (!websiteContent) {
      return res.status(400).json({
        success: false,
        error: 'Website content is required'
      });
    }

    logger.info('Competitor research request received', {
      url: websiteContent.url,
      maxCompetitors,
      userId
    });

    const analysis = await aiServiceManager.researchCompetitors(websiteContent, maxCompetitors);

    res.json({
      success: true,
      data: analysis
    });

  } catch (error: any) {
    logger.error('Competitor research failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to research competitors',
      message: error.message
    });
  }
};

/**
 * ALPHA PHASE: Get industry benchmark data
 */
export const getIndustryBenchmark = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { industry, businessType } = req.body;
    const userId = req.user?.id;

    if (!industry || !businessType) {
      return res.status(400).json({
        success: false,
        error: 'Industry and business type are required'
      });
    }

    logger.info('Industry benchmark request received', {
      industry,
      businessType,
      userId
    });

    const benchmark = await aiServiceManager.getIndustryBenchmark(industry, businessType);

    res.json({
      success: true,
      data: benchmark
    });

  } catch (error: any) {
    logger.error('Industry benchmark failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get industry benchmark',
      message: error.message
    });
  }
};

/**
 * ALPHA PHASE: Generate smart recommendations
 */
export const generateSmartRecommendations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { context } = req.body;
    const userId = req.user?.id;

    if (!context || !context.websiteContent) {
      return res.status(400).json({
        success: false,
        error: 'Recommendation context with website content is required'
      });
    }

    logger.info('Smart recommendations request received', {
      url: context.websiteContent.url,
      primaryGoal: context.businessGoals?.primary,
      userId
    });

    const recommendations = await aiServiceManager.generateSmartRecommendations(context);

    res.json({
      success: true,
      data: recommendations
    });

  } catch (error: any) {
    logger.error('Smart recommendations failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate smart recommendations',
      message: error.message
    });
  }
};

/**
 * ALPHA PHASE: Process AI request through multi-provider system
 */
export const processAIRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { request } = req.body;
    const userId = req.user?.id;

    if (!request || !request.task) {
      return res.status(400).json({
        success: false,
        error: 'AI request with task is required'
      });
    }

    logger.info('AI request processing received', {
      task: request.task,
      priority: request.priority,
      userId
    });

    const response = await aiServiceManager.processAIRequest(request);

    res.json({
      success: true,
      data: response
    });

  } catch (error: any) {
    logger.error('AI request processing failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to process AI request',
      message: error.message
    });
  }
};

/**
 * ALPHA PHASE: Get AI usage statistics
 */
export const getAIUsageStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    logger.info('AI usage stats request received', { userId });

    const stats = aiServiceManager.getAIUsageStats();

    res.json({
      success: true,
      data: stats
    });

  } catch (error: any) {
    logger.error('AI usage stats failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get AI usage stats',
      message: error.message
    });
  }
};

/**
 * ALPHA PHASE: Get AI provider status
 */
export const getAIProviderStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    logger.info('AI provider status request received', { userId });

    const status = aiServiceManager.getAIProviderStatus();

    res.json({
      success: true,
      data: status
    });

  } catch (error: any) {
    logger.error('AI provider status failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get AI provider status',
      message: error.message
    });
  }
};

// ============================================================================
// BETA PHASE: AI Content Generation
// ============================================================================

/**
 * BETA PHASE: Generate ad copy variations
 */
export const generateAdCopy = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { request } = req.body;
    const userId = req.user?.id;

    if (!request || !request.productName || !request.targetAudience || !request.platform) {
      return res.status(400).json({
        success: false,
        error: 'Product name, target audience, and platform are required'
      });
    }

    logger.info('Ad copy generation request received', {
      productName: request.productName,
      platform: request.platform,
      targetAudience: request.targetAudience,
      userId
    });

    const result = await aiServiceManager.generateAdCopy(request);

    res.json({
      success: true,
      data: result
    });

  } catch (error: any) {
    logger.error('Ad copy generation failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate ad copy',
      message: error.message
    });
  }
};

/**
 * BETA PHASE: Generate creative asset suggestions
 */
export const generateCreativeAssetSuggestions = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { request } = req.body;
    const userId = req.user?.id;

    if (!request || !request.campaignType || !request.targetAudience) {
      return res.status(400).json({
        success: false,
        error: 'Campaign type and target audience are required'
      });
    }

    logger.info('Creative asset suggestions request received', {
      campaignType: request.campaignType,
      targetAudience: request.targetAudience,
      userId
    });

    const suggestions = await aiServiceManager.generateCreativeAssetSuggestions(request);

    res.json({
      success: true,
      data: suggestions
    });

  } catch (error: any) {
    logger.error('Creative asset suggestions failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate creative asset suggestions',
      message: error.message
    });
  }
};

/**
 * BETA PHASE: Optimize ad copy for specific audience
 */
export const optimizeAdCopyForAudience = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { request } = req.body;
    const userId = req.user?.id;

    if (!request || !request.originalCopy || !request.targetAudience) {
      return res.status(400).json({
        success: false,
        error: 'Original copy and target audience are required'
      });
    }

    logger.info('Ad copy optimization request received', {
      targetAudience: request.targetAudience,
      platform: request.platform,
      userId
    });

    const optimizedCopy = await aiServiceManager.optimizeAdCopyForAudience(request);

    res.json({
      success: true,
      data: optimizedCopy
    });

  } catch (error: any) {
    logger.error('Ad copy optimization failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to optimize ad copy',
      message: error.message
    });
  }
};

/**
 * BETA PHASE: Generate personalized content
 */
export const generatePersonalizedContent = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { request } = req.body;
    const userId = req.user?.id;

    if (!request || !request.contentType || !request.userProfile) {
      return res.status(400).json({
        success: false,
        error: 'Content type and user profile are required'
      });
    }

    logger.info('Personalized content generation request received', {
      contentType: request.contentType,
      userId
    });

    const personalizedContent = await aiServiceManager.generatePersonalizedContent(request);

    res.json({
      success: true,
      data: personalizedContent
    });

  } catch (error: any) {
    logger.error('Personalized content generation failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate personalized content',
      message: error.message
    });
  }
};

// ============================================================================
// BETA.2 PHASE: Performance Analytics & Learning
// ============================================================================

/**
 * BETA.2: Analyze campaign performance with AI insights
 */
export const analyzePerformance = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { campaignData } = req.body;
    const userId = req.user?.id;

    if (!campaignData || !Array.isArray(campaignData) || campaignData.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Campaign data array is required'
      });
    }

    logger.info('Performance analysis request received', {
      campaignCount: campaignData.length,
      userId
    });

    const analysis = await aiServiceManager.analyzePerformance(campaignData);

    res.json({
      success: true,
      data: analysis
    });

  } catch (error: any) {
    logger.error('Performance analysis failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to analyze performance',
      message: error.message
    });
  }
};

/**
 * BETA.2: Generate predictive performance models
 */
export const generatePredictiveModel = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { campaignData } = req.body;
    const userId = req.user?.id;

    if (!campaignData || !Array.isArray(campaignData) || campaignData.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Campaign data array is required'
      });
    }

    logger.info('Predictive model generation request received', {
      campaignCount: campaignData.length,
      userId
    });

    const predictions = await aiServiceManager.generatePredictiveModel(campaignData);

    res.json({
      success: true,
      data: predictions
    });

  } catch (error: any) {
    logger.error('Predictive model generation failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate predictive model',
      message: error.message
    });
  }
};

/**
 * BETA.2: Generate optimization recommendations
 */
export const generateOptimizationRecommendations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { campaignData } = req.body;
    const userId = req.user?.id;

    if (!campaignData || !Array.isArray(campaignData) || campaignData.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Campaign data array is required'
      });
    }

    logger.info('Optimization recommendations request received', {
      campaignCount: campaignData.length,
      userId
    });

    const recommendations = await aiServiceManager.generateOptimizationRecommendations(campaignData);

    res.json({
      success: true,
      data: recommendations
    });

  } catch (error: any) {
    logger.error('Optimization recommendations failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate optimization recommendations',
      message: error.message
    });
  }
};

/**
 * BETA.2: Predict ROI for different scenarios
 */
export const predictROI = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { campaignData, budgetScenarios } = req.body;
    const userId = req.user?.id;

    if (!campaignData || !Array.isArray(campaignData) || campaignData.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Campaign data array is required'
      });
    }

    if (!budgetScenarios || !Array.isArray(budgetScenarios) || budgetScenarios.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Budget scenarios array is required'
      });
    }

    logger.info('ROI prediction request received', {
      campaignCount: campaignData.length,
      scenarioCount: budgetScenarios.length,
      userId
    });

    const roiPrediction = await aiServiceManager.predictROI(campaignData, budgetScenarios);

    res.json({
      success: true,
      data: roiPrediction
    });

  } catch (error: any) {
    logger.error('ROI prediction failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to predict ROI',
      message: error.message
    });
  }
};

// ============================================================================
// BETA.2 PHASE: Continuous Learning System Controllers
// ============================================================================

/**
 * BETA.2: Collect performance feedback for continuous learning
 */
export const collectPerformanceFeedback = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { campaignId, actualPerformance, predictedPerformance } = req.body;
    const userId = req.user?.id;

    if (!campaignId || !actualPerformance || !predictedPerformance) {
      return res.status(400).json({
        success: false,
        error: 'Campaign ID, actual performance, and predicted performance are required'
      });
    }

    logger.info('Performance feedback collection request received', {
      campaignId,
      userId
    });

    const feedback = await aiServiceManager.collectPerformanceFeedback(
      campaignId,
      userId!,
      actualPerformance,
      predictedPerformance
    );

    res.json({
      success: true,
      data: feedback
    });

  } catch (error: any) {
    logger.error('Performance feedback collection failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to collect performance feedback',
      message: error.message
    });
  }
};

/**
 * BETA.2: Process feedback pipeline for model improvements
 */
export const processFeedbackPipeline = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    logger.info('Feedback pipeline processing request received', { userId });

    await aiServiceManager.processFeedbackPipeline();

    res.json({
      success: true,
      message: 'Feedback pipeline processed successfully'
    });

  } catch (error: any) {
    logger.error('Feedback pipeline processing failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to process feedback pipeline',
      message: error.message
    });
  }
};

/**
 * BETA.2: Track user behavior patterns
 */
export const trackUserBehavior = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { behaviorType, behaviorData } = req.body;
    const userId = req.user?.id;

    if (!behaviorType || !behaviorData) {
      return res.status(400).json({
        success: false,
        error: 'Behavior type and behavior data are required'
      });
    }

    logger.info('User behavior tracking request received', {
      behaviorType,
      userId
    });

    const behaviorPattern = await aiServiceManager.trackUserBehavior(
      userId!,
      behaviorType,
      behaviorData
    );

    res.json({
      success: true,
      data: behaviorPattern
    });

  } catch (error: any) {
    logger.error('User behavior tracking failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to track user behavior',
      message: error.message
    });
  }
};

/**
 * BETA.2: Generate personalized recommendations based on behavior
 */
export const generatePersonalizedRecommendations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    logger.info('Personalized recommendations request received', { userId });

    const recommendations = await aiServiceManager.generatePersonalizedRecommendations(userId!);

    res.json({
      success: true,
      data: recommendations
    });

  } catch (error: any) {
    logger.error('Personalized recommendations generation failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate personalized recommendations',
      message: error.message
    });
  }
};

/**
 * BETA.2: Monitor industry trends for adaptation
 */
export const monitorIndustryTrends = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    logger.info('Industry trends monitoring request received', { userId });

    const trends = await aiServiceManager.monitorIndustryTrends();

    res.json({
      success: true,
      data: trends
    });

  } catch (error: any) {
    logger.error('Industry trends monitoring failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to monitor industry trends',
      message: error.message
    });
  }
};

/**
 * BETA.2: Adapt to seasonal patterns
 */
export const adaptToSeasonalPatterns = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { industry, timeframe } = req.body;
    const userId = req.user?.id;

    if (!industry || !timeframe) {
      return res.status(400).json({
        success: false,
        error: 'Industry and timeframe are required'
      });
    }

    logger.info('Seasonal adaptation request received', {
      industry,
      timeframe,
      userId
    });

    const adaptation = await aiServiceManager.adaptToSeasonalPatterns(industry, timeframe);

    res.json({
      success: true,
      data: adaptation
    });

  } catch (error: any) {
    logger.error('Seasonal adaptation failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to adapt to seasonal patterns',
      message: error.message
    });
  }
};

/**
 * BETA.2: Aggregate anonymized cross-client data
 */
export const aggregateAnonymizedData = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    logger.info('Cross-client data aggregation request received', { userId });

    const insights = await aiServiceManager.aggregateAnonymizedData();

    res.json({
      success: true,
      data: insights
    });

  } catch (error: any) {
    logger.error('Cross-client data aggregation failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to aggregate cross-client data',
      message: error.message
    });
  }
};

/**
 * BETA.2: Generate collective intelligence recommendations
 */
export const generateCollectiveIntelligence = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { industry, campaignType } = req.body;
    const userId = req.user?.id;

    if (!industry || !campaignType) {
      return res.status(400).json({
        success: false,
        error: 'Industry and campaign type are required'
      });
    }

    logger.info('Collective intelligence request received', {
      industry,
      campaignType,
      userId
    });

    const intelligence = await aiServiceManager.generateCollectiveIntelligence(industry, campaignType);

    res.json({
      success: true,
      data: intelligence
    });

  } catch (error: any) {
    logger.error('Collective intelligence generation failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate collective intelligence',
      message: error.message
    });
  }
};

// ALPHA.2 PHASE - Smart Decision Wizards

/**
 * ALPHA.2: Edit campaign plan with AI assistance
 */
export const editCampaignPlan = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { originalPlan, modifications, preferences } = req.body;
    const userId = req.user?.id;

    if (!originalPlan || !modifications) {
      return res.status(400).json({
        success: false,
        error: 'Original plan and modifications are required'
      });
    }

    logger.info('Edit campaign plan request received', {
      userId,
      planId: originalPlan.id,
      modificationsCount: Object.keys(modifications).length
    });

    const editedPlan = await aiServiceManager.editCampaignPlan(originalPlan, modifications, preferences);

    res.json({
      success: true,
      data: editedPlan
    });

  } catch (error: any) {
    logger.error('Campaign plan editing failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to edit campaign plan',
      message: error.message
    });
  }
};

/**
 * ALPHA.2: Generate alternative campaign strategies
 */
export const generateAlternativeStrategies = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { originalPlan, preferences, marketData, competitorAnalysis } = req.body;
    const userId = req.user?.id;

    if (!originalPlan || !preferences) {
      return res.status(400).json({
        success: false,
        error: 'Original plan and preferences are required'
      });
    }

    logger.info('Generate alternative strategies request received', {
      userId,
      planId: originalPlan.id,
      primaryPriority: preferences.primaryPriority,
      riskTolerance: preferences.riskTolerance,
      includeMarketData: marketData,
      includeCompetitorAnalysis: competitorAnalysis
    });

    // Check cache first for alternative strategies
    const cacheInput = { originalPlan, preferences, marketData, competitorAnalysis, userId };
    const cachedResult = await performanceOptimizationService.getCachedAIResponse(
      'alternative-strategies',
      cacheInput
    );

    if (cachedResult) {
      logger.info('Serving cached alternative strategies', { userId, planId: originalPlan.id });
      return res.json({
        success: true,
        data: cachedResult,
        cached: true
      });
    }

    const strategies = await aiServiceManager.generateAlternativeStrategies({
      originalPlan,
      preferences,
      marketData: marketData || false,
      competitorAnalysis: competitorAnalysis || false
    });

    // Cache the result for 2 hours (strategy generation is expensive)
    await performanceOptimizationService.cacheAIResponse(
      'alternative-strategies',
      cacheInput,
      strategies,
      7200 // 2 hours
    );

    res.json({
      success: true,
      data: strategies,
      cached: false
    });

  } catch (error: any) {
    logger.error('Alternative strategies generation failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate alternative strategies',
      message: error.message
    });
  }
};

/**
 * ALPHA.2: Export strategy comparison data
 */
export const exportStrategyComparison = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { strategies, preferences, originalPlan } = req.body;
    const userId = req.user?.id;

    if (!strategies || !Array.isArray(strategies) || strategies.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Strategies array is required and must not be empty'
      });
    }

    logger.info('Export strategy comparison request received', {
      userId,
      strategiesCount: strategies.length,
      originalPlanId: originalPlan?.id
    });

    const exportData = await aiServiceManager.exportStrategyComparison({
      strategies,
      preferences,
      originalPlan,
      userId
    });

    res.json({
      success: true,
      data: exportData
    });

  } catch (error: any) {
    logger.error('Strategy comparison export failed:', {
      error: error.message,
      stack: error.stack,
      userId: req.user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to export strategy comparison',
      message: error.message
    });
  }
};

// Export all controller functions
export default {
  analyzeWebsite,
  quickAnalyze,
  testWebsiteAccess,
  getAnalysisById,
  getAnalysisHistory,
  getServiceHealth,
  generateOpenAIRecommendations,
  analyzeWithOpenAI,
  initializeServices,
  // ALPHA Phase endpoints
  performAdvancedContentAnalysis,
  researchCompetitors,
  getIndustryBenchmark,
  generateSmartRecommendations,
  processAIRequest,
  getAIUsageStats,
  getAIProviderStatus,
  // ALPHA.2 Phase endpoints - Smart Decision Wizards
  editCampaignPlan,
  generateAlternativeStrategies,
  exportStrategyComparison,
  // BETA Phase endpoints
  generateAdCopy,
  generateCreativeAssetSuggestions,
  optimizeAdCopyForAudience,
  generatePersonalizedContent,
  // BETA.2 Phase endpoints
  analyzePerformance,
  generatePredictiveModel,
  generateOptimizationRecommendations,
  predictROI,
  // BETA.2 Continuous Learning endpoints
  collectPerformanceFeedback,
  processFeedbackPipeline,
  trackUserBehavior,
  generatePersonalizedRecommendations,
  monitorIndustryTrends,
  adaptToSeasonalPatterns,
  aggregateAnonymizedData,
  generateCollectiveIntelligence
};
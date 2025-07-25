import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { rateLimit } from 'express-rate-limit';
import { trackAIUsage, checkBudgetLimits, requireTier } from '../middleware/usageTracking';
import aiController from '../controllers/aiController';
const {
  analyzeWebsite,
  quickAnalyze,
  testWebsiteAccess,
  getAnalysisById,
  getAnalysisHistory,
  getServiceHealth,
  generateOpenAIRecommendations,
  analyzeWithOpenAI,
  initializeServices,
  performAdvancedContentAnalysis,
  researchCompetitors,
  getIndustryBenchmark,
  generateSmartRecommendations,
  processAIRequest,
  getAIUsageStats,
  getAIProviderStatus,
  // ALPHA.2 Phase methods - Smart Decision Wizards
  editCampaignPlan,
  generateAlternativeStrategies,
  exportStrategyComparison,
  // BETA Phase methods
  generateAdCopy,
  generateCreativeAssetSuggestions,
  optimizeAdCopyForAudience,
  generatePersonalizedContent,
  // BETA.2 Phase methods
  analyzePerformance,
  generatePredictiveModel,
  generateOptimizationRecommendations,
  predictROI,
  // BETA.2 Continuous Learning methods
  collectPerformanceFeedback,
  processFeedbackPipeline,
  trackUserBehavior,
  generatePersonalizedRecommendations,
  monitorIndustryTrends,
  adaptToSeasonalPatterns,
  aggregateAnonymizedData,
  generateCollectiveIntelligence
} = aiController;

const router = Router();

// Apply authentication and budget checks to all AI routes
router.use(authenticate as any);
router.use(checkBudgetLimits('ai-services') as any);

// Rate limiting for AI endpoints
const aiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: {
    success: false,
    error: 'Too many AI analysis requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Stricter rate limiting for comprehensive analysis
const comprehensiveAnalysisRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 comprehensive analyses per hour
  message: {
    success: false,
    error: 'Too many comprehensive analysis requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Quick analysis rate limiting (more lenient)
const quickAnalysisRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 quick analyses per 15 minutes
  message: {
    success: false,
    error: 'Too many quick analysis requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * @route POST /api/ai/analyze
 * @desc Comprehensive website analysis with AI
 * @access Private
 * @body { url: string, options?: { includeBusinessClassification?: boolean, includeBrandVoice?: boolean, includeCompetitorAnalysis?: boolean, includeCampaignRecommendations?: boolean, saveToDatabase?: boolean } }
 */
router.post(
  '/analyze',
  authenticate as any,
  comprehensiveAnalysisRateLimit,
  trackAIUsage('analysis', 'website_analysis'),
  analyzeWebsite as any
);

/**
 * @route POST /api/ai/quick-analyze
 * @desc Quick website content analysis (no AI processing)
 * @access Private
 * @body { url: string }
 */
router.post(
  '/quick-analyze',
  authenticate as any,
  quickAnalysisRateLimit,
  trackAIUsage('analysis', 'quick_analysis'),
  quickAnalyze as any
);

/**
 * @route POST /api/ai/test-access
 * @desc Test website accessibility
 * @access Private
 * @body { url: string }
 */
router.post(
  '/test-access',
  authenticate as any,
  aiRateLimit,
  testWebsiteAccess as any
);

/**
 * @route GET /api/ai/analysis/:analysisId
 * @desc Get analysis by ID
 * @access Private
 */
router.get(
  '/analysis/:analysisId',
  authenticate as any,
  getAnalysisById as any
);

/**
 * @route GET /api/ai/history
 * @desc Get user's analysis history
 * @access Private
 * @query { limit?: number, offset?: number }
 */
router.get(
  '/history',
  authenticate as any,
  getAnalysisHistory as any
);

/**
 * @route GET /api/ai/health
 * @desc Get AI service health status
 * @access Private
 */
router.get(
  '/health',
  authenticate as any,
  getServiceHealth as any
);

/**
 * @route POST /api/ai/openai/recommendations
 * @desc Generate campaign recommendations using OpenAI
 * @access Private
 * @body { websiteContent: WebsiteContent, businessContext?: any }
 */
router.post(
  '/openai/recommendations',
  authenticate as any,
  aiRateLimit,
  trackAIUsage('openai', 'recommendations'),
  generateOpenAIRecommendations as any
);

/**
 * @route POST /api/ai/openai/analyze
 * @desc Analyze website content using OpenAI
 * @access Private
 * @body { websiteContent: WebsiteContent }
 */
router.post(
  '/openai/analyze',
  authenticate as any,
  aiRateLimit,
  trackAIUsage('openai', 'analyze'),
  analyzeWithOpenAI as any
);

/**
 * @route POST /api/ai/initialize
 * @desc Initialize AI services (admin only)
 * @access Private (Admin)
 */
router.post(
  '/initialize',
  authenticate as any,
  initializeServices as any
);

// ALPHA PHASE ROUTES

/**
 * @route POST /api/ai/alpha/advanced-content-analysis
 * @desc Perform advanced content analysis
 * @access Private
 * @body { websiteContent: WebsiteContent }
 */
router.post(
  '/alpha/advanced-content-analysis',
  authenticate as any,
  aiRateLimit,
  performAdvancedContentAnalysis as any
);

/**
 * @route POST /api/ai/alpha/competitor-research
 * @desc Research competitors
 * @access Private
 * @body { websiteContent: WebsiteContent, maxCompetitors?: number }
 */
router.post(
  '/alpha/competitor-research',
  authenticate as any,
  aiRateLimit,
  researchCompetitors as any
);

/**
 * @route POST /api/ai/alpha/industry-benchmark
 * @desc Get industry benchmark data
 * @access Private
 * @body { industry: string, businessType: string }
 */
router.post(
  '/alpha/industry-benchmark',
  authenticate as any,
  aiRateLimit,
  getIndustryBenchmark as any
);

/**
 * @route POST /api/ai/alpha/smart-recommendations
 * @desc Generate smart recommendations
 * @access Private
 * @body { context: RecommendationContext }
 */
router.post(
  '/alpha/smart-recommendations',
  authenticate as any,
  comprehensiveAnalysisRateLimit,
  generateSmartRecommendations as any
);

/**
 * @route POST /api/ai/alpha/process-request
 * @desc Process AI request through multi-provider system
 * @access Private
 * @body { request: AIRequest }
 */
router.post(
  '/alpha/process-request',
  authenticate as any,
  aiRateLimit,
  processAIRequest as any
);

/**
 * @route GET /api/ai/alpha/usage-stats
 * @desc Get AI usage statistics
 * @access Private
 */
router.get(
  '/alpha/usage-stats',
  authenticate as any,
  getAIUsageStats as any
);

/**
 * @route GET /api/ai/alpha/provider-status
 * @desc Get AI provider status
 * @access Private
 */
router.get(
  '/alpha/provider-status',
  authenticate as any,
  getAIProviderStatus as any
);

// ALPHA.2 PHASE ROUTES - Smart Decision Wizards

/**
 * @route POST /api/ai/alpha2/edit-plan
 * @desc Edit campaign plan with AI assistance
 * @access Private
 * @body { originalPlan: any, modifications: any, preferences: any }
 */
router.post(
  '/alpha2/edit-plan',
  authenticate as any,
  aiRateLimit,
  trackAIUsage('alpha2', 'edit_plan'),
  editCampaignPlan as any
);

/**
 * @route POST /api/ai/alpha2/generate-alternatives
 * @desc Generate alternative campaign strategies
 * @access Private
 * @body { originalPlan: any, preferences: any, marketData?: boolean, competitorAnalysis?: boolean }
 */
router.post(
  '/alpha2/generate-alternatives',
  authenticate as any,
  comprehensiveAnalysisRateLimit,
  trackAIUsage('alpha2', 'generate_alternatives'),
  generateAlternativeStrategies as any
);

/**
 * @route POST /api/ai/alpha2/export-comparison
 * @desc Export strategy comparison data
 * @access Private
 * @body { strategies: any[], preferences: any, originalPlan: any }
 */
router.post(
  '/alpha2/export-comparison',
  authenticate as any,
  aiRateLimit,
  trackAIUsage('alpha2', 'export_comparison'),
  exportStrategyComparison as any
);

// BETA PHASE ROUTES - AI Content Generation

/**
 * @route POST /api/ai/beta/generate-ad-copy
 * @desc Generate platform-optimized ad copy with A/B testing variations
 * @access Private
 * @body { request: AdCopyRequest }
 */
router.post(
  '/beta/generate-ad-copy',
  authenticate as any,
  aiRateLimit,
  generateAdCopy as any
);

/**
 * @route POST /api/ai/beta/creative-asset-suggestions
 * @desc Generate creative asset suggestions
 * @access Private
 * @body { request: AdCopyRequest }
 */
router.post(
  '/beta/creative-asset-suggestions',
  authenticate as any,
  aiRateLimit,
  generateCreativeAssetSuggestions as any
);

/**
 * @route POST /api/ai/beta/optimize-for-audience
 * @desc Optimize ad copy for specific audience segments
 * @access Private
 * @body { copy: any, audienceSegment: string }
 */
router.post(
  '/beta/optimize-for-audience',
  authenticate as any,
  aiRateLimit,
  optimizeAdCopyForAudience as any
);

/**
 * @route POST /api/ai/beta/personalize-content
 * @desc Generate personalized content based on user data
 * @access Private
 * @body { baseContent: any, userProfile: any }
 */
router.post(
  '/beta/personalize-content',
  authenticate as any,
  aiRateLimit,
  generatePersonalizedContent as any
);

// BETA.2 PHASE ROUTES - Performance Analytics

/**
 * @route POST /api/ai/beta2/analyze-performance
 * @desc Analyze campaign performance data
 * @access Private
 * @body { request: PerformanceAnalysisRequest }
 */
router.post(
  '/beta2/analyze-performance',
  authenticate as any,
  aiRateLimit,
  analyzePerformance as any
);

/**
 * @route POST /api/ai/beta2/generate-predictive-model
 * @desc Generate predictive models for campaign performance
 * @access Private
 * @body { request: PredictiveModelRequest }
 */
router.post(
  '/beta2/generate-predictive-model',
  authenticate as any,
  comprehensiveAnalysisRateLimit,
  generatePredictiveModel as any
);

/**
 * @route POST /api/ai/beta2/optimization-recommendations
 * @desc Generate optimization recommendations based on performance data
 * @access Private
 * @body { request: OptimizationRequest }
 */
router.post(
  '/beta2/optimization-recommendations',
  authenticate as any,
  aiRateLimit,
  generateOptimizationRecommendations as any
);

/**
 * @route POST /api/ai/beta2/predict-roi
 * @desc Predict ROI for campaign scenarios
 * @access Private
 * @body { request: ROIPredictionRequest }
 */
router.post(
  '/beta2/predict-roi',
  authenticate as any,
  aiRateLimit,
  predictROI as any
);

// BETA.2 PHASE ROUTES - Continuous Learning System

/**
 * @route POST /api/ai/beta2/collect-feedback
 * @desc Collect performance feedback for continuous learning
 * @access Private
 * @body { campaignId: string, actualPerformance: any, predictedPerformance: any }
 */
router.post(
  '/beta2/collect-feedback',
  authenticate as any,
  aiRateLimit,
  collectPerformanceFeedback as any
);

/**
 * @route POST /api/ai/beta2/process-feedback
 * @desc Process feedback pipeline for model improvements
 * @access Private
 */
router.post(
  '/beta2/process-feedback',
  authenticate as any,
  comprehensiveAnalysisRateLimit,
  processFeedbackPipeline as any
);

/**
 * @route POST /api/ai/beta2/track-behavior
 * @desc Track user behavior patterns
 * @access Private
 * @body { behaviorType: string, behaviorData: any }
 */
router.post(
  '/beta2/track-behavior',
  authenticate as any,
  aiRateLimit,
  trackUserBehavior as any
);

/**
 * @route GET /api/ai/beta2/personalized-recommendations
 * @desc Generate personalized recommendations based on behavior
 * @access Private
 */
router.get(
  '/beta2/personalized-recommendations',
  authenticate as any,
  aiRateLimit,
  generatePersonalizedRecommendations as any
);

/**
 * @route GET /api/ai/beta2/industry-trends
 * @desc Monitor industry trends for adaptation
 * @access Private
 */
router.get(
  '/beta2/industry-trends',
  authenticate as any,
  aiRateLimit,
  monitorIndustryTrends as any
);

/**
 * @route POST /api/ai/beta2/seasonal-adaptation
 * @desc Adapt to seasonal patterns
 * @access Private
 * @body { industry: string, timeframe: string }
 */
router.post(
  '/beta2/seasonal-adaptation',
  authenticate as any,
  aiRateLimit,
  adaptToSeasonalPatterns as any
);

/**
 * @route GET /api/ai/beta2/cross-client-insights
 * @desc Aggregate anonymized cross-client data
 * @access Private
 */
router.get(
  '/beta2/cross-client-insights',
  authenticate as any,
  comprehensiveAnalysisRateLimit,
  aggregateAnonymizedData as any
);

/**
 * @route POST /api/ai/beta2/collective-intelligence
 * @desc Generate collective intelligence recommendations
 * @access Private
 * @body { industry: string, campaignType: string }
 */
router.post(
  '/beta2/collective-intelligence',
  authenticate as any,
  aiRateLimit,
  generateCollectiveIntelligence as any
);

export default router;
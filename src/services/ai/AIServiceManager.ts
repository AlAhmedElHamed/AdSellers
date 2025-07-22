import { openAIService } from './core/OpenAIService.js';
import { claudeService } from './core/ClaudeService.js';
import { websiteAnalyzer, WebsiteContent, AnalysisError } from './core/WebsiteAnalyzer.js';
import { AdvancedContentAnalyzer, AdvancedContentAnalysis } from './core/AdvancedContentAnalyzer.js';
import { MultiProviderAISystem, AIRequest, AIResponse } from './core/MultiProviderAISystem.js';
import { SmartRecommendationEngine, RecommendationContext, SmartRecommendationResult } from './core/SmartRecommendationEngine.js';
import { CompetitorResearchService, CompetitiveAnalysis } from './core/CompetitorResearchService.js';
import { IndustryBenchmarkService, IndustryBenchmark } from './core/IndustryBenchmarkService.js';
import { ContentGeneratorService, AdCopyRequest, AdCopyResult } from './content/ContentGeneratorService.js';
import { logger } from '../../utils/logger.js';
import { db as prisma } from '../../config/database.js';
import type {
  BusinessClassification,
  BrandVoiceAnalysis,
  CampaignRecommendations
} from './core/ClaudeService.js';

export interface AIAnalysisResult {
  id: string;
  url: string;
  status: 'completed' | 'failed' | 'partial';
  websiteContent?: WebsiteContent;
  businessClassification?: BusinessClassification;
  brandVoice?: BrandVoiceAnalysis;
  competitorAnalysis?: CompetitiveAnalysis;
  campaignRecommendations?: CampaignRecommendations;
  // New ALPHA phase analysis results
  advancedContentAnalysis?: AdvancedContentAnalysis;
  industryBenchmark?: IndustryBenchmark;
  smartRecommendations?: SmartRecommendationResult;
  errors: string[];
  createdAt: Date;
  processingTime: number;
}

export interface AIAnalysisOptions {
  includeBusinessClassification?: boolean;
  includeBrandVoice?: boolean;
  includeCompetitorAnalysis?: boolean;
  includeCampaignRecommendations?: boolean;
  // New ALPHA phase options
  includeAdvancedContentAnalysis?: boolean;
  includeIndustryBenchmark?: boolean;
  includeSmartRecommendations?: boolean;
  businessGoals?: {
    primary: 'awareness' | 'leads' | 'sales' | 'engagement' | 'traffic';
    secondary: string[];
    timeline: string;
    budget: {
      total: number;
      monthly: number;
      currency: string;
    };
  };
  constraints?: {
    geographic?: string[];
    demographic?: any;
    compliance?: string[];
    brandGuidelines?: string[];
  };
  userId?: string;
  saveToDatabase?: boolean;
}

export class AIServiceManager {
  private static instance: AIServiceManager;
  private isInitialized = false;
  
  // New ALPHA phase services
  private advancedContentAnalyzer: AdvancedContentAnalyzer;
  private multiProviderAI: MultiProviderAISystem;
  private smartRecommendationEngine: SmartRecommendationEngine;
  private competitorResearchService: CompetitorResearchService;
  private industryBenchmarkService: IndustryBenchmarkService;
  
  // BETA phase services
  private contentGeneratorService: ContentGeneratorService;

  private constructor() {
    this.advancedContentAnalyzer = new AdvancedContentAnalyzer();
    this.multiProviderAI = new MultiProviderAISystem();
    this.smartRecommendationEngine = new SmartRecommendationEngine();
    this.competitorResearchService = new CompetitorResearchService();
    this.industryBenchmarkService = new IndustryBenchmarkService();
    
    // BETA phase services
    this.contentGeneratorService = new ContentGeneratorService();
  }

  static getInstance(): AIServiceManager {
    if (!AIServiceManager.instance) {
      AIServiceManager.instance = new AIServiceManager();
    }
    return AIServiceManager.instance;
  }

  /**
   * Initialize AI services
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      logger.info('Initializing AI Service Manager...');

      // Test service connections
      const [openaiTest, claudeTest] = await Promise.allSettled([
        openAIService.testConnection(),
        claudeService.testConnection()
      ]);

      // Log connection results
      if (openaiTest.status === 'fulfilled' && openaiTest.value) {
        logger.info('OpenAI service connected successfully');
      } else {
        logger.warn('OpenAI service connection failed:', {
          error: openaiTest.status === 'rejected' ? openaiTest.reason : 'Connection test returned false'
        });
      }

      if (claudeTest.status === 'fulfilled' && claudeTest.value.success) {
        logger.info('Claude service connected successfully');
      } else {
        logger.warn('Claude service connection failed:', {
          error: claudeTest.status === 'rejected' ? claudeTest.reason : claudeTest.value.error
        });
      }

      this.isInitialized = true;
      // Initialize new ALPHA phase services
      logger.info('Initializing ALPHA phase AI services...');
      
      // Test multi-provider AI system
      const testRequest: AIRequest = {
        task: 'text-generation',
        priority: 'low',
        messages: [{ role: 'user', content: 'Test connection' }],
        maxTokens: 10
      };
      
      try {
        await this.multiProviderAI.processRequest(testRequest);
        logger.info('Multi-provider AI system initialized successfully');
      } catch (error: any) {
        logger.warn('Multi-provider AI system initialization warning:', error.message);
      }

      logger.info('AI Service Manager with ALPHA features initialized successfully');
    } catch (error: any) {
      logger.error('Failed to initialize AI Service Manager:', error);
      throw error;
    }
  }

  /**
   * Perform comprehensive website analysis
   */
  async analyzeWebsite(
    url: string,
    options: AIAnalysisOptions = {}
  ): Promise<AIAnalysisResult> {
    const startTime = Date.now();
    const analysisId = this.generateAnalysisId();
    const errors: string[] = [];

    logger.info('Starting website analysis', {
      analysisId,
      url,
      options
    });

    try {
      // Ensure services are initialized
      await this.initialize();

      // Step 1: Analyze website content
      logger.info('Step 1: Analyzing website content', { analysisId });
      const websiteResult = await websiteAnalyzer.analyzeWebsite(url);
      
      if ('error' in websiteResult) {
        const error = `Website analysis failed: ${websiteResult.error}`;
        errors.push(error);
        
        const result: AIAnalysisResult = {
          id: analysisId,
          url,
          status: 'failed',
          errors,
          createdAt: new Date(),
          processingTime: Date.now() - startTime
        };

        if (options.saveToDatabase) {
          await this.saveAnalysisToDatabase(result, options.userId);
        }

        return result;
      }

      const websiteContent = websiteResult as WebsiteContent;
      logger.info('Website content analysis completed', {
        analysisId,
        contentLength: websiteContent.performance.contentLength
      });

      // Initialize result object
      const result: AIAnalysisResult = {
        id: analysisId,
        url,
        status: 'completed',
        websiteContent,
        errors,
        createdAt: new Date(),
        processingTime: 0 // Will be updated at the end
      };

      // Step 2: Business Classification (if requested)
      if (options.includeBusinessClassification !== false) {
        try {
          logger.info('Step 2: Performing business classification', { analysisId });
          result.businessClassification = await claudeService.classifyBusiness(websiteContent);
          logger.info('Business classification completed', { analysisId });
        } catch (error: any) {
          const errorMsg = `Business classification failed: ${error.message}`;
          errors.push(errorMsg);
          logger.error(errorMsg, { analysisId, error });
        }
      }

      // Step 3: Brand Voice Analysis (if requested)
      if (options.includeBrandVoice !== false) {
        try {
          logger.info('Step 3: Analyzing brand voice', { analysisId });
          result.brandVoice = await claudeService.analyzeBrandVoice(websiteContent);
          logger.info('Brand voice analysis completed', { analysisId });
        } catch (error: any) {
          const errorMsg = `Brand voice analysis failed: ${error.message}`;
          errors.push(errorMsg);
          logger.error(errorMsg, { analysisId, error });
        }
      }

      // Step 4: Competitor Analysis (if requested)
      if (options.includeCompetitorAnalysis !== false) {
        try {
          logger.info('Step 4: Performing competitor analysis', { analysisId });
          const competitorResult = await this.competitorResearchService.analyzeCompetitors(websiteContent, 5);
          
          // Only assign if it's a valid analysis (not an error)
          if ('primaryCompetitors' in competitorResult) {
            result.competitorAnalysis = competitorResult;
          } else {
            const errorMsg = `Competitor analysis failed: ${competitorResult.error}`;
            errors.push(errorMsg);
            logger.error(errorMsg, { analysisId });
          }
          
          logger.info('Competitor analysis completed', { analysisId });
        } catch (error: any) {
          const errorMsg = `Competitor analysis failed: ${error.message}`;
          errors.push(errorMsg);
          logger.error(errorMsg, { analysisId, error });
        }
      }

      // Step 5: Campaign Recommendations (if requested)
      if (options.includeCampaignRecommendations !== false) {
        try {
          logger.info('Step 5: Generating campaign recommendations', { analysisId });
          result.campaignRecommendations = await claudeService.generateCampaignRecommendations(
            websiteContent,
            result.businessClassification,
            result.brandVoice
          );
          logger.info('Campaign recommendations completed', { analysisId });
        } catch (error: any) {
          const errorMsg = `Campaign recommendations failed: ${error.message}`;
          errors.push(errorMsg);
          logger.error(errorMsg, { analysisId, error });
        }
      }

      // ALPHA PHASE: Step 6: Advanced Content Analysis (if requested)
      if (options.includeAdvancedContentAnalysis !== false) {
        try {
          logger.info('Step 6: Performing advanced content analysis', { analysisId });
          const advancedAnalysisResult = await this.advancedContentAnalyzer.analyzeContent(websiteContent);
          
          if ('error' in advancedAnalysisResult) {
            errors.push(`Advanced content analysis failed: ${advancedAnalysisResult.error}`);
          } else {
            result.advancedContentAnalysis = advancedAnalysisResult;
          }
          
          logger.info('Advanced content analysis completed', { analysisId });
        } catch (error: any) {
          const errorMsg = `Advanced content analysis failed: ${error.message}`;
          errors.push(errorMsg);
          logger.error(errorMsg, { analysisId, error });
        }
      }

      // ALPHA PHASE: Step 7: Industry Benchmark Analysis (if requested)
      if (options.includeIndustryBenchmark !== false && result.businessClassification) {
        try {
          logger.info('Step 7: Performing industry benchmark analysis', { analysisId });
          const benchmarkResult = await this.industryBenchmarkService.getIndustryBenchmark(
            result.businessClassification.industry,
            result.businessClassification.businessType
          );
          
          // Only assign if it's a valid benchmark (not an error)
          if ('industry' in benchmarkResult) {
            result.industryBenchmark = benchmarkResult;
          } else {
            const errorMsg = `Industry benchmark analysis failed: ${benchmarkResult.error}`;
            errors.push(errorMsg);
            logger.error(errorMsg, { analysisId });
          }
          
          logger.info('Industry benchmark analysis completed', { analysisId });
        } catch (error: any) {
          const errorMsg = `Industry benchmark analysis failed: ${error.message}`;
          errors.push(errorMsg);
          logger.error(errorMsg, { analysisId, error });
        }
      }

      // ALPHA PHASE: Step 8: Smart Recommendations (if requested)
      if (options.includeSmartRecommendations !== false && options.businessGoals) {
        try {
          logger.info('Step 8: Generating smart recommendations', { analysisId });
          
          // Build recommendation context
          const recommendationContext: RecommendationContext = {
            websiteContent,
            contentAnalysis: result.advancedContentAnalysis || {
              url: websiteContent.url,
              productsServices: [],
              valueProposition: {
                primary: 'Value proposition analysis not available',
                secondary: [],
                uniqueSellingPoints: [],
                problemsSolved: [],
                targetPainPoints: [],
                differentiators: [],
                credibilityFactors: []
              },
              pricingStrategy: {
                model: 'unknown',
                tiers: [],
                competitivePricing: { position: 'competitive', justification: [] },
                valueMetrics: [],
                discountStrategies: []
              },
              brandVoice: {
                tone: [],
                personality: [],
                communicationStyle: 'professional',
                keyMessages: [],
                brandValues: [],
                emotionalTriggers: []
              },
              contentThemes: {
                primary: [],
                secondary: [],
                contentTypes: [],
                topicClusters: [],
                contentGaps: [],
                contentStrengths: []
              },
              marketingMessages: {
                headlines: [],
                callsToAction: [],
                benefitStatements: [],
                socialProof: []
              },
              seoAnalysis: {
                primaryKeywords: [],
                secondaryKeywords: [],
                contentOptimization: 50,
                recommendations: []
              },
              conversionElements: {
                present: [],
                missing: [],
                effectiveness: 50
              },
              confidenceScore: 50
            },
            competitorAnalysis: result.competitorAnalysis,
            industryBenchmark: result.industryBenchmark,
            businessGoals: options.businessGoals,
            constraints: options.constraints || {}
          };
          
          result.smartRecommendations = await this.smartRecommendationEngine.generateRecommendations(
            recommendationContext
          );
          
          logger.info('Smart recommendations completed', { 
            analysisId,
            recommendationCount: result.smartRecommendations.recommendations.length
          });
        } catch (error: any) {
          const errorMsg = `Smart recommendations failed: ${error.message}`;
          errors.push(errorMsg);
          logger.error(errorMsg, { analysisId, error });
        }
      }

      // Update final status and processing time
      result.processingTime = Date.now() - startTime;
      result.status = errors.length > 0 ? 'partial' : 'completed';
      result.errors = errors;

      logger.info('Website analysis completed', {
        analysisId,
        status: result.status,
        processingTime: result.processingTime,
        errorCount: errors.length
      });

      // Save to database if requested
      if (options.saveToDatabase) {
        await this.saveAnalysisToDatabase(result, options.userId);
      }

      return result;

    } catch (error: any) {
      const errorMsg = `Analysis failed: ${error.message}`;
      errors.push(errorMsg);
      
      logger.error('Website analysis failed', {
        analysisId,
        error: error.message,
        stack: error.stack
      });

      const result: AIAnalysisResult = {
        id: analysisId,
        url,
        status: 'failed',
        errors,
        createdAt: new Date(),
        processingTime: Date.now() - startTime
      };

      if (options.saveToDatabase) {
        await this.saveAnalysisToDatabase(result, options.userId);
      }

      return result;
    }
  }

  /**
   * Quick website analysis (content only)
   */
  async quickAnalyze(url: string): Promise<WebsiteContent | AnalysisError> {
    logger.info('Starting quick website analysis', { url });
    return await websiteAnalyzer.analyzeWebsite(url);
  }

  /**
   * Test website accessibility
   */
  async testWebsiteAccess(url: string): Promise<{ accessible: boolean; error?: string }> {
    return await websiteAnalyzer.testWebsiteAccess(url);
  }

  /**
   * ALPHA PHASE: Generate smart recommendations using the new engine
   */
  async generateSmartRecommendations(
    context: RecommendationContext
  ): Promise<SmartRecommendationResult> {
    try {
      logger.info('Generating smart recommendations', {
        url: context.websiteContent.url,
        primaryGoal: context.businessGoals.primary
      });

      await this.initialize();
      return await this.smartRecommendationEngine.generateRecommendations(context);
    } catch (error: any) {
      logger.error('Smart recommendations failed:', error);
      throw error;
    }
  }

  /**
   * ALPHA PHASE: Perform advanced content analysis
   */
  async performAdvancedContentAnalysis(
    websiteContent: WebsiteContent
  ): Promise<AdvancedContentAnalysis> {
    try {
      logger.info('Performing advanced content analysis', {
        url: websiteContent.url
      });

      await this.initialize();
      const result = await this.advancedContentAnalyzer.analyzeContent(websiteContent);
      
      if ('error' in result) {
        throw new Error(result.error);
      }
      
      return result;
    } catch (error: any) {
      logger.error('Advanced content analysis failed:', error);
      throw error;
    }
  }

  /**
   * ALPHA PHASE: Research competitors
   */
  async researchCompetitors(
    websiteContent: WebsiteContent,
    maxCompetitors: number = 5
  ): Promise<CompetitiveAnalysis> {
    try {
      logger.info('Researching competitors', {
        url: websiteContent.url,
        maxCompetitors
      });

      await this.initialize();
      const result = await this.competitorResearchService.analyzeCompetitors(websiteContent, maxCompetitors);
      
      if ('error' in result) {
        throw new Error(result.error);
      }
      
      return result;
    } catch (error: any) {
      logger.error('Competitor research failed:', error);
      throw error;
    }
  }

  /**
   * ALPHA PHASE: Get industry benchmark data
   */
  async getIndustryBenchmark(
    industry: string,
    businessType: string
  ): Promise<IndustryBenchmark> {
    try {
      logger.info('Getting industry benchmark', {
        industry,
        businessType
      });

      await this.initialize();
      const result = await this.industryBenchmarkService.getIndustryBenchmark(industry, businessType);
      
      if ('error' in result) {
        throw new Error(result.error);
      }
      
      return result;
    } catch (error: any) {
      logger.error('Industry benchmark failed:', error);
      throw error;
    }
  }

  /**
   * ALPHA PHASE: Process AI request through multi-provider system
   */
  async processAIRequest(request: AIRequest): Promise<AIResponse> {
    try {
      logger.info('Processing AI request', {
        task: request.task,
        priority: request.priority
      });

      await this.initialize();
      return await this.multiProviderAI.processRequest(request);
    } catch (error: any) {
      logger.error('AI request processing failed:', error);
      throw error;
    }
  }

  /**
   * ALPHA PHASE: Get multi-provider AI usage statistics
   */
  getAIUsageStats() {
    return this.multiProviderAI.getUsageStats();
  }

  /**
   * ALPHA PHASE: Get AI provider status
   */
  getAIProviderStatus() {
    return this.multiProviderAI.getProviderStatus();
  }

  // ============================================================================
  // BETA PHASE: AI Content Generation
  // ============================================================================

  /**
   * BETA.1: Generate platform-optimized ad copy with A/B testing variations
   */
  async generateAdCopy(request: AdCopyRequest): Promise<AdCopyResult> {
    try {
      await this.initialize();
      logger.info('Generating ad copy for platform:', request.platform);
      
      const result = await this.contentGeneratorService.generateAdCopy(request);
      
      logger.info('Ad copy generation completed', {
        platform: request.platform,
        variations: result.variations.length,
        bestScore: result.bestVariation.score
      });
      
      return result;
    } catch (error: any) {
      logger.error('Ad copy generation failed:', error);
      throw new Error(`Ad copy generation failed: ${error.message}`);
    }
  }

  /**
   * BETA.1: Generate creative asset suggestions
   */
  async generateCreativeAssetSuggestions(request: AdCopyRequest): Promise<any> {
    try {
      await this.initialize();
      logger.info('Generating creative asset suggestions for:', request.platform);
      
      const suggestions = await this.contentGeneratorService.generateCreativeAssetSuggestions(request);
      
      logger.info('Creative asset suggestions generated');
      return suggestions;
    } catch (error: any) {
      logger.error('Creative asset suggestions failed:', error);
      throw new Error(`Creative asset suggestions failed: ${error.message}`);
    }
  }

  /**
   * BETA.1: Optimize ad copy for specific audience segments
   */
  async optimizeAdCopyForAudience(
    copy: any, 
    audienceSegment: string
  ): Promise<any> {
    try {
      await this.initialize();
      logger.info('Optimizing ad copy for audience:', audienceSegment);
      
      const optimizedCopy = await this.contentGeneratorService.optimizeForAudience(copy, audienceSegment);
      
      logger.info('Ad copy optimization completed');
      return optimizedCopy;
    } catch (error: any) {
      logger.error('Ad copy optimization failed:', error);
      throw new Error(`Ad copy optimization failed: ${error.message}`);
    }
  }

  /**
   * BETA.1: Generate content personalization based on user data
   */
  async generatePersonalizedContent(
    baseContent: any,
    userProfile: {
      demographics: any;
      interests: string[];
      behaviorData: any;
      purchaseHistory?: any;
    }
  ): Promise<any> {
    try {
      await this.initialize();
      logger.info('Generating personalized content');
      
      // Use multi-provider AI for personalization
      const personalizationRequest: AIRequest = {
        task: 'creativity',
        priority: 'high',
        qualityRequired: 'high',
        messages: [{
          role: 'user',
          content: `
Personalize this content based on user profile:

Base Content: ${JSON.stringify(baseContent, null, 2)}

User Profile:
- Demographics: ${JSON.stringify(userProfile.demographics)}
- Interests: ${userProfile.interests.join(', ')}
- Behavior: ${JSON.stringify(userProfile.behaviorData)}
${userProfile.purchaseHistory ? `- Purchase History: ${JSON.stringify(userProfile.purchaseHistory)}` : ''}

Generate personalized variations that:
1. Appeal to the user's specific interests
2. Match their demographic profile
3. Align with their behavior patterns
4. Use appropriate tone and messaging

Return as JSON with personalized headline, copy, and reasoning.
`
        }]
      };
      
      const response = await this.multiProviderAI.processRequest(personalizationRequest);
      
      if (response.error) {
        throw new Error(`Personalization failed: ${response.error}`);
      }
      
      logger.info('Content personalization completed');
      return {
        personalizedContent: response.content,
        userProfile,
        timestamp: new Date()
      };
    } catch (error: any) {
      logger.error('Content personalization failed:', error);
      throw new Error(`Content personalization failed: ${error.message}`);
    }
  }

  /**
   * Generate campaign recommendations using OpenAI (alternative to Claude)
   */
  async generateOpenAICampaignRecommendations(
    websiteContent: WebsiteContent,
    businessContext?: any
  ): Promise<any> {
    try {
      logger.info('Generating OpenAI campaign recommendations', {
        url: websiteContent.url
      });

      // Create business analysis object from website content and business context
      const businessAnalysis = {
        businessType: businessContext?.businessType || 'Unknown',
        industry: businessContext?.industry || 'General',
        targetAudience: businessContext?.targetAudience || 'General audience',
        keyProducts: businessContext?.keyProducts || [],
        competitiveAdvantages: businessContext?.competitiveAdvantages || [],
        goals: businessContext?.goals || []
      };

      const recommendations = await openAIService.generateCampaignRecommendations(
        businessAnalysis
      );

      logger.info('OpenAI campaign recommendations completed');
      return recommendations;
    } catch (error: any) {
      logger.error('OpenAI campaign recommendations failed:', error);
      throw error;
    }
  }

  /**
   * Analyze website content using OpenAI (alternative to Claude)
   */
  async analyzeWebsiteContentWithOpenAI(
    websiteContent: WebsiteContent
  ): Promise<any> {
    try {
      logger.info('Analyzing website content with OpenAI', {
        url: websiteContent.url
      });

      // Transform websiteContent to match OpenAI service expectations
      const transformedContent = {
        title: websiteContent.metadata?.ogTitle,
        description: websiteContent.metadata?.ogDescription,
        headings: [
          ...websiteContent.headings.h1,
          ...websiteContent.headings.h2,
          ...websiteContent.headings.h3
        ],
        bodyText: websiteContent.bodyText,
        url: websiteContent.url
      };

      const analysis = await openAIService.analyzeWebsiteContent(transformedContent);

      logger.info('OpenAI website content analysis completed');
      return analysis;
    } catch (error: any) {
      logger.error('OpenAI website content analysis failed:', error);
      throw error;
    }
  }

  /**
   * Get analysis by ID from database
   */
  async getAnalysisById(analysisId: string, userId?: string): Promise<AIAnalysisResult | null> {
    try {
      const whereClause: any = { id: analysisId };
      if (userId) {
        whereClause.userId = userId;
      }

      const analysis = await prisma.aiWebsiteAnalysis.findFirst({
        where: whereClause
      });

      if (!analysis) {
        return null;
      }

      return {
        id: analysis.id,
        url: analysis.url,
        status: analysis.status as 'completed' | 'failed' | 'partial',
        websiteContent: analysis.websiteContent ? JSON.parse(analysis.websiteContent) as WebsiteContent : undefined,
        businessClassification: analysis.businessClassification ? JSON.parse(analysis.businessClassification) as BusinessClassification : undefined,
        brandVoice: analysis.brandVoice ? JSON.parse(analysis.brandVoice) as BrandVoiceAnalysis : undefined,
        competitorAnalysis: analysis.competitorAnalysis ? JSON.parse(analysis.competitorAnalysis) as CompetitiveAnalysis : undefined,
        campaignRecommendations: analysis.campaignRecommendations ? JSON.parse(analysis.campaignRecommendations) as CampaignRecommendations : undefined,
        // ALPHA phase results
        advancedContentAnalysis: analysis.advancedContentAnalysis ? JSON.parse(analysis.advancedContentAnalysis) as AdvancedContentAnalysis : undefined,
        industryBenchmark: analysis.industryBenchmark ? JSON.parse(analysis.industryBenchmark) as IndustryBenchmark : undefined,
        smartRecommendations: analysis.smartRecommendations ? JSON.parse(analysis.smartRecommendations) as SmartRecommendationResult : undefined,
        errors: JSON.parse(analysis.errors) as string[],
        createdAt: analysis.createdAt,
        processingTime: analysis.processingTime
      };
    } catch (error: any) {
      logger.error('Failed to get analysis by ID:', error);
      throw error;
    }
  }

  /**
   * Get user's analysis history
   */
  async getUserAnalysisHistory(
    userId: string,
    limit: number = 10,
    offset: number = 0
  ): Promise<AIAnalysisResult[]> {
    try {
      const analyses = await prisma.aiWebsiteAnalysis.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      });

      return analyses.map(analysis => ({
        id: analysis.id,
        url: analysis.url,
        status: analysis.status as 'completed' | 'failed' | 'partial',
        websiteContent: analysis.websiteContent ? JSON.parse(analysis.websiteContent) as WebsiteContent : undefined,
        businessClassification: analysis.businessClassification ? JSON.parse(analysis.businessClassification) as BusinessClassification : undefined,
        brandVoice: analysis.brandVoice ? JSON.parse(analysis.brandVoice) as BrandVoiceAnalysis : undefined,
        competitorAnalysis: analysis.competitorAnalysis ? JSON.parse(analysis.competitorAnalysis) as CompetitiveAnalysis : undefined,
        campaignRecommendations: analysis.campaignRecommendations ? JSON.parse(analysis.campaignRecommendations) as CampaignRecommendations : undefined,
        errors: JSON.parse(analysis.errors) as string[],
        createdAt: analysis.createdAt,
        processingTime: analysis.processingTime
      }));
    } catch (error: any) {
      logger.error('Failed to get user analysis history:', error);
      throw error;
    }
  }

  /**
   * Save analysis result to database
   */
  private async saveAnalysisToDatabase(
    result: AIAnalysisResult,
    userId?: string
  ): Promise<void> {
    try {
      await prisma.aiWebsiteAnalysis.create({
        data: {
          id: result.id,
          url: result.url,
          status: result.status,
          websiteContent: result.websiteContent ? JSON.stringify(result.websiteContent) : null,
          businessClassification: result.businessClassification ? JSON.stringify(result.businessClassification) : null,
          brandVoice: result.brandVoice ? JSON.stringify(result.brandVoice) : null,
          competitorAnalysis: result.competitorAnalysis ? JSON.stringify(result.competitorAnalysis) : null,
          campaignRecommendations: result.campaignRecommendations ? JSON.stringify(result.campaignRecommendations) : null,
          // ALPHA phase results
          advancedContentAnalysis: result.advancedContentAnalysis ? JSON.stringify(result.advancedContentAnalysis) : null,
          industryBenchmark: result.industryBenchmark ? JSON.stringify(result.industryBenchmark) : null,
          smartRecommendations: result.smartRecommendations ? JSON.stringify(result.smartRecommendations) : null,
          errors: JSON.stringify(result.errors),
          processingTime: result.processingTime,
          userId: userId || null,
          createdAt: result.createdAt
        }
      });

      logger.info('Analysis saved to database', {
        analysisId: result.id,
        userId
      });
    } catch (error: any) {
      logger.error('Failed to save analysis to database:', {
        analysisId: result.id,
        error: error.message
      });
      // Don't throw error here to avoid breaking the main analysis flow
    }
  }

  /**
   * Generate unique analysis ID
   */
  private generateAnalysisId(): string {
    return `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get service health status
   */
  async getServiceHealth(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    services: {
      openai: { status: 'connected' | 'disconnected'; error?: string };
      claude: { status: 'connected' | 'disconnected'; error?: string };
      websiteAnalyzer: { status: 'ready' | 'error'; error?: string };
    };
  }> {
    try {
      const [openaiTest, claudeTest] = await Promise.allSettled([
        openAIService.testConnection(),
        claudeService.testConnection()
      ]);

      const services = {
        openai: {
          status: (openaiTest.status === 'fulfilled' && openaiTest.value) 
            ? 'connected' as const 
            : 'disconnected' as const,
          error: openaiTest.status === 'rejected' 
            ? openaiTest.reason?.message 
            : openaiTest.status === 'fulfilled' && !openaiTest.value 
              ? 'Connection test failed' 
              : undefined
        },
        claude: {
          status: (claudeTest.status === 'fulfilled' && claudeTest.value.success) 
            ? 'connected' as const 
            : 'disconnected' as const,
          error: claudeTest.status === 'rejected' 
            ? claudeTest.reason?.message 
            : claudeTest.status === 'fulfilled' && !claudeTest.value.success 
              ? claudeTest.value.error 
              : undefined
        },
        websiteAnalyzer: {
          status: 'ready' as const
        }
      };

      const connectedServices = Object.values(services).filter(
        service => service.status === 'connected' || service.status === 'ready'
      ).length;

      let status: 'healthy' | 'degraded' | 'unhealthy';
      if (connectedServices === 3) {
        status = 'healthy';
      } else if (connectedServices >= 1) {
        status = 'degraded';
      } else {
        status = 'unhealthy';
      }

      return { status, services };
    } catch (error: any) {
      logger.error('Failed to check service health:', error);
      return {
        status: 'unhealthy',
        services: {
          openai: { status: 'disconnected', error: 'Health check failed' },
          claude: { status: 'disconnected', error: 'Health check failed' },
          websiteAnalyzer: { status: 'error', error: 'Health check failed' }
        }
      };
    }
  }

  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
    try {
      await websiteAnalyzer.close();
      logger.info('AI Service Manager cleanup completed');
    } catch (error: any) {
      logger.error('AI Service Manager cleanup failed:', error);
    }
  }
}

// Export singleton instance
export const aiServiceManager = AIServiceManager.getInstance();

// Cleanup on process exit
process.on('exit', () => {
  aiServiceManager.cleanup();
});

process.on('SIGINT', () => {
  aiServiceManager.cleanup();
  process.exit(0);
});

process.on('SIGTERM', () => {
  aiServiceManager.cleanup();
  process.exit(0);
});
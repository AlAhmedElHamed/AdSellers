import { OpenAIService } from './providers/OpenAIService';
import { ClaudeService } from './providers/ClaudeService';
import { GeminiService } from './providers/GeminiService';
import { WebsiteAnalyzer } from './analyzers/WebsiteAnalyzer';
import { BusinessClassifier } from './analyzers/BusinessClassifier';
import { CompetitorAnalyzer } from './analyzers/CompetitorAnalyzer';
import { BrandVoiceAnalyzer } from './analyzers/BrandVoiceAnalyzer';
import { SmartRecommendationEngine } from './engines/SmartRecommendationEngine';
import { PerformancePredictionEngine } from './engines/PerformancePredictionEngine';
import { ContentGenerationEngine } from './engines/ContentGenerationEngine';
import { logger } from '../../utils/logger';
import { db as prisma } from '../../config/database';

export interface AIProvider {
  name: string;
  priority: number;
  isAvailable(): Promise<boolean>;
  generateResponse(prompt: string, options?: AIRequestOptions): Promise<AIResponse>;
  getCost(tokens: number): number;
  getRateLimit(): { requests: number; window: number };
}

export interface AIRequestOptions {
  temperature?: number;
  maxTokens?: number;
  model?: string;
  systemPrompt?: string;
  context?: any;
  timeout?: number;
}

export interface AIResponse {
  content: string;
  confidence: number;
  tokensUsed: number;
  cost: number;
  provider: string;
  model: string;
  executionTime: number;
  metadata?: any;
}

export interface WebsiteAnalysisResult {
  id: string;
  url: string;
  status: 'completed' | 'failed' | 'partial';
  websiteContent?: {
    title: string;
    description: string;
    content: string;
    images: string[];
    links: string[];
    metadata: any;
  };
  businessClassification?: {
    industry: string;
    businessType: string;
    targetAudience: string[];
    products: string[];
    services: string[];
    competitors: string[];
    confidenceScore: number;
  };
  brandVoice?: {
    tone: string[];
    personality: string[];
    communicationStyle: string;
    keyMessages: string[];
    brandValues: string[];
    emotionalTriggers: string[];
  };
  competitorAnalysis?: {
    competitors: Array<{
      name: string;
      url: string;
      strengths: string[];
      weaknesses: string[];
      marketPosition: string;
      pricingStrategy: string;
    }>;
    marketGaps: string[];
    opportunities: string[];
    threats: string[];
  };
  smartRecommendations?: {
    campaignObjectives: string[];
    targetAudiences: any[];
    budgetRecommendations: any;
    platformRecommendations: string[];
    contentStrategy: any;
    performancePredictions: any;
  };
  errors: string[];
  createdAt: Date;
  processingTime: number;
}

export interface CampaignRecommendationRequest {
  websiteAnalysis?: WebsiteAnalysisResult;
  businessGoals: {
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
  platforms: string[];
  userId?: string;
}

export interface CampaignRecommendationResult {
  id: string;
  campaigns: Array<{
    name: string;
    objective: string;
    platform: string;
    budget: {
      total: number;
      daily: number;
    };
    targeting: {
      demographics: any;
      interests: string[];
      behaviors: string[];
      locations: string[];
    };
    adSets: Array<{
      name: string;
      audience: any;
      budget: number;
      bidStrategy: string;
    }>;
    ads: Array<{
      headline: string;
      description: string;
      callToAction: string;
      creativeType: string;
      variations: string[];
    }>;
    schedule: {
      startDate: string;
      endDate: string;
      dayParting: any;
    };
    performancePredictions: {
      expectedCTR: number;
      expectedCPC: number;
      expectedROAS: number;
      expectedConversions: number;
      confidenceScore: number;
    };
  }>;
  alternatives: Array<{
    strategy: string;
    description: string;
    campaigns: any[];
    riskLevel: 'low' | 'medium' | 'high';
    expectedPerformance: any;
  }>;
  summary: {
    totalBudget: number;
    expectedROAS: number;
    timeToProfit: number;
    riskAssessment: string;
    keyRecommendations: string[];
  };
  createdAt: Date;
  processingTime: number;
}

export class AIServiceManager {
  private static instance: AIServiceManager;
  private providers: Map<string, AIProvider> = new Map();
  private isInitialized = false;
  private usageTracking: Map<string, { count: number; cost: number; lastReset: number }> = new Map();
  private rateLimits: Map<string, { count: number; resetTime: number }> = new Map();
  
  // AI Engines
  private websiteAnalyzer: WebsiteAnalyzer;
  private businessClassifier: BusinessClassifier;
  private competitorAnalyzer: CompetitorAnalyzer;
  private brandVoiceAnalyzer: BrandVoiceAnalyzer;
  private smartRecommendationEngine: SmartRecommendationEngine;
  private performancePredictionEngine: PerformancePredictionEngine;
  private contentGenerationEngine: ContentGenerationEngine;

  private constructor() {
    this.initializeProviders();
    this.initializeEngines();
  }

  public static getInstance(): AIServiceManager {
    if (!AIServiceManager.instance) {
      AIServiceManager.instance = new AIServiceManager();
    }
    return AIServiceManager.instance;
  }

  private async initializeProviders(): Promise<void> {
    try {
      // Initialize AI providers with priority order
      const openAI = new OpenAIService();
      const claude = new ClaudeService();
      const gemini = new GeminiService();

      this.providers.set('openai', openAI);
      this.providers.set('claude', claude);
      this.providers.set('gemini', gemini);

      logger.info('AI providers initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize AI providers:', error);
      throw error;
    }
  }

  private initializeEngines(): void {
    this.websiteAnalyzer = new WebsiteAnalyzer();
    this.businessClassifier = new BusinessClassifier();
    this.competitorAnalyzer = new CompetitorAnalyzer();
    this.brandVoiceAnalyzer = new BrandVoiceAnalyzer();
    this.smartRecommendationEngine = new SmartRecommendationEngine();
    this.performancePredictionEngine = new PerformancePredictionEngine();
    this.contentGenerationEngine = new ContentGenerationEngine();
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      await this.initializeProviders();
      this.isInitialized = true;
      logger.info('AIServiceManager initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize AIServiceManager:', error);
      throw error;
    }
  }

  /**
   * Generate AI response with automatic provider failover
   */
  public async generateResponse(
    prompt: string,
    options: AIRequestOptions = {},
    preferredProvider?: string
  ): Promise<AIResponse> {
    const startTime = Date.now();
    const providers = this.getAvailableProviders(preferredProvider);

    for (const provider of providers) {
      try {
        // Check rate limits
        if (await this.isRateLimited(provider.name)) {
          logger.warn(`Rate limit exceeded for provider: ${provider.name}`);
          continue;
        }

        // Check provider availability
        if (!(await provider.isAvailable())) {
          logger.warn(`Provider unavailable: ${provider.name}`);
          continue;
        }

        const response = await provider.generateResponse(prompt, options);
        response.executionTime = Date.now() - startTime;

        // Track usage
        this.trackUsage(provider.name, response.tokensUsed, response.cost);
        this.updateRateLimit(provider.name);

        logger.info(`AI response generated successfully`, {
          provider: provider.name,
          tokens: response.tokensUsed,
          cost: response.cost,
          executionTime: response.executionTime
        });

        return response;
      } catch (error) {
        logger.error(`Provider ${provider.name} failed:`, error);
        continue;
      }
    }

    throw new Error('All AI providers failed to generate response');
  }

  /**
   * Comprehensive website analysis with business intelligence
   */
  public async analyzeWebsite(
    url: string,
    options: {
      includeBusinessClassification?: boolean;
      includeBrandVoice?: boolean;
      includeCompetitorAnalysis?: boolean;
      includeSmartRecommendations?: boolean;
      userId?: string;
    } = {}
  ): Promise<WebsiteAnalysisResult> {
    const startTime = Date.now();
    const analysisId = `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const errors: string[] = [];

    logger.info('Starting comprehensive website analysis', { analysisId, url });

    try {
      const result: WebsiteAnalysisResult = {
        id: analysisId,
        url,
        status: 'completed',
        errors,
        createdAt: new Date(),
        processingTime: 0
      };

      // Step 1: Website Content Extraction
      try {
        logger.info('Step 1: Extracting website content', { analysisId });
        result.websiteContent = await this.websiteAnalyzer.extractContent(url);
        logger.info('Website content extracted successfully', { analysisId });
      } catch (error: any) {
        const errorMsg = `Website content extraction failed: ${error.message}`;
        errors.push(errorMsg);
        logger.error(errorMsg, { analysisId, error });
      }

      if (!result.websiteContent) {
        throw new Error('Failed to extract website content');
      }

      // Step 2: Business Classification
      if (options.includeBusinessClassification !== false) {
        try {
          logger.info('Step 2: Performing business classification', { analysisId });
          result.businessClassification = await this.businessClassifier.classify(
            result.websiteContent
          );
          logger.info('Business classification completed', { analysisId });
        } catch (error: any) {
          const errorMsg = `Business classification failed: ${error.message}`;
          errors.push(errorMsg);
          logger.error(errorMsg, { analysisId, error });
        }
      }

      // Step 3: Brand Voice Analysis
      if (options.includeBrandVoice !== false) {
        try {
          logger.info('Step 3: Analyzing brand voice', { analysisId });
          result.brandVoice = await this.brandVoiceAnalyzer.analyze(
            result.websiteContent
          );
          logger.info('Brand voice analysis completed', { analysisId });
        } catch (error: any) {
          const errorMsg = `Brand voice analysis failed: ${error.message}`;
          errors.push(errorMsg);
          logger.error(errorMsg, { analysisId, error });
        }
      }

      // Step 4: Competitor Analysis
      if (options.includeCompetitorAnalysis !== false) {
        try {
          logger.info('Step 4: Performing competitor analysis', { analysisId });
          result.competitorAnalysis = await this.competitorAnalyzer.analyze(
            result.businessClassification?.industry || 'general',
            result.businessClassification?.competitors || []
          );
          logger.info('Competitor analysis completed', { analysisId });
        } catch (error: any) {
          const errorMsg = `Competitor analysis failed: ${error.message}`;
          errors.push(errorMsg);
          logger.error(errorMsg, { analysisId, error });
        }
      }

      // Step 5: Smart Recommendations
      if (options.includeSmartRecommendations !== false) {
        try {
          logger.info('Step 5: Generating smart recommendations', { analysisId });
          result.smartRecommendations = await this.smartRecommendationEngine.generate({
            websiteContent: result.websiteContent,
            businessClassification: result.businessClassification,
            brandVoice: result.brandVoice,
            competitorAnalysis: result.competitorAnalysis
          });
          logger.info('Smart recommendations completed', { analysisId });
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

      // Save to database if userId provided
      if (options.userId) {
        await this.saveAnalysisToDatabase(result, options.userId);
      }

      return result;
    } catch (error: any) {
      const errorMsg = `Analysis failed: ${error.message}`;
      errors.push(errorMsg);
      logger.error(errorMsg, { analysisId, error });

      return {
        id: analysisId,
        url,
        status: 'failed',
        errors,
        createdAt: new Date(),
        processingTime: Date.now() - startTime
      };
    }
  }

  /**
   * Generate comprehensive campaign recommendations
   */
  public async generateCampaignRecommendations(
    request: CampaignRecommendationRequest
  ): Promise<CampaignRecommendationResult> {
    const startTime = Date.now();
    const recommendationId = `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    logger.info('Starting campaign recommendation generation', { recommendationId });

    try {
      // Generate smart recommendations using all available data
      const recommendations = await this.smartRecommendationEngine.generateCampaignRecommendations({
        websiteAnalysis: request.websiteAnalysis,
        businessGoals: request.businessGoals,
        constraints: request.constraints,
        platforms: request.platforms
      });

      // Generate performance predictions for each campaign
      const campaignsWithPredictions = await Promise.all(
        recommendations.campaigns.map(async (campaign) => {
          const predictions = await this.performancePredictionEngine.predict({
            campaign,
            historicalData: [],
            marketConditions: {
              industry: request.websiteAnalysis?.businessClassification?.industry || 'general',
              competition: 'medium',
              seasonality: 'normal'
            }
          });

          return {
            ...campaign,
            performancePredictions: predictions
          };
        })
      );

      // Generate alternative strategies
      const alternatives = await this.generateAlternativeStrategies(request, recommendations);

      const result: CampaignRecommendationResult = {
        id: recommendationId,
        campaigns: campaignsWithPredictions,
        alternatives,
        summary: {
          totalBudget: request.businessGoals.budget.total,
          expectedROAS: this.calculateAverageROAS(campaignsWithPredictions),
          timeToProfit: this.estimateTimeToProfit(campaignsWithPredictions),
          riskAssessment: this.assessOverallRisk(campaignsWithPredictions),
          keyRecommendations: this.extractKeyRecommendations(recommendations)
        },
        createdAt: new Date(),
        processingTime: Date.now() - startTime
      };

      logger.info('Campaign recommendations generated successfully', {
        recommendationId,
        campaignCount: result.campaigns.length,
        alternativeCount: result.alternatives.length,
        processingTime: result.processingTime
      });

      return result;
    } catch (error: any) {
      logger.error('Campaign recommendation generation failed:', error);
      throw error;
    }
  }

  // Helper methods
  private getAvailableProviders(preferredProvider?: string): AIProvider[] {
    const providers = Array.from(this.providers.values());
    
    if (preferredProvider && this.providers.has(preferredProvider)) {
      const preferred = this.providers.get(preferredProvider)!;
      return [preferred, ...providers.filter(p => p.name !== preferredProvider)];
    }
    
    return providers.sort((a, b) => b.priority - a.priority);
  }

  private async isRateLimited(providerName: string): Promise<boolean> {
    const limit = this.rateLimits.get(providerName);
    if (!limit) return false;

    const now = Date.now();
    if (now > limit.resetTime) {
      this.rateLimits.delete(providerName);
      return false;
    }

    const provider = this.providers.get(providerName);
    if (!provider) return false;

    const rateLimit = provider.getRateLimit();
    return limit.count >= rateLimit.requests;
  }

  private updateRateLimit(providerName: string): void {
    const provider = this.providers.get(providerName);
    if (!provider) return;

    const rateLimit = provider.getRateLimit();
    const now = Date.now();
    const existing = this.rateLimits.get(providerName);

    if (!existing || now > existing.resetTime) {
      this.rateLimits.set(providerName, {
        count: 1,
        resetTime: now + rateLimit.window
      });
    } else {
      existing.count++;
    }
  }

  private trackUsage(providerName: string, tokens: number, cost: number): void {
    const existing = this.usageTracking.get(providerName);
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    if (!existing || now - existing.lastReset > oneDay) {
      this.usageTracking.set(providerName, {
        count: tokens,
        cost,
        lastReset: now
      });
    } else {
      existing.count += tokens;
      existing.cost += cost;
    }
  }

  private async saveAnalysisToDatabase(result: WebsiteAnalysisResult, userId: string): Promise<void> {
    try {
      await prisma.aiAnalysis.create({
        data: {
          id: result.id,
          userId,
          url: result.url,
          status: result.status,
          result: JSON.stringify(result),
          processingTime: result.processingTime,
          createdAt: result.createdAt
        }
      });
    } catch (error) {
      logger.error('Failed to save analysis to database:', error);
    }
  }

  private async generateAlternativeStrategies(
    request: CampaignRecommendationRequest,
    baseRecommendations: any
  ): Promise<any[]> {
    // Implementation for generating alternative strategies
    return [
      {
        strategy: 'conservative',
        description: 'Lower risk approach with proven strategies',
        campaigns: [],
        riskLevel: 'low' as const,
        expectedPerformance: {}
      },
      {
        strategy: 'aggressive',
        description: 'Higher budget, broader reach strategy',
        campaigns: [],
        riskLevel: 'high' as const,
        expectedPerformance: {}
      }
    ];
  }

  private calculateAverageROAS(campaigns: any[]): number {
    if (campaigns.length === 0) return 0;
    const totalROAS = campaigns.reduce((sum, campaign) => 
      sum + (campaign.performancePredictions?.expectedROAS || 0), 0
    );
    return totalROAS / campaigns.length;
  }

  private estimateTimeToProfit(campaigns: any[]): number {
    // Simple estimation - can be made more sophisticated
    return 30; // days
  }

  private assessOverallRisk(campaigns: any[]): string {
    // Risk assessment logic
    return 'medium';
  }

  private extractKeyRecommendations(recommendations: any): string[] {
    return [
      'Focus on high-intent audiences',
      'Optimize for mobile-first experience',
      'Test multiple creative variations',
      'Monitor performance daily'
    ];
  }

  // Public utility methods
  public getUsageStats(): Map<string, { count: number; cost: number; lastReset: number }> {
    return new Map(this.usageTracking);
  }

  public async getProviderStatus(): Promise<Record<string, boolean>> {
    const status: Record<string, boolean> = {};
    
    for (const [name, provider] of this.providers) {
      try {
        status[name] = await provider.isAvailable();
      } catch {
        status[name] = false;
      }
    }
    
    return status;
  }
}

// Export singleton instance
export const aiServiceManager = AIServiceManager.getInstance();
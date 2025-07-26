import { openAIService } from './OpenAIService';
import { ClaudeService } from './ClaudeService';
import { aiConfigService, AIServiceConfig } from './AIConfigService';
import { logger } from '../../../utils/logger';

export interface AIProvider {
  name: string;
  generateResponse(prompt: string, options?: any): Promise<AIResponse>;
  isAvailable(): Promise<boolean>;
  getCost(tokens: number): number;
}

export interface AIResponse {
  content: string;
  confidence: number;
  tokensUsed: number;
  cost: number;
  provider: string;
  executionTime: number;
}

export interface AIAnalysisRequest {
  prompt: string;
  userId?: string;
  operationType?: string;
  complexity?: 'low' | 'medium' | 'high';
  maxTokens?: number;
  temperature?: number;
}

export class AIServiceManager {
  private providers: Map<string, any> = new Map();
  private config: AIServiceConfig;
  private usageTracking: Map<string, { count: number; lastReset: number }> = new Map();

  constructor() {
    this.config = aiConfigService.getConfig();
    this.initializeProviders();
  }

  private initializeProviders(): void {
    // Initialize OpenAI provider (using existing singleton)
    this.providers.set('openai', openAIService);

    // Initialize Claude provider
    const claudeService = new ClaudeService();
    this.providers.set('claude', claudeService);

    logger.info('AI providers initialized', {
      providers: Array.from(this.providers.keys()),
      primaryProvider: this.config.primaryProvider,
      fallbackProviders: this.config.fallbackProviders
    });
  }

  async generateResponse(request: AIAnalysisRequest): Promise<AIResponse> {
    const startTime = Date.now();
    const providers = this.getProviderOrder();
    const { prompt, userId, operationType, complexity = 'medium', maxTokens, temperature } = request;

    // Check rate limits if userId provided
    if (userId && !this.checkRateLimit(userId)) {
      throw new Error('Rate limit exceeded for user');
    }

    for (const providerName of providers) {
      const provider = this.providers.get(providerName);
      if (!provider) continue;

      try {
        let response: AIResponse;
        
        if (providerName === 'openai') {
          // Use existing OpenAI service interface
          const openaiResponse = await provider.generateCompletion(
            prompt,
            'You are an expert AI assistant specializing in business analysis and digital marketing.'
          );
          
          if ('error' in openaiResponse) {
            throw new Error(openaiResponse.error);
          }

          response = {
            content: openaiResponse.content,
            confidence: 0.85, // Default confidence
            tokensUsed: openaiResponse.usage?.total_tokens || 0,
            cost: this.calculateCost('openai', openaiResponse.usage?.total_tokens || 0),
            provider: providerName,
            executionTime: Date.now() - startTime
          };
        } else if (providerName === 'claude') {
          // Use Claude service for analysis
          const claudeResponse = await provider.generateCompletion(
            prompt,
            maxTokens || 2000,
            temperature || 0.7
          );

          response = {
            content: claudeResponse.content,
            confidence: claudeResponse.confidence || 0.85,
            tokensUsed: claudeResponse.tokensUsed || 0,
            cost: this.calculateCost('claude', claudeResponse.tokensUsed || 0),
            provider: providerName,
            executionTime: Date.now() - startTime
          };
        } else {
          continue;
        }

        // Track usage if userId provided
        if (userId) {
          await this.trackUsage(userId, response, operationType);
        }

        logger.info('AI response generated successfully', {
          provider: providerName,
          tokensUsed: response.tokensUsed,
          executionTime: response.executionTime,
          operationType: operationType,
          complexity
        });

        return response;
      } catch (error: any) {
        logger.error(`Provider ${providerName} failed`, {
          error: error.message,
          operationType: operationType,
          complexity
        });

        // Continue to next provider
        continue;
      }
    }

    throw new Error('All AI providers failed to generate response');
  }

  private getProviderOrder(): string[] {
    return [this.config.primaryProvider, ...this.config.fallbackProviders];
  }

  private checkRateLimit(userId: string): boolean {
    const now = Date.now();
    const userUsage = this.usageTracking.get(userId) || { 
      count: 0, 
      lastReset: now,
      totalTokens: 0,
      totalCost: 0
    };
    
    // Reset counter if it's been more than an hour
    if (now - userUsage.lastReset > 3600000) {
      userUsage.count = 0;
      userUsage.lastReset = now;
    }
    
    // Check if under rate limit (100 requests per hour)
    if (userUsage.count >= 100) {
      return false;
    }
    
    userUsage.count++;
    this.usageTracking.set(userId, userUsage);
    return true;
  }

  private calculateCost(provider: string, tokens: number): number {
    const rates = {
      openai: { input: 0.0015, output: 0.002 }, // per 1K tokens
      claude: { input: 0.008, output: 0.024 } // per 1K tokens
    };
    
    const rate = rates[provider as keyof typeof rates];
    if (!rate) return 0;
    
    // Simplified cost calculation (assuming 50/50 input/output split)
    return ((tokens / 1000) * (rate.input + rate.output)) / 2;
  }

  private async trackUsage(
    userId: string, 
    response: AIResponse, 
    operationType?: string
  ): Promise<void> {
    try {
      // Track in memory for now - in production this would go to database
      const usage = this.usageTracking.get(userId) || { 
        count: 0, 
        lastReset: Date.now(),
        totalTokens: 0,
        totalCost: 0
      };
      
      usage.totalTokens += response.tokensUsed;
      usage.totalCost += response.cost;
      
      this.usageTracking.set(userId, usage);
      
      logger.info('Usage tracked', {
        userId,
        operationType,
        tokensUsed: response.tokensUsed,
        cost: response.cost,
        provider: response.provider
      });
    } catch (error: any) {
      logger.error('Failed to track usage', {
        userId,
        error: error.message
      });
    }
  }

  async checkProviderHealth(): Promise<{ [key: string]: boolean }> {
    const health: { [key: string]: boolean } = {};

    for (const [name, provider] of this.providers) {
      try {
        if (name === 'openai') {
          health[name] = await provider.testConnection();
        } else if (name === 'claude') {
          // Claude service doesn't have testConnection, assume available if no error
          health[name] = true;
        } else {
          health[name] = false;
        }
      } catch (error) {
        health[name] = false;
        logger.error(`Health check failed for ${name}`, { error: error.message });
      }
    }

    return health;
  }

  getAvailableProviders(): string[] {
    return Array.from(this.providers.keys());
  }

  getUsageStats(): Map<string, any> {
    return this.usageTracking;
  }

  async analyzeWebsite(url: string, userId?: string): Promise<AIResponse> {
    return this.generateResponse({
      prompt: `Analyze the website at ${url} for business insights, target audience, and marketing opportunities.`,
      userId,
      operationType: 'website_analysis',
      complexity: 'high'
    });
  }

  async generateCampaignRecommendations(
    businessData: any, 
    userId?: string
  ): Promise<AIResponse> {
    const prompt = `Based on this business data: ${JSON.stringify(businessData)}, generate comprehensive digital marketing campaign recommendations including target audience, ad copy suggestions, and budget allocation.`;
    
    return this.generateResponse({
      prompt,
      userId,
      operationType: 'campaign_recommendations',
      complexity: 'high'
    });
  }

  async estimateCost(prompt: string, provider?: string): Promise<number> {
    const targetProvider = provider || this.config.primaryProvider;
    
    // Rough estimation based on prompt length
    const estimatedTokens = Math.ceil(prompt.length / 4); // Rough token estimation
    return this.calculateCost(targetProvider, estimatedTokens);
  }
}

export const aiServiceManager = new AIServiceManager();
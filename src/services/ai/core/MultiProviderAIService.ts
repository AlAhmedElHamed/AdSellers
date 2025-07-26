import { logger } from '../../../utils/logger';
import { ErrorHandlingService } from './ErrorHandlingService';
import { enhancedCostManagementService } from './EnhancedCostManagementService';
import { db as prisma } from '../../../config/database';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

// AI Provider Types
type AIProvider = 'openai' | 'anthropic' | 'google' | 'fallback';

interface AIProviderConfig {
  name: AIProvider;
  priority: number;
  enabled: boolean;
  costPerToken: number;
  maxTokens: number;
  timeout: number;
  rateLimitPerMinute: number;
}

interface AIRequest {
  prompt: string;
  maxTokens?: number;
  temperature?: number;
  model?: string;
  userId: string;
  operation: string;
}

interface AIResponse {
  content: string;
  provider: AIProvider;
  model: string;
  tokensUsed: number;
  cost: number;
  responseTime: number;
  confidence: number;
}

interface ProviderHealth {
  provider: AIProvider;
  status: 'healthy' | 'degraded' | 'down';
  responseTime: number;
  errorRate: number;
  lastCheck: Date;
  consecutiveFailures: number;
}

interface QualityMetrics {
  coherence: number;
  relevance: number;
  completeness: number;
  accuracy: number;
  overall: number;
}

class MultiProviderAIService {
  private static instance: MultiProviderAIService;
  private openaiClient: OpenAI;
  private anthropicClient: Anthropic;
  private googleClient: GoogleGenerativeAI;
  private errorHandler: ErrorHandlingService;
  private providerConfigs: Map<AIProvider, AIProviderConfig>;
  private providerHealth: Map<AIProvider, ProviderHealth>;
  private requestQueue: Map<AIProvider, number>;
  private lastHealthCheck: Date;
  private healthCheckInterval: NodeJS.Timeout | null = null;

  private constructor() {
    this.initializeClients();
    this.initializeConfigs();
    this.initializeHealthTracking();
    this.errorHandler = ErrorHandlingService.getInstance();
    this.startHealthMonitoring();
    // this.registerFallbackStrategies(); // Temporarily disabled - method doesn't exist
  }

  public static getInstance(): MultiProviderAIService {
    if (!MultiProviderAIService.instance) {
      MultiProviderAIService.instance = new MultiProviderAIService();
    }
    return MultiProviderAIService.instance;
  }

  private initializeClients(): void {
    this.openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      timeout: 30000
    });

    this.anthropicClient = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
      timeout: 30000
    });

    this.googleClient = new GoogleGenerativeAI(
      process.env.GOOGLE_AI_API_KEY || ''
    );
  }

  private initializeConfigs(): void {
    this.providerConfigs = new Map([
      ['openai', {
        name: 'openai',
        priority: 1,
        enabled: !!process.env.OPENAI_API_KEY,
        costPerToken: 0.00002, // GPT-4 pricing
        maxTokens: 4096,
        timeout: 30000,
        rateLimitPerMinute: 60
      }],
      ['anthropic', {
        name: 'anthropic',
        priority: 2,
        enabled: !!process.env.ANTHROPIC_API_KEY,
        costPerToken: 0.000015, // Claude pricing
        maxTokens: 4096,
        timeout: 30000,
        rateLimitPerMinute: 50
      }],
      ['google', {
        name: 'google',
        priority: 3,
        enabled: !!process.env.GOOGLE_AI_API_KEY,
        costPerToken: 0.00001, // Gemini pricing
        maxTokens: 2048,
        timeout: 30000,
        rateLimitPerMinute: 40
      }],
      ['fallback', {
        name: 'fallback',
        priority: 99,
        enabled: true,
        costPerToken: 0,
        maxTokens: 1024,
        timeout: 5000,
        rateLimitPerMinute: 100
      }]
    ]);
  }

  private initializeHealthTracking(): void {
    this.providerHealth = new Map();
    this.requestQueue = new Map();
    this.lastHealthCheck = new Date();

    for (const [provider] of this.providerConfigs) {
      this.providerHealth.set(provider, {
        provider,
        status: 'healthy',
        responseTime: 0,
        errorRate: 0,
        lastCheck: new Date(),
        consecutiveFailures: 0
      });
      this.requestQueue.set(provider, 0);
    }
  }

  private registerFallbackStrategies(): void {
    // Register fallback for AI provider failures
    this.errorHandler.registerFallbackStrategy(
      'ai_provider_failure',
      async (context: any) => {
        logger.warn('AI provider failure, attempting fallback', context);
        return await this.handleProviderFailure(context);
      },
      1
    );

    // Register fallback for rate limiting
    this.errorHandler.registerFallbackStrategy(
      'ai_rate_limit',
      async (context: any) => {
        logger.warn('AI rate limit reached, switching provider', context);
        return await this.handleRateLimit(context);
      },
      2
    );

    // Register cached response fallback
    this.errorHandler.registerFallbackStrategy(
      'ai_cached_response',
      async (context: any) => {
        logger.info('Using cached AI response', context);
        return await this.getCachedResponse(context);
      },
      3
    );
  }

  public async generateResponse(request: AIRequest): Promise<AIResponse> {
    const startTime = Date.now();
    
    try {
      // Check rate limits and select best provider
      const provider = await this.selectOptimalProvider(request);
      
      // Track usage for cost management
      await enhancedCostManagementService.trackUsage(
        request.userId,
        'ai_generation',
        {
          provider,
          operation: request.operation,
          estimatedTokens: request.maxTokens || 1000
        }
      );

      // Generate response with selected provider
      const response = await this.callProvider(provider, request);
      
      // Update provider health
      this.updateProviderHealth(provider, true, Date.now() - startTime);
      
      // Evaluate response quality
      const quality = await this.evaluateResponseQuality(response.content, request);
      response.confidence = quality.overall;
      
      // Log successful generation
      await this.logAIUsage(request, response, 'success');
      
      return response;
    } catch (error) {
      logger.error('AI generation failed:', error);
      
      // Handle error with fallback strategies
      return await this.errorHandler.handleError(
        error,
        'ai_provider_failure',
        { request, startTime }
      );
    }
  }

  private async selectOptimalProvider(request: AIRequest): Promise<AIProvider> {
    const availableProviders = Array.from(this.providerConfigs.entries())
      .filter(([_, config]) => config.enabled)
      .sort((a, b) => a[1].priority - b[1].priority);

    for (const [provider, config] of availableProviders) {
      const health = this.providerHealth.get(provider);
      const currentRequests = this.requestQueue.get(provider) || 0;
      
      // Check if provider is healthy and under rate limit
      if (
        health?.status === 'healthy' &&
        currentRequests < config.rateLimitPerMinute &&
        health.consecutiveFailures < 3
      ) {
        return provider;
      }
    }

    // If no healthy provider available, use fallback
    return 'fallback';
  }

  private async callProvider(provider: AIProvider, request: AIRequest): Promise<AIResponse> {
    const startTime = Date.now();
    
    // Increment request counter
    const currentRequests = this.requestQueue.get(provider) || 0;
    this.requestQueue.set(provider, currentRequests + 1);
    
    try {
      let response: AIResponse;
      
      switch (provider) {
        case 'openai':
          response = await this.callOpenAI(request);
          break;
        case 'anthropic':
          response = await this.callAnthropic(request);
          break;
        case 'google':
          response = await this.callGoogle(request);
          break;
        case 'fallback':
          response = await this.callFallback(request);
          break;
        default:
          throw new Error(`Unknown provider: ${provider}`);
      }
      
      response.responseTime = Date.now() - startTime;
      return response;
    } finally {
      // Decrement request counter
      this.requestQueue.set(provider, Math.max(0, currentRequests));
    }
  }

  private async callOpenAI(request: AIRequest): Promise<AIResponse> {
    const completion = await this.openaiClient.chat.completions.create({
      model: request.model || 'gpt-4',
      messages: [{ role: 'user', content: request.prompt }],
      max_tokens: request.maxTokens || 1000,
      temperature: request.temperature || 0.7
    });

    const content = completion.choices[0]?.message?.content || '';
    const tokensUsed = completion.usage?.total_tokens || 0;
    const config = this.providerConfigs.get('openai')!;
    
    return {
      content,
      provider: 'openai',
      model: request.model || 'gpt-4',
      tokensUsed,
      cost: tokensUsed * config.costPerToken,
      responseTime: 0, // Will be set by caller
      confidence: 0.9 // High confidence for GPT-4
    };
  }

  private async callAnthropic(request: AIRequest): Promise<AIResponse> {
    const message = await this.anthropicClient.messages.create({
      model: request.model || 'claude-3-sonnet-20240229',
      max_tokens: request.maxTokens || 1000,
      temperature: request.temperature || 0.7,
      messages: [{ role: 'user', content: request.prompt }]
    });

    const content = message.content[0]?.type === 'text' ? message.content[0].text : '';
    const tokensUsed = message.usage?.input_tokens + message.usage?.output_tokens || 0;
    const config = this.providerConfigs.get('anthropic')!;
    
    return {
      content,
      provider: 'anthropic',
      model: request.model || 'claude-3-sonnet-20240229',
      tokensUsed,
      cost: tokensUsed * config.costPerToken,
      responseTime: 0,
      confidence: 0.85 // High confidence for Claude
    };
  }

  private async callGoogle(request: AIRequest): Promise<AIResponse> {
    const model = this.googleClient.getGenerativeModel({ 
      model: request.model || 'gemini-pro' 
    });
    
    const result = await model.generateContent(request.prompt);
    const response = await result.response;
    const content = response.text();
    
    // Estimate tokens (Google doesn't provide exact count)
    const estimatedTokens = Math.ceil(content.length / 4);
    const config = this.providerConfigs.get('google')!;
    
    return {
      content,
      provider: 'google',
      model: request.model || 'gemini-pro',
      tokensUsed: estimatedTokens,
      cost: estimatedTokens * config.costPerToken,
      responseTime: 0,
      confidence: 0.8 // Good confidence for Gemini
    };
  }

  private async callFallback(request: AIRequest): Promise<AIResponse> {
    // Simple template-based fallback response
    const templates = {
      'campaign_generation': 'Based on the provided information, here is a basic campaign recommendation: Focus on your target audience with clear messaging and appropriate budget allocation.',
      'ad_copy': 'Create compelling ad copy that highlights your unique value proposition and includes a clear call-to-action.',
      'audience_targeting': 'Target audiences based on demographics, interests, and behaviors relevant to your business.',
      'default': 'I apologize, but I\'m currently unable to provide a detailed response. Please try again later or contact support.'
    };
    
    const content = templates[request.operation as keyof typeof templates] || templates.default;
    
    return {
      content,
      provider: 'fallback',
      model: 'template-based',
      tokensUsed: Math.ceil(content.length / 4),
      cost: 0,
      responseTime: 0,
      confidence: 0.3 // Low confidence for fallback
    };
  }

  private async evaluateResponseQuality(content: string, request: AIRequest): Promise<QualityMetrics> {
    // Simple quality evaluation based on content characteristics
    const coherence = this.evaluateCoherence(content);
    const relevance = this.evaluateRelevance(content, request.prompt);
    const completeness = this.evaluateCompleteness(content, request);
    const accuracy = this.evaluateAccuracy(content);
    
    const overall = (coherence + relevance + completeness + accuracy) / 4;
    
    return {
      coherence,
      relevance,
      completeness,
      accuracy,
      overall
    };
  }

  private evaluateCoherence(content: string): number {
    // Basic coherence check
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgSentenceLength = sentences.reduce((sum, s) => sum + s.length, 0) / sentences.length;
    
    // Penalize very short or very long sentences
    if (avgSentenceLength < 20 || avgSentenceLength > 200) return 0.6;
    return 0.8;
  }

  private evaluateRelevance(content: string, prompt: string): number {
    // Simple keyword overlap check
    const promptWords = prompt.toLowerCase().split(/\W+/).filter(w => w.length > 3);
    const contentWords = content.toLowerCase().split(/\W+/);
    
    const overlap = promptWords.filter(word => contentWords.includes(word)).length;
    return Math.min(overlap / promptWords.length * 2, 1);
  }

  private evaluateCompleteness(content: string, request: AIRequest): number {
    // Check if response meets minimum length requirements
    const minLength = request.maxTokens ? request.maxTokens * 0.3 : 100;
    return Math.min(content.length / minLength, 1);
  }

  private evaluateAccuracy(content: string): number {
    // Basic accuracy check (no obvious errors)
    const hasNumbers = /\d/.test(content);
    const hasStructure = /[\n\r]|[.!?]/.test(content);
    
    return hasNumbers && hasStructure ? 0.8 : 0.7;
  }

  private updateProviderHealth(provider: AIProvider, success: boolean, responseTime: number): void {
    const health = this.providerHealth.get(provider);
    if (!health) return;
    
    health.lastCheck = new Date();
    health.responseTime = responseTime;
    
    if (success) {
      health.consecutiveFailures = 0;
      health.status = responseTime > 10000 ? 'degraded' : 'healthy';
    } else {
      health.consecutiveFailures++;
      if (health.consecutiveFailures >= 3) {
        health.status = 'down';
      } else if (health.consecutiveFailures >= 2) {
        health.status = 'degraded';
      }
    }
    
    this.providerHealth.set(provider, health);
  }

  private startHealthMonitoring(): void {
    this.healthCheckInterval = setInterval(async () => {
      await this.performHealthChecks();
    }, 60000); // Check every minute
  }

  private async performHealthChecks(): Promise<void> {
    for (const [provider, config] of this.providerConfigs) {
      if (!config.enabled || provider === 'fallback') continue;
      
      try {
        const startTime = Date.now();
        await this.testProvider(provider);
        this.updateProviderHealth(provider, true, Date.now() - startTime);
      } catch (error) {
        this.updateProviderHealth(provider, false, 0);
        logger.warn(`Health check failed for provider ${provider}:`, error);
      }
    }
  }

  private async testProvider(provider: AIProvider): Promise<void> {
    const testRequest: AIRequest = {
      prompt: 'Test',
      maxTokens: 10,
      userId: 'health-check',
      operation: 'health_check'
    };
    
    await this.callProvider(provider, testRequest);
  }

  private async handleProviderFailure(context: any): Promise<AIResponse> {
    const { request } = context;
    
    // Try next available provider
    const availableProviders = Array.from(this.providerConfigs.entries())
      .filter(([provider, config]) => {
        const health = this.providerHealth.get(provider);
        return config.enabled && health?.status !== 'down' && provider !== 'fallback';
      })
      .sort((a, b) => a[1].priority - b[1].priority);
    
    for (const [provider] of availableProviders) {
      try {
        return await this.callProvider(provider, request);
      } catch (error) {
        logger.warn(`Fallback provider ${provider} also failed:`, error);
        continue;
      }
    }
    
    // If all providers fail, use fallback
    return await this.callFallback(request);
  }

  private async handleRateLimit(context: any): Promise<AIResponse> {
    const { request } = context;
    
    // Find provider with available capacity
    for (const [provider, config] of this.providerConfigs) {
      const currentRequests = this.requestQueue.get(provider) || 0;
      const health = this.providerHealth.get(provider);
      
      if (
        config.enabled &&
        currentRequests < config.rateLimitPerMinute &&
        health?.status === 'healthy'
      ) {
        return await this.callProvider(provider, request);
      }
    }
    
    // If no provider available, use fallback
    return await this.callFallback(request);
  }

  private async getCachedResponse(context: any): Promise<AIResponse> {
    const { request } = context;
    
    try {
      // Look for similar cached responses
      const cached = await prisma.userActivity.findFirst({
        where: {
          action: 'ai_generation',
          resource: request.operation,
          metadata: {
            path: ['prompt'],
            string_contains: request.prompt.substring(0, 50)
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      
      if (cached && cached.metadata) {
        const metadata = cached.metadata as any;
        return {
          content: metadata.response || 'Cached response not available',
          provider: 'fallback',
          model: 'cached',
          tokensUsed: 0,
          cost: 0,
          responseTime: 0,
          confidence: 0.5
        };
      }
    } catch (error) {
      logger.warn('Failed to retrieve cached response:', error);
    }
    
    // If no cache available, use fallback
    return await this.callFallback(request);
  }

  private async logAIUsage(
    request: AIRequest,
    response: AIResponse,
    status: 'success' | 'error'
  ): Promise<void> {
    try {
      await prisma.userActivity.create({
        data: {
          userId: request.userId,
          action: 'ai_generation',
          resource: request.operation,
          metadata: {
            provider: response.provider,
            model: response.model,
            tokensUsed: response.tokensUsed,
            cost: response.cost,
            responseTime: response.responseTime,
            confidence: response.confidence,
            status,
            prompt: request.prompt.substring(0, 200), // Store first 200 chars
            response: status === 'success' ? response.content.substring(0, 500) : undefined
          }
        }
      });
    } catch (error) {
      logger.error('Failed to log AI usage:', error);
    }
  }

  public getProviderHealth(): Map<AIProvider, ProviderHealth> {
    return new Map(this.providerHealth);
  }

  public getProviderConfigs(): Map<AIProvider, AIProviderConfig> {
    return new Map(this.providerConfigs);
  }

  public async getUsageStats(userId: string, timeframe: 'hour' | 'day' | 'month' = 'day'): Promise<any> {
    const timeAgo = new Date();
    switch (timeframe) {
      case 'hour':
        timeAgo.setHours(timeAgo.getHours() - 1);
        break;
      case 'day':
        timeAgo.setDate(timeAgo.getDate() - 1);
        break;
      case 'month':
        timeAgo.setMonth(timeAgo.getMonth() - 1);
        break;
    }
    
    const usage = await prisma.userActivity.findMany({
      where: {
        userId,
        action: 'ai_generation',
        createdAt: { gte: timeAgo }
      }
    });
    
    return {
      totalRequests: usage.length,
      totalCost: usage.reduce((sum, u) => sum + ((u.metadata as any)?.cost || 0), 0),
      totalTokens: usage.reduce((sum, u) => sum + ((u.metadata as any)?.tokensUsed || 0), 0),
      avgResponseTime: usage.reduce((sum, u) => sum + ((u.metadata as any)?.responseTime || 0), 0) / usage.length,
      providerBreakdown: usage.reduce((acc, u) => {
        const provider = (u.metadata as any)?.provider || 'unknown';
        acc[provider] = (acc[provider] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    };
  }

  public destroy(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
  }
}

export { MultiProviderAIService, AIRequest, AIResponse, AIProvider, ProviderHealth };
export const multiProviderAIService = MultiProviderAIService.getInstance();
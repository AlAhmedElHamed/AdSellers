import { OpenAIService } from './OpenAIService';
import { ClaudeService } from './ClaudeService';
import { GeminiService } from './GeminiService';
import { logger } from '../../../utils/logger';

export interface AIProvider {
  name: string;
  service: OpenAIService | ClaudeService | GeminiService;
  capabilities: {
    textGeneration: boolean;
    codeGeneration: boolean;
    analysis: boolean;
    reasoning: boolean;
    creativity: boolean;
    longContext: boolean;
    multimodal: boolean;
  };
  pricing: {
    inputTokenCost: number; // per 1K tokens
    outputTokenCost: number; // per 1K tokens
    currency: string;
  };
  limits: {
    maxTokens: number;
    maxRequestsPerMinute: number;
    contextWindow: number;
  };
  performance: {
    averageLatency: number; // milliseconds
    reliability: number; // 0-100
    quality: number; // 0-100
  };
  status: 'active' | 'inactive' | 'maintenance';
}

export interface AIRequest {
  task: 'text-generation' | 'code-generation' | 'analysis' | 'reasoning' | 'creativity' | 'translation' | 'summarization';
  priority: 'low' | 'medium' | 'high' | 'critical';
  maxTokens?: number;
  temperature?: number;
  requiresLongContext?: boolean;
  costSensitive?: boolean;
  qualityRequired?: 'basic' | 'standard' | 'high' | 'premium';
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;
  metadata?: {
    userId?: string;
    sessionId?: string;
    requestId?: string;
  };
}

export interface AIResponse {
  content: string;
  provider: string;
  model: string;
  tokensUsed: {
    input: number;
    output: number;
    total: number;
  };
  cost: {
    amount: number;
    currency: string;
  };
  latency: number;
  quality: number;
  metadata: {
    requestId: string;
    timestamp: Date;
    processingTime: number;
  };
}

export interface ProviderSelection {
  provider: AIProvider;
  reason: string;
  confidence: number;
  alternatives: {
    provider: string;
    score: number;
    reason: string;
  }[];
}

export interface UsageStats {
  totalRequests: number;
  totalCost: number;
  averageLatency: number;
  providerDistribution: Record<string, number>;
  taskDistribution: Record<string, number>;
  errorRate: number;
  costSavings: number;
}

export class MultiProviderAISystem {
  private providers: Map<string, AIProvider> = new Map();
  private usageStats: UsageStats;
  private requestHistory: AIResponse[] = [];
  private maxHistorySize = 1000;

  constructor() {
    this.initializeProviders();
    this.usageStats = {
      totalRequests: 0,
      totalCost: 0,
      averageLatency: 0,
      providerDistribution: {},
      taskDistribution: {},
      errorRate: 0,
      costSavings: 0
    };
  }

  /**
   * Initialize AI providers with their configurations
   */
  private initializeProviders(): void {
    // OpenAI Provider
    const openAIProvider: AIProvider = {
      name: 'openai',
      service: new OpenAIService(),
      capabilities: {
        textGeneration: true,
        codeGeneration: true,
        analysis: true,
        reasoning: true,
        creativity: true,
        longContext: true,
        multimodal: false
      },
      pricing: {
        inputTokenCost: 0.01, // $0.01 per 1K tokens (GPT-4)
        outputTokenCost: 0.03, // $0.03 per 1K tokens
        currency: 'USD'
      },
      limits: {
        maxTokens: 4096,
        maxRequestsPerMinute: 60,
        contextWindow: 128000
      },
      performance: {
        averageLatency: 2000,
        reliability: 95,
        quality: 90
      },
      status: 'active'
    };

    // Claude Provider
    const claudeProvider: AIProvider = {
      name: 'claude',
      service: new ClaudeService(),
      capabilities: {
        textGeneration: true,
        codeGeneration: true,
        analysis: true,
        reasoning: true,
        creativity: true,
        longContext: true,
        multimodal: false
      },
      pricing: {
        inputTokenCost: 0.008, // $0.008 per 1K tokens (Claude-3)
        outputTokenCost: 0.024, // $0.024 per 1K tokens
        currency: 'USD'
      },
      limits: {
        maxTokens: 4096,
        maxRequestsPerMinute: 50,
        contextWindow: 200000
      },
      performance: {
        averageLatency: 2500,
        reliability: 93,
        quality: 92
      },
      status: 'active'
    };

    // Gemini Provider
    const geminiProvider: AIProvider = {
      name: 'gemini',
      service: new GeminiService(),
      capabilities: {
        textGeneration: true,
        codeGeneration: true,
        analysis: true,
        reasoning: true,
        creativity: true,
        longContext: true,
        multimodal: true
      },
      pricing: {
        inputTokenCost: 0.00025, // $0.00025 per 1K tokens (Gemini Pro)
        outputTokenCost: 0.0005, // $0.0005 per 1K tokens
        currency: 'USD'
      },
      limits: {
        maxTokens: 2048,
        maxRequestsPerMinute: 60,
        contextWindow: 32000
      },
      performance: {
        averageLatency: 1800,
        reliability: 94,
        quality: 88
      },
      status: 'active'
    };

    this.providers.set('openai', openAIProvider);
    this.providers.set('claude', claudeProvider);
    this.providers.set('gemini', geminiProvider);

    logger.info('Multi-provider AI system initialized', {
      providers: Array.from(this.providers.keys())
    });
  }

  /**
   * Process AI request with intelligent provider selection
   */
  async processRequest(request: AIRequest): Promise<AIResponse> {
    const startTime = Date.now();
    const requestId = this.generateRequestId();

    try {
      logger.info('Processing AI request', {
        requestId,
        task: request.task,
        priority: request.priority
      });

      // Select optimal provider
      const selection = await this.selectProvider(request);
      
      logger.info('Provider selected', {
        requestId,
        provider: selection.provider.name,
        reason: selection.reason,
        confidence: selection.confidence
      });

      // Execute request
      const response = await this.executeRequest(request, selection.provider, requestId);
      
      // Update statistics
      this.updateUsageStats(response);
      
      // Store in history
      this.addToHistory(response);

      logger.info('AI request completed', {
        requestId,
        provider: response.provider,
        latency: response.latency,
        cost: response.cost.amount
      });

      return response;

    } catch (error: any) {
      logger.error('AI request failed', {
        requestId,
        error: error.message
      });

      // Try fallback provider
      return await this.handleFailover(request, requestId, error);
    }
  }

  /**
   * Select optimal provider based on request requirements
   */
  private async selectProvider(request: AIRequest): Promise<ProviderSelection> {
    const activeProviders = Array.from(this.providers.values())
      .filter(p => p.status === 'active');

    if (activeProviders.length === 0) {
      throw new Error('No active AI providers available');
    }

    const scores = activeProviders.map(provider => {
      let score = 0;
      let reasons: string[] = [];

      // Task capability matching
      if (this.providerSupportsTask(provider, request.task)) {
        score += 30;
        reasons.push('supports task type');
      }

      // Cost optimization
      if (request.costSensitive) {
        const costScore = this.calculateCostScore(provider, request);
        score += costScore * 0.3;
        if (costScore > 20) reasons.push('cost-effective');
      }

      // Quality requirements
      const qualityScore = this.calculateQualityScore(provider, request.qualityRequired || 'standard');
      score += qualityScore * 0.25;
      if (qualityScore > 20) reasons.push('high quality');

      // Performance requirements
      if (request.priority === 'critical' || request.priority === 'high') {
        const performanceScore = (provider.performance.reliability / 100) * 20;
        score += performanceScore;
        if (performanceScore > 15) reasons.push('high reliability');
      }

      // Context window requirements
      if (request.requiresLongContext) {
        if (provider.capabilities.longContext && provider.limits.contextWindow > 100000) {
          score += 15;
          reasons.push('long context support');
        }
      }

      // Load balancing (prefer less used providers)
      const usage = this.usageStats.providerDistribution[provider.name] || 0;
      const totalUsage = Object.values(this.usageStats.providerDistribution).reduce((a, b) => a + b, 0);
      if (totalUsage > 0) {
        const usageRatio = usage / totalUsage;
        score += (1 - usageRatio) * 10; // Bonus for less used providers
        if (usageRatio < 0.4) reasons.push('load balancing');
      }

      return {
        provider,
        score,
        reasons: reasons.join(', ')
      };
    });

    // Sort by score and select best
    scores.sort((a, b) => b.score - a.score);
    const selected = scores[0];
    const alternatives = scores.slice(1, 3).map(s => ({
      provider: s.provider.name,
      score: s.score,
      reason: s.reasons
    }));

    return {
      provider: selected.provider,
      reason: selected.reasons,
      confidence: Math.min(100, selected.score),
      alternatives
    };
  }

  /**
   * Execute request with selected provider
   */
  private async executeRequest(
    request: AIRequest,
    provider: AIProvider,
    requestId: string
  ): Promise<AIResponse> {
    const startTime = Date.now();

    let response: any;
    if (provider.name === 'openai') {
      response = await (provider.service as OpenAIService).generateCompletion({
        messages: request.messages,
        model: 'gpt-4',
        temperature: request.temperature || 0.7,
        maxTokens: request.maxTokens || 1000
      });
    } else if (provider.name === 'claude') {
      response = await (provider.service as ClaudeService).generateCompletion({
        messages: request.messages,
        model: 'claude-3-sonnet-20240229',
        temperature: request.temperature || 0.7,
        maxTokens: request.maxTokens || 1000
      });
    } else {
      throw new Error(`Unsupported provider: ${provider.name}`);
    }

    const endTime = Date.now();
    const latency = endTime - startTime;

    // Calculate tokens and cost
    const inputTokens = this.estimateTokens(request.messages.map(m => m.content).join(' '));
    const outputTokens = this.estimateTokens(response.content);
    const totalTokens = inputTokens + outputTokens;

    const cost = {
      amount: (inputTokens / 1000) * provider.pricing.inputTokenCost + 
              (outputTokens / 1000) * provider.pricing.outputTokenCost,
      currency: provider.pricing.currency
    };

    return {
      content: response.content,
      provider: provider.name,
      model: response.model || 'unknown',
      tokensUsed: {
        input: inputTokens,
        output: outputTokens,
        total: totalTokens
      },
      cost,
      latency,
      quality: provider.performance.quality,
      metadata: {
        requestId,
        timestamp: new Date(),
        processingTime: latency
      }
    };
  }

  /**
   * Handle provider failover
   */
  private async handleFailover(
    request: AIRequest,
    requestId: string,
    originalError: Error
  ): Promise<AIResponse> {
    logger.warn('Attempting failover', { requestId, originalError: originalError.message });

    const activeProviders = Array.from(this.providers.values())
      .filter(p => p.status === 'active');

    for (const provider of activeProviders) {
      try {
        logger.info('Trying failover provider', {
          requestId,
          provider: provider.name
        });

        const response = await this.executeRequest(request, provider, requestId);
        
        // Mark as failover in metadata
        response.metadata = {
          ...response.metadata,
          failover: true,
          originalError: originalError.message
        } as any;

        return response;
      } catch (error: any) {
        logger.warn('Failover provider failed', {
          requestId,
          provider: provider.name,
          error: error.message
        });
        continue;
      }
    }

    throw new Error(`All providers failed. Original error: ${originalError.message}`);
  }

  /**
   * Check if provider supports task type
   */
  private providerSupportsTask(provider: AIProvider, task: string): boolean {
    switch (task) {
      case 'text-generation':
        return provider.capabilities.textGeneration;
      case 'code-generation':
        return provider.capabilities.codeGeneration;
      case 'analysis':
        return provider.capabilities.analysis;
      case 'reasoning':
        return provider.capabilities.reasoning;
      case 'creativity':
        return provider.capabilities.creativity;
      default:
        return true; // Assume supported for unknown tasks
    }
  }

  /**
   * Calculate cost score for provider
   */
  private calculateCostScore(provider: AIProvider, request: AIRequest): number {
    const estimatedTokens = this.estimateTokens(
      request.messages.map(m => m.content).join(' ')
    ) + (request.maxTokens || 1000);

    const estimatedCost = (estimatedTokens / 1000) * 
      (provider.pricing.inputTokenCost + provider.pricing.outputTokenCost);

    // Lower cost = higher score (inverse relationship)
    return Math.max(0, 30 - (estimatedCost * 10));
  }

  /**
   * Calculate quality score for provider
   */
  private calculateQualityScore(provider: AIProvider, required: string): number {
    const qualityThresholds = {
      basic: 70,
      standard: 80,
      high: 90,
      premium: 95
    };

    const threshold = qualityThresholds[required as keyof typeof qualityThresholds] || 80;
    
    if (provider.performance.quality >= threshold) {
      return 25;
    } else if (provider.performance.quality >= threshold - 10) {
      return 15;
    } else {
      return 5;
    }
  }

  /**
   * Estimate token count (rough approximation)
   */
  private estimateTokens(text: string): number {
    // Rough estimation: ~4 characters per token
    return Math.ceil(text.length / 4);
  }

  /**
   * Update usage statistics
   */
  private updateUsageStats(response: AIResponse): void {
    this.usageStats.totalRequests++;
    this.usageStats.totalCost += response.cost.amount;
    
    // Update average latency
    this.usageStats.averageLatency = 
      (this.usageStats.averageLatency * (this.usageStats.totalRequests - 1) + response.latency) / 
      this.usageStats.totalRequests;

    // Update provider distribution
    this.usageStats.providerDistribution[response.provider] = 
      (this.usageStats.providerDistribution[response.provider] || 0) + 1;
  }

  /**
   * Add response to history
   */
  private addToHistory(response: AIResponse): void {
    this.requestHistory.push(response);
    
    // Maintain history size limit
    if (this.requestHistory.length > this.maxHistorySize) {
      this.requestHistory = this.requestHistory.slice(-this.maxHistorySize);
    }
  }

  /**
   * Generate unique request ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get usage statistics
   */
  getUsageStats(): UsageStats {
    return { ...this.usageStats };
  }

  /**
   * Get provider status
   */
  getProviderStatus(): Array<{ name: string; status: string; performance: any }> {
    return Array.from(this.providers.values()).map(p => ({
      name: p.name,
      status: p.status,
      performance: p.performance
    }));
  }

  /**
   * Update provider status
   */
  updateProviderStatus(providerName: string, status: 'active' | 'inactive' | 'maintenance'): void {
    const provider = this.providers.get(providerName);
    if (provider) {
      provider.status = status;
      logger.info('Provider status updated', { provider: providerName, status });
    }
  }

  /**
   * Get recent request history
   */
  getRequestHistory(limit: number = 50): AIResponse[] {
    return this.requestHistory.slice(-limit);
  }

  /**
   * Calculate cost savings from intelligent routing
   */
  calculateCostSavings(): number {
    if (this.requestHistory.length === 0) return 0;

    // Calculate what cost would have been with most expensive provider
    const mostExpensiveProvider = Array.from(this.providers.values())
      .reduce((max, p) => 
        (p.pricing.inputTokenCost + p.pricing.outputTokenCost) > 
        (max.pricing.inputTokenCost + max.pricing.outputTokenCost) ? p : max
      );

    const wouldBeCost = this.requestHistory.reduce((total, response) => {
      const tokens = response.tokensUsed.total;
      const cost = (tokens / 1000) * 
        (mostExpensiveProvider.pricing.inputTokenCost + mostExpensiveProvider.pricing.outputTokenCost);
      return total + cost;
    }, 0);

    return wouldBeCost - this.usageStats.totalCost;
  }
}
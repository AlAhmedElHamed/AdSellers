import { config } from '../../../config/index';
import { logger } from '../../../utils/logger';

export interface AIServiceConfig {
  primaryProvider: string;
  fallbackProviders: string[];
  maxRetries: number;
  timeout: number;
  costLimits: {
    free: number;
    pro: number;
    enterprise: number;
  };
  rateLimits: {
    requestsPerMinute: number;
    requestsPerHour: number;
    requestsPerDay: number;
  };
  models: {
    openai: {
      primary: string;
      fallback: string;
      maxTokens: number;
      temperature: number;
    };
    claude: {
      primary: string;
      maxTokens: number;
      temperature: number;
    };
  };
  features: {
    websiteAnalysis: boolean;
    campaignGeneration: boolean;
    contentGeneration: boolean;
    performanceAnalysis: boolean;
  };
}

export interface ProviderConfig {
  name: string;
  apiKey: string;
  baseUrl?: string;
  timeout: number;
  maxRetries: number;
  rateLimits: {
    requestsPerMinute: number;
    requestsPerHour: number;
  };
  models: {
    [key: string]: {
      name: string;
      maxTokens: number;
      costPerToken: number;
    };
  };
}

export class AIConfigService {
  private config: AIServiceConfig;
  private providerConfigs: Map<string, ProviderConfig> = new Map();

  constructor() {
    this.config = this.loadConfiguration();
    this.initializeProviderConfigs();
    this.validateConfiguration();
  }

  private loadConfiguration(): AIServiceConfig {
    return {
      primaryProvider: process.env.AI_PRIMARY_PROVIDER || 'openai',
      fallbackProviders: (process.env.AI_FALLBACK_PROVIDERS || 'claude').split(','),
      maxRetries: parseInt(process.env.AI_MAX_RETRIES || '3'),
      timeout: parseInt(process.env.AI_SERVICE_TIMEOUT || '30000'),
      costLimits: {
        free: parseFloat(process.env.AI_COST_LIMIT_FREE || '10.00'),
        pro: parseFloat(process.env.AI_COST_LIMIT_PRO || '100.00'),
        enterprise: parseFloat(process.env.AI_COST_LIMIT_ENTERPRISE || '1000.00')
      },
      rateLimits: {
        requestsPerMinute: parseInt(process.env.AI_REQUESTS_PER_MINUTE || '60'),
        requestsPerHour: parseInt(process.env.AI_REQUESTS_PER_HOUR || '1000'),
        requestsPerDay: parseInt(process.env.AI_REQUESTS_PER_DAY || '10000')
      },
      models: {
        openai: {
          primary: config.ai.openai.modelPrimary,
          fallback: config.ai.openai.modelFallback,
          maxTokens: config.ai.openai.maxTokens,
          temperature: config.ai.openai.temperature
        },
        claude: {
          primary: config.ai.claude.model,
          maxTokens: config.ai.claude.maxTokens,
          temperature: 0.3
        }
      },
      features: {
        websiteAnalysis: process.env.AI_FEATURE_WEBSITE_ANALYSIS !== 'false',
        campaignGeneration: process.env.AI_FEATURE_CAMPAIGN_GENERATION !== 'false',
        contentGeneration: process.env.AI_FEATURE_CONTENT_GENERATION !== 'false',
        performanceAnalysis: process.env.AI_FEATURE_PERFORMANCE_ANALYSIS !== 'false'
      }
    };
  }

  private initializeProviderConfigs(): void {
    // OpenAI Configuration
    this.providerConfigs.set('openai', {
      name: 'openai',
      apiKey: config.ai.openai.apiKey,
      timeout: this.config.timeout,
      maxRetries: this.config.maxRetries,
      rateLimits: {
        requestsPerMinute: 60,
        requestsPerHour: 1000
      },
      models: {
        'gpt-4': {
          name: 'gpt-4',
          maxTokens: 8192,
          costPerToken: 0.00003 // $0.03 per 1K tokens
        },
        'gpt-4-turbo': {
          name: 'gpt-4-turbo',
          maxTokens: 128000,
          costPerToken: 0.00001 // $0.01 per 1K tokens
        },
        'gpt-3.5-turbo': {
          name: 'gpt-3.5-turbo',
          maxTokens: 4096,
          costPerToken: 0.0000015 // $0.0015 per 1K tokens
        }
      }
    });

    // Claude Configuration
    this.providerConfigs.set('claude', {
      name: 'claude',
      apiKey: config.ai.claude.apiKey,
      timeout: this.config.timeout,
      maxRetries: this.config.maxRetries,
      rateLimits: {
        requestsPerMinute: 50,
        requestsPerHour: 1000
      },
      models: {
        'claude-3-sonnet': {
          name: 'claude-3-sonnet-20240229',
          maxTokens: 200000,
          costPerToken: 0.000003 // $3 per 1M tokens
        },
        'claude-3-haiku': {
          name: 'claude-3-haiku-20240307',
          maxTokens: 200000,
          costPerToken: 0.00000025 // $0.25 per 1M tokens
        }
      }
    });
  }

  private validateConfiguration(): void {
    const errors: string[] = [];

    // Validate primary provider
    if (!this.providerConfigs.has(this.config.primaryProvider)) {
      errors.push(`Primary provider '${this.config.primaryProvider}' is not configured`);
    }

    // Validate fallback providers
    for (const provider of this.config.fallbackProviders) {
      if (!this.providerConfigs.has(provider)) {
        errors.push(`Fallback provider '${provider}' is not configured`);
      }
    }

    // Validate API keys
    for (const [name, providerConfig] of this.providerConfigs) {
      if (!providerConfig.apiKey) {
        errors.push(`API key missing for provider '${name}'`);
      }
    }

    // Validate cost limits
    if (this.config.costLimits.free >= this.config.costLimits.pro) {
      errors.push('Free tier cost limit must be less than pro tier');
    }
    if (this.config.costLimits.pro >= this.config.costLimits.enterprise) {
      errors.push('Pro tier cost limit must be less than enterprise tier');
    }

    if (errors.length > 0) {
      logger.error('AI configuration validation failed', { errors });
      throw new Error(`AI configuration validation failed: ${errors.join(', ')}`);
    }

    logger.info('AI configuration validated successfully', {
      primaryProvider: this.config.primaryProvider,
      fallbackProviders: this.config.fallbackProviders,
      enabledFeatures: Object.entries(this.config.features)
        .filter(([, enabled]) => enabled)
        .map(([feature]) => feature)
    });
  }

  getConfig(): AIServiceConfig {
    return { ...this.config };
  }

  getProviderConfig(providerName: string): ProviderConfig | undefined {
    return this.providerConfigs.get(providerName);
  }

  getAllProviderConfigs(): Map<string, ProviderConfig> {
    return new Map(this.providerConfigs);
  }

  getCostLimit(tier: 'free' | 'pro' | 'enterprise'): number {
    return this.config.costLimits[tier];
  }

  getRateLimit(type: 'requestsPerMinute' | 'requestsPerHour' | 'requestsPerDay'): number {
    return this.config.rateLimits[type];
  }

  isFeatureEnabled(feature: keyof AIServiceConfig['features']): boolean {
    return this.config.features[feature];
  }

  getModelConfig(provider: string, model: string): any {
    const providerConfig = this.providerConfigs.get(provider);
    return providerConfig?.models[model];
  }

  estimateCost(provider: string, model: string, tokens: number): number {
    const modelConfig = this.getModelConfig(provider, model);
    if (!modelConfig) {
      logger.warn(`Model config not found for ${provider}:${model}`);
      return 0;
    }
    return tokens * modelConfig.costPerToken;
  }

  getOptimalModel(provider: string, complexity: 'low' | 'medium' | 'high'): string {
    const providerConfig = this.providerConfigs.get(provider);
    if (!providerConfig) {
      throw new Error(`Provider ${provider} not found`);
    }

    if (provider === 'openai') {
      switch (complexity) {
        case 'low':
          return 'gpt-3.5-turbo';
        case 'medium':
          return 'gpt-4';
        case 'high':
          return 'gpt-4-turbo';
        default:
          return 'gpt-4';
      }
    }

    if (provider === 'claude') {
      switch (complexity) {
        case 'low':
          return 'claude-3-haiku';
        case 'medium':
        case 'high':
          return 'claude-3-sonnet';
        default:
          return 'claude-3-sonnet';
      }
    }

    throw new Error(`Optimal model selection not implemented for provider ${provider}`);
  }

  updateConfig(updates: Partial<AIServiceConfig>): void {
    this.config = { ...this.config, ...updates };
    this.validateConfiguration();
    logger.info('AI configuration updated', { updates });
  }

  // Health check for all providers
  async checkProvidersHealth(): Promise<{ [provider: string]: boolean }> {
    const health: { [provider: string]: boolean } = {};

    for (const [name] of this.providerConfigs) {
      try {
        // This would be implemented by each provider's health check method
        health[name] = true; // Placeholder
      } catch (error) {
        health[name] = false;
        logger.error(`Health check failed for provider ${name}`, { error });
      }
    }

    return health;
  }

  // Get configuration summary for monitoring
  getConfigSummary(): any {
    return {
      primaryProvider: this.config.primaryProvider,
      fallbackProviders: this.config.fallbackProviders,
      enabledFeatures: Object.entries(this.config.features)
        .filter(([, enabled]) => enabled)
        .map(([feature]) => feature),
      costLimits: this.config.costLimits,
      rateLimits: this.config.rateLimits,
      providersConfigured: Array.from(this.providerConfigs.keys())
    };
  }
}

export const aiConfigService = new AIConfigService();
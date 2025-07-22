import OpenAI from 'openai';
import { config } from '../../../config/index.js';
import { logger } from '../../../utils/logger.js';

export interface OpenAIResponse {
  content: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  model: string;
}

export interface OpenAIError {
  error: string;
  code?: string;
  type?: string;
}

export class OpenAIService {
  private client: OpenAI;
  private requestCount: number = 0;
  private lastResetTime: number = Date.now();
  private readonly maxRequestsPerMinute = 60;

  constructor() {
    if (!config.ai.openai.apiKey) {
      throw new Error('OpenAI API key is required');
    }

    this.client = new OpenAI({
      apiKey: config.ai.openai.apiKey,
    });
  }

  /**
   * Rate limiting check
   */
  private checkRateLimit(): boolean {
    const now = Date.now();
    const timeSinceReset = now - this.lastResetTime;

    // Reset counter every minute
    if (timeSinceReset >= 60000) {
      this.requestCount = 0;
      this.lastResetTime = now;
    }

    if (this.requestCount >= this.maxRequestsPerMinute) {
      logger.warn('OpenAI rate limit exceeded');
      return false;
    }

    this.requestCount++;
    return true;
  }

  /**
   * Analyze website content and extract business insights
   */
  async analyzeWebsiteContent(content: {
    title?: string;
    description?: string;
    headings: string[];
    bodyText: string;
    url: string;
  }): Promise<OpenAIResponse | OpenAIError> {
    if (!this.checkRateLimit()) {
      return { error: 'Rate limit exceeded. Please try again later.' };
    }

    try {
      const prompt = this.createWebsiteAnalysisPrompt(content);
      
      const response = await this.client.chat.completions.create({
        model: config.ai.openai.modelPrimary,
        messages: [
          {
            role: 'system',
            content: 'You are an expert business analyst specializing in website analysis and digital marketing strategy. Analyze websites and provide structured business insights.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: config.ai.openai.maxTokens,
        temperature: config.ai.openai.temperature,
      });

      const result = response.choices[0]?.message?.content;
      if (!result) {
        throw new Error('No response content received from OpenAI');
      }

      logger.info('OpenAI website analysis completed', {
        url: content.url,
        tokens: response.usage?.total_tokens
      });

      return {
        content: result,
        usage: response.usage,
        model: response.model
      };

    } catch (error: any) {
      logger.error('OpenAI API error:', error);
      
      // Try fallback model if primary fails
      if (error.code === 'model_not_found' || error.status === 404) {
        return this.analyzeWithFallbackModel(content);
      }

      return {
        error: error.message || 'OpenAI API request failed',
        code: error.code,
        type: error.type
      };
    }
  }

  /**
   * Generate campaign recommendations based on business analysis
   */
  async generateCampaignRecommendations(businessAnalysis: {
    businessType: string;
    industry: string;
    targetAudience: string;
    keyProducts: string[];
    competitiveAdvantages: string[];
    goals: string[];
  }): Promise<OpenAIResponse | OpenAIError> {
    if (!this.checkRateLimit()) {
      return { error: 'Rate limit exceeded. Please try again later.' };
    }

    try {
      const prompt = this.createCampaignRecommendationPrompt(businessAnalysis);
      
      const response = await this.client.chat.completions.create({
        model: config.ai.openai.modelPrimary,
        messages: [
          {
            role: 'system',
            content: 'You are an expert digital marketing strategist specializing in Meta Ads campaigns. Create detailed, actionable campaign recommendations with specific targeting, budgets, and creative strategies.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: config.ai.openai.maxTokens,
        temperature: config.ai.openai.temperature,
      });

      const result = response.choices[0]?.message?.content;
      if (!result) {
        throw new Error('No response content received from OpenAI');
      }

      logger.info('OpenAI campaign recommendations generated', {
        businessType: businessAnalysis.businessType,
        tokens: response.usage?.total_tokens
      });

      return {
        content: result,
        usage: response.usage,
        model: response.model
      };

    } catch (error: any) {
      logger.error('OpenAI campaign generation error:', error);
      return {
        error: error.message || 'Campaign recommendation generation failed',
        code: error.code,
        type: error.type
      };
    }
  }

  /**
   * Fallback to GPT-3.5-turbo if GPT-4 fails
   */
  private async analyzeWithFallbackModel(content: any): Promise<OpenAIResponse | OpenAIError> {
    try {
      logger.info('Attempting fallback to GPT-3.5-turbo');
      
      const prompt = this.createWebsiteAnalysisPrompt(content);
      
      const response = await this.client.chat.completions.create({
        model: config.ai.openai.modelFallback,
        messages: [
          {
            role: 'system',
            content: 'You are an expert business analyst. Analyze the website content and provide business insights.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: config.ai.openai.maxTokens,
        temperature: config.ai.openai.temperature,
      });

      const result = response.choices[0]?.message?.content;
      if (!result) {
        throw new Error('No response content received from fallback model');
      }

      return {
        content: result,
        usage: response.usage,
        model: response.model
      };

    } catch (error: any) {
      logger.error('Fallback model also failed:', error);
      return {
        error: 'Both primary and fallback models failed',
        code: error.code,
        type: error.type
      };
    }
  }

  /**
   * Create website analysis prompt
   */
  private createWebsiteAnalysisPrompt(content: {
    title?: string;
    description?: string;
    headings: string[];
    bodyText: string;
    url: string;
  }): string {
    return `
Analyze this website and provide a structured business analysis in JSON format:

Website URL: ${content.url}
Title: ${content.title || 'Not available'}
Description: ${content.description || 'Not available'}
Main Headings: ${content.headings.join(', ')}
Content Preview: ${content.bodyText.substring(0, 1000)}...

Please provide analysis in this exact JSON structure:
{
  "businessType": "e-commerce|service|b2b|b2c|nonprofit|other",
  "industry": "specific industry category",
  "companyName": "extracted company name",
  "primaryProducts": ["product1", "product2"],
  "targetAudience": "detailed target audience description",
  "valueProposition": "main value proposition",
  "competitiveAdvantages": ["advantage1", "advantage2"],
  "businessGoals": ["goal1", "goal2"],
  "brandTone": "professional|casual|luxury|friendly|technical",
  "geographicFocus": "local|national|international",
  "priceRange": "budget|mid-range|premium|luxury",
  "confidenceScore": 0.85
}

Base your analysis on the actual content provided. Be specific and actionable.`;
  }

  /**
   * Create campaign recommendation prompt
   */
  private createCampaignRecommendationPrompt(analysis: {
    businessType: string;
    industry: string;
    targetAudience: string;
    keyProducts: string[];
    competitiveAdvantages: string[];
    goals: string[];
  }): string {
    return `
Based on this business analysis, create 3 Meta Ads campaign recommendations in JSON format:

Business Type: ${analysis.businessType}
Industry: ${analysis.industry}
Target Audience: ${analysis.targetAudience}
Key Products: ${analysis.keyProducts.join(', ')}
Competitive Advantages: ${analysis.competitiveAdvantages.join(', ')}
Business Goals: ${analysis.goals.join(', ')}

Provide recommendations in this exact JSON structure:
{
  "campaigns": [
    {
      "name": "Campaign Name",
      "objective": "CONVERSIONS|TRAFFIC|AWARENESS|ENGAGEMENT",
      "budget": {
        "daily": 50,
        "total": 1500,
        "currency": "USD"
      },
      "targeting": {
        "demographics": {
          "ageMin": 25,
          "ageMax": 45,
          "genders": ["male", "female"]
        },
        "interests": ["interest1", "interest2"],
        "behaviors": ["behavior1", "behavior2"],
        "locations": ["United States"]
      },
      "adSets": [
        {
          "name": "Ad Set Name",
          "budget": 25,
          "targeting": "specific targeting details",
          "placement": ["facebook_feeds", "instagram_feeds"]
        }
      ],
      "creativeStrategy": {
        "adFormat": "single_image|carousel|video|collection",
        "headline": "Compelling headline",
        "primaryText": "Engaging primary text",
        "callToAction": "LEARN_MORE|SHOP_NOW|SIGN_UP|CONTACT_US",
        "visualStyle": "description of visual approach"
      },
      "expectedResults": {
        "reach": 10000,
        "clicks": 500,
        "conversions": 25,
        "costPerResult": 2.0
      },
      "priority": "high|medium|low",
      "reasoning": "Why this campaign is recommended"
    }
  ],
  "overallStrategy": "High-level strategy explanation",
  "keyRecommendations": ["recommendation1", "recommendation2"],
  "successMetrics": ["metric1", "metric2"]
}

Make recommendations specific, actionable, and based on current Meta Ads best practices.`;
  }

  /**
   * Generate completion for any prompt
   */
  async generateCompletion(prompt: string, systemPrompt?: string): Promise<OpenAIResponse | OpenAIError> {
    if (!this.checkRateLimit()) {
      return { error: 'Rate limit exceeded. Please try again later.' };
    }

    try {
      const response = await this.client.chat.completions.create({
        model: config.ai.openai.modelPrimary,
        messages: [
          {
            role: 'system',
            content: systemPrompt || 'You are a helpful AI assistant.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: config.ai.openai.maxTokens,
        temperature: config.ai.openai.temperature,
      });

      const result = response.choices[0]?.message?.content;
      if (!result) {
        throw new Error('No response content received from OpenAI');
      }

      logger.info('OpenAI completion generated', {
        tokens: response.usage?.total_tokens
      });

      return {
        content: result,
        usage: response.usage,
        model: response.model
      };

    } catch (error: any) {
      logger.error('OpenAI completion error:', error);
      return {
        error: error.message || 'OpenAI completion failed',
        code: error.code,
        type: error.type
      };
    }
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.chat.completions.create({
        model: config.ai.openai.modelFallback,
        messages: [{ role: 'user', content: 'Test connection' }],
        max_tokens: 10,
      });
      
      logger.info('OpenAI connection test successful');
      return true;
    } catch (error) {
      logger.error('OpenAI connection test failed:', error);
      return false;
    }
  }

  /**
   * Get current usage stats
   */
  getUsageStats() {
    return {
      requestCount: this.requestCount,
      lastResetTime: this.lastResetTime,
      maxRequestsPerMinute: this.maxRequestsPerMinute
    };
  }
}

export const openAIService = new OpenAIService();
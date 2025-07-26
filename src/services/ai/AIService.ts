import { aiServiceManager } from './AIServiceManager';
import { MultiProviderAISystem, AIRequest, AIResponse } from './core/MultiProviderAISystem';
import { logger } from '../../utils/logger';

/**
 * Simple AIService wrapper around AIServiceManager
 * Provides a simplified interface for basic AI operations
 */
export class AIService {
  private multiProviderAI: MultiProviderAISystem | null = null;

  constructor() {
    // MultiProviderAI will be initialized lazily
  }

  /**
   * Initialize the AI service
   */
  async initialize(): Promise<void> {
    await aiServiceManager.initialize();
    if (!this.multiProviderAI) {
      this.multiProviderAI = new MultiProviderAISystem();
    }
  }

  /**
   * Get or initialize the MultiProviderAI system
   */
  private async getMultiProviderAI(): Promise<MultiProviderAISystem> {
    if (!this.multiProviderAI) {
      await this.initialize();
    }
    return this.multiProviderAI!;
  }

  /**
   * Generate text using AI
   */
  async generateText(
    prompt: string,
    options: {
      maxTokens?: number;
      temperature?: number;
      userId?: string;
    } = {}
  ): Promise<string> {
    try {
      const multiProviderAI = await this.getMultiProviderAI();
      const request: AIRequest = {
        task: 'text-generation',
        priority: 'medium',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        maxTokens: options.maxTokens || 1000,
        temperature: options.temperature || 0.7,
        metadata: {
          userId: options.userId
        }
      };

      const response = await multiProviderAI.processRequest(request);
      return response.content;
    } catch (error: any) {
      logger.error('AI text generation failed:', error);
      throw new Error(`AI text generation failed: ${error.message}`);
    }
  }

  /**
   * Analyze content using AI
   */
  async analyzeContent(
    content: string,
    analysisType: string,
    options: {
      userId?: string;
    } = {}
  ): Promise<any> {
    try {
      const multiProviderAI = await this.getMultiProviderAI();
      const prompt = `Analyze the following content for ${analysisType}:\n\n${content}`;
      
      const request: AIRequest = {
        task: 'analysis',
        priority: 'medium',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        maxTokens: 1500,
        temperature: 0.3,
        metadata: {
          userId: options.userId
        }
      };

      const response = await multiProviderAI.processRequest(request);
      
      // Try to parse as JSON, fallback to plain text
      try {
        return JSON.parse(response.content);
      } catch {
        return { analysis: response.content };
      }
    } catch (error: any) {
      logger.error('AI content analysis failed:', error);
      throw new Error(`AI content analysis failed: ${error.message}`);
    }
  }

  /**
   * Generate recommendations using AI
   */
  async generateRecommendations(
    context: any,
    type: string,
    options: {
      userId?: string;
    } = {}
  ): Promise<any[]> {
    try {
      const multiProviderAI = await this.getMultiProviderAI();
      const prompt = `Generate ${type} recommendations based on the following context:\n\n${JSON.stringify(context, null, 2)}`;
      
      const request: AIRequest = {
        task: 'reasoning',
        priority: 'medium',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        maxTokens: 2000,
        temperature: 0.5,
        metadata: {
          userId: options.userId
        }
      };

      const response = await multiProviderAI.processRequest(request);
      
      // Try to parse as JSON array, fallback to single recommendation
      try {
        const parsed = JSON.parse(response.content);
        return Array.isArray(parsed) ? parsed : [parsed];
      } catch {
        return [{ recommendation: response.content }];
      }
    } catch (error: any) {
      logger.error('AI recommendation generation failed:', error);
      throw new Error(`AI recommendation generation failed: ${error.message}`);
    }
  }

  /**
   * Process a custom AI request
   */
  async processRequest(request: AIRequest): Promise<AIResponse> {
    try {
      const multiProviderAI = await this.getMultiProviderAI();
      return await multiProviderAI.processRequest(request);
    } catch (error: any) {
      logger.error('AI request processing failed:', error);
      throw new Error(`AI request processing failed: ${error.message}`);
    }
  }

  /**
   * Check if AI services are available
   */
  async isAvailable(): Promise<boolean> {
    try {
      const multiProviderAI = await this.getMultiProviderAI();
      const testRequest: AIRequest = {
        task: 'text-generation',
        priority: 'low',
        messages: [{ role: 'user', content: 'test' }],
        maxTokens: 5
      };
      
      await multiProviderAI.processRequest(testRequest);
      return true;
    } catch {
      return false;
    }
  }
}

// Export singleton instance
export const aiService = new AIService();
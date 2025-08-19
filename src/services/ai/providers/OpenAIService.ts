import OpenAI from 'openai';
import { AIProvider, AIRequestOptions, AIResponse } from '../AIServiceManager';
import { logger } from '../../../utils/logger';

export class OpenAIService implements AIProvider {
  public readonly name = 'openai';
  public readonly priority = 100; // Highest priority
  private client: OpenAI;
  private isClientInitialized = false;
  private readonly rateLimitConfig = {
    requests: 3000, // requests per minute
    window: 60 * 1000 // 1 minute in milliseconds
  };

  constructor() {
    this.initializeClient();
  }

  private initializeClient(): void {
    try {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        logger.warn('OpenAI API key not found in environment variables');
        return;
      }

      this.client = new OpenAI({
        apiKey,
        timeout: 30000, // 30 seconds
        maxRetries: 3
      });

      this.isClientInitialized = true;
      logger.info('OpenAI service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize OpenAI service:', error);
      this.isClientInitialized = false;
    }
  }

  public async isAvailable(): Promise<boolean> {
    if (!this.isClientInitialized) {
      return false;
    }

    try {
      // Test with a minimal request
      await this.client.models.list();
      return true;
    } catch (error) {
      logger.error('OpenAI availability check failed:', error);
      return false;
    }
  }

  public async generateResponse(
    prompt: string,
    options: AIRequestOptions = {}
  ): Promise<AIResponse> {
    if (!this.isClientInitialized) {
      throw new Error('OpenAI service not initialized');
    }

    const startTime = Date.now();
    const model = options.model || 'gpt-4-turbo-preview';
    const temperature = options.temperature ?? 0.7;
    const maxTokens = options.maxTokens || 2000;
    const timeout = options.timeout || 30000;

    try {
      const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];
      
      if (options.systemPrompt) {
        messages.push({
          role: 'system',
          content: options.systemPrompt
        });
      }

      messages.push({
        role: 'user',
        content: prompt
      });

      const completion = await Promise.race([
        this.client.chat.completions.create({
          model,
          messages,
          temperature,
          max_tokens: maxTokens,
          response_format: { type: 'text' }
        }),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), timeout)
        )
      ]);

      const content = completion.choices[0]?.message?.content || '';
      const tokensUsed = completion.usage?.total_tokens || 0;
      const cost = this.calculateCost(tokensUsed, model);
      const executionTime = Date.now() - startTime;

      // Calculate confidence based on response quality indicators
      const confidence = this.calculateConfidence(completion, content);

      const response: AIResponse = {
        content,
        confidence,
        tokensUsed,
        cost,
        provider: this.name,
        model,
        executionTime,
        metadata: {
          finishReason: completion.choices[0]?.finish_reason,
          promptTokens: completion.usage?.prompt_tokens,
          completionTokens: completion.usage?.completion_tokens,
          totalTokens: completion.usage?.total_tokens
        }
      };

      logger.info('OpenAI response generated successfully', {
        model,
        tokensUsed,
        cost,
        executionTime,
        confidence
      });

      return response;
    } catch (error: any) {
      logger.error('OpenAI request failed:', {
        error: error.message,
        model,
        executionTime: Date.now() - startTime
      });

      // Handle specific OpenAI errors
      if (error.status === 429) {
        throw new Error('OpenAI rate limit exceeded');
      } else if (error.status === 401) {
        throw new Error('OpenAI authentication failed');
      } else if (error.status === 403) {
        throw new Error('OpenAI access forbidden');
      } else if (error.status >= 500) {
        throw new Error('OpenAI server error');
      }

      throw new Error(`OpenAI request failed: ${error.message}`);
    }
  }

  public getCost(tokens: number, model?: string): number {
    return this.calculateCost(tokens, model || 'gpt-4-turbo-preview');
  }

  public getRateLimit(): { requests: number; window: number } {
    return this.rateLimitConfig;
  }

  private calculateCost(tokens: number, model: string): number {
    // OpenAI pricing per 1K tokens (as of 2024)
    const pricing: Record<string, { input: number; output: number }> = {
      'gpt-4-turbo-preview': { input: 0.01, output: 0.03 },
      'gpt-4': { input: 0.03, output: 0.06 },
      'gpt-3.5-turbo': { input: 0.0015, output: 0.002 },
      'gpt-3.5-turbo-16k': { input: 0.003, output: 0.004 }
    };

    const modelPricing = pricing[model] || pricing['gpt-4-turbo-preview'];
    
    // Estimate 70% input, 30% output tokens
    const inputTokens = Math.floor(tokens * 0.7);
    const outputTokens = Math.floor(tokens * 0.3);
    
    const inputCost = (inputTokens / 1000) * modelPricing.input;
    const outputCost = (outputTokens / 1000) * modelPricing.output;
    
    return inputCost + outputCost;
  }

  private calculateConfidence(
    completion: OpenAI.Chat.Completions.ChatCompletion,
    content: string
  ): number {
    let confidence = 0.8; // Base confidence

    // Adjust based on finish reason
    const finishReason = completion.choices[0]?.finish_reason;
    if (finishReason === 'stop') {
      confidence += 0.1;
    } else if (finishReason === 'length') {
      confidence -= 0.2;
    }

    // Adjust based on content length and quality
    if (content.length > 100) {
      confidence += 0.05;
    }
    if (content.length < 20) {
      confidence -= 0.3;
    }

    // Check for structured content
    if (content.includes('{') && content.includes('}')) {
      confidence += 0.05;
    }

    // Ensure confidence is between 0 and 1
    return Math.max(0, Math.min(1, confidence));
  }

  /**
   * Generate structured response for specific use cases
   */
  public async generateStructuredResponse<T>(
    prompt: string,
    schema: any,
    options: AIRequestOptions = {}
  ): Promise<{ data: T; response: AIResponse }> {
    const structuredPrompt = `${prompt}

Please respond with a valid JSON object that matches this schema:
${JSON.stringify(schema, null, 2)}

Ensure your response is valid JSON and follows the schema exactly.`;

    const response = await this.generateResponse(structuredPrompt, {
      ...options,
      temperature: options.temperature ?? 0.3 // Lower temperature for structured output
    });

    try {
      const data = JSON.parse(response.content) as T;
      return { data, response };
    } catch (error) {
      logger.error('Failed to parse structured response:', error);
      throw new Error('Invalid JSON response from OpenAI');
    }
  }

  /**
   * Generate multiple variations of a response
   */
  public async generateVariations(
    prompt: string,
    count: number = 3,
    options: AIRequestOptions = {}
  ): Promise<AIResponse[]> {
    const promises = Array.from({ length: count }, (_, i) => 
      this.generateResponse(prompt, {
        ...options,
        temperature: (options.temperature ?? 0.7) + (i * 0.1) // Vary temperature
      })
    );

    return Promise.all(promises);
  }

  /**
   * Stream response for real-time applications
   */
  public async *streamResponse(
    prompt: string,
    options: AIRequestOptions = {}
  ): AsyncGenerator<{ chunk: string; isComplete: boolean }, void, unknown> {
    if (!this.isClientInitialized) {
      throw new Error('OpenAI service not initialized');
    }

    const model = options.model || 'gpt-4-turbo-preview';
    const temperature = options.temperature ?? 0.7;
    const maxTokens = options.maxTokens || 2000;

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];
    
    if (options.systemPrompt) {
      messages.push({
        role: 'system',
        content: options.systemPrompt
      });
    }

    messages.push({
      role: 'user',
      content: prompt
    });

    try {
      const stream = await this.client.chat.completions.create({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: true
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        const isComplete = chunk.choices[0]?.finish_reason === 'stop';
        
        yield {
          chunk: content,
          isComplete
        };

        if (isComplete) break;
      }
    } catch (error: any) {
      logger.error('OpenAI streaming failed:', error);
      throw new Error(`OpenAI streaming failed: ${error.message}`);
    }
  }

  /**
   * Analyze text sentiment and extract insights
   */
  public async analyzeText(
    text: string,
    analysisType: 'sentiment' | 'keywords' | 'summary' | 'classification'
  ): Promise<any> {
    const prompts = {
      sentiment: `Analyze the sentiment of the following text and provide a score from -1 (very negative) to 1 (very positive), along with key emotional indicators:\n\n${text}`,
      keywords: `Extract the most important keywords and phrases from the following text. Return them as a JSON array:\n\n${text}`,
      summary: `Provide a concise summary of the following text in 2-3 sentences:\n\n${text}`,
      classification: `Classify the following text into relevant categories and provide confidence scores:\n\n${text}`
    };

    const response = await this.generateResponse(prompts[analysisType], {
      temperature: 0.3,
      maxTokens: 500
    });

    return {
      analysis: response.content,
      confidence: response.confidence,
      type: analysisType
    };
  }
}

export default OpenAIService;
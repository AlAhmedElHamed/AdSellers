import Anthropic from '@anthropic-ai/sdk';
import { AIProvider, AIRequestOptions, AIResponse } from '../AIServiceManager';
import { logger } from '../../../utils/logger';

export class ClaudeService implements AIProvider {
  public readonly name = 'claude';
  public readonly priority = 90; // Second highest priority
  private client: Anthropic;
  private isClientInitialized = false;
  private readonly rateLimitConfig = {
    requests: 1000, // requests per minute
    window: 60 * 1000 // 1 minute in milliseconds
  };

  constructor() {
    this.initializeClient();
  }

  private initializeClient(): void {
    try {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        logger.warn('Anthropic API key not found in environment variables');
        return;
      }

      this.client = new Anthropic({
        apiKey,
        timeout: 30000, // 30 seconds
        maxRetries: 3
      });

      this.isClientInitialized = true;
      logger.info('Claude service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize Claude service:', error);
      this.isClientInitialized = false;
    }
  }

  public async isAvailable(): Promise<boolean> {
    if (!this.isClientInitialized) {
      return false;
    }

    try {
      // Test with a minimal request
      await this.client.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }]
      });
      return true;
    } catch (error) {
      logger.error('Claude availability check failed:', error);
      return false;
    }
  }

  public async generateResponse(
    prompt: string,
    options: AIRequestOptions = {}
  ): Promise<AIResponse> {
    if (!this.isClientInitialized) {
      throw new Error('Claude service not initialized');
    }

    const startTime = Date.now();
    const model = options.model || 'claude-3-sonnet-20240229';
    const temperature = options.temperature ?? 0.7;
    const maxTokens = options.maxTokens || 2000;
    const timeout = options.timeout || 30000;

    try {
      const messages: Anthropic.Messages.MessageParam[] = [
        {
          role: 'user',
          content: prompt
        }
      ];

      const requestParams: Anthropic.Messages.MessageCreateParams = {
        model,
        max_tokens: maxTokens,
        temperature,
        messages
      };

      if (options.systemPrompt) {
        requestParams.system = options.systemPrompt;
      }

      const completion = await Promise.race([
        this.client.messages.create(requestParams),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), timeout)
        )
      ]);

      const content = this.extractContent(completion);
      const tokensUsed = completion.usage.input_tokens + completion.usage.output_tokens;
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
          stopReason: completion.stop_reason,
          inputTokens: completion.usage.input_tokens,
          outputTokens: completion.usage.output_tokens,
          totalTokens: tokensUsed,
          stopSequence: completion.stop_sequence
        }
      };

      logger.info('Claude response generated successfully', {
        model,
        tokensUsed,
        cost,
        executionTime,
        confidence
      });

      return response;
    } catch (error: any) {
      logger.error('Claude request failed:', {
        error: error.message,
        model,
        executionTime: Date.now() - startTime
      });

      // Handle specific Claude errors
      if (error.status === 429) {
        throw new Error('Claude rate limit exceeded');
      } else if (error.status === 401) {
        throw new Error('Claude authentication failed');
      } else if (error.status === 403) {
        throw new Error('Claude access forbidden');
      } else if (error.status >= 500) {
        throw new Error('Claude server error');
      }

      throw new Error(`Claude request failed: ${error.message}`);
    }
  }

  public getCost(tokens: number, model?: string): number {
    return this.calculateCost(tokens, model || 'claude-3-sonnet-20240229');
  }

  public getRateLimit(): { requests: number; window: number } {
    return this.rateLimitConfig;
  }

  private extractContent(completion: Anthropic.Messages.Message): string {
    if (completion.content && completion.content.length > 0) {
      const firstContent = completion.content[0];
      if (firstContent.type === 'text') {
        return firstContent.text;
      }
    }
    return '';
  }

  private calculateCost(tokens: number, model: string): number {
    // Claude pricing per 1K tokens (as of 2024)
    const pricing: Record<string, { input: number; output: number }> = {
      'claude-3-opus-20240229': { input: 0.015, output: 0.075 },
      'claude-3-sonnet-20240229': { input: 0.003, output: 0.015 },
      'claude-3-haiku-20240307': { input: 0.00025, output: 0.00125 },
      'claude-2.1': { input: 0.008, output: 0.024 },
      'claude-2.0': { input: 0.008, output: 0.024 },
      'claude-instant-1.2': { input: 0.0008, output: 0.0024 }
    };

    const modelPricing = pricing[model] || pricing['claude-3-sonnet-20240229'];
    
    // Estimate 70% input, 30% output tokens
    const inputTokens = Math.floor(tokens * 0.7);
    const outputTokens = Math.floor(tokens * 0.3);
    
    const inputCost = (inputTokens / 1000) * modelPricing.input;
    const outputCost = (outputTokens / 1000) * modelPricing.output;
    
    return inputCost + outputCost;
  }

  private calculateConfidence(
    completion: Anthropic.Messages.Message,
    content: string
  ): number {
    let confidence = 0.85; // Base confidence (Claude is generally reliable)

    // Adjust based on stop reason
    if (completion.stop_reason === 'end_turn') {
      confidence += 0.1;
    } else if (completion.stop_reason === 'max_tokens') {
      confidence -= 0.2;
    } else if (completion.stop_reason === 'stop_sequence') {
      confidence += 0.05;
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

    // Claude is good at following instructions
    if (content.includes('\n') && content.length > 50) {
      confidence += 0.02;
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

Ensure your response is valid JSON and follows the schema exactly. Do not include any text before or after the JSON.`;

    const response = await this.generateResponse(structuredPrompt, {
      ...options,
      temperature: options.temperature ?? 0.2, // Lower temperature for structured output
      systemPrompt: 'You are a precise JSON generator. Always respond with valid JSON that exactly matches the requested schema.'
    });

    try {
      // Claude sometimes includes explanatory text, so extract JSON
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      const jsonString = jsonMatch ? jsonMatch[0] : response.content;
      const data = JSON.parse(jsonString) as T;
      return { data, response };
    } catch (error) {
      logger.error('Failed to parse structured response:', error);
      throw new Error('Invalid JSON response from Claude');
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
        temperature: (options.temperature ?? 0.7) + (i * 0.15) // Vary temperature more for Claude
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
      throw new Error('Claude service not initialized');
    }

    const model = options.model || 'claude-3-sonnet-20240229';
    const temperature = options.temperature ?? 0.7;
    const maxTokens = options.maxTokens || 2000;

    const requestParams: Anthropic.Messages.MessageCreateParams = {
      model,
      max_tokens: maxTokens,
      temperature,
      messages: [{ role: 'user', content: prompt }],
      stream: true
    };

    if (options.systemPrompt) {
      requestParams.system = options.systemPrompt;
    }

    try {
      const stream = await this.client.messages.create(requestParams);

      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          yield {
            chunk: chunk.delta.text,
            isComplete: false
          };
        } else if (chunk.type === 'message_stop') {
          yield {
            chunk: '',
            isComplete: true
          };
          break;
        }
      }
    } catch (error: any) {
      logger.error('Claude streaming failed:', error);
      throw new Error(`Claude streaming failed: ${error.message}`);
    }
  }

  /**
   * Analyze text with Claude's strong reasoning capabilities
   */
  public async analyzeText(
    text: string,
    analysisType: 'sentiment' | 'keywords' | 'summary' | 'classification' | 'reasoning'
  ): Promise<any> {
    const prompts = {
      sentiment: `Analyze the sentiment of the following text. Provide a detailed analysis including:
1. Overall sentiment score (-1 to 1)
2. Emotional tone
3. Key sentiment indicators
4. Confidence level

Text: ${text}`,
      keywords: `Extract and analyze the most important keywords and phrases from the following text. Provide:
1. Primary keywords (most important)
2. Secondary keywords
3. Semantic themes
4. Context relevance scores

Return as structured JSON.

Text: ${text}`,
      summary: `Provide a comprehensive summary of the following text including:
1. Main points (2-3 sentences)
2. Key insights
3. Important details
4. Overall theme

Text: ${text}`,
      classification: `Classify the following text into relevant categories. Provide:
1. Primary category
2. Secondary categories
3. Confidence scores for each
4. Reasoning for classification

Text: ${text}`,
      reasoning: `Analyze the logical structure and reasoning in the following text. Identify:
1. Main arguments
2. Supporting evidence
3. Logical flow
4. Potential gaps or weaknesses
5. Overall reasoning quality

Text: ${text}`
    };

    const response = await this.generateResponse(prompts[analysisType], {
      temperature: 0.3,
      maxTokens: 800,
      systemPrompt: 'You are an expert analyst. Provide thorough, structured analysis with clear reasoning.'
    });

    return {
      analysis: response.content,
      confidence: response.confidence,
      type: analysisType,
      provider: 'claude'
    };
  }

  /**
   * Generate creative content with Claude's strong writing capabilities
   */
  public async generateCreativeContent(
    contentType: 'ad_copy' | 'headline' | 'description' | 'cta' | 'email',
    context: {
      brand?: string;
      product?: string;
      audience?: string;
      tone?: string;
      goal?: string;
      constraints?: string[];
    },
    options: AIRequestOptions = {}
  ): Promise<{ variations: string[]; response: AIResponse }> {
    const prompts = {
      ad_copy: `Create compelling ad copy for ${context.product || 'the product'} targeting ${context.audience || 'the target audience'}. 
Brand: ${context.brand || 'Brand'}
Tone: ${context.tone || 'professional'}
Goal: ${context.goal || 'drive conversions'}
Constraints: ${context.constraints?.join(', ') || 'none'}

Generate 5 different variations, each optimized for different psychological triggers.`,
      headline: `Create attention-grabbing headlines for ${context.product || 'the product'}.
Context: ${JSON.stringify(context, null, 2)}

Generate 7 different headline variations using different approaches (emotional, logical, curiosity, urgency, benefit-focused, problem-solving, social proof).`,
      description: `Write compelling product/service descriptions for ${context.product || 'the offering'}.
Context: ${JSON.stringify(context, null, 2)}

Generate 4 different description variations of varying lengths (short, medium, long, bullet-point format).`,
      cta: `Create powerful call-to-action phrases for ${context.goal || 'the campaign goal'}.
Context: ${JSON.stringify(context, null, 2)}

Generate 8 different CTA variations using different psychological approaches.`,
      email: `Write engaging email content for ${context.goal || 'the campaign'}.
Context: ${JSON.stringify(context, null, 2)}

Generate 3 complete email variations (subject line + body) with different approaches.`
    };

    const response = await this.generateResponse(prompts[contentType], {
      ...options,
      temperature: options.temperature ?? 0.8, // Higher creativity
      systemPrompt: 'You are a world-class copywriter and marketing expert. Create compelling, conversion-focused content that resonates with the target audience.'
    });

    // Extract variations from the response
    const variations = this.extractVariations(response.content);

    return {
      variations,
      response
    };
  }

  private extractVariations(content: string): string[] {
    // Try to extract numbered or bulleted variations
    const patterns = [
      /\d+\.[\s]*([^\n]+)/g,
      /•[\s]*([^\n]+)/g,
      /-[\s]*([^\n]+)/g,
      /\*[\s]*([^\n]+)/g
    ];

    for (const pattern of patterns) {
      const matches = Array.from(content.matchAll(pattern));
      if (matches.length >= 3) {
        return matches.map(match => match[1].trim());
      }
    }

    // Fallback: split by double newlines
    const paragraphs = content.split('\n\n').filter(p => p.trim().length > 10);
    if (paragraphs.length >= 2) {
      return paragraphs.map(p => p.trim());
    }

    // Last resort: return the whole content as one variation
    return [content.trim()];
  }
}

export default ClaudeService;
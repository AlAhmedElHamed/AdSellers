import { GoogleGenerativeAI, GenerativeModel, GenerationConfig } from '@google/generative-ai';
import { AIProvider, AIRequestOptions, AIResponse } from '../AIServiceManager';
import { logger } from '../../../utils/logger';

export class GeminiService implements AIProvider {
  public readonly name = 'gemini';
  public readonly priority = 80; // Third priority
  private client: GoogleGenerativeAI;
  private model: GenerativeModel;
  private isClientInitialized = false;
  private readonly rateLimitConfig = {
    requests: 1500, // requests per minute
    window: 60 * 1000 // 1 minute in milliseconds
  };

  constructor() {
    this.initializeClient();
  }

  private initializeClient(): void {
    try {
      const apiKey = process.env.GOOGLE_AI_API_KEY;
      if (!apiKey) {
        logger.warn('Google AI API key not found in environment variables');
        return;
      }

      this.client = new GoogleGenerativeAI(apiKey);
      this.model = this.client.getGenerativeModel({ model: 'gemini-pro' });

      this.isClientInitialized = true;
      logger.info('Gemini service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize Gemini service:', error);
      this.isClientInitialized = false;
    }
  }

  public async isAvailable(): Promise<boolean> {
    if (!this.isClientInitialized) {
      return false;
    }

    try {
      // Test with a minimal request
      const result = await this.model.generateContent('Hi');
      return !!result.response.text();
    } catch (error) {
      logger.error('Gemini availability check failed:', error);
      return false;
    }
  }

  public async generateResponse(
    prompt: string,
    options: AIRequestOptions = {}
  ): Promise<AIResponse> {
    if (!this.isClientInitialized) {
      throw new Error('Gemini service not initialized');
    }

    const startTime = Date.now();
    const modelName = options.model || 'gemini-pro';
    const temperature = options.temperature ?? 0.7;
    const maxTokens = options.maxTokens || 2000;
    const timeout = options.timeout || 30000;

    try {
      // Get the appropriate model
      const model = this.client.getGenerativeModel({ model: modelName });

      // Configure generation parameters
      const generationConfig: GenerationConfig = {
        temperature,
        maxOutputTokens: maxTokens,
        topP: 0.8,
        topK: 40
      };

      // Prepare the prompt with system instructions if provided
      let fullPrompt = prompt;
      if (options.systemPrompt) {
        fullPrompt = `System: ${options.systemPrompt}\n\nUser: ${prompt}`;
      }

      const result = await Promise.race([
        model.generateContent({
          contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
          generationConfig
        }),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), timeout)
        )
      ]);

      const response = await result.response;
      const content = response.text();
      
      // Estimate token usage (Gemini doesn't provide exact counts)
      const tokensUsed = this.estimateTokens(fullPrompt + content);
      const cost = this.calculateCost(tokensUsed, modelName);
      const executionTime = Date.now() - startTime;

      // Calculate confidence based on response quality
      const confidence = this.calculateConfidence(response, content);

      const aiResponse: AIResponse = {
        content,
        confidence,
        tokensUsed,
        cost,
        provider: this.name,
        model: modelName,
        executionTime,
        metadata: {
          promptFeedback: response.promptFeedback,
          finishReason: response.candidates?.[0]?.finishReason,
          safetyRatings: response.candidates?.[0]?.safetyRatings,
          citationMetadata: response.candidates?.[0]?.citationMetadata
        }
      };

      logger.info('Gemini response generated successfully', {
        model: modelName,
        tokensUsed,
        cost,
        executionTime,
        confidence
      });

      return aiResponse;
    } catch (error: any) {
      logger.error('Gemini request failed:', {
        error: error.message,
        model: modelName,
        executionTime: Date.now() - startTime
      });

      // Handle specific Gemini errors
      if (error.message?.includes('quota')) {
        throw new Error('Gemini quota exceeded');
      } else if (error.message?.includes('API key')) {
        throw new Error('Gemini authentication failed');
      } else if (error.message?.includes('safety')) {
        throw new Error('Content blocked by Gemini safety filters');
      }

      throw new Error(`Gemini request failed: ${error.message}`);
    }
  }

  public getCost(tokens: number, model?: string): number {
    return this.calculateCost(tokens, model || 'gemini-pro');
  }

  public getRateLimit(): { requests: number; window: number } {
    return this.rateLimitConfig;
  }

  private estimateTokens(text: string): number {
    // Rough estimation: ~4 characters per token for English text
    return Math.ceil(text.length / 4);
  }

  private calculateCost(tokens: number, model: string): number {
    // Gemini pricing per 1K tokens (as of 2024)
    const pricing: Record<string, { input: number; output: number }> = {
      'gemini-pro': { input: 0.0005, output: 0.0015 },
      'gemini-pro-vision': { input: 0.0025, output: 0.01 },
      'gemini-ultra': { input: 0.01, output: 0.03 } // Estimated pricing
    };

    const modelPricing = pricing[model] || pricing['gemini-pro'];
    
    // Estimate 70% input, 30% output tokens
    const inputTokens = Math.floor(tokens * 0.7);
    const outputTokens = Math.floor(tokens * 0.3);
    
    const inputCost = (inputTokens / 1000) * modelPricing.input;
    const outputCost = (outputTokens / 1000) * modelPricing.output;
    
    return inputCost + outputCost;
  }

  private calculateConfidence(response: any, content: string): number {
    let confidence = 0.8; // Base confidence

    // Check finish reason
    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason === 'STOP') {
      confidence += 0.1;
    } else if (finishReason === 'MAX_TOKENS') {
      confidence -= 0.2;
    } else if (finishReason === 'SAFETY') {
      confidence -= 0.4;
    }

    // Check safety ratings
    const safetyRatings = response.candidates?.[0]?.safetyRatings;
    if (safetyRatings) {
      const hasHighRisk = safetyRatings.some((rating: any) => 
        rating.probability === 'HIGH' || rating.probability === 'MEDIUM'
      );
      if (hasHighRisk) {
        confidence -= 0.2;
      }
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

    // Gemini is good at factual content
    if (content.includes('\n') && content.length > 50) {
      confidence += 0.03;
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

Important: 
- Respond ONLY with valid JSON
- Follow the schema exactly
- Do not include any explanatory text
- Ensure all required fields are present`;

    const response = await this.generateResponse(structuredPrompt, {
      ...options,
      temperature: options.temperature ?? 0.2, // Lower temperature for structured output
      systemPrompt: 'You are a precise JSON generator. Always respond with valid JSON that exactly matches the requested schema. Never include explanatory text.'
    });

    try {
      // Clean the response to extract JSON
      let jsonString = response.content.trim();
      
      // Remove markdown code blocks if present
      jsonString = jsonString.replace(/```json\s*/, '').replace(/```\s*$/, '');
      
      // Extract JSON object
      const jsonMatch = jsonString.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonString = jsonMatch[0];
      }
      
      const data = JSON.parse(jsonString) as T;
      return { data, response };
    } catch (error) {
      logger.error('Failed to parse structured response:', error);
      logger.error('Raw response:', response.content);
      throw new Error('Invalid JSON response from Gemini');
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
   * Analyze images with Gemini Pro Vision
   */
  public async analyzeImage(
    imageData: string | Buffer,
    prompt: string,
    options: AIRequestOptions = {}
  ): Promise<AIResponse> {
    if (!this.isClientInitialized) {
      throw new Error('Gemini service not initialized');
    }

    const startTime = Date.now();
    const modelName = 'gemini-pro-vision';

    try {
      const model = this.client.getGenerativeModel({ model: modelName });

      // Convert image data to the required format
      let imageBase64: string;
      if (Buffer.isBuffer(imageData)) {
        imageBase64 = imageData.toString('base64');
      } else if (typeof imageData === 'string') {
        // Assume it's already base64 or a data URL
        imageBase64 = imageData.replace(/^data:image\/[a-z]+;base64,/, '');
      } else {
        throw new Error('Invalid image data format');
      }

      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            data: imageBase64,
            mimeType: 'image/jpeg' // Assume JPEG, could be made configurable
          }
        }
      ]);

      const response = await result.response;
      const content = response.text();
      
      const tokensUsed = this.estimateTokens(prompt + content);
      const cost = this.calculateCost(tokensUsed, modelName);
      const executionTime = Date.now() - startTime;
      const confidence = this.calculateConfidence(response, content);

      const aiResponse: AIResponse = {
        content,
        confidence,
        tokensUsed,
        cost,
        provider: this.name,
        model: modelName,
        executionTime,
        metadata: {
          promptFeedback: response.promptFeedback,
          finishReason: response.candidates?.[0]?.finishReason,
          safetyRatings: response.candidates?.[0]?.safetyRatings,
          imageAnalysis: true
        }
      };

      logger.info('Gemini image analysis completed successfully', {
        model: modelName,
        tokensUsed,
        cost,
        executionTime,
        confidence
      });

      return aiResponse;
    } catch (error: any) {
      logger.error('Gemini image analysis failed:', error);
      throw new Error(`Gemini image analysis failed: ${error.message}`);
    }
  }

  /**
   * Analyze text with Gemini's capabilities
   */
  public async analyzeText(
    text: string,
    analysisType: 'sentiment' | 'keywords' | 'summary' | 'classification' | 'factcheck'
  ): Promise<any> {
    const prompts = {
      sentiment: `Analyze the sentiment of the following text with high precision:

"${text}"

Provide:
1. Sentiment score (-1.0 to 1.0)
2. Emotional categories detected
3. Confidence level
4. Key phrases that indicate sentiment
5. Overall emotional tone

Format as JSON.`,
      keywords: `Extract and rank keywords from the following text:

"${text}"

Provide:
1. Primary keywords (top 5)
2. Secondary keywords (next 10)
3. Named entities
4. Topic categories
5. Relevance scores for each

Format as JSON.`,
      summary: `Summarize the following text comprehensively:

"${text}"

Provide:
1. Executive summary (1-2 sentences)
2. Key points (bullet format)
3. Main themes
4. Important details
5. Conclusion/implications

Format as structured text.`,
      classification: `Classify the following text into relevant categories:

"${text}"

Provide:
1. Primary category
2. Secondary categories (up to 3)
3. Industry/domain classification
4. Content type classification
5. Confidence scores for each
6. Reasoning for classifications

Format as JSON.`,
      factcheck: `Analyze the factual accuracy and verifiability of claims in this text:

"${text}"

Provide:
1. Factual claims identified
2. Verifiability assessment for each claim
3. Potential inaccuracies or misleading statements
4. Sources that could verify claims
5. Overall credibility score

Format as JSON.`
    };

    const response = await this.generateResponse(prompts[analysisType], {
      temperature: 0.2,
      maxTokens: 1000,
      systemPrompt: 'You are an expert analyst with access to comprehensive knowledge. Provide accurate, detailed analysis with clear reasoning.'
    });

    return {
      analysis: response.content,
      confidence: response.confidence,
      type: analysisType,
      provider: 'gemini'
    };
  }

  /**
   * Generate content with Gemini's creative capabilities
   */
  public async generateCreativeContent(
    contentType: 'blog_post' | 'social_media' | 'product_description' | 'email_campaign' | 'video_script',
    context: {
      topic?: string;
      audience?: string;
      tone?: string;
      length?: 'short' | 'medium' | 'long';
      keywords?: string[];
      callToAction?: string;
      constraints?: string[];
    },
    options: AIRequestOptions = {}
  ): Promise<{ content: string; variations: string[]; response: AIResponse }> {
    const prompts = {
      blog_post: `Write a comprehensive blog post about "${context.topic}" for ${context.audience}.

Requirements:
- Tone: ${context.tone || 'professional'}
- Length: ${context.length || 'medium'}
- Include keywords: ${context.keywords?.join(', ') || 'none specified'}
- Call to action: ${context.callToAction || 'engage with content'}
- Constraints: ${context.constraints?.join(', ') || 'none'}

Structure: Title, Introduction, Main sections with subheadings, Conclusion, CTA`,
      social_media: `Create engaging social media content about "${context.topic}" for ${context.audience}.

Generate:
1. Main post (${context.length === 'short' ? '50-100' : context.length === 'medium' ? '100-200' : '200-300'} characters)
2. 3 alternative versions
3. Relevant hashtags
4. Engagement hooks

Tone: ${context.tone || 'engaging'}
CTA: ${context.callToAction || 'engage'}`,
      product_description: `Write compelling product descriptions for "${context.topic}".

Target audience: ${context.audience}
Tone: ${context.tone || 'persuasive'}
Length: ${context.length || 'medium'}
Key features to highlight: ${context.keywords?.join(', ') || 'to be determined'}
Desired action: ${context.callToAction || 'purchase'}

Include: Features, benefits, emotional appeal, social proof elements, clear CTA`,
      email_campaign: `Create an email campaign about "${context.topic}" for ${context.audience}.

Include:
1. Subject line (3 variations)
2. Email body with personalization
3. Clear value proposition
4. Compelling CTA

Tone: ${context.tone || 'professional'}
Goal: ${context.callToAction || 'conversion'}`,
      video_script: `Write a video script about "${context.topic}" for ${context.audience}.

Length: ${context.length === 'short' ? '30-60 seconds' : context.length === 'medium' ? '1-3 minutes' : '3-5 minutes'}
Tone: ${context.tone || 'engaging'}
CTA: ${context.callToAction || 'subscribe/follow'}

Include: Hook, main content, visual cues, call-to-action`
    };

    const response = await this.generateResponse(prompts[contentType], {
      ...options,
      temperature: options.temperature ?? 0.8, // Higher creativity
      systemPrompt: 'You are a world-class content creator and marketing expert. Create engaging, high-quality content that resonates with the target audience and drives desired actions.'
    });

    // Extract main content and variations
    const content = response.content;
    const variations = this.extractContentVariations(content, contentType);

    return {
      content,
      variations,
      response
    };
  }

  private extractContentVariations(content: string, contentType: string): string[] {
    // Extract variations based on content type
    const variations: string[] = [];
    
    if (contentType === 'social_media') {
      // Look for numbered alternatives
      const altMatches = content.match(/\d+\.[\s]*([^\n]+)/g);
      if (altMatches) {
        variations.push(...altMatches.map(match => match.replace(/^\d+\.\s*/, '')));
      }
    } else if (contentType === 'email_campaign') {
      // Extract subject line variations
      const subjectMatches = content.match(/Subject[\s\w]*:[\s]*([^\n]+)/gi);
      if (subjectMatches) {
        variations.push(...subjectMatches.map(match => match.replace(/^Subject[\s\w]*:\s*/i, '')));
      }
    }
    
    // Fallback: split by clear separators
    if (variations.length === 0) {
      const sections = content.split(/\n\s*---\s*\n|\n\s*===\s*\n/);
      if (sections.length > 1) {
        variations.push(...sections.slice(1).map(s => s.trim()));
      }
    }
    
    return variations.filter(v => v.length > 10);
  }
}

export default GeminiService;
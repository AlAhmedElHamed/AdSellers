import { GoogleGenerativeAI, GenerativeModel, GenerationConfig } from '@google/generative-ai';
import { config } from '../../../config/index';
import { logger } from '../../../utils/logger';
import { WebsiteContent } from './WebsiteAnalyzer';

export interface GeminiAnalysisRequest {
  websiteContent: WebsiteContent;
  analysisType: 'business_classification' | 'brand_voice' | 'competitor_analysis' | 'campaign_recommendations';
  additionalContext?: string;
}

export interface GeminiResponse {
  content: string;
  usage?: {
    promptTokens: number;
    candidatesTokens: number;
    totalTokens: number;
  };
  model: string;
  finishReason?: string;
}

export interface GeminiError {
  error: string;
  code?: string;
  type?: string;
}

export interface BusinessClassification {
  primaryCategory: string;
  secondaryCategories: string[];
  businessType: 'B2B' | 'B2C' | 'B2B2C';
  industry: string;
  targetAudience: {
    demographics: string[];
    interests: string[];
    behaviors: string[];
  };
  businessModel: string;
  confidence: number;
}

export interface BrandVoiceAnalysis {
  tone: string[];
  personality: string[];
  communicationStyle: string;
  keyMessages: string[];
  brandValues: string[];
  uniqueSellingProposition: string;
  confidence: number;
}

export interface CompetitiveAnalysis {
  potentialCompetitors: {
    name: string;
    category: string;
    reasoning: string;
  }[];
  competitiveAdvantages: string[];
  marketPosition: string;
  differentiators: string[];
  confidence: number;
}

export interface CampaignRecommendations {
  objectives: {
    primary: string;
    secondary: string[];
    reasoning: string;
  };
  audienceTargeting: {
    demographics: {
      ageRange: string;
      gender: string;
      location: string[];
    };
    interests: string[];
    behaviors: string[];
    customAudiences: string[];
  };
  budgetAllocation: {
    recommended: {
      daily: number;
      total: number;
    };
    distribution: {
      awareness: number;
      consideration: number;
      conversion: number;
    };
    reasoning: string;
  };
  adFormats: {
    recommended: string[];
    reasoning: string;
  };
  messaging: {
    headlines: string[];
    descriptions: string[];
    callToActions: string[];
  };
  confidence: number;
}

export class GeminiService {
  private client: GoogleGenerativeAI;
  private model: GenerativeModel;
  private readonly modelName: string;
  private readonly maxTokens: number;
  private readonly temperature: number;
  private requestCount: number = 0;
  private lastResetTime: number = Date.now();
  private readonly maxRequestsPerMinute = 60;

  constructor() {
    if (!config.ai.gemini?.apiKey) {
      throw new Error('Gemini API key is required');
    }

    this.client = new GoogleGenerativeAI(config.ai.gemini.apiKey);
    this.modelName = config.ai.gemini.model || 'gemini-pro';
    this.maxTokens = config.ai.gemini.maxTokens || 2048;
    this.temperature = config.ai.gemini.temperature || 0.3;
    
    this.model = this.client.getGenerativeModel({ 
      model: this.modelName,
      generationConfig: {
        temperature: this.temperature,
        maxOutputTokens: this.maxTokens,
      }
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
      logger.warn('Gemini rate limit exceeded');
      return false;
    }

    this.requestCount++;
    return true;
  }

  /**
   * Analyze website content using Gemini
   */
  async analyzeWebsite(request: GeminiAnalysisRequest): Promise<any> {
    try {
      const prompt = this.buildPrompt(request);
      
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      if (!text) {
        throw new Error('No response content received from Gemini');
      }

      // Parse JSON response
      const parsedResult = JSON.parse(text);
      
      logger.info('Gemini website analysis completed', {
        url: request.websiteContent.url,
        analysisType: request.analysisType,
        model: this.modelName
      });

      return parsedResult;
    } catch (error: any) {
      logger.error('Gemini analysis failed:', {
        error: error.message,
        url: request.websiteContent.url,
        analysisType: request.analysisType
      });
      throw error;
    }
  }

  /**
   * Generate text completion using Gemini
   */
  async generateCompletion(
    prompt: string,
    systemPrompt?: string
  ): Promise<GeminiResponse | GeminiError> {
    if (!this.checkRateLimit()) {
      return { error: 'Rate limit exceeded. Please try again later.' };
    }

    try {
      const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
      
      const result = await this.model.generateContent(fullPrompt);
      const response = await result.response;
      const text = response.text();

      if (!text) {
        throw new Error('No response content received from Gemini');
      }

      logger.info('Gemini completion generated', {
        model: this.modelName,
        promptLength: prompt.length,
        responseLength: text.length
      });

      return {
        content: text,
        model: this.modelName,
        usage: {
          promptTokens: 0, // Gemini doesn't provide token counts in the same way
          candidatesTokens: 0,
          totalTokens: 0
        }
      };
    } catch (error: any) {
      logger.error('Gemini completion failed:', error);
      return {
        error: `Gemini completion failed: ${error.message}`,
        code: error.code,
        type: error.type
      };
    }
  }

  /**
   * Analyze content with multimodal capabilities (text + image)
   */
  async analyzeMultimodal(
    textContent: string,
    imageData?: string,
    mimeType?: string
  ): Promise<GeminiResponse | GeminiError> {
    if (!this.checkRateLimit()) {
      return { error: 'Rate limit exceeded. Please try again later.' };
    }

    try {
      const visionModel = this.client.getGenerativeModel({ 
        model: 'gemini-pro-vision',
        generationConfig: {
          temperature: this.temperature,
          maxOutputTokens: this.maxTokens,
        }
      });

      const parts = [{ text: textContent }];
      
      if (imageData && mimeType) {
        parts.push({
          inlineData: {
            data: imageData,
            mimeType: mimeType
          }
        });
      }

      const result = await visionModel.generateContent(parts);
      const response = await result.response;
      const text = response.text();

      if (!text) {
        throw new Error('No response content received from Gemini Vision');
      }

      logger.info('Gemini multimodal analysis completed', {
        model: 'gemini-pro-vision',
        hasImage: !!imageData,
        textLength: textContent.length,
        responseLength: text.length
      });

      return {
        content: text,
        model: 'gemini-pro-vision',
        usage: {
          promptTokens: 0,
          candidatesTokens: 0,
          totalTokens: 0
        }
      };
    } catch (error: any) {
      logger.error('Gemini multimodal analysis failed:', error);
      return {
        error: `Gemini multimodal analysis failed: ${error.message}`,
        code: error.code,
        type: error.type
      };
    }
  }

  /**
   * Check if Gemini service is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      const testResult = await this.model.generateContent('Test connection');
      const response = await testResult.response;
      return !!response.text();
    } catch (error) {
      logger.warn('Gemini service unavailable:', error);
      return false;
    }
  }

  /**
   * Get estimated cost for token usage
   */
  getCost(tokens: number): number {
    // Gemini Pro pricing (approximate)
    const inputCostPer1K = 0.00025; // $0.00025 per 1K input tokens
    const outputCostPer1K = 0.0005; // $0.0005 per 1K output tokens
    
    // Estimate 50/50 split for input/output
    const inputTokens = tokens * 0.5;
    const outputTokens = tokens * 0.5;
    
    return (inputTokens / 1000 * inputCostPer1K) + (outputTokens / 1000 * outputCostPer1K);
  }

  /**
   * Build analysis prompt based on request type
   */
  private buildPrompt(request: GeminiAnalysisRequest): string {
    const { websiteContent, analysisType, additionalContext } = request;
    const { title, description, headings, bodyText, url } = websiteContent;

    const baseContext = `
Website URL: ${url}
Title: ${title || 'Not available'}
Description: ${description || 'Not available'}
Headings: ${headings.join(', ')}
Content: ${bodyText.substring(0, 3000)}...
${additionalContext ? `\nAdditional Context: ${additionalContext}` : ''}`;

    switch (analysisType) {
      case 'business_classification':
        return `Analyze this website and classify the business. Return a JSON object with the following structure:
{
  "primaryCategory": "string",
  "secondaryCategories": ["string"],
  "businessType": "B2B|B2C|B2B2C",
  "industry": "string",
  "targetAudience": {
    "demographics": ["string"],
    "interests": ["string"],
    "behaviors": ["string"]
  },
  "businessModel": "string",
  "confidence": number
}${baseContext}`;

      case 'brand_voice':
        return `Analyze this website's brand voice and communication style. Return a JSON object with the following structure:
{
  "tone": ["string"],
  "personality": ["string"],
  "communicationStyle": "string",
  "keyMessages": ["string"],
  "brandValues": ["string"],
  "uniqueSellingProposition": "string",
  "confidence": number
}${baseContext}`;

      case 'competitor_analysis':
        return `Analyze this website and identify potential competitors and competitive advantages. Return a JSON object with the following structure:
{
  "potentialCompetitors": [{
    "name": "string",
    "category": "string",
    "reasoning": "string"
  }],
  "competitiveAdvantages": ["string"],
  "marketPosition": "string",
  "differentiators": ["string"],
  "confidence": number
}${baseContext}`;

      case 'campaign_recommendations':
        return `Based on this website analysis, provide comprehensive digital advertising campaign recommendations. Return a JSON object with the following structure:
{
  "objectives": {
    "primary": "string",
    "secondary": ["string"],
    "reasoning": "string"
  },
  "audienceTargeting": {
    "demographics": {
      "ageRange": "string",
      "gender": "string",
      "location": ["string"]
    },
    "interests": ["string"],
    "behaviors": ["string"],
    "customAudiences": ["string"]
  },
  "budgetAllocation": {
    "recommended": {
      "daily": number,
      "total": number
    },
    "distribution": {
      "awareness": number,
      "consideration": number,
      "conversion": number
    },
    "reasoning": "string"
  },
  "adFormats": {
    "recommended": ["string"],
    "reasoning": "string"
  },
  "messaging": {
    "headlines": ["string"],
    "descriptions": ["string"],
    "callToActions": ["string"]
  },
  "confidence": number
}${baseContext}`;

      default:
        throw new Error(`Unsupported analysis type: ${analysisType}`);
    }
  }
}

// Export singleton instance
export const geminiService = new GeminiService();
import Anthropic from '@anthropic-ai/sdk';
import { config } from '../../../config/index.js';
import { logger } from '../../../utils/logger.js';
import { WebsiteContent } from './WebsiteAnalyzer.js';

export interface ClaudeAnalysisRequest {
  websiteContent: WebsiteContent;
  analysisType: 'business_classification' | 'brand_voice' | 'competitor_analysis' | 'campaign_recommendations';
  additionalContext?: string;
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

export class ClaudeService {
  private client: Anthropic;
  private readonly model: string;
  private readonly maxTokens: number;
  private readonly temperature: number;

  constructor() {
    this.client = new Anthropic({
      apiKey: config.ai.claude.apiKey,
    });
    this.model = config.ai.claude.model;
    this.maxTokens = config.ai.claude.maxTokens;
    this.temperature = 0.3; // Lower temperature for more consistent analysis
  }

  /**
   * Analyze website content using Claude
   */
  async analyzeWebsite(request: ClaudeAnalysisRequest): Promise<any> {
    try {
      const prompt = this.buildPrompt(request);
      
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        messages: [{
          role: 'user',
          content: prompt
        }]
      });

      const content = response.content[0];
      if (content.type !== 'text') {
        throw new Error('Unexpected response type from Claude');
      }

      const result = this.parseResponse(content.text, request.analysisType);
      
      logger.info('Claude analysis completed', {
        analysisType: request.analysisType,
        url: request.websiteContent.url,
        tokensUsed: response.usage?.input_tokens + response.usage?.output_tokens
      });

      return result;

    } catch (error: any) {
      logger.error('Claude analysis failed:', {
        error: error.message,
        analysisType: request.analysisType,
        url: request.websiteContent.url
      });
      throw error;
    }
  }

  /**
   * Classify business type and industry
   */
  async classifyBusiness(websiteContent: WebsiteContent): Promise<BusinessClassification> {
    return this.analyzeWebsite({
      websiteContent,
      analysisType: 'business_classification'
    });
  }

  /**
   * Analyze brand voice and messaging
   */
  async analyzeBrandVoice(websiteContent: WebsiteContent): Promise<BrandVoiceAnalysis> {
    return this.analyzeWebsite({
      websiteContent,
      analysisType: 'brand_voice'
    });
  }

  /**
   * Analyze competitors and market position
   */
  async analyzeCompetitors(websiteContent: WebsiteContent): Promise<CompetitiveAnalysis> {
    return this.analyzeWebsite({
      websiteContent,
      analysisType: 'competitor_analysis'
    });
  }

  /**
   * Generate campaign recommendations
   */
  async generateCampaignRecommendations(
    websiteContent: WebsiteContent,
    businessClassification?: BusinessClassification,
    brandVoice?: BrandVoiceAnalysis
  ): Promise<CampaignRecommendations> {
    const additionalContext = this.buildAdditionalContext(businessClassification, brandVoice);
    
    return this.analyzeWebsite({
      websiteContent,
      analysisType: 'campaign_recommendations',
      additionalContext
    });
  }

  /**
   * Build prompt based on analysis type
   */
  private buildPrompt(request: ClaudeAnalysisRequest): string {
    const { websiteContent, analysisType, additionalContext } = request;
    
    const baseContext = this.buildWebsiteContext(websiteContent);
    
    switch (analysisType) {
      case 'business_classification':
        return this.buildBusinessClassificationPrompt(baseContext);
      case 'brand_voice':
        return this.buildBrandVoicePrompt(baseContext);
      case 'competitor_analysis':
        return this.buildCompetitorAnalysisPrompt(baseContext);
      case 'campaign_recommendations':
        return this.buildCampaignRecommendationsPrompt(baseContext, additionalContext);
      default:
        throw new Error(`Unknown analysis type: ${analysisType}`);
    }
  }

  /**
   * Build website context for prompts
   */
  private buildWebsiteContext(content: WebsiteContent): string {
    return `
Website Analysis Data:
URL: ${content.url}
Title: ${content.title || 'N/A'}
Description: ${content.description || 'N/A'}
Keywords: ${content.keywords || 'N/A'}

Headings:
H1: ${content.headings.h1.join(', ') || 'None'}
H2: ${content.headings.h2.slice(0, 5).join(', ') || 'None'}
H3: ${content.headings.h3.slice(0, 5).join(', ') || 'None'}

Body Content (first 2000 chars):
${content.bodyText.substring(0, 2000)}

Business Indicators:
- E-commerce: ${content.businessIndicators.hasEcommerce}
- Booking system: ${content.businessIndicators.hasBooking}
- Contact form: ${content.businessIndicators.hasContactForm}
- Pricing info: ${content.businessIndicators.hasPricing}
- Testimonials: ${content.businessIndicators.hasTestimonials}

Contact Information:
- Emails: ${content.contactInfo.emails.join(', ') || 'None found'}
- Phones: ${content.contactInfo.phones.join(', ') || 'None found'}

Social Media Links:
${content.socialLinks.join(', ') || 'None found'}

Metadata:
- OG Title: ${content.metadata.ogTitle || 'N/A'}
- OG Description: ${content.metadata.ogDescription || 'N/A'}
`;
  }

  /**
   * Build business classification prompt
   */
  private buildBusinessClassificationPrompt(context: string): string {
    return `${context}

Analyze this website and classify the business. Provide a detailed business classification in JSON format with the following structure:

{
  "primaryCategory": "Main business category (e.g., 'E-commerce', 'Professional Services', 'SaaS')",
  "secondaryCategories": ["Additional relevant categories"],
  "businessType": "B2B, B2C, or B2B2C",
  "industry": "Specific industry (e.g., 'Healthcare', 'Technology', 'Retail')",
  "targetAudience": {
    "demographics": ["Age groups, income levels, education, etc."],
    "interests": ["Relevant interests and hobbies"],
    "behaviors": ["Online behaviors, purchasing patterns"]
  },
  "businessModel": "How the business makes money",
  "confidence": 0.85
}

Base your analysis on the website content, business indicators, and overall presentation. Be specific and provide reasoning for your classifications.`;
  }

  /**
   * Build brand voice analysis prompt
   */
  private buildBrandVoicePrompt(context: string): string {
    return `${context}

Analyze the brand voice and messaging style of this website. Provide a detailed brand voice analysis in JSON format:

{
  "tone": ["Professional", "Friendly", "Authoritative", etc.],
  "personality": ["Innovative", "Trustworthy", "Approachable", etc.],
  "communicationStyle": "Formal/Informal/Conversational/Technical description",
  "keyMessages": ["Main value propositions and key messages"],
  "brandValues": ["Core values expressed through content"],
  "uniqueSellingProposition": "What makes this brand unique",
  "confidence": 0.85
}

Analyze the language, tone, messaging, and overall brand presentation to determine the brand voice characteristics.`;
  }

  /**
   * Build competitor analysis prompt
   */
  private buildCompetitorAnalysisPrompt(context: string): string {
    return `${context}

Analyze this business and identify potential competitors and market positioning. Provide analysis in JSON format:

{
  "potentialCompetitors": [
    {
      "name": "Competitor name or type",
      "category": "Direct/Indirect competitor",
      "reasoning": "Why they are a competitor"
    }
  ],
  "competitiveAdvantages": ["Unique strengths and advantages"],
  "marketPosition": "Premium/Budget/Mid-market positioning",
  "differentiators": ["What sets this business apart"],
  "confidence": 0.85
}

Base your analysis on the business type, services offered, target audience, and market indicators from the website.`;
  }

  /**
   * Build campaign recommendations prompt
   */
  private buildCampaignRecommendationsPrompt(context: string, additionalContext?: string): string {
    return `${context}

${additionalContext || ''}

Based on this website analysis, provide comprehensive Meta Ads campaign recommendations in JSON format:

{
  "objectives": {
    "primary": "Main campaign objective (Awareness/Traffic/Engagement/Leads/Conversions/Sales)",
    "secondary": ["Additional objectives"],
    "reasoning": "Why these objectives are recommended"
  },
  "audienceTargeting": {
    "demographics": {
      "ageRange": "18-65 or specific range",
      "gender": "All/Male/Female",
      "location": ["Geographic targeting recommendations"]
    },
    "interests": ["Relevant interests for targeting"],
    "behaviors": ["Behavioral targeting options"],
    "customAudiences": ["Website visitors, lookalikes, etc."]
  },
  "budgetAllocation": {
    "recommended": {
      "daily": 50,
      "total": 1500
    },
    "distribution": {
      "awareness": 30,
      "consideration": 40,
      "conversion": 30
    },
    "reasoning": "Budget recommendation rationale"
  },
  "adFormats": {
    "recommended": ["Single Image", "Carousel", "Video", etc.],
    "reasoning": "Why these formats work best"
  },
  "messaging": {
    "headlines": ["Compelling ad headlines"],
    "descriptions": ["Ad descriptions"],
    "callToActions": ["Effective CTAs"]
  },
  "confidence": 0.85
}

Provide specific, actionable recommendations based on the business type, target audience, and goals identified from the website analysis.`;
  }

  /**
   * Build additional context for campaign recommendations
   */
  private buildAdditionalContext(
    businessClassification?: BusinessClassification,
    brandVoice?: BrandVoiceAnalysis
  ): string {
    let context = '';
    
    if (businessClassification) {
      context += `\nBusiness Classification Context:
- Primary Category: ${businessClassification.primaryCategory}
- Business Type: ${businessClassification.businessType}
- Industry: ${businessClassification.industry}
- Target Audience: ${JSON.stringify(businessClassification.targetAudience)}
- Business Model: ${businessClassification.businessModel}`;
    }
    
    if (brandVoice) {
      context += `\nBrand Voice Context:
- Tone: ${brandVoice.tone.join(', ')}
- Personality: ${brandVoice.personality.join(', ')}
- Communication Style: ${brandVoice.communicationStyle}
- Key Messages: ${brandVoice.keyMessages.join(', ')}
- USP: ${brandVoice.uniqueSellingProposition}`;
    }
    
    return context;
  }

  /**
   * Parse Claude response based on analysis type
   */
  private parseResponse(response: string, analysisType: string): any {
    try {
      // Extract JSON from response (Claude sometimes adds explanation before/after JSON)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in Claude response');
      }
      
      const parsed = JSON.parse(jsonMatch[0]);
      
      // Validate response structure based on analysis type
      this.validateResponse(parsed, analysisType);
      
      return parsed;
    } catch (error: any) {
      logger.error('Failed to parse Claude response:', {
        error: error.message,
        response: response.substring(0, 500),
        analysisType
      });
      throw new Error(`Failed to parse Claude response: ${error.message}`);
    }
  }

  /**
   * Validate response structure
   */
  private validateResponse(response: any, analysisType: string): void {
    if (!response || typeof response !== 'object') {
      throw new Error('Response is not a valid object');
    }
    
    if (typeof response.confidence !== 'number' || response.confidence < 0 || response.confidence > 1) {
      throw new Error('Invalid confidence score');
    }
    
    // Type-specific validation
    switch (analysisType) {
      case 'business_classification':
        if (!response.primaryCategory || !response.businessType || !response.industry) {
          throw new Error('Missing required business classification fields');
        }
        break;
      case 'brand_voice':
        if (!response.tone || !response.personality || !response.communicationStyle) {
          throw new Error('Missing required brand voice fields');
        }
        break;
      case 'competitor_analysis':
        if (!response.potentialCompetitors || !response.marketPosition) {
          throw new Error('Missing required competitor analysis fields');
        }
        break;
      case 'campaign_recommendations':
        if (!response.objectives || !response.audienceTargeting || !response.budgetAllocation) {
          throw new Error('Missing required campaign recommendation fields');
        }
        break;
    }
  }

  /**
   * Generate completion for any prompt
   */
  async generateCompletion(prompt: string, systemPrompt?: string): Promise<{ content: string; usage?: any; model: string } | { error: string; code?: string; type?: string }> {
    try {
      const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
      
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        messages: [{
          role: 'user',
          content: fullPrompt
        }]
      });

      const content = response.content[0];
      if (content.type !== 'text') {
        throw new Error('Unexpected response type from Claude');
      }

      logger.info('Claude completion generated', {
        tokensUsed: response.usage?.input_tokens + response.usage?.output_tokens
      });

      return {
        content: content.text,
        usage: response.usage,
        model: this.model
      };

    } catch (error: any) {
      logger.error('Claude completion error:', error);
      return {
        error: error.message || 'Claude completion failed',
        code: error.code,
        type: error.type
      };
    }
  }

  /**
   * Test Claude API connection
   */
  async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 50,
        messages: [{
          role: 'user',
          content: 'Respond with "Connection successful" if you can read this message.'
        }]
      });
      
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export const claudeService = new ClaudeService();
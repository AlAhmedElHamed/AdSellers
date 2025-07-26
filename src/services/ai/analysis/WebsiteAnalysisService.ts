import { logger } from '../../../utils/logger';
import { AIServiceManager } from '../core/AIServiceManager';
import { aiConfigService } from '../core/AIConfigService';

export interface WebsiteAnalysisResult {
  businessType: string;
  industry: string;
  targetAudience: {
    demographics: string[];
    interests: string[];
    behaviors: string[];
  };
  brandVoice: {
    tone: string;
    personality: string[];
    values: string[];
  };
  competitiveAdvantages: string[];
  marketingOpportunities: {
    channels: string[];
    strategies: string[];
    keywords: string[];
  };
  contentThemes: string[];
  recommendedBudget: {
    min: number;
    max: number;
    allocation: {
      search: number;
      social: number;
      display: number;
    };
  };
  confidence: number;
  analysisDate: Date;
}

export interface WebsiteContent {
  url: string;
  title: string;
  description: string;
  content: string;
  images: string[];
  links: string[];
  metadata: Record<string, any>;
}

export class WebsiteAnalysisService {
  private aiManager: AIServiceManager;

  constructor() {
    this.aiManager = AIServiceManager.getInstance();
  }

  async analyzeWebsite(
    url: string, 
    userId?: string,
    options: {
      includeCompetitorAnalysis?: boolean;
      includeKeywordResearch?: boolean;
      depth?: 'basic' | 'comprehensive';
    } = {}
  ): Promise<WebsiteAnalysisResult> {
    try {
      logger.info('Starting website analysis', { url, userId, options });

      // Step 1: Extract website content
      const websiteContent = await this.extractWebsiteContent(url);
      
      // Step 2: Generate AI analysis
      const analysisPrompt = this.buildAnalysisPrompt(websiteContent, options);
      
      const aiResponse = await this.aiManager.generateResponse({
        prompt: analysisPrompt,
        userId,
        operationType: 'website_analysis',
        complexity: options.depth === 'comprehensive' ? 'high' : 'medium',
        maxTokens: options.depth === 'comprehensive' ? 3000 : 2000
      });

      // Step 3: Parse and structure the response
      const analysisResult = this.parseAnalysisResponse(aiResponse.content, url);
      
      logger.info('Website analysis completed', {
        url,
        userId,
        confidence: analysisResult.confidence,
        businessType: analysisResult.businessType
      });

      return analysisResult;
    } catch (error: any) {
      logger.error('Website analysis failed', {
        url,
        userId,
        error: error.message
      });
      throw new Error(`Website analysis failed: ${error.message}`);
    }
  }

  private async extractWebsiteContent(url: string): Promise<WebsiteContent> {
    try {
      // In a real implementation, this would use a web scraping service
      // For now, we'll simulate content extraction
      const response = await fetch(url, {
        headers: {
          'User-Agent': aiConfigService.getConfig().websiteAnalysis.userAgent
        },
        signal: AbortSignal.timeout(aiConfigService.getConfig().websiteAnalysis.timeout)
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch website: ${response.status}`);
      }

      const html = await response.text();
      
      // Basic HTML parsing (in production, use a proper HTML parser)
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      const descriptionMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
      
      // Extract text content (simplified)
      const textContent = html
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, aiConfigService.getConfig().websiteAnalysis.maxContentLength);

      return {
        url,
        title: titleMatch?.[1] || '',
        description: descriptionMatch?.[1] || '',
        content: textContent,
        images: [],
        links: [],
        metadata: {}
      };
    } catch (error: any) {
      logger.error('Failed to extract website content', {
        url,
        error: error.message
      });
      throw new Error(`Content extraction failed: ${error.message}`);
    }
  }

  private buildAnalysisPrompt(
    content: WebsiteContent, 
    options: { includeCompetitorAnalysis?: boolean; includeKeywordResearch?: boolean; depth?: string }
  ): string {
    const basePrompt = `
Analyze the following website content and provide a comprehensive business analysis:

Website URL: ${content.url}
Title: ${content.title}
Description: ${content.description}
Content: ${content.content.substring(0, 2000)}...

Please provide a detailed analysis in the following JSON format:
{
  "businessType": "string (e.g., 'E-commerce', 'Service Provider', 'SaaS', etc.)",
  "industry": "string (specific industry classification)",
  "targetAudience": {
    "demographics": ["array of demographic characteristics"],
    "interests": ["array of interests and hobbies"],
    "behaviors": ["array of behavioral patterns"]
  },
  "brandVoice": {
    "tone": "string (e.g., 'Professional', 'Casual', 'Authoritative')",
    "personality": ["array of brand personality traits"],
    "values": ["array of brand values"]
  },
  "competitiveAdvantages": ["array of unique selling propositions"],
  "marketingOpportunities": {
    "channels": ["array of recommended marketing channels"],
    "strategies": ["array of marketing strategies"],
    "keywords": ["array of relevant keywords"]
  },
  "contentThemes": ["array of content themes for marketing"],
  "recommendedBudget": {
    "min": number,
    "max": number,
    "allocation": {
      "search": number (percentage),
      "social": number (percentage),
      "display": number (percentage)
    }
  }
}`;

    let enhancedPrompt = basePrompt;

    if (options.includeCompetitorAnalysis) {
      enhancedPrompt += `\n\nAdditionally, provide insights about potential competitors and competitive landscape.`;
    }

    if (options.includeKeywordResearch) {
      enhancedPrompt += `\n\nInclude detailed keyword research and SEO opportunities.`;
    }

    if (options.depth === 'comprehensive') {
      enhancedPrompt += `\n\nProvide comprehensive analysis with detailed explanations for each recommendation.`;
    }

    enhancedPrompt += `\n\nEnsure all recommendations are actionable and based on current digital marketing best practices. Provide confidence scores and reasoning for your analysis.`;

    return enhancedPrompt;
  }

  private parseAnalysisResponse(response: string, url: string): WebsiteAnalysisResult {
    try {
      // Extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in AI response');
      }

      const parsedData = JSON.parse(jsonMatch[0]);
      
      // Validate and structure the response
      return {
        businessType: parsedData.businessType || 'Unknown',
        industry: parsedData.industry || 'General',
        targetAudience: {
          demographics: parsedData.targetAudience?.demographics || [],
          interests: parsedData.targetAudience?.interests || [],
          behaviors: parsedData.targetAudience?.behaviors || []
        },
        brandVoice: {
          tone: parsedData.brandVoice?.tone || 'Professional',
          personality: parsedData.brandVoice?.personality || [],
          values: parsedData.brandVoice?.values || []
        },
        competitiveAdvantages: parsedData.competitiveAdvantages || [],
        marketingOpportunities: {
          channels: parsedData.marketingOpportunities?.channels || [],
          strategies: parsedData.marketingOpportunities?.strategies || [],
          keywords: parsedData.marketingOpportunities?.keywords || []
        },
        contentThemes: parsedData.contentThemes || [],
        recommendedBudget: {
          min: parsedData.recommendedBudget?.min || 1000,
          max: parsedData.recommendedBudget?.max || 5000,
          allocation: {
            search: parsedData.recommendedBudget?.allocation?.search || 40,
            social: parsedData.recommendedBudget?.allocation?.social || 35,
            display: parsedData.recommendedBudget?.allocation?.display || 25
          }
        },
        confidence: this.calculateConfidence(parsedData),
        analysisDate: new Date()
      };
    } catch (error: any) {
      logger.error('Failed to parse AI analysis response', {
        error: error.message,
        response: response.substring(0, 500)
      });
      
      // Return a fallback analysis
      return this.getFallbackAnalysis(url);
    }
  }

  private calculateConfidence(data: any): number {
    let score = 0.5; // Base confidence
    
    // Increase confidence based on data completeness
    if (data.businessType && data.businessType !== 'Unknown') score += 0.1;
    if (data.industry && data.industry !== 'General') score += 0.1;
    if (data.targetAudience?.demographics?.length > 0) score += 0.1;
    if (data.competitiveAdvantages?.length > 0) score += 0.1;
    if (data.marketingOpportunities?.channels?.length > 0) score += 0.1;
    
    return Math.min(score, 0.95); // Cap at 95%
  }

  private getFallbackAnalysis(url: string): WebsiteAnalysisResult {
    return {
      businessType: 'Unknown',
      industry: 'General',
      targetAudience: {
        demographics: ['General audience'],
        interests: ['Product/service related'],
        behaviors: ['Online shoppers']
      },
      brandVoice: {
        tone: 'Professional',
        personality: ['Reliable'],
        values: ['Quality']
      },
      competitiveAdvantages: ['Unique offering'],
      marketingOpportunities: {
        channels: ['Google Ads', 'Facebook Ads'],
        strategies: ['Brand awareness', 'Lead generation'],
        keywords: ['business related terms']
      },
      contentThemes: ['Product features', 'Customer benefits'],
      recommendedBudget: {
        min: 1000,
        max: 3000,
        allocation: {
          search: 50,
          social: 30,
          display: 20
        }
      },
      confidence: 0.3,
      analysisDate: new Date()
    };
  }

  async getAnalysisHistory(userId: string): Promise<WebsiteAnalysisResult[]> {
    // In production, this would query the database
    // For now, return empty array
    logger.info('Retrieving analysis history', { userId });
    return [];
  }

  async saveAnalysis(analysis: WebsiteAnalysisResult, userId: string): Promise<void> {
    // In production, this would save to database
    logger.info('Saving website analysis', {
      userId,
      businessType: analysis.businessType,
      confidence: analysis.confidence
    });
  }
}

// Export singleton instance
export const websiteAnalysisService = new WebsiteAnalysisService();
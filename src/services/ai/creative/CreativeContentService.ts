import { aiService } from '../AIService';
import { WebsiteAnalysis } from '../../../models/ai/WebsiteAnalysis';
import { CampaignRecommendation } from '../../../models/ai/CampaignRecommendation';
import { logger } from '../../../utils/logger';
import { v4 as uuidv4 } from 'uuid';

// Interfaces for creative content
export interface AdCopyVariation {
  id: string;
  headline: string;
  description: string;
  callToAction: string;
  tone: string;
  length: 'short' | 'medium' | 'long';
  keywords: string[];
  emotionalTriggers: string[];
  confidence: number;
}

export interface AdCopyGeneration {
  id: string;
  websiteAnalysisId: string;
  platform: string;
  adFormat: string;
  campaignObjective: string;
  variations: AdCopyVariation[];
  brandVoiceAlignment: number;
  targetAudienceMatch: number;
  platformOptimization: number;
  generatedAt: Date;
  metadata: {
    totalVariations: number;
    averageConfidence: number;
    recommendedVariation: string;
    abTestSuggestions: string[];
  };
}

export interface VisualContentSuggestion {
  id: string;
  type: 'image' | 'video' | 'carousel' | 'story';
  concept: string;
  description: string;
  visualElements: string[];
  colorPalette: string[];
  composition: string;
  style: string;
  mood: string;
  textOverlay?: {
    headline: string;
    subtext: string;
    placement: string;
  };
  dimensions: {
    width: number;
    height: number;
    aspectRatio: string;
  };
  confidence: number;
}

export interface VisualContentGeneration {
  id: string;
  websiteAnalysisId: string;
  adCopyId?: string;
  visualType: string;
  suggestions: VisualContentSuggestion[];
  brandConsistency: number;
  platformCompliance: number;
  creativeImpact: number;
  generatedAt: Date;
  metadata: {
    totalSuggestions: number;
    averageConfidence: number;
    recommendedSuggestion: string;
    designTrends: string[];
  };
}

export interface BrandVoiceAnalysis {
  tone: string;
  personality: string[];
  vocabulary: string[];
  writingStyle: string;
  emotionalRange: string[];
  brandValues: string[];
  communicationStyle: string;
  targetLanguage: string;
  formalityLevel: number;
  creativityLevel: number;
}

export interface CreativeTemplate {
  id: string;
  name: string;
  platform: string;
  format: string;
  industry: string;
  template: {
    structure: string;
    placeholders: string[];
    guidelines: string[];
  };
  performance: {
    averageCTR: number;
    averageCPC: number;
    conversionRate: number;
  };
  examples: string[];
}

export interface BatchGenerationRequest {
  type: 'ad_copy' | 'visual';
  platform: string;
  format: string;
  objective?: string;
  variations?: number;
  parameters?: any;
}

export interface BatchGenerationResult {
  requestId: string;
  type: string;
  platform: string;
  success: boolean;
  data?: AdCopyGeneration | VisualContentGeneration;
  error?: string;
  processingTime: number;
}

export class CreativeContentService {
  private aiService: AIService;

  constructor() {
    this.aiService = aiService;
  }

  /**
   * Generate AI-powered ad copy variations
   */
  async generateAdCopy(
    websiteAnalysisId: string,
    campaignObjective: string,
    platform: string,
    adFormat: string,
    targetAudience?: any,
    brandGuidelines?: any,
    variations: number = 3
  ): Promise<AdCopyGeneration> {
    try {
      logger.info('Generating ad copy', {
        websiteAnalysisId,
        platform,
        adFormat,
        variations
      });

      // Get website analysis data
      const websiteAnalysis = await WebsiteAnalysis.findById(websiteAnalysisId);
      if (!websiteAnalysis) {
        throw new Error('Website analysis not found');
      }

      // Build AI prompt for ad copy generation
      const prompt = this.buildAdCopyPrompt(
        websiteAnalysis,
        campaignObjective,
        platform,
        adFormat,
        targetAudience,
        brandGuidelines,
        variations
      );

      // Generate ad copy using AI
      const aiResponse = await this.aiService.generateContent(prompt, {
        temperature: 0.8,
        maxTokens: 2000,
        model: 'gpt-4'
      });

      // Parse AI response
      const adCopyData = this.parseAdCopyResponse(aiResponse);

      // Create ad copy generation record
      const adCopyGeneration: AdCopyGeneration = {
        id: uuidv4(),
        websiteAnalysisId,
        platform,
        adFormat,
        campaignObjective,
        variations: adCopyData.variations,
        brandVoiceAlignment: adCopyData.brandVoiceAlignment,
        targetAudienceMatch: adCopyData.targetAudienceMatch,
        platformOptimization: adCopyData.platformOptimization,
        generatedAt: new Date(),
        metadata: {
          totalVariations: adCopyData.variations.length,
          averageConfidence: adCopyData.variations.reduce((sum, v) => sum + v.confidence, 0) / adCopyData.variations.length,
          recommendedVariation: adCopyData.variations.sort((a, b) => b.confidence - a.confidence)[0].id,
          abTestSuggestions: adCopyData.abTestSuggestions || []
        }
      };

      // Save to database
      await this.saveAdCopyGeneration(adCopyGeneration);

      logger.info('Ad copy generated successfully', {
        id: adCopyGeneration.id,
        variationsCount: adCopyGeneration.variations.length
      });

      return adCopyGeneration;
    } catch (error) {
      logger.error('Error generating ad copy', {
        error: error.message,
        websiteAnalysisId,
        platform
      });
      throw error;
    }
  }

  /**
   * Generate visual content suggestions
   */
  async generateVisualContent(
    websiteAnalysisId: string,
    adCopyId?: string,
    visualType: string = 'image',
    dimensions: any = { width: 1200, height: 628 },
    style?: string,
    colorScheme?: string[]
  ): Promise<VisualContentGeneration> {
    try {
      logger.info('Generating visual content suggestions', {
        websiteAnalysisId,
        visualType,
        dimensions
      });

      // Get website analysis data
      const websiteAnalysis = await WebsiteAnalysis.findById(websiteAnalysisId);
      if (!websiteAnalysis) {
        throw new Error('Website analysis not found');
      }

      // Get ad copy data if provided
      let adCopyData = null;
      if (adCopyId) {
        adCopyData = await this.getAdCopyById(adCopyId);
      }

      // Build AI prompt for visual content
      const prompt = this.buildVisualContentPrompt(
        websiteAnalysis,
        adCopyData,
        visualType,
        dimensions,
        style,
        colorScheme
      );

      // Generate visual suggestions using AI
      const aiResponse = await this.aiService.generateContent(prompt, {
        temperature: 0.7,
        maxTokens: 1500,
        model: 'gpt-4'
      });

      // Parse AI response
      const visualData = this.parseVisualContentResponse(aiResponse);

      // Create visual content generation record
      const visualGeneration: VisualContentGeneration = {
        id: uuidv4(),
        websiteAnalysisId,
        adCopyId,
        visualType,
        suggestions: visualData.suggestions,
        brandConsistency: visualData.brandConsistency,
        platformCompliance: visualData.platformCompliance,
        creativeImpact: visualData.creativeImpact,
        generatedAt: new Date(),
        metadata: {
          totalSuggestions: visualData.suggestions.length,
          averageConfidence: visualData.suggestions.reduce((sum, s) => sum + s.confidence, 0) / visualData.suggestions.length,
          recommendedSuggestion: visualData.suggestions.sort((a, b) => b.confidence - a.confidence)[0].id,
          designTrends: visualData.designTrends || []
        }
      };

      // Save to database
      await this.saveVisualContentGeneration(visualGeneration);

      logger.info('Visual content generated successfully', {
        id: visualGeneration.id,
        suggestionsCount: visualGeneration.suggestions.length
      });

      return visualGeneration;
    } catch (error) {
      logger.error('Error generating visual content', {
        error: error.message,
        websiteAnalysisId,
        visualType
      });
      throw error;
    }
  }

  /**
   * Get brand voice analysis from website data
   */
  async getBrandVoiceAnalysis(websiteAnalysisId: string): Promise<BrandVoiceAnalysis> {
    try {
      const websiteAnalysis = await WebsiteAnalysis.findById(websiteAnalysisId);
      if (!websiteAnalysis) {
        throw new Error('Website analysis not found');
      }

      const analysisData = websiteAnalysis.analysis as any;
      
      return {
        tone: analysisData.brandVoice?.tone || 'professional',
        personality: analysisData.brandVoice?.personality || ['trustworthy', 'innovative'],
        vocabulary: analysisData.brandVoice?.vocabulary || [],
        writingStyle: analysisData.brandVoice?.writingStyle || 'clear and concise',
        emotionalRange: analysisData.brandVoice?.emotionalRange || ['confident', 'approachable'],
        brandValues: analysisData.brandVoice?.values || [],
        communicationStyle: analysisData.brandVoice?.communicationStyle || 'direct',
        targetLanguage: analysisData.brandVoice?.language || 'en',
        formalityLevel: analysisData.brandVoice?.formalityLevel || 0.6,
        creativityLevel: analysisData.brandVoice?.creativityLevel || 0.7
      };
    } catch (error) {
      logger.error('Error getting brand voice analysis', {
        error: error.message,
        websiteAnalysisId
      });
      throw error;
    }
  }

  /**
   * Get creative templates by platform and format
   */
  async getCreativeTemplates(
    platform?: string,
    format?: string,
    industry?: string
  ): Promise<CreativeTemplate[]> {
    try {
      // This would typically come from a database
      // For now, return mock templates
      const templates: CreativeTemplate[] = [
        {
          id: 'template-1',
          name: 'E-commerce Product Showcase',
          platform: 'facebook',
          format: 'single_image',
          industry: 'ecommerce',
          template: {
            structure: 'Problem + Solution + CTA',
            placeholders: ['product_name', 'key_benefit', 'discount_offer'],
            guidelines: ['Use action verbs', 'Include social proof', 'Clear value proposition']
          },
          performance: {
            averageCTR: 2.8,
            averageCPC: 1.25,
            conversionRate: 3.2
          },
          examples: [
            'Transform your [product_category] experience with [product_name]! Get [discount]% off today!',
            'Why settle for ordinary when you can have extraordinary? [product_name] delivers [key_benefit].'
          ]
        }
        // Add more templates as needed
      ];

      // Filter templates based on criteria
      let filteredTemplates = templates;
      
      if (platform) {
        filteredTemplates = filteredTemplates.filter(t => t.platform === platform);
      }
      
      if (format) {
        filteredTemplates = filteredTemplates.filter(t => t.format === format);
      }
      
      if (industry) {
        filteredTemplates = filteredTemplates.filter(t => t.industry === industry);
      }

      return filteredTemplates;
    } catch (error) {
      logger.error('Error getting creative templates', {
        error: error.message,
        platform,
        format,
        industry
      });
      throw error;
    }
  }

  /**
   * Batch generate multiple creative variations
   */
  async batchGenerateCreatives(
    websiteAnalysisId: string,
    requests: BatchGenerationRequest[]
  ): Promise<BatchGenerationResult[]> {
    try {
      logger.info('Starting batch creative generation', {
        websiteAnalysisId,
        requestCount: requests.length
      });

      const results: BatchGenerationResult[] = [];

      for (const request of requests) {
        const startTime = Date.now();
        
        try {
          let data: AdCopyGeneration | VisualContentGeneration;
          
          if (request.type === 'ad_copy') {
            data = await this.generateAdCopy(
              websiteAnalysisId,
              request.objective || 'conversions',
              request.platform,
              request.format,
              request.parameters?.targetAudience,
              request.parameters?.brandGuidelines,
              request.variations || 3
            );
          } else {
            data = await this.generateVisualContent(
              websiteAnalysisId,
              request.parameters?.adCopyId,
              request.format,
              request.parameters?.dimensions,
              request.parameters?.style,
              request.parameters?.colorScheme
            );
          }

          results.push({
            requestId: uuidv4(),
            type: request.type,
            platform: request.platform,
            success: true,
            data,
            processingTime: Date.now() - startTime
          });
        } catch (error) {
          results.push({
            requestId: uuidv4(),
            type: request.type,
            platform: request.platform,
            success: false,
            error: error.message,
            processingTime: Date.now() - startTime
          });
        }
      }

      logger.info('Batch creative generation completed', {
        totalRequests: requests.length,
        successfulRequests: results.filter(r => r.success).length,
        failedRequests: results.filter(r => !r.success).length
      });

      return results;
    } catch (error) {
      logger.error('Error in batch creative generation', {
        error: error.message,
        websiteAnalysisId
      });
      throw error;
    }
  }

  /**
   * Build AI prompt for ad copy generation
   */
  private buildAdCopyPrompt(
    websiteAnalysis: any,
    campaignObjective: string,
    platform: string,
    adFormat: string,
    targetAudience?: any,
    brandGuidelines?: any,
    variations: number = 3
  ): string {
    const analysisData = websiteAnalysis.analysis;
    
    return `
Generate ${variations} high-converting ad copy variations for a ${platform} ${adFormat} campaign.

WEBSITE ANALYSIS:
- Business Type: ${analysisData.businessType}
- Industry: ${analysisData.industry}
- Target Audience: ${analysisData.targetAudience}
- Value Propositions: ${JSON.stringify(analysisData.valuePropositions)}
- Brand Voice: ${JSON.stringify(analysisData.brandVoice)}
- Key Features: ${JSON.stringify(analysisData.keyFeatures)}

CAMPAIGN DETAILS:
- Objective: ${campaignObjective}
- Platform: ${platform}
- Ad Format: ${adFormat}
- Target Audience: ${targetAudience ? JSON.stringify(targetAudience) : 'Use website analysis data'}
- Brand Guidelines: ${brandGuidelines ? JSON.stringify(brandGuidelines) : 'Follow brand voice from analysis'}

PLATFORM REQUIREMENTS:
${this.getPlatformRequirements(platform, adFormat)}

Generate ad copy variations that:
1. Align with the brand voice and messaging
2. Appeal to the target audience
3. Meet platform-specific requirements
4. Drive the campaign objective
5. Include emotional triggers and persuasive elements

Return the response in this JSON format:
{
  "variations": [
    {
      "id": "unique_id",
      "headline": "compelling headline",
      "description": "persuasive description",
      "callToAction": "action-oriented CTA",
      "tone": "tone description",
      "length": "short|medium|long",
      "keywords": ["relevant", "keywords"],
      "emotionalTriggers": ["trigger1", "trigger2"],
      "confidence": 0.85
    }
  ],
  "brandVoiceAlignment": 0.9,
  "targetAudienceMatch": 0.85,
  "platformOptimization": 0.88,
  "abTestSuggestions": ["suggestion1", "suggestion2"]
}
`;
  }

  /**
   * Build AI prompt for visual content generation
   */
  private buildVisualContentPrompt(
    websiteAnalysis: any,
    adCopyData: any,
    visualType: string,
    dimensions: any,
    style?: string,
    colorScheme?: string[]
  ): string {
    const analysisData = websiteAnalysis.analysis;
    
    return `
Generate visual content suggestions for a ${visualType} creative.

WEBSITE ANALYSIS:
- Business Type: ${analysisData.businessType}
- Industry: ${analysisData.industry}
- Brand Colors: ${JSON.stringify(analysisData.brandColors)}
- Visual Style: ${JSON.stringify(analysisData.visualStyle)}
- Key Products/Services: ${JSON.stringify(analysisData.keyFeatures)}

AD COPY CONTEXT:
${adCopyData ? `
- Headline: ${adCopyData.headline}
- Description: ${adCopyData.description}
- CTA: ${adCopyData.callToAction}
` : 'No ad copy provided - create standalone visual concepts'}

VISUAL REQUIREMENTS:
- Type: ${visualType}
- Dimensions: ${dimensions.width}x${dimensions.height}
- Style: ${style || 'Modern and professional'}
- Color Scheme: ${colorScheme ? JSON.stringify(colorScheme) : 'Use brand colors'}

Generate 3-5 visual content suggestions that:
1. Align with brand identity and style
2. Complement the ad copy (if provided)
3. Are optimized for the specified dimensions
4. Follow current design trends
5. Have strong visual impact

Return the response in this JSON format:
{
  "suggestions": [
    {
      "id": "unique_id",
      "type": "${visualType}",
      "concept": "visual concept description",
      "description": "detailed description",
      "visualElements": ["element1", "element2"],
      "colorPalette": ["#color1", "#color2"],
      "composition": "composition description",
      "style": "style description",
      "mood": "mood description",
      "textOverlay": {
        "headline": "overlay text",
        "subtext": "additional text",
        "placement": "text placement"
      },
      "dimensions": {
        "width": ${dimensions.width},
        "height": ${dimensions.height},
        "aspectRatio": "${dimensions.width}:${dimensions.height}"
      },
      "confidence": 0.85
    }
  ],
  "brandConsistency": 0.9,
  "platformCompliance": 0.95,
  "creativeImpact": 0.88,
  "designTrends": ["trend1", "trend2"]
}
`;
  }

  /**
   * Get platform-specific requirements
   */
  private getPlatformRequirements(platform: string, adFormat: string): string {
    const requirements = {
      facebook: {
        single_image: 'Headline: 40 chars, Description: 125 chars, CTA: Clear action verb',
        video: 'Hook in first 3 seconds, Captions required, 15-60 seconds optimal',
        carousel: 'Each card: 40 char headline, 20 char description, consistent theme'
      },
      google: {
        search: 'Headlines: 30 chars each (3 max), Descriptions: 90 chars each (2 max)',
        display: 'Responsive ads, multiple asset sizes, clear value proposition',
        video: 'YouTube optimized, strong opening, clear branding'
      },
      linkedin: {
        single_image: 'Professional tone, B2B focused, 150 char description',
        video: 'Business-focused content, subtitles recommended, 30 seconds optimal',
        carousel: 'Professional imagery, consistent branding, clear CTA'
      }
    };

    return requirements[platform]?.[adFormat] || 'Follow platform best practices';
  }

  /**
   * Parse AI response for ad copy generation
   */
  private parseAdCopyResponse(aiResponse: string): any {
    try {
      const parsed = JSON.parse(aiResponse);
      
      // Validate and ensure all required fields are present
      if (!parsed.variations || !Array.isArray(parsed.variations)) {
        throw new Error('Invalid ad copy response format');
      }

      // Add IDs to variations if missing
      parsed.variations = parsed.variations.map((variation: any, index: number) => ({
        id: variation.id || `variation-${index + 1}`,
        headline: variation.headline || '',
        description: variation.description || '',
        callToAction: variation.callToAction || 'Learn More',
        tone: variation.tone || 'professional',
        length: variation.length || 'medium',
        keywords: variation.keywords || [],
        emotionalTriggers: variation.emotionalTriggers || [],
        confidence: variation.confidence || 0.7
      }));

      return {
        variations: parsed.variations,
        brandVoiceAlignment: parsed.brandVoiceAlignment || 0.8,
        targetAudienceMatch: parsed.targetAudienceMatch || 0.8,
        platformOptimization: parsed.platformOptimization || 0.8,
        abTestSuggestions: parsed.abTestSuggestions || []
      };
    } catch (error) {
      logger.error('Error parsing ad copy response', { error: error.message });
      throw new Error('Failed to parse AI response for ad copy generation');
    }
  }

  /**
   * Parse AI response for visual content generation
   */
  private parseVisualContentResponse(aiResponse: string): any {
    try {
      const parsed = JSON.parse(aiResponse);
      
      // Validate and ensure all required fields are present
      if (!parsed.suggestions || !Array.isArray(parsed.suggestions)) {
        throw new Error('Invalid visual content response format');
      }

      // Add IDs to suggestions if missing
      parsed.suggestions = parsed.suggestions.map((suggestion: any, index: number) => ({
        id: suggestion.id || `suggestion-${index + 1}`,
        type: suggestion.type || 'image',
        concept: suggestion.concept || '',
        description: suggestion.description || '',
        visualElements: suggestion.visualElements || [],
        colorPalette: suggestion.colorPalette || [],
        composition: suggestion.composition || '',
        style: suggestion.style || '',
        mood: suggestion.mood || '',
        textOverlay: suggestion.textOverlay,
        dimensions: suggestion.dimensions || { width: 1200, height: 628, aspectRatio: '1.91:1' },
        confidence: suggestion.confidence || 0.7
      }));

      return {
        suggestions: parsed.suggestions,
        brandConsistency: parsed.brandConsistency || 0.8,
        platformCompliance: parsed.platformCompliance || 0.8,
        creativeImpact: parsed.creativeImpact || 0.8,
        designTrends: parsed.designTrends || []
      };
    } catch (error) {
      logger.error('Error parsing visual content response', { error: error.message });
      throw new Error('Failed to parse AI response for visual content generation');
    }
  }

  /**
   * Save ad copy generation to database
   */
  private async saveAdCopyGeneration(adCopyGeneration: AdCopyGeneration): Promise<void> {
    try {
      await CampaignRecommendation.create({
        id: adCopyGeneration.id,
        userId: '', // This should be set from the request context
        websiteAnalysisId: adCopyGeneration.websiteAnalysisId,
        type: 'ad_copy_generation',
        data: adCopyGeneration,
        confidence: adCopyGeneration.metadata.averageConfidence,
        status: 'generated',
        createdAt: adCopyGeneration.generatedAt,
        updatedAt: adCopyGeneration.generatedAt
      });
    } catch (error) {
      logger.error('Error saving ad copy generation', {
        error: error.message,
        id: adCopyGeneration.id
      });
      throw error;
    }
  }

  /**
   * Save visual content generation to database
   */
  private async saveVisualContentGeneration(visualGeneration: VisualContentGeneration): Promise<void> {
    try {
      await CampaignRecommendation.create({
        id: visualGeneration.id,
        userId: '', // This should be set from the request context
        websiteAnalysisId: visualGeneration.websiteAnalysisId,
        type: 'visual_content_generation',
        data: visualGeneration,
        confidence: visualGeneration.metadata.averageConfidence,
        status: 'generated',
        createdAt: visualGeneration.generatedAt,
        updatedAt: visualGeneration.generatedAt
      });
    } catch (error) {
      logger.error('Error saving visual content generation', {
        error: error.message,
        id: visualGeneration.id
      });
      throw error;
    }
  }

  /**
   * Get ad copy by ID
   */
  private async getAdCopyById(adCopyId: string): Promise<any> {
    try {
      const recommendation = await CampaignRecommendation.findById(adCopyId);
      if (!recommendation || recommendation.type !== 'ad_copy_generation') {
        return null;
      }
      return recommendation.data;
    } catch (error) {
      logger.error('Error getting ad copy by ID', {
        error: error.message,
        adCopyId
      });
      return null;
    }
  }
}
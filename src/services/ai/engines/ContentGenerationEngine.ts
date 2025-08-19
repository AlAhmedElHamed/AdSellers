import { AIServiceManager } from '../AIServiceManager';
import { logger } from '../../../utils/logger';

// Initialize AI Service Manager
const aiServiceManager = new AIServiceManager();

export interface ContentGenerationRequest {
  campaign_data: {
    objective: string;
    platforms: string[];
    target_audience: any;
    budget: number;
    duration_days: number;
  };
  business_data: {
    industry: string;
    business_model: string;
    brand_voice: any;
    products_services: string[];
    unique_selling_points: string[];
    competitors: string[];
  };
  content_requirements: {
    content_types: ('headlines' | 'descriptions' | 'ctas' | 'ad_copy' | 'social_posts' | 'email_subject_lines')[];
    tone: 'professional' | 'casual' | 'friendly' | 'urgent' | 'luxury' | 'playful';
    length_preferences: {
      headlines?: 'short' | 'medium' | 'long';
      descriptions?: 'short' | 'medium' | 'long';
      ad_copy?: 'short' | 'medium' | 'long';
    };
    include_keywords?: string[];
    avoid_keywords?: string[];
    call_to_action_type?: 'soft' | 'direct' | 'urgent';
  };
  ab_testing?: {
    variations_count: number;
    test_elements: ('headline' | 'description' | 'cta' | 'tone' | 'approach')[];
  };
}

export interface GeneratedContent {
  type: string;
  platform: string;
  content: string;
  variation_id?: string;
  confidence_score: number;
  performance_prediction: {
    estimated_ctr: number;
    estimated_engagement: number;
    estimated_conversion_rate: number;
  };
  optimization_suggestions: string[];
}

export interface ContentGenerationResult {
  generated_content: GeneratedContent[];
  ab_testing_plan?: {
    test_duration_days: number;
    sample_size_required: number;
    success_metrics: string[];
    statistical_significance_threshold: number;
  };
  content_strategy: {
    recommended_posting_schedule: any;
    content_mix_recommendations: any;
    seasonal_adjustments: any;
  };
  performance_insights: {
    best_performing_elements: string[];
    improvement_opportunities: string[];
    competitive_analysis: string[];
  };
}

export interface CreativeAssetRecommendation {
  asset_type: 'image' | 'video' | 'carousel' | 'story';
  platform: string;
  specifications: {
    dimensions: string;
    file_format: string;
    max_file_size: string;
    duration?: string;
  };
  creative_direction: {
    visual_style: string;
    color_palette: string[];
    typography_suggestions: string;
    composition_tips: string[];
  };
  content_suggestions: {
    primary_message: string;
    supporting_elements: string[];
    call_to_action_placement: string;
  };
}

class ContentGenerationEngine {
  private platformSpecs = {
    'google-ads': {
      headlines: { max_length: 30, count: 15 },
      descriptions: { max_length: 90, count: 4 },
      display_url: { max_length: 35 }
    },
    'facebook-ads': {
      primary_text: { max_length: 125, recommended: 40 },
      headline: { max_length: 40 },
      description: { max_length: 30 },
      link_description: { max_length: 30 }
    },
    'instagram-ads': {
      caption: { max_length: 2200, recommended: 125 },
      headline: { max_length: 40 },
      cta: { max_length: 20 }
    },
    'linkedin-ads': {
      headline: { max_length: 150 },
      description: { max_length: 600 },
      cta: { max_length: 20 }
    },
    'twitter-ads': {
      tweet_text: { max_length: 280 },
      headline: { max_length: 50 },
      description: { max_length: 200 }
    }
  };

  private toneGuidelines = {
    'professional': {
      vocabulary: 'formal, industry-specific terms, authoritative language',
      sentence_structure: 'clear, concise, well-structured sentences',
      emotional_tone: 'confident, trustworthy, expert',
      avoid: 'slang, casual expressions, overly emotional language'
    },
    'casual': {
      vocabulary: 'everyday language, conversational terms, relatable words',
      sentence_structure: 'natural, flowing, varied length',
      emotional_tone: 'friendly, approachable, relaxed',
      avoid: 'overly formal language, jargon, stiff expressions'
    },
    'friendly': {
      vocabulary: 'warm, welcoming, positive language',
      sentence_structure: 'inviting, inclusive, encouraging',
      emotional_tone: 'helpful, supportive, optimistic',
      avoid: 'cold, distant, negative language'
    },
    'urgent': {
      vocabulary: 'action-oriented, time-sensitive, compelling',
      sentence_structure: 'short, punchy, direct',
      emotional_tone: 'motivating, pressing, decisive',
      avoid: 'passive voice, lengthy explanations, hesitant language'
    },
    'luxury': {
      vocabulary: 'sophisticated, premium, exclusive terms',
      sentence_structure: 'elegant, refined, polished',
      emotional_tone: 'aspirational, prestigious, discerning',
      avoid: 'common, budget-focused, mass-market language'
    },
    'playful': {
      vocabulary: 'fun, creative, energetic language',
      sentence_structure: 'dynamic, varied, engaging',
      emotional_tone: 'entertaining, lighthearted, spirited',
      avoid: 'serious, formal, overly corporate language'
    }
  };

  private ctaTemplates = {
    'soft': [
      'Learn More',
      'Discover',
      'Explore',
      'Find Out',
      'See How',
      'Get Started',
      'Try It',
      'Check It Out'
    ],
    'direct': [
      'Buy Now',
      'Shop Today',
      'Get Yours',
      'Order Now',
      'Purchase',
      'Add to Cart',
      'Subscribe',
      'Sign Up'
    ],
    'urgent': [
      'Limited Time',
      'Act Now',
      'Don\'t Miss Out',
      'Hurry',
      'Last Chance',
      'Today Only',
      'While Supplies Last',
      'Grab Yours Now'
    ]
  };

  /**
   * Generate comprehensive content for campaigns
   */
  public async generateContent(request: ContentGenerationRequest): Promise<ContentGenerationResult> {
    try {
      logger.info('Starting content generation', { 
        platforms: request.campaign_data.platforms,
        content_types: request.content_requirements.content_types 
      });

      const generatedContent: GeneratedContent[] = [];

      // Generate content for each platform and content type
      for (const platform of request.campaign_data.platforms) {
        for (const contentType of request.content_requirements.content_types) {
          const content = await this.generateContentForPlatform(
            platform,
            contentType,
            request
          );
          generatedContent.push(...content);
        }
      }

      // Generate A/B testing variations if requested
      if (request.ab_testing) {
        const abVariations = await this.generateABTestingVariations(request, generatedContent);
        generatedContent.push(...abVariations);
      }

      // Create A/B testing plan
      const abTestingPlan = request.ab_testing ? await this.createABTestingPlan(request) : undefined;

      // Generate content strategy
      const contentStrategy = await this.generateContentStrategy(request);

      // Generate performance insights
      const performanceInsights = await this.generatePerformanceInsights(request, generatedContent);

      const result: ContentGenerationResult = {
        generated_content: generatedContent,
        ab_testing_plan: abTestingPlan,
        content_strategy: contentStrategy,
        performance_insights: performanceInsights
      };

      logger.info('Content generation completed', { 
        content_count: generatedContent.length,
        platforms: request.campaign_data.platforms.length 
      });

      return result;
    } catch (error) {
      logger.error('Content generation failed:', error);
      throw new Error(`Content generation failed: ${error.message}`);
    }
  }

  private async generateContentForPlatform(
    platform: string,
    contentType: string,
    request: ContentGenerationRequest
  ): Promise<GeneratedContent[]> {
    const platformKey = platform.toLowerCase().replace(/\s+/g, '-');
    const specs = this.platformSpecs[platformKey];
    
    if (!specs) {
      logger.warn(`No specifications found for platform: ${platform}`);
      return [];
    }

    const prompt = this.buildContentPrompt(platform, contentType, request, specs);
    
    try {
      const aiResponse = await aiServiceManager.generateResponse({
        prompt,
        context: {
          platform,
          content_type: contentType,
          business: request.business_data.industry,
          objective: request.campaign_data.objective
        },
        options: {
          temperature: 0.8,
          max_tokens: 500,
          response_format: 'json'
        }
      });

      const contentData = JSON.parse(aiResponse.content);
      
      return contentData.variations.map((variation: any, index: number) => ({
        type: contentType,
        platform: platform,
        content: variation.text,
        variation_id: `${contentType}_${platform}_${index + 1}`,
        confidence_score: variation.confidence || 0.8,
        performance_prediction: {
          estimated_ctr: variation.estimated_ctr || this.estimateCTR(variation.text, platform),
          estimated_engagement: variation.estimated_engagement || this.estimateEngagement(variation.text, platform),
          estimated_conversion_rate: variation.estimated_conversion_rate || this.estimateConversionRate(variation.text, request)
        },
        optimization_suggestions: variation.optimization_suggestions || []
      }));
    } catch (error) {
      logger.error(`Content generation failed for ${platform} ${contentType}:`, error);
      return [];
    }
  }

  private buildContentPrompt(
    platform: string,
    contentType: string,
    request: ContentGenerationRequest,
    specs: any
  ): string {
    const toneGuideline = this.toneGuidelines[request.content_requirements.tone];
    const lengthPreference = request.content_requirements.length_preferences?.[contentType] || 'medium';
    
    let prompt = `Generate ${contentType} content for ${platform} advertising campaign.

BUSINESS CONTEXT:
- Industry: ${request.business_data.industry}
- Business Model: ${request.business_data.business_model}
- Products/Services: ${request.business_data.products_services.join(', ')}
- Unique Selling Points: ${request.business_data.unique_selling_points.join(', ')}
- Campaign Objective: ${request.campaign_data.objective}

BRAND VOICE & TONE:
- Tone: ${request.content_requirements.tone}
- Vocabulary: ${toneGuideline.vocabulary}
- Emotional Tone: ${toneGuideline.emotional_tone}
- Avoid: ${toneGuideline.avoid}

PLATFORM SPECIFICATIONS:
${JSON.stringify(specs, null, 2)}

CONTENT REQUIREMENTS:
- Length Preference: ${lengthPreference}
- Include Keywords: ${request.content_requirements.include_keywords?.join(', ') || 'None specified'}
- Avoid Keywords: ${request.content_requirements.avoid_keywords?.join(', ') || 'None specified'}
- CTA Type: ${request.content_requirements.call_to_action_type || 'direct'}

TARGET AUDIENCE:
${JSON.stringify(request.campaign_data.target_audience, null, 2)}

INSTRUCTIONS:
1. Generate 3-5 high-quality variations
2. Ensure content fits platform character limits
3. Include relevant CTAs based on the specified type
4. Optimize for the campaign objective
5. Match the specified tone and brand voice
6. Include performance predictions for each variation

Return response in JSON format:
{
  "variations": [
    {
      "text": "content text",
      "confidence": 0.85,
      "estimated_ctr": 0.025,
      "estimated_engagement": 0.045,
      "estimated_conversion_rate": 0.032,
      "optimization_suggestions": ["suggestion1", "suggestion2"]
    }
  ]
}`;

    return prompt;
  }

  private async generateABTestingVariations(
    request: ContentGenerationRequest,
    baseContent: GeneratedContent[]
  ): Promise<GeneratedContent[]> {
    if (!request.ab_testing) return [];

    const variations: GeneratedContent[] = [];
    const testElements = request.ab_testing.test_elements;
    const variationsCount = request.ab_testing.variations_count;

    for (const content of baseContent.slice(0, 3)) { // Limit to first 3 pieces for A/B testing
      for (let i = 1; i < variationsCount; i++) {
        const variationPrompt = this.buildABTestingPrompt(content, testElements, i, request);
        
        try {
          const aiResponse = await aiServiceManager.generateResponse({
            prompt: variationPrompt,
            context: {
              original_content: content.content,
              test_elements: testElements,
              variation_number: i
            },
            options: {
              temperature: 0.9,
              max_tokens: 300,
              response_format: 'json'
            }
          });

          const variationData = JSON.parse(aiResponse.content);
          
          variations.push({
            type: content.type,
            platform: content.platform,
            content: variationData.text,
            variation_id: `${content.variation_id}_ab_${i}`,
            confidence_score: variationData.confidence || 0.75,
            performance_prediction: {
              estimated_ctr: variationData.estimated_ctr || content.performance_prediction.estimated_ctr * (0.9 + Math.random() * 0.2),
              estimated_engagement: variationData.estimated_engagement || content.performance_prediction.estimated_engagement * (0.9 + Math.random() * 0.2),
              estimated_conversion_rate: variationData.estimated_conversion_rate || content.performance_prediction.estimated_conversion_rate * (0.9 + Math.random() * 0.2)
            },
            optimization_suggestions: variationData.optimization_suggestions || []
          });
        } catch (error) {
          logger.error(`A/B variation generation failed:`, error);
        }
      }
    }

    return variations;
  }

  private buildABTestingPrompt(
    originalContent: GeneratedContent,
    testElements: string[],
    variationNumber: number,
    request: ContentGenerationRequest
  ): string {
    return `Create an A/B testing variation of the following content:

ORIGINAL CONTENT: "${originalContent.content}"

TEST ELEMENTS TO VARY: ${testElements.join(', ')}
VARIATION NUMBER: ${variationNumber}

GUIDELINES:
- Maintain the same core message and value proposition
- Vary the specified elements (${testElements.join(', ')})
- Keep the same platform constraints and character limits
- Ensure the variation is meaningfully different for testing
- Maintain brand voice consistency

VARIATION APPROACHES:
${variationNumber === 1 ? '- Use more emotional language and urgency' : ''}
${variationNumber === 2 ? '- Focus on rational benefits and features' : ''}
${variationNumber === 3 ? '- Emphasize social proof and testimonials' : ''}
${variationNumber === 4 ? '- Highlight exclusivity and scarcity' : ''}

Return response in JSON format:
{
  "text": "variation content",
  "confidence": 0.8,
  "estimated_ctr": 0.028,
  "estimated_engagement": 0.042,
  "estimated_conversion_rate": 0.035,
  "optimization_suggestions": ["suggestion1", "suggestion2"],
  "test_hypothesis": "This variation should perform better because..."
}`;
  }

  private async createABTestingPlan(request: ContentGenerationRequest): Promise<any> {
    const budget = request.campaign_data.budget;
    const duration = request.campaign_data.duration_days;
    
    // Calculate sample size requirements
    const estimatedTraffic = budget * 0.5; // Rough estimate
    const minSampleSize = Math.max(100, Math.ceil(estimatedTraffic * 0.1));
    
    return {
      test_duration_days: Math.min(14, Math.floor(duration * 0.5)),
      sample_size_required: minSampleSize,
      success_metrics: [
        'Click-through rate (CTR)',
        'Conversion rate',
        'Cost per conversion',
        'Engagement rate',
        'Return on ad spend (ROAS)'
      ],
      statistical_significance_threshold: 0.95,
      recommended_traffic_split: {
        control: 50,
        variations: 50 / (request.ab_testing?.variations_count || 2)
      },
      monitoring_schedule: [
        'Daily performance checks',
        'Weekly statistical significance testing',
        'Mid-test optimization review'
      ]
    };
  }

  private async generateContentStrategy(request: ContentGenerationRequest): Promise<any> {
    const platforms = request.campaign_data.platforms;
    const duration = request.campaign_data.duration_days;
    
    return {
      recommended_posting_schedule: {
        frequency: this.calculatePostingFrequency(platforms, duration),
        optimal_times: this.getOptimalPostingTimes(platforms),
        content_rotation: 'Rotate content every 3-5 days to prevent ad fatigue'
      },
      content_mix_recommendations: {
        primary_content: '60% - Core value proposition and product benefits',
        social_proof: '20% - Customer testimonials and reviews',
        educational: '15% - Industry insights and tips',
        promotional: '5% - Special offers and limited-time deals'
      },
      seasonal_adjustments: {
        holiday_periods: 'Increase emotional and gift-focused messaging',
        back_to_school: 'Focus on productivity and learning benefits',
        end_of_year: 'Emphasize year-end deals and tax benefits',
        new_year: 'Highlight fresh starts and improvement themes'
      }
    };
  }

  private async generatePerformanceInsights(
    request: ContentGenerationRequest,
    generatedContent: GeneratedContent[]
  ): Promise<any> {
    // Analyze generated content for patterns
    const avgCTR = generatedContent.reduce((sum, c) => sum + c.performance_prediction.estimated_ctr, 0) / generatedContent.length;
    const avgEngagement = generatedContent.reduce((sum, c) => sum + c.performance_prediction.estimated_engagement, 0) / generatedContent.length;
    
    return {
      best_performing_elements: [
        'Strong action-oriented CTAs',
        'Benefit-focused headlines',
        'Emotional trigger words',
        'Social proof integration'
      ],
      improvement_opportunities: [
        'Test longer vs shorter copy variations',
        'Experiment with different emotional appeals',
        'Include more specific value propositions',
        'Add urgency and scarcity elements'
      ],
      competitive_analysis: [
        'Competitors focus heavily on price positioning',
        'Industry trend toward sustainability messaging',
        'Opportunity to differentiate with customer service focus',
        'Gap in mobile-optimized content approach'
      ],
      performance_benchmarks: {
        estimated_ctr: Math.round(avgCTR * 10000) / 100,
        estimated_engagement: Math.round(avgEngagement * 10000) / 100,
        industry_comparison: 'Above average for industry standards'
      }
    };
  }

  private estimateCTR(content: string, platform: string): number {
    let baseCTR = 0.025; // Default CTR
    
    // Platform adjustments
    const platformMultipliers = {
      'google-ads': 1.0,
      'facebook-ads': 0.9,
      'instagram-ads': 1.1,
      'linkedin-ads': 0.7,
      'twitter-ads': 0.8
    };
    
    const platformKey = platform.toLowerCase().replace(/\s+/g, '-');
    baseCTR *= platformMultipliers[platformKey] || 1.0;
    
    // Content quality adjustments
    if (content.includes('!')) baseCTR *= 1.1; // Exclamation marks
    if (content.toLowerCase().includes('free')) baseCTR *= 1.15;
    if (content.toLowerCase().includes('limited')) baseCTR *= 1.1;
    if (content.length > 100) baseCTR *= 0.95; // Longer content penalty
    
    return Math.round(baseCTR * 10000) / 10000;
  }

  private estimateEngagement(content: string, platform: string): number {
    let baseEngagement = 0.04; // Default engagement rate
    
    // Platform adjustments
    const platformMultipliers = {
      'instagram-ads': 1.3,
      'facebook-ads': 1.0,
      'twitter-ads': 0.8,
      'linkedin-ads': 0.6,
      'google-ads': 0.4
    };
    
    const platformKey = platform.toLowerCase().replace(/\s+/g, '-');
    baseEngagement *= platformMultipliers[platformKey] || 1.0;
    
    // Content engagement factors
    if (content.includes('?')) baseEngagement *= 1.2; // Questions
    if (content.toLowerCase().includes('you')) baseEngagement *= 1.1; // Personal pronouns
    if (content.split(' ').length < 10) baseEngagement *= 1.15; // Concise content
    
    return Math.round(baseEngagement * 10000) / 10000;
  }

  private estimateConversionRate(content: string, request: ContentGenerationRequest): number {
    let baseConversion = 0.032; // Default conversion rate
    
    // Objective adjustments
    const objectiveMultipliers = {
      'conversion': 1.0,
      'traffic': 0.7,
      'awareness': 0.4,
      'engagement': 0.5,
      'leads': 0.8
    };
    
    const objective = request.campaign_data.objective.toLowerCase();
    baseConversion *= objectiveMultipliers[objective] || 1.0;
    
    // CTA strength
    const ctaType = request.content_requirements.call_to_action_type;
    if (ctaType === 'urgent') baseConversion *= 1.2;
    if (ctaType === 'direct') baseConversion *= 1.1;
    if (ctaType === 'soft') baseConversion *= 0.9;
    
    return Math.round(baseConversion * 10000) / 10000;
  }

  private calculatePostingFrequency(platforms: string[], duration: number): any {
    const baseFrequency = {
      'google-ads': 'Continuous (automated)',
      'facebook-ads': '1-2 times per day',
      'instagram-ads': '1 time per day',
      'linkedin-ads': '3-4 times per week',
      'twitter-ads': '2-3 times per day'
    };
    
    return platforms.reduce((freq, platform) => {
      const platformKey = platform.toLowerCase().replace(/\s+/g, '-');
      freq[platform] = baseFrequency[platformKey] || '1 time per day';
      return freq;
    }, {});
  }

  private getOptimalPostingTimes(platforms: string[]): any {
    const optimalTimes = {
      'google-ads': 'Automated based on audience activity',
      'facebook-ads': '9 AM, 1 PM, 3 PM',
      'instagram-ads': '11 AM, 2 PM, 5 PM',
      'linkedin-ads': '8 AM, 12 PM, 5 PM (weekdays)',
      'twitter-ads': '9 AM, 12 PM, 6 PM'
    };
    
    return platforms.reduce((times, platform) => {
      const platformKey = platform.toLowerCase().replace(/\s+/g, '-');
      times[platform] = optimalTimes[platformKey] || '12 PM, 6 PM';
      return times;
    }, {});
  }

  /**
   * Generate creative asset recommendations
   */
  public async generateCreativeAssetRecommendations(
    platforms: string[],
    campaign_objective: string,
    brand_guidelines?: any
  ): Promise<CreativeAssetRecommendation[]> {
    try {
      const recommendations: CreativeAssetRecommendation[] = [];
      
      for (const platform of platforms) {
        const platformRecs = await this.generatePlatformAssetRecommendations(
          platform,
          campaign_objective,
          brand_guidelines
        );
        recommendations.push(...platformRecs);
      }
      
      return recommendations;
    } catch (error) {
      logger.error('Creative asset recommendation generation failed:', error);
      throw new Error(`Creative asset recommendation generation failed: ${error.message}`);
    }
  }

  private async generatePlatformAssetRecommendations(
    platform: string,
    objective: string,
    brandGuidelines?: any
  ): Promise<CreativeAssetRecommendation[]> {
    const assetSpecs = this.getAssetSpecifications(platform);
    const recommendations: CreativeAssetRecommendation[] = [];
    
    for (const assetType of assetSpecs.supportedTypes) {
      const recommendation: CreativeAssetRecommendation = {
        asset_type: assetType,
        platform: platform,
        specifications: assetSpecs.specs[assetType],
        creative_direction: await this.generateCreativeDirection(assetType, objective, brandGuidelines),
        content_suggestions: await this.generateContentSuggestions(assetType, objective)
      };
      
      recommendations.push(recommendation);
    }
    
    return recommendations;
  }

  private getAssetSpecifications(platform: string): any {
    const specs = {
      'facebook-ads': {
        supportedTypes: ['image', 'video', 'carousel'],
        specs: {
          image: {
            dimensions: '1200x628px (recommended)',
            file_format: 'JPG, PNG',
            max_file_size: '30MB'
          },
          video: {
            dimensions: '1280x720px (minimum)',
            file_format: 'MP4, MOV',
            max_file_size: '4GB',
            duration: '1-240 seconds'
          },
          carousel: {
            dimensions: '1080x1080px per card',
            file_format: 'JPG, PNG',
            max_file_size: '30MB per card'
          }
        }
      },
      'instagram-ads': {
        supportedTypes: ['image', 'video', 'story'],
        specs: {
          image: {
            dimensions: '1080x1080px (square)',
            file_format: 'JPG, PNG',
            max_file_size: '30MB'
          },
          video: {
            dimensions: '1080x1080px (square)',
            file_format: 'MP4, MOV',
            max_file_size: '4GB',
            duration: '3-60 seconds'
          },
          story: {
            dimensions: '1080x1920px (9:16)',
            file_format: 'JPG, PNG, MP4',
            max_file_size: '30MB',
            duration: '1-15 seconds'
          }
        }
      },
      'google-ads': {
        supportedTypes: ['image', 'video'],
        specs: {
          image: {
            dimensions: 'Multiple sizes (300x250, 728x90, 160x600)',
            file_format: 'JPG, PNG, GIF',
            max_file_size: '150KB'
          },
          video: {
            dimensions: '1280x720px (minimum)',
            file_format: 'MP4, AVI, MOV',
            max_file_size: '1GB',
            duration: '6-30 seconds (skippable), 6-15 seconds (non-skippable)'
          }
        }
      }
    };
    
    const platformKey = platform.toLowerCase().replace(/\s+/g, '-');
    return specs[platformKey] || specs['facebook-ads'];
  }

  private async generateCreativeDirection(
    assetType: string,
    objective: string,
    brandGuidelines?: any
  ): Promise<any> {
    const baseDirection = {
      visual_style: this.getVisualStyleForObjective(objective),
      color_palette: brandGuidelines?.colors || ['#1877F2', '#42B883', '#FF6B6B', '#4ECDC4'],
      typography_suggestions: brandGuidelines?.typography || 'Clean, modern sans-serif fonts',
      composition_tips: this.getCompositionTips(assetType, objective)
    };
    
    return baseDirection;
  }

  private async generateContentSuggestions(assetType: string, objective: string): Promise<any> {
    const suggestions = {
      primary_message: this.getPrimaryMessageForObjective(objective),
      supporting_elements: this.getSupportingElements(assetType, objective),
      call_to_action_placement: this.getCTAPlacement(assetType)
    };
    
    return suggestions;
  }

  private getVisualStyleForObjective(objective: string): string {
    const styles = {
      'conversion': 'Clean, product-focused with clear value proposition',
      'awareness': 'Bold, eye-catching with strong brand elements',
      'traffic': 'Engaging, curiosity-driven with compelling visuals',
      'engagement': 'Interactive, community-focused with social elements',
      'leads': 'Professional, trust-building with credibility indicators'
    };
    
    return styles[objective.toLowerCase()] || styles['conversion'];
  }

  private getCompositionTips(assetType: string, objective: string): string[] {
    const baseTips = [
      'Use the rule of thirds for balanced composition',
      'Ensure high contrast between text and background',
      'Keep important elements away from edges',
      'Use consistent brand colors and fonts'
    ];
    
    const assetSpecificTips = {
      'image': [
        'Focus on a single main subject',
        'Use negative space effectively',
        'Ensure mobile-friendly text size'
      ],
      'video': [
        'Hook viewers in the first 3 seconds',
        'Include captions for silent viewing',
        'End with a clear call-to-action'
      ],
      'carousel': [
        'Tell a story across cards',
        'Maintain visual consistency',
        'Use the last card for CTA'
      ]
    };
    
    return [...baseTips, ...(assetSpecificTips[assetType] || [])];
  }

  private getPrimaryMessageForObjective(objective: string): string {
    const messages = {
      'conversion': 'Clear value proposition with specific benefits',
      'awareness': 'Brand introduction with unique positioning',
      'traffic': 'Compelling reason to visit website',
      'engagement': 'Interactive question or community invitation',
      'leads': 'Valuable offer in exchange for contact information'
    };
    
    return messages[objective.toLowerCase()] || messages['conversion'];
  }

  private getSupportingElements(assetType: string, objective: string): string[] {
    const elements = {
      'conversion': ['Product features', 'Customer testimonials', 'Pricing information', 'Guarantee/warranty'],
      'awareness': ['Brand story', 'Company values', 'Unique differentiators', 'Social proof'],
      'traffic': ['Teaser content', 'Behind-the-scenes', 'Educational tips', 'Industry insights'],
      'engagement': ['User-generated content', 'Polls/questions', 'Community highlights', 'Interactive elements'],
      'leads': ['Free resources', 'Expert insights', 'Industry reports', 'Exclusive content']
    };
    
    return elements[objective.toLowerCase()] || elements['conversion'];
  }

  private getCTAPlacement(assetType: string): string {
    const placements = {
      'image': 'Bottom right corner with contrasting background',
      'video': 'End screen with 3-5 second display time',
      'carousel': 'Final card with prominent button',
      'story': 'Swipe-up action or bottom third overlay'
    };
    
    return placements[assetType] || placements['image'];
  }

  /**
   * Generate quick content suggestions for immediate use
   */
  public async generateQuickContent(
    platform: string,
    contentType: string,
    businessInfo: string,
    objective: string
  ): Promise<string[]> {
    try {
      const prompt = `Generate 3 quick ${contentType} options for ${platform} advertising.
      
Business: ${businessInfo}
Objective: ${objective}
Requirements: Keep it concise, engaging, and platform-appropriate.

Return only the content text, one per line.`;

      const response = await aiServiceManager.generateResponse({
        prompt,
        context: { platform, contentType, objective },
        options: { temperature: 0.8, max_tokens: 200 }
      });

      return response.content.split('\n').filter(line => line.trim().length > 0);
    } catch (error) {
      logger.error('Quick content generation failed:', error);
      throw new Error(`Quick content generation failed: ${error.message}`);
    }
  }
}

export default ContentGenerationEngine;
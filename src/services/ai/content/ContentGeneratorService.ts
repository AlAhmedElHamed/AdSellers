import { OpenAIService } from '../core/OpenAIService.js';
import { ClaudeService } from '../core/ClaudeService.js';
import { MultiProviderAISystem } from '../core/MultiProviderAISystem.js';
import { logger } from '../../../utils/logger.js';

export interface AdCopyRequest {
  platform: 'meta' | 'tiktok' | 'snapchat' | 'google';
  campaignType: 'awareness' | 'conversion' | 'engagement' | 'traffic';
  businessInfo: {
    name: string;
    industry: string;
    targetAudience: string;
    valueProposition: string;
    brandVoice: {
      tone: string[];
      personality: string[];
      communicationStyle: string;
      keyMessages: string[];
    };
  };
  productInfo: {
    name: string;
    description: string;
    benefits: string[];
    features: string[];
    price?: string;
  };
  constraints: {
    maxLength: number;
    minLength?: number;
    includeEmojis?: boolean;
    includeHashtags?: boolean;
    ctaRequired: boolean;
  };
  variations: number; // Number of A/B test variations to generate
}

export interface AdCopyVariation {
  id: string;
  headline: string;
  primaryText: string;
  description?: string;
  cta: string;
  platform: string;
  score: number; // AI confidence score
  reasoning: string;
  targetAudience: string;
  emotionalTriggers: string[];
  keyFeatures: string[];
}

export interface AdCopyResult {
  variations: AdCopyVariation[];
  bestVariation: AdCopyVariation;
  platformOptimizations: {
    platform: string;
    recommendations: string[];
    characterLimits: {
      headline: number;
      primaryText: number;
      description?: number;
    };
  }[];
  abTestingStrategy: {
    testType: string;
    variables: string[];
    expectedOutcome: string;
    duration: string;
  };
  brandVoiceCompliance: {
    score: number;
    analysis: string;
    suggestions: string[];
  };
}

export interface CreativeAssetSuggestions {
  imageStyles: ImageStyleRecommendations;
  videoFormats: VideoConceptRecommendations;
  visualHierarchy: VisualHierarchyGuidance;
  personalizedContent: PersonalizedContentSuggestions;
  platformGuidelines: PlatformCreativeGuidelines;
  brandAlignment: {
    colorPalette: string[];
    typography: string[];
    visualStyle: string;
    brandConsistency: number;
  };
  recommendations: string[];
  confidence: number;
}

export interface ImageStyleRecommendations {
  primaryStyles: string[];
  colorPalette: string[];
  composition: {
    layout: string;
    focusPoints: string[];
    visualWeight: string;
  };
  stockPhotoSuggestions: {
    keywords: string[];
    styles: string[];
    moods: string[];
  };
  recommendations: string[];
}

export interface VideoConceptRecommendations {
  scriptTemplates: {
    hook: string;
    body: string;
    cta: string;
    duration: string;
  }[];
  storyboardConcepts: {
    scene: string;
    visual: string;
    audio: string;
    duration: string;
  }[];
  formatOptimization: {
    aspectRatio: string;
    duration: string;
    style: string;
  };
  recommendations: string[];
}

export interface VisualHierarchyGuidance {
  layout: {
    structure: string;
    gridSystem: string;
    spacing: string;
  };
  typography: {
    hierarchy: string[];
    fontSuggestions: string[];
    sizing: string;
  };
  visualFlow: {
    readingPattern: string;
    focusAreas: string[];
    calloutElements: string[];
  };
  accessibility: {
    contrast: string;
    readability: string;
    guidelines: string[];
  };
  recommendations: string[];
}

export interface PersonalizedContentSuggestions {
  audienceSpecific: {
    messaging: string[];
    visualStyle: string[];
    emotionalTriggers: string[];
  };
  industryTailored: {
    terminology: string[];
    visualElements: string[];
    bestPractices: string[];
  };
  seasonalOptimization: {
    currentTrends: string[];
    seasonalElements: string[];
    timingRecommendations: string[];
  };
  trendIntegration: {
    currentTrends: string[];
    applicableTrends: string[];
    implementationSuggestions: string[];
  };
  recommendations: string[];
}

export interface PlatformCreativeGuidelines {
  platform: string;
  imageSpecs: {
    dimensions: string[];
    fileFormats: string[];
    maxFileSize: string;
  };
  videoSpecs: {
    dimensions: string[];
    duration: string;
    fileFormats: string[];
    maxFileSize: string;
  };
  designGuidelines: {
    textOverlay: string;
    brandingPlacement: string;
    visualStyle: string[];
  };
  bestPractices: string[];
}

export class ContentGeneratorService {
  private multiProviderAI: MultiProviderAISystem;
  private openAIService: OpenAIService;
  private claudeService: ClaudeService;

  constructor() {
    this.multiProviderAI = new MultiProviderAISystem();
    this.openAIService = new OpenAIService();
    this.claudeService = new ClaudeService();
  }

  /**
   * BETA.1: Generate platform-optimized ad copy with A/B testing variations
   */
  async generateAdCopy(request: AdCopyRequest): Promise<AdCopyResult> {
    try {
      logger.info('Generating ad copy for platform:', request.platform);

      // Generate multiple variations for A/B testing
      const variations = await this.generateCopyVariations(request);
      
      // Select best variation based on AI scoring
      const bestVariation = this.selectBestVariation(variations);
      
      // Get platform-specific optimizations
      const platformOptimizations = await this.getPlatformOptimizations(request.platform);
      
      // Generate A/B testing strategy
      const abTestingStrategy = await this.generateABTestingStrategy(request, variations);
      
      // Analyze brand voice compliance
      const brandVoiceCompliance = await this.analyzeBrandVoiceCompliance(request, variations);

      return {
        variations,
        bestVariation,
        platformOptimizations,
        abTestingStrategy,
        brandVoiceCompliance
      };

    } catch (error: any) {
      logger.error('Ad copy generation failed:', error);
      throw new Error(`Ad copy generation failed: ${error.message}`);
    }
  }

  /**
   * Generate multiple copy variations for A/B testing
   */
  private async generateCopyVariations(request: AdCopyRequest): Promise<AdCopyVariation[]> {
    const variations: AdCopyVariation[] = [];
    
    // Generate different approaches for A/B testing
    const approaches = [
      'benefit-focused',
      'feature-focused', 
      'emotion-driven',
      'urgency-based',
      'social-proof'
    ];

    for (let i = 0; i < request.variations; i++) {
      const approach = approaches[i % approaches.length];
      const variation = await this.generateSingleVariation(request, approach, i + 1);
      variations.push(variation);
    }

    return variations;
  }

  /**
   * Generate a single ad copy variation
   */
  private async generateSingleVariation(
    request: AdCopyRequest, 
    approach: string, 
    variationNumber: number
  ): Promise<AdCopyVariation> {
    const prompt = this.buildCopyGenerationPrompt(request, approach);
    
    const aiResponse = await this.multiProviderAI.processRequest({
      task: 'creativity',
      priority: 'high',
      qualityRequired: 'high',
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    if (aiResponse.error) {
      throw new Error(`AI generation failed: ${aiResponse.error}`);
    }

    // Parse AI response to extract copy components
    const copyData = this.parseCopyResponse(aiResponse.content);
    
    return {
      id: `var_${variationNumber}_${approach}`,
      headline: copyData.headline,
      primaryText: copyData.primaryText,
      description: copyData.description,
      cta: copyData.cta,
      platform: request.platform,
      score: copyData.score,
      reasoning: copyData.reasoning,
      targetAudience: request.businessInfo.targetAudience,
      emotionalTriggers: copyData.emotionalTriggers,
      keyFeatures: copyData.keyFeatures
    };
  }

  /**
   * Build prompt for copy generation
   */
  private buildCopyGenerationPrompt(request: AdCopyRequest, approach: string): string {
    const platformSpecs = this.getPlatformSpecifications(request.platform);
    
    return `
Generate ${request.platform} ad copy using a ${approach} approach.

BUSINESS CONTEXT:
- Company: ${request.businessInfo.name}
- Industry: ${request.businessInfo.industry}
- Target Audience: ${request.businessInfo.targetAudience}
- Value Proposition: ${request.businessInfo.valueProposition}

PRODUCT DETAILS:
- Product: ${request.productInfo.name}
- Description: ${request.productInfo.description}
- Key Benefits: ${request.productInfo.benefits.join(', ')}
- Features: ${request.productInfo.features.join(', ')}
${request.productInfo.price ? `- Price: ${request.productInfo.price}` : ''}

BRAND VOICE:
- Tone: ${request.businessInfo.brandVoice.tone.join(', ')}
- Personality: ${request.businessInfo.brandVoice.personality.join(', ')}
- Communication Style: ${request.businessInfo.brandVoice.communicationStyle}
- Key Messages: ${request.businessInfo.brandVoice.keyMessages.join(', ')}

PLATFORM REQUIREMENTS (${request.platform}):
- Headline: Max ${platformSpecs.headline} characters
- Primary Text: Max ${platformSpecs.primaryText} characters
${platformSpecs.description ? `- Description: Max ${platformSpecs.description} characters` : ''}
- Include Emojis: ${request.constraints.includeEmojis ? 'Yes' : 'No'}
- Include Hashtags: ${request.constraints.includeHashtags ? 'Yes' : 'No'}
- CTA Required: ${request.constraints.ctaRequired ? 'Yes' : 'No'}

APPROACH: ${approach}
${this.getApproachGuidelines(approach)}

Generate ad copy and return in this JSON format:
{
  "headline": "compelling headline",
  "primaryText": "main ad copy text",
  "description": "additional description if needed",
  "cta": "call to action",
  "score": 85,
  "reasoning": "why this copy will be effective",
  "emotionalTriggers": ["trigger1", "trigger2"],
  "keyFeatures": ["feature1", "feature2"]
}

Ensure the copy:
1. Stays within character limits
2. Matches the brand voice
3. Uses the specified approach
4. Is optimized for ${request.platform}
5. Includes compelling CTA if required
`;
  }

  /**
   * Get platform-specific character limits and requirements
   */
  private getPlatformSpecifications(platform: string) {
    const specs = {
      meta: {
        headline: 40,
        primaryText: 125,
        description: 30
      },
      tiktok: {
        headline: 100,
        primaryText: 100
      },
      snapchat: {
        headline: 34,
        primaryText: 180
      },
      google: {
        headline: 30,
        primaryText: 90,
        description: 90
      }
    };

    return specs[platform as keyof typeof specs] || specs.meta;
  }

  /**
   * Get approach-specific guidelines
   */
  private getApproachGuidelines(approach: string): string {
    const guidelines = {
      'benefit-focused': 'Focus on the main benefits and outcomes for the customer. Lead with value.',
      'feature-focused': 'Highlight specific product features and capabilities. Be detailed and informative.',
      'emotion-driven': 'Appeal to emotions and feelings. Create desire and connection.',
      'urgency-based': 'Create sense of urgency with limited time offers or scarcity.',
      'social-proof': 'Use testimonials, reviews, or social validation to build trust.'
    };

    return guidelines[approach as keyof typeof guidelines] || 'Create compelling, engaging copy.';
  }

  /**
   * Parse AI response to extract copy components
   */
  private parseCopyResponse(response: string): any {
    try {
      // Try to extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback parsing if JSON not found
      return this.fallbackParsing(response);
    } catch (error) {
      logger.warn('Failed to parse AI response, using fallback:', error);
      return this.fallbackParsing(response);
    }
  }

  /**
   * Fallback parsing when JSON extraction fails
   */
  private fallbackParsing(response: string): any {
    return {
      headline: this.extractSection(response, 'headline') || 'Generated Headline',
      primaryText: this.extractSection(response, 'primary') || 'Generated primary text',
      description: this.extractSection(response, 'description') || '',
      cta: this.extractSection(response, 'cta') || 'Learn More',
      score: 75,
      reasoning: 'AI-generated copy optimized for engagement',
      emotionalTriggers: ['interest', 'desire'],
      keyFeatures: ['quality', 'value']
    };
  }

  /**
   * Extract section from unstructured response
   */
  private extractSection(response: string, section: string): string | null {
    const patterns = {
      headline: /headline[:\s]*([^\n]+)/i,
      primary: /primary[\s\w]*[:\s]*([^\n]+)/i,
      description: /description[:\s]*([^\n]+)/i,
      cta: /cta[:\s]*([^\n]+)/i
    };

    const pattern = patterns[section as keyof typeof patterns];
    if (pattern) {
      const match = response.match(pattern);
      return match ? match[1].trim() : null;
    }
    return null;
  }

  /**
   * Select best variation based on AI scoring
   */
  private selectBestVariation(variations: AdCopyVariation[]): AdCopyVariation {
    return variations.reduce((best, current) => 
      current.score > best.score ? current : best
    );
  }

  /**
   * Get platform-specific optimization recommendations
   */
  private async getPlatformOptimizations(platform: string): Promise<any[]> {
    const optimizations = {
      meta: {
        platform: 'Meta (Facebook/Instagram)',
        recommendations: [
          'Use eye-catching visuals with minimal text overlay',
          'Include clear value proposition in first 3 words',
          'Test video vs image creative formats',
          'Use action-oriented CTAs like "Shop Now" or "Learn More"',
          'Include social proof elements when possible'
        ],
        characterLimits: {
          headline: 40,
          primaryText: 125,
          description: 30
        }
      },
      tiktok: {
        platform: 'TikTok',
        recommendations: [
          'Use trending hashtags and sounds',
          'Create authentic, user-generated content style',
          'Keep copy conversational and fun',
          'Include clear hook in first 3 seconds',
          'Use vertical video format optimized for mobile'
        ],
        characterLimits: {
          headline: 100,
          primaryText: 100
        }
      },
      snapchat: {
        platform: 'Snapchat',
        recommendations: [
          'Use AR lenses and interactive elements',
          'Target younger demographics with casual tone',
          'Include location-based targeting',
          'Use full-screen vertical creative',
          'Keep messaging short and impactful'
        ],
        characterLimits: {
          headline: 34,
          primaryText: 180
        }
      },
      google: {
        platform: 'Google Ads',
        recommendations: [
          'Include target keywords in headlines',
          'Use ad extensions for additional information',
          'Create compelling unique selling propositions',
          'Include pricing or promotional offers',
          'Use location extensions for local businesses'
        ],
        characterLimits: {
          headline: 30,
          primaryText: 90,
          description: 90
        }
      }
    };

    return [optimizations[platform as keyof typeof optimizations] || optimizations.meta];
  }

  /**
   * Generate A/B testing strategy
   */
  private async generateABTestingStrategy(
    request: AdCopyRequest, 
    variations: AdCopyVariation[]
  ): Promise<any> {
    const testVariables = [];
    
    // Analyze what varies between the generated copies
    if (variations.length >= 2) {
      testVariables.push('headline_approach');
      testVariables.push('emotional_trigger');
      testVariables.push('cta_style');
    }

    return {
      testType: 'Split Test',
      variables: testVariables,
      expectedOutcome: 'Identify highest performing copy variation for scale',
      duration: '7-14 days for statistical significance'
    };
  }

  /**
   * Analyze brand voice compliance
   */
  private async analyzeBrandVoiceCompliance(
    request: AdCopyRequest, 
    variations: AdCopyVariation[]
  ): Promise<any> {
    // Analyze how well the generated copy matches brand voice
    const brandVoice = request.businessInfo.brandVoice;
    let totalScore = 0;
    const suggestions = [];

    for (const variation of variations) {
      // Simple scoring based on brand voice elements
      let score = 70; // Base score
      
      // Check tone alignment
      if (brandVoice.tone.some(tone => 
        variation.primaryText.toLowerCase().includes(tone.toLowerCase())
      )) {
        score += 10;
      }
      
      // Check key messages inclusion
      if (brandVoice.keyMessages.some(message => 
        variation.primaryText.toLowerCase().includes(message.toLowerCase())
      )) {
        score += 15;
      }
      
      totalScore += score;
    }

    const averageScore = totalScore / variations.length;
    
    if (averageScore < 80) {
      suggestions.push('Consider incorporating more brand-specific language');
      suggestions.push('Ensure key brand messages are prominently featured');
    }
    
    if (averageScore < 70) {
      suggestions.push('Review brand voice guidelines and regenerate copy');
    }

    return {
      score: Math.round(averageScore),
      analysis: `Generated copy shows ${averageScore >= 80 ? 'strong' : 'moderate'} alignment with brand voice`,
      suggestions
    };
  }

  /**
   * Generate creative asset suggestions
   */
  async generateCreativeAssetSuggestions(request: AdCopyRequest): Promise<CreativeAssetSuggestions> {
    try {
      logger.info('Generating creative asset suggestions', { platform: request.platform, industry: request.businessInfo.industry });

      // Analyze website visual style
      const visualStyle = await this.analyzeWebsiteVisualStyle(request);
      
      // Generate image style recommendations
      const imageRecommendations = await this.generateImageStyleRecommendations(request, visualStyle);
      
      // Generate video concept suggestions
      const videoRecommendations = await this.generateVideoConceptSuggestions(request);
      
      // Create visual hierarchy guidance
      const visualHierarchy = await this.generateVisualHierarchyGuidance(request);
      
      // Generate personalized content suggestions
      const personalizedContent = await this.generatePersonalizedContentSuggestions(request);
      
      // Get platform-specific creative guidelines
      const platformGuidelines = await this.getPlatformCreativeGuidelines(request.platform);
      
      const suggestions: CreativeAssetSuggestions = {
        imageStyles: imageRecommendations,
        videoFormats: videoRecommendations,
        visualHierarchy,
        personalizedContent,
        platformGuidelines,
        brandAlignment: {
          colorPalette: visualStyle.colorPalette,
          typography: visualStyle.typography,
          visualStyle: visualStyle.overallStyle,
          brandConsistency: visualStyle.consistencyScore
        },
        recommendations: [
          ...imageRecommendations.recommendations,
          ...videoRecommendations.recommendations,
          ...visualHierarchy.recommendations,
          ...personalizedContent.recommendations
        ],
        confidence: this.calculateCreativeConfidence(imageRecommendations, videoRecommendations, visualHierarchy)
      };

      logger.info('Creative asset suggestions generated successfully');
      return suggestions;
    } catch (error: any) {
      logger.error('Failed to generate creative asset suggestions:', error);
      throw new Error(`Creative asset suggestions failed: ${error.message}`);
    }
  }

  /**
   * Optimize copy for specific audience segments
   */
  async optimizeForAudience(copy: AdCopyVariation, audienceSegment: string): Promise<AdCopyVariation> {
    // Placeholder for audience-specific optimization
    const optimizedCopy = { ...copy };
    
    // Adjust copy based on audience segment
    if (audienceSegment.includes('young')) {
      optimizedCopy.primaryText = optimizedCopy.primaryText.replace(/\b(great|good)\b/gi, 'amazing');
    }
    
    return optimizedCopy;
  }

  /**
   * Analyze website visual style
   */
  private async analyzeWebsiteVisualStyle(request: AdCopyRequest): Promise<any> {
    const prompt = `
Analyze the visual style for a ${request.businessInfo.industry} business named "${request.businessInfo.name}".

Business Context:
- Industry: ${request.businessInfo.industry}
- Target Audience: ${request.businessInfo.targetAudience}
- Brand Voice: ${request.businessInfo.brandVoice.tone.join(', ')}
- Value Proposition: ${request.businessInfo.valueProposition}

Provide analysis in this format:
{
  "colorPalette": ["primary color", "secondary color", "accent color"],
  "typography": ["font style 1", "font style 2"],
  "overallStyle": "modern/classic/minimalist/bold/etc",
  "consistencyScore": 85
}
`;

    const aiResponse = await this.multiProviderAI.processRequest({
      task: 'analysis',
      priority: 'medium',
      qualityRequired: 'high',
      messages: [{ role: 'user', content: prompt }]
    });

    try {
      return JSON.parse(aiResponse.content);
    } catch {
      return {
        colorPalette: ['#2563eb', '#64748b', '#f59e0b'],
        typography: ['Sans-serif', 'Modern'],
        overallStyle: 'modern',
        consistencyScore: 75
      };
    }
  }

  /**
   * Generate image style recommendations
   */
  private async generateImageStyleRecommendations(
    request: AdCopyRequest, 
    visualStyle: any
  ): Promise<ImageStyleRecommendations> {
    const prompt = `
Generate image style recommendations for ${request.platform} ads.

Business: ${request.businessInfo.name}
Industry: ${request.businessInfo.industry}
Target Audience: ${request.businessInfo.targetAudience}
Campaign Type: ${request.campaignType}
Brand Style: ${visualStyle.overallStyle}
Color Palette: ${visualStyle.colorPalette.join(', ')}

Provide specific recommendations for:
1. Primary visual styles that would work best
2. Composition guidelines (layout, focus points, visual weight)
3. Stock photo keywords and styles
4. Actionable recommendations

Format as JSON with primaryStyles, colorPalette, composition, stockPhotoSuggestions, and recommendations arrays.
`;

    const aiResponse = await this.multiProviderAI.processRequest({
      task: 'creativity',
      priority: 'high',
      qualityRequired: 'high',
      messages: [{ role: 'user', content: prompt }]
    });

    try {
      return JSON.parse(aiResponse.content);
    } catch {
      return {
        primaryStyles: ['product-focused', 'lifestyle', 'professional'],
        colorPalette: visualStyle.colorPalette,
        composition: {
          layout: 'rule-of-thirds',
          focusPoints: ['product', 'face', 'text'],
          visualWeight: 'balanced'
        },
        stockPhotoSuggestions: {
          keywords: [request.businessInfo.industry, 'professional', 'modern'],
          styles: ['clean', 'bright', 'authentic'],
          moods: ['confident', 'approachable', 'trustworthy']
        },
        recommendations: [
          'Use high-quality, authentic imagery',
          'Maintain consistent brand colors',
          'Focus on clear product visibility',
          'Include diverse representation'
        ]
      };
    }
  }

  /**
   * Generate video concept suggestions
   */
  private async generateVideoConceptSuggestions(request: AdCopyRequest): Promise<VideoConceptRecommendations> {
    const prompt = `
Create video concept recommendations for ${request.platform} ads.

Business: ${request.businessInfo.name}
Industry: ${request.businessInfo.industry}
Product: ${request.productInfo.name}
Target Audience: ${request.businessInfo.targetAudience}
Campaign Type: ${request.campaignType}

Generate:
1. Script templates with hook, body, CTA, and duration
2. Storyboard concepts with scene descriptions
3. Format optimization for the platform
4. Specific recommendations

Format as JSON with scriptTemplates, storyboardConcepts, formatOptimization, and recommendations.
`;

    const aiResponse = await this.multiProviderAI.processRequest({
      task: 'creativity',
      priority: 'high',
      qualityRequired: 'high',
      messages: [{ role: 'user', content: prompt }]
    });

    try {
      return JSON.parse(aiResponse.content);
    } catch {
      const platformSpecs = this.getVideoPlatformSpecs(request.platform);
      return {
        scriptTemplates: [
          {
            hook: `Discover how ${request.businessInfo.name} can transform your ${request.businessInfo.industry} experience`,
            body: `${request.productInfo.benefits.slice(0, 2).join('. ')}.`,
            cta: 'Learn more today',
            duration: platformSpecs.duration
          }
        ],
        storyboardConcepts: [
          {
            scene: 'Opening hook',
            visual: 'Product showcase or problem presentation',
            audio: 'Engaging background music',
            duration: '3 seconds'
          },
          {
            scene: 'Solution demonstration',
            visual: 'Product in action or benefits visualization',
            audio: 'Clear voiceover',
            duration: '7 seconds'
          },
          {
            scene: 'Call to action',
            visual: 'Brand logo and contact information',
            audio: 'Strong CTA delivery',
            duration: '3 seconds'
          }
        ],
        formatOptimization: {
          aspectRatio: platformSpecs.aspectRatio,
          duration: platformSpecs.duration,
          style: platformSpecs.style
        },
        recommendations: [
          'Start with a strong hook in the first 3 seconds',
          'Keep text overlay minimal and readable',
          'Include captions for accessibility',
          'End with a clear call to action'
        ]
      };
    }
  }

  /**
   * Generate visual hierarchy guidance
   */
  private async generateVisualHierarchyGuidance(request: AdCopyRequest): Promise<VisualHierarchyGuidance> {
    const prompt = `
Create visual hierarchy guidance for ${request.platform} ads.

Business: ${request.businessInfo.name}
Industry: ${request.businessInfo.industry}
Target Audience: ${request.businessInfo.targetAudience}
Platform: ${request.platform}

Provide guidance for:
1. Layout structure and grid system
2. Typography hierarchy and font suggestions
3. Visual flow and focus areas
4. Accessibility considerations
5. Specific recommendations

Format as JSON with layout, typography, visualFlow, accessibility, and recommendations.
`;

    const aiResponse = await this.multiProviderAI.processRequest({
      task: 'analysis',
      priority: 'medium',
      qualityRequired: 'high',
      messages: [{ role: 'user', content: prompt }]
    });

    try {
      return JSON.parse(aiResponse.content);
    } catch {
      return {
        layout: {
          structure: 'Z-pattern for reading flow',
          gridSystem: '12-column responsive grid',
          spacing: 'Consistent 8px spacing units'
        },
        typography: {
          hierarchy: ['H1: Main headline', 'H2: Subheading', 'Body: Description'],
          fontSuggestions: ['Inter', 'Roboto', 'Open Sans'],
          sizing: 'Mobile-first responsive scaling'
        },
        visualFlow: {
          readingPattern: 'Left-to-right, top-to-bottom',
          focusAreas: ['Headline', 'Product image', 'CTA button'],
          calloutElements: ['Price', 'Benefits', 'Social proof']
        },
        accessibility: {
          contrast: 'WCAG AA compliant (4.5:1 minimum)',
          readability: 'Minimum 16px font size',
          guidelines: ['Alt text for images', 'Color not sole indicator', 'Focus indicators']
        },
        recommendations: [
          'Use consistent visual hierarchy',
          'Ensure sufficient color contrast',
          'Make interactive elements clearly identifiable',
          'Test on multiple screen sizes'
        ]
      };
    }
  }

  /**
   * Generate personalized content suggestions
   */
  private async generatePersonalizedContentSuggestions(request: AdCopyRequest): Promise<PersonalizedContentSuggestions> {
    const currentDate = new Date();
    const currentMonth = currentDate.toLocaleString('default', { month: 'long' });
    const currentSeason = this.getCurrentSeason();

    const prompt = `
Generate personalized content suggestions for ${request.platform} ads.

Business: ${request.businessInfo.name}
Industry: ${request.businessInfo.industry}
Target Audience: ${request.businessInfo.targetAudience}
Current Month: ${currentMonth}
Current Season: ${currentSeason}

Create suggestions for:
1. Audience-specific messaging and visual styles
2. Industry-tailored terminology and elements
3. Seasonal optimization for current time
4. Current trend integration
5. Actionable recommendations

Format as JSON with audienceSpecific, industryTailored, seasonalOptimization, trendIntegration, and recommendations.
`;

    const aiResponse = await this.multiProviderAI.processRequest({
      task: 'creativity',
      priority: 'medium',
      qualityRequired: 'high',
      messages: [{ role: 'user', content: prompt }]
    });

    try {
      return JSON.parse(aiResponse.content);
    } catch {
      return {
        audienceSpecific: {
          messaging: [`Tailored for ${request.businessInfo.targetAudience}`, 'Speaks their language', 'Addresses their pain points'],
          visualStyle: ['Authentic representation', 'Relatable scenarios', 'Age-appropriate design'],
          emotionalTriggers: ['Trust', 'Convenience', 'Value']
        },
        industryTailored: {
          terminology: [`${request.businessInfo.industry} specific terms`, 'Professional language', 'Industry standards'],
          visualElements: ['Industry-relevant imagery', 'Professional aesthetics', 'Credibility indicators'],
          bestPractices: ['Follow industry conventions', 'Highlight expertise', 'Show credentials']
        },
        seasonalOptimization: {
          currentTrends: [`${currentSeason} themes`, `${currentMonth} relevance`, 'Timely messaging'],
          seasonalElements: ['Seasonal colors', 'Holiday references', 'Weather considerations'],
          timingRecommendations: ['Peak engagement times', 'Seasonal buying patterns', 'Event-based timing']
        },
        trendIntegration: {
          currentTrends: ['Social media trends', 'Industry innovations', 'Consumer behavior shifts'],
          applicableTrends: ['Relevant to target audience', 'Aligned with brand values', 'Platform-appropriate'],
          implementationSuggestions: ['Subtle integration', 'Authentic adoption', 'Value-driven approach']
        },
        recommendations: [
          'Personalize messaging for target audience',
          'Use industry-specific language appropriately',
          'Leverage seasonal relevance',
          'Stay current with trends while maintaining brand authenticity'
        ]
      };
    }
  }

  /**
   * Get platform-specific creative guidelines
   */
  private async getPlatformCreativeGuidelines(platform: string): Promise<PlatformCreativeGuidelines> {
    const guidelines = {
      meta: {
        platform: 'Meta (Facebook/Instagram)',
        imageSpecs: {
          dimensions: ['1200x628 (Feed)', '1080x1080 (Square)', '1080x1920 (Stories)'],
          fileFormats: ['JPG', 'PNG'],
          maxFileSize: '30MB'
        },
        videoSpecs: {
          dimensions: ['1280x720 (Landscape)', '1080x1080 (Square)', '1080x1920 (Vertical)'],
          duration: '1-240 seconds',
          fileFormats: ['MP4', 'MOV'],
          maxFileSize: '4GB'
        },
        designGuidelines: {
          textOverlay: 'Maximum 20% of image',
          brandingPlacement: 'Bottom right corner',
          visualStyle: ['High contrast', 'Clear focal point', 'Mobile-optimized']
        },
        bestPractices: [
          'Use eye-catching visuals',
          'Include clear value proposition',
          'Test multiple creative formats',
          'Optimize for mobile viewing'
        ]
      },
      tiktok: {
        platform: 'TikTok',
        imageSpecs: {
          dimensions: ['1080x1920 (Vertical)'],
          fileFormats: ['JPG', 'PNG'],
          maxFileSize: '10MB'
        },
        videoSpecs: {
          dimensions: ['1080x1920 (Vertical)', '1080x1080 (Square)'],
          duration: '5-60 seconds',
          fileFormats: ['MP4', 'MOV'],
          maxFileSize: '500MB'
        },
        designGuidelines: {
          textOverlay: 'Minimal, readable fonts',
          brandingPlacement: 'Subtle integration',
          visualStyle: ['Authentic', 'Trendy', 'User-generated feel']
        },
        bestPractices: [
          'Create authentic, native content',
          'Use trending sounds and effects',
          'Keep branding subtle',
          'Focus on entertainment value'
        ]
      },
      snapchat: {
        platform: 'Snapchat',
        imageSpecs: {
          dimensions: ['1080x1920 (Vertical)'],
          fileFormats: ['JPG', 'PNG'],
          maxFileSize: '5MB'
        },
        videoSpecs: {
          dimensions: ['1080x1920 (Vertical)'],
          duration: '3-180 seconds',
          fileFormats: ['MP4', 'MOV'],
          maxFileSize: '1GB'
        },
        designGuidelines: {
          textOverlay: 'Bold, readable text',
          brandingPlacement: 'Top or bottom safe areas',
          visualStyle: ['Bright colors', 'High contrast', 'Youth-oriented']
        },
        bestPractices: [
          'Use AR lenses and filters',
          'Create interactive experiences',
          'Target younger demographics',
          'Use full-screen vertical format'
        ]
      },
      google: {
        platform: 'Google Ads',
        imageSpecs: {
          dimensions: ['1200x628 (Landscape)', '300x250 (Rectangle)', '728x90 (Banner)'],
          fileFormats: ['JPG', 'PNG', 'GIF'],
          maxFileSize: '150KB'
        },
        videoSpecs: {
          dimensions: ['1280x720 (Landscape)', '1080x1920 (Vertical)'],
          duration: '6-30 seconds',
          fileFormats: ['MP4', 'MOV', 'AVI'],
          maxFileSize: '1GB'
        },
        designGuidelines: {
          textOverlay: 'Clear, readable text',
          brandingPlacement: 'Prominent logo placement',
          visualStyle: ['Professional', 'Clean design', 'Clear messaging']
        },
        bestPractices: [
          'Include clear value proposition',
          'Use strong call-to-action',
          'Ensure brand visibility',
          'Optimize for different placements'
        ]
      }
    };

    return guidelines[platform as keyof typeof guidelines] || guidelines.meta;
  }

  /**
   * Calculate creative confidence score
   */
  private calculateCreativeConfidence(
    imageRec: ImageStyleRecommendations,
    videoRec: VideoConceptRecommendations,
    visualHierarchy: VisualHierarchyGuidance
  ): number {
    let score = 70; // Base score
    
    // Add points for comprehensive recommendations
    if (imageRec.recommendations.length >= 4) score += 10;
    if (videoRec.recommendations.length >= 4) score += 10;
    if (visualHierarchy.recommendations.length >= 4) score += 10;
    
    return Math.min(score, 95); // Cap at 95%
  }

  /**
   * Get video platform specifications
   */
  private getVideoPlatformSpecs(platform: string): any {
    const specs = {
      meta: { aspectRatio: '16:9 or 1:1', duration: '15-30 seconds', style: 'polished' },
      tiktok: { aspectRatio: '9:16', duration: '15-30 seconds', style: 'authentic' },
      snapchat: { aspectRatio: '9:16', duration: '10-20 seconds', style: 'playful' },
      google: { aspectRatio: '16:9', duration: '15-30 seconds', style: 'professional' }
    };
    return specs[platform as keyof typeof specs] || specs.meta;
  }

  /**
   * Get current season
   */
  private getCurrentSeason(): string {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) return 'Spring';
    if (month >= 5 && month <= 7) return 'Summer';
    if (month >= 8 && month <= 10) return 'Fall';
    return 'Winter';
  }
}
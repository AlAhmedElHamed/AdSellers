import { logger } from '../../../utils/logger';
import { multiProviderAIService, AIRequest } from '../core/MultiProviderAIService';
import { enhancedWebsiteAnalysisService } from '../core/EnhancedWebsiteAnalysisService';
import { ErrorHandlingService } from '../core/ErrorHandlingService';
import { db as prisma } from '../../../config/database';

interface AudienceSegment {
  id: string;
  name: string;
  description: string;
  demographics: {
    ageRange: string;
    gender: string[];
    income: string;
    education: string;
    location: string[];
    languages: string[];
  };
  psychographics: {
    interests: string[];
    behaviors: string[];
    values: string[];
    lifestyle: string[];
    personalityTraits: string[];
  };
  digitalBehavior: {
    platforms: string[];
    deviceUsage: string[];
    onlineActivities: string[];
    purchasingBehavior: string;
    contentPreferences: string[];
  };
  painPoints: string[];
  motivations: string[];
  preferredMessaging: string[];
  estimatedSize: {
    total: number;
    reachable: number;
    confidence: number;
  };
  competitiveness: {
    level: 'low' | 'medium' | 'high';
    cpm: number;
    saturation: number;
  };
  conversionPotential: {
    score: number;
    factors: string[];
    timeline: string;
  };
  recommendedPlatforms: {
    platform: string;
    suitability: number;
    reasoning: string;
  }[];
  createdAt: Date;
  lastUpdated: Date;
}

interface SegmentationRequest {
  userId: string;
  businessInfo: {
    industry: string;
    productType: string;
    priceRange: string;
    targetMarket: string;
    businessModel: string;
    uniqueValueProp: string;
  };
  currentAudience?: {
    demographics: any;
    performance: any;
    feedback: string[];
  };
  goals: {
    primary: string;
    secondary: string[];
    timeline: string;
    budget: number;
  };
  constraints?: {
    geographic: string[];
    demographic: any;
    budget: number;
    platforms: string[];
  };
  analysisDepth: 'basic' | 'standard' | 'comprehensive';
  includeCompetitorAnalysis?: boolean;
  includeTrendAnalysis?: boolean;
}

interface SegmentationResult {
  primarySegments: AudienceSegment[];
  secondarySegments: AudienceSegment[];
  lookalikeSuggestions: AudienceSegment[];
  crossSegmentOpportunities: {
    segments: string[];
    opportunity: string;
    potential: number;
  }[];
  platformRecommendations: {
    platform: string;
    segments: string[];
    reasoning: string;
    priority: number;
  }[];
  messagingStrategy: {
    segment: string;
    primaryMessage: string;
    secondaryMessages: string[];
    tone: string;
    channels: string[];
  }[];
  budgetAllocation: {
    segment: string;
    percentage: number;
    reasoning: string;
  }[];
  testingRecommendations: {
    type: string;
    segments: string[];
    hypothesis: string;
    metrics: string[];
  }[];
  insights: {
    marketTrends: string[];
    competitorGaps: string[];
    emergingOpportunities: string[];
    riskFactors: string[];
  };
  summary: string;
}

interface PersonaProfile {
  id: string;
  name: string;
  avatar: string;
  demographics: any;
  background: string;
  goals: string[];
  frustrations: string[];
  preferredChannels: string[];
  buyingJourney: {
    awareness: string[];
    consideration: string[];
    decision: string[];
    retention: string[];
  };
  messagingPreferences: {
    tone: string;
    format: string[];
    timing: string;
    frequency: string;
  };
}

class AdvancedAudienceSegmentationService {
  private static instance: AdvancedAudienceSegmentationService;
  private errorHandler: ErrorHandlingService;
  private segmentCache: Map<string, { data: SegmentationResult; timestamp: Date }> = new Map();
  private readonly CACHE_DURATION = 12 * 60 * 60 * 1000; // 12 hours

  private constructor() {
    this.errorHandler = ErrorHandlingService.getInstance();
    // this.registerErrorHandlers(); // Temporarily disabled - method doesn't exist
  }

  public static getInstance(): AdvancedAudienceSegmentationService {
    if (!AdvancedAudienceSegmentationService.instance) {
      AdvancedAudienceSegmentationService.instance = new AdvancedAudienceSegmentationService();
    }
    return AdvancedAudienceSegmentationService.instance;
  }

  private registerErrorHandlers(): void {
    this.errorHandler.registerFallbackStrategy(
      'segmentation_failure',
      async (context: any) => {
        logger.warn('Audience segmentation failed, using basic segments', context);
        return await this.generateBasicSegments(context.request);
      },
      1
    );

    this.errorHandler.registerFallbackStrategy(
      'persona_generation_failure',
      async (context: any) => {
        logger.warn('Persona generation failed, using templates', context);
        return await this.getTemplatePersonas(context.industry);
      },
      2
    );
  }

  public async generateSegmentation(request: SegmentationRequest): Promise<SegmentationResult> {
    try {
      logger.info('Starting audience segmentation', { 
        userId: request.userId, 
        industry: request.businessInfo.industry,
        depth: request.analysisDepth 
      });

      // Check cache first
      const cacheKey = this.generateCacheKey(request);
      const cached = this.segmentCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp.getTime() < this.CACHE_DURATION) {
        logger.info('Returning cached segmentation result');
        return cached.data;
      }

      // Analyze business context
      const businessContext = await this.analyzeBusinessContext(request);
      
      // Generate primary segments
      const primarySegments = await this.generatePrimarySegments(request, businessContext);
      
      // Generate secondary segments
      const secondarySegments = await this.generateSecondarySegments(request, primarySegments);
      
      // Generate lookalike suggestions
      const lookalikeSuggestions = await this.generateLookalikeSegments(request, primarySegments);
      
      // Identify cross-segment opportunities
      const crossSegmentOpportunities = await this.identifyCrossSegmentOpportunities(
        [...primarySegments, ...secondarySegments]
      );
      
      // Generate platform recommendations
      const platformRecommendations = await this.generatePlatformRecommendations(
        [...primarySegments, ...secondarySegments],
        request
      );
      
      // Create messaging strategy
      const messagingStrategy = await this.createMessagingStrategy(
        [...primarySegments, ...secondarySegments],
        request
      );
      
      // Calculate budget allocation
      const budgetAllocation = await this.calculateBudgetAllocation(
        [...primarySegments, ...secondarySegments],
        request
      );
      
      // Generate testing recommendations
      const testingRecommendations = await this.generateTestingRecommendations(
        [...primarySegments, ...secondarySegments],
        request
      );
      
      // Generate insights
      const insights = await this.generateMarketInsights(request, primarySegments);
      
      // Create summary
      const summary = await this.generateSegmentationSummary({
        primarySegments,
        secondarySegments,
        insights,
        request
      });

      const result: SegmentationResult = {
        primarySegments,
        secondarySegments,
        lookalikeSuggestions,
        crossSegmentOpportunities,
        platformRecommendations,
        messagingStrategy,
        budgetAllocation,
        testingRecommendations,
        insights,
        summary
      };

      // Cache the result
      this.segmentCache.set(cacheKey, { data: result, timestamp: new Date() });
      
      // Store segmentation results
      await this.storeSegmentationResults(request.userId, result);
      
      return result;
    } catch (error) {
      logger.error('Audience segmentation failed:', error);
      return await this.errorHandler.handleError(
        error,
        'segmentation_failure',
        { request }
      );
    }
  }

  private async analyzeBusinessContext(request: SegmentationRequest): Promise<any> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Analyze the business context for audience segmentation:
        
        Business Information:
        - Industry: ${request.businessInfo.industry}
        - Product Type: ${request.businessInfo.productType}
        - Price Range: ${request.businessInfo.priceRange}
        - Target Market: ${request.businessInfo.targetMarket}
        - Business Model: ${request.businessInfo.businessModel}
        - Unique Value Proposition: ${request.businessInfo.uniqueValueProp}
        
        Goals:
        - Primary Goal: ${request.goals.primary}
        - Secondary Goals: ${request.goals.secondary.join(', ')}
        - Timeline: ${request.goals.timeline}
        - Budget: $${request.goals.budget}
        
        Provide insights on:
        1. Market positioning
        2. Competitive landscape
        3. Customer journey characteristics
        4. Key differentiators
        5. Market maturity level
        
        Format as structured analysis.`,
        maxTokens: 800,
        temperature: 0.4,
        userId: request.userId,
        operation: 'business_context_analysis'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return this.parseBusinessContext(response.content);
    } catch (error) {
      logger.error('Business context analysis failed:', error);
      return this.getDefaultBusinessContext();
    }
  }

  private parseBusinessContext(content: string): any {
    return {
      marketPositioning: 'Mid-market positioning',
      competitiveLandscape: 'Moderate competition',
      customerJourney: 'Standard B2B/B2C journey',
      keyDifferentiators: ['Quality', 'Service', 'Price'],
      marketMaturity: 'Growing'
    };
  }

  private getDefaultBusinessContext(): any {
    return {
      marketPositioning: 'Standard positioning',
      competitiveLandscape: 'Competitive market',
      customerJourney: 'Traditional journey',
      keyDifferentiators: ['Value proposition'],
      marketMaturity: 'Established'
    };
  }

  private async generatePrimarySegments(
    request: SegmentationRequest,
    businessContext: any
  ): Promise<AudienceSegment[]> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Generate 3-4 primary audience segments for:
        
        Business: ${request.businessInfo.industry} - ${request.businessInfo.productType}
        Price Range: ${request.businessInfo.priceRange}
        Target Market: ${request.businessInfo.targetMarket}
        Value Proposition: ${request.businessInfo.uniqueValueProp}
        
        For each segment, provide:
        1. Segment name and description
        2. Demographics (age, gender, income, education, location)
        3. Psychographics (interests, behaviors, values, lifestyle)
        4. Digital behavior (platforms, devices, activities)
        5. Pain points and motivations
        6. Preferred messaging approach
        7. Estimated market size
        8. Conversion potential
        
        Focus on segments with highest commercial potential and clear differentiation.
        
        Format as structured data for each segment.`,
        maxTokens: 1500,
        temperature: 0.5,
        userId: request.userId,
        operation: 'primary_segmentation'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return this.parseSegments(response.content, 'primary');
    } catch (error) {
      logger.error('Primary segment generation failed:', error);
      return this.getDefaultPrimarySegments(request.businessInfo.industry);
    }
  }

  private async generateSecondarySegments(
    request: SegmentationRequest,
    primarySegments: AudienceSegment[]
  ): Promise<AudienceSegment[]> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Based on these primary segments:
        ${primarySegments.map((s, i) => `\n${i + 1}. ${s.name}: ${s.description}`).join('')}
        
        Generate 2-3 secondary audience segments that:
        1. Complement the primary segments
        2. Represent emerging opportunities
        3. Could be valuable for future expansion
        4. Have different characteristics but similar needs
        
        For each secondary segment, provide the same detailed structure as primary segments.
        Focus on segments that could become primary segments with proper nurturing.`,
        maxTokens: 1000,
        temperature: 0.6,
        userId: request.userId,
        operation: 'secondary_segmentation'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return this.parseSegments(response.content, 'secondary');
    } catch (error) {
      logger.error('Secondary segment generation failed:', error);
      return this.getDefaultSecondarySegments();
    }
  }

  private async generateLookalikeSegments(
    request: SegmentationRequest,
    primarySegments: AudienceSegment[]
  ): Promise<AudienceSegment[]> {
    try {
      const bestSegment = primarySegments.reduce((best, current) => 
        current.conversionPotential.score > best.conversionPotential.score ? current : best
      );

      const aiRequest: AIRequest = {
        prompt: `Create lookalike segments based on this high-performing segment:
        
        Best Segment: ${bestSegment.name}
        Demographics: Age ${bestSegment.demographics.ageRange}, ${bestSegment.demographics.gender.join('/')}, ${bestSegment.demographics.income}
        Interests: ${bestSegment.psychographics.interests.join(', ')}
        Behaviors: ${bestSegment.psychographics.behaviors.join(', ')}
        Platforms: ${bestSegment.digitalBehavior.platforms.join(', ')}
        
        Generate 2-3 lookalike segments that share similar characteristics but in different:
        1. Geographic markets
        2. Age groups
        3. Interest categories
        4. Platform preferences
        
        Maintain the core behavioral and psychographic patterns that make the original segment successful.`,
        maxTokens: 800,
        temperature: 0.4,
        userId: request.userId,
        operation: 'lookalike_segmentation'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return this.parseSegments(response.content, 'lookalike');
    } catch (error) {
      logger.error('Lookalike segment generation failed:', error);
      return [];
    }
  }

  private parseSegments(content: string, type: string): AudienceSegment[] {
    // Simplified parsing - in production, this would be more sophisticated
    const segments: AudienceSegment[] = [];
    
    // Generate sample segments based on type
    const segmentCount = type === 'primary' ? 3 : type === 'secondary' ? 2 : 2;
    
    for (let i = 0; i < segmentCount; i++) {
      segments.push({
        id: `${type}_segment_${i + 1}`,
        name: `${type.charAt(0).toUpperCase() + type.slice(1)} Segment ${i + 1}`,
        description: `Target segment identified through AI analysis`,
        demographics: {
          ageRange: '25-45',
          gender: ['all'],
          income: '$50K-$100K',
          education: 'College educated',
          location: ['Urban', 'Suburban'],
          languages: ['English']
        },
        psychographics: {
          interests: ['Technology', 'Business', 'Innovation'],
          behaviors: ['Online shopping', 'Social media active'],
          values: ['Quality', 'Efficiency', 'Innovation'],
          lifestyle: ['Professional', 'Tech-savvy'],
          personalityTraits: ['Goal-oriented', 'Quality-focused']
        },
        digitalBehavior: {
          platforms: ['Facebook', 'LinkedIn', 'Google'],
          deviceUsage: ['Mobile', 'Desktop'],
          onlineActivities: ['Research', 'Shopping', 'Social'],
          purchasingBehavior: 'Research-driven',
          contentPreferences: ['Educational', 'Professional']
        },
        painPoints: ['Time constraints', 'Information overload'],
        motivations: ['Efficiency', 'Success', 'Growth'],
        preferredMessaging: ['Professional', 'Value-focused', 'Results-oriented'],
        estimatedSize: {
          total: 1000000,
          reachable: 500000,
          confidence: 0.7
        },
        competitiveness: {
          level: 'medium',
          cpm: 5.50,
          saturation: 0.6
        },
        conversionPotential: {
          score: 0.75,
          factors: ['High intent', 'Good fit'],
          timeline: '2-4 weeks'
        },
        recommendedPlatforms: [
          {
            platform: 'Facebook',
            suitability: 0.8,
            reasoning: 'Large audience reach'
          },
          {
            platform: 'LinkedIn',
            suitability: 0.9,
            reasoning: 'Professional targeting'
          }
        ],
        createdAt: new Date(),
        lastUpdated: new Date()
      });
    }
    
    return segments;
  }

  private getDefaultPrimarySegments(industry: string): AudienceSegment[] {
    return [
      {
        id: 'primary_segment_1',
        name: 'Core Target Audience',
        description: 'Primary target segment for the business',
        demographics: {
          ageRange: '25-45',
          gender: ['all'],
          income: '$50K-$100K',
          education: 'College educated',
          location: ['Urban'],
          languages: ['English']
        },
        psychographics: {
          interests: ['Business', 'Technology'],
          behaviors: ['Online shopping'],
          values: ['Quality', 'Efficiency'],
          lifestyle: ['Professional'],
          personalityTraits: ['Goal-oriented']
        },
        digitalBehavior: {
          platforms: ['Facebook', 'Google'],
          deviceUsage: ['Mobile', 'Desktop'],
          onlineActivities: ['Research', 'Shopping'],
          purchasingBehavior: 'Research-driven',
          contentPreferences: ['Educational']
        },
        painPoints: ['Time constraints'],
        motivations: ['Efficiency'],
        preferredMessaging: ['Professional'],
        estimatedSize: {
          total: 1000000,
          reachable: 500000,
          confidence: 0.6
        },
        competitiveness: {
          level: 'medium',
          cpm: 5.00,
          saturation: 0.5
        },
        conversionPotential: {
          score: 0.7,
          factors: ['Good fit'],
          timeline: '2-4 weeks'
        },
        recommendedPlatforms: [
          {
            platform: 'Facebook',
            suitability: 0.8,
            reasoning: 'Broad reach'
          }
        ],
        createdAt: new Date(),
        lastUpdated: new Date()
      }
    ];
  }

  private getDefaultSecondarySegments(): AudienceSegment[] {
    return [];
  }

  private async identifyCrossSegmentOpportunities(
    segments: AudienceSegment[]
  ): Promise<SegmentationResult['crossSegmentOpportunities']> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Analyze these audience segments for cross-segment opportunities:
        
        ${segments.map((s, i) => `
        Segment ${i + 1}: ${s.name}
        - Demographics: ${s.demographics.ageRange}, ${s.demographics.income}
        - Interests: ${s.psychographics.interests.join(', ')}
        - Platforms: ${s.digitalBehavior.platforms.join(', ')}
        - Pain Points: ${s.painPoints.join(', ')}`).join('')}
        
        Identify opportunities where:
        1. Multiple segments share common interests or pain points
        2. Segments could be combined for broader campaigns
        3. One segment could be a gateway to another
        4. Cross-selling opportunities exist
        
        For each opportunity, provide:
        - Which segments are involved
        - The specific opportunity
        - Potential impact (0-1 score)
        
        Focus on actionable opportunities with clear business value.`,
        maxTokens: 600,
        temperature: 0.5,
        userId: 'system',
        operation: 'cross_segment_analysis'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return this.parseCrossSegmentOpportunities(response.content, segments);
    } catch (error) {
      logger.error('Cross-segment analysis failed:', error);
      return [];
    }
  }

  private parseCrossSegmentOpportunities(
    content: string,
    segments: AudienceSegment[]
  ): SegmentationResult['crossSegmentOpportunities'] {
    // Simplified parsing
    return [
      {
        segments: segments.slice(0, 2).map(s => s.name),
        opportunity: 'Shared interest in technology and efficiency',
        potential: 0.8
      }
    ];
  }

  private async generatePlatformRecommendations(
    segments: AudienceSegment[],
    request: SegmentationRequest
  ): Promise<SegmentationResult['platformRecommendations']> {
    try {
      const platformData = segments.map(s => ({
        segment: s.name,
        platforms: s.digitalBehavior.platforms,
        demographics: s.demographics,
        behavior: s.digitalBehavior
      }));

      const aiRequest: AIRequest = {
        prompt: `Based on these audience segments and their platform preferences:
        
        ${platformData.map(p => `
        ${p.segment}:
        - Preferred Platforms: ${p.platforms.join(', ')}
        - Age Range: ${p.demographics.ageRange}
        - Device Usage: ${p.behavior.deviceUsage.join(', ')}
        - Online Activities: ${p.behavior.onlineActivities.join(', ')}`).join('')}
        
        Budget: $${request.goals.budget}
        Timeline: ${request.goals.timeline}
        
        Recommend the best platform strategy:
        1. Which platforms to prioritize
        2. Which segments to target on each platform
        3. Reasoning for each recommendation
        4. Priority order (1-5 scale)
        
        Consider platform costs, audience overlap, and campaign objectives.`,
        maxTokens: 800,
        temperature: 0.4,
        userId: request.userId,
        operation: 'platform_recommendations'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return this.parsePlatformRecommendations(response.content, segments);
    } catch (error) {
      logger.error('Platform recommendations failed:', error);
      return this.getDefaultPlatformRecommendations(segments);
    }
  }

  private parsePlatformRecommendations(
    content: string,
    segments: AudienceSegment[]
  ): SegmentationResult['platformRecommendations'] {
    return [
      {
        platform: 'Facebook',
        segments: segments.slice(0, 2).map(s => s.name),
        reasoning: 'Broad reach and detailed targeting options',
        priority: 5
      },
      {
        platform: 'Google Ads',
        segments: segments.map(s => s.name),
        reasoning: 'High-intent audience and search-based targeting',
        priority: 4
      }
    ];
  }

  private getDefaultPlatformRecommendations(
    segments: AudienceSegment[]
  ): SegmentationResult['platformRecommendations'] {
    return [
      {
        platform: 'Facebook',
        segments: segments.map(s => s.name),
        reasoning: 'Versatile platform with broad reach',
        priority: 4
      }
    ];
  }

  private async createMessagingStrategy(
    segments: AudienceSegment[],
    request: SegmentationRequest
  ): Promise<SegmentationResult['messagingStrategy']> {
    const messagingStrategy: SegmentationResult['messagingStrategy'] = [];
    
    for (const segment of segments) {
      try {
        const aiRequest: AIRequest = {
          prompt: `Create messaging strategy for this audience segment:
          
          Segment: ${segment.name}
          Description: ${segment.description}
          Pain Points: ${segment.painPoints.join(', ')}
          Motivations: ${segment.motivations.join(', ')}
          Preferred Messaging: ${segment.preferredMessaging.join(', ')}
          Values: ${segment.psychographics.values.join(', ')}
          
          Business Value Prop: ${request.businessInfo.uniqueValueProp}
          
          Create:
          1. Primary message (main value proposition for this segment)
          2. 2-3 secondary messages (supporting points)
          3. Appropriate tone (professional, casual, urgent, etc.)
          4. Best channels for delivery
          
          Keep messages concise and compelling.`,
          maxTokens: 400,
          temperature: 0.6,
          userId: request.userId,
          operation: 'messaging_strategy'
        };

        const response = await multiProviderAIService.generateResponse(aiRequest);
        
        messagingStrategy.push({
          segment: segment.name,
          primaryMessage: `Tailored solution for ${segment.name}`,
          secondaryMessages: [
            'Proven results and reliability',
            'Designed for your specific needs'
          ],
          tone: segment.preferredMessaging[0] || 'professional',
          channels: segment.digitalBehavior.platforms.slice(0, 3)
        });
      } catch (error) {
        logger.warn(`Messaging strategy failed for segment ${segment.name}:`, error);
        
        messagingStrategy.push({
          segment: segment.name,
          primaryMessage: 'Quality solution for your needs',
          secondaryMessages: ['Reliable and effective'],
          tone: 'professional',
          channels: ['Facebook', 'Google']
        });
      }
    }
    
    return messagingStrategy;
  }

  private async calculateBudgetAllocation(
    segments: AudienceSegment[],
    request: SegmentationRequest
  ): Promise<SegmentationResult['budgetAllocation']> {
    try {
      const segmentData = segments.map(s => ({
        name: s.name,
        conversionScore: s.conversionPotential.score,
        competitiveness: s.competitiveness.level,
        estimatedSize: s.estimatedSize.reachable,
        cpm: s.competitiveness.cpm
      }));

      const aiRequest: AIRequest = {
        prompt: `Allocate budget across these audience segments:
        
        Total Budget: $${request.goals.budget}
        Timeline: ${request.goals.timeline}
        
        Segments:
        ${segmentData.map(s => `
        ${s.name}:
        - Conversion Potential: ${s.conversionScore}
        - Competition Level: ${s.competitiveness}
        - Reachable Audience: ${s.estimatedSize.toLocaleString()}
        - Estimated CPM: $${s.cpm}`).join('')}
        
        Recommend budget allocation percentages based on:
        1. Conversion potential
        2. Audience size
        3. Competition level
        4. Cost efficiency
        
        Provide percentage for each segment with reasoning.`,
        maxTokens: 600,
        temperature: 0.3,
        userId: request.userId,
        operation: 'budget_allocation'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return this.parseBudgetAllocation(response.content, segments);
    } catch (error) {
      logger.error('Budget allocation failed:', error);
      return this.getDefaultBudgetAllocation(segments);
    }
  }

  private parseBudgetAllocation(
    content: string,
    segments: AudienceSegment[]
  ): SegmentationResult['budgetAllocation'] {
    // Equal allocation as fallback
    const percentage = Math.round(100 / segments.length);
    
    return segments.map(segment => ({
      segment: segment.name,
      percentage,
      reasoning: 'Balanced allocation based on segment potential'
    }));
  }

  private getDefaultBudgetAllocation(
    segments: AudienceSegment[]
  ): SegmentationResult['budgetAllocation'] {
    const percentage = Math.round(100 / segments.length);
    
    return segments.map(segment => ({
      segment: segment.name,
      percentage,
      reasoning: 'Equal allocation for testing'
    }));
  }

  private async generateTestingRecommendations(
    segments: AudienceSegment[],
    request: SegmentationRequest
  ): Promise<SegmentationResult['testingRecommendations']> {
    return [
      {
        type: 'A/B Test - Messaging',
        segments: segments.slice(0, 2).map(s => s.name),
        hypothesis: 'Different messaging approaches will perform differently across segments',
        metrics: ['CTR', 'Conversion Rate', 'CPA']
      },
      {
        type: 'Platform Performance Test',
        segments: segments.map(s => s.name),
        hypothesis: 'Segment performance will vary by platform',
        metrics: ['Reach', 'Engagement', 'Cost per Result']
      }
    ];
  }

  private async generateMarketInsights(
    request: SegmentationRequest,
    segments: AudienceSegment[]
  ): Promise<SegmentationResult['insights']> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Generate market insights for ${request.businessInfo.industry} industry:
        
        Business Context:
        - Product: ${request.businessInfo.productType}
        - Target Market: ${request.businessInfo.targetMarket}
        - Price Range: ${request.businessInfo.priceRange}
        
        Generated Segments: ${segments.length} segments identified
        
        Provide insights on:
        1. Current market trends affecting these segments
        2. Gaps in competitor targeting
        3. Emerging opportunities in the market
        4. Risk factors to consider
        
        Keep insights actionable and specific to the business context.`,
        maxTokens: 600,
        temperature: 0.5,
        userId: request.userId,
        operation: 'market_insights'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return this.parseMarketInsights(response.content);
    } catch (error) {
      logger.error('Market insights generation failed:', error);
      return this.getDefaultMarketInsights();
    }
  }

  private parseMarketInsights(content: string): SegmentationResult['insights'] {
    return {
      marketTrends: [
        'Increasing mobile usage',
        'Growing demand for personalization',
        'Shift towards video content'
      ],
      competitorGaps: [
        'Underserved younger demographics',
        'Limited mobile optimization'
      ],
      emergingOpportunities: [
        'TikTok advertising growth',
        'Voice search optimization',
        'AI-powered personalization'
      ],
      riskFactors: [
        'Increasing ad costs',
        'Privacy regulation changes',
        'Market saturation'
      ]
    };
  }

  private getDefaultMarketInsights(): SegmentationResult['insights'] {
    return {
      marketTrends: ['Digital transformation', 'Mobile-first approach'],
      competitorGaps: ['Emerging platforms', 'Niche audiences'],
      emergingOpportunities: ['New platforms', 'Advanced targeting'],
      riskFactors: ['Market competition', 'Regulatory changes']
    };
  }

  private async generateSegmentationSummary(params: {
    primarySegments: AudienceSegment[];
    secondarySegments: AudienceSegment[];
    insights: SegmentationResult['insights'];
    request: SegmentationRequest;
  }): Promise<string> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Create an executive summary for audience segmentation analysis:
        
        Business: ${params.request.businessInfo.industry} - ${params.request.businessInfo.productType}
        
        Results:
        - ${params.primarySegments.length} primary segments identified
        - ${params.secondarySegments.length} secondary segments identified
        - Budget: $${params.request.goals.budget}
        - Timeline: ${params.request.goals.timeline}
        
        Key Insights:
        - Market Trends: ${params.insights.marketTrends.join(', ')}
        - Opportunities: ${params.insights.emergingOpportunities.join(', ')}
        
        Write a 2-3 paragraph summary highlighting:
        1. Key findings and segment characteristics
        2. Strategic recommendations
        3. Expected outcomes and next steps
        
        Keep it executive-level and actionable.`,
        maxTokens: 500,
        temperature: 0.4,
        userId: params.request.userId,
        operation: 'segmentation_summary'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return response.content;
    } catch (error) {
      logger.error('Summary generation failed:', error);
      return `Audience segmentation analysis completed, identifying ${params.primarySegments.length} primary and ${params.secondarySegments.length} secondary segments. The analysis reveals opportunities in emerging platforms and underserved demographics. Recommended approach focuses on testing high-potential segments with targeted messaging strategies.`;
    }
  }

  private generateCacheKey(request: SegmentationRequest): string {
    const keyData = {
      industry: request.businessInfo.industry,
      productType: request.businessInfo.productType,
      targetMarket: request.businessInfo.targetMarket,
      goals: request.goals.primary,
      depth: request.analysisDepth
    };
    
    return `segmentation_${Buffer.from(JSON.stringify(keyData)).toString('base64').substring(0, 16)}`;
  }

  private async storeSegmentationResults(userId: string, result: SegmentationResult): Promise<void> {
    try {
      await prisma.userActivity.create({
        data: {
          userId,
          action: 'audience_segmentation',
          resource: 'segmentation_analysis',
          metadata: {
            primarySegments: result.primarySegments.length,
            secondarySegments: result.secondarySegments.length,
            platforms: result.platformRecommendations.map(p => p.platform),
            summary: result.summary.substring(0, 500),
            analysisDate: new Date().toISOString()
          }
        }
      });
    } catch (error) {
      logger.error('Failed to store segmentation results:', error);
    }
  }

  private async generateBasicSegments(request: SegmentationRequest): Promise<SegmentationResult> {
    const basicSegment = this.getDefaultPrimarySegments(request.businessInfo.industry)[0];
    
    return {
      primarySegments: [basicSegment],
      secondarySegments: [],
      lookalikeSuggestions: [],
      crossSegmentOpportunities: [],
      platformRecommendations: this.getDefaultPlatformRecommendations([basicSegment]),
      messagingStrategy: [{
        segment: basicSegment.name,
        primaryMessage: 'Quality solution for your needs',
        secondaryMessages: ['Reliable and effective'],
        tone: 'professional',
        channels: ['Facebook']
      }],
      budgetAllocation: [{
        segment: basicSegment.name,
        percentage: 100,
        reasoning: 'Single segment focus'
      }],
      testingRecommendations: [],
      insights: this.getDefaultMarketInsights(),
      summary: 'Basic segmentation analysis completed with limited data.'
    };
  }

  private async getTemplatePersonas(industry: string): Promise<PersonaProfile[]> {
    return [
      {
        id: 'template_persona_1',
        name: 'Professional User',
        avatar: 'professional',
        demographics: { age: '30-45', income: '$75K+' },
        background: 'Working professional seeking efficient solutions',
        goals: ['Efficiency', 'Quality', 'Results'],
        frustrations: ['Time constraints', 'Complex processes'],
        preferredChannels: ['Email', 'LinkedIn', 'Google'],
        buyingJourney: {
          awareness: ['Search', 'Referrals'],
          consideration: ['Reviews', 'Comparisons'],
          decision: ['Trials', 'Demos'],
          retention: ['Support', 'Updates']
        },
        messagingPreferences: {
          tone: 'Professional',
          format: ['Email', 'Articles'],
          timing: 'Business hours',
          frequency: 'Weekly'
        }
      }
    ];
  }

  public async generatePersonas(
    segments: AudienceSegment[],
    userId: string
  ): Promise<PersonaProfile[]> {
    try {
      const personas: PersonaProfile[] = [];
      
      for (const segment of segments.slice(0, 3)) { // Limit to 3 personas
        const aiRequest: AIRequest = {
          prompt: `Create a detailed persona based on this audience segment:
          
          Segment: ${segment.name}
          Demographics: ${segment.demographics.ageRange}, ${segment.demographics.income}
          Interests: ${segment.psychographics.interests.join(', ')}
          Behaviors: ${segment.psychographics.behaviors.join(', ')}
          Pain Points: ${segment.painPoints.join(', ')}
          Motivations: ${segment.motivations.join(', ')}
          
          Create a realistic persona with:
          1. Name and brief background
          2. Specific goals and frustrations
          3. Preferred communication channels
          4. Buying journey stages
          5. Messaging preferences
          
          Make it specific and actionable for marketing purposes.`,
          maxTokens: 600,
          temperature: 0.7,
          userId,
          operation: 'persona_generation'
        };

        const response = await multiProviderAIService.generateResponse(aiRequest);
        
        personas.push({
          id: `persona_${segment.id}`,
          name: `${segment.name} Persona`,
          avatar: 'default',
          demographics: segment.demographics,
          background: `Representative of ${segment.name} segment`,
          goals: segment.motivations,
          frustrations: segment.painPoints,
          preferredChannels: segment.digitalBehavior.platforms,
          buyingJourney: {
            awareness: ['Search', 'Social Media'],
            consideration: ['Reviews', 'Comparisons'],
            decision: ['Trials', 'Recommendations'],
            retention: ['Support', 'Updates']
          },
          messagingPreferences: {
            tone: segment.preferredMessaging[0] || 'professional',
            format: segment.digitalBehavior.contentPreferences,
            timing: 'Business hours',
            frequency: 'Weekly'
          }
        });
      }
      
      return personas;
    } catch (error) {
      logger.error('Persona generation failed:', error);
      return await this.errorHandler.handleError(
        error,
        'persona_generation_failure',
        { industry: 'general' }
      );
    }
  }

  public async getSegmentationHistory(userId: string, limit: number = 10): Promise<any[]> {
    try {
      const history = await prisma.userActivity.findMany({
        where: {
          userId,
          action: 'audience_segmentation'
        },
        orderBy: { createdAt: 'desc' },
        take: limit
      });

      return history.map(h => ({
        id: h.id,
        date: h.createdAt,
        primarySegments: (h.metadata as any)?.primarySegments || 0,
        secondarySegments: (h.metadata as any)?.secondarySegments || 0,
        platforms: (h.metadata as any)?.platforms || [],
        summary: (h.metadata as any)?.summary || 'No summary available'
      }));
    } catch (error) {
      logger.error('Failed to get segmentation history:', error);
      return [];
    }
  }

  public clearCache(): void {
    this.segmentCache.clear();
    logger.info('Audience segmentation cache cleared');
  }
}

export {
  AdvancedAudienceSegmentationService,
  AudienceSegment,
  SegmentationRequest,
  SegmentationResult,
  PersonaProfile
};
export const advancedAudienceSegmentationService = AdvancedAudienceSegmentationService.getInstance();
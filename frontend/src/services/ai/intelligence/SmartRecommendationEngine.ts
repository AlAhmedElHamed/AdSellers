import { logger } from '../../../utils/logger';
import { multiProviderAIService, AIRequest } from '../core/MultiProviderAIService';
import { enhancedWebsiteAnalysisService } from '../core/EnhancedWebsiteAnalysisService';
import { competitorResearchService } from './CompetitorResearchService';
import { advancedAudienceSegmentationService } from './AdvancedAudienceSegmentationService';
import { ErrorHandlingService } from '../core/ErrorHandlingService';
import { enhancedCostManagementService } from '../core/EnhancedCostManagementService';
import { db as prisma } from '../../../config/database';

interface RecommendationRequest {
  userId: string;
  businessInfo: {
    website?: string;
    industry: string;
    productType: string;
    targetMarket: string;
    businessModel: string;
    monthlyBudget: number;
    goals: string[];
    currentChallenges: string[];
  };
  currentCampaigns?: {
    platforms: string[];
    performance: any;
    spend: number;
    results: any;
  };
  preferences: {
    platforms: string[];
    adTypes: string[];
    riskTolerance: 'low' | 'medium' | 'high';
    timeframe: 'immediate' | 'short' | 'medium' | 'long';
    focusArea: 'awareness' | 'consideration' | 'conversion' | 'retention';
  };
  analysisDepth: 'quick' | 'standard' | 'comprehensive';
  includeCompetitorAnalysis?: boolean;
  includeAudienceSegmentation?: boolean;
  includeWebsiteAnalysis?: boolean;
}

interface CampaignRecommendation {
  id: string;
  name: string;
  type: 'awareness' | 'traffic' | 'leads' | 'sales' | 'engagement';
  platform: string;
  priority: number;
  confidence: number;
  estimatedResults: {
    reach: number;
    clicks: number;
    conversions: number;
    cost: number;
    roi: number;
  };
  targeting: {
    audience: string;
    demographics: any;
    interests: string[];
    behaviors: string[];
    customAudiences: string[];
  };
  creative: {
    adType: string;
    headline: string;
    description: string;
    callToAction: string;
    visualStyle: string;
    keyMessages: string[];
  };
  budget: {
    daily: number;
    total: number;
    bidStrategy: string;
    optimization: string;
  };
  timeline: {
    setup: string;
    launch: string;
    optimization: string;
    duration: string;
  };
  kpis: {
    primary: string[];
    secondary: string[];
    targets: Record<string, number>;
  };
  reasoning: string;
  risks: string[];
  opportunities: string[];
}

interface OptimizationRecommendation {
  type: 'budget' | 'targeting' | 'creative' | 'bidding' | 'timing';
  priority: 'high' | 'medium' | 'low';
  description: string;
  expectedImpact: {
    metric: string;
    improvement: number;
    confidence: number;
  };
  implementation: {
    difficulty: 'easy' | 'medium' | 'hard';
    timeRequired: string;
    steps: string[];
  };
  reasoning: string;
}

interface StrategicInsight {
  category: 'market' | 'audience' | 'competition' | 'performance' | 'opportunity';
  insight: string;
  impact: 'high' | 'medium' | 'low';
  actionable: boolean;
  recommendations: string[];
  dataSource: string;
}

interface RecommendationResult {
  campaigns: CampaignRecommendation[];
  optimizations: OptimizationRecommendation[];
  insights: StrategicInsight[];
  budgetAllocation: {
    platform: string;
    percentage: number;
    amount: number;
    reasoning: string;
  }[];
  timeline: {
    phase: string;
    duration: string;
    activities: string[];
    milestones: string[];
  }[];
  riskAssessment: {
    level: 'low' | 'medium' | 'high';
    factors: string[];
    mitigation: string[];
  };
  successMetrics: {
    metric: string;
    target: number;
    timeframe: string;
    measurement: string;
  }[];
  nextSteps: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  summary: string;
  confidence: number;
  generatedAt: Date;
}

interface AnalysisContext {
  websiteAnalysis?: any;
  competitorAnalysis?: any;
  audienceSegmentation?: any;
  marketData?: any;
  performanceHistory?: any;
}

class SmartRecommendationEngine {
  private static instance: SmartRecommendationEngine;
  private errorHandler: ErrorHandlingService;
  private recommendationCache: Map<string, { data: RecommendationResult; timestamp: Date }> = new Map();
  private readonly CACHE_DURATION = 6 * 60 * 60 * 1000; // 6 hours

  private constructor() {
    this.errorHandler = ErrorHandlingService.getInstance();
    // this.registerErrorHandlers(); // Temporarily disabled - method doesn't exist
  }

  public static getInstance(): SmartRecommendationEngine {
    if (!SmartRecommendationEngine.instance) {
      SmartRecommendationEngine.instance = new SmartRecommendationEngine();
    }
    return SmartRecommendationEngine.instance;
  }

  private registerErrorHandlers(): void {
    this.errorHandler.registerFallbackStrategy(
      'recommendation_generation_failure',
      async (context: any) => {
        logger.warn('Recommendation generation failed, using basic recommendations', context);
        return await this.generateBasicRecommendations(context.request);
      },
      1
    );

    this.errorHandler.registerFallbackStrategy(
      'analysis_service_failure',
      async (context: any) => {
        logger.warn('Analysis service failed, continuing with available data', context);
        return await this.generateRecommendationsWithLimitedData(context.request, context.availableData);
      },
      2
    );
  }

  public async generateRecommendations(request: RecommendationRequest): Promise<RecommendationResult> {
    try {
      logger.info('Starting smart recommendation generation', {
        userId: request.userId,
        industry: request.businessInfo.industry,
        budget: request.businessInfo.monthlyBudget,
        depth: request.analysisDepth
      });

      // Check cache first
      const cacheKey = this.generateCacheKey(request);
      const cached = this.recommendationCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp.getTime() < this.CACHE_DURATION) {
        logger.info('Returning cached recommendation result');
        return cached.data;
      }

      // Track cost for recommendation generation
      await enhancedCostManagementService.trackUsage(
        request.userId,
        'smart_recommendations',
        {
          analysisDepth: request.analysisDepth,
          includeCompetitor: request.includeCompetitorAnalysis,
          includeAudience: request.includeAudienceSegmentation,
          includeWebsite: request.includeWebsiteAnalysis
        }
      );

      // Gather analysis context
      const context = await this.gatherAnalysisContext(request);
      
      // Generate campaign recommendations
      const campaigns = await this.generateCampaignRecommendations(request, context);
      
      // Generate optimization recommendations
      const optimizations = await this.generateOptimizationRecommendations(request, context);
      
      // Generate strategic insights
      const insights = await this.generateStrategicInsights(request, context);
      
      // Calculate budget allocation
      const budgetAllocation = await this.calculateBudgetAllocation(campaigns, request);
      
      // Create implementation timeline
      const timeline = await this.createImplementationTimeline(campaigns, request);
      
      // Assess risks
      const riskAssessment = await this.assessRisks(request, context, campaigns);
      
      // Define success metrics
      const successMetrics = await this.defineSuccessMetrics(request, campaigns);
      
      // Generate next steps
      const nextSteps = await this.generateNextSteps(campaigns, optimizations, request);
      
      // Create summary
      const summary = await this.generateRecommendationSummary({
        campaigns,
        insights,
        request,
        context
      });
      
      // Calculate overall confidence
      const confidence = this.calculateOverallConfidence(campaigns, context);

      const result: RecommendationResult = {
        campaigns,
        optimizations,
        insights,
        budgetAllocation,
        timeline,
        riskAssessment,
        successMetrics,
        nextSteps,
        summary,
        confidence,
        generatedAt: new Date()
      };

      // Cache the result
      this.recommendationCache.set(cacheKey, { data: result, timestamp: new Date() });
      
      // Store recommendation results
      await this.storeRecommendationResults(request.userId, result);
      
      return result;
    } catch (error) {
      logger.error('Smart recommendation generation failed:', error);
      return await this.errorHandler.handleError(
        error,
        'recommendation_generation_failure',
        { request }
      );
    }
  }

  private async gatherAnalysisContext(request: RecommendationRequest): Promise<AnalysisContext> {
    const context: AnalysisContext = {};
    
    try {
      // Website analysis
      if (request.includeWebsiteAnalysis && request.businessInfo.website) {
        try {
          context.websiteAnalysis = await enhancedWebsiteAnalysisService.analyzeWebsite({
            url: request.businessInfo.website,
            userId: request.userId,
            analysisType: 'comprehensive',
            includeContent: true,
            includeSEO: true,
            includePerformance: true
          });
          logger.info('Website analysis completed for recommendations');
        } catch (error) {
          logger.warn('Website analysis failed:', error);
        }
      }

      // Competitor analysis
      if (request.includeCompetitorAnalysis) {
        try {
          context.competitorAnalysis = await competitorResearchService.conductResearch({
            userId: request.userId,
            industry: request.businessInfo.industry,
            targetAudience: request.businessInfo.targetMarket,
            analysisDepth: 'standard',
            platforms: request.preferences.platforms,
            includeAdCreatives: true
          });
          logger.info('Competitor analysis completed for recommendations');
        } catch (error) {
          logger.warn('Competitor analysis failed:', error);
        }
      }

      // Audience segmentation
      if (request.includeAudienceSegmentation) {
        try {
          context.audienceSegmentation = await advancedAudienceSegmentationService.generateSegmentation({
            userId: request.userId,
            businessInfo: {
              industry: request.businessInfo.industry,
              productType: request.businessInfo.productType,
              priceRange: 'medium', // Default
              targetMarket: request.businessInfo.targetMarket,
              businessModel: request.businessInfo.businessModel,
              uniqueValueProp: 'Quality solution'
            },
            goals: {
              primary: request.businessInfo.goals[0] || 'growth',
              secondary: request.businessInfo.goals.slice(1),
              timeline: request.preferences.timeframe,
              budget: request.businessInfo.monthlyBudget
            },
            analysisDepth: 'standard',
            includeCompetitorAnalysis: false,
            includeTrendAnalysis: true
          });
          logger.info('Audience segmentation completed for recommendations');
        } catch (error) {
          logger.warn('Audience segmentation failed:', error);
        }
      }

      // Performance history
      if (request.currentCampaigns) {
        context.performanceHistory = request.currentCampaigns;
      }

      return context;
    } catch (error) {
      logger.error('Failed to gather analysis context:', error);
      return context;
    }
  }

  private async generateCampaignRecommendations(
    request: RecommendationRequest,
    context: AnalysisContext
  ): Promise<CampaignRecommendation[]> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Generate campaign recommendations based on:
        
        Business Information:
        - Industry: ${request.businessInfo.industry}
        - Product: ${request.businessInfo.productType}
        - Target Market: ${request.businessInfo.targetMarket}
        - Monthly Budget: $${request.businessInfo.monthlyBudget}
        - Goals: ${request.businessInfo.goals.join(', ')}
        - Challenges: ${request.businessInfo.currentChallenges.join(', ')}
        
        Preferences:
        - Platforms: ${request.preferences.platforms.join(', ')}
        - Ad Types: ${request.preferences.adTypes.join(', ')}
        - Risk Tolerance: ${request.preferences.riskTolerance}
        - Focus Area: ${request.preferences.focusArea}
        - Timeframe: ${request.preferences.timeframe}
        
        Analysis Context:
        ${context.websiteAnalysis ? '- Website analysis available' : ''}
        ${context.competitorAnalysis ? '- Competitor analysis available' : ''}
        ${context.audienceSegmentation ? '- Audience segmentation available' : ''}
        ${context.performanceHistory ? '- Performance history available' : ''}
        
        Generate 3-5 specific campaign recommendations with:
        1. Campaign name and type
        2. Platform and targeting strategy
        3. Creative approach and messaging
        4. Budget allocation and bidding
        5. Expected results and KPIs
        6. Implementation timeline
        7. Risk factors and opportunities
        
        Prioritize campaigns by potential impact and feasibility.`,
        maxTokens: 2000,
        temperature: 0.4,
        userId: request.userId,
        operation: 'campaign_recommendations'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return this.parseCampaignRecommendations(response.content, request, context);
    } catch (error) {
      logger.error('Campaign recommendation generation failed:', error);
      return this.getDefaultCampaignRecommendations(request);
    }
  }

  private parseCampaignRecommendations(
    content: string,
    request: RecommendationRequest,
    context: AnalysisContext
  ): CampaignRecommendation[] {
    // Simplified parsing - in production, this would be more sophisticated
    const campaigns: CampaignRecommendation[] = [];
    const platforms = request.preferences.platforms.length > 0 ? request.preferences.platforms : ['Facebook', 'Google'];
    const budget = request.businessInfo.monthlyBudget;
    
    // Generate campaigns based on focus area and platforms
    platforms.slice(0, 3).forEach((platform, index) => {
      const dailyBudget = Math.floor(budget / 30 / platforms.length);
      
      campaigns.push({
        id: `campaign_${platform.toLowerCase()}_${index + 1}`,
        name: `${platform} ${request.preferences.focusArea} Campaign`,
        type: request.preferences.focusArea as any,
        platform,
        priority: index + 1,
        confidence: 0.8 - (index * 0.1),
        estimatedResults: {
          reach: dailyBudget * 100,
          clicks: dailyBudget * 10,
          conversions: dailyBudget * 2,
          cost: dailyBudget * 30,
          roi: 2.5
        },
        targeting: {
          audience: context.audienceSegmentation?.primarySegments?.[0]?.name || 'Core Target Audience',
          demographics: {
            age: '25-54',
            gender: 'all',
            location: 'target markets'
          },
          interests: context.audienceSegmentation?.primarySegments?.[0]?.psychographics?.interests || ['business', 'technology'],
          behaviors: ['online shoppers', 'engaged users'],
          customAudiences: ['website visitors', 'email subscribers']
        },
        creative: {
          adType: request.preferences.adTypes[0] || 'image',
          headline: `Transform Your ${request.businessInfo.productType} Experience`,
          description: `Discover how our ${request.businessInfo.productType} solution can help you achieve your goals.`,
          callToAction: request.preferences.focusArea === 'awareness' ? 'Learn More' : 'Get Started',
          visualStyle: 'Professional and clean',
          keyMessages: [
            'Quality and reliability',
            'Proven results',
            'Expert support'
          ]
        },
        budget: {
          daily: dailyBudget,
          total: dailyBudget * 30,
          bidStrategy: 'automatic',
          optimization: request.preferences.focusArea === 'conversion' ? 'conversions' : 'reach'
        },
        timeline: {
          setup: '2-3 days',
          launch: '1 week',
          optimization: '2 weeks',
          duration: '1 month'
        },
        kpis: {
          primary: this.getKPIsForFocusArea(request.preferences.focusArea),
          secondary: ['cost per result', 'quality score'],
          targets: {
            'cost_per_click': 2.50,
            'conversion_rate': 0.02,
            'return_on_ad_spend': 3.0
          }
        },
        reasoning: `${platform} campaign targeting ${request.preferences.focusArea} with proven targeting strategies and optimized budget allocation.`,
        risks: [
          'Market competition may increase costs',
          'Audience response may vary',
          'Platform algorithm changes'
        ],
        opportunities: [
          'Scale successful campaigns',
          'Expand to new audiences',
          'Test new creative formats'
        ]
      });
    });
    
    return campaigns;
  }

  private getKPIsForFocusArea(focusArea: string): string[] {
    switch (focusArea) {
      case 'awareness':
        return ['reach', 'impressions', 'brand_recall'];
      case 'consideration':
        return ['click_through_rate', 'engagement_rate', 'video_views'];
      case 'conversion':
        return ['conversion_rate', 'cost_per_conversion', 'return_on_ad_spend'];
      case 'retention':
        return ['repeat_purchase_rate', 'customer_lifetime_value', 'engagement_rate'];
      default:
        return ['click_through_rate', 'conversion_rate', 'return_on_ad_spend'];
    }
  }

  private getDefaultCampaignRecommendations(request: RecommendationRequest): CampaignRecommendation[] {
    const dailyBudget = Math.floor(request.businessInfo.monthlyBudget / 30);
    
    return [
      {
        id: 'default_campaign_1',
        name: 'Facebook Lead Generation Campaign',
        type: 'leads',
        platform: 'Facebook',
        priority: 1,
        confidence: 0.7,
        estimatedResults: {
          reach: dailyBudget * 50,
          clicks: dailyBudget * 5,
          conversions: dailyBudget * 1,
          cost: dailyBudget * 30,
          roi: 2.0
        },
        targeting: {
          audience: 'Core Target Audience',
          demographics: { age: '25-54', gender: 'all', location: 'local' },
          interests: ['business'],
          behaviors: ['online shoppers'],
          customAudiences: ['website visitors']
        },
        creative: {
          adType: 'image',
          headline: 'Quality Solution for Your Business',
          description: 'Discover our proven approach to success.',
          callToAction: 'Learn More',
          visualStyle: 'Professional',
          keyMessages: ['Quality', 'Results', 'Support']
        },
        budget: {
          daily: dailyBudget,
          total: dailyBudget * 30,
          bidStrategy: 'automatic',
          optimization: 'conversions'
        },
        timeline: {
          setup: '3 days',
          launch: '1 week',
          optimization: '2 weeks',
          duration: '1 month'
        },
        kpis: {
          primary: ['conversion_rate', 'cost_per_lead'],
          secondary: ['click_through_rate'],
          targets: {
            'cost_per_lead': 25.0,
            'conversion_rate': 0.02
          }
        },
        reasoning: 'Facebook provides broad reach and detailed targeting options for lead generation.',
        risks: ['Competition may increase costs'],
        opportunities: ['Scale to other platforms']
      }
    ];
  }

  private async generateOptimizationRecommendations(
    request: RecommendationRequest,
    context: AnalysisContext
  ): Promise<OptimizationRecommendation[]> {
    const optimizations: OptimizationRecommendation[] = [];
    
    // Budget optimization
    if (request.businessInfo.monthlyBudget > 5000) {
      optimizations.push({
        type: 'budget',
        priority: 'high',
        description: 'Implement dynamic budget allocation based on performance',
        expectedImpact: {
          metric: 'ROAS',
          improvement: 0.25,
          confidence: 0.8
        },
        implementation: {
          difficulty: 'medium',
          timeRequired: '1 week',
          steps: [
            'Set up automated rules',
            'Define performance thresholds',
            'Monitor and adjust weekly'
          ]
        },
        reasoning: 'Higher budget allows for sophisticated optimization strategies'
      });
    }
    
    // Targeting optimization
    if (context.audienceSegmentation) {
      optimizations.push({
        type: 'targeting',
        priority: 'high',
        description: 'Implement advanced audience segmentation strategy',
        expectedImpact: {
          metric: 'CTR',
          improvement: 0.35,
          confidence: 0.9
        },
        implementation: {
          difficulty: 'easy',
          timeRequired: '3 days',
          steps: [
            'Create custom audiences',
            'Set up lookalike audiences',
            'Test segment performance'
          ]
        },
        reasoning: 'Detailed audience analysis provides clear targeting opportunities'
      });
    }
    
    // Creative optimization
    optimizations.push({
      type: 'creative',
      priority: 'medium',
      description: 'Implement A/B testing for ad creatives',
      expectedImpact: {
        metric: 'Engagement Rate',
        improvement: 0.20,
        confidence: 0.7
      },
      implementation: {
        difficulty: 'easy',
        timeRequired: '2 days',
        steps: [
          'Create multiple ad variations',
          'Set up A/B testing framework',
          'Analyze results weekly'
        ]
      },
      reasoning: 'Creative testing is fundamental for improving performance'
    });
    
    return optimizations;
  }

  private async generateStrategicInsights(
    request: RecommendationRequest,
    context: AnalysisContext
  ): Promise<StrategicInsight[]> {
    const insights: StrategicInsight[] = [];
    
    // Market insights
    if (context.competitorAnalysis) {
      insights.push({
        category: 'market',
        insight: 'Competitor analysis reveals opportunities in underserved segments',
        impact: 'high',
        actionable: true,
        recommendations: [
          'Target identified gaps in competitor coverage',
          'Develop unique value propositions for underserved segments'
        ],
        dataSource: 'Competitor Research Service'
      });
    }
    
    // Audience insights
    if (context.audienceSegmentation) {
      insights.push({
        category: 'audience',
        insight: 'Multiple high-value audience segments identified with distinct characteristics',
        impact: 'high',
        actionable: true,
        recommendations: [
          'Create segment-specific campaigns',
          'Develop tailored messaging for each segment'
        ],
        dataSource: 'Audience Segmentation Service'
      });
    }
    
    // Performance insights
    if (context.performanceHistory) {
      insights.push({
        category: 'performance',
        insight: 'Historical performance data shows optimization opportunities',
        impact: 'medium',
        actionable: true,
        recommendations: [
          'Focus budget on best-performing platforms',
          'Optimize underperforming campaigns'
        ],
        dataSource: 'Performance History'
      });
    }
    
    // Opportunity insights
    insights.push({
      category: 'opportunity',
      insight: `${request.preferences.timeframe} timeframe allows for ${request.preferences.timeframe === 'immediate' ? 'quick wins' : 'strategic development'}`,
      impact: 'medium',
      actionable: true,
      recommendations: [
        request.preferences.timeframe === 'immediate' 
          ? 'Focus on proven strategies with quick results'
          : 'Invest in long-term brand building and testing'
      ],
      dataSource: 'Strategic Analysis'
    });
    
    return insights;
  }

  private async calculateBudgetAllocation(
    campaigns: CampaignRecommendation[],
    request: RecommendationRequest
  ): Promise<RecommendationResult['budgetAllocation']> {
    const totalBudget = request.businessInfo.monthlyBudget;
    const allocation: RecommendationResult['budgetAllocation'] = [];
    
    // Calculate allocation based on campaign priority and confidence
    const totalWeight = campaigns.reduce((sum, campaign) => {
      return sum + (campaign.confidence * (6 - campaign.priority));
    }, 0);
    
    campaigns.forEach(campaign => {
      const weight = campaign.confidence * (6 - campaign.priority);
      const percentage = Math.round((weight / totalWeight) * 100);
      const amount = Math.round((percentage / 100) * totalBudget);
      
      allocation.push({
        platform: campaign.platform,
        percentage,
        amount,
        reasoning: `Based on ${campaign.confidence * 100}% confidence and priority ${campaign.priority}`
      });
    });
    
    return allocation;
  }

  private async createImplementationTimeline(
    campaigns: CampaignRecommendation[],
    request: RecommendationRequest
  ): Promise<RecommendationResult['timeline']> {
    const timeline: RecommendationResult['timeline'] = [
      {
        phase: 'Setup & Preparation',
        duration: '1 week',
        activities: [
          'Account setup and verification',
          'Audience creation and targeting setup',
          'Creative development and approval',
          'Tracking and analytics configuration'
        ],
        milestones: [
          'All accounts verified',
          'Creatives approved',
          'Tracking implemented'
        ]
      },
      {
        phase: 'Campaign Launch',
        duration: '3-5 days',
        activities: [
          'Launch priority campaigns',
          'Monitor initial performance',
          'Make immediate optimizations',
          'Scale successful campaigns'
        ],
        milestones: [
          'All campaigns live',
          'Initial data collected',
          'Performance baseline established'
        ]
      },
      {
        phase: 'Optimization & Scaling',
        duration: '2-3 weeks',
        activities: [
          'A/B testing implementation',
          'Budget reallocation based on performance',
          'Audience expansion',
          'Creative refresh and testing'
        ],
        milestones: [
          'Optimization targets met',
          'Scaling decisions made',
          'Performance improved'
        ]
      },
      {
        phase: 'Analysis & Planning',
        duration: '1 week',
        activities: [
          'Comprehensive performance analysis',
          'ROI calculation and reporting',
          'Strategy refinement',
          'Next phase planning'
        ],
        milestones: [
          'Full analysis completed',
          'Next phase strategy defined',
          'Budget planning finalized'
        ]
      }
    ];
    
    return timeline;
  }

  private async assessRisks(
    request: RecommendationRequest,
    context: AnalysisContext,
    campaigns: CampaignRecommendation[]
  ): Promise<RecommendationResult['riskAssessment']> {
    const factors: string[] = [];
    const mitigation: string[] = [];
    
    // Budget-related risks
    if (request.businessInfo.monthlyBudget < 2000) {
      factors.push('Limited budget may restrict testing and optimization opportunities');
      mitigation.push('Focus on proven strategies and gradual scaling');
    }
    
    // Market risks
    if (request.preferences.riskTolerance === 'low') {
      factors.push('Conservative approach may limit growth potential');
      mitigation.push('Start with small tests and scale successful campaigns');
    }
    
    // Competition risks
    if (context.competitorAnalysis) {
      factors.push('High competition in target markets may increase costs');
      mitigation.push('Focus on unique value propositions and underserved segments');
    }
    
    // Platform risks
    const platformCount = new Set(campaigns.map(c => c.platform)).size;
    if (platformCount === 1) {
      factors.push('Single platform dependency creates vulnerability');
      mitigation.push('Plan for multi-platform expansion after initial success');
    }
    
    const level = factors.length > 3 ? 'high' : factors.length > 1 ? 'medium' : 'low';
    
    return {
      level,
      factors,
      mitigation
    };
  }

  private async defineSuccessMetrics(
    request: RecommendationRequest,
    campaigns: CampaignRecommendation[]
  ): Promise<RecommendationResult['successMetrics']> {
    const metrics: RecommendationResult['successMetrics'] = [];
    
    // Primary business metrics
    switch (request.preferences.focusArea) {
      case 'awareness':
        metrics.push(
          {
            metric: 'Brand Reach',
            target: request.businessInfo.monthlyBudget * 50,
            timeframe: '30 days',
            measurement: 'Unique users reached'
          },
          {
            metric: 'Cost per Thousand Impressions (CPM)',
            target: 8.0,
            timeframe: '30 days',
            measurement: 'Average CPM across campaigns'
          }
        );
        break;
      case 'conversion':
        metrics.push(
          {
            metric: 'Return on Ad Spend (ROAS)',
            target: 3.0,
            timeframe: '30 days',
            measurement: 'Revenue / Ad Spend'
          },
          {
            metric: 'Cost per Conversion',
            target: request.businessInfo.monthlyBudget / 50,
            timeframe: '30 days',
            measurement: 'Ad Spend / Conversions'
          }
        );
        break;
      default:
        metrics.push(
          {
            metric: 'Click-Through Rate (CTR)',
            target: 0.02,
            timeframe: '30 days',
            measurement: 'Clicks / Impressions'
          },
          {
            metric: 'Cost per Click (CPC)',
            target: 2.5,
            timeframe: '30 days',
            measurement: 'Ad Spend / Clicks'
          }
        );
    }
    
    // Universal metrics
    metrics.push(
      {
        metric: 'Quality Score',
        target: 7.0,
        timeframe: '30 days',
        measurement: 'Platform quality score average'
      },
      {
        metric: 'Budget Utilization',
        target: 0.95,
        timeframe: '30 days',
        measurement: 'Spent Budget / Allocated Budget'
      }
    );
    
    return metrics;
  }

  private async generateNextSteps(
    campaigns: CampaignRecommendation[],
    optimizations: OptimizationRecommendation[],
    request: RecommendationRequest
  ): Promise<RecommendationResult['nextSteps']> {
    const immediate: string[] = [
      'Review and approve recommended campaigns',
      'Set up tracking and analytics',
      'Prepare creative assets',
      'Configure campaign settings'
    ];
    
    const shortTerm: string[] = [
      'Launch priority campaigns',
      'Monitor initial performance',
      'Implement high-priority optimizations',
      'Begin A/B testing framework'
    ];
    
    const longTerm: string[] = [
      'Scale successful campaigns',
      'Expand to additional platforms',
      'Develop advanced targeting strategies',
      'Plan next phase campaigns'
    ];
    
    // Add specific recommendations based on analysis
    if (optimizations.some(o => o.type === 'targeting' && o.priority === 'high')) {
      immediate.push('Implement advanced audience segmentation');
    }
    
    if (request.preferences.timeframe === 'long') {
      longTerm.push('Develop comprehensive brand strategy');
      longTerm.push('Plan multi-quarter campaign roadmap');
    }
    
    return {
      immediate,
      shortTerm,
      longTerm
    };
  }

  private async generateRecommendationSummary(params: {
    campaigns: CampaignRecommendation[];
    insights: StrategicInsight[];
    request: RecommendationRequest;
    context: AnalysisContext;
  }): Promise<string> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Create an executive summary for smart campaign recommendations:
        
        Business Context:
        - Industry: ${params.request.businessInfo.industry}
        - Product: ${params.request.businessInfo.productType}
        - Monthly Budget: $${params.request.businessInfo.monthlyBudget}
        - Goals: ${params.request.businessInfo.goals.join(', ')}
        - Focus Area: ${params.request.preferences.focusArea}
        
        Recommendations:
        - ${params.campaigns.length} campaigns recommended
        - Platforms: ${[...new Set(params.campaigns.map(c => c.platform))].join(', ')}
        - Total estimated reach: ${params.campaigns.reduce((sum, c) => sum + c.estimatedResults.reach, 0).toLocaleString()}
        - Expected ROI: ${(params.campaigns.reduce((sum, c) => sum + c.estimatedResults.roi, 0) / params.campaigns.length).toFixed(1)}x
        
        Key Insights:
        - ${params.insights.filter(i => i.impact === 'high').length} high-impact insights identified
        - Analysis depth: ${params.request.analysisDepth}
        
        Write a 2-3 paragraph executive summary highlighting:
        1. Strategic approach and rationale
        2. Expected outcomes and timeline
        3. Key success factors and next steps
        
        Keep it professional and actionable for business decision-makers.`,
        maxTokens: 600,
        temperature: 0.4,
        userId: params.request.userId,
        operation: 'recommendation_summary'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return response.content;
    } catch (error) {
      logger.error('Summary generation failed:', error);
      return `Smart recommendation analysis completed for ${params.request.businessInfo.industry} business. ${params.campaigns.length} targeted campaigns recommended across ${[...new Set(params.campaigns.map(c => c.platform))].join(', ')} with focus on ${params.request.preferences.focusArea}. Expected ROI of ${(params.campaigns.reduce((sum, c) => sum + c.estimatedResults.roi, 0) / params.campaigns.length).toFixed(1)}x based on $${params.request.businessInfo.monthlyBudget} monthly budget. Implementation timeline spans 4-6 weeks with immediate setup, strategic launch, and optimization phases.`;
    }
  }

  private calculateOverallConfidence(
    campaigns: CampaignRecommendation[],
    context: AnalysisContext
  ): number {
    let baseConfidence = campaigns.reduce((sum, c) => sum + c.confidence, 0) / campaigns.length;
    
    // Boost confidence based on available analysis
    if (context.websiteAnalysis) baseConfidence += 0.05;
    if (context.competitorAnalysis) baseConfidence += 0.05;
    if (context.audienceSegmentation) baseConfidence += 0.05;
    if (context.performanceHistory) baseConfidence += 0.05;
    
    return Math.min(baseConfidence, 0.95); // Cap at 95%
  }

  private generateCacheKey(request: RecommendationRequest): string {
    const keyData = {
      industry: request.businessInfo.industry,
      productType: request.businessInfo.productType,
      budget: request.businessInfo.monthlyBudget,
      goals: request.businessInfo.goals.sort(),
      platforms: request.preferences.platforms.sort(),
      focusArea: request.preferences.focusArea,
      depth: request.analysisDepth
    };
    
    return `recommendations_${Buffer.from(JSON.stringify(keyData)).toString('base64').substring(0, 20)}`;
  }

  private async storeRecommendationResults(userId: string, result: RecommendationResult): Promise<void> {
    try {
      await prisma.userActivity.create({
        data: {
          userId,
          action: 'smart_recommendations',
          resource: 'recommendation_report',
          metadata: {
            campaignCount: result.campaigns.length,
            platforms: [...new Set(result.campaigns.map(c => c.platform))],
            totalBudget: result.budgetAllocation.reduce((sum, b) => sum + b.amount, 0),
            confidence: result.confidence,
            summary: result.summary.substring(0, 500),
            generatedAt: result.generatedAt.toISOString()
          }
        }
      });
    } catch (error) {
      logger.error('Failed to store recommendation results:', error);
    }
  }

  private async generateBasicRecommendations(request: RecommendationRequest): Promise<RecommendationResult> {
    const basicCampaign = this.getDefaultCampaignRecommendations(request)[0];
    
    return {
      campaigns: [basicCampaign],
      optimizations: [
        {
          type: 'creative',
          priority: 'medium',
          description: 'Test different ad creatives',
          expectedImpact: {
            metric: 'CTR',
            improvement: 0.15,
            confidence: 0.6
          },
          implementation: {
            difficulty: 'easy',
            timeRequired: '2 days',
            steps: ['Create variations', 'Set up testing']
          },
          reasoning: 'Basic creative testing for improvement'
        }
      ],
      insights: [
        {
          category: 'opportunity',
          insight: 'Limited analysis data available, recommend comprehensive analysis',
          impact: 'medium',
          actionable: true,
          recommendations: ['Conduct detailed market research', 'Implement tracking'],
          dataSource: 'Basic Analysis'
        }
      ],
      budgetAllocation: [
        {
          platform: basicCampaign.platform,
          percentage: 100,
          amount: request.businessInfo.monthlyBudget,
          reasoning: 'Single platform focus for simplicity'
        }
      ],
      timeline: await this.createImplementationTimeline([basicCampaign], request),
      riskAssessment: {
        level: 'medium',
        factors: ['Limited analysis data', 'Single platform dependency'],
        mitigation: ['Start with small budget', 'Monitor closely']
      },
      successMetrics: await this.defineSuccessMetrics(request, [basicCampaign]),
      nextSteps: {
        immediate: ['Set up basic campaign', 'Implement tracking'],
        shortTerm: ['Launch and monitor', 'Gather performance data'],
        longTerm: ['Expand analysis', 'Scale successful elements']
      },
      summary: 'Basic recommendation generated with limited analysis data. Recommend conducting comprehensive analysis for better results.',
      confidence: 0.6,
      generatedAt: new Date()
    };
  }

  private async generateRecommendationsWithLimitedData(
    request: RecommendationRequest,
    availableData: any
  ): Promise<RecommendationResult> {
    // Similar to basic recommendations but use whatever data is available
    return await this.generateBasicRecommendations(request);
  }

  public async getRecommendationHistory(userId: string, limit: number = 10): Promise<any[]> {
    try {
      const history = await prisma.userActivity.findMany({
        where: {
          userId,
          action: 'smart_recommendations'
        },
        orderBy: { createdAt: 'desc' },
        take: limit
      });

      return history.map(h => ({
        id: h.id,
        date: h.createdAt,
        campaignCount: (h.metadata as any)?.campaignCount || 0,
        platforms: (h.metadata as any)?.platforms || [],
        totalBudget: (h.metadata as any)?.totalBudget || 0,
        confidence: (h.metadata as any)?.confidence || 0,
        summary: (h.metadata as any)?.summary || 'No summary available'
      }));
    } catch (error) {
      logger.error('Failed to get recommendation history:', error);
      return [];
    }
  }

  public clearCache(): void {
    this.recommendationCache.clear();
    logger.info('Smart recommendation cache cleared');
  }
}

export {
  SmartRecommendationEngine,
  RecommendationRequest,
  RecommendationResult,
  CampaignRecommendation,
  OptimizationRecommendation,
  StrategicInsight
};
export const smartRecommendationEngine = SmartRecommendationEngine.getInstance();
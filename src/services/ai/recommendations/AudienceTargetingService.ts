import { AIServiceManager } from '../core/AIServiceManager';
import { WebsiteAnalysis } from '../../../models/ai/WebsiteAnalysis';
import { AdAccountConnection } from '../../../models/ai/AdAccountConnection';
import { AIRecommendation } from '../../../models/ai/AIRecommendation';
import { CampaignObjectiveRecommendation } from './CampaignObjectiveService';
import { logger } from '../../../utils/logger';

export interface AudienceSegment {
  id: string;
  name: string;
  description: string;
  size: 'small' | 'medium' | 'large';
  estimatedReach: number;
  demographics: {
    ageRange: string;
    gender: string[];
    income: string;
    education: string;
    location: string[];
  };
  interests: string[];
  behaviors: string[];
  customAudiences: {
    lookalike?: {
      source: string;
      similarity: number; // 1-10
    };
    retargeting?: {
      websiteVisitors: boolean;
      timeframe: string;
      actions: string[];
    };
    customerList?: {
      type: string;
      description: string;
    };
  };
  platforms: {
    platform: string;
    targeting: any;
    estimatedCPM: number;
    estimatedCTR: number;
  }[];
  priority: 'high' | 'medium' | 'low';
  confidence: number;
}

export interface AudienceStrategy {
  primary: AudienceSegment;
  secondary: AudienceSegment[];
  testing: AudienceSegment[];
  exclusions: {
    demographics: string[];
    interests: string[];
    behaviors: string[];
    customLists: string[];
  };
  sequencing: {
    phase1: string[]; // Audience IDs
    phase2: string[];
    phase3: string[];
  };
  budgetAllocation: {
    audienceId: string;
    percentage: number;
    reasoning: string;
  }[];
}

export interface AudienceTargetingRecommendation {
  websiteAnalysisId: string;
  campaignObjectiveId?: string;
  audienceStrategy: AudienceStrategy;
  segments: AudienceSegment[];
  marketInsights: {
    totalAddressableMarket: number;
    competitorAudiences: string[];
    marketTrends: string[];
    seasonalFactors: string[];
  };
  testingStrategy: {
    abTestPlan: {
      primary: string;
      variants: string[];
      metrics: string[];
      duration: string;
    }[];
    learningObjectives: string[];
    successCriteria: string[];
  };
  optimizationPlan: {
    weeklyReviews: string[];
    monthlyOptimizations: string[];
    scalingTriggers: string[];
  };
  platformSpecific: {
    platform: string;
    recommendations: string[];
    targeting: any;
  }[];
  nextSteps: string[];
  confidence: number;
  generatedAt: Date;
}

export class AudienceTargetingService {
  private aiManager: AIServiceManager;

  constructor() {
    this.aiManager = AIServiceManager.getInstance();
  }

  /**
   * Generate audience targeting recommendations
   */
  async generateAudienceRecommendations(
    websiteAnalysisId: string,
    campaignObjective: CampaignObjectiveRecommendation,
    adAccountIds: string[] = [],
    targetMarkets: string[] = ['US']
  ): Promise<AudienceTargetingRecommendation> {
    try {
      logger.info('Generating audience targeting recommendations', {
        websiteAnalysisId,
        campaignObjectiveId: campaignObjective.websiteAnalysisId,
        adAccountIds,
        targetMarkets
      });

      // Get website analysis data
      const websiteAnalysis = await WebsiteAnalysis.findByPk(websiteAnalysisId);
      if (!websiteAnalysis) {
        throw new Error('Website analysis not found');
      }

      // Get ad account audience data
      const adAccountsData = await this.getAdAccountsAudienceData(adAccountIds);

      // Build AI prompt for audience targeting
      const prompt = this.buildAudiencePrompt(
        websiteAnalysis,
        campaignObjective,
        adAccountsData,
        targetMarkets
      );

      // Get AI recommendation
      const aiResponse = await this.aiManager.generateCompletion({
        prompt,
        maxTokens: 3000,
        temperature: 0.3,
        userId: websiteAnalysis.userId
      });

      // Parse AI response
      const recommendation = this.parseAudienceResponse(
        aiResponse.content,
        websiteAnalysisId,
        campaignObjective.websiteAnalysisId
      );

      // Save recommendation to database
      await this.saveRecommendation(recommendation, websiteAnalysis.userId);

      logger.info('Audience targeting recommendations generated successfully', {
        websiteAnalysisId,
        segmentCount: recommendation.segments.length,
        confidence: recommendation.confidence
      });

      return recommendation;
    } catch (error) {
      logger.error('Error generating audience targeting recommendations', {
        error: error.message,
        websiteAnalysisId
      });
      throw error;
    }
  }

  /**
   * Get ad accounts audience data
   */
  private async getAdAccountsAudienceData(adAccountIds: string[]): Promise<any[]> {
    try {
      if (adAccountIds.length === 0) {
        return [];
      }

      const adAccounts = await AdAccountConnection.findAll({
        where: {
          id: adAccountIds
        }
      });

      return adAccounts.map(account => ({
        id: account.id,
        platform: account.platform,
        audienceData: account.audienceData || {},
        performanceData: account.performanceData || {}
      }));
    } catch (error) {
      logger.error('Error fetching ad accounts audience data', {
        error: error.message,
        adAccountIds
      });
      return [];
    }
  }

  /**
   * Build AI prompt for audience targeting
   */
  private buildAudiencePrompt(
    websiteAnalysis: any,
    campaignObjective: CampaignObjectiveRecommendation,
    adAccountsData: any[],
    targetMarkets: string[]
  ): string {
    const analysisData = websiteAnalysis.analysisData;
    
    let prompt = `As an expert audience targeting strategist, create comprehensive audience targeting recommendations for the following campaign.

## Business Context:
**Business Type:** ${analysisData.businessType}
**Industry:** ${analysisData.industry}
**Target Audience:** ${analysisData.targetAudience}
**Brand Voice:** ${analysisData.brandVoice}
**Competitive Advantages:** ${analysisData.competitiveAdvantages?.join(', ')}
**Content Themes:** ${analysisData.contentThemes?.join(', ')}

## Campaign Objective:
**Primary Goal:** ${campaignObjective.primaryObjective.primary}
**Type:** ${campaignObjective.primaryObjective.type}
**Expected Outcomes:** ${campaignObjective.primaryObjective.expectedOutcomes.join(', ')}
**Target Markets:** ${targetMarkets.join(', ')}

## Market Context:
**Industry:** ${campaignObjective.marketContext.industry}
**Competitive Position:** ${campaignObjective.marketContext.competitivePosition}
**Market Trends:** ${campaignObjective.marketContext.marketTrends.join(', ')}
`;

    if (adAccountsData.length > 0) {
      prompt += `\n## Historical Audience Data:
`;
      adAccountsData.forEach(account => {
        prompt += `- **${account.platform.toUpperCase()}**: ${JSON.stringify(account.audienceData)}\n`;
      });
    }

    prompt += `
## Task:
Create a comprehensive audience targeting strategy including:

### 1. Audience Segments (3-5 segments)
For each segment, provide:
- **ID** (unique identifier)
- **Name** (descriptive name)
- **Description** (detailed explanation)
- **Size** (small/medium/large)
- **Estimated Reach** (number of people)
- **Demographics** (age, gender, income, education, location)
- **Interests** (relevant interests)
- **Behaviors** (behavioral targeting)
- **Custom Audiences** (lookalike, retargeting, customer lists)
- **Platform Targeting** (platform-specific settings)
- **Priority** (high/medium/low)
- **Confidence** (0-100)

### 2. Audience Strategy
- **Primary Audience** (main target segment)
- **Secondary Audiences** (supporting segments)
- **Testing Audiences** (experimental segments)
- **Exclusions** (who to exclude)
- **Sequencing** (3-phase rollout plan)
- **Budget Allocation** (percentage per audience)

### 3. Market Insights
- **Total Addressable Market** (estimated size)
- **Competitor Audiences** (competitor targeting)
- **Market Trends** (relevant trends)
- **Seasonal Factors** (timing considerations)

### 4. Testing Strategy
- **A/B Test Plans** (specific tests to run)
- **Learning Objectives** (what to learn)
- **Success Criteria** (how to measure success)

### 5. Optimization Plan
- **Weekly Reviews** (what to check weekly)
- **Monthly Optimizations** (monthly improvements)
- **Scaling Triggers** (when to scale)

### 6. Platform-Specific Recommendations
For each platform (Facebook, Google, LinkedIn, TikTok):
- **Platform** (platform name)
- **Recommendations** (platform-specific advice)
- **Targeting** (platform targeting settings)

### 7. Implementation
- **Next Steps** (actionable recommendations)
- **Confidence Score** (0-100)

Format the response as valid JSON matching the AudienceTargetingRecommendation interface.

**Important Guidelines:**
- Focus on data-driven audience insights
- Consider the campaign objective type (${campaignObjective.primaryObjective.type})
- Balance reach with relevance
- Include both broad and narrow targeting options
- Provide specific platform targeting parameters
- Consider customer journey stages
- Include lookalike and retargeting opportunities`;

    return prompt;
  }

  /**
   * Parse AI response into structured audience recommendation
   */
  private parseAudienceResponse(
    aiResponse: string,
    websiteAnalysisId: string,
    campaignObjectiveId: string
  ): AudienceTargetingRecommendation {
    try {
      // Clean and parse JSON response
      const cleanedResponse = aiResponse
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const parsed = JSON.parse(cleanedResponse);

      // Validate and structure the response
      const recommendation: AudienceTargetingRecommendation = {
        websiteAnalysisId,
        campaignObjectiveId,
        audienceStrategy: parsed.audienceStrategy || this.getDefaultAudienceStrategy(),
        segments: parsed.segments || this.getDefaultSegments(),
        marketInsights: parsed.marketInsights || {
          totalAddressableMarket: 1000000,
          competitorAudiences: ['Similar businesses'],
          marketTrends: ['Digital adoption'],
          seasonalFactors: ['Standard patterns']
        },
        testingStrategy: parsed.testingStrategy || {
          abTestPlan: [{
            primary: 'Broad vs Narrow targeting',
            variants: ['Broad audience', 'Narrow audience'],
            metrics: ['CTR', 'CPA', 'Conversions'],
            duration: '2 weeks'
          }],
          learningObjectives: ['Identify best performing audience'],
          successCriteria: ['Higher CTR', 'Lower CPA']
        },
        optimizationPlan: parsed.optimizationPlan || {
          weeklyReviews: ['Performance metrics', 'Audience insights'],
          monthlyOptimizations: ['Audience expansion', 'Exclusion updates'],
          scalingTriggers: ['CPA below target', 'High conversion rate']
        },
        platformSpecific: parsed.platformSpecific || this.getDefaultPlatformRecommendations(),
        nextSteps: parsed.nextSteps || [
          'Set up primary audience segments',
          'Create lookalike audiences',
          'Implement A/B testing plan',
          'Monitor performance metrics'
        ],
        confidence: parsed.confidence || 80,
        generatedAt: new Date()
      };

      return recommendation;
    } catch (error) {
      logger.error('Error parsing audience response', { error: error.message });
      
      // Return fallback recommendation
      return this.getFallbackRecommendation(websiteAnalysisId, campaignObjectiveId);
    }
  }

  /**
   * Get default audience strategy
   */
  private getDefaultAudienceStrategy(): AudienceStrategy {
    const primarySegment = this.getDefaultSegments()[0];
    
    return {
      primary: primarySegment,
      secondary: this.getDefaultSegments().slice(1, 3),
      testing: this.getDefaultSegments().slice(3),
      exclusions: {
        demographics: ['Under 18'],
        interests: ['Competitors'],
        behaviors: ['Recent converters'],
        customLists: ['Existing customers']
      },
      sequencing: {
        phase1: [primarySegment.id],
        phase2: [primarySegment.id, 'segment_2'],
        phase3: ['segment_1', 'segment_2', 'segment_3']
      },
      budgetAllocation: [
        { audienceId: primarySegment.id, percentage: 50, reasoning: 'Primary target audience' },
        { audienceId: 'segment_2', percentage: 30, reasoning: 'Secondary audience' },
        { audienceId: 'segment_3', percentage: 20, reasoning: 'Testing audience' }
      ]
    };
  }

  /**
   * Get default audience segments
   */
  private getDefaultSegments(): AudienceSegment[] {
    return [
      {
        id: 'segment_1',
        name: 'Core Target Audience',
        description: 'Primary demographic most likely to convert',
        size: 'medium',
        estimatedReach: 500000,
        demographics: {
          ageRange: '25-45',
          gender: ['All'],
          income: 'Middle to Upper Middle',
          education: 'College+',
          location: ['United States']
        },
        interests: ['Business', 'Technology', 'Marketing'],
        behaviors: ['Online shoppers', 'Business decision makers'],
        customAudiences: {
          lookalike: {
            source: 'Website visitors',
            similarity: 3
          },
          retargeting: {
            websiteVisitors: true,
            timeframe: '30 days',
            actions: ['Page views', 'Time on site']
          }
        },
        platforms: [
          {
            platform: 'facebook',
            targeting: { detailed_targeting: ['Business', 'Marketing'] },
            estimatedCPM: 15,
            estimatedCTR: 1.5
          },
          {
            platform: 'google',
            targeting: { keywords: ['business solutions', 'marketing tools'] },
            estimatedCPM: 20,
            estimatedCTR: 2.0
          }
        ],
        priority: 'high',
        confidence: 85
      },
      {
        id: 'segment_2',
        name: 'Expansion Audience',
        description: 'Broader audience for scale and discovery',
        size: 'large',
        estimatedReach: 2000000,
        demographics: {
          ageRange: '22-55',
          gender: ['All'],
          income: 'All levels',
          education: 'High School+',
          location: ['United States', 'Canada']
        },
        interests: ['Business', 'Entrepreneurship', 'Professional development'],
        behaviors: ['Small business owners', 'Frequent online users'],
        customAudiences: {
          lookalike: {
            source: 'Customer list',
            similarity: 5
          }
        },
        platforms: [
          {
            platform: 'facebook',
            targeting: { detailed_targeting: ['Small business', 'Entrepreneurship'] },
            estimatedCPM: 12,
            estimatedCTR: 1.2
          }
        ],
        priority: 'medium',
        confidence: 75
      },
      {
        id: 'segment_3',
        name: 'Testing Audience',
        description: 'Experimental audience for learning and optimization',
        size: 'small',
        estimatedReach: 100000,
        demographics: {
          ageRange: '30-50',
          gender: ['All'],
          income: 'Upper Middle+',
          education: 'College+',
          location: ['Major US Cities']
        },
        interests: ['Innovation', 'Technology adoption', 'Business growth'],
        behaviors: ['Early adopters', 'High-value customers'],
        customAudiences: {
          retargeting: {
            websiteVisitors: true,
            timeframe: '7 days',
            actions: ['Product page views', 'Cart abandonment']
          }
        },
        platforms: [
          {
            platform: 'linkedin',
            targeting: { job_titles: ['CEO', 'Marketing Director', 'Business Owner'] },
            estimatedCPM: 35,
            estimatedCTR: 0.8
          }
        ],
        priority: 'low',
        confidence: 65
      }
    ];
  }

  /**
   * Get default platform recommendations
   */
  private getDefaultPlatformRecommendations(): any[] {
    return [
      {
        platform: 'facebook',
        recommendations: [
          'Use detailed targeting for precise audience selection',
          'Create lookalike audiences from best customers',
          'Implement retargeting campaigns for website visitors'
        ],
        targeting: {
          age_min: 25,
          age_max: 45,
          genders: [0, 1],
          geo_locations: { countries: ['US'] },
          detailed_targeting: ['Business', 'Marketing', 'Small business']
        }
      },
      {
        platform: 'google',
        recommendations: [
          'Target high-intent keywords',
          'Use in-market audiences',
          'Implement customer match lists'
        ],
        targeting: {
          keywords: ['business solutions', 'marketing tools', 'business software'],
          audiences: ['In-market: Business Services'],
          demographics: { age_ranges: ['25-34', '35-44', '45-54'] }
        }
      },
      {
        platform: 'linkedin',
        recommendations: [
          'Target by job titles and company size',
          'Use industry targeting',
          'Focus on decision-maker roles'
        ],
        targeting: {
          job_titles: ['CEO', 'Marketing Director', 'Business Owner'],
          industries: ['Marketing', 'Technology', 'Professional Services'],
          company_sizes: ['11-50', '51-200', '201-500']
        }
      }
    ];
  }

  /**
   * Get fallback recommendation when AI parsing fails
   */
  private getFallbackRecommendation(
    websiteAnalysisId: string,
    campaignObjectiveId: string
  ): AudienceTargetingRecommendation {
    return {
      websiteAnalysisId,
      campaignObjectiveId,
      audienceStrategy: this.getDefaultAudienceStrategy(),
      segments: this.getDefaultSegments(),
      marketInsights: {
        totalAddressableMarket: 1000000,
        competitorAudiences: ['Similar business audiences'],
        marketTrends: ['Digital transformation', 'Remote work growth'],
        seasonalFactors: ['Q4 budget increases', 'Summer slowdown']
      },
      testingStrategy: {
        abTestPlan: [
          {
            primary: 'Broad vs Narrow Targeting',
            variants: ['Broad interest targeting', 'Narrow behavioral targeting'],
            metrics: ['CTR', 'CPA', 'Conversion Rate'],
            duration: '2 weeks'
          },
          {
            primary: 'Lookalike vs Interest Targeting',
            variants: ['Lookalike audience', 'Interest-based audience'],
            metrics: ['Quality Score', 'ROAS'],
            duration: '3 weeks'
          }
        ],
        learningObjectives: [
          'Identify highest converting audience segments',
          'Determine optimal audience size',
          'Understand platform-specific performance'
        ],
        successCriteria: [
          'CPA below $50',
          'CTR above 1.5%',
          'Conversion rate above 2%'
        ]
      },
      optimizationPlan: {
        weeklyReviews: [
          'Audience performance metrics',
          'Reach and frequency analysis',
          'Cost efficiency review'
        ],
        monthlyOptimizations: [
          'Audience expansion based on performance',
          'Exclusion list updates',
          'Lookalike audience refresh'
        ],
        scalingTriggers: [
          'CPA 20% below target for 7 days',
          'Conversion rate above 3%',
          'ROAS above 4:1'
        ]
      },
      platformSpecific: this.getDefaultPlatformRecommendations(),
      nextSteps: [
        'Set up core audience segments across platforms',
        'Create lookalike audiences from existing customer data',
        'Implement retargeting pixels and audiences',
        'Launch A/B tests for audience validation',
        'Set up automated rules for optimization'
      ],
      confidence: 75,
      generatedAt: new Date()
    };
  }

  /**
   * Save recommendation to database
   */
  private async saveRecommendation(
    recommendation: AudienceTargetingRecommendation,
    userId: string
  ): Promise<void> {
    try {
      await AIRecommendation.create({
        userId,
        type: 'audience_targeting',
        category: 'strategy',
        priority: 'high',
        title: `Audience Targeting Strategy - ${recommendation.segments.length} segments`,
        description: `Comprehensive audience targeting with ${recommendation.audienceStrategy.primary.name} as primary segment`,
        reasoning: 'AI-generated audience targeting based on business analysis and campaign objectives',
        expectedImpact: recommendation.confidence,
        implementationSteps: recommendation.nextSteps,
        data: recommendation,
        status: 'pending',
        confidence: recommendation.confidence,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      });
    } catch (error) {
      logger.error('Error saving audience targeting recommendation', {
        error: error.message,
        userId
      });
      // Don't throw - recommendation generation succeeded
    }
  }

  /**
   * Get audience insights from existing campaigns
   */
  async getAudienceInsights(
    adAccountIds: string[],
    timeframe: string = '30d'
  ): Promise<any> {
    try {
      const insights = {
        topPerformingSegments: [],
        audienceOverlap: [],
        demographicBreakdown: {},
        interestPerformance: {},
        recommendations: []
      };

      // In a real implementation, this would fetch actual audience insights
      // from connected ad accounts
      
      return insights;
    } catch (error) {
      logger.error('Error fetching audience insights', {
        error: error.message,
        adAccountIds
      });
      return null;
    }
  }

  /**
   * Optimize audience targeting based on performance
   */
  async optimizeAudienceTargeting(
    recommendationId: string,
    performanceData: any
  ): Promise<AudienceTargetingRecommendation> {
    try {
      const existingRecommendation = await AIRecommendation.findByPk(recommendationId);
      if (!existingRecommendation) {
        throw new Error('Audience targeting recommendation not found');
      }

      const currentData = existingRecommendation.data as AudienceTargetingRecommendation;
      
      // Analyze performance and optimize segments
      const optimizedSegments = this.optimizeSegmentsBasedOnPerformance(
        currentData.segments,
        performanceData
      );

      const optimizedRecommendation: AudienceTargetingRecommendation = {
        ...currentData,
        segments: optimizedSegments,
        generatedAt: new Date()
      };

      // Save optimized recommendation
      await this.saveRecommendation(optimizedRecommendation, existingRecommendation.userId);

      return optimizedRecommendation;
    } catch (error) {
      logger.error('Error optimizing audience targeting', {
        error: error.message,
        recommendationId
      });
      throw error;
    }
  }

  /**
   * Optimize segments based on performance data
   */
  private optimizeSegmentsBasedOnPerformance(
    currentSegments: AudienceSegment[],
    performanceData: any
  ): AudienceSegment[] {
    return currentSegments.map(segment => {
      const segmentPerformance = performanceData[segment.id];
      
      if (segmentPerformance) {
        const { ctr, cpa, conversions } = segmentPerformance;
        
        // Adjust priority based on performance
        let newPriority = segment.priority;
        if (ctr > 2.0 && cpa < 30) {
          newPriority = 'high';
        } else if (ctr < 1.0 || cpa > 60) {
          newPriority = 'low';
        }
        
        return {
          ...segment,
          priority: newPriority,
          confidence: Math.min(segment.confidence + (conversions > 10 ? 10 : -5), 100)
        };
      }
      
      return segment;
    });
  }
}
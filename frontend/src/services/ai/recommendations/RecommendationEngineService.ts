import { CampaignObjectiveService, CampaignObjectiveRecommendation } from './CampaignObjectiveService';
import { BudgetOptimizationService, BudgetRecommendation } from './BudgetOptimizationService';
import { AudienceTargetingService, AudienceTargetingRecommendation } from './AudienceTargetingService';
import { WebsiteAnalysis } from '../../../models/ai/WebsiteAnalysis';
import { AIRecommendation } from '../../../models/ai/AIRecommendation';
import { logger } from '../../../utils/logger';

export interface ComprehensiveRecommendation {
  id: string;
  websiteAnalysisId: string;
  userId: string;
  campaignObjective: CampaignObjectiveRecommendation;
  budgetOptimization: BudgetRecommendation;
  audienceTargeting: AudienceTargetingRecommendation;
  implementation: {
    timeline: {
      phase: string;
      duration: string;
      tasks: string[];
      deliverables: string[];
    }[];
    prerequisites: string[];
    resources: {
      team: string[];
      tools: string[];
      budget: number;
    };
    riskMitigation: {
      risk: string;
      probability: 'low' | 'medium' | 'high';
      impact: 'low' | 'medium' | 'high';
      mitigation: string;
    }[];
  };
  expectedOutcomes: {
    timeframe: '1month' | '3months' | '6months' | '12months';
    metrics: {
      metric: string;
      baseline: number;
      target: number;
      confidence: number;
    }[];
  }[];
  monitoring: {
    kpis: string[];
    alerts: {
      condition: string;
      action: string;
    }[];
    reportingSchedule: {
      frequency: 'daily' | 'weekly' | 'monthly';
      recipients: string[];
      content: string[];
    }[];
  };
  optimization: {
    triggers: string[];
    actions: string[];
    schedule: string;
  };
  overallConfidence: number;
  generatedAt: Date;
  expiresAt: Date;
}

export interface RecommendationRequest {
  websiteAnalysisId: string;
  userId: string;
  preferences?: {
    budget?: {
      total: number;
      timeframe: 'daily' | 'weekly' | 'monthly' | 'quarterly';
    };
    platforms?: string[];
    objectives?: string[];
    targetMarkets?: string[];
    timeline?: string;
  };
  adAccountIds?: string[];
  priority?: 'speed' | 'accuracy' | 'comprehensive';
}

export class RecommendationEngineService {
  private campaignObjectiveService: CampaignObjectiveService;
  private budgetOptimizationService: BudgetOptimizationService;
  private audienceTargetingService: AudienceTargetingService;

  constructor() {
    this.campaignObjectiveService = new CampaignObjectiveService();
    this.budgetOptimizationService = new BudgetOptimizationService();
    this.audienceTargetingService = new AudienceTargetingService();
  }

  /**
   * Generate comprehensive campaign recommendations
   */
  async generateComprehensiveRecommendations(
    request: RecommendationRequest
  ): Promise<ComprehensiveRecommendation> {
    try {
      logger.info('Generating comprehensive campaign recommendations', {
        websiteAnalysisId: request.websiteAnalysisId,
        userId: request.userId,
        priority: request.priority
      });

      // Validate website analysis exists
      const websiteAnalysis = await WebsiteAnalysis.findByPk(request.websiteAnalysisId);
      if (!websiteAnalysis) {
        throw new Error('Website analysis not found');
      }

      // Generate campaign objectives
      const campaignObjective = await this.campaignObjectiveService.generateObjectiveRecommendations(
        request.websiteAnalysisId,
        request.adAccountIds?.[0],
        request.preferences
      );

      // Generate budget optimization
      const budgetOptimization = await this.budgetOptimizationService.generateBudgetRecommendations(
        request.websiteAnalysisId,
        campaignObjective,
        request.preferences?.budget?.total || campaignObjective.recommendedBudgetRange.optimal,
        request.preferences?.budget?.timeframe || 'monthly',
        request.adAccountIds || []
      );

      // Generate audience targeting
      const audienceTargeting = await this.audienceTargetingService.generateAudienceRecommendations(
        request.websiteAnalysisId,
        campaignObjective,
        request.adAccountIds || [],
        request.preferences?.targetMarkets || ['US']
      );

      // Create comprehensive recommendation
      const comprehensiveRecommendation = await this.buildComprehensiveRecommendation(
        request,
        campaignObjective,
        budgetOptimization,
        audienceTargeting
      );

      // Save comprehensive recommendation
      await this.saveComprehensiveRecommendation(comprehensiveRecommendation);

      logger.info('Comprehensive campaign recommendations generated successfully', {
        recommendationId: comprehensiveRecommendation.id,
        confidence: comprehensiveRecommendation.overallConfidence
      });

      return comprehensiveRecommendation;
    } catch (error) {
      logger.error('Error generating comprehensive recommendations', {
        error: error.message,
        request
      });
      throw error;
    }
  }

  /**
   * Build comprehensive recommendation from individual components
   */
  private async buildComprehensiveRecommendation(
    request: RecommendationRequest,
    campaignObjective: CampaignObjectiveRecommendation,
    budgetOptimization: BudgetRecommendation,
    audienceTargeting: AudienceTargetingRecommendation
  ): Promise<ComprehensiveRecommendation> {
    const recommendationId = `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Calculate overall confidence
    const overallConfidence = Math.round(
      (campaignObjective.confidence + 
       budgetOptimization.confidence + 
       audienceTargeting.confidence) / 3
    );

    // Build implementation timeline
    const timeline = this.buildImplementationTimeline(
      campaignObjective,
      budgetOptimization,
      audienceTargeting
    );

    // Build expected outcomes
    const expectedOutcomes = this.buildExpectedOutcomes(
      campaignObjective,
      budgetOptimization,
      audienceTargeting
    );

    // Build monitoring plan
    const monitoring = this.buildMonitoringPlan(
      campaignObjective,
      budgetOptimization,
      audienceTargeting
    );

    const comprehensiveRecommendation: ComprehensiveRecommendation = {
      id: recommendationId,
      websiteAnalysisId: request.websiteAnalysisId,
      userId: request.userId,
      campaignObjective,
      budgetOptimization,
      audienceTargeting,
      implementation: {
        timeline,
        prerequisites: [
          'Website tracking pixels installed',
          'Ad accounts connected and verified',
          'Creative assets prepared',
          'Landing pages optimized',
          'Conversion tracking set up'
        ],
        resources: {
          team: ['Campaign Manager', 'Creative Designer', 'Data Analyst'],
          tools: ['Ad platforms', 'Analytics tools', 'Creative software'],
          budget: budgetOptimization.budgetOptimization.totalBudget
        },
        riskMitigation: [
          {
            risk: 'Low initial performance',
            probability: 'medium',
            impact: 'medium',
            mitigation: 'Implement gradual budget scaling and A/B testing'
          },
          {
            risk: 'Audience saturation',
            probability: 'low',
            impact: 'high',
            mitigation: 'Prepare expansion audiences and lookalike segments'
          },
          {
            risk: 'Platform policy changes',
            probability: 'low',
            impact: 'medium',
            mitigation: 'Diversify across multiple platforms'
          }
        ]
      },
      expectedOutcomes,
      monitoring,
      optimization: {
        triggers: [
          'CPA exceeds target by 25%',
          'CTR drops below 1.0%',
          'ROAS falls below 2:1',
          'Audience reach saturation above 80%'
        ],
        actions: [
          'Adjust bid strategies',
          'Refresh creative assets',
          'Expand audience targeting',
          'Reallocate budget between platforms'
        ],
        schedule: 'Weekly optimization reviews with monthly strategic assessments'
      },
      overallConfidence,
      generatedAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    };

    return comprehensiveRecommendation;
  }

  /**
   * Build implementation timeline
   */
  private buildImplementationTimeline(
    campaignObjective: CampaignObjectiveRecommendation,
    budgetOptimization: BudgetRecommendation,
    audienceTargeting: AudienceTargetingRecommendation
  ): any[] {
    return [
      {
        phase: 'Setup & Launch',
        duration: '1-2 weeks',
        tasks: [
          'Set up tracking and analytics',
          'Create audience segments',
          'Develop initial creative assets',
          'Configure campaign settings',
          'Launch with conservative budgets'
        ],
        deliverables: [
          'Live campaigns across selected platforms',
          'Tracking dashboard configured',
          'Initial performance baseline'
        ]
      },
      {
        phase: 'Optimization & Learning',
        duration: '2-4 weeks',
        tasks: [
          'Monitor daily performance',
          'Conduct A/B tests',
          'Optimize audience targeting',
          'Adjust bid strategies',
          'Scale successful campaigns'
        ],
        deliverables: [
          'Performance optimization report',
          'Audience insights analysis',
          'Budget reallocation plan'
        ]
      },
      {
        phase: 'Scale & Expand',
        duration: '4-8 weeks',
        tasks: [
          'Increase budgets for top performers',
          'Expand to additional audiences',
          'Test new creative variations',
          'Explore additional platforms',
          'Implement advanced targeting'
        ],
        deliverables: [
          'Scaled campaign performance',
          'Expanded audience reach',
          'ROI improvement documentation'
        ]
      },
      {
        phase: 'Maintain & Innovate',
        duration: 'Ongoing',
        tasks: [
          'Regular performance reviews',
          'Seasonal adjustments',
          'New feature testing',
          'Competitive analysis',
          'Strategic planning'
        ],
        deliverables: [
          'Monthly performance reports',
          'Quarterly strategy reviews',
          'Annual planning recommendations'
        ]
      }
    ];
  }

  /**
   * Build expected outcomes
   */
  private buildExpectedOutcomes(
    campaignObjective: CampaignObjectiveRecommendation,
    budgetOptimization: BudgetRecommendation,
    audienceTargeting: AudienceTargetingRecommendation
  ): any[] {
    const baseMetrics = {
      impressions: 100000,
      clicks: 1500,
      conversions: 45,
      cost: budgetOptimization.budgetOptimization.totalBudget
    };

    return [
      {
        timeframe: '1month',
        metrics: [
          { metric: 'Impressions', baseline: 0, target: baseMetrics.impressions * 0.3, confidence: 85 },
          { metric: 'Clicks', baseline: 0, target: baseMetrics.clicks * 0.3, confidence: 80 },
          { metric: 'Conversions', baseline: 0, target: baseMetrics.conversions * 0.2, confidence: 75 },
          { metric: 'CPA', baseline: 0, target: 50, confidence: 70 },
          { metric: 'ROAS', baseline: 0, target: 2.5, confidence: 75 }
        ]
      },
      {
        timeframe: '3months',
        metrics: [
          { metric: 'Impressions', baseline: baseMetrics.impressions * 0.3, target: baseMetrics.impressions * 0.8, confidence: 90 },
          { metric: 'Clicks', baseline: baseMetrics.clicks * 0.3, target: baseMetrics.clicks * 0.8, confidence: 85 },
          { metric: 'Conversions', baseline: baseMetrics.conversions * 0.2, target: baseMetrics.conversions * 0.7, confidence: 80 },
          { metric: 'CPA', baseline: 50, target: 40, confidence: 80 },
          { metric: 'ROAS', baseline: 2.5, target: 3.5, confidence: 85 }
        ]
      },
      {
        timeframe: '6months',
        metrics: [
          { metric: 'Impressions', baseline: baseMetrics.impressions * 0.8, target: baseMetrics.impressions * 1.2, confidence: 85 },
          { metric: 'Clicks', baseline: baseMetrics.clicks * 0.8, target: baseMetrics.clicks * 1.2, confidence: 85 },
          { metric: 'Conversions', baseline: baseMetrics.conversions * 0.7, target: baseMetrics.conversions * 1.1, confidence: 85 },
          { metric: 'CPA', baseline: 40, target: 35, confidence: 85 },
          { metric: 'ROAS', baseline: 3.5, target: 4.0, confidence: 80 }
        ]
      },
      {
        timeframe: '12months',
        metrics: [
          { metric: 'Impressions', baseline: baseMetrics.impressions * 1.2, target: baseMetrics.impressions * 2.0, confidence: 75 },
          { metric: 'Clicks', baseline: baseMetrics.clicks * 1.2, target: baseMetrics.clicks * 2.0, confidence: 75 },
          { metric: 'Conversions', baseline: baseMetrics.conversions * 1.1, target: baseMetrics.conversions * 2.0, confidence: 80 },
          { metric: 'CPA', baseline: 35, target: 30, confidence: 75 },
          { metric: 'ROAS', baseline: 4.0, target: 5.0, confidence: 75 }
        ]
      }
    ];
  }

  /**
   * Build monitoring plan
   */
  private buildMonitoringPlan(
    campaignObjective: CampaignObjectiveRecommendation,
    budgetOptimization: BudgetRecommendation,
    audienceTargeting: AudienceTargetingRecommendation
  ): any {
    return {
      kpis: [
        'Cost Per Acquisition (CPA)',
        'Return on Ad Spend (ROAS)',
        'Click-Through Rate (CTR)',
        'Conversion Rate',
        'Cost Per Click (CPC)',
        'Impression Share',
        'Quality Score',
        'Audience Reach',
        'Frequency',
        'Budget Utilization'
      ],
      alerts: [
        {
          condition: 'CPA exceeds $60 for 3 consecutive days',
          action: 'Pause underperforming ad sets and review targeting'
        },
        {
          condition: 'ROAS drops below 2:1 for 5 consecutive days',
          action: 'Implement emergency optimization protocol'
        },
        {
          condition: 'CTR drops below 1% for 7 days',
          action: 'Refresh creative assets and test new messaging'
        },
        {
          condition: 'Daily budget utilization below 80% for 3 days',
          action: 'Increase bids or expand audience targeting'
        },
        {
          condition: 'Audience reach saturation above 90%',
          action: 'Activate expansion audiences and lookalike segments'
        }
      ],
      reportingSchedule: [
        {
          frequency: 'daily',
          recipients: ['Campaign Manager'],
          content: ['Performance summary', 'Budget pacing', 'Alert notifications']
        },
        {
          frequency: 'weekly',
          recipients: ['Marketing Team', 'Management'],
          content: ['Performance analysis', 'Optimization recommendations', 'Trend analysis']
        },
        {
          frequency: 'monthly',
          recipients: ['Stakeholders', 'Executive Team'],
          content: ['Strategic review', 'ROI analysis', 'Future planning recommendations']
        }
      ]
    };
  }

  /**
   * Save comprehensive recommendation to database
   */
  private async saveComprehensiveRecommendation(
    recommendation: ComprehensiveRecommendation
  ): Promise<void> {
    try {
      await AIRecommendation.create({
        userId: recommendation.userId,
        type: 'comprehensive_campaign',
        category: 'strategy',
        priority: 'critical',
        title: `Comprehensive Campaign Strategy - ${recommendation.campaignObjective.primaryObjective.type}`,
        description: `Complete campaign recommendation including objectives, budget optimization, and audience targeting`,
        reasoning: 'AI-generated comprehensive campaign strategy based on website analysis and business objectives',
        expectedImpact: recommendation.overallConfidence,
        implementationSteps: recommendation.implementation.timeline.flatMap(phase => phase.tasks),
        data: recommendation,
        status: 'pending',
        confidence: recommendation.overallConfidence,
        expiresAt: recommendation.expiresAt
      });
    } catch (error) {
      logger.error('Error saving comprehensive recommendation', {
        error: error.message,
        recommendationId: recommendation.id
      });
      // Don't throw - recommendation generation succeeded
    }
  }

  /**
   * Get recommendation by ID
   */
  async getRecommendation(recommendationId: string): Promise<ComprehensiveRecommendation | null> {
    try {
      const recommendation = await AIRecommendation.findOne({
        where: {
          id: recommendationId,
          type: 'comprehensive_campaign'
        }
      });

      if (!recommendation) {
        return null;
      }

      return recommendation.data as ComprehensiveRecommendation;
    } catch (error) {
      logger.error('Error fetching recommendation', {
        error: error.message,
        recommendationId
      });
      return null;
    }
  }

  /**
   * Get user recommendations with pagination
   */
  async getUserRecommendations(
    userId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ recommendations: any[], total: number, page: number, totalPages: number }> {
    try {
      const offset = (page - 1) * limit;
      
      const { count, rows } = await AIRecommendation.findAndCountAll({
        where: {
          userId,
          type: 'comprehensive_campaign'
        },
        order: [['createdAt', 'DESC']],
        limit,
        offset
      });

      return {
        recommendations: rows,
        total: count,
        page,
        totalPages: Math.ceil(count / limit)
      };
    } catch (error) {
      logger.error('Error fetching user recommendations', {
        error: error.message,
        userId
      });
      return {
        recommendations: [],
        total: 0,
        page,
        totalPages: 0
      };
    }
  }

  /**
   * Update recommendation status
   */
  async updateRecommendationStatus(
    recommendationId: string,
    status: 'pending' | 'accepted' | 'rejected' | 'implemented',
    feedback?: string
  ): Promise<void> {
    try {
      await AIRecommendation.update(
        {
          status,
          feedback,
          updatedAt: new Date()
        },
        {
          where: {
            id: recommendationId,
            type: 'comprehensive_campaign'
          }
        }
      );
    } catch (error) {
      logger.error('Error updating recommendation status', {
        error: error.message,
        recommendationId,
        status
      });
      throw error;
    }
  }

  /**
   * Generate quick recommendations (simplified version)
   */
  async generateQuickRecommendations(
    websiteAnalysisId: string,
    userId: string,
    budget: number = 2500
  ): Promise<any> {
    try {
      logger.info('Generating quick recommendations', {
        websiteAnalysisId,
        userId,
        budget
      });

      // Generate simplified recommendations with default settings
      const request: RecommendationRequest = {
        websiteAnalysisId,
        userId,
        preferences: {
          budget: {
            total: budget,
            timeframe: 'monthly'
          }
        },
        priority: 'speed'
      };

      const comprehensive = await this.generateComprehensiveRecommendations(request);
      
      // Return simplified version for quick decisions
      return {
        id: comprehensive.id,
        objective: comprehensive.campaignObjective.primaryObjective.primary,
        budget: comprehensive.budgetOptimization.budgetOptimization.totalBudget,
        platforms: comprehensive.budgetOptimization.budgetOptimization.allocations.map(a => a.platform),
        primaryAudience: comprehensive.audienceTargeting.audienceStrategy.primary.name,
        expectedROI: comprehensive.budgetOptimization.budgetOptimization.allocations[0]?.expectedROI || 3.0,
        confidence: comprehensive.overallConfidence,
        nextSteps: comprehensive.implementation.timeline[0].tasks.slice(0, 3),
        timeline: '2-4 weeks to launch'
      };
    } catch (error) {
      logger.error('Error generating quick recommendations', {
        error: error.message,
        websiteAnalysisId,
        userId
      });
      throw error;
    }
  }
}
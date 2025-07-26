import { AIServiceManager } from '../core/AIServiceManager';
import { WebsiteAnalysis } from '../../../models/ai/WebsiteAnalysis';
import { AdAccountConnection } from '../../../models/ai/AdAccountConnection';
import { AIRecommendation } from '../../../models/ai/AIRecommendation';
import { CampaignObjectiveRecommendation } from './CampaignObjectiveService';
import { logger } from '../../../utils/logger';

export interface BudgetAllocation {
  platform: 'facebook' | 'google' | 'linkedin' | 'tiktok' | 'other';
  percentage: number; // 0-100
  amount: number;
  reasoning: string;
  expectedROI: number;
  riskLevel: 'low' | 'medium' | 'high';
  timeframe: string;
}

export interface BudgetOptimization {
  totalBudget: number;
  timeframe: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  allocations: BudgetAllocation[];
  bidStrategy: {
    type: 'manual' | 'automatic' | 'target_cpa' | 'target_roas' | 'maximize_conversions';
    reasoning: string;
    parameters?: any;
  };
  scalingStrategy: {
    phase1: { budget: number; duration: string; goals: string[] };
    phase2: { budget: number; duration: string; goals: string[] };
    phase3: { budget: number; duration: string; goals: string[] };
  };
  performanceThresholds: {
    minROI: number;
    maxCPA: number;
    minCTR: number;
    pauseThresholds: any;
  };
  optimizationTriggers: {
    increaseConditions: string[];
    decreaseConditions: string[];
    pauseConditions: string[];
  };
  confidence: number;
}

export interface BudgetRecommendation {
  websiteAnalysisId: string;
  campaignObjectiveId?: string;
  adAccountIds: string[];
  budgetOptimization: BudgetOptimization;
  marketFactors: {
    seasonality: string;
    competition: string;
    trends: string[];
    opportunities: string[];
  };
  riskAssessment: {
    overall: 'low' | 'medium' | 'high';
    factors: string[];
    mitigation: string[];
  };
  expectedOutcomes: {
    shortTerm: string[];
    mediumTerm: string[];
    longTerm: string[];
  };
  monitoringPlan: {
    dailyChecks: string[];
    weeklyReviews: string[];
    monthlyOptimizations: string[];
  };
  nextSteps: string[];
  confidence: number;
  generatedAt: Date;
}

export class BudgetOptimizationService {
  private aiManager: AIServiceManager;

  constructor() {
    this.aiManager = AIServiceManager.getInstance();
  }

  /**
   * Generate budget optimization recommendations
   */
  async generateBudgetRecommendations(
    websiteAnalysisId: string,
    campaignObjective: CampaignObjectiveRecommendation,
    totalBudget: number,
    timeframe: 'daily' | 'weekly' | 'monthly' | 'quarterly' = 'monthly',
    adAccountIds: string[] = []
  ): Promise<BudgetRecommendation> {
    try {
      logger.info('Generating budget optimization recommendations', {
        websiteAnalysisId,
        totalBudget,
        timeframe,
        adAccountIds
      });

      // Get website analysis data
      const websiteAnalysis = await WebsiteAnalysis.findByPk(websiteAnalysisId);
      if (!websiteAnalysis) {
        throw new Error('Website analysis not found');
      }

      // Get ad account performance data
      const adAccountsData = await this.getAdAccountsData(adAccountIds);

      // Build AI prompt for budget optimization
      const prompt = this.buildBudgetPrompt(
        websiteAnalysis,
        campaignObjective,
        totalBudget,
        timeframe,
        adAccountsData
      );

      // Get AI recommendation
      const aiResponse = await this.aiManager.generateCompletion({
        prompt,
        maxTokens: 2500,
        temperature: 0.2,
        userId: websiteAnalysis.userId
      });

      // Parse AI response
      const recommendation = this.parseBudgetResponse(
        aiResponse.content,
        websiteAnalysisId,
        campaignObjective.websiteAnalysisId,
        adAccountIds,
        totalBudget,
        timeframe
      );

      // Save recommendation to database
      await this.saveRecommendation(recommendation, websiteAnalysis.userId);

      logger.info('Budget optimization recommendations generated successfully', {
        websiteAnalysisId,
        totalBudget,
        platformCount: recommendation.budgetOptimization.allocations.length,
        confidence: recommendation.confidence
      });

      return recommendation;
    } catch (error) {
      logger.error('Error generating budget optimization recommendations', {
        error: error.message,
        websiteAnalysisId,
        totalBudget
      });
      throw error;
    }
  }

  /**
   * Get ad accounts performance data
   */
  private async getAdAccountsData(adAccountIds: string[]): Promise<any[]> {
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
        status: account.status,
        lastSyncAt: account.lastSyncAt,
        accountInfo: account.accountInfo,
        performanceData: account.performanceData || {}
      }));
    } catch (error) {
      logger.error('Error fetching ad accounts data', {
        error: error.message,
        adAccountIds
      });
      return [];
    }
  }

  /**
   * Build AI prompt for budget optimization
   */
  private buildBudgetPrompt(
    websiteAnalysis: any,
    campaignObjective: CampaignObjectiveRecommendation,
    totalBudget: number,
    timeframe: string,
    adAccountsData: any[]
  ): string {
    const analysisData = websiteAnalysis.analysisData;
    
    let prompt = `As an expert digital marketing budget strategist, create an optimal budget allocation plan for the following campaign.

## Business Context:
**Business Type:** ${analysisData.businessType}
**Industry:** ${analysisData.industry}
**Target Audience:** ${analysisData.targetAudience}
**Competitive Advantages:** ${analysisData.competitiveAdvantages?.join(', ')}
**Marketing Opportunities:** ${analysisData.marketingOpportunities?.join(', ')}

## Campaign Objective:
**Primary Goal:** ${campaignObjective.primaryObjective.primary}
**Type:** ${campaignObjective.primaryObjective.type}
**Expected Outcomes:** ${campaignObjective.primaryObjective.expectedOutcomes.join(', ')}
**KPIs:** ${campaignObjective.primaryObjective.kpis.join(', ')}

## Budget Parameters:
**Total Budget:** $${totalBudget}
**Timeframe:** ${timeframe}
**Business Alignment Score:** ${campaignObjective.businessAlignment.score}/100
`;

    if (adAccountsData.length > 0) {
      prompt += `\n## Available Ad Platforms:
`;
      adAccountsData.forEach(account => {
        prompt += `- **${account.platform.toUpperCase()}**: Status ${account.status}, Last sync: ${account.lastSyncAt}\n`;
        if (account.performanceData) {
          prompt += `  Performance: ${JSON.stringify(account.performanceData)}\n`;
        }
      });
    } else {
      prompt += `\n## Available Platforms: Facebook, Google, LinkedIn, TikTok (no historical data)`;
    }

    prompt += `
## Task:
Create a comprehensive budget optimization plan including:

### 1. Platform Budget Allocation
For each recommended platform, provide:
- **Platform** (facebook/google/linkedin/tiktok)
- **Percentage** (0-100% of total budget)
- **Amount** (dollar amount)
- **Reasoning** (why this allocation)
- **Expected ROI** (estimated return)
- **Risk Level** (low/medium/high)
- **Timeframe** (when to expect results)

### 2. Bidding Strategy
- **Type** (manual/automatic/target_cpa/target_roas/maximize_conversions)
- **Reasoning** (why this strategy)
- **Parameters** (specific settings if applicable)

### 3. Scaling Strategy
- **Phase 1** (initial budget, duration, goals)
- **Phase 2** (scale-up budget, duration, goals)
- **Phase 3** (optimization budget, duration, goals)

### 4. Performance Thresholds
- **Minimum ROI** (threshold for success)
- **Maximum CPA** (cost per acquisition limit)
- **Minimum CTR** (click-through rate threshold)
- **Pause Conditions** (when to pause campaigns)

### 5. Optimization Triggers
- **Increase Conditions** (when to increase budget)
- **Decrease Conditions** (when to reduce budget)
- **Pause Conditions** (when to stop campaigns)

### 6. Market Analysis
- **Seasonality** (timing considerations)
- **Competition** (competitive landscape)
- **Trends** (market trends affecting budget)
- **Opportunities** (budget optimization opportunities)

### 7. Risk Assessment
- **Overall Risk** (low/medium/high)
- **Risk Factors** (potential issues)
- **Mitigation Strategies** (how to reduce risks)

### 8. Expected Outcomes
- **Short-term** (1-3 months)
- **Medium-term** (3-6 months)
- **Long-term** (6+ months)

### 9. Monitoring Plan
- **Daily Checks** (what to monitor daily)
- **Weekly Reviews** (weekly optimization tasks)
- **Monthly Optimizations** (monthly strategic reviews)

### 10. Next Steps
Actionable recommendations for implementation.

### 11. Confidence Score (0-100)
Overall confidence in the recommendations.

Format the response as valid JSON matching the BudgetRecommendation interface.`;

    return prompt;
  }

  /**
   * Parse AI response into structured budget recommendation
   */
  private parseBudgetResponse(
    aiResponse: string,
    websiteAnalysisId: string,
    campaignObjectiveId: string,
    adAccountIds: string[],
    totalBudget: number,
    timeframe: string
  ): BudgetRecommendation {
    try {
      // Clean and parse JSON response
      const cleanedResponse = aiResponse
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const parsed = JSON.parse(cleanedResponse);

      // Validate and structure the response
      const recommendation: BudgetRecommendation = {
        websiteAnalysisId,
        campaignObjectiveId,
        adAccountIds,
        budgetOptimization: {
          totalBudget,
          timeframe: timeframe as any,
          allocations: parsed.budgetOptimization?.allocations || this.getDefaultAllocations(totalBudget),
          bidStrategy: parsed.budgetOptimization?.bidStrategy || {
            type: 'automatic',
            reasoning: 'Recommended for initial campaign optimization'
          },
          scalingStrategy: parsed.budgetOptimization?.scalingStrategy || this.getDefaultScalingStrategy(totalBudget),
          performanceThresholds: parsed.budgetOptimization?.performanceThresholds || this.getDefaultThresholds(),
          optimizationTriggers: parsed.budgetOptimization?.optimizationTriggers || this.getDefaultTriggers(),
          confidence: parsed.budgetOptimization?.confidence || 80
        },
        marketFactors: parsed.marketFactors || {
          seasonality: 'Standard seasonal patterns',
          competition: 'Moderate competition expected',
          trends: ['Digital advertising growth'],
          opportunities: ['Cross-platform optimization']
        },
        riskAssessment: parsed.riskAssessment || {
          overall: 'medium',
          factors: ['Market volatility', 'Competition changes'],
          mitigation: ['Regular monitoring', 'Flexible budget allocation']
        },
        expectedOutcomes: parsed.expectedOutcomes || {
          shortTerm: ['Campaign launch', 'Initial data collection'],
          mediumTerm: ['Performance optimization', 'ROI improvement'],
          longTerm: ['Sustained growth', 'Market expansion']
        },
        monitoringPlan: parsed.monitoringPlan || {
          dailyChecks: ['Budget pacing', 'Performance metrics'],
          weeklyReviews: ['ROI analysis', 'Bid adjustments'],
          monthlyOptimizations: ['Strategy review', 'Budget reallocation']
        },
        nextSteps: parsed.nextSteps || [
          'Set up campaign tracking',
          'Implement budget allocation',
          'Launch initial campaigns',
          'Monitor performance daily'
        ],
        confidence: parsed.confidence || 80,
        generatedAt: new Date()
      };

      return recommendation;
    } catch (error) {
      logger.error('Error parsing budget response', { error: error.message });
      
      // Return fallback recommendation
      return this.getFallbackRecommendation(
        websiteAnalysisId,
        campaignObjectiveId,
        adAccountIds,
        totalBudget,
        timeframe
      );
    }
  }

  /**
   * Get default platform allocations
   */
  private getDefaultAllocations(totalBudget: number): BudgetAllocation[] {
    return [
      {
        platform: 'facebook',
        percentage: 40,
        amount: totalBudget * 0.4,
        reasoning: 'Broad reach and detailed targeting options',
        expectedROI: 3.5,
        riskLevel: 'medium',
        timeframe: '2-4 weeks for optimization'
      },
      {
        platform: 'google',
        percentage: 35,
        amount: totalBudget * 0.35,
        reasoning: 'High-intent search traffic',
        expectedROI: 4.0,
        riskLevel: 'low',
        timeframe: '1-3 weeks for results'
      },
      {
        platform: 'linkedin',
        percentage: 15,
        amount: totalBudget * 0.15,
        reasoning: 'Professional audience targeting',
        expectedROI: 2.8,
        riskLevel: 'medium',
        timeframe: '3-6 weeks for optimization'
      },
      {
        platform: 'tiktok',
        percentage: 10,
        amount: totalBudget * 0.1,
        reasoning: 'Emerging platform with growth potential',
        expectedROI: 2.5,
        riskLevel: 'high',
        timeframe: '4-8 weeks for results'
      }
    ];
  }

  /**
   * Get default scaling strategy
   */
  private getDefaultScalingStrategy(totalBudget: number): any {
    return {
      phase1: {
        budget: totalBudget * 0.3,
        duration: '2-4 weeks',
        goals: ['Establish baseline', 'Gather performance data', 'Optimize targeting']
      },
      phase2: {
        budget: totalBudget * 0.5,
        duration: '4-8 weeks',
        goals: ['Scale successful campaigns', 'Expand audience', 'Improve ROI']
      },
      phase3: {
        budget: totalBudget * 0.2,
        duration: 'Ongoing',
        goals: ['Maintain performance', 'Test new strategies', 'Long-term optimization']
      }
    };
  }

  /**
   * Get default performance thresholds
   */
  private getDefaultThresholds(): any {
    return {
      minROI: 2.0,
      maxCPA: 50,
      minCTR: 1.0,
      pauseThresholds: {
        roi: 1.0,
        cpa: 100,
        ctr: 0.5
      }
    };
  }

  /**
   * Get default optimization triggers
   */
  private getDefaultTriggers(): any {
    return {
      increaseConditions: [
        'ROI > 3.0 for 3 consecutive days',
        'CPA < target by 20%',
        'CTR > 2.0%'
      ],
      decreaseConditions: [
        'ROI < 2.0 for 5 consecutive days',
        'CPA > target by 30%',
        'CTR < 0.8%'
      ],
      pauseConditions: [
        'ROI < 1.0 for 7 consecutive days',
        'CPA > target by 50%',
        'CTR < 0.5%'
      ]
    };
  }

  /**
   * Get fallback recommendation when AI parsing fails
   */
  private getFallbackRecommendation(
    websiteAnalysisId: string,
    campaignObjectiveId: string,
    adAccountIds: string[],
    totalBudget: number,
    timeframe: string
  ): BudgetRecommendation {
    return {
      websiteAnalysisId,
      campaignObjectiveId,
      adAccountIds,
      budgetOptimization: {
        totalBudget,
        timeframe: timeframe as any,
        allocations: this.getDefaultAllocations(totalBudget),
        bidStrategy: {
          type: 'automatic',
          reasoning: 'Conservative approach for initial campaigns'
        },
        scalingStrategy: this.getDefaultScalingStrategy(totalBudget),
        performanceThresholds: this.getDefaultThresholds(),
        optimizationTriggers: this.getDefaultTriggers(),
        confidence: 70
      },
      marketFactors: {
        seasonality: 'Standard patterns expected',
        competition: 'Moderate competition',
        trends: ['Digital growth', 'Mobile-first approach'],
        opportunities: ['Multi-platform synergy', 'Data-driven optimization']
      },
      riskAssessment: {
        overall: 'medium',
        factors: ['Market uncertainty', 'Platform changes', 'Competition'],
        mitigation: ['Regular monitoring', 'Flexible allocation', 'Performance tracking']
      },
      expectedOutcomes: {
        shortTerm: ['Campaign setup', 'Initial performance data'],
        mediumTerm: ['Optimization results', 'ROI improvement'],
        longTerm: ['Sustained growth', 'Market presence']
      },
      monitoringPlan: {
        dailyChecks: ['Budget pacing', 'Key metrics', 'Alert monitoring'],
        weeklyReviews: ['Performance analysis', 'Optimization opportunities'],
        monthlyOptimizations: ['Strategy review', 'Budget reallocation', 'Goal assessment']
      },
      nextSteps: [
        'Implement budget allocation across platforms',
        'Set up performance tracking and alerts',
        'Launch campaigns with conservative bids',
        'Monitor daily performance and adjust as needed'
      ],
      confidence: 70,
      generatedAt: new Date()
    };
  }

  /**
   * Save recommendation to database
   */
  private async saveRecommendation(
    recommendation: BudgetRecommendation,
    userId: string
  ): Promise<void> {
    try {
      await AIRecommendation.create({
        userId,
        type: 'budget_optimization',
        category: 'strategy',
        priority: 'high',
        title: `Budget Optimization - $${recommendation.budgetOptimization.totalBudget} ${recommendation.budgetOptimization.timeframe}`,
        description: `Optimized budget allocation across ${recommendation.budgetOptimization.allocations.length} platforms`,
        reasoning: 'AI-generated budget optimization based on campaign objectives and market analysis',
        expectedImpact: recommendation.confidence,
        implementationSteps: recommendation.nextSteps,
        data: recommendation,
        status: 'pending',
        confidence: recommendation.confidence,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      });
    } catch (error) {
      logger.error('Error saving budget optimization recommendation', {
        error: error.message,
        userId
      });
      // Don't throw - recommendation generation succeeded
    }
  }

  /**
   * Optimize existing budget allocation based on performance data
   */
  async optimizeExistingBudget(
    recommendationId: string,
    performanceData: any
  ): Promise<BudgetRecommendation> {
    try {
      const existingRecommendation = await AIRecommendation.findByPk(recommendationId);
      if (!existingRecommendation) {
        throw new Error('Budget recommendation not found');
      }

      const currentData = existingRecommendation.data as BudgetRecommendation;
      
      // Analyze performance and suggest optimizations
      const optimizedAllocations = this.optimizeAllocationsBasedOnPerformance(
        currentData.budgetOptimization.allocations,
        performanceData
      );

      const optimizedRecommendation: BudgetRecommendation = {
        ...currentData,
        budgetOptimization: {
          ...currentData.budgetOptimization,
          allocations: optimizedAllocations
        },
        generatedAt: new Date()
      };

      // Save optimized recommendation
      await this.saveRecommendation(optimizedRecommendation, existingRecommendation.userId);

      return optimizedRecommendation;
    } catch (error) {
      logger.error('Error optimizing existing budget', {
        error: error.message,
        recommendationId
      });
      throw error;
    }
  }

  /**
   * Optimize allocations based on performance data
   */
  private optimizeAllocationsBasedOnPerformance(
    currentAllocations: BudgetAllocation[],
    performanceData: any
  ): BudgetAllocation[] {
    // Simple optimization logic - in production, this would be more sophisticated
    return currentAllocations.map(allocation => {
      const platformPerformance = performanceData[allocation.platform];
      
      if (platformPerformance) {
        const roi = platformPerformance.roi || allocation.expectedROI;
        const adjustmentFactor = roi > allocation.expectedROI ? 1.1 : 0.9;
        
        return {
          ...allocation,
          percentage: Math.min(Math.max(allocation.percentage * adjustmentFactor, 5), 60),
          expectedROI: roi,
          reasoning: `Adjusted based on actual ROI of ${roi}`
        };
      }
      
      return allocation;
    });
  }
}
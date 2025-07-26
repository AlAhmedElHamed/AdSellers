import { AIServiceManager } from '../core/AIServiceManager';
import { WebsiteAnalysis } from '../../../models/ai/WebsiteAnalysis';
import { AdAccountConnection } from '../../../models/ai/AdAccountConnection';
import { AIRecommendation } from '../../../models/ai/AIRecommendation';
import { logger } from '../../../utils/logger';

export interface CampaignObjective {
  type: 'awareness' | 'consideration' | 'conversion' | 'retention' | 'advocacy';
  primary: string;
  secondary?: string;
  description: string;
  reasoning: string;
  expectedOutcomes: string[];
  kpis: string[];
  timeframe: {
    short: string; // 1-3 months
    medium: string; // 3-6 months
    long: string; // 6+ months
  };
  confidence: number; // 0-100
}

export interface CampaignObjectiveRecommendation {
  websiteAnalysisId: string;
  adAccountId?: string;
  objectives: CampaignObjective[];
  primaryObjective: CampaignObjective;
  businessAlignment: {
    score: number; // 0-100
    factors: string[];
    risks: string[];
    opportunities: string[];
  };
  marketContext: {
    industry: string;
    competitivePosition: string;
    marketTrends: string[];
    seasonality?: string;
  };
  recommendedBudgetRange: {
    min: number;
    max: number;
    optimal: number;
    reasoning: string;
  };
  nextSteps: string[];
  confidence: number;
  generatedAt: Date;
}

export class CampaignObjectiveService {
  private aiManager: AIServiceManager;

  constructor() {
    this.aiManager = AIServiceManager.getInstance();
  }

  /**
   * Generate campaign objective recommendations based on website analysis
   */
  async generateObjectiveRecommendations(
    websiteAnalysisId: string,
    adAccountId?: string,
    userPreferences?: any
  ): Promise<CampaignObjectiveRecommendation> {
    try {
      logger.info('Generating campaign objective recommendations', {
        websiteAnalysisId,
        adAccountId
      });

      // Get website analysis data
      const websiteAnalysis = await WebsiteAnalysis.findByPk(websiteAnalysisId);
      if (!websiteAnalysis) {
        throw new Error('Website analysis not found');
      }

      // Get ad account data if provided
      let adAccountData = null;
      if (adAccountId) {
        adAccountData = await AdAccountConnection.findByPk(adAccountId);
      }

      // Build AI prompt for objective generation
      const prompt = this.buildObjectivePrompt(
        websiteAnalysis,
        adAccountData,
        userPreferences
      );

      // Get AI recommendation
      const aiResponse = await this.aiManager.generateCompletion({
        prompt,
        maxTokens: 2000,
        temperature: 0.3,
        userId: websiteAnalysis.userId
      });

      // Parse AI response
      const recommendation = this.parseObjectiveResponse(
        aiResponse.content,
        websiteAnalysisId,
        adAccountId
      );

      // Save recommendation to database
      await this.saveRecommendation(recommendation, websiteAnalysis.userId);

      logger.info('Campaign objective recommendations generated successfully', {
        websiteAnalysisId,
        objectiveCount: recommendation.objectives.length,
        confidence: recommendation.confidence
      });

      return recommendation;
    } catch (error) {
      logger.error('Error generating campaign objective recommendations', {
        error: error.message,
        websiteAnalysisId,
        adAccountId
      });
      throw error;
    }
  }

  /**
   * Build AI prompt for campaign objective generation
   */
  private buildObjectivePrompt(
    websiteAnalysis: any,
    adAccountData: any,
    userPreferences: any
  ): string {
    const analysisData = websiteAnalysis.analysisData;
    
    let prompt = `As an expert digital marketing strategist, analyze the following business and generate intelligent campaign objective recommendations.

## Business Analysis:
**Business Type:** ${analysisData.businessType}
**Industry:** ${analysisData.industry}
**Target Audience:** ${analysisData.targetAudience}
**Brand Voice:** ${analysisData.brandVoice}
**Competitive Advantages:** ${analysisData.competitiveAdvantages?.join(', ')}
**Marketing Opportunities:** ${analysisData.marketingOpportunities?.join(', ')}
**Content Themes:** ${analysisData.contentThemes?.join(', ')}
**Recommended Budget:** $${analysisData.recommendedBudget}
`;

    if (adAccountData) {
      prompt += `\n## Historical Performance Data:
**Platform:** ${adAccountData.platform}
**Account Status:** ${adAccountData.status}
**Last Sync:** ${adAccountData.lastSyncAt}
**Performance Metrics:** Available for analysis
`;
    }

    if (userPreferences) {
      prompt += `\n## User Preferences:
${JSON.stringify(userPreferences, null, 2)}
`;
    }

    prompt += `
## Task:
Generate 3-5 campaign objective recommendations ranked by priority. For each objective, provide:

1. **Type** (awareness/consideration/conversion/retention/advocacy)
2. **Primary Goal** (specific, measurable)
3. **Secondary Goal** (if applicable)
4. **Description** (detailed explanation)
5. **Reasoning** (why this objective fits the business)
6. **Expected Outcomes** (specific results)
7. **Key Performance Indicators** (measurable metrics)
8. **Timeframe Goals** (short/medium/long term)
9. **Confidence Score** (0-100)

Also provide:
- **Business Alignment Analysis** (score, factors, risks, opportunities)
- **Market Context** (industry position, trends, seasonality)
- **Budget Recommendations** (min/max/optimal with reasoning)
- **Next Steps** (actionable recommendations)
- **Overall Confidence** (0-100)

Format the response as valid JSON matching the CampaignObjectiveRecommendation interface.`;

    return prompt;
  }

  /**
   * Parse AI response into structured recommendation
   */
  private parseObjectiveResponse(
    aiResponse: string,
    websiteAnalysisId: string,
    adAccountId?: string
  ): CampaignObjectiveRecommendation {
    try {
      // Clean and parse JSON response
      const cleanedResponse = aiResponse
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const parsed = JSON.parse(cleanedResponse);

      // Validate and structure the response
      const recommendation: CampaignObjectiveRecommendation = {
        websiteAnalysisId,
        adAccountId,
        objectives: parsed.objectives || [],
        primaryObjective: parsed.primaryObjective || parsed.objectives?.[0],
        businessAlignment: parsed.businessAlignment || {
          score: 75,
          factors: ['Business analysis alignment'],
          risks: ['Market uncertainty'],
          opportunities: ['Digital growth potential']
        },
        marketContext: parsed.marketContext || {
          industry: 'General',
          competitivePosition: 'Emerging',
          marketTrends: ['Digital transformation']
        },
        recommendedBudgetRange: parsed.recommendedBudgetRange || {
          min: 1000,
          max: 5000,
          optimal: 2500,
          reasoning: 'Based on business size and objectives'
        },
        nextSteps: parsed.nextSteps || ['Define target audience', 'Create campaign content'],
        confidence: parsed.confidence || 80,
        generatedAt: new Date()
      };

      return recommendation;
    } catch (error) {
      logger.error('Error parsing objective response', { error: error.message });
      
      // Return fallback recommendation
      return this.getFallbackRecommendation(websiteAnalysisId, adAccountId);
    }
  }

  /**
   * Get fallback recommendation when AI parsing fails
   */
  private getFallbackRecommendation(
    websiteAnalysisId: string,
    adAccountId?: string
  ): CampaignObjectiveRecommendation {
    const fallbackObjective: CampaignObjective = {
      type: 'awareness',
      primary: 'Increase brand awareness and reach',
      description: 'Build brand recognition and expand market presence',
      reasoning: 'Foundational objective for business growth',
      expectedOutcomes: ['Increased brand recognition', 'Expanded audience reach'],
      kpis: ['Impressions', 'Reach', 'Brand awareness lift'],
      timeframe: {
        short: 'Establish baseline metrics',
        medium: 'Achieve 25% awareness increase',
        long: 'Become recognized brand in market'
      },
      confidence: 70
    };

    return {
      websiteAnalysisId,
      adAccountId,
      objectives: [fallbackObjective],
      primaryObjective: fallbackObjective,
      businessAlignment: {
        score: 70,
        factors: ['General business growth alignment'],
        risks: ['Limited market data'],
        opportunities: ['Digital marketing potential']
      },
      marketContext: {
        industry: 'General',
        competitivePosition: 'Emerging',
        marketTrends: ['Digital transformation', 'Online presence growth']
      },
      recommendedBudgetRange: {
        min: 1000,
        max: 5000,
        optimal: 2500,
        reasoning: 'Conservative budget for initial campaign testing'
      },
      nextSteps: [
        'Define specific target audience segments',
        'Create compelling brand messaging',
        'Develop content strategy',
        'Set up tracking and analytics'
      ],
      confidence: 70,
      generatedAt: new Date()
    };
  }

  /**
   * Save recommendation to database
   */
  private async saveRecommendation(
    recommendation: CampaignObjectiveRecommendation,
    userId: string
  ): Promise<void> {
    try {
      await AIRecommendation.create({
        userId,
        type: 'campaign_objective',
        category: 'strategy',
        priority: 'high',
        title: `Campaign Objectives for ${recommendation.primaryObjective.type}`,
        description: recommendation.primaryObjective.description,
        reasoning: recommendation.primaryObjective.reasoning,
        expectedImpact: recommendation.businessAlignment.score,
        implementationSteps: recommendation.nextSteps,
        data: recommendation,
        status: 'pending',
        confidence: recommendation.confidence,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      });
    } catch (error) {
      logger.error('Error saving campaign objective recommendation', {
        error: error.message,
        userId
      });
      // Don't throw - recommendation generation succeeded
    }
  }

  /**
   * Get historical recommendations for a user
   */
  async getRecommendationHistory(
    userId: string,
    limit: number = 10
  ): Promise<any[]> {
    try {
      const recommendations = await AIRecommendation.findAll({
        where: {
          userId,
          type: 'campaign_objective'
        },
        order: [['createdAt', 'DESC']],
        limit
      });

      return recommendations;
    } catch (error) {
      logger.error('Error fetching recommendation history', {
        error: error.message,
        userId
      });
      return [];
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
          where: { id: recommendationId }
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
}
import { AIServiceManager } from '../core/AIServiceManager';
import { WebsiteAnalysis } from '../../../models/ai/WebsiteAnalysis';
import { AdAccountConnection } from '../../../models/ai/AdAccountConnection';
import { AIRecommendation } from '../../../models/ai/AIRecommendation';
import { logger } from '../../../utils/logger';
import { CampaignObjectiveRecommendation } from './CampaignObjectiveService';
import { AudienceTargetingRecommendation } from './AudienceTargetingService';

export interface ConversionFunnel {
  stage: 'awareness' | 'interest' | 'consideration' | 'intent' | 'purchase' | 'retention';
  name: string;
  description: string;
  expectedRate: number;
  optimizationTactics: string[];
  benchmarkRange: {
    low: number;
    average: number;
    high: number;
  };
  factors: {
    factor: string;
    impact: 'positive' | 'negative' | 'neutral';
    weight: number;
    description: string;
  }[];
}

export interface ConversionPrediction {
  timeframe: '7days' | '30days' | '90days' | '180days' | '365days';
  totalConversions: number;
  conversionRate: number;
  costPerConversion: number;
  revenuePerConversion: number;
  totalRevenue: number;
  confidence: number;
  factors: {
    factor: string;
    contribution: number;
    reasoning: string;
  }[];
  scenarios: {
    scenario: 'conservative' | 'realistic' | 'optimistic';
    conversions: number;
    rate: number;
    revenue: number;
    probability: number;
  }[];
}

export interface ConversionOptimization {
  currentPerformance: {
    rate: number;
    cost: number;
    volume: number;
    quality: number;
  };
  optimizationOpportunities: {
    area: string;
    currentValue: number;
    targetValue: number;
    impact: number;
    effort: 'low' | 'medium' | 'high';
    timeline: string;
    tactics: string[];
    expectedLift: number;
  }[];
  prioritizedActions: {
    priority: number;
    action: string;
    impact: number;
    effort: number;
    roi: number;
    timeline: string;
    dependencies: string[];
  }[];
  testing: {
    hypothesis: string;
    testType: 'A/B' | 'multivariate' | 'holdout';
    duration: string;
    successMetrics: string[];
    implementation: string[];
  }[];
}

export interface ConversionPredictionRecommendation {
  id: string;
  websiteAnalysisId: string;
  userId: string;
  conversionFunnel: ConversionFunnel[];
  predictions: ConversionPrediction[];
  optimization: ConversionOptimization;
  implementation: {
    quickWins: string[];
    mediumTermGoals: string[];
    longTermStrategy: string[];
    resources: {
      technical: string[];
      marketing: string[];
      analytics: string[];
    };
    timeline: {
      phase: string;
      duration: string;
      milestones: string[];
    }[];
  };
  monitoring: {
    metrics: string[];
    frequency: string;
    alerts: {
      condition: string;
      action: string;
    }[];
  };
  confidence: number;
  generatedAt: Date;
  validUntil: Date;
}

export class ConversionPredictionService {
  private aiServiceManager: AIServiceManager;

  constructor() {
    this.aiServiceManager = AIServiceManager.getInstance();
  }

  /**
   * Generate conversion predictions and optimization recommendations
   */
  async generateConversionPredictions(
    websiteAnalysisId: string,
    campaignObjective?: CampaignObjectiveRecommendation,
    audienceTargeting?: AudienceTargetingRecommendation,
    adAccountIds: string[] = [],
    budget: number = 2500
  ): Promise<ConversionPredictionRecommendation> {
    try {
      logger.info('Generating conversion predictions', {
        websiteAnalysisId,
        budget,
        adAccountIds: adAccountIds.length
      });

      // Get website analysis
      const websiteAnalysis = await WebsiteAnalysis.findByPk(websiteAnalysisId);
      if (!websiteAnalysis) {
        throw new Error('Website analysis not found');
      }

      // Get historical ad account data
      const historicalData = await this.getHistoricalConversionData(adAccountIds);

      // Build AI prompt
      const prompt = this.buildConversionPredictionPrompt(
        websiteAnalysis,
        campaignObjective,
        audienceTargeting,
        historicalData,
        budget
      );

      // Get AI prediction
      const aiResponse = await this.aiServiceManager.generateResponse(prompt, {
        maxTokens: 4000,
        temperature: 0.3
      });

      // Parse AI response
      const prediction = this.parseConversionPredictionResponse(aiResponse);

      // Create recommendation object
      const recommendation: ConversionPredictionRecommendation = {
        id: `conv_pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        websiteAnalysisId,
        userId: websiteAnalysis.userId,
        ...prediction,
        generatedAt: new Date(),
        validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days
      };

      // Save recommendation
      await this.saveConversionPrediction(recommendation);

      logger.info('Conversion predictions generated successfully', {
        recommendationId: recommendation.id,
        confidence: recommendation.confidence
      });

      return recommendation;
    } catch (error) {
      logger.error('Error generating conversion predictions', {
        error: error.message,
        websiteAnalysisId
      });
      throw error;
    }
  }

  /**
   * Build AI prompt for conversion prediction
   */
  private buildConversionPredictionPrompt(
    websiteAnalysis: any,
    campaignObjective?: CampaignObjectiveRecommendation,
    audienceTargeting?: AudienceTargetingRecommendation,
    historicalData: any,
    budget: number
  ): string {
    return `
As an expert conversion optimization and predictive analytics specialist, analyze the following business and campaign data to generate comprehensive conversion predictions and optimization recommendations.

## WEBSITE ANALYSIS
**Business Type:** ${websiteAnalysis.businessType}
**Industry:** ${websiteAnalysis.industry}
**Target Audience:** ${websiteAnalysis.targetAudience}
**Value Proposition:** ${websiteAnalysis.valueProposition}
**Competitive Advantages:** ${websiteAnalysis.competitiveAdvantages?.join(', ') || 'Not specified'}
**Current Conversion Elements:** ${websiteAnalysis.conversionElements?.join(', ') || 'Not analyzed'}
**Website Performance:** ${JSON.stringify(websiteAnalysis.technicalAnalysis || {})}

## CAMPAIGN CONTEXT
**Budget:** $${budget.toLocaleString()}
**Primary Objective:** ${campaignObjective?.primaryObjective?.type || 'Not specified'}
**Target Platforms:** ${campaignObjective?.recommendedPlatforms?.join(', ') || 'Not specified'}
**Primary Audience:** ${audienceTargeting?.audienceStrategy?.primary?.name || 'Not specified'}
**Audience Size:** ${audienceTargeting?.audienceStrategy?.primary?.estimatedSize || 'Not specified'}

## HISTORICAL DATA
${historicalData ? JSON.stringify(historicalData, null, 2) : 'No historical data available'}

## ANALYSIS REQUIREMENTS

Generate a comprehensive conversion prediction and optimization analysis with the following structure:

### 1. CONVERSION FUNNEL ANALYSIS
For each funnel stage (awareness, interest, consideration, intent, purchase, retention):
- Expected conversion rates based on industry benchmarks and business type
- Key optimization tactics for each stage
- Benchmark ranges (low, average, high performance)
- Critical success factors and their impact weights

### 2. CONVERSION PREDICTIONS
For timeframes: 7 days, 30 days, 90 days, 180 days, 365 days:
- Total predicted conversions
- Conversion rate percentage
- Cost per conversion
- Revenue per conversion (estimate based on business type)
- Total revenue projection
- Confidence level (0-100)
- Key contributing factors
- Conservative, realistic, and optimistic scenarios

### 3. OPTIMIZATION OPPORTUNITIES
- Current performance baseline estimates
- Specific optimization areas with impact potential
- Prioritized action items with ROI estimates
- A/B testing recommendations
- Technical and marketing improvements

### 4. IMPLEMENTATION STRATEGY
- Quick wins (0-30 days)
- Medium-term goals (1-6 months)
- Long-term strategy (6+ months)
- Required resources and timeline
- Success monitoring framework

## OUTPUT FORMAT
Provide your analysis in valid JSON format with the following structure:

\`\`\`json
{
  "conversionFunnel": [
    {
      "stage": "awareness",
      "name": "Traffic Generation",
      "description": "...",
      "expectedRate": 0.15,
      "optimizationTactics": [...],
      "benchmarkRange": { "low": 0.10, "average": 0.15, "high": 0.25 },
      "factors": [
        {
          "factor": "Ad relevance",
          "impact": "positive",
          "weight": 0.8,
          "description": "..."
        }
      ]
    }
  ],
  "predictions": [
    {
      "timeframe": "30days",
      "totalConversions": 45,
      "conversionRate": 0.03,
      "costPerConversion": 55.56,
      "revenuePerConversion": 150,
      "totalRevenue": 6750,
      "confidence": 85,
      "factors": [...],
      "scenarios": [...]
    }
  ],
  "optimization": {
    "currentPerformance": {...},
    "optimizationOpportunities": [...],
    "prioritizedActions": [...],
    "testing": [...]
  },
  "implementation": {
    "quickWins": [...],
    "mediumTermGoals": [...],
    "longTermStrategy": [...],
    "resources": {...},
    "timeline": [...]
  },
  "monitoring": {
    "metrics": [...],
    "frequency": "weekly",
    "alerts": [...]
  },
  "confidence": 85
}
\`\`\`

## GUIDELINES
- Base predictions on industry benchmarks and business type
- Consider seasonal factors and market conditions
- Account for learning curve in new campaigns
- Provide realistic but optimistic projections
- Include specific, actionable recommendations
- Ensure all numbers are mathematically consistent
- Focus on measurable, trackable metrics
- Consider budget constraints in recommendations
`;
  }

  /**
   * Parse AI response for conversion predictions
   */
  private parseConversionPredictionResponse(aiResponse: string): Omit<ConversionPredictionRecommendation, 'id' | 'websiteAnalysisId' | 'userId' | 'generatedAt' | 'validUntil'> {
    try {
      // Extract JSON from response
      const jsonMatch = aiResponse.match(/```json\s*([\s\S]*?)\s*```/);
      if (!jsonMatch) {
        throw new Error('No JSON found in AI response');
      }

      const parsedData = JSON.parse(jsonMatch[1]);

      // Validate required fields
      if (!parsedData.conversionFunnel || !parsedData.predictions || !parsedData.optimization) {
        throw new Error('Missing required fields in AI response');
      }

      return {
        conversionFunnel: parsedData.conversionFunnel,
        predictions: parsedData.predictions,
        optimization: parsedData.optimization,
        implementation: parsedData.implementation || {
          quickWins: ['Optimize landing page headlines', 'Add trust signals', 'Improve call-to-action buttons'],
          mediumTermGoals: ['Implement A/B testing framework', 'Enhance user experience', 'Develop retargeting campaigns'],
          longTermStrategy: ['Build comprehensive analytics', 'Develop predictive models', 'Create personalization engine'],
          resources: {
            technical: ['Web developer', 'Analytics specialist'],
            marketing: ['Conversion optimizer', 'Content creator'],
            analytics: ['Data analyst', 'Testing coordinator']
          },
          timeline: [
            {
              phase: 'Quick Wins',
              duration: '2-4 weeks',
              milestones: ['Landing page optimization', 'Basic tracking setup']
            },
            {
              phase: 'Systematic Optimization',
              duration: '2-6 months',
              milestones: ['A/B testing program', 'Conversion funnel optimization']
            }
          ]
        },
        monitoring: parsedData.monitoring || {
          metrics: ['Conversion Rate', 'Cost Per Conversion', 'Revenue Per Visitor', 'Funnel Drop-off Rates'],
          frequency: 'weekly',
          alerts: [
            {
              condition: 'Conversion rate drops below 2%',
              action: 'Review landing page performance and traffic quality'
            }
          ]
        },
        confidence: Math.min(Math.max(parsedData.confidence || 75, 0), 100)
      };
    } catch (error) {
      logger.error('Error parsing conversion prediction response', {
        error: error.message,
        response: aiResponse.substring(0, 500)
      });

      // Return fallback prediction
      return this.getFallbackConversionPrediction();
    }
  }

  /**
   * Get fallback conversion prediction
   */
  private getFallbackConversionPrediction(): Omit<ConversionPredictionRecommendation, 'id' | 'websiteAnalysisId' | 'userId' | 'generatedAt' | 'validUntil'> {
    return {
      conversionFunnel: [
        {
          stage: 'awareness',
          name: 'Traffic Generation',
          description: 'Attracting potential customers to the website',
          expectedRate: 0.15,
          optimizationTactics: ['Improve ad targeting', 'Enhance ad creative', 'Optimize keywords'],
          benchmarkRange: { low: 0.10, average: 0.15, high: 0.25 },
          factors: [
            {
              factor: 'Ad relevance',
              impact: 'positive',
              weight: 0.8,
              description: 'How well ads match user intent'
            }
          ]
        },
        {
          stage: 'interest',
          name: 'Engagement',
          description: 'Capturing visitor interest on the website',
          expectedRate: 0.25,
          optimizationTactics: ['Improve page load speed', 'Enhance content quality', 'Add interactive elements'],
          benchmarkRange: { low: 0.15, average: 0.25, high: 0.40 },
          factors: [
            {
              factor: 'Page experience',
              impact: 'positive',
              weight: 0.9,
              description: 'Overall user experience on landing pages'
            }
          ]
        },
        {
          stage: 'consideration',
          name: 'Evaluation',
          description: 'Visitors evaluating the offering',
          expectedRate: 0.35,
          optimizationTactics: ['Add social proof', 'Provide detailed information', 'Address objections'],
          benchmarkRange: { low: 0.25, average: 0.35, high: 0.50 },
          factors: [
            {
              factor: 'Trust signals',
              impact: 'positive',
              weight: 0.85,
              description: 'Reviews, testimonials, and credibility indicators'
            }
          ]
        },
        {
          stage: 'intent',
          name: 'Purchase Intent',
          description: 'Visitors showing clear purchase intent',
          expectedRate: 0.60,
          optimizationTactics: ['Simplify checkout', 'Reduce friction', 'Offer incentives'],
          benchmarkRange: { low: 0.45, average: 0.60, high: 0.80 },
          factors: [
            {
              factor: 'Checkout process',
              impact: 'positive',
              weight: 0.95,
              description: 'Ease and simplicity of the conversion process'
            }
          ]
        },
        {
          stage: 'purchase',
          name: 'Conversion',
          description: 'Completing the desired action',
          expectedRate: 0.75,
          optimizationTactics: ['Remove barriers', 'Optimize forms', 'Provide support'],
          benchmarkRange: { low: 0.60, average: 0.75, high: 0.90 },
          factors: [
            {
              factor: 'Technical performance',
              impact: 'positive',
              weight: 0.9,
              description: 'Website speed and functionality'
            }
          ]
        }
      ],
      predictions: [
        {
          timeframe: '30days',
          totalConversions: 45,
          conversionRate: 0.03,
          costPerConversion: 55.56,
          revenuePerConversion: 150,
          totalRevenue: 6750,
          confidence: 75,
          factors: [
            {
              factor: 'Industry benchmarks',
              contribution: 0.4,
              reasoning: 'Based on typical performance in this industry'
            },
            {
              factor: 'Budget allocation',
              contribution: 0.3,
              reasoning: 'Budget size allows for adequate testing and optimization'
            },
            {
              factor: 'Market conditions',
              contribution: 0.3,
              reasoning: 'Current market conditions are favorable'
            }
          ],
          scenarios: [
            {
              scenario: 'conservative',
              conversions: 30,
              rate: 0.02,
              revenue: 4500,
              probability: 0.3
            },
            {
              scenario: 'realistic',
              conversions: 45,
              rate: 0.03,
              revenue: 6750,
              probability: 0.5
            },
            {
              scenario: 'optimistic',
              conversions: 65,
              rate: 0.043,
              revenue: 9750,
              probability: 0.2
            }
          ]
        }
      ],
      optimization: {
        currentPerformance: {
          rate: 0.025,
          cost: 60,
          volume: 1500,
          quality: 0.7
        },
        optimizationOpportunities: [
          {
            area: 'Landing Page Optimization',
            currentValue: 0.025,
            targetValue: 0.035,
            impact: 40,
            effort: 'medium',
            timeline: '4-6 weeks',
            tactics: ['A/B test headlines', 'Optimize call-to-action', 'Improve page speed'],
            expectedLift: 0.4
          }
        ],
        prioritizedActions: [
          {
            priority: 1,
            action: 'Optimize landing page conversion elements',
            impact: 8,
            effort: 6,
            roi: 1.33,
            timeline: '2-4 weeks',
            dependencies: ['Design resources', 'Development time']
          }
        ],
        testing: [
          {
            hypothesis: 'Simplified headline will increase conversion rate by 15%',
            testType: 'A/B',
            duration: '2 weeks',
            successMetrics: ['Conversion rate', 'Click-through rate'],
            implementation: ['Create variant headlines', 'Set up tracking', 'Run statistical analysis']
          }
        ]
      },
      implementation: {
        quickWins: [
          'Optimize landing page headlines',
          'Add trust signals and testimonials',
          'Improve call-to-action button design',
          'Reduce form fields',
          'Add urgency elements'
        ],
        mediumTermGoals: [
          'Implement comprehensive A/B testing program',
          'Develop retargeting campaigns',
          'Create personalized user experiences',
          'Build conversion funnel analytics',
          'Optimize mobile experience'
        ],
        longTermStrategy: [
          'Develop predictive conversion models',
          'Implement AI-powered personalization',
          'Create omnichannel conversion tracking',
          'Build customer lifetime value optimization',
          'Develop advanced attribution modeling'
        ],
        resources: {
          technical: ['Web developer', 'Analytics specialist', 'UX designer'],
          marketing: ['Conversion optimizer', 'Content creator', 'Campaign manager'],
          analytics: ['Data analyst', 'Testing coordinator', 'Performance specialist']
        },
        timeline: [
          {
            phase: 'Quick Wins Implementation',
            duration: '2-4 weeks',
            milestones: ['Landing page optimization complete', 'Basic tracking implemented', 'Initial A/B tests launched']
          },
          {
            phase: 'Systematic Optimization',
            duration: '2-6 months',
            milestones: ['Testing framework established', 'Conversion funnel optimized', 'Performance benchmarks set']
          },
          {
            phase: 'Advanced Analytics',
            duration: '6-12 months',
            milestones: ['Predictive models deployed', 'Personalization engine active', 'ROI optimization complete']
          }
        ]
      },
      monitoring: {
        metrics: [
          'Conversion Rate',
          'Cost Per Conversion',
          'Revenue Per Visitor',
          'Funnel Drop-off Rates',
          'Average Order Value',
          'Customer Lifetime Value',
          'Return on Ad Spend',
          'Quality Score'
        ],
        frequency: 'weekly',
        alerts: [
          {
            condition: 'Conversion rate drops below 2% for 3 consecutive days',
            action: 'Review landing page performance and traffic quality'
          },
          {
            condition: 'Cost per conversion exceeds $75',
            action: 'Pause underperforming campaigns and optimize targeting'
          },
          {
            condition: 'Funnel drop-off rate exceeds 80% at any stage',
            action: 'Investigate and optimize specific funnel stage'
          }
        ]
      },
      confidence: 75
    };
  }

  /**
   * Get historical conversion data from ad accounts
   */
  private async getHistoricalConversionData(adAccountIds: string[]): Promise<any> {
    try {
      if (adAccountIds.length === 0) {
        return null;
      }

      const adAccounts = await AdAccountConnection.findAll({
        where: {
          id: adAccountIds,
          status: 'active'
        }
      });

      if (adAccounts.length === 0) {
        return null;
      }

      // Aggregate historical performance data
      const historicalData = {
        totalSpend: 0,
        totalConversions: 0,
        averageConversionRate: 0,
        averageCostPerConversion: 0,
        platforms: [],
        timeRange: '90days'
      };

      for (const account of adAccounts) {
        const performanceData = account.performanceData || {};
        historicalData.totalSpend += performanceData.totalSpend || 0;
        historicalData.totalConversions += performanceData.conversions || 0;
        historicalData.platforms.push(account.platform);
      }

      if (historicalData.totalSpend > 0) {
        historicalData.averageCostPerConversion = historicalData.totalSpend / Math.max(historicalData.totalConversions, 1);
      }

      return historicalData;
    } catch (error) {
      logger.error('Error fetching historical conversion data', {
        error: error.message,
        adAccountIds
      });
      return null;
    }
  }

  /**
   * Save conversion prediction to database
   */
  private async saveConversionPrediction(
    prediction: ConversionPredictionRecommendation
  ): Promise<void> {
    try {
      await AIRecommendation.create({
        userId: prediction.userId,
        type: 'conversion_prediction',
        category: 'optimization',
        priority: 'high',
        title: `Conversion Prediction & Optimization Strategy`,
        description: `AI-generated conversion predictions with optimization recommendations`,
        reasoning: 'Advanced conversion prediction based on funnel analysis and historical performance data',
        expectedImpact: prediction.confidence,
        implementationSteps: prediction.implementation.quickWins,
        data: prediction,
        status: 'pending',
        confidence: prediction.confidence,
        expiresAt: prediction.validUntil
      });
    } catch (error) {
      logger.error('Error saving conversion prediction', {
        error: error.message,
        predictionId: prediction.id
      });
      // Don't throw - prediction generation succeeded
    }
  }

  /**
   * Optimize existing conversion performance
   */
  async optimizeConversions(
    websiteAnalysisId: string,
    currentPerformance: {
      conversionRate: number;
      costPerConversion: number;
      volume: number;
    },
    targetImprovement: number = 0.25
  ): Promise<any> {
    try {
      logger.info('Optimizing conversion performance', {
        websiteAnalysisId,
        currentPerformance,
        targetImprovement
      });

      const websiteAnalysis = await WebsiteAnalysis.findByPk(websiteAnalysisId);
      if (!websiteAnalysis) {
        throw new Error('Website analysis not found');
      }

      // Generate optimization recommendations
      const optimizationPrompt = `
Analyze the current conversion performance and provide specific optimization recommendations:

Current Performance:
- Conversion Rate: ${(currentPerformance.conversionRate * 100).toFixed(2)}%
- Cost Per Conversion: $${currentPerformance.costPerConversion.toFixed(2)}
- Monthly Volume: ${currentPerformance.volume} conversions

Target Improvement: ${(targetImprovement * 100).toFixed(0)}%

Website Context:
${JSON.stringify(websiteAnalysis, null, 2)}

Provide actionable optimization recommendations with expected impact and implementation timeline.
`;

      const aiResponse = await this.aiServiceManager.generateResponse(optimizationPrompt, {
        maxTokens: 2000,
        temperature: 0.3
      });

      return {
        currentPerformance,
        targetImprovement,
        recommendations: aiResponse,
        generatedAt: new Date()
      };
    } catch (error) {
      logger.error('Error optimizing conversions', {
        error: error.message,
        websiteAnalysisId
      });
      throw error;
    }
  }

  /**
   * Get conversion prediction by ID
   */
  async getConversionPrediction(predictionId: string): Promise<ConversionPredictionRecommendation | null> {
    try {
      const recommendation = await AIRecommendation.findOne({
        where: {
          id: predictionId,
          type: 'conversion_prediction'
        }
      });

      if (!recommendation) {
        return null;
      }

      return recommendation.data as ConversionPredictionRecommendation;
    } catch (error) {
      logger.error('Error fetching conversion prediction', {
        error: error.message,
        predictionId
      });
      return null;
    }
  }
}
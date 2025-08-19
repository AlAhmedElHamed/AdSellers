import { aiServiceManager } from './AIServiceManager';
import { logger } from '../../utils/logger';

// Types for Generate Alternative AI Service
export interface AlternativeStrategyRequest {
  originalPlan: {
    id: string;
    name: string;
    description: string;
    budget: {
      total: number;
      monthly: number;
      currency: string;
    };
    platforms: string[];
    objectives: string[];
    targetAudience: any;
    timeline: {
      startDate: Date;
      endDate: Date;
      duration: number;
    };
    currentPerformance?: {
      roi: number;
      conversions: number;
      cost: number;
    };
  };
  priorities: string[];
  preferences?: {
    riskTolerance: 'low' | 'medium' | 'high';
    budgetFlexibility: number;
    timelineFlexibility: number;
  };
}

export interface AlternativeStrategy {
  id: string;
  priority: string;
  name: string;
  description: string;
  strategy: string;
  recommendations: {
    platforms: string[];
    budget_allocation: Record<string, number>;
    targeting_adjustments: any;
    creative_direction: string[];
    timeline_modifications: any;
  };
  performancePrediction: {
    expectedROI: number;
    riskLevel: 'low' | 'medium' | 'high';
    confidenceScore: number;
    estimatedTimeToProfit: number;
    projectedConversions: number;
    costPerAcquisition: number;
  };
  comparison: {
    vsOriginal: {
      budgetDifference: number;
      timelineDifference: number;
      complexityScore: number;
      riskDifference: number;
    };
  };
  keyDifferences: string[];
  tradeOffs: {
    pros: string[];
    cons: string[];
  };
}

export interface ComparisonMatrix {
  criteria: string[];
  scores: {
    id: string;
    priority: string;
    scores: {
      roi: number;
      risk: number;
      timeline: number;
      budget: number;
      complexity: number;
    };
  }[];
}

export interface AlternativeStrategiesResult {
  alternatives: AlternativeStrategy[];
  comparison: {
    matrix: ComparisonMatrix;
    recommendations: string[];
    bestOption: {
      id: string;
      reason: string;
    };
  };
  timestamp: string;
}

class GenerateAlternativeAIService {
  private static instance: GenerateAlternativeAIService;

  public static getInstance(): GenerateAlternativeAIService {
    if (!GenerateAlternativeAIService.instance) {
      GenerateAlternativeAIService.instance = new GenerateAlternativeAIService();
    }
    return GenerateAlternativeAIService.instance;
  }

  /**
   * Generate alternative campaign strategies based on priorities
   */
  async generateAlternativeStrategies(
    request: AlternativeStrategyRequest
  ): Promise<AlternativeStrategiesResult> {
    try {
      logger.info('Generating alternative strategies', {
        originalPlanId: request.originalPlan.id,
        priorities: request.priorities
      });

      const alternatives: AlternativeStrategy[] = [];

      // Generate alternatives for each priority
      for (const priority of request.priorities) {
        const alternative = await this.generateSingleAlternative(request.originalPlan, priority, request.preferences);
        alternatives.push(alternative);
      }

      // Generate comparison matrix
      const comparisonMatrix = this.generateComparisonMatrix(alternatives);

      // Generate recommendations
      const recommendations = this.generateRecommendations(alternatives);

      // Identify best option
      const bestOption = this.identifyBestOption(alternatives);

      const result: AlternativeStrategiesResult = {
        alternatives,
        comparison: {
          matrix: comparisonMatrix,
          recommendations,
          bestOption
        },
        timestamp: new Date().toISOString()
      };

      logger.info('Alternative strategies generated successfully', {
        alternativeCount: alternatives.length
      });

      return result;
    } catch (error: any) {
      logger.error('Failed to generate alternative strategies:', error);
      throw new Error(`Alternative strategy generation failed: ${error.message}`);
    }
  }

  /**
   * Generate a single alternative strategy for a specific priority
   */
  private async generateSingleAlternative(
    originalPlan: AlternativeStrategyRequest['originalPlan'],
    priority: string,
    preferences?: AlternativeStrategyRequest['preferences']
  ): Promise<AlternativeStrategy> {
    try {
      const prompt = this.buildAlternativeStrategyPrompt(originalPlan, priority, preferences);
      
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.7,
        maxTokens: 2000,
        systemPrompt: 'You are an expert digital marketing strategist specializing in campaign optimization and alternative strategy development.'
      });

      const parsedStrategy = this.parseAlternativeStrategyResponse(response.content, priority);
      
      // Generate performance predictions
      const performancePrediction = await this.generatePerformancePrediction(originalPlan, parsedStrategy, priority);
      
      // Generate comparison metrics
      const comparison = this.generateComparisonMetrics(originalPlan, parsedStrategy, priority);
      
      // Generate trade-offs analysis
      const tradeOffs = await this.generateTradeOffsAnalysis(originalPlan, parsedStrategy, priority);

      return {
        id: `alt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        priority,
        name: parsedStrategy.name,
        description: parsedStrategy.description,
        strategy: parsedStrategy.strategy,
        recommendations: parsedStrategy.recommendations,
        performancePrediction,
        comparison,
        keyDifferences: parsedStrategy.keyDifferences,
        tradeOffs
      };
    } catch (error: any) {
      logger.error(`Failed to generate alternative for priority ${priority}:`, error);
      
      // Return fallback alternative
      return this.generateFallbackAlternative(originalPlan, priority);
    }
  }

  /**
   * Build AI prompt for alternative strategy generation
   */
  private buildAlternativeStrategyPrompt(
    originalPlan: AlternativeStrategyRequest['originalPlan'],
    priority: string,
    preferences?: AlternativeStrategyRequest['preferences']
  ): string {
    return `
Generate an alternative campaign strategy focused on "${priority}" based on this original plan:

ORIGINAL PLAN:
- Name: ${originalPlan.name}
- Budget: ${originalPlan.budget.total} ${originalPlan.budget.currency}
- Platforms: ${originalPlan.platforms.join(', ')}
- Objectives: ${originalPlan.objectives.join(', ')}
- Timeline: ${originalPlan.timeline.duration} days
${originalPlan.currentPerformance ? `- Current ROI: ${originalPlan.currentPerformance.roi}%` : ''}

PRIORITY FOCUS: ${priority}
${preferences ? `
PREFERENCES:
- Risk Tolerance: ${preferences.riskTolerance}
- Budget Flexibility: ${preferences.budgetFlexibility}%
- Timeline Flexibility: ${preferences.timelineFlexibility}%` : ''}

Create a distinct alternative strategy that prioritizes ${priority} while maintaining campaign effectiveness.

Provide response in this JSON format:
{
  "name": "Alternative strategy name",
  "description": "Brief description of the alternative approach",
  "strategy": "Detailed strategy explanation",
  "recommendations": {
    "platforms": ["platform1", "platform2"],
    "budget_allocation": {"platform1": 0.6, "platform2": 0.4},
    "targeting_adjustments": {"age_range": "25-45", "interests": ["interest1"]},
    "creative_direction": ["direction1", "direction2"],
    "timeline_modifications": {"phase1_duration": 14, "optimization_frequency": "weekly"}
  },
  "keyDifferences": [
    "Key difference 1 vs original",
    "Key difference 2 vs original",
    "Key difference 3 vs original"
  ]
}
`;
  }

  /**
   * Parse AI response for alternative strategy
   */
  private parseAlternativeStrategyResponse(response: string, priority: string): any {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('No valid JSON found in response');
    } catch (error) {
      logger.error('Failed to parse alternative strategy response:', error);
      
      // Return fallback parsed response
      return {
        name: `${priority.charAt(0).toUpperCase() + priority.slice(1)} Strategy`,
        description: `Alternative strategy focused on ${priority} optimization`,
        strategy: `This strategy prioritizes ${priority} through targeted adjustments to the original campaign plan.`,
        recommendations: {
          platforms: ['facebook', 'google'],
          budget_allocation: { facebook: 0.6, google: 0.4 },
          targeting_adjustments: {},
          creative_direction: ['Performance-focused creative', 'A/B test variations'],
          timeline_modifications: {}
        },
        keyDifferences: [
          `Optimized for ${priority}`,
          'Adjusted budget allocation',
          'Modified targeting approach'
        ]
      };
    }
  }

  /**
   * Generate performance prediction for alternative strategy
   */
  private async generatePerformancePrediction(
    originalPlan: AlternativeStrategyRequest['originalPlan'],
    strategy: any,
    priority: string
  ): Promise<AlternativeStrategy['performancePrediction']> {
    try {
      const prompt = `
Predict performance metrics for this alternative campaign strategy:

ORIGINAL PLAN PERFORMANCE:
${originalPlan.currentPerformance ? `- ROI: ${originalPlan.currentPerformance.roi}%
- Conversions: ${originalPlan.currentPerformance.conversions}
- Cost: $${originalPlan.currentPerformance.cost}` : '- No historical data available'}

ALTERNATIVE STRATEGY:
- Priority: ${priority}
- Strategy: ${strategy.strategy}
- Budget: $${originalPlan.budget.total}

Provide realistic performance predictions in JSON format:
{
  "expectedROI": 0.25,
  "riskLevel": "medium",
  "confidenceScore": 0.75,
  "estimatedTimeToProfit": 30,
  "projectedConversions": 150,
  "costPerAcquisition": 45
}
`;

      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.3,
        maxTokens: 500,
        systemPrompt: 'You are a data-driven marketing analyst providing realistic performance predictions.'
      });

      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('No valid JSON found in prediction response');
    } catch (error) {
      logger.error('Failed to generate performance prediction:', error);
      
      // Return fallback prediction based on priority
      return this.generateFallbackPrediction(priority);
    }
  }

  /**
   * Generate comparison metrics vs original plan
   */
  private generateComparisonMetrics(
    originalPlan: AlternativeStrategyRequest['originalPlan'],
    strategy: any,
    priority: string
  ): AlternativeStrategy['comparison'] {
    // Calculate differences based on priority focus
    const priorityMultipliers = {
      aggressive: { budget: 0.2, timeline: -0.1, complexity: 0.3, risk: 0.4 },
      conservative: { budget: -0.15, timeline: 0.2, complexity: -0.2, risk: -0.3 },
      audience: { budget: 0.05, timeline: 0.1, complexity: 0.2, risk: 0.1 },
      budget: { budget: 0.3, timeline: 0.05, complexity: 0.1, risk: 0.2 },
      platform: { budget: 0.1, timeline: 0.15, complexity: 0.25, risk: 0.15 }
    };

    const multiplier = priorityMultipliers[priority as keyof typeof priorityMultipliers] || 
                      { budget: 0, timeline: 0, complexity: 0, risk: 0 };

    return {
      vsOriginal: {
        budgetDifference: multiplier.budget + (Math.random() - 0.5) * 0.1,
        timelineDifference: multiplier.timeline + (Math.random() - 0.5) * 0.1,
        complexityScore: Math.max(1, Math.min(10, 5 + multiplier.complexity * 10 + (Math.random() - 0.5) * 2)),
        riskDifference: multiplier.risk + (Math.random() - 0.5) * 0.1
      }
    };
  }

  /**
   * Generate trade-offs analysis
   */
  private async generateTradeOffsAnalysis(
    originalPlan: AlternativeStrategyRequest['originalPlan'],
    strategy: any,
    priority: string
  ): Promise<AlternativeStrategy['tradeOffs']> {
    try {
      const prompt = `
Analyze the trade-offs for this alternative campaign strategy:

PRIORITY: ${priority}
STRATEGY: ${strategy.strategy}

Provide pros and cons compared to the original plan in JSON format:
{
  "pros": [
    "Advantage 1",
    "Advantage 2",
    "Advantage 3"
  ],
  "cons": [
    "Disadvantage 1",
    "Disadvantage 2",
    "Disadvantage 3"
  ]
}
`;

      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.4,
        maxTokens: 600,
        systemPrompt: 'You are a strategic marketing consultant analyzing campaign trade-offs objectively.'
      });

      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('No valid JSON found in trade-offs response');
    } catch (error) {
      logger.error('Failed to generate trade-offs analysis:', error);
      
      // Return fallback trade-offs based on priority
      return this.generateFallbackTradeOffs(priority);
    }
  }

  /**
   * Generate comparison matrix for all alternatives
   */
  private generateComparisonMatrix(alternatives: AlternativeStrategy[]): ComparisonMatrix {
    return {
      criteria: ['ROI', 'Risk', 'Timeline', 'Budget', 'Complexity'],
      scores: alternatives.map(alt => ({
        id: alt.id,
        priority: alt.priority,
        scores: {
          roi: alt.performancePrediction.expectedROI,
          risk: alt.performancePrediction.riskLevel === 'low' ? 0.8 : 
                alt.performancePrediction.riskLevel === 'medium' ? 0.5 : 0.2,
          timeline: Math.max(0, 1 - Math.abs(alt.comparison.vsOriginal.timelineDifference)),
          budget: Math.max(0, 1 - Math.abs(alt.comparison.vsOriginal.budgetDifference)),
          complexity: Math.max(0, 1 - (alt.comparison.vsOriginal.complexityScore - 1) / 9)
        }
      }))
    };
  }

  /**
   * Generate recommendations for alternative selection
   */
  private generateRecommendations(alternatives: AlternativeStrategy[]): string[] {
    const recommendations: string[] = [];

    // Find best ROI option
    const bestROI = alternatives.reduce((best, current) => 
      current.performancePrediction.expectedROI > best.performancePrediction.expectedROI ? current : best
    );
    recommendations.push(`"${bestROI.priority}" strategy offers highest ROI potential (${(bestROI.performancePrediction.expectedROI * 100).toFixed(1)}%)`);

    // Find lowest risk options
    const lowRiskOptions = alternatives.filter(alt => alt.performancePrediction.riskLevel === 'low');
    if (lowRiskOptions.length > 0) {
      recommendations.push(`${lowRiskOptions.length} low-risk option(s) available for conservative approach`);
    }

    // Find fastest time to profit
    const fastestProfit = alternatives.reduce((fastest, current) => 
      current.performancePrediction.estimatedTimeToProfit < fastest.performancePrediction.estimatedTimeToProfit ? current : fastest
    );
    recommendations.push(`"${fastestProfit.priority}" strategy offers fastest time to profit (${fastestProfit.performancePrediction.estimatedTimeToProfit} days)`);

    return recommendations;
  }

  /**
   * Identify the best overall option
   */
  private identifyBestOption(alternatives: AlternativeStrategy[]): { id: string; reason: string } {
    // Calculate weighted score for each alternative
    const scoredAlternatives = alternatives.map(alt => {
      const riskScore = alt.performancePrediction.riskLevel === 'low' ? 1 : 
                       alt.performancePrediction.riskLevel === 'medium' ? 0.7 : 0.4;
      
      const weightedScore = (
        alt.performancePrediction.expectedROI * 0.4 +
        alt.performancePrediction.confidenceScore * 0.3 +
        riskScore * 0.2 +
        (1 / alt.performancePrediction.estimatedTimeToProfit) * 100 * 0.1
      );

      return { ...alt, weightedScore };
    });

    const bestOption = scoredAlternatives.reduce((best, current) => 
      current.weightedScore > best.weightedScore ? current : best
    );

    return {
      id: bestOption.id,
      reason: `Best overall balance of ROI (${(bestOption.performancePrediction.expectedROI * 100).toFixed(1)}%), risk (${bestOption.performancePrediction.riskLevel}), and confidence (${(bestOption.performancePrediction.confidenceScore * 100).toFixed(1)}%)`
    };
  }

  /**
   * Generate fallback alternative when AI generation fails
   */
  private generateFallbackAlternative(
    originalPlan: AlternativeStrategyRequest['originalPlan'],
    priority: string
  ): AlternativeStrategy {
    const fallbackStrategies = {
      aggressive: {
        name: 'Aggressive Growth Strategy',
        description: 'High-budget, rapid scaling approach with broader reach',
        expectedROI: 0.35,
        riskLevel: 'high' as const,
        timeToProfit: 45
      },
      conservative: {
        name: 'Conservative Approach',
        description: 'Lower-risk strategy with proven tactics and gradual scaling',
        expectedROI: 0.22,
        riskLevel: 'low' as const,
        timeToProfit: 60
      },
      audience: {
        name: 'Alternative Audience Strategy',
        description: 'Different targeting approach with new audience segments',
        expectedROI: 0.28,
        riskLevel: 'medium' as const,
        timeToProfit: 50
      },
      budget: {
        name: 'Budget-Optimized Strategy',
        description: 'Cost-efficient approach with optimized budget allocation',
        expectedROI: 0.30,
        riskLevel: 'medium' as const,
        timeToProfit: 40
      },
      platform: {
        name: 'Platform Mix Strategy',
        description: 'Alternative platform emphasis and distribution',
        expectedROI: 0.26,
        riskLevel: 'medium' as const,
        timeToProfit: 55
      }
    };

    const fallback = fallbackStrategies[priority as keyof typeof fallbackStrategies] || fallbackStrategies.conservative;

    return {
      id: `fallback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      priority,
      name: fallback.name,
      description: fallback.description,
      strategy: `This ${priority} strategy focuses on optimizing campaign performance through targeted adjustments.`,
      recommendations: {
        platforms: originalPlan.platforms,
        budget_allocation: originalPlan.platforms.reduce((acc, platform, index) => {
          acc[platform] = 1 / originalPlan.platforms.length;
          return acc;
        }, {} as Record<string, number>),
        targeting_adjustments: {},
        creative_direction: ['Performance-focused creative', 'A/B test variations'],
        timeline_modifications: {}
      },
      performancePrediction: {
        expectedROI: fallback.expectedROI,
        riskLevel: fallback.riskLevel,
        confidenceScore: 0.7,
        estimatedTimeToProfit: fallback.timeToProfit,
        projectedConversions: Math.round(originalPlan.budget.total * 0.02),
        costPerAcquisition: Math.round(originalPlan.budget.total * 0.05)
      },
      comparison: {
        vsOriginal: {
          budgetDifference: (Math.random() - 0.5) * 0.2,
          timelineDifference: (Math.random() - 0.5) * 0.15,
          complexityScore: Math.random() * 5 + 3,
          riskDifference: (Math.random() - 0.5) * 0.3
        }
      },
      keyDifferences: [
        `Optimized for ${priority} performance`,
        'Adjusted targeting and budget allocation',
        'Modified timeline and scaling approach'
      ],
      tradeOffs: this.generateFallbackTradeOffs(priority)
    };
  }

  /**
   * Generate fallback performance prediction
   */
  private generateFallbackPrediction(priority: string): AlternativeStrategy['performancePrediction'] {
    const basePredictions = {
      aggressive: { roi: 0.35, risk: 'high' as const, time: 45, cpa: 55 },
      conservative: { roi: 0.22, risk: 'low' as const, time: 60, cpa: 35 },
      audience: { roi: 0.28, risk: 'medium' as const, time: 50, cpa: 45 },
      budget: { roi: 0.30, risk: 'medium' as const, time: 40, cpa: 40 },
      platform: { roi: 0.26, risk: 'medium' as const, time: 55, cpa: 48 }
    };

    const prediction = basePredictions[priority as keyof typeof basePredictions] || basePredictions.conservative;

    return {
      expectedROI: prediction.roi,
      riskLevel: prediction.risk,
      confidenceScore: 0.7 + Math.random() * 0.2,
      estimatedTimeToProfit: prediction.time,
      projectedConversions: Math.round(100 + Math.random() * 200),
      costPerAcquisition: prediction.cpa
    };
  }

  /**
   * Generate fallback trade-offs
   */
  private generateFallbackTradeOffs(priority: string): AlternativeStrategy['tradeOffs'] {
    const tradeOffs = {
      aggressive: {
        pros: ['Higher growth potential', 'Broader market reach', 'Faster scaling'],
        cons: ['Higher risk', 'Requires larger budget', 'More volatile results']
      },
      conservative: {
        pros: ['Lower risk', 'More predictable results', 'Better for limited budgets'],
        cons: ['Slower growth', 'Limited reach', 'May miss opportunities']
      },
      audience: {
        pros: ['New market opportunities', 'Diversified risk', 'Fresh targeting approach'],
        cons: ['Unknown audience behavior', 'Requires testing', 'May reduce focus']
      },
      budget: {
        pros: ['Cost efficiency', 'Better ROI potential', 'Optimized spending'],
        cons: ['Limited reach', 'Slower scaling', 'Resource constraints']
      },
      platform: {
        pros: ['Platform diversification', 'Risk distribution', 'New opportunities'],
        cons: ['Increased complexity', 'Learning curve', 'Management overhead']
      }
    };

    return tradeOffs[priority as keyof typeof tradeOffs] || tradeOffs.conservative;
  }
}

export const generateAlternativeAIService = GenerateAlternativeAIService.getInstance();
export default generateAlternativeAIService;
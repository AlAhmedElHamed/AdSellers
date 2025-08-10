import { logger } from '../../../utils/logger.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface Recommendation {
  id: string;
  type: 'budget' | 'targeting' | 'creative' | 'bidding' | 'schedule' | 'keyword';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  impact: {
    metric: string;
    expectedChange: number;
    confidence: number;
  };
  action: {
    type: string;
    parameters: Record<string, any>;
    instructions: string;
  };
  reasoning: string;
  dataPoints: any[];
  createdAt: Date;
  expiresAt?: Date;
}

export interface RecommendationContext {
  userId: string;
  campaignId?: string;
  adSetId?: string;
  adId?: string;
  platform: string;
  timeframe: {
    start: Date;
    end: Date;
  };
  metrics: {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    ctr: number;
    cpc: number;
    cpm: number;
    roas: number;
  };
  goals: {
    primary: string;
    target: number;
  };
}

export interface RecommendationRule {
  id: string;
  name: string;
  type: Recommendation['type'];
  conditions: {
    metric: string;
    operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte';
    value: number;
    timeframe?: string;
  }[];
  action: Recommendation['action'];
  priority: Recommendation['priority'];
  enabled: boolean;
}

class SmartRecommendationEngine {
  private rules: RecommendationRule[] = [
    {
      id: 'high-cpc-budget-reduce',
      name: 'High CPC Budget Reduction',
      type: 'budget',
      conditions: [
        { metric: 'cpc', operator: 'gt', value: 5.0 },
        { metric: 'conversions', operator: 'lt', value: 10 }
      ],
      action: {
        type: 'reduce_budget',
        parameters: { reduction: 0.2 },
        instructions: 'Reduce daily budget by 20% due to high cost per click and low conversions'
      },
      priority: 'high',
      enabled: true
    },
    {
      id: 'low-ctr-creative-refresh',
      name: 'Low CTR Creative Refresh',
      type: 'creative',
      conditions: [
        { metric: 'ctr', operator: 'lt', value: 1.0 },
        { metric: 'impressions', operator: 'gt', value: 1000 }
      ],
      action: {
        type: 'refresh_creative',
        parameters: { suggestions: ['new_images', 'updated_copy', 'video_content'] },
        instructions: 'Create new ad creatives to improve click-through rate'
      },
      priority: 'medium',
      enabled: true
    },
    {
      id: 'high-performing-budget-increase',
      name: 'High Performing Budget Increase',
      type: 'budget',
      conditions: [
        { metric: 'roas', operator: 'gt', value: 3.0 },
        { metric: 'conversions', operator: 'gt', value: 20 }
      ],
      action: {
        type: 'increase_budget',
        parameters: { increase: 0.3 },
        instructions: 'Increase daily budget by 30% to capitalize on high performance'
      },
      priority: 'high',
      enabled: true
    },
    {
      id: 'poor-targeting-optimization',
      name: 'Poor Targeting Optimization',
      type: 'targeting',
      conditions: [
        { metric: 'cpm', operator: 'gt', value: 15.0 },
        { metric: 'ctr', operator: 'lt', value: 0.8 }
      ],
      action: {
        type: 'optimize_targeting',
        parameters: { suggestions: ['narrow_audience', 'exclude_poor_performers', 'lookalike_audiences'] },
        instructions: 'Refine audience targeting to reduce CPM and improve engagement'
      },
      priority: 'medium',
      enabled: true
    },
    {
      id: 'bid-optimization',
      name: 'Bid Strategy Optimization',
      type: 'bidding',
      conditions: [
        { metric: 'cpc', operator: 'gt', value: 3.0 },
        { metric: 'conversions', operator: 'gt', value: 5 }
      ],
      action: {
        type: 'optimize_bidding',
        parameters: { strategy: 'target_cpa', target: 25.0 },
        instructions: 'Switch to target CPA bidding to optimize for conversions'
      },
      priority: 'medium',
      enabled: true
    }
  ];

  async generateRecommendations(context: RecommendationContext): Promise<Recommendation[]> {
    try {
      logger.info(`Generating recommendations for user ${context.userId}`);
      
      const recommendations: Recommendation[] = [];
      
      for (const rule of this.rules.filter(r => r.enabled)) {
        if (this.evaluateRule(rule, context)) {
          const recommendation = await this.createRecommendation(rule, context);
          recommendations.push(recommendation);
        }
      }
      
      // Sort by priority and confidence
      recommendations.sort((a, b) => {
        const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return b.impact.confidence - a.impact.confidence;
      });
      
      logger.info(`Generated ${recommendations.length} recommendations`);
      return recommendations;
    } catch (error) {
      logger.error('Error generating recommendations:', error);
      throw new Error('Failed to generate recommendations');
    }
  }

  private evaluateRule(rule: RecommendationRule, context: RecommendationContext): boolean {
    try {
      for (const condition of rule.conditions) {
        const metricValue = context.metrics[condition.metric as keyof typeof context.metrics];
        
        if (metricValue === undefined) {
          logger.warn(`Metric ${condition.metric} not found in context`);
          return false;
        }
        
        const result = this.evaluateCondition(metricValue, condition.operator, condition.value);
        if (!result) {
          return false;
        }
      }
      
      return true;
    } catch (error) {
      logger.error(`Error evaluating rule ${rule.id}:`, error);
      return false;
    }
  }

  private evaluateCondition(value: number, operator: string, target: number): boolean {
    switch (operator) {
      case 'gt': return value > target;
      case 'lt': return value < target;
      case 'eq': return value === target;
      case 'gte': return value >= target;
      case 'lte': return value <= target;
      default: return false;
    }
  }

  private async createRecommendation(
    rule: RecommendationRule,
    context: RecommendationContext
  ): Promise<Recommendation> {
    try {
      const impact = await this.calculateImpact(rule, context);
      const reasoning = this.generateReasoning(rule, context);
      
      return {
        id: `${rule.id}-${Date.now()}`,
        type: rule.type,
        priority: rule.priority,
        title: rule.name,
        description: this.generateDescription(rule, context),
        impact,
        action: rule.action,
        reasoning,
        dataPoints: this.extractRelevantDataPoints(context),
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      };
    } catch (error) {
      logger.error('Error creating recommendation:', error);
      throw new Error('Failed to create recommendation');
    }
  }

  private async calculateImpact(
    rule: RecommendationRule,
    context: RecommendationContext
  ): Promise<Recommendation['impact']> {
    try {
      // Simplified impact calculation - in reality, this would use ML models
      let expectedChange = 0;
      let confidence = 0.7;
      let metric = 'conversions';
      
      switch (rule.type) {
        case 'budget':
          if (rule.action.type === 'increase_budget') {
            expectedChange = 0.25; // 25% increase in conversions
            confidence = 0.8;
            metric = 'conversions';
          } else if (rule.action.type === 'reduce_budget') {
            expectedChange = -0.15; // 15% reduction in spend
            confidence = 0.9;
            metric = 'spend';
          }
          break;
        case 'creative':
          expectedChange = 0.3; // 30% improvement in CTR
          confidence = 0.6;
          metric = 'ctr';
          break;
        case 'targeting':
          expectedChange = 0.2; // 20% improvement in CPM
          confidence = 0.7;
          metric = 'cpm';
          break;
        case 'bidding':
          expectedChange = 0.15; // 15% improvement in CPC
          confidence = 0.75;
          metric = 'cpc';
          break;
        default:
          expectedChange = 0.1;
          confidence = 0.5;
      }
      
      return {
        metric,
        expectedChange,
        confidence
      };
    } catch (error) {
      logger.error('Error calculating impact:', error);
      return {
        metric: 'unknown',
        expectedChange: 0,
        confidence: 0.5
      };
    }
  }

  private generateDescription(rule: RecommendationRule, context: RecommendationContext): string {
    const metrics = context.metrics;
    
    switch (rule.id) {
      case 'high-cpc-budget-reduce':
        return `Your current CPC of $${metrics.cpc.toFixed(2)} is above the optimal range. Consider reducing budget to improve efficiency.`;
      case 'low-ctr-creative-refresh':
        return `Your CTR of ${(metrics.ctr * 100).toFixed(2)}% is below industry average. New creatives could significantly improve performance.`;
      case 'high-performing-budget-increase':
        return `Excellent ROAS of ${metrics.roas.toFixed(2)}x! Increasing budget could scale your success.`;
      case 'poor-targeting-optimization':
        return `High CPM of $${metrics.cpm.toFixed(2)} suggests targeting refinement opportunities.`;
      case 'bid-optimization':
        return `Current bidding strategy may not be optimal for your conversion goals.`;
      default:
        return rule.action.instructions;
    }
  }

  private generateReasoning(rule: RecommendationRule, context: RecommendationContext): string {
    const conditions = rule.conditions.map(c => {
      const value = context.metrics[c.metric as keyof typeof context.metrics];
      return `${c.metric}: ${value} ${c.operator} ${c.value}`;
    }).join(', ');
    
    return `Based on performance data (${conditions}), this recommendation aims to optimize your ${rule.type} strategy for better results.`;
  }

  private extractRelevantDataPoints(context: RecommendationContext): any[] {
    return [
      {
        metric: 'impressions',
        value: context.metrics.impressions,
        period: context.timeframe
      },
      {
        metric: 'clicks',
        value: context.metrics.clicks,
        period: context.timeframe
      },
      {
        metric: 'conversions',
        value: context.metrics.conversions,
        period: context.timeframe
      },
      {
        metric: 'spend',
        value: context.metrics.spend,
        period: context.timeframe
      }
    ];
  }

  async getRecommendationHistory(
    userId: string,
    limit: number = 50
  ): Promise<Recommendation[]> {
    try {
      logger.info(`Fetching recommendation history for user ${userId}`);
      
      // Mock implementation - replace with actual database query
      return [];
    } catch (error) {
      logger.error('Error fetching recommendation history:', error);
      throw new Error('Failed to fetch recommendation history');
    }
  }

  async markRecommendationAsApplied(
    recommendationId: string,
    userId: string
  ): Promise<void> {
    try {
      logger.info(`Marking recommendation ${recommendationId} as applied`);
      
      // Mock implementation - replace with actual database update
      logger.info('Recommendation marked as applied');
    } catch (error) {
      logger.error('Error marking recommendation as applied:', error);
      throw new Error('Failed to mark recommendation as applied');
    }
  }

  async dismissRecommendation(
    recommendationId: string,
    userId: string,
    reason?: string
  ): Promise<void> {
    try {
      logger.info(`Dismissing recommendation ${recommendationId}`);
      
      // Mock implementation - replace with actual database update
      logger.info('Recommendation dismissed');
    } catch (error) {
      logger.error('Error dismissing recommendation:', error);
      throw new Error('Failed to dismiss recommendation');
    }
  }

  async addCustomRule(rule: Omit<RecommendationRule, 'id'>): Promise<RecommendationRule> {
    try {
      logger.info('Adding custom recommendation rule');
      
      const newRule: RecommendationRule = {
        ...rule,
        id: `custom-${Date.now()}`
      };
      
      this.rules.push(newRule);
      
      logger.info(`Custom rule ${newRule.id} added`);
      return newRule;
    } catch (error) {
      logger.error('Error adding custom rule:', error);
      throw new Error('Failed to add custom rule');
    }
  }

  async updateRule(ruleId: string, updates: Partial<RecommendationRule>): Promise<RecommendationRule> {
    try {
      logger.info(`Updating rule ${ruleId}`);
      
      const ruleIndex = this.rules.findIndex(r => r.id === ruleId);
      if (ruleIndex === -1) {
        throw new Error('Rule not found');
      }
      
      this.rules[ruleIndex] = { ...this.rules[ruleIndex], ...updates };
      
      logger.info('Rule updated successfully');
      return this.rules[ruleIndex];
    } catch (error) {
      logger.error('Error updating rule:', error);
      throw new Error('Failed to update rule');
    }
  }

  getRules(): RecommendationRule[] {
    return this.rules.filter(r => r.enabled);
  }

  async analyzeRecommendationEffectiveness(
    userId: string,
    timeframe: { start: Date; end: Date }
  ): Promise<any> {
    try {
      logger.info(`Analyzing recommendation effectiveness for user ${userId}`);
      
      // Mock implementation - replace with actual analysis
      return {
        totalRecommendations: 25,
        appliedRecommendations: 18,
        dismissedRecommendations: 4,
        pendingRecommendations: 3,
        averageImpact: 0.23,
        topPerformingTypes: ['budget', 'creative', 'targeting'],
        effectivenessScore: 0.85
      };
    } catch (error) {
      logger.error('Error analyzing recommendation effectiveness:', error);
      throw new Error('Failed to analyze recommendation effectiveness');
    }
  }
}

export const smartRecommendationEngine = new SmartRecommendationEngine();
export default SmartRecommendationEngine;
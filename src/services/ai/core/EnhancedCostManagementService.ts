/**
 * Enhanced Cost Management Service
 * Provides cost tracking and management capabilities for advertising campaigns
 */

import { logger } from '../../../utils/logger';

export interface CostMetrics {
  totalSpend: number;
  dailySpend: number;
  monthlySpend: number;
  budgetUtilization: number;
  costPerClick: number;
  costPerConversion: number;
  returnOnAdSpend: number;
}

export interface BudgetAlert {
  id: string;
  type: 'warning' | 'critical' | 'info';
  message: string;
  threshold: number;
  currentValue: number;
  timestamp: string;
}

export interface CostOptimization {
  recommendations: {
    id: string;
    type: 'budget_reallocation' | 'bid_adjustment' | 'audience_optimization' | 'creative_optimization';
    description: string;
    potentialSavings: number;
    confidence: number;
  }[];
  totalPotentialSavings: number;
}

export class EnhancedCostManagementService {
  private static instance: EnhancedCostManagementService;
  private budgetAlerts: BudgetAlert[] = [];
  private costThresholds: Map<string, number> = new Map();

  private constructor() {
    // Initialize default cost thresholds
    this.costThresholds.set('daily_budget_warning', 0.8); // 80% of daily budget
    this.costThresholds.set('daily_budget_critical', 0.95); // 95% of daily budget
    this.costThresholds.set('monthly_budget_warning', 0.75); // 75% of monthly budget
    this.costThresholds.set('cpc_threshold', 5.0); // $5 CPC threshold
  }

  static getInstance(): EnhancedCostManagementService {
    if (!EnhancedCostManagementService.instance) {
      EnhancedCostManagementService.instance = new EnhancedCostManagementService();
    }
    return EnhancedCostManagementService.instance;
  }

  /**
   * Get comprehensive cost metrics
   */
  async getCostMetrics(userId: string, campaignId?: string): Promise<CostMetrics> {
    try {
      logger.info('Getting cost metrics', { userId, campaignId });
      
      // Mock data for now - in real implementation, this would query actual ad platform APIs
      const metrics: CostMetrics = {
        totalSpend: 1250.75,
        dailySpend: 45.30,
        monthlySpend: 890.50,
        budgetUtilization: 0.72,
        costPerClick: 2.35,
        costPerConversion: 18.50,
        returnOnAdSpend: 3.2
      };

      return metrics;
    } catch (error) {
      logger.error('Failed to get cost metrics:', error);
      throw new Error('Failed to retrieve cost metrics');
    }
  }

  /**
   * Monitor budget usage and generate alerts
   */
  async monitorBudgetUsage(userId: string, campaignId: string, currentSpend: number, budget: number): Promise<BudgetAlert[]> {
    try {
      const alerts: BudgetAlert[] = [];
      const utilization = currentSpend / budget;

      // Check daily budget thresholds
      const warningThreshold = this.costThresholds.get('daily_budget_warning') || 0.8;
      const criticalThreshold = this.costThresholds.get('daily_budget_critical') || 0.95;

      if (utilization >= criticalThreshold) {
        alerts.push({
          id: `budget_critical_${campaignId}_${Date.now()}`,
          type: 'critical',
          message: `Campaign budget is ${(utilization * 100).toFixed(1)}% utilized. Immediate action required.`,
          threshold: criticalThreshold,
          currentValue: utilization,
          timestamp: new Date().toISOString()
        });
      } else if (utilization >= warningThreshold) {
        alerts.push({
          id: `budget_warning_${campaignId}_${Date.now()}`,
          type: 'warning',
          message: `Campaign budget is ${(utilization * 100).toFixed(1)}% utilized. Consider reviewing spend.`,
          threshold: warningThreshold,
          currentValue: utilization,
          timestamp: new Date().toISOString()
        });
      }

      // Store alerts
      this.budgetAlerts.push(...alerts);

      logger.info('Budget monitoring completed', {
        userId,
        campaignId,
        utilization,
        alertsGenerated: alerts.length
      });

      return alerts;
    } catch (error) {
      logger.error('Failed to monitor budget usage:', error);
      return [];
    }
  }

  /**
   * Get cost optimization recommendations
   */
  async getCostOptimizationRecommendations(userId: string, campaignId?: string): Promise<CostOptimization> {
    try {
      logger.info('Generating cost optimization recommendations', { userId, campaignId });

      // Mock recommendations - in real implementation, this would use ML algorithms
      const recommendations = [
        {
          id: 'rec_1',
          type: 'bid_adjustment' as const,
          description: 'Reduce bids on low-performing keywords to decrease CPC by 15%',
          potentialSavings: 125.50,
          confidence: 0.85
        },
        {
          id: 'rec_2',
          type: 'audience_optimization' as const,
          description: 'Exclude audiences with high CPA and low conversion rates',
          potentialSavings: 89.25,
          confidence: 0.78
        },
        {
          id: 'rec_3',
          type: 'budget_reallocation' as const,
          description: 'Reallocate 20% of budget from Campaign A to Campaign B for better ROAS',
          potentialSavings: 200.00,
          confidence: 0.92
        }
      ];

      const totalPotentialSavings = recommendations.reduce((sum, rec) => sum + rec.potentialSavings, 0);

      return {
        recommendations,
        totalPotentialSavings
      };
    } catch (error) {
      logger.error('Failed to generate cost optimization recommendations:', error);
      return {
        recommendations: [],
        totalPotentialSavings: 0
      };
    }
  }

  /**
   * Set custom cost threshold
   */
  setCostThreshold(key: string, value: number): void {
    this.costThresholds.set(key, value);
    logger.info(`Cost threshold updated: ${key} = ${value}`);
  }

  /**
   * Get all budget alerts
   */
  getBudgetAlerts(userId: string): BudgetAlert[] {
    // In real implementation, filter by userId
    return this.budgetAlerts.slice(-10); // Return last 10 alerts
  }

  /**
   * Clear budget alerts
   */
  clearBudgetAlerts(userId: string): void {
    // In real implementation, filter by userId
    this.budgetAlerts = [];
    logger.info('Budget alerts cleared', { userId });
  }

  /**
   * Calculate cost efficiency metrics
   */
  calculateCostEfficiency(spend: number, clicks: number, conversions: number, revenue: number) {
    const cpc = clicks > 0 ? spend / clicks : 0;
    const cpa = conversions > 0 ? spend / conversions : 0;
    const roas = spend > 0 ? revenue / spend : 0;
    const conversionRate = clicks > 0 ? conversions / clicks : 0;

    return {
      costPerClick: cpc,
      costPerAcquisition: cpa,
      returnOnAdSpend: roas,
      conversionRate,
      efficiency: roas > 1 ? 'profitable' : roas > 0.5 ? 'break-even' : 'loss'
    };
  }

  /**
   * Generate cost report
   */
  async generateCostReport(userId: string, startDate: string, endDate: string) {
    try {
      const metrics = await this.getCostMetrics(userId);
      const optimization = await this.getCostOptimizationRecommendations(userId);
      const alerts = this.getBudgetAlerts(userId);

      return {
        period: { startDate, endDate },
        metrics,
        optimization,
        alerts,
        summary: {
          totalSpend: metrics.totalSpend,
          averageCPC: metrics.costPerClick,
          averageROAS: metrics.returnOnAdSpend,
          potentialSavings: optimization.totalPotentialSavings,
          alertCount: alerts.length
        },
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Failed to generate cost report:', error);
      throw new Error('Failed to generate cost report');
    }
  }
}

// Export singleton instance
export const enhancedCostManagementService = EnhancedCostManagementService.getInstance();
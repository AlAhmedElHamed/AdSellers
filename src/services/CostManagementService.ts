import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface UsageMetric {
  userId: string;
  service: string;
  operation: string;
  cost: number;
  tokens?: number;
  timestamp: Date;
  metadata?: Record<string, any>;
}

interface CostAlert {
  userId: string;
  type: 'threshold' | 'limit' | 'budget';
  message: string;
  currentAmount: number;
  threshold: number;
  timestamp: Date;
}

interface BudgetControl {
  userId: string;
  service: string;
  dailyLimit: number;
  monthlyLimit: number;
  currentDailySpend: number;
  currentMonthlySpend: number;
  alertThreshold: number;
}

interface CostOptimization {
  service: string;
  currentCost: number;
  optimizedCost: number;
  savings: number;
  recommendation: string;
  confidence: number;
}

class CostManagementService {
  private usageCache = new Map<string, UsageMetric[]>();
  private budgetControls = new Map<string, BudgetControl>();
  private costAlerts: CostAlert[] = [];
  
  // Service cost rates (per 1000 tokens/requests)
  private readonly serviceCosts = {
    'openai-gpt-4': 0.03,
    'openai-gpt-3.5': 0.002,
    'anthropic-claude': 0.008,
    'website-analysis': 0.001,
    'image-generation': 0.02,
    'content-generation': 0.005
  };

  /**
   * Track API usage and calculate costs
   */
  async trackUsage(metric: UsageMetric): Promise<void> {
    try {
      // Calculate cost if not provided
      if (!metric.cost && metric.tokens) {
        metric.cost = this.calculateCost(metric.service, metric.tokens);
      }

      // Store in cache
      const userKey = `${metric.userId}-${metric.service}`;
      if (!this.usageCache.has(userKey)) {
        this.usageCache.set(userKey, []);
      }
      this.usageCache.get(userKey)!.push(metric);

      // Store in database
      await this.storeUsageMetric(metric);

      // Check budget limits
      await this.checkBudgetLimits(metric.userId, metric.service, metric.cost);

      // Update user spending
      await this.updateUserSpending(metric.userId, metric.cost);

      logger.info(`Usage tracked: ${metric.service} - $${metric.cost.toFixed(4)}`, {
        userId: metric.userId,
        service: metric.service,
        cost: metric.cost
      });
    } catch (error) {
      logger.error('Failed to track usage:', error);
      throw error;
    }
  }

  /**
   * Calculate cost based on service and usage
   */
  private calculateCost(service: string, tokens: number): number {
    const rate = this.serviceCosts[service as keyof typeof this.serviceCosts] || 0.001;
    return (tokens / 1000) * rate;
  }

  /**
   * Store usage metric in database
   */
  private async storeUsageMetric(metric: UsageMetric): Promise<void> {
    await prisma.userActivity.create({
      data: {
        userId: metric.userId,
        action: 'api_usage',
        resource: metric.service,
        metadata: JSON.stringify({
          operation: metric.operation,
          cost: metric.cost,
          tokens: metric.tokens,
          ...metric.metadata
        })
      }
    });
  }

  /**
   * Check budget limits and send alerts
   */
  private async checkBudgetLimits(userId: string, service: string, cost: number): Promise<void> {
    const budgetKey = `${userId}-${service}`;
    let budget = this.budgetControls.get(budgetKey);

    if (!budget) {
      budget = await this.initializeBudgetControl(userId, service);
    }

    // Update current spending
    budget.currentDailySpend += cost;
    budget.currentMonthlySpend += cost;

    // Check daily limit
    if (budget.currentDailySpend >= budget.dailyLimit) {
      await this.createAlert({
        userId,
        type: 'limit',
        message: `Daily spending limit exceeded for ${service}`,
        currentAmount: budget.currentDailySpend,
        threshold: budget.dailyLimit,
        timestamp: new Date()
      });
    }

    // Check monthly limit
    if (budget.currentMonthlySpend >= budget.monthlyLimit) {
      await this.createAlert({
        userId,
        type: 'limit',
        message: `Monthly spending limit exceeded for ${service}`,
        currentAmount: budget.currentMonthlySpend,
        threshold: budget.monthlyLimit,
        timestamp: new Date()
      });
    }

    // Check alert threshold
    const dailyThreshold = budget.dailyLimit * (budget.alertThreshold / 100);
    if (budget.currentDailySpend >= dailyThreshold && budget.currentDailySpend < budget.dailyLimit) {
      await this.createAlert({
        userId,
        type: 'threshold',
        message: `Daily spending threshold (${budget.alertThreshold}%) reached for ${service}`,
        currentAmount: budget.currentDailySpend,
        threshold: dailyThreshold,
        timestamp: new Date()
      });
    }

    this.budgetControls.set(budgetKey, budget);
  }

  /**
   * Initialize budget control for user and service
   */
  private async initializeBudgetControl(userId: string, service: string): Promise<BudgetControl> {
    // Get user's subscription plan to determine limits
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscriptions: { include: { plan: true } } }
    });

    let dailyLimit = 5; // Default $5/day
    let monthlyLimit = 100; // Default $100/month

    if (user?.subscriptions?.[0]?.plan) {
      const plan = user.subscriptions[0].plan;
      // Adjust limits based on plan
      if (plan.name.toLowerCase().includes('pro')) {
        dailyLimit = 25;
        monthlyLimit = 500;
      } else if (plan.name.toLowerCase().includes('enterprise')) {
        dailyLimit = 100;
        monthlyLimit = 2000;
      }
    }

    return {
      userId,
      service,
      dailyLimit,
      monthlyLimit,
      currentDailySpend: 0,
      currentMonthlySpend: 0,
      alertThreshold: 80 // 80% threshold
    };
  }

  /**
   * Create cost alert
   */
  private async createAlert(alert: CostAlert): Promise<void> {
    this.costAlerts.push(alert);
    
    // Store alert in database
    await prisma.userActivity.create({
      data: {
        userId: alert.userId,
        action: 'cost_alert',
        resource: 'budget_system',
        metadata: JSON.stringify(alert)
      }
    });

    logger.warn('Cost alert created:', alert);
  }

  /**
   * Update user spending totals
   */
  private async updateUserSpending(userId: string, cost: number): Promise<void> {
    // This would typically update a user spending record
    // For now, we'll track it in user activities
    await prisma.userActivity.create({
      data: {
        userId,
        action: 'spending_update',
        resource: 'cost_tracking',
        metadata: JSON.stringify({ cost, timestamp: new Date() })
      }
    });
  }

  /**
   * Get cost optimization recommendations
   */
  async getCostOptimizations(userId: string): Promise<CostOptimization[]> {
    const optimizations: CostOptimization[] = [];
    
    try {
      // Analyze usage patterns
      const recentUsage = await this.getUserUsage(userId, 30); // Last 30 days
      
      // Group by service
      const serviceUsage = new Map<string, UsageMetric[]>();
      recentUsage.forEach(metric => {
        if (!serviceUsage.has(metric.service)) {
          serviceUsage.set(metric.service, []);
        }
        serviceUsage.get(metric.service)!.push(metric);
      });

      // Generate optimizations for each service
      for (const [service, metrics] of serviceUsage) {
        const totalCost = metrics.reduce((sum, m) => sum + m.cost, 0);
        const avgTokens = metrics.reduce((sum, m) => sum + (m.tokens || 0), 0) / metrics.length;
        
        // Check if user could benefit from switching providers
        if (service === 'openai-gpt-4' && avgTokens < 1000) {
          const currentCost = totalCost;
          const optimizedCost = totalCost * 0.067; // GPT-3.5 is ~6.7% of GPT-4 cost
          optimizations.push({
            service,
            currentCost,
            optimizedCost,
            savings: currentCost - optimizedCost,
            recommendation: 'Consider using GPT-3.5 for simpler tasks to reduce costs by 93%',
            confidence: 0.85
          });
        }

        // Check for batch processing opportunities
        if (metrics.length > 50) {
          optimizations.push({
            service,
            currentCost: totalCost,
            optimizedCost: totalCost * 0.8,
            savings: totalCost * 0.2,
            recommendation: 'Batch similar requests together to reduce API overhead costs',
            confidence: 0.7
          });
        }
      }

      return optimizations;
    } catch (error) {
      logger.error('Failed to generate cost optimizations:', error);
      return [];
    }
  }

  /**
   * Get user usage metrics
   */
  async getUserUsage(userId: string, days: number = 30): Promise<UsageMetric[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const activities = await prisma.userActivity.findMany({
      where: {
        userId,
        action: 'api_usage',
        createdAt: { gte: startDate }
      },
      orderBy: { createdAt: 'desc' }
    });

    return activities.map(activity => {
      const metadata = JSON.parse(activity.metadata || '{}');
      return {
        userId,
        service: activity.resource || 'unknown',
        operation: metadata.operation || 'unknown',
        cost: metadata.cost || 0,
        tokens: metadata.tokens,
        timestamp: activity.createdAt,
        metadata
      };
    });
  }

  /**
   * Get user spending summary
   */
  async getSpendingSummary(userId: string): Promise<{
    daily: number;
    weekly: number;
    monthly: number;
    byService: Record<string, number>;
    alerts: CostAlert[];
  }> {
    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(dayStart.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [dailyUsage, weeklyUsage, monthlyUsage] = await Promise.all([
      this.getUserUsage(userId, 1),
      this.getUserUsage(userId, 7),
      this.getUserUsage(userId, 30)
    ]);

    const daily = dailyUsage.reduce((sum, m) => sum + m.cost, 0);
    const weekly = weeklyUsage.reduce((sum, m) => sum + m.cost, 0);
    const monthly = monthlyUsage.reduce((sum, m) => sum + m.cost, 0);

    // Group by service
    const byService: Record<string, number> = {};
    monthlyUsage.forEach(metric => {
      byService[metric.service] = (byService[metric.service] || 0) + metric.cost;
    });

    // Get user alerts
    const userAlerts = this.costAlerts.filter(alert => alert.userId === userId);

    return {
      daily,
      weekly,
      monthly,
      byService,
      alerts: userAlerts
    };
  }

  /**
   * Set budget limits for user
   */
  async setBudgetLimits(userId: string, service: string, dailyLimit: number, monthlyLimit: number): Promise<void> {
    const budgetKey = `${userId}-${service}`;
    const existing = this.budgetControls.get(budgetKey) || await this.initializeBudgetControl(userId, service);
    
    existing.dailyLimit = dailyLimit;
    existing.monthlyLimit = monthlyLimit;
    
    this.budgetControls.set(budgetKey, existing);
    
    logger.info(`Budget limits updated for ${userId}:${service}`, {
      dailyLimit,
      monthlyLimit
    });
  }

  /**
   * Reset daily spending counters (called by cron job)
   */
  async resetDailySpending(): Promise<void> {
    for (const [key, budget] of this.budgetControls) {
      budget.currentDailySpend = 0;
      this.budgetControls.set(key, budget);
    }
    logger.info('Daily spending counters reset');
  }

  /**
   * Reset monthly spending counters (called by cron job)
   */
  async resetMonthlySpending(): Promise<void> {
    for (const [key, budget] of this.budgetControls) {
      budget.currentMonthlySpend = 0;
      this.budgetControls.set(key, budget);
    }
    logger.info('Monthly spending counters reset');
  }
}

export const costManagementService = new CostManagementService();
export { CostManagementService, UsageMetric, CostAlert, BudgetControl, CostOptimization };
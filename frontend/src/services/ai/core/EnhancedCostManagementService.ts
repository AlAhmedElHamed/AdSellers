import { logger } from '../../../utils/logger';
import { db as prisma } from '../../../config/database';
import { AppError } from '../../../middleware/errorHandler';

export interface UsageMetric {
  userId: string;
  service: string;
  operation: string;
  cost: number;
  tokens?: number;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface CostAlert {
  userId: string;
  type: 'threshold' | 'limit' | 'budget' | 'optimization';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  currentAmount: number;
  threshold: number;
  timestamp: Date;
  actionRequired?: string;
}

export interface UserTier {
  name: string;
  dailyLimit: number;
  monthlyLimit: number;
  alertThreshold: number;
  features: string[];
  costPerToken: Record<string, number>;
}

export interface CostOptimization {
  service: string;
  currentCost: number;
  optimizedCost: number;
  savings: number;
  recommendation: string;
  confidence: number;
  implementationSteps: string[];
}

export interface RealTimeUsage {
  userId: string;
  currentHourSpend: number;
  currentDaySpend: number;
  currentMonthSpend: number;
  projectedDaySpend: number;
  projectedMonthSpend: number;
  remainingDailyBudget: number;
  remainingMonthlyBudget: number;
  alertLevel: 'safe' | 'warning' | 'critical' | 'exceeded';
}

export class EnhancedCostManagementService {
  private static instance: EnhancedCostManagementService;
  private usageCache = new Map<string, UsageMetric[]>();
  private alertCache = new Map<string, CostAlert[]>();
  private optimizationCache = new Map<string, CostOptimization[]>();
  
  // User tiers configuration
  private readonly userTiers: Record<string, UserTier> = {
    'free': {
      name: 'Free',
      dailyLimit: 2,
      monthlyLimit: 20,
      alertThreshold: 80,
      features: ['basic-analysis', 'simple-recommendations'],
      costPerToken: {
        'openai-gpt-3.5': 0.002,
        'website-analysis': 0.001,
        'basic-recommendations': 0.001
      }
    },
    'starter': {
      name: 'Starter',
      dailyLimit: 10,
      monthlyLimit: 100,
      alertThreshold: 85,
      features: ['advanced-analysis', 'campaign-creation', 'basic-optimization'],
      costPerToken: {
        'openai-gpt-4': 0.025,
        'openai-gpt-3.5': 0.0015,
        'anthropic-claude': 0.006,
        'website-analysis': 0.0008,
        'campaign-creation': 0.003
      }
    },
    'pro': {
      name: 'Pro',
      dailyLimit: 50,
      monthlyLimit: 500,
      alertThreshold: 90,
      features: ['all-ai-services', 'advanced-optimization', 'competitor-analysis'],
      costPerToken: {
        'openai-gpt-4': 0.02,
        'openai-gpt-3.5': 0.001,
        'anthropic-claude': 0.005,
        'google-gemini': 0.004,
        'website-analysis': 0.0005,
        'competitor-analysis': 0.002,
        'advanced-optimization': 0.004
      }
    },
    'enterprise': {
      name: 'Enterprise',
      dailyLimit: 200,
      monthlyLimit: 2000,
      alertThreshold: 95,
      features: ['unlimited-ai-services', 'custom-models', 'priority-support'],
      costPerToken: {
        'openai-gpt-4': 0.015,
        'openai-gpt-3.5': 0.0008,
        'anthropic-claude': 0.004,
        'google-gemini': 0.003,
        'custom-models': 0.01,
        'priority-processing': 0.002
      }
    }
  };

  private constructor() {
    this.startRealTimeMonitoring();
  }

  static getInstance(): EnhancedCostManagementService {
    if (!EnhancedCostManagementService.instance) {
      EnhancedCostManagementService.instance = new EnhancedCostManagementService();
    }
    return EnhancedCostManagementService.instance;
  }

  /**
   * Track usage with enhanced monitoring
   */
  async trackUsage(metric: UsageMetric): Promise<void> {
    try {
      // Get user tier
      const userTier = await this.getUserTier(metric.userId);
      
      // Calculate cost based on user tier
      if (!metric.cost && metric.tokens) {
        metric.cost = this.calculateTieredCost(metric.service, metric.tokens, userTier);
      }

      // Store in cache for real-time monitoring
      const userKey = metric.userId;
      if (!this.usageCache.has(userKey)) {
        this.usageCache.set(userKey, []);
      }
      this.usageCache.get(userKey)!.push(metric);

      // Store in database
      await this.storeUsageMetric(metric);

      // Real-time budget checking
      const realTimeUsage = await this.getRealTimeUsage(metric.userId);
      await this.checkRealTimeLimits(metric.userId, realTimeUsage, userTier);

      // Generate optimization recommendations
      await this.generateOptimizationRecommendations(metric.userId, metric.service);

      logger.info(`Enhanced usage tracked: ${metric.service} - $${metric.cost.toFixed(4)}`, {
        userId: metric.userId,
        service: metric.service,
        cost: metric.cost,
        userTier: userTier.name,
        alertLevel: realTimeUsage.alertLevel
      });
    } catch (error) {
      logger.error('Failed to track enhanced usage:', error);
      throw error;
    }
  }

  /**
   * Get user tier information
   */
  private async getUserTier(userId: string): Promise<UserTier> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { 
          subscriptions: { 
            include: { plan: true },
            where: { status: 'active' },
            orderBy: { createdAt: 'desc' },
            take: 1
          }
        }
      });

      if (!user || !user.subscriptions?.[0]?.plan) {
        return this.userTiers['free'];
      }

      const planName = user.subscriptions[0].plan.name.toLowerCase();
      
      if (planName.includes('enterprise')) return this.userTiers['enterprise'];
      if (planName.includes('pro')) return this.userTiers['pro'];
      if (planName.includes('starter')) return this.userTiers['starter'];
      
      return this.userTiers['free'];
    } catch (error) {
      logger.error('Failed to get user tier:', error);
      return this.userTiers['free'];
    }
  }

  /**
   * Calculate cost based on user tier
   */
  private calculateTieredCost(service: string, tokens: number, userTier: UserTier): number {
    const rate = userTier.costPerToken[service] || 0.001;
    return (tokens / 1000) * rate;
  }

  /**
   * Get real-time usage statistics
   */
  async getRealTimeUsage(userId: string): Promise<RealTimeUsage> {
    const now = new Date();
    const startOfHour = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours());
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    try {
      // Get usage from cache and database
      const [hourlyUsage, dailyUsage, monthlyUsage] = await Promise.all([
        this.getUsageForPeriod(userId, startOfHour, now),
        this.getUsageForPeriod(userId, startOfDay, now),
        this.getUsageForPeriod(userId, startOfMonth, now)
      ]);

      const userTier = await this.getUserTier(userId);
      
      // Calculate projections
      const hoursInDay = 24;
      const currentHour = now.getHours();
      const projectedDaySpend = currentHour > 0 ? (dailyUsage / currentHour) * hoursInDay : dailyUsage;
      
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const currentDay = now.getDate();
      const projectedMonthSpend = currentDay > 0 ? (monthlyUsage / currentDay) * daysInMonth : monthlyUsage;

      const remainingDailyBudget = Math.max(0, userTier.dailyLimit - dailyUsage);
      const remainingMonthlyBudget = Math.max(0, userTier.monthlyLimit - monthlyUsage);

      // Determine alert level
      let alertLevel: 'safe' | 'warning' | 'critical' | 'exceeded' = 'safe';
      
      if (dailyUsage >= userTier.dailyLimit || monthlyUsage >= userTier.monthlyLimit) {
        alertLevel = 'exceeded';
      } else if (dailyUsage >= userTier.dailyLimit * 0.9 || monthlyUsage >= userTier.monthlyLimit * 0.9) {
        alertLevel = 'critical';
      } else if (dailyUsage >= userTier.dailyLimit * 0.7 || monthlyUsage >= userTier.monthlyLimit * 0.7) {
        alertLevel = 'warning';
      }

      return {
        userId,
        currentHourSpend: hourlyUsage,
        currentDaySpend: dailyUsage,
        currentMonthSpend: monthlyUsage,
        projectedDaySpend,
        projectedMonthSpend,
        remainingDailyBudget,
        remainingMonthlyBudget,
        alertLevel
      };
    } catch (error) {
      logger.error('Failed to get real-time usage:', error);
      throw error;
    }
  }

  /**
   * Get usage for specific period
   */
  private async getUsageForPeriod(userId: string, startDate: Date, endDate: Date): Promise<number> {
    try {
      const result = await prisma.userActivity.aggregate({
        where: {
          userId,
          action: 'api_usage',
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        },
        _sum: {
          // Assuming cost is stored in metadata
        }
      });

      // Also check cache for very recent usage
      const cachedUsage = this.usageCache.get(userId) || [];
      const recentCachedUsage = cachedUsage
        .filter(metric => metric.timestamp >= startDate && metric.timestamp <= endDate)
        .reduce((sum, metric) => sum + metric.cost, 0);

      // Parse costs from database metadata
      const activities = await prisma.userActivity.findMany({
        where: {
          userId,
          action: 'api_usage',
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      });

      const dbUsage = activities.reduce((sum, activity) => {
        try {
          const metadata = JSON.parse(activity.metadata as string);
          return sum + (metadata.cost || 0);
        } catch {
          return sum;
        }
      }, 0);

      return dbUsage + recentCachedUsage;
    } catch (error) {
      logger.error('Failed to get usage for period:', error);
      return 0;
    }
  }

  /**
   * Check real-time limits and generate alerts
   */
  private async checkRealTimeLimits(userId: string, usage: RealTimeUsage, userTier: UserTier): Promise<void> {
    const alerts: CostAlert[] = [];

    // Daily limit checks
    if (usage.currentDaySpend >= userTier.dailyLimit) {
      alerts.push({
        userId,
        type: 'limit',
        severity: 'critical',
        message: `Daily spending limit of $${userTier.dailyLimit} exceeded`,
        currentAmount: usage.currentDaySpend,
        threshold: userTier.dailyLimit,
        timestamp: new Date(),
        actionRequired: 'API access will be limited until tomorrow'
      });
    } else if (usage.projectedDaySpend > userTier.dailyLimit) {
      alerts.push({
        userId,
        type: 'threshold',
        severity: 'high',
        message: `Projected daily spend ($${usage.projectedDaySpend.toFixed(2)}) will exceed limit`,
        currentAmount: usage.currentDaySpend,
        threshold: userTier.dailyLimit,
        timestamp: new Date(),
        actionRequired: 'Consider reducing AI usage or upgrading plan'
      });
    }

    // Monthly limit checks
    if (usage.currentMonthSpend >= userTier.monthlyLimit) {
      alerts.push({
        userId,
        type: 'limit',
        severity: 'critical',
        message: `Monthly spending limit of $${userTier.monthlyLimit} exceeded`,
        currentAmount: usage.currentMonthSpend,
        threshold: userTier.monthlyLimit,
        timestamp: new Date(),
        actionRequired: 'API access will be limited until next month'
      });
    }

    // Alert threshold checks
    const dailyThreshold = userTier.dailyLimit * (userTier.alertThreshold / 100);
    if (usage.currentDaySpend >= dailyThreshold && usage.currentDaySpend < userTier.dailyLimit) {
      alerts.push({
        userId,
        type: 'threshold',
        severity: 'medium',
        message: `Daily spending threshold (${userTier.alertThreshold}%) reached`,
        currentAmount: usage.currentDaySpend,
        threshold: dailyThreshold,
        timestamp: new Date()
      });
    }

    // Store and process alerts
    for (const alert of alerts) {
      await this.createAlert(alert);
    }
  }

  /**
   * Generate optimization recommendations
   */
  private async generateOptimizationRecommendations(userId: string, service: string): Promise<void> {
    try {
      const userTier = await this.getUserTier(userId);
      const usage = await this.getRealTimeUsage(userId);
      
      const optimizations: CostOptimization[] = [];

      // Model optimization recommendations
      if (service === 'openai-gpt-4' && userTier.costPerToken['openai-gpt-3.5']) {
        const gpt4Cost = userTier.costPerToken['openai-gpt-4'];
        const gpt35Cost = userTier.costPerToken['openai-gpt-3.5'];
        const savings = gpt4Cost - gpt35Cost;
        
        if (savings > 0) {
          optimizations.push({
            service: 'openai-gpt-4',
            currentCost: gpt4Cost,
            optimizedCost: gpt35Cost,
            savings: savings,
            recommendation: 'Consider using GPT-3.5 for simpler tasks',
            confidence: 0.8,
            implementationSteps: [
              'Identify tasks suitable for GPT-3.5',
              'Implement model selection logic',
              'Monitor quality vs cost trade-offs'
            ]
          });
        }
      }

      // Caching recommendations
      if (usage.currentDaySpend > userTier.dailyLimit * 0.5) {
        optimizations.push({
          service: 'general',
          currentCost: usage.currentDaySpend,
          optimizedCost: usage.currentDaySpend * 0.7,
          savings: usage.currentDaySpend * 0.3,
          recommendation: 'Implement aggressive caching for repeated requests',
          confidence: 0.9,
          implementationSteps: [
            'Cache website analysis results',
            'Cache AI recommendations for similar businesses',
            'Implement request deduplication'
          ]
        });
      }

      // Store optimizations
      this.optimizationCache.set(userId, optimizations);
      
      // Create optimization alerts
      for (const optimization of optimizations) {
        if (optimization.savings > 0.01) { // Only alert for meaningful savings
          await this.createAlert({
            userId,
            type: 'optimization',
            severity: 'low',
            message: `Potential savings: $${optimization.savings.toFixed(4)} - ${optimization.recommendation}`,
            currentAmount: optimization.currentCost,
            threshold: optimization.optimizedCost,
            timestamp: new Date()
          });
        }
      }
    } catch (error) {
      logger.error('Failed to generate optimization recommendations:', error);
    }
  }

  /**
   * Create and store alert
   */
  private async createAlert(alert: CostAlert): Promise<void> {
    try {
      // Store in cache
      if (!this.alertCache.has(alert.userId)) {
        this.alertCache.set(alert.userId, []);
      }
      this.alertCache.get(alert.userId)!.push(alert);

      // Store in database
      await prisma.userActivity.create({
        data: {
          userId: alert.userId,
          action: 'cost_alert',
          resource: 'cost_management',
          metadata: JSON.stringify(alert)
        }
      });

      logger.info(`Cost alert created: ${alert.type} - ${alert.severity}`, {
        userId: alert.userId,
        message: alert.message,
        currentAmount: alert.currentAmount
      });
    } catch (error) {
      logger.error('Failed to create alert:', error);
    }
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
   * Start real-time monitoring
   */
  private startRealTimeMonitoring(): void {
    // Monitor every 5 minutes
    setInterval(async () => {
      try {
        // Get all active users
        const activeUsers = Array.from(this.usageCache.keys());
        
        for (const userId of activeUsers) {
          const usage = await this.getRealTimeUsage(userId);
          const userTier = await this.getUserTier(userId);
          
          // Check for any limit violations
          if (usage.alertLevel === 'exceeded' || usage.alertLevel === 'critical') {
            await this.checkRealTimeLimits(userId, usage, userTier);
          }
        }
      } catch (error) {
        logger.error('Real-time monitoring error:', error);
      }
    }, 5 * 60 * 1000); // 5 minutes
  }

  /**
   * Get user alerts
   */
  getUserAlerts(userId: string): CostAlert[] {
    return this.alertCache.get(userId) || [];
  }

  /**
   * Get optimization recommendations
   */
  getOptimizationRecommendations(userId: string): CostOptimization[] {
    return this.optimizationCache.get(userId) || [];
  }

  /**
   * Check if user can make request
   */
  async canMakeRequest(userId: string, estimatedCost: number): Promise<{ allowed: boolean; reason?: string }> {
    try {
      const usage = await this.getRealTimeUsage(userId);
      const userTier = await this.getUserTier(userId);
      
      if (usage.currentDaySpend + estimatedCost > userTier.dailyLimit) {
        return {
          allowed: false,
          reason: `Request would exceed daily limit of $${userTier.dailyLimit}`
        };
      }
      
      if (usage.currentMonthSpend + estimatedCost > userTier.monthlyLimit) {
        return {
          allowed: false,
          reason: `Request would exceed monthly limit of $${userTier.monthlyLimit}`
        };
      }
      
      return { allowed: true };
    } catch (error) {
      logger.error('Failed to check request permission:', error);
      return { allowed: false, reason: 'Unable to verify usage limits' };
    }
  }
}

export const enhancedCostManagementService = EnhancedCostManagementService.getInstance();
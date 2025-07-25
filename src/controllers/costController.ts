import { Response } from 'express';
import { costManagementService } from '../services/CostManagementService';
import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest } from '../types/auth';
import { performanceOptimizationService } from '../services/PerformanceOptimizationService';

const prisma = new PrismaClient();

class CostController {
  /**
   * Get user's spending summary
   */
  async getSpendingSummary(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Use optimized query with caching
      const summary = await performanceOptimizationService.optimizedQuery(
        () => costManagementService.getSpendingSummary(userId),
        `spending_summary:${userId}`,
        300 // 5 minutes cache
      );
      
      res.json({
        success: true,
        data: summary
      });
    } catch (error) {
      logger.error('Failed to get spending summary:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Get detailed usage analytics
   */
  async getUsageAnalytics(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const { days = 30 } = req.query;
      
      // Use optimized query with caching for usage data
      const usage = await performanceOptimizationService.optimizedQuery(
        () => costManagementService.getUserUsage(userId, Number(days)),
        `usage_analytics:${userId}:${days}`,
        600 // 10 minutes cache
      );
      
      // Group usage by service and day
      const analytics = {
        totalCost: usage.reduce((sum, u) => sum + u.cost, 0),
        totalTokens: usage.reduce((sum, u) => sum + (u.tokens || 0), 0),
        requestCount: usage.length,
        averageCostPerRequest: usage.length > 0 ? usage.reduce((sum, u) => sum + u.cost, 0) / usage.length : 0,
        
        // Group by service
        byService: usage.reduce((acc, u) => {
          if (!acc[u.service]) {
            acc[u.service] = { cost: 0, tokens: 0, requests: 0 };
          }
          acc[u.service].cost += u.cost;
          acc[u.service].tokens += u.tokens || 0;
          acc[u.service].requests += 1;
          return acc;
        }, {} as Record<string, { cost: number; tokens: number; requests: number }>),
        
        // Group by day
        byDay: usage.reduce((acc, u) => {
          const day = u.timestamp.toISOString().split('T')[0];
          if (!acc[day]) {
            acc[day] = { cost: 0, tokens: 0, requests: 0 };
          }
          acc[day].cost += u.cost;
          acc[day].tokens += u.tokens || 0;
          acc[day].requests += 1;
          return acc;
        }, {} as Record<string, { cost: number; tokens: number; requests: number }>),
        
        // Recent usage trend
        trend: this.calculateTrend(usage)
      };

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      logger.error('Failed to get usage analytics:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Get cost optimization recommendations
   */
  async getOptimizations(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Use optimized query with caching for cost optimizations
      const optimizations = await performanceOptimizationService.optimizedQuery(
        () => costManagementService.getCostOptimizations(userId),
        `cost_optimizations:${userId}`,
        1800 // 30 minutes cache
      );
      
      res.json({
        success: true,
        data: {
          optimizations,
          totalPotentialSavings: optimizations.reduce((sum, opt) => sum + opt.savings, 0),
          recommendationCount: optimizations.length
        }
      });
    } catch (error) {
      logger.error('Failed to get cost optimizations:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Set budget limits
   */
  async setBudgetLimits(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const { service, dailyLimit, monthlyLimit } = req.body;
      
      if (!service || dailyLimit === undefined || monthlyLimit === undefined) {
        return res.status(400).json({ 
          error: 'Missing required fields: service, dailyLimit, monthlyLimit' 
        });
      }

      if (dailyLimit < 0 || monthlyLimit < 0) {
        return res.status(400).json({ 
          error: 'Budget limits must be non-negative' 
        });
      }

      if (dailyLimit * 31 < monthlyLimit) {
        return res.status(400).json({ 
          error: 'Monthly limit should not exceed daily limit × 31' 
        });
      }

      await costManagementService.setBudgetLimits(userId, service, dailyLimit, monthlyLimit);
      
      res.json({
        success: true,
        message: 'Budget limits updated successfully'
      });
    } catch (error) {
      logger.error('Failed to set budget limits:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Get current budget limits
   */
  async getBudgetLimits(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Get user's subscription to determine default limits with caching
      const user = await performanceOptimizationService.optimizedQuery(
        () => prisma.user.findUnique({
          where: { id: userId },
          include: {
            subscriptions: {
              where: { status: 'active' },
              include: { plan: true }
            }
          }
        }),
        `user_subscription:${userId}`,
        900 // 15 minutes cache
      );

      let tierLimits = {
        daily: 5,
        monthly: 100,
        tier: 'free'
      };

      if (user?.subscriptions?.[0]?.plan) {
        const plan = user.subscriptions[0].plan;
        if (plan.name.toLowerCase().includes('enterprise')) {
          tierLimits = { daily: 100, monthly: 2000, tier: 'enterprise' };
        } else if (plan.name.toLowerCase().includes('pro')) {
          tierLimits = { daily: 25, monthly: 500, tier: 'pro' };
        }
      }

      res.json({
        success: true,
        data: {
          tierLimits,
          services: [
            'ai-openai',
            'ai-anthropic', 
            'ai-analysis',
            'website-analysis',
            'content-generation'
          ]
        }
      });
    } catch (error) {
      logger.error('Failed to get budget limits:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Get cost alerts
   */
  async getCostAlerts(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const { days = 7 } = req.query;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - Number(days));

      // Use optimized query with caching for cost alerts
      const alerts = await performanceOptimizationService.optimizedQuery(
        () => prisma.userActivity.findMany({
          where: {
            userId,
            action: 'cost_alert',
            createdAt: { gte: startDate }
          },
          orderBy: { createdAt: 'desc' }
        }),
        `cost_alerts:${userId}:${days}`,
        300 // 5 minutes cache
      );

      const formattedAlerts = alerts.map(alert => {
        const metadata = JSON.parse(alert.metadata || '{}');
        return {
          id: alert.id,
          type: metadata.type,
          message: metadata.message,
          currentAmount: metadata.currentAmount,
          threshold: metadata.threshold,
          timestamp: alert.createdAt
        };
      });

      res.json({
        success: true,
        data: formattedAlerts
      });
    } catch (error) {
      logger.error('Failed to get cost alerts:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Get cost comparison across time periods
   */
  async getCostComparison(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Use optimized queries with caching for cost comparison data
      const [currentWeek, previousWeek, currentMonth, previousMonth] = await Promise.all([
        performanceOptimizationService.optimizedQuery(
          () => costManagementService.getUserUsage(userId, 7),
          `usage_current_week:${userId}`,
          300 // 5 minutes cache
        ),
        performanceOptimizationService.optimizedQuery(
          () => this.getUserUsageForPeriod(userId, 14, 7),
          `usage_previous_week:${userId}`,
          600 // 10 minutes cache
        ),
        performanceOptimizationService.optimizedQuery(
          () => costManagementService.getUserUsage(userId, 30),
          `usage_current_month:${userId}`,
          600 // 10 minutes cache
        ),
        performanceOptimizationService.optimizedQuery(
          () => this.getUserUsageForPeriod(userId, 60, 30),
          `usage_previous_month:${userId}`,
          1800 // 30 minutes cache
        )
      ]);

      const comparison = {
        weekly: {
          current: currentWeek.reduce((sum, u) => sum + u.cost, 0),
          previous: previousWeek.reduce((sum, u) => sum + u.cost, 0),
          change: 0,
          changePercent: 0
        },
        monthly: {
          current: currentMonth.reduce((sum, u) => sum + u.cost, 0),
          previous: previousMonth.reduce((sum, u) => sum + u.cost, 0),
          change: 0,
          changePercent: 0
        }
      };

      // Calculate changes
      comparison.weekly.change = comparison.weekly.current - comparison.weekly.previous;
      comparison.weekly.changePercent = comparison.weekly.previous > 0 
        ? (comparison.weekly.change / comparison.weekly.previous) * 100 
        : 0;

      comparison.monthly.change = comparison.monthly.current - comparison.monthly.previous;
      comparison.monthly.changePercent = comparison.monthly.previous > 0 
        ? (comparison.monthly.change / comparison.monthly.previous) * 100 
        : 0;

      res.json({
        success: true,
        data: comparison
      });
    } catch (error) {
      logger.error('Failed to get cost comparison:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Calculate usage trend
   */
  private calculateTrend(usage: any[]): 'increasing' | 'decreasing' | 'stable' {
    if (usage.length < 2) return 'stable';
    
    const sortedUsage = usage.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    const firstHalf = sortedUsage.slice(0, Math.floor(sortedUsage.length / 2));
    const secondHalf = sortedUsage.slice(Math.floor(sortedUsage.length / 2));
    
    const firstHalfAvg = firstHalf.reduce((sum, u) => sum + u.cost, 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((sum, u) => sum + u.cost, 0) / secondHalf.length;
    
    const changePercent = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;
    
    if (changePercent > 10) return 'increasing';
    if (changePercent < -10) return 'decreasing';
    return 'stable';
  }

  /**
   * Get usage for a specific period
   */
  private async getUserUsageForPeriod(userId: string, daysAgo: number, duration: number) {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() - daysAgo);
    
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - duration);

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
}

export default new CostController();
import { Response, NextFunction } from 'express';
import { costManagementService, UsageMetric } from '../services/CostManagementService';
import { logger } from '../utils/logger';
import { AuthenticatedRequest } from '../types/auth';

interface UsageTrackingOptions {
  service: string;
  operation: string;
  estimateTokens?: (req: Request, res: Response) => number;
  calculateCost?: (req: Request, res: Response) => number;
  metadata?: (req: Request, res: Response) => Record<string, any>;
}

/**
 * Middleware to track API usage and costs
 */
export function trackUsage(options: UsageTrackingOptions) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    
    // Store original res.json to intercept response
    const originalJson = res.json;
    let responseData: any;
    let tokens = 0;
    let cost = 0;

    res.json = function(data: any) {
      responseData = data;
      return originalJson.call(this, data);
    };

    // Continue to next middleware
    next();

    // Track usage after response is sent
    res.on('finish', async () => {
      try {
        const userId = req.user?.id;
        if (!userId) {
          logger.warn('Usage tracking skipped: No authenticated user');
          return;
        }

        const endTime = Date.now();
        const duration = endTime - startTime;

        // Calculate tokens if estimator provided
        if (options.estimateTokens) {
          tokens = options.estimateTokens(req, res);
        } else {
          // Default token estimation based on request/response size
          const requestSize = JSON.stringify(req.body || {}).length;
          const responseSize = JSON.stringify(responseData || {}).length;
          tokens = Math.ceil((requestSize + responseSize) / 4); // ~4 chars per token
        }

        // Calculate cost if calculator provided
        if (options.calculateCost) {
          cost = options.calculateCost(req, res);
        }

        // Gather metadata
        const metadata = {
          method: req.method,
          path: req.path,
          statusCode: res.statusCode,
          duration,
          requestSize: JSON.stringify(req.body || {}).length,
          responseSize: JSON.stringify(responseData || {}).length,
          userAgent: req.get('User-Agent'),
          ip: req.ip,
          ...(options.metadata ? options.metadata(req, res) : {})
        };

        // Track the usage
        const usageMetric: UsageMetric = {
          userId,
          service: options.service,
          operation: options.operation,
          cost,
          tokens,
          timestamp: new Date(),
          metadata
        };

        await costManagementService.trackUsage(usageMetric);

      } catch (error) {
        logger.error('Failed to track usage:', error);
      }
    });
  };
}

/**
 * Middleware to check budget limits before processing request
 */
export function checkBudgetLimits(service: string) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next();
      }

      // Get user's spending summary
      const summary = await costManagementService.getSpendingSummary(userId);
      
      // Check for active limit alerts
      const limitAlerts = summary.alerts.filter(alert => 
        alert.type === 'limit' && 
        alert.timestamp > new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
      );

      if (limitAlerts.length > 0) {
        return res.status(429).json({
          error: 'Budget limit exceeded',
          message: 'Your daily or monthly spending limit has been reached',
          alerts: limitAlerts,
          spendingSummary: summary
        });
      }

      next();
    } catch (error) {
      logger.error('Budget check failed:', error);
      next(); // Continue on error to avoid blocking requests
    }
  };
}

/**
 * Middleware for tier-based feature restrictions
 */
export function requireTier(requiredTier: 'free' | 'pro' | 'enterprise') {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      // Get user's subscription
      const { PrismaClient } = require('@prisma/client');
      const prisma = new PrismaClient();
      
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          subscriptions: {
            where: { status: 'active' },
            include: { plan: true }
          }
        }
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Determine user's tier
      let userTier = 'free';
      if (user.subscriptions.length > 0) {
        const planName = user.subscriptions[0].plan.name.toLowerCase();
        if (planName.includes('enterprise')) {
          userTier = 'enterprise';
        } else if (planName.includes('pro')) {
          userTier = 'pro';
        }
      }

      // Check tier hierarchy
      const tierHierarchy = { free: 0, pro: 1, enterprise: 2 };
      const userTierLevel = tierHierarchy[userTier as keyof typeof tierHierarchy];
      const requiredTierLevel = tierHierarchy[requiredTier];

      if (userTierLevel < requiredTierLevel) {
        return res.status(403).json({
          error: 'Insufficient subscription tier',
          message: `This feature requires ${requiredTier} tier or higher`,
          currentTier: userTier,
          requiredTier
        });
      }

      next();
    } catch (error) {
      logger.error('Tier check failed:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}

/**
 * Middleware to track AI service usage with specific cost calculations
 */
export function trackAIUsage(service: 'openai' | 'anthropic' | 'analysis', operation: string) {
  return trackUsage({
    service: `ai-${service}`,
    operation,
    estimateTokens: (req, res) => {
      // More accurate token estimation for AI services
      const prompt = req.body?.prompt || req.body?.message || '';
      const response = res.locals?.aiResponse || '';
      
      // Estimate tokens (roughly 4 characters per token)
      const promptTokens = Math.ceil(prompt.length / 4);
      const responseTokens = Math.ceil(response.length / 4);
      
      return promptTokens + responseTokens;
    },
    calculateCost: (req, res) => {
      const tokens = res.locals?.tokenCount || 0;
      
      // Service-specific pricing
      const pricing = {
        'ai-openai': 0.002, // GPT-3.5 pricing per 1K tokens
        'ai-anthropic': 0.008, // Claude pricing per 1K tokens
        'ai-analysis': 0.001 // Custom analysis pricing
      };
      
      const rate = pricing[`ai-${service}` as keyof typeof pricing] || 0.001;
      return (tokens / 1000) * rate;
    },
    metadata: (req, res) => ({
      model: req.body?.model || 'default',
      promptLength: (req.body?.prompt || '').length,
      responseLength: (res.locals?.aiResponse || '').length,
      processingTime: res.locals?.processingTime || 0
    })
  });
}

/**
 * Middleware to enforce rate limits based on subscription tier
 */
export function tierBasedRateLimit() {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next();
      }

      // Get user's tier-specific limits
      const { PrismaClient } = require('@prisma/client');
      const prisma = new PrismaClient();
      
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          subscriptions: {
            where: { status: 'active' },
            include: { plan: true }
          }
        }
      });

      // Determine rate limits based on tier
      let requestsPerHour = 100; // Free tier default
      if (user?.subscriptions.length > 0) {
        const planName = user.subscriptions[0].plan.name.toLowerCase();
        if (planName.includes('enterprise')) {
          requestsPerHour = 10000;
        } else if (planName.includes('pro')) {
          requestsPerHour = 1000;
        }
      }

      // Check current usage
      const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentRequests = await prisma.userActivity.count({
        where: {
          userId,
          action: 'api_usage',
          createdAt: { gte: hourAgo }
        }
      });

      if (recentRequests >= requestsPerHour) {
        return res.status(429).json({
          error: 'Rate limit exceeded',
          message: `You have exceeded your hourly limit of ${requestsPerHour} requests`,
          resetTime: new Date(Date.now() + 60 * 60 * 1000).toISOString()
        });
      }

      next();
    } catch (error) {
      logger.error('Tier-based rate limit check failed:', error);
      next(); // Continue on error
    }
  };
}
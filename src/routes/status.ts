import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate } from '../middleware/auth';
import { enhancedMonitoringService } from '../services/ai/core/EnhancedMonitoringService';
import { enhancedCostManagementService } from '../services/ai/core/EnhancedCostManagementService';
import { ErrorHandlingService } from '../services/ai/core/ErrorHandlingService';
import { logger } from '../utils/logger';
import { db as prisma } from '../config/database';

const router = Router();

/**
 * Get comprehensive system status
 * GET /api/v1/status/system
 */
router.get('/system', asyncHandler(async (req: Request, res: Response) => {
  try {
    const systemStatus = enhancedMonitoringService.getSystemStatus();
    
    // Get additional system information
    const [dbStatus, errorStats] = await Promise.all([
      checkDatabaseStatus(),
      getErrorStatistics()
    ]);
    
    const response = {
      overall: systemStatus.overall,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
      uptime: process.uptime(),
      system: {
        metrics: systemStatus.metrics,
        database: dbStatus,
        services: systemStatus.serviceHealth,
        errors: errorStats
      },
      alerts: {
        active: systemStatus.activeAlerts.length,
        critical: systemStatus.activeAlerts.filter(a => a.severity === 'critical').length,
        high: systemStatus.activeAlerts.filter(a => a.severity === 'high').length,
        medium: systemStatus.activeAlerts.filter(a => a.severity === 'medium').length,
        low: systemStatus.activeAlerts.filter(a => a.severity === 'low').length
      },
      phase1Status: {
        errorHandling: 'implemented',
        costManagement: 'implemented',
        monitoring: 'implemented',
        metaAdsIntegration: 'implemented',
        websiteAnalysis: 'implemented',
        aiServices: 'implemented'
      }
    };
    
    const statusCode = systemStatus.overall === 'healthy' ? 200 : 
                      systemStatus.overall === 'degraded' ? 206 : 503;
    
    res.status(statusCode).json(response);
  } catch (error) {
    logger.error('Failed to get system status:', error);
    res.status(500).json({
      overall: 'down',
      error: 'Failed to retrieve system status',
      timestamp: new Date().toISOString()
    });
  }
}));

/**
 * Get user-specific status and usage
 * GET /api/v1/status/user
 */
router.get('/user', authenticate, asyncHandler(async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    
    // Get user's real-time usage
    const usage = await enhancedCostManagementService.getRealTimeUsage(userId);
    
    // Get user's alerts
    const alerts = enhancedCostManagementService.getUserAlerts(userId);
    
    // Get optimization recommendations
    const optimizations = enhancedCostManagementService.getOptimizationRecommendations(userId);
    
    // Get recent activity
    const recentActivity = await getUserRecentActivity(userId);
    
    const response = {
      userId,
      timestamp: new Date().toISOString(),
      usage: {
        current: {
          hourly: usage.currentHourSpend,
          daily: usage.currentDaySpend,
          monthly: usage.currentMonthSpend
        },
        projected: {
          daily: usage.projectedDaySpend,
          monthly: usage.projectedMonthSpend
        },
        remaining: {
          daily: usage.remainingDailyBudget,
          monthly: usage.remainingMonthlyBudget
        },
        alertLevel: usage.alertLevel
      },
      alerts: {
        total: alerts.length,
        unresolved: alerts.filter(a => !a.resolved).length,
        byType: {
          cost: alerts.filter(a => a.type === 'threshold' || a.type === 'limit').length,
          optimization: alerts.filter(a => a.type === 'optimization').length
        }
      },
      optimizations: {
        available: optimizations.length,
        totalPotentialSavings: optimizations.reduce((sum, opt) => sum + opt.savings, 0),
        highConfidence: optimizations.filter(opt => opt.confidence > 0.8).length
      },
      activity: recentActivity,
      services: {
        metaAds: await checkUserMetaAdsStatus(userId),
        aiServices: await checkUserAIServicesStatus(userId)
      }
    };
    
    res.json(response);
  } catch (error) {
    logger.error('Failed to get user status:', error);
    res.status(500).json({
      error: 'Failed to retrieve user status',
      timestamp: new Date().toISOString()
    });
  }
}));

/**
 * Get service-specific status
 * GET /api/v1/status/service/:serviceName
 */
router.get('/service/:serviceName', asyncHandler(async (req: Request, res: Response) => {
  try {
    const { serviceName } = req.params;
    const systemStatus = enhancedMonitoringService.getSystemStatus();
    
    const serviceHealth = systemStatus.serviceHealth.find(s => s.service === serviceName);
    
    if (!serviceHealth) {
      return res.status(404).json({
        error: 'Service not found',
        availableServices: systemStatus.serviceHealth.map(s => s.service)
      });
    }
    
    // Get service-specific metrics
    const serviceMetrics = await getServiceMetrics(serviceName);
    
    const response = {
      service: serviceName,
      status: serviceHealth.status,
      health: serviceHealth,
      metrics: serviceMetrics,
      alerts: systemStatus.activeAlerts.filter(alert => 
        alert.type === 'ai_service' && alert.metrics.service === serviceName
      ),
      timestamp: new Date().toISOString()
    };
    
    const statusCode = serviceHealth.status === 'healthy' ? 200 : 
                      serviceHealth.status === 'degraded' ? 206 : 503;
    
    res.status(statusCode).json(response);
  } catch (error) {
    logger.error(`Failed to get service status for ${req.params.serviceName}:`, error);
    res.status(500).json({
      error: 'Failed to retrieve service status',
      timestamp: new Date().toISOString()
    });
  }
}));

/**
 * Get Phase 1 implementation status
 * GET /api/v1/status/phase1
 */
router.get('/phase1', asyncHandler(async (req: Request, res: Response) => {
  try {
    const phase1Status = await getPhase1ImplementationStatus();
    
    res.json({
      phase: 'Phase 1',
      timestamp: new Date().toISOString(),
      overall: phase1Status.overall,
      components: phase1Status.components,
      completionPercentage: phase1Status.completionPercentage,
      nextSteps: phase1Status.nextSteps,
      issues: phase1Status.issues
    });
  } catch (error) {
    logger.error('Failed to get Phase 1 status:', error);
    res.status(500).json({
      error: 'Failed to retrieve Phase 1 status',
      timestamp: new Date().toISOString()
    });
  }
}));

/**
 * Get real-time metrics
 * GET /api/v1/status/metrics
 */
router.get('/metrics', asyncHandler(async (req: Request, res: Response) => {
  try {
    const systemStatus = enhancedMonitoringService.getSystemStatus();
    
    if (!systemStatus.metrics) {
      return res.status(503).json({
        error: 'Metrics not available',
        timestamp: new Date().toISOString()
      });
    }
    
    res.json({
      timestamp: new Date().toISOString(),
      metrics: systemStatus.metrics,
      performance: {
        responseTime: systemStatus.metrics.responseTime,
        throughput: systemStatus.metrics.throughput,
        errorRate: systemStatus.metrics.errorRate,
        cacheHitRate: systemStatus.metrics.cacheHitRate
      },
      resources: {
        cpuUsage: systemStatus.metrics.cpuUsage,
        memoryUsage: systemStatus.metrics.memoryUsage,
        activeConnections: systemStatus.metrics.activeConnections
      },
      services: systemStatus.metrics.aiServiceHealth
    });
  } catch (error) {
    logger.error('Failed to get metrics:', error);
    res.status(500).json({
      error: 'Failed to retrieve metrics',
      timestamp: new Date().toISOString()
    });
  }
}));

// Helper functions

async function checkDatabaseStatus() {
  try {
    const start = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const responseTime = Date.now() - start;
    
    return {
      status: responseTime > 1000 ? 'degraded' : 'healthy',
      responseTime,
      lastCheck: new Date().toISOString()
    };
  } catch (error) {
    return {
      status: 'down',
      error: error.message,
      lastCheck: new Date().toISOString()
    };
  }
}

async function getErrorStatistics() {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const [hourlyErrors, dailyErrors, totalErrors] = await Promise.all([
      prisma.userActivity.count({
        where: {
          action: { contains: 'error' },
          createdAt: { gte: oneHourAgo }
        }
      }),
      prisma.userActivity.count({
        where: {
          action: { contains: 'error' },
          createdAt: { gte: oneDayAgo }
        }
      }),
      prisma.userActivity.count({
        where: {
          action: { contains: 'error' }
        }
      })
    ]);
    
    return {
      hourly: hourlyErrors,
      daily: dailyErrors,
      total: totalErrors,
      lastHourRate: hourlyErrors / 60, // errors per minute
      lastDayRate: dailyErrors / (24 * 60) // errors per minute
    };
  } catch (error) {
    return {
      error: 'Failed to get error statistics'
    };
  }
}

async function getUserRecentActivity(userId: string) {
  try {
    const activities = await prisma.userActivity.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10
    });
    
    return {
      total: activities.length,
      recent: activities.map(activity => ({
        action: activity.action,
        resource: activity.resource,
        timestamp: activity.createdAt
      }))
    };
  } catch (error) {
    return {
      error: 'Failed to get user activity'
    };
  }
}

async function checkUserMetaAdsStatus(userId: string) {
  try {
    // Check if user has Meta Ads connection
    const connection = await prisma.userActivity.findFirst({
      where: {
        userId,
        action: 'meta_ads_connected'
      },
      orderBy: { createdAt: 'desc' }
    });
    
    return {
      connected: !!connection,
      lastConnection: connection?.createdAt,
      status: connection ? 'active' : 'not_connected'
    };
  } catch (error) {
    return {
      status: 'unknown',
      error: 'Failed to check Meta Ads status'
    };
  }
}

async function checkUserAIServicesStatus(userId: string) {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    
    const aiUsage = await prisma.userActivity.count({
      where: {
        userId,
        action: 'api_usage',
        createdAt: { gte: oneHourAgo }
      }
    });
    
    return {
      recentUsage: aiUsage,
      status: aiUsage > 0 ? 'active' : 'idle',
      lastHour: aiUsage
    };
  } catch (error) {
    return {
      status: 'unknown',
      error: 'Failed to check AI services status'
    };
  }
}

async function getServiceMetrics(serviceName: string) {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    
    const [usage, errors] = await Promise.all([
      prisma.userActivity.count({
        where: {
          resource: serviceName,
          createdAt: { gte: oneHourAgo }
        }
      }),
      prisma.userActivity.count({
        where: {
          resource: serviceName,
          action: { contains: 'error' },
          createdAt: { gte: oneHourAgo }
        }
      })
    ]);
    
    return {
      hourlyUsage: usage,
      hourlyErrors: errors,
      errorRate: usage > 0 ? errors / usage : 0,
      availability: usage > 0 ? ((usage - errors) / usage) * 100 : 100
    };
  } catch (error) {
    return {
      error: 'Failed to get service metrics'
    };
  }
}

async function getPhase1ImplementationStatus() {
  const components = {
    errorHandling: {
      name: 'Enhanced Error Handling',
      status: 'completed',
      features: [
        'Fallback strategies implemented',
        'Error logging and tracking',
        'Automatic error recovery',
        'Context-aware error handling'
      ]
    },
    costManagement: {
      name: 'Enhanced Cost Management',
      status: 'completed',
      features: [
        'Real-time usage tracking',
        'User tier-based limits',
        'Cost optimization recommendations',
        'Budget alerts and monitoring'
      ]
    },
    monitoring: {
      name: 'Enhanced Monitoring',
      status: 'completed',
      features: [
        'System metrics collection',
        'Performance monitoring',
        'Service health checks',
        'Alert management'
      ]
    },
    metaAdsIntegration: {
      name: 'Meta Ads Integration',
      status: 'completed',
      features: [
        'OAuth authentication',
        'Campaign creation',
        'Ad account management',
        'Performance tracking'
      ]
    },
    websiteAnalysis: {
      name: 'Website Analysis Service',
      status: 'completed',
      features: [
        'Multiple scraping strategies',
        'Fallback mechanisms',
        'Content analysis',
        'Error recovery'
      ]
    },
    aiServices: {
      name: 'AI Services Integration',
      status: 'completed',
      features: [
        'Multi-provider support',
        'Intelligent routing',
        'Cost optimization',
        'Performance monitoring'
      ]
    }
  };
  
  const completedComponents = Object.values(components).filter(c => c.status === 'completed').length;
  const totalComponents = Object.keys(components).length;
  const completionPercentage = (completedComponents / totalComponents) * 100;
  
  return {
    overall: completionPercentage === 100 ? 'completed' : 'in_progress',
    components,
    completionPercentage,
    nextSteps: [
      'Phase 2: Enhanced AI Intelligence',
      'Advanced competitor research',
      'Smart recommendation engine',
      'Comprehensive testing suite'
    ],
    issues: [] // No known issues for Phase 1
  };
}

export { router as statusRoutes };
import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
// import { ErrorHandlingService } from '../services/ai/core/ErrorHandlingService';
// import { enhancedCostManagementService } from '../services/ai/core/EnhancedCostManagementService';
// import { enhancedMonitoringService } from '../services/ai/core/EnhancedMonitoringService';
import { AppError } from './errorHandler';
import { v4 as uuidv4 } from 'uuid';

// Extend Request interface to include enhanced tracking
declare global {
  namespace Express {
    interface Request {
      sessionId?: string;
      startTime?: number;
      estimatedCost?: number;
      userId?: string;
      serviceUsed?: string;
      operationType?: string;
    }
  }
}

/**
 * Enhanced request tracking middleware
 */
export const requestTrackingMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Generate session ID for request tracking
  req.sessionId = uuidv4();
  req.startTime = Date.now();
  
  // Extract user ID from various sources
  req.userId = req.user?.id || req.headers['x-user-id'] as string || 'anonymous';
  
  // Track request start (temporarily disabled)
  // if (req.userId !== 'anonymous') {
  //   enhancedMonitoringService.trackUserSession(req.userId, req.sessionId);
  // }
  
  // Log request start
  logger.info('Request started', {
    sessionId: req.sessionId,
    userId: req.userId,
    method: req.method,
    path: req.path,
    userAgent: req.headers['user-agent']
  });
  
  next();
};

/**
 * Cost estimation middleware
 */
export const costEstimationMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId || req.userId === 'anonymous') {
      return next();
    }

    // Estimate cost based on endpoint and request size
    req.estimatedCost = estimateRequestCost(req);
    
    // Check if user can make this request (temporarily disabled)
    // const permission = await enhancedCostManagementService.canMakeRequest(
    //   req.userId,
    //   req.estimatedCost
    // );
    
    // if (!permission.allowed) {
    //   throw new AppError(429, permission.reason || 'Request limit exceeded');
    // }
    const permission = { allowed: true }; // Temporary bypass
    
    logger.debug('Cost estimation completed', {
      sessionId: req.sessionId,
      userId: req.userId,
      estimatedCost: req.estimatedCost,
      allowed: permission.allowed
    });
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Service identification middleware
 */
export const serviceIdentificationMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Identify which service will be used based on the route
  const path = req.path.toLowerCase();
  
  if (path.includes('/ai/') || path.includes('/analyze')) {
    if (path.includes('/website')) {
      req.serviceUsed = 'website-analysis';
      req.operationType = 'website_analysis';
    } else if (path.includes('/campaign')) {
      req.serviceUsed = 'campaign-creation';
      req.operationType = 'campaign_creation';
    } else if (path.includes('/competitor')) {
      req.serviceUsed = 'competitor-analysis';
      req.operationType = 'competitor_analysis';
    } else {
      req.serviceUsed = 'general-ai';
      req.operationType = 'ai_request';
    }
  } else if (path.includes('/meta-ads')) {
    req.serviceUsed = 'meta-ads';
    req.operationType = 'meta_ads_operation';
  } else {
    req.serviceUsed = 'general';
    req.operationType = 'general_request';
  }
  
  logger.debug('Service identified', {
    sessionId: req.sessionId,
    serviceUsed: req.serviceUsed,
    operationType: req.operationType
  });
  
  next();
};

/**
 * Enhanced error handling middleware
 */
export const enhancedErrorHandlingMiddleware = async (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // const errorHandlingService = ErrorHandlingService.getInstance(); // temporarily disabled
  
  try {
    // Create error context
    const errorContext = {
      userId: req.userId || 'anonymous',
      sessionId: req.sessionId || 'unknown',
      service: req.serviceUsed || 'unknown',
      operation: req.operationType || 'unknown',
      requestData: {
        method: req.method,
        path: req.path,
        headers: req.headers,
        body: req.body
      },
      timestamp: new Date()
    };
    
    // Handle error with fallback strategies (temporarily disabled)
    // const result = await errorHandlingService.handleError(error, errorContext);
    const result = { fallbackExecuted: false, fallbackResult: null, strategy: null }; // temporary mock
    
    // Update session metrics (temporarily disabled)
    // if (req.sessionId && req.userId !== 'anonymous') {
    //   enhancedMonitoringService.updateSessionMetrics(req.sessionId, {
    //     errorsCount: 1
    //   });
    // }
    
    // If fallback was successful, return fallback result (temporarily disabled)
    // if (result.fallbackExecuted && result.fallbackResult) {
    //   logger.info('Fallback strategy executed successfully', {
    //     sessionId: req.sessionId,
    //     errorType: error.constructor.name,
    //     fallbackStrategy: result.strategy
    //   });
    //   
    //   return res.status(200).json({
    //     success: true,
    //     data: result.fallbackResult,
    //     fallback: true,
    //     strategy: result.strategy,
    //     message: 'Request completed using fallback strategy'
    //   });
    // }
    
    // If no fallback or fallback failed, return error response
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal server error';
    
    logger.error('Request failed with error', {
      sessionId: req.sessionId,
      userId: req.userId,
      error: message,
      statusCode,
      stack: error.stack
    });
    
    res.status(statusCode).json({
      success: false,
      error: {
        message,
        code: error.code || 'UNKNOWN_ERROR',
        sessionId: req.sessionId
      }
    });
    
  } catch (handlingError) {
    logger.error('Error in enhanced error handling middleware:', handlingError);
    
    res.status(500).json({
      success: false,
      error: {
        message: 'Internal server error',
        code: 'ERROR_HANDLER_FAILED',
        sessionId: req.sessionId
      }
    });
  }
};

/**
 * Response tracking middleware
 */
export const responseTrackingMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Capture original send method
  const originalSend = res.send;
  
  res.send = function(data: any) {
    // Calculate response time
    const responseTime = req.startTime ? Date.now() - req.startTime : 0;
    
    // Track usage if this was a paid operation (temporarily disabled)
    // if (req.userId && req.userId !== 'anonymous' && req.serviceUsed && req.estimatedCost) {
    //   enhancedCostManagementService.trackUsage({
    //     userId: req.userId,
    //     service: req.serviceUsed,
    //     operation: req.operationType || 'unknown',
    //     cost: req.estimatedCost,
    //     timestamp: new Date(),
    //     metadata: {
    //       sessionId: req.sessionId,
    //       responseTime,
    //       statusCode: res.statusCode,
    //       responseSize: Buffer.byteLength(JSON.stringify(data), 'utf8')
    //     }
    //   }).catch(error => {
    //     logger.error('Failed to track usage:', error);
    //   });
    // }
    
    // Update session metrics (temporarily disabled)
    // if (req.sessionId && req.userId !== 'anonymous') {
    //   enhancedMonitoringService.updateSessionMetrics(req.sessionId, {
    //     actionsCount: 1,
    //     averageResponseTime: responseTime,
    //     totalCost: req.estimatedCost || 0,
    //     servicesUsed: req.serviceUsed ? [req.serviceUsed] : []
    //   });
    // }
    
    // Log response
    logger.info('Request completed', {
      sessionId: req.sessionId,
      userId: req.userId,
      statusCode: res.statusCode,
      responseTime,
      cost: req.estimatedCost
    });
    
    // Call original send method
    return originalSend.call(this, data);
  };
  
  next();
};

/**
 * Session cleanup middleware
 */
export const sessionCleanupMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Clean up session when response is finished
  res.on('finish', () => {
    if (req.sessionId && req.userId !== 'anonymous') {
      // End session after a delay to allow for any final processing (temporarily disabled)
      // setTimeout(() => {
      //   enhancedMonitoringService.endUserSession(req.sessionId!)
      //     .catch(error => {
      //       logger.error('Failed to end user session:', error);
      //     });
      // }, 1000);
    }
  });
  
  next();
};

/**
 * Estimate request cost based on endpoint and data
 */
function estimateRequestCost(req: Request): number {
  const path = req.path.toLowerCase();
  const bodySize = req.body ? JSON.stringify(req.body).length : 0;
  
  // Base cost estimation
  let baseCost = 0.001; // $0.001 default
  
  if (path.includes('/ai/') || path.includes('/analyze')) {
    if (path.includes('/website')) {
      baseCost = 0.005; // Website analysis
    } else if (path.includes('/campaign')) {
      baseCost = 0.01; // Campaign creation
    } else if (path.includes('/competitor')) {
      baseCost = 0.008; // Competitor analysis
    } else {
      baseCost = 0.003; // General AI
    }
  } else if (path.includes('/meta-ads')) {
    baseCost = 0.002; // Meta Ads operations
  }
  
  // Adjust based on request size
  const sizeMultiplier = Math.max(1, bodySize / 1000); // 1KB baseline
  
  return baseCost * sizeMultiplier;
}

/**
 * Health check middleware
 */
export const healthCheckMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (req.path === '/health' || req.path === '/api/health') {
    // const systemStatus = enhancedMonitoringService.getSystemStatus(); // temporarily disabled
    const systemStatus = { overall: 'healthy', serviceHealth: [], metrics: null, activeAlerts: [] }; // temporary mock
    
    const statusCode = systemStatus.overall === 'healthy' ? 200 : 
                      systemStatus.overall === 'degraded' ? 206 : 503;
    
    return res.status(statusCode).json({
      status: systemStatus.overall,
      timestamp: new Date().toISOString(),
      services: systemStatus.serviceHealth.map(service => ({
        name: service.service,
        status: service.status,
        responseTime: service.responseTime,
        uptime: service.uptime
      })),
      metrics: systemStatus.metrics ? {
        cpuUsage: systemStatus.metrics.cpuUsage,
        memoryUsage: systemStatus.metrics.memoryUsage,
        responseTime: systemStatus.metrics.responseTime,
        errorRate: systemStatus.metrics.errorRate
      } : null,
      activeAlerts: systemStatus.activeAlerts.length
    });
  }
  
  next();
};

/**
 * Rate limiting middleware with user tier awareness
 */
export const enhancedRateLimitingMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId || req.userId === 'anonymous') {
      return next();
    }

    // Get user's real-time usage (temporarily disabled)
    // const usage = await enhancedCostManagementService.getRealTimeUsage(req.userId);
    const usage = { alertLevel: 'normal', currentDaySpend: 0, currentMonthSpend: 0, remainingDailyBudget: 100 }; // temporary mock
    
    // Check if user has exceeded limits
    if (usage.alertLevel === 'exceeded') {
      throw new AppError(429, 'Usage limit exceeded. Please upgrade your plan or wait until tomorrow.');
    }
    
    // Add usage info to response headers
    res.setHeader('X-Usage-Current-Day', usage.currentDaySpend.toFixed(4));
    res.setHeader('X-Usage-Current-Month', usage.currentMonthSpend.toFixed(4));
    res.setHeader('X-Usage-Remaining-Daily', usage.remainingDailyBudget.toFixed(4));
    res.setHeader('X-Usage-Alert-Level', usage.alertLevel);
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Combined enhanced middleware stack
 */
export const enhancedMiddlewareStack = [
  requestTrackingMiddleware,
  healthCheckMiddleware,
  serviceIdentificationMiddleware,
  costEstimationMiddleware,
  enhancedRateLimitingMiddleware,
  responseTrackingMiddleware,
  sessionCleanupMiddleware
];

/**
 * Error handling middleware (should be used after routes)
 */
export const enhancedErrorMiddleware = enhancedErrorHandlingMiddleware;
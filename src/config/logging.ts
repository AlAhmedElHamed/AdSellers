import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import { ElasticsearchTransport } from 'winston-elasticsearch';
import { Client } from '@elastic/elasticsearch';
import path from 'path';
import fs from 'fs';
import { performance } from 'perf_hooks';

/**
 * Comprehensive Logging Configuration
 * Implements structured logging with multiple transports:
 * - Console logging for development
 * - File rotation for production
 * - Elasticsearch integration for log aggregation
 * - Performance tracking
 * - Security event logging
 * - Error tracking and alerting
 */

interface LogContext {
  userId?: string;
  sessionId?: string;
  requestId?: string;
  ip?: string;
  userAgent?: string;
  method?: string;
  url?: string;
  statusCode?: number;
  responseTime?: number;
  error?: Error | string;
  metadata?: Record<string, any>;
}

interface SecurityEvent {
  type: 'AUTH_FAILURE' | 'SUSPICIOUS_ACTIVITY' | 'RATE_LIMIT_EXCEEDED' | 'UNAUTHORIZED_ACCESS' | 'DATA_BREACH_ATTEMPT';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  userId?: string;
  ip: string;
  userAgent?: string;
  details: Record<string, any>;
  timestamp: Date;
}

interface PerformanceMetric {
  operation: string;
  duration: number;
  success: boolean;
  metadata?: Record<string, any>;
  timestamp: Date;
}

class LoggingService {
  private logger: winston.Logger;
  private securityLogger: winston.Logger;
  private performanceLogger: winston.Logger;
  private elasticsearchClient?: Client;
  private logDirectory: string;

  constructor() {
    this.logDirectory = path.join(process.cwd(), 'logs');
    this.ensureLogDirectory();
    this.initializeElasticsearch();
    this.createLoggers();
  }

  /**
   * Ensure log directory exists
   */
  private ensureLogDirectory(): void {
    if (!fs.existsSync(this.logDirectory)) {
      fs.mkdirSync(this.logDirectory, { recursive: true });
    }
  }

  /**
   * Initialize Elasticsearch client if configured
   */
  private initializeElasticsearch(): void {
    if (process.env.ELASTICSEARCH_URL) {
      try {
        this.elasticsearchClient = new Client({
          node: process.env.ELASTICSEARCH_URL,
          auth: process.env.ELASTICSEARCH_USERNAME && process.env.ELASTICSEARCH_PASSWORD ? {
            username: process.env.ELASTICSEARCH_USERNAME,
            password: process.env.ELASTICSEARCH_PASSWORD,
          } : undefined,
          tls: {
            rejectUnauthorized: process.env.NODE_ENV === 'production',
          },
        });
      } catch (error) {
        console.error('Failed to initialize Elasticsearch client:', error);
      }
    }
  }

  /**
   * Create Winston loggers with multiple transports
   */
  private createLoggers(): void {
    // Custom format for structured logging
    const customFormat = winston.format.combine(
      winston.format.timestamp({
        format: 'YYYY-MM-DD HH:mm:ss.SSS',
      }),
      winston.format.errors({ stack: true }),
      winston.format.json(),
      winston.format.printf((info) => {
        const { timestamp, level, message, ...meta } = info;
        return JSON.stringify({
          timestamp,
          level: level.toUpperCase(),
          message,
          service: 'adsellers-api',
          environment: process.env.NODE_ENV || 'development',
          version: process.env.npm_package_version || '1.0.0',
          ...meta,
        });
      })
    );

    // Console format for development
    const consoleFormat = winston.format.combine(
      winston.format.colorize(),
      winston.format.timestamp({
        format: 'HH:mm:ss',
      }),
      winston.format.printf((info) => {
        const { timestamp, level, message, ...meta } = info;
        const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
        return `${timestamp} [${level}]: ${message}${metaStr}`;
      })
    );

    // Main application logger
    const transports: winston.transport[] = [];

    // Console transport for development
    if (process.env.NODE_ENV !== 'production') {
      transports.push(
        new winston.transports.Console({
          format: consoleFormat,
          level: 'debug',
        })
      );
    }

    // File transports for all environments
    transports.push(
      // Error logs
      new DailyRotateFile({
        filename: path.join(this.logDirectory, 'error-%DATE%.log'),
        datePattern: 'YYYY-MM-DD',
        level: 'error',
        format: customFormat,
        maxSize: '20m',
        maxFiles: '14d',
        zippedArchive: true,
      }),
      // Combined logs
      new DailyRotateFile({
        filename: path.join(this.logDirectory, 'combined-%DATE%.log'),
        datePattern: 'YYYY-MM-DD',
        format: customFormat,
        maxSize: '20m',
        maxFiles: '7d',
        zippedArchive: true,
      }),
      // Access logs
      new DailyRotateFile({
        filename: path.join(this.logDirectory, 'access-%DATE%.log'),
        datePattern: 'YYYY-MM-DD',
        level: 'info',
        format: customFormat,
        maxSize: '50m',
        maxFiles: '30d',
        zippedArchive: true,
      })
    );

    // Elasticsearch transport for production
    if (this.elasticsearchClient && process.env.NODE_ENV === 'production') {
      transports.push(
        new ElasticsearchTransport({
          client: this.elasticsearchClient,
          level: 'info',
          index: 'adsellers-logs',
          typeName: '_doc',
          transformer: (logData) => {
            return {
              '@timestamp': new Date().toISOString(),
              message: logData.message,
              level: logData.level,
              service: 'adsellers-api',
              environment: process.env.NODE_ENV,
              ...logData.meta,
            };
          },
        })
      );
    }

    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
      format: customFormat,
      transports,
      exitOnError: false,
    });

    // Security logger
    this.securityLogger = winston.createLogger({
      level: 'info',
      format: customFormat,
      transports: [
        new DailyRotateFile({
          filename: path.join(this.logDirectory, 'security-%DATE%.log'),
          datePattern: 'YYYY-MM-DD',
          maxSize: '20m',
          maxFiles: '90d', // Keep security logs longer
          zippedArchive: true,
        }),
      ],
    });

    // Performance logger
    this.performanceLogger = winston.createLogger({
      level: 'info',
      format: customFormat,
      transports: [
        new DailyRotateFile({
          filename: path.join(this.logDirectory, 'performance-%DATE%.log'),
          datePattern: 'YYYY-MM-DD',
          maxSize: '20m',
          maxFiles: '7d',
          zippedArchive: true,
        }),
      ],
    });

    // Handle uncaught exceptions and rejections
    this.logger.exceptions.handle(
      new DailyRotateFile({
        filename: path.join(this.logDirectory, 'exceptions-%DATE%.log'),
        datePattern: 'YYYY-MM-DD',
        maxSize: '20m',
        maxFiles: '30d',
        zippedArchive: true,
      })
    );

    this.logger.rejections.handle(
      new DailyRotateFile({
        filename: path.join(this.logDirectory, 'rejections-%DATE%.log'),
        datePattern: 'YYYY-MM-DD',
        maxSize: '20m',
        maxFiles: '30d',
        zippedArchive: true,
      })
    );
  }

  /**
   * Log with context
   */
  log(level: string, message: string, context?: LogContext): void {
    this.logger.log(level, message, context);
  }

  /**
   * Debug logging
   */
  debug(message: string, context?: LogContext): void {
    this.logger.debug(message, context);
  }

  /**
   * Info logging
   */
  info(message: string, context?: LogContext): void {
    this.logger.info(message, context);
  }

  /**
   * Warning logging
   */
  warn(message: string, context?: LogContext): void {
    this.logger.warn(message, context);
  }

  /**
   * Error logging
   */
  error(message: string, context?: LogContext): void {
    this.logger.error(message, context);
  }

  /**
   * Critical error logging
   */
  critical(message: string, context?: LogContext): void {
    this.logger.error(message, { ...context, severity: 'CRITICAL' });
    
    // Send immediate alert for critical errors
    this.sendAlert('CRITICAL_ERROR', message, context);
  }

  /**
   * Log security events
   */
  security(event: SecurityEvent): void {
    const logData = {
      type: 'SECURITY_EVENT',
      event_type: event.type,
      severity: event.severity,
      user_id: event.userId,
      ip_address: event.ip,
      user_agent: event.userAgent,
      details: event.details,
      timestamp: event.timestamp.toISOString(),
    };

    this.securityLogger.warn('Security event detected', logData);
    
    // Send alert for high/critical security events
    if (event.severity === 'HIGH' || event.severity === 'CRITICAL') {
      this.sendAlert('SECURITY_ALERT', `Security event: ${event.type}`, logData);
    }
  }

  /**
   * Log performance metrics
   */
  performance(metric: PerformanceMetric): void {
    const logData = {
      type: 'PERFORMANCE_METRIC',
      operation: metric.operation,
      duration_ms: metric.duration,
      success: metric.success,
      metadata: metric.metadata,
      timestamp: metric.timestamp.toISOString(),
    };

    this.performanceLogger.info('Performance metric', logData);
    
    // Alert on slow operations (>5 seconds)
    if (metric.duration > 5000) {
      this.sendAlert('SLOW_OPERATION', `Slow operation detected: ${metric.operation}`, logData);
    }
  }

  /**
   * Log HTTP requests
   */
  request(context: LogContext): void {
    const logData = {
      type: 'HTTP_REQUEST',
      user_id: context.userId,
      session_id: context.sessionId,
      request_id: context.requestId,
      ip_address: context.ip,
      user_agent: context.userAgent,
      method: context.method,
      url: context.url,
      status_code: context.statusCode,
      response_time_ms: context.responseTime,
      timestamp: new Date().toISOString(),
    };

    const level = context.statusCode && context.statusCode >= 400 ? 'warn' : 'info';
    this.logger.log(level, 'HTTP request', logData);
  }

  /**
   * Log database operations
   */
  database(operation: string, table: string, duration: number, success: boolean, error?: Error): void {
    const logData = {
      type: 'DATABASE_OPERATION',
      operation,
      table,
      duration_ms: duration,
      success,
      error: error ? {
        message: error.message,
        stack: error.stack,
      } : undefined,
      timestamp: new Date().toISOString(),
    };

    const level = success ? 'debug' : 'error';
    this.logger.log(level, `Database ${operation} on ${table}`, logData);
  }

  /**
   * Log AI operations
   */
  ai(operation: string, model: string, tokens: number, cost: number, duration: number, success: boolean, error?: Error): void {
    const logData = {
      type: 'AI_OPERATION',
      operation,
      model,
      tokens_used: tokens,
      cost_usd: cost,
      duration_ms: duration,
      success,
      error: error ? {
        message: error.message,
        stack: error.stack,
      } : undefined,
      timestamp: new Date().toISOString(),
    };

    const level = success ? 'info' : 'error';
    this.logger.log(level, `AI operation: ${operation}`, logData);
  }

  /**
   * Log business events
   */
  business(event: string, userId: string, data: Record<string, any>): void {
    const logData = {
      type: 'BUSINESS_EVENT',
      event,
      user_id: userId,
      data,
      timestamp: new Date().toISOString(),
    };

    this.logger.info(`Business event: ${event}`, logData);
  }

  /**
   * Create a performance timer
   */
  startTimer(operation: string): () => void {
    const startTime = performance.now();
    
    return () => {
      const duration = performance.now() - startTime;
      this.performance({
        operation,
        duration,
        success: true,
        timestamp: new Date(),
      });
    };
  }

  /**
   * Send alerts for critical events
   */
  private async sendAlert(type: string, message: string, context?: any): Promise<void> {
    try {
      // In production, integrate with alerting services like:
      // - Slack webhooks
      // - PagerDuty
      // - Email notifications
      // - SMS alerts
      
      if (process.env.SLACK_WEBHOOK_URL) {
        await this.sendSlackAlert(type, message, context);
      }
      
      if (process.env.PAGERDUTY_INTEGRATION_KEY) {
        await this.sendPagerDutyAlert(type, message, context);
      }
      
    } catch (error) {
      // Don't let alerting failures break the application
      console.error('Failed to send alert:', error);
    }
  }

  /**
   * Send Slack alert
   */
  private async sendSlackAlert(type: string, message: string, context?: any): Promise<void> {
    if (!process.env.SLACK_WEBHOOK_URL) return;
    
    const payload = {
      text: `🚨 AdSellers Alert: ${type}`,
      attachments: [
        {
          color: type.includes('CRITICAL') ? 'danger' : 'warning',
          fields: [
            {
              title: 'Message',
              value: message,
              short: false,
            },
            {
              title: 'Environment',
              value: process.env.NODE_ENV || 'unknown',
              short: true,
            },
            {
              title: 'Timestamp',
              value: new Date().toISOString(),
              short: true,
            },
          ],
        },
      ],
    };
    
    if (context) {
      payload.attachments[0].fields.push({
        title: 'Context',
        value: JSON.stringify(context, null, 2),
        short: false,
      });
    }
    
    await fetch(process.env.SLACK_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  }

  /**
   * Send PagerDuty alert
   */
  private async sendPagerDutyAlert(type: string, message: string, context?: any): Promise<void> {
    if (!process.env.PAGERDUTY_INTEGRATION_KEY) return;
    
    const payload = {
      routing_key: process.env.PAGERDUTY_INTEGRATION_KEY,
      event_action: 'trigger',
      payload: {
        summary: `AdSellers Alert: ${type} - ${message}`,
        source: 'adsellers-api',
        severity: type.includes('CRITICAL') ? 'critical' : 'warning',
        component: 'api',
        group: 'backend',
        class: type,
        custom_details: context,
      },
    };
    
    await fetch('https://events.pagerduty.com/v2/enqueue', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  }

  /**
   * Get log statistics
   */
  async getLogStats(timeRange: '1h' | '24h' | '7d' = '24h'): Promise<any> {
    if (!this.elasticsearchClient) {
      return { error: 'Elasticsearch not configured' };
    }
    
    const now = new Date();
    const timeRanges = {
      '1h': new Date(now.getTime() - 60 * 60 * 1000),
      '24h': new Date(now.getTime() - 24 * 60 * 60 * 1000),
      '7d': new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
    };
    
    try {
      const response = await this.elasticsearchClient.search({
        index: 'adsellers-logs',
        body: {
          query: {
            range: {
              '@timestamp': {
                gte: timeRanges[timeRange].toISOString(),
                lte: now.toISOString(),
              },
            },
          },
          aggs: {
            levels: {
              terms: {
                field: 'level.keyword',
              },
            },
            errors_over_time: {
              date_histogram: {
                field: '@timestamp',
                interval: timeRange === '1h' ? '5m' : timeRange === '24h' ? '1h' : '1d',
              },
              aggs: {
                error_count: {
                  filter: {
                    term: {
                      'level.keyword': 'ERROR',
                    },
                  },
                },
              },
            },
          },
        },
      });
      
      return {
        total_logs: response.body.hits.total.value,
        levels: response.body.aggregations.levels.buckets,
        errors_over_time: response.body.aggregations.errors_over_time.buckets,
        time_range: timeRange,
        generated_at: now.toISOString(),
      };
    } catch (error) {
      this.error('Failed to get log statistics', { error });
      return { error: 'Failed to retrieve log statistics' };
    }
  }
}

// Create singleton instance
const loggingService = new LoggingService();

// Export the service and types
export default loggingService;
export { LoggingService, LogContext, SecurityEvent, PerformanceMetric };
export const logger = loggingService;

// Express middleware for request logging
export const requestLogger = (req: any, res: any, next: any) => {
  const startTime = performance.now();
  const requestId = req.headers['x-request-id'] || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  // Add request ID to request object
  req.requestId = requestId;
  
  // Log request start
  loggingService.debug('Request started', {
    requestId,
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id,
    sessionId: req.session?.id,
  });
  
  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(chunk: any, encoding: any) {
    const responseTime = performance.now() - startTime;
    
    loggingService.request({
      requestId,
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id,
      sessionId: req.session?.id,
      statusCode: res.statusCode,
      responseTime,
    });
    
    originalEnd.call(this, chunk, encoding);
  };
  
  next();
};

// Error logging middleware
export const errorLogger = (err: Error, req: any, res: any, next: any) => {
  loggingService.error('Request error', {
    requestId: req.requestId,
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id,
    sessionId: req.session?.id,
    error: {
      message: err.message,
      stack: err.stack,
      name: err.name,
    },
  });
  
  next(err);
};
import winston from 'winston';
import { config } from '../config/index.js';

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define colors for each level
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

// Tell winston that you want to link the colors
winston.addColors(colors);

// Define which level to log based on environment
const level = () => {
  const env = config.node.env || 'development';
  const isDevelopment = env === 'development';
  return isDevelopment ? 'debug' : 'warn';
};

// Define format for logs
const format = winston.format.combine(
  // Add timestamp
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  // Add colors to the logs
  winston.format.colorize({ all: true }),
  // Define format of the message showing the timestamp, the level and the message
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`
  )
);

// Define which transports the logger must use
const transports = [
  // Console transport
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
  }),
  // File transport for errors
  new winston.transports.File({
    filename: 'logs/error.log',
    level: 'error',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
  }),
  // File transport for all logs
  new winston.transports.File({
    filename: 'logs/combined.log',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
  }),
];

// Create the logger instance
export const logger = winston.createLogger({
  level: level(),
  levels,
  format,
  transports,
  // Handle exceptions and rejections
  exceptionHandlers: [
    new winston.transports.File({ filename: 'logs/exceptions.log' }),
  ],
  rejectionHandlers: [
    new winston.transports.File({ filename: 'logs/rejections.log' }),
  ],
});

// Create a stream object with a 'write' function for Morgan
export const morganStream = {
  write: (message: string) => {
    logger.http(message.substring(0, message.lastIndexOf('\n')));
  },
};

// Utility functions for structured logging
export const loggers = {
  // Authentication logs
  auth: {
    login: (userId: string, ip?: string) => {
      logger.info(`User login: ${userId}`, { userId, ip, action: 'login' });
    },
    logout: (userId: string, ip?: string) => {
      logger.info(`User logout: ${userId}`, { userId, ip, action: 'logout' });
    },
    failed: (email: string, ip?: string) => {
      logger.warn(`Failed login attempt: ${email}`, { email, ip, action: 'login_failed' });
    },
    register: (userId: string, email: string) => {
      logger.info(`User registered: ${userId}`, { userId, email, action: 'register' });
    },
  },

  // API logs
  api: {
    request: (method: string, url: string, userId?: string, ip?: string) => {
      logger.http(`API ${method} ${url}`, { method, url, userId, ip, type: 'api_request' });
    },
    response: (method: string, url: string, statusCode: number, responseTime: number) => {
      logger.http(`API ${method} ${url} - ${statusCode} (${responseTime}ms)`, {
        method,
        url,
        statusCode,
        responseTime,
        type: 'api_response',
      });
    },
    error: (method: string, url: string, error: Error, userId?: string) => {
      logger.error(`API Error ${method} ${url}: ${error.message}`, {
        method,
        url,
        error: error.stack,
        userId,
        type: 'api_error',
      });
    },
  },

  // Database logs
  db: {
    query: (query: string, duration: number) => {
      logger.debug(`DB Query (${duration}ms): ${query}`, { query, duration, type: 'db_query' });
    },
    error: (error: Error, query?: string) => {
      logger.error(`Database error: ${error.message}`, {
        error: error.stack,
        query,
        type: 'db_error',
      });
    },
    connection: (status: 'connected' | 'disconnected') => {
      logger.info(`Database ${status}`, { status, type: 'db_connection' });
    },
  },

  // Cache logs
  cache: {
    hit: (key: string) => {
      logger.debug(`Cache hit: ${key}`, { key, type: 'cache_hit' });
    },
    miss: (key: string) => {
      logger.debug(`Cache miss: ${key}`, { key, type: 'cache_miss' });
    },
    set: (key: string, ttl?: number) => {
      logger.debug(`Cache set: ${key}${ttl ? ` (TTL: ${ttl}s)` : ''}`, {
        key,
        ttl,
        type: 'cache_set',
      });
    },
    delete: (key: string) => {
      logger.debug(`Cache delete: ${key}`, { key, type: 'cache_delete' });
    },
  },

  // Queue logs
  queue: {
    job: {
      added: (jobName: string, jobId: string) => {
        logger.info(`Job added: ${jobName} (${jobId})`, { jobName, jobId, type: 'job_added' });
      },
      started: (jobName: string, jobId: string) => {
        logger.info(`Job started: ${jobName} (${jobId})`, { jobName, jobId, type: 'job_started' });
      },
      completed: (jobName: string, jobId: string, duration: number) => {
        logger.info(`Job completed: ${jobName} (${jobId}) in ${duration}ms`, {
          jobName,
          jobId,
          duration,
          type: 'job_completed',
        });
      },
      failed: (jobName: string, jobId: string, error: Error) => {
        logger.error(`Job failed: ${jobName} (${jobId}): ${error.message}`, {
          jobName,
          jobId,
          error: error.stack,
          type: 'job_failed',
        });
      },
    },
  },

  // Security logs
  security: {
    rateLimit: (ip: string, endpoint: string) => {
      logger.warn(`Rate limit exceeded: ${ip} on ${endpoint}`, {
        ip,
        endpoint,
        type: 'rate_limit',
      });
    },
    suspiciousActivity: (userId: string, activity: string, metadata?: any) => {
      logger.warn(`Suspicious activity: ${activity} by user ${userId}`, {
        userId,
        activity,
        metadata,
        type: 'suspicious_activity',
      });
    },
    unauthorized: (ip: string, endpoint: string, reason?: string) => {
      logger.warn(`Unauthorized access attempt: ${ip} to ${endpoint}${reason ? ` (${reason})` : ''}`, {
        ip,
        endpoint,
        reason,
        type: 'unauthorized',
      });
    },
  },

  // Business logic logs
  business: {
    campaign: {
      created: (campaignId: string, userId: string) => {
        logger.info(`Campaign created: ${campaignId} by user ${userId}`, {
          campaignId,
          userId,
          type: 'campaign_created',
        });
      },
      updated: (campaignId: string, userId: string) => {
        logger.info(`Campaign updated: ${campaignId} by user ${userId}`, {
          campaignId,
          userId,
          type: 'campaign_updated',
        });
      },
      deleted: (campaignId: string, userId: string) => {
        logger.info(`Campaign deleted: ${campaignId} by user ${userId}`, {
          campaignId,
          userId,
          type: 'campaign_deleted',
        });
      },
    },
    lead: {
      captured: (leadId: string, source: string) => {
        logger.info(`Lead captured: ${leadId} from ${source}`, {
          leadId,
          source,
          type: 'lead_captured',
        });
      },
      qualified: (leadId: string, score: number) => {
        logger.info(`Lead qualified: ${leadId} with score ${score}`, {
          leadId,
          score,
          type: 'lead_qualified',
        });
      },
      converted: (leadId: string, campaignId?: string) => {
        logger.info(`Lead converted: ${leadId}${campaignId ? ` from campaign ${campaignId}` : ''}`, {
          leadId,
          campaignId,
          type: 'lead_converted',
        });
      },
    },
    payment: {
      success: (paymentId: string, userId: string, amount: number) => {
        logger.info(`Payment successful: ${paymentId} for user ${userId} amount ${amount}`, {
          paymentId,
          userId,
          amount,
          type: 'payment_success',
        });
      },
      failed: (paymentId: string, userId: string, reason: string) => {
        logger.warn(`Payment failed: ${paymentId} for user ${userId}: ${reason}`, {
          paymentId,
          userId,
          reason,
          type: 'payment_failed',
        });
      },
    },
  },
};

// Performance monitoring
export const performance = {
  start: (label: string) => {
    const start = Date.now();
    return {
      end: () => {
        const duration = Date.now() - start;
        logger.debug(`Performance: ${label} took ${duration}ms`, {
          label,
          duration,
          type: 'performance',
        });
        return duration;
      },
    };
  },
};

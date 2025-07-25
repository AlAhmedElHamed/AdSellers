import Queue from 'bull';
import { getRedisClient, checkRedisHealth } from './redis';
import { config } from './index';
import { logger } from '../utils/logger';

// Queue instances
const queues: Map<string, Queue.Queue> = new Map();
let queuesEnabled = false;

// Queue configuration
const queueConfig = {
  redis: {
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password || undefined,
  },
  defaultJobOptions: {
    removeOnComplete: 10,
    removeOnFail: 5,
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  },
};

// Mock queue for development when Redis is not available
class MockQueue {
  constructor(public name: string) {}
  
  async add(jobName: string, data: any, options?: any): Promise<any> {
    logger.debug(`Mock queue ${this.name}: would process job ${jobName}`, { data });
    return { id: `mock-${Date.now()}`, data };
  }
  
  async getJob(jobId: string): Promise<any> {
    return null;
  }
  
  async close(): Promise<void> {
    // No-op for mock
  }
  
  on(event: string, handler: Function): void {
    // No-op for mock
  }
}

// Create or get queue
export function getQueue(name: string): Queue.Queue | MockQueue {
  if (!queues.has(name)) {
    if (!queuesEnabled) {
      // Use mock queue when Redis is not available
      const mockQueue = new MockQueue(name);
      queues.set(name, mockQueue as any);
      return mockQueue;
    }
    
    try {
      const queue = new Queue(name, queueConfig);
      
      // Queue event handlers
      queue.on('ready', () => {
        logger.info(`Queue ${name} is ready`);
      });

      queue.on('error', (error) => {
        if (config.node.env === 'development') {
          logger.warn(`Queue ${name} error (Redis optional in development):`, error.message);
        } else {
          logger.error(`Queue ${name} error:`, error);
        }
      });

      queue.on('waiting', (jobId) => {
        logger.debug(`Job ${jobId} is waiting in queue ${name}`);
      });

      queue.on('active', (job) => {
        logger.info(`Job ${job.id} started in queue ${name}`);
      });

      queue.on('completed', (job, result) => {
        logger.info(`Job ${job.id} completed in queue ${name}`);
      });

      queue.on('failed', (job, error) => {
        logger.error(`Job ${job.id} failed in queue ${name}:`, error);
      });

      queue.on('stalled', (job) => {
        logger.warn(`Job ${job.id} stalled in queue ${name}`);
      });

      queues.set(name, queue);
      return queue;
    } catch (error) {
      logger.warn(`Failed to create queue ${name}, using mock queue:`, error);
      const mockQueue = new MockQueue(name);
      queues.set(name, mockQueue as any);
      return mockQueue;
    }
  }

  return queues.get(name)!;
}

// Initialize all queues
export async function initializeQueues(): Promise<void> {
  // In development, make queues optional
  if (config.node.env === 'development') {
    try {
      // Define all queue names
      const queueNames = [
        'email',
        'sms',
        'notifications',
        'campaigns',
        'leads',
        'analytics',
        'payments',
        'reports',
        'cleanup',
      ];

      // Initialize queues
      for (const queueName of queueNames) {
        getQueue(queueName);
      }

      logger.info('All queues initialized successfully');
    } catch (error) {
      logger.warn('Queues are not available in development mode, continuing without queues...');
      logger.debug('Queue initialization error:', error);
      return;
    }
  } else {
    // In production, queues are required
    try {
      // Define all queue names
      const queueNames = [
        'email',
        'sms',
        'notifications',
        'campaigns',
        'leads',
        'analytics',
        'payments',
        'reports',
        'cleanup',
      ];

      // Initialize queues
      for (const queueName of queueNames) {
        getQueue(queueName);
      }

      logger.info('All queues initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize queues:', error);
      throw error;
    }
  }
}

// Close all queues
export async function closeQueues(): Promise<void> {
  try {
    const closePromises = Array.from(queues.values()).map(queue => queue.close());
    await Promise.all(closePromises);
    queues.clear();
    logger.info('All queues closed');
  } catch (error) {
    logger.error('Error closing queues:', error);
  }
}

// Queue utilities
export class QueueService {
  // Add job to queue
  static async addJob(
    queueName: string,
    jobName: string,
    data: any,
    options?: Queue.JobOptions
  ): Promise<Queue.Job> {
    const queue = getQueue(queueName);
    const job = await queue.add(jobName, data, {
      ...queueConfig.defaultJobOptions,
      ...options,
    });
    
    logger.info(`Job ${job.id} added to queue ${queueName}`);
    return job;
  }

  // Add delayed job
  static async addDelayedJob(
    queueName: string,
    jobName: string,
    data: any,
    delay: number,
    options?: Queue.JobOptions
  ): Promise<Queue.Job> {
    return this.addJob(queueName, jobName, data, {
      ...options,
      delay,
    });
  }

  // Add recurring job
  static async addRecurringJob(
    queueName: string,
    jobName: string,
    data: any,
    cron: string,
    options?: Queue.JobOptions
  ): Promise<Queue.Job> {
    return this.addJob(queueName, jobName, data, {
      ...options,
      repeat: { cron },
    });
  }

  // Get job by ID
  static async getJob(queueName: string, jobId: string): Promise<Queue.Job | null> {
    const queue = getQueue(queueName);
    return queue.getJob(jobId);
  }

  // Remove job
  static async removeJob(queueName: string, jobId: string): Promise<void> {
    const job = await this.getJob(queueName, jobId);
    if (job) {
      await job.remove();
      logger.info(`Job ${jobId} removed from queue ${queueName}`);
    }
  }

  // Get queue stats
  static async getQueueStats(queueName: string) {
    const queue = getQueue(queueName);
    const waiting = await queue.getWaiting();
    const active = await queue.getActive();
    const completed = await queue.getCompleted();
    const failed = await queue.getFailed();
    const delayed = await queue.getDelayed();

    return {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      delayed: delayed.length,
    };
  }

  // Clean queue
  static async cleanQueue(
    queueName: string,
    grace: number = 5000,
    status: any = 'completed'
  ): Promise<void> {
    const queue = getQueue(queueName);
    await queue.clean(grace, status);
    logger.info(`Queue ${queueName} cleaned (${status} jobs older than ${grace}ms)`);
  }

  // Pause queue
  static async pauseQueue(queueName: string): Promise<void> {
    const queue = getQueue(queueName);
    await queue.pause();
    logger.info(`Queue ${queueName} paused`);
  }

  // Resume queue
  static async resumeQueue(queueName: string): Promise<void> {
    const queue = getQueue(queueName);
    await queue.resume();
    logger.info(`Queue ${queueName} resumed`);
  }

  // Empty queue
  static async emptyQueue(queueName: string): Promise<void> {
    const queue = getQueue(queueName);
    await queue.empty();
    logger.info(`Queue ${queueName} emptied`);
  }
}

// Export queue names for consistency
export const QUEUE_NAMES = {
  EMAIL: 'email',
  SMS: 'sms',
  NOTIFICATIONS: 'notifications',
  CAMPAIGNS: 'campaigns',
  LEADS: 'leads',
  ANALYTICS: 'analytics',
  PAYMENTS: 'payments',
  REPORTS: 'reports',
  CLEANUP: 'cleanup',
} as const;

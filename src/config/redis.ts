import Redis from 'ioredis';
import { config } from './index.js';
import { logger } from '../utils/logger.js';

// Redis client instances
let redisClient: Redis;
let redisSubscriber: Redis;
let redisPublisher: Redis;

// Create Redis client with configuration
function createRedisClient(options: any = {}): Redis {
  const client = new Redis({
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password || undefined,
    retryDelayOnFailover: 100,
    enableReadyCheck: false,
    maxRetriesPerRequest: null,
    lazyConnect: true,
    ...options,
  });

  // Event handlers
  client.on('connect', () => {
    logger.info(`Redis client connected to ${config.redis.host}:${config.redis.port}`);
  });

  client.on('ready', () => {
    logger.info('Redis client ready');
  });

  client.on('error', (error) => {
    logger.error('Redis client error:', error);
  });

  client.on('close', () => {
    logger.info('Redis client connection closed');
  });

  client.on('reconnecting', () => {
    logger.info('Redis client reconnecting...');
  });

  return client;
}

// Get main Redis client
export function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = createRedisClient();
  }
  return redisClient;
}

// Get Redis subscriber client (for pub/sub)
export function getRedisSubscriber(): Redis {
  if (!redisSubscriber) {
    redisSubscriber = createRedisClient({
      enableOfflineQueue: false,
    });
  }
  return redisSubscriber;
}

// Get Redis publisher client (for pub/sub)
export function getRedisPublisher(): Redis {
  if (!redisPublisher) {
    redisPublisher = createRedisClient({
      enableOfflineQueue: false,
    });
  }
  return redisPublisher;
}

// Initialize Redis connections
export async function initializeRedis(): Promise<void> {
  try {
    // In development, make Redis optional
    if (config.node.env === 'development') {
      try {
        // Initialize main client
        const client = getRedisClient();
        await client.connect();
        
        // Test the connection
        const pong = await client.ping();
        if (pong !== 'PONG') {
          throw new Error('Redis ping failed');
        }
        
        logger.info('Redis initialized successfully');
      } catch (error) {
        logger.warn('Redis is not available in development mode, continuing without Redis...');
        logger.debug('Redis connection error:', error);
        return;
      }
    } else {
      // In production, Redis is required
      const client = getRedisClient();
      await client.connect();
      
      // Test the connection
      const pong = await client.ping();
      if (pong !== 'PONG') {
        throw new Error('Redis ping failed');
      }
      
      logger.info('Redis initialized successfully');
    }
  } catch (error) {
    logger.error('Failed to initialize Redis:', error);
    throw error;
  }
}

// Disconnect all Redis clients
export async function disconnectRedis(): Promise<void> {
  try {
    const clients = [redisClient, redisSubscriber, redisPublisher].filter(Boolean);
    
    await Promise.all(
      clients.map(async (client) => {
        if (client.status === 'ready') {
          await client.quit();
        }
      })
    );
    
    logger.info('All Redis connections closed');
  } catch (error) {
    logger.error('Error disconnecting Redis clients:', error);
  }
}

// Health check
export async function checkRedisHealth(): Promise<boolean> {
  try {
    const client = getRedisClient();
    const pong = await client.ping();
    return pong === 'PONG';
  } catch (error) {
    logger.error('Redis health check failed:', error);
    return false;
  }
}

// Cache utilities
export class CacheService {
  private client: Redis;

  constructor() {
    this.client = getRedisClient();
  }

  // Set value with optional TTL
  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    const serializedValue = JSON.stringify(value);
    
    if (ttlSeconds) {
      await this.client.setex(key, ttlSeconds, serializedValue);
    } else {
      await this.client.set(key, serializedValue);
    }
  }

  // Get value
  async get<T = any>(key: string): Promise<T | null> {
    const value = await this.client.get(key);
    
    if (!value) {
      return null;
    }
    
    try {
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error('Error parsing cached value:', error);
      return null;
    }
  }

  // Delete key
  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  // Check if key exists
  async exists(key: string): Promise<boolean> {
    const result = await this.client.exists(key);
    return result === 1;
  }

  // Set expiration
  async expire(key: string, seconds: number): Promise<void> {
    await this.client.expire(key, seconds);
  }

  // Get TTL
  async ttl(key: string): Promise<number> {
    return await this.client.ttl(key);
  }

  // Increment counter
  async incr(key: string): Promise<number> {
    return await this.client.incr(key);
  }

  // Decrement counter
  async decr(key: string): Promise<number> {
    return await this.client.decr(key);
  }

  // Hash operations
  async hset(key: string, field: string, value: any): Promise<void> {
    await this.client.hset(key, field, JSON.stringify(value));
  }

  async hget<T = any>(key: string, field: string): Promise<T | null> {
    const value = await this.client.hget(key, field);
    
    if (!value) {
      return null;
    }
    
    try {
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error('Error parsing cached hash value:', error);
      return null;
    }
  }

  async hdel(key: string, field: string): Promise<void> {
    await this.client.hdel(key, field);
  }

  // List operations
  async lpush(key: string, ...values: any[]): Promise<number> {
    const serializedValues = values.map(v => JSON.stringify(v));
    return await this.client.lpush(key, ...serializedValues);
  }

  async rpush(key: string, ...values: any[]): Promise<number> {
    const serializedValues = values.map(v => JSON.stringify(v));
    return await this.client.rpush(key, ...serializedValues);
  }

  async lpop<T = any>(key: string): Promise<T | null> {
    const value = await this.client.lpop(key);
    
    if (!value) {
      return null;
    }
    
    try {
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error('Error parsing list value:', error);
      return null;
    }
  }

  async rpop<T = any>(key: string): Promise<T | null> {
    const value = await this.client.rpop(key);
    
    if (!value) {
      return null;
    }
    
    try {
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error('Error parsing list value:', error);
      return null;
    }
  }

  // Set operations
  async sadd(key: string, ...members: any[]): Promise<number> {
    const serializedMembers = members.map(m => JSON.stringify(m));
    return await this.client.sadd(key, ...serializedMembers);
  }

  async smembers<T = any>(key: string): Promise<T[]> {
    const members = await this.client.smembers(key);
    
    return members.map(member => {
      try {
        return JSON.parse(member) as T;
      } catch (error) {
        logger.error('Error parsing set member:', error);
        return member as T;
      }
    });
  }

  async srem(key: string, ...members: any[]): Promise<number> {
    const serializedMembers = members.map(m => JSON.stringify(m));
    return await this.client.srem(key, ...serializedMembers);
  }

  // Pattern-based operations
  async keys(pattern: string): Promise<string[]> {
    return await this.client.keys(pattern);
  }

  async deletePattern(pattern: string): Promise<number> {
    const keys = await this.client.keys(pattern);
    
    if (keys.length === 0) {
      return 0;
    }
    
    return await this.client.del(...keys);
  }

  // Flush operations
  async flushdb(): Promise<void> {
    await this.client.flushdb();
  }

  async flushall(): Promise<void> {
    await this.client.flushall();
  }
}

// Export singleton cache service instance
export const cacheService = new CacheService();

import Redis from 'ioredis';
import { config } from './index';
import { logger } from '../utils/logger';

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
    connectTimeout: 5000,
    commandTimeout: 5000,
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
    if (config.node.env === 'development') {
      logger.warn('Redis client error (Redis optional in development):', error.message);
    } else {
      logger.error('Redis client error:', error);
    }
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

// Health check - removed duplicate function, using the more detailed one at the end of file

/**
 * In-memory cache fallback
 */
class InMemoryCache {
  private cache = new Map<string, { value: any; expires?: number }>();
  private cleanupInterval: NodeJS.Timeout;

  constructor() {
    // Clean up expired entries every 5 minutes
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000);
  }

  set(key: string, value: any, ttlSeconds?: number): void {
    const expires = ttlSeconds ? Date.now() + (ttlSeconds * 1000) : undefined;
    this.cache.set(key, { value, expires });
  }

  get<T = any>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    if (entry.expires && Date.now() > entry.expires) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.value;
  }

  del(key: string): void {
    this.cache.delete(key);
  }

  delPattern(pattern: string): void {
    const regex = new RegExp(pattern.replace(/\*/g, '.*'));
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  exists(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    
    if (entry.expires && Date.now() > entry.expires) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }

  expire(key: string, ttlSeconds: number): void {
    const entry = this.cache.get(key);
    if (entry) {
      entry.expires = Date.now() + (ttlSeconds * 1000);
    }
  }

  ttl(key: string): number {
    const entry = this.cache.get(key);
    if (!entry || !entry.expires) return -1;
    
    const remaining = Math.ceil((entry.expires - Date.now()) / 1000);
    return remaining > 0 ? remaining : -2;
  }

  flushAll(): void {
    this.cache.clear();
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (entry.expires && now > entry.expires) {
        this.cache.delete(key);
      }
    }
  }

  destroy(): void {
    clearInterval(this.cleanupInterval);
    this.cache.clear();
  }
}

// Cache utilities
export class CacheService {
  private client: Redis | null;
  private inMemoryCache: InMemoryCache;
  private useRedis: boolean;

  constructor() {
    try {
      this.client = getRedisClient();
    } catch {
      this.client = null;
    }
    this.inMemoryCache = new InMemoryCache();
    this.useRedis = !!this.client;
    
    // Test Redis connection periodically
    if (this.client) {
      setInterval(async () => {
        try {
          await this.client!.ping();
          this.useRedis = true;
        } catch {
          this.useRedis = false;
        }
      }, 30000); // Check every 30 seconds
    }
  }

  // Set value with optional TTL
  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    try {
      if (this.useRedis && this.client) {
        const serializedValue = JSON.stringify(value);
        if (ttlSeconds) {
          await this.client.setex(key, ttlSeconds, serializedValue);
        } else {
          await this.client.set(key, serializedValue);
        }
      } else {
        this.inMemoryCache.set(key, value, ttlSeconds);
      }
    } catch (error) {
      logger.warn('Cache set error, falling back to in-memory:', error);
      this.useRedis = false;
      this.inMemoryCache.set(key, value, ttlSeconds);
    }
  }

  // Get value
  async get<T = any>(key: string): Promise<T | null> {
    try {
      if (this.useRedis && this.client) {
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
      } else {
        return this.inMemoryCache.get<T>(key);
      }
    } catch (error) {
      logger.warn('Cache get error, falling back to in-memory:', error);
      this.useRedis = false;
      return this.inMemoryCache.get<T>(key);
    }
  }

  // Delete key
  async del(key: string): Promise<void> {
    try {
      if (this.useRedis && this.client) {
        await this.client.del(key);
      } else {
        this.inMemoryCache.del(key);
      }
    } catch (error) {
      logger.warn('Cache delete error, falling back to in-memory:', error);
      this.useRedis = false;
      this.inMemoryCache.del(key);
    }
  }

  // Check if key exists
  async exists(key: string): Promise<boolean> {
    try {
      if (this.useRedis && this.client) {
        const result = await this.client.exists(key);
        return result === 1;
      } else {
        return this.inMemoryCache.exists(key);
      }
    } catch (error) {
      logger.warn('Cache exists error, falling back to in-memory:', error);
      this.useRedis = false;
      return this.inMemoryCache.exists(key);
    }
  }

  // Set expiration
  async expire(key: string, seconds: number): Promise<void> {
    try {
      if (this.useRedis && this.client) {
        await this.client.expire(key, seconds);
      } else {
        this.inMemoryCache.expire(key, seconds);
      }
    } catch (error) {
      logger.warn('Cache expire error, falling back to in-memory:', error);
      this.useRedis = false;
      this.inMemoryCache.expire(key, seconds);
    }
  }

  // Get TTL
  async ttl(key: string): Promise<number> {
    try {
      if (this.useRedis && this.client) {
        return await this.client.ttl(key);
      } else {
        return this.inMemoryCache.ttl(key);
      }
    } catch (error) {
      logger.warn('Cache TTL error, falling back to in-memory:', error);
      this.useRedis = false;
      return this.inMemoryCache.ttl(key);
    }
  }

  // Increment counter
  async incr(key: string): Promise<number> {
    try {
      if (this.useRedis && this.client) {
        return await this.client.incr(key);
      } else {
        // In-memory fallback for increment
        const current = this.inMemoryCache.get<number>(key) || 0;
        const newValue = current + 1;
        this.inMemoryCache.set(key, newValue);
        return newValue;
      }
    } catch (error) {
      logger.warn('Cache incr error, falling back to in-memory:', error);
      this.useRedis = false;
      const current = this.inMemoryCache.get<number>(key) || 0;
      const newValue = current + 1;
      this.inMemoryCache.set(key, newValue);
      return newValue;
    }
  }

  // Decrement counter
  async decr(key: string): Promise<number> {
    try {
      if (this.useRedis && this.client) {
        return await this.client.decr(key);
      } else {
        // In-memory fallback for decrement
        const current = this.inMemoryCache.get<number>(key) || 0;
        const newValue = current - 1;
        this.inMemoryCache.set(key, newValue);
        return newValue;
      }
    } catch (error) {
      logger.warn('Cache decr error, falling back to in-memory:', error);
      this.useRedis = false;
      const current = this.inMemoryCache.get<number>(key) || 0;
      const newValue = current - 1;
      this.inMemoryCache.set(key, newValue);
      return newValue;
    }
  }

  // Hash operations
  async hset(key: string, field: string, value: any): Promise<void> {
    try {
      if (this.useRedis && this.client) {
        await this.client.hset(key, field, JSON.stringify(value));
      } else {
        // In-memory fallback for hash set
        const hash = this.inMemoryCache.get<Record<string, any>>(key) || {};
        hash[field] = value;
        this.inMemoryCache.set(key, hash);
      }
    } catch (error) {
      logger.warn('Cache hset error, falling back to in-memory:', error);
      this.useRedis = false;
      const hash = this.inMemoryCache.get<Record<string, any>>(key) || {};
      hash[field] = value;
      this.inMemoryCache.set(key, hash);
    }
  }

  async hget<T = any>(key: string, field: string): Promise<T | null> {
    try {
      if (this.useRedis && this.client) {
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
      } else {
        // In-memory fallback for hash get
        const hash = this.inMemoryCache.get<Record<string, any>>(key);
        return hash?.[field] || null;
      }
    } catch (error) {
      logger.warn('Cache hget error, falling back to in-memory:', error);
      this.useRedis = false;
      const hash = this.inMemoryCache.get<Record<string, any>>(key);
      return hash?.[field] || null;
    }
  }

  async hdel(key: string, field: string): Promise<void> {
    try {
      if (this.useRedis && this.client) {
        await this.client.hdel(key, field);
      } else {
        // In-memory fallback for hash delete
        const hash = this.inMemoryCache.get<Record<string, any>>(key);
        if (hash) {
          delete hash[field];
          this.inMemoryCache.set(key, hash);
        }
      }
    } catch (error) {
      logger.warn('Cache hdel error, falling back to in-memory:', error);
      this.useRedis = false;
      const hash = this.inMemoryCache.get<Record<string, any>>(key);
      if (hash) {
        delete hash[field];
        this.inMemoryCache.set(key, hash);
      }
    }
  }

  // List operations
  async lpush(key: string, ...values: any[]): Promise<number> {
    try {
      if (this.useRedis && this.client) {
        const serializedValues = values.map(v => JSON.stringify(v));
        return await this.client.lpush(key, ...serializedValues);
      } else {
        // In-memory fallback for list push
        const list = this.inMemoryCache.get<any[]>(key) || [];
        list.unshift(...values);
        this.inMemoryCache.set(key, list);
        return list.length;
      }
    } catch (error) {
      logger.warn('Cache lpush error, falling back to in-memory:', error);
      this.useRedis = false;
      const list = this.inMemoryCache.get<any[]>(key) || [];
      list.unshift(...values);
      this.inMemoryCache.set(key, list);
      return list.length;
    }
  }

  async rpush(key: string, ...values: any[]): Promise<number> {
    try {
      if (this.useRedis && this.client) {
        const serializedValues = values.map(v => JSON.stringify(v));
        return await this.client.rpush(key, ...serializedValues);
      } else {
        // In-memory fallback for list push
        const list = this.inMemoryCache.get<any[]>(key) || [];
        list.push(...values);
        this.inMemoryCache.set(key, list);
        return list.length;
      }
    } catch (error) {
      logger.warn('Cache rpush error, falling back to in-memory:', error);
      this.useRedis = false;
      const list = this.inMemoryCache.get<any[]>(key) || [];
      list.push(...values);
      this.inMemoryCache.set(key, list);
      return list.length;
    }
  }

  async lpop<T = any>(key: string): Promise<T | null> {
    try {
      if (this.useRedis && this.client) {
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
      } else {
        // In-memory fallback for list pop
        const list = this.inMemoryCache.get<any[]>(key);
        if (!list || list.length === 0) return null;
        const value = list.shift();
        this.inMemoryCache.set(key, list);
        return value;
      }
    } catch (error) {
      logger.warn('Cache lpop error, falling back to in-memory:', error);
      this.useRedis = false;
      const list = this.inMemoryCache.get<any[]>(key);
      if (!list || list.length === 0) return null;
      const value = list.shift();
      this.inMemoryCache.set(key, list);
      return value;
    }
  }

  async rpop<T = any>(key: string): Promise<T | null> {
    try {
      if (this.useRedis && this.client) {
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
      } else {
        // In-memory fallback for list pop
        const list = this.inMemoryCache.get<any[]>(key);
        if (!list || list.length === 0) return null;
        const value = list.pop();
        this.inMemoryCache.set(key, list);
        return value;
      }
    } catch (error) {
      logger.warn('Cache rpop error, falling back to in-memory:', error);
      this.useRedis = false;
      const list = this.inMemoryCache.get<any[]>(key);
      if (!list || list.length === 0) return null;
      const value = list.pop();
      this.inMemoryCache.set(key, list);
      return value;
    }
  }

  // Set operations
  async sadd(key: string, ...members: any[]): Promise<number> {
    try {
      if (this.useRedis && this.client) {
        const serializedMembers = members.map(m => JSON.stringify(m));
        return await this.client.sadd(key, ...serializedMembers);
      } else {
        // In-memory fallback for set add
        const set = new Set(this.inMemoryCache.get<any[]>(key) || []);
        let added = 0;
        for (const member of members) {
          if (!set.has(member)) {
            set.add(member);
            added++;
          }
        }
        this.inMemoryCache.set(key, Array.from(set));
        return added;
      }
    } catch (error) {
      logger.warn('Cache sadd error, falling back to in-memory:', error);
      this.useRedis = false;
      const set = new Set(this.inMemoryCache.get<any[]>(key) || []);
      let added = 0;
      for (const member of members) {
        if (!set.has(member)) {
          set.add(member);
          added++;
        }
      }
      this.inMemoryCache.set(key, Array.from(set));
      return added;
    }
  }

  async smembers<T = any>(key: string): Promise<T[]> {
    try {
      if (this.useRedis && this.client) {
        const members = await this.client.smembers(key);
        return members.map(member => {
          try {
            return JSON.parse(member) as T;
          } catch (error) {
            logger.error('Error parsing set member:', error);
            return member as T;
          }
        });
      } else {
        // In-memory fallback for set members
        return this.inMemoryCache.get<T[]>(key) || [];
      }
    } catch (error) {
      logger.warn('Cache smembers error, falling back to in-memory:', error);
      this.useRedis = false;
      return this.inMemoryCache.get<T[]>(key) || [];
    }
  }

  async srem(key: string, ...members: any[]): Promise<number> {
    try {
      if (this.useRedis && this.client) {
        const serializedMembers = members.map(m => JSON.stringify(m));
        return await this.client.srem(key, ...serializedMembers);
      } else {
        // In-memory fallback for set remove
        const set = new Set(this.inMemoryCache.get<any[]>(key) || []);
        let removed = 0;
        for (const member of members) {
          if (set.has(member)) {
            set.delete(member);
            removed++;
          }
        }
        this.inMemoryCache.set(key, Array.from(set));
        return removed;
      }
    } catch (error) {
      logger.warn('Cache srem error, falling back to in-memory:', error);
      this.useRedis = false;
      const set = new Set(this.inMemoryCache.get<any[]>(key) || []);
      let removed = 0;
      for (const member of members) {
        if (set.has(member)) {
          set.delete(member);
          removed++;
        }
      }
      this.inMemoryCache.set(key, Array.from(set));
      return removed;
    }
  }

  // Pattern-based operations
  async keys(pattern: string): Promise<string[]> {
    try {
      if (this.useRedis && this.client) {
        return await this.client.keys(pattern);
      } else {
        // In-memory fallback for keys
        const regex = new RegExp(pattern.replace(/\*/g, '.*'));
        const keys: string[] = [];
        for (const key of this.inMemoryCache['cache'].keys()) {
          if (regex.test(key)) {
            keys.push(key);
          }
        }
        return keys;
      }
    } catch (error) {
      logger.warn('Cache keys error, falling back to in-memory:', error);
      this.useRedis = false;
      const regex = new RegExp(pattern.replace(/\*/g, '.*'));
      const keys: string[] = [];
      for (const key of this.inMemoryCache['cache'].keys()) {
        if (regex.test(key)) {
          keys.push(key);
        }
      }
      return keys;
    }
  }

  async deletePattern(pattern: string): Promise<number> {
    try {
      if (this.useRedis && this.client) {
        const keys = await this.client.keys(pattern);
        if (keys.length === 0) {
          return 0;
        }
        return await this.client.del(...keys);
      } else {
        // In-memory fallback for delete pattern
        this.inMemoryCache.delPattern(pattern);
        return 0; // Can't return exact count for in-memory
      }
    } catch (error) {
      logger.warn('Cache deletePattern error, falling back to in-memory:', error);
      this.useRedis = false;
      this.inMemoryCache.delPattern(pattern);
      return 0;
    }
  }

  // Flush operations
  async flushdb(): Promise<void> {
    try {
      if (this.useRedis && this.client) {
        await this.client.flushdb();
      } else {
        this.inMemoryCache.flushAll();
      }
    } catch (error) {
      logger.warn('Cache flushdb error, falling back to in-memory:', error);
      this.useRedis = false;
      this.inMemoryCache.flushAll();
    }
  }

  async flushall(): Promise<void> {
    try {
      if (this.useRedis && this.client) {
        await this.client.flushall();
      }
      this.inMemoryCache.flushAll();
    } catch (error) {
      logger.warn('Cache flushall error:', error);
      this.inMemoryCache.flushAll();
    }
  }

  /**
   * Get cache status
   */
  getStatus(): { redis: boolean; fallback: boolean } {
    return {
      redis: this.useRedis,
      fallback: !this.useRedis
    };
  }
}

// Export cache service instance
export const cacheService = new CacheService();

// Export Redis client (may be null)
export { redis as redisClient };

// Health check function
export async function checkRedisHealth(): Promise<{ connected: boolean; error?: string }> {
  try {
    if (!redis) {
      return { connected: false, error: 'Redis client not initialized' };
    }
    await redis.ping();
    return { connected: true };
  } catch (error: any) {
    return { connected: false, error: error.message };
  }
}

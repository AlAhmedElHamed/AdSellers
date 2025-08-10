/**
 * Performance Optimization Service
 * Handles caching and performance optimization for API responses
 */

import { logger } from '../utils/logger';

export interface CacheOptions {
  ttl?: number;
  compress?: boolean;
  tags?: string[];
  priority?: 'low' | 'medium' | 'high';
}

class PerformanceOptimizationService {
  private cache = new Map<string, { data: any; expires: number }>();

  /**
   * Get cached API response
   */
  async getCachedAPIResponse(cacheKey: string): Promise<any | null> {
    try {
      const cached = this.cache.get(cacheKey);
      
      if (!cached) {
        return null;
      }

      // Check if cache has expired
      if (Date.now() > cached.expires) {
        this.cache.delete(cacheKey);
        return null;
      }

      return cached.data;
    } catch (error) {
      logger.error('Error getting cached response:', error);
      return null;
    }
  }

  /**
   * Cache API response
   */
  async cacheAPIResponse(
    cacheKey: string,
    data: any,
    options: CacheOptions = {}
  ): Promise<void> {
    try {
      const { ttl = 300 } = options; // Default 5 minutes
      const expires = Date.now() + (ttl * 1000);

      this.cache.set(cacheKey, {
        data,
        expires
      });

      logger.debug('Cached API response', {
        cacheKey,
        ttl,
        expires: new Date(expires).toISOString()
      });
    } catch (error) {
      logger.error('Error caching response:', error);
    }
  }

  /**
   * Clear cache by pattern
   */
  async clearCache(pattern?: string): Promise<void> {
    try {
      if (!pattern) {
        this.cache.clear();
        logger.info('Cleared all cache');
        return;
      }

      const keysToDelete: string[] = [];
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          keysToDelete.push(key);
        }
      }

      keysToDelete.forEach(key => this.cache.delete(key));
      logger.info(`Cleared ${keysToDelete.length} cache entries matching pattern: ${pattern}`);
    } catch (error) {
      logger.error('Error clearing cache:', error);
    }
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }

  /**
   * Clean expired cache entries
   */
  cleanExpiredCache(): void {
    const now = Date.now();
    const expiredKeys: string[] = [];

    for (const [key, value] of this.cache.entries()) {
      if (now > value.expires) {
        expiredKeys.push(key);
      }
    }

    expiredKeys.forEach(key => this.cache.delete(key));
    
    if (expiredKeys.length > 0) {
      logger.debug(`Cleaned ${expiredKeys.length} expired cache entries`);
    }
  }
}

// Export singleton instance
export const performanceOptimizationService = new PerformanceOptimizationService();

// Clean expired cache every 5 minutes
setInterval(() => {
  performanceOptimizationService.cleanExpiredCache();
}, 5 * 60 * 1000);
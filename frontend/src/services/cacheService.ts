/**
 * Advanced API Caching Service
 * Provides intelligent caching with TTL, invalidation, and storage management
 */

// Cache entry interface
interface CacheEntry<T = any> {
  data: T
  timestamp: number
  ttl: number
  accessCount: number
  lastAccessed: number
  tags: string[]
  size: number
}

// Cache configuration
interface CacheConfig {
  maxSize: number // Maximum cache size in bytes
  defaultTTL: number // Default TTL in milliseconds
  maxEntries: number // Maximum number of entries
  cleanupInterval: number // Cleanup interval in milliseconds
  compressionThreshold: number // Compress entries larger than this
}

// Cache statistics
interface CacheStats {
  hits: number
  misses: number
  size: number
  entries: number
  hitRate: number
  memoryUsage: number
}

// Cache invalidation strategy
type InvalidationStrategy = 'lru' | 'lfu' | 'ttl' | 'size'

/**
 * Advanced Cache Service with intelligent management
 */
export class CacheService {
  private cache = new Map<string, CacheEntry>()
  private stats: CacheStats = {
    hits: 0,
    misses: 0,
    size: 0,
    entries: 0,
    hitRate: 0,
    memoryUsage: 0
  }
  
  private config: CacheConfig = {
    maxSize: 50 * 1024 * 1024, // 50MB
    defaultTTL: 5 * 60 * 1000, // 5 minutes
    maxEntries: 1000,
    cleanupInterval: 60 * 1000, // 1 minute
    compressionThreshold: 10 * 1024 // 10KB
  }
  
  private cleanupTimer: NodeJS.Timeout | null = null
  private compressionEnabled = true

  constructor(config?: Partial<CacheConfig>) {
    if (config) {
      this.config = { ...this.config, ...config }
    }
    
    this.startCleanupTimer()
    this.loadFromStorage()
  }

  /**
   * Get cached data
   */
  get<T = any>(key: string): T | null {
    const entry = this.cache.get(key)
    
    if (!entry) {
      this.stats.misses++
      this.updateHitRate()
      return null
    }

    // Check if entry has expired
    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      this.stats.misses++
      this.stats.entries--
      this.updateHitRate()
      return null
    }

    // Update access statistics
    entry.accessCount++
    entry.lastAccessed = now
    this.stats.hits++
    this.updateHitRate()

    // Decompress if needed
    return this.decompress(entry.data)
  }

  /**
   * Set cached data
   */
  set<T = any>(
    key: string, 
    data: T, 
    ttl: number = this.config.defaultTTL,
    tags: string[] = []
  ): boolean {
    const now = Date.now()
    const serializedData = this.compress(data)
    const size = this.calculateSize(serializedData)

    // Check if we need to make space
    if (!this.makeSpace(size)) {
      console.warn('Cache: Unable to make space for new entry')
      return false
    }

    const entry: CacheEntry<T> = {
      data: serializedData,
      timestamp: now,
      ttl,
      accessCount: 1,
      lastAccessed: now,
      tags,
      size
    }

    // Remove existing entry if it exists
    if (this.cache.has(key)) {
      const oldEntry = this.cache.get(key)!
      this.stats.size -= oldEntry.size
    } else {
      this.stats.entries++
    }

    this.cache.set(key, entry)
    this.stats.size += size
    this.updateMemoryUsage()
    
    // Persist to storage if enabled
    this.persistToStorage()
    
    return true
  }

  /**
   * Delete cached entry
   */
  delete(key: string): boolean {
    const entry = this.cache.get(key)
    if (entry) {
      this.cache.delete(key)
      this.stats.size -= entry.size
      this.stats.entries--
      this.updateMemoryUsage()
      return true
    }
    return false
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear()
    this.stats.size = 0
    this.stats.entries = 0
    this.stats.hits = 0
    this.stats.misses = 0
    this.stats.hitRate = 0
    this.updateMemoryUsage()
    this.clearStorage()
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    const entry = this.cache.get(key)
    if (!entry) return false

    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      this.stats.entries--
      return false
    }

    return true
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    return { ...this.stats }
  }

  /**
   * Invalidate cache entries by tags
   */
  invalidateByTags(tags: string[]): number {
    let invalidated = 0
    
    for (const [key, entry] of this.cache.entries()) {
      if (entry.tags.some(tag => tags.includes(tag))) {
        this.cache.delete(key)
        this.stats.size -= entry.size
        this.stats.entries--
        invalidated++
      }
    }
    
    this.updateMemoryUsage()
    return invalidated
  }

  /**
   * Invalidate cache entries by pattern
   */
  invalidateByPattern(pattern: RegExp): number {
    let invalidated = 0
    
    for (const key of this.cache.keys()) {
      if (pattern.test(key)) {
        const entry = this.cache.get(key)!
        this.cache.delete(key)
        this.stats.size -= entry.size
        this.stats.entries--
        invalidated++
      }
    }
    
    this.updateMemoryUsage()
    return invalidated
  }

  /**
   * Get cache keys
   */
  keys(): string[] {
    return Array.from(this.cache.keys())
  }

  /**
   * Get cache entries with metadata
   */
  entries(): Array<{ key: string; entry: CacheEntry }> {
    return Array.from(this.cache.entries()).map(([key, entry]) => ({
      key,
      entry: { ...entry }
    }))
  }

  /**
   * Cleanup expired entries
   */
  cleanup(): number {
    const now = Date.now()
    let cleaned = 0

    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key)
        this.stats.size -= entry.size
        this.stats.entries--
        cleaned++
      }
    }

    this.updateMemoryUsage()
    return cleaned
  }

  /**
   * Force cleanup using specified strategy
   */
  forceCleanup(strategy: InvalidationStrategy = 'lru', targetReduction: number = 0.2): number {
    const targetSize = Math.floor(this.cache.size * (1 - targetReduction))
    let removed = 0

    const entries = Array.from(this.cache.entries())
    
    // Sort entries based on strategy
    entries.sort(([, a], [, b]) => {
      switch (strategy) {
        case 'lru':
          return a.lastAccessed - b.lastAccessed
        case 'lfu':
          return a.accessCount - b.accessCount
        case 'ttl':
          return (a.timestamp + a.ttl) - (b.timestamp + b.ttl)
        case 'size':
          return b.size - a.size
        default:
          return a.lastAccessed - b.lastAccessed
      }
    })

    // Remove entries until we reach target
    while (this.cache.size > targetSize && removed < entries.length) {
      const [key, entry] = entries[removed]
      this.cache.delete(key)
      this.stats.size -= entry.size
      this.stats.entries--
      removed++
    }

    this.updateMemoryUsage()
    return removed
  }

  /**
   * Optimize cache by removing least valuable entries
   */
  optimize(): {
    removed: number
    sizeSaved: number
    strategy: string
  } {
    const initialSize = this.stats.size
    const initialEntries = this.stats.entries

    // First, cleanup expired entries
    const expiredRemoved = this.cleanup()

    // If still over limits, use intelligent cleanup
    let strategyUsed = 'cleanup'
    let additionalRemoved = 0

    if (this.stats.size > this.config.maxSize * 0.8 || 
        this.stats.entries > this.config.maxEntries * 0.8) {
      
      // Use LRU for size issues, LFU for entry count issues
      const strategy = this.stats.size > this.config.maxSize * 0.8 ? 'lru' : 'lfu'
      additionalRemoved = this.forceCleanup(strategy, 0.3)
      strategyUsed = strategy
    }

    const totalRemoved = expiredRemoved + additionalRemoved
    const sizeSaved = initialSize - this.stats.size

    return {
      removed: totalRemoved,
      sizeSaved,
      strategy: strategyUsed
    }
  }

  /**
   * Make space for new entry
   */
  private makeSpace(requiredSize: number): boolean {
    // Check if we have enough space
    if (this.stats.size + requiredSize <= this.config.maxSize && 
        this.stats.entries < this.config.maxEntries) {
      return true
    }

    // Try cleanup first
    this.cleanup()

    // Check again
    if (this.stats.size + requiredSize <= this.config.maxSize && 
        this.stats.entries < this.config.maxEntries) {
      return true
    }

    // Force cleanup if needed
    const targetReduction = Math.max(
      (this.stats.size + requiredSize - this.config.maxSize) / this.config.maxSize,
      0.2
    )

    this.forceCleanup('lru', targetReduction)

    // Final check
    return this.stats.size + requiredSize <= this.config.maxSize && 
           this.stats.entries < this.config.maxEntries
  }

  /**
   * Compress data if enabled and above threshold
   */
  private compress<T>(data: T): T | string {
    if (!this.compressionEnabled) return data

    const serialized = JSON.stringify(data)
    if (serialized.length > this.config.compressionThreshold) {
      try {
        // Simple compression simulation (in real implementation, use LZ-string or similar)
        return btoa(serialized)
      } catch (error) {
        console.warn('Cache: Compression failed', error)
        return data
      }
    }

    return data
  }

  /**
   * Decompress data if compressed
   */
  private decompress<T>(data: T | string): T {
    if (typeof data === 'string' && this.compressionEnabled) {
      try {
        // Check if it's base64 encoded (compressed)
        const decoded = atob(data)
        return JSON.parse(decoded)
      } catch (error) {
        // If decompression fails, return as is
        return data as T
      }
    }

    return data as T
  }

  /**
   * Calculate size of data
   */
  private calculateSize(data: any): number {
    try {
      return JSON.stringify(data).length * 2 // Rough estimate (UTF-16)
    } catch (error) {
      return 1000 // Default size estimate
    }
  }

  /**
   * Update hit rate
   */
  private updateHitRate(): void {
    const total = this.stats.hits + this.stats.misses
    this.stats.hitRate = total > 0 ? this.stats.hits / total : 0
  }

  /**
   * Update memory usage
   */
  private updateMemoryUsage(): void {
    this.stats.memoryUsage = this.stats.size
  }

  /**
   * Start cleanup timer
   */
  private startCleanupTimer(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer)
    }

    this.cleanupTimer = setInterval(() => {
      this.cleanup()
    }, this.config.cleanupInterval)
  }

  /**
   * Stop cleanup timer
   */
  private stopCleanupTimer(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer)
      this.cleanupTimer = null
    }
  }

  /**
   * Persist cache to localStorage
   */
  private persistToStorage(): void {
    if (typeof window === 'undefined') return

    try {
      const cacheData = {
        entries: Array.from(this.cache.entries()),
        stats: this.stats,
        timestamp: Date.now()
      }

      localStorage.setItem('adsellers_cache', JSON.stringify(cacheData))
    } catch (error) {
      console.warn('Cache: Failed to persist to storage', error)
    }
  }

  /**
   * Load cache from localStorage
   */
  private loadFromStorage(): void {
    if (typeof window === 'undefined') return

    try {
      const stored = localStorage.getItem('adsellers_cache')
      if (!stored) return

      const cacheData = JSON.parse(stored)
      const now = Date.now()

      // Check if stored data is not too old (1 hour)
      if (now - cacheData.timestamp > 60 * 60 * 1000) {
        localStorage.removeItem('adsellers_cache')
        return
      }

      // Restore cache entries
      for (const [key, entry] of cacheData.entries) {
        // Only restore non-expired entries
        if (now - entry.timestamp <= entry.ttl) {
          this.cache.set(key, entry)
        }
      }

      // Update stats
      this.stats = { ...this.stats, ...cacheData.stats }
      this.updateMemoryUsage()
    } catch (error) {
      console.warn('Cache: Failed to load from storage', error)
      localStorage.removeItem('adsellers_cache')
    }
  }

  /**
   * Clear storage
   */
  private clearStorage(): void {
    if (typeof window === 'undefined') return

    try {
      localStorage.removeItem('adsellers_cache')
    } catch (error) {
      console.warn('Cache: Failed to clear storage', error)
    }
  }

  /**
   * Destroy cache service
   */
  destroy(): void {
    this.stopCleanupTimer()
    this.clear()
  }
}

/**
 * API Cache Service with request-specific optimizations
 */
export class APICacheService extends CacheService {
  private pendingRequests = new Map<string, Promise<any>>()

  constructor(config?: Partial<CacheConfig>) {
    super({
      defaultTTL: 5 * 60 * 1000, // 5 minutes for API responses
      maxSize: 20 * 1024 * 1024, // 20MB for API cache
      ...config
    })
  }

  /**
   * Cache API request with deduplication
   */
  async cacheRequest<T>(
    key: string,
    requestFn: () => Promise<T>,
    options: {
      ttl?: number
      tags?: string[]
      forceRefresh?: boolean
    } = {}
  ): Promise<T> {
    const { ttl, tags = [], forceRefresh = false } = options

    // Check cache first (unless force refresh)
    if (!forceRefresh) {
      const cached = this.get<T>(key)
      if (cached !== null) {
        return cached
      }
    }

    // Check if request is already pending
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)!
    }

    // Make the request
    const requestPromise = requestFn().then(
      (data) => {
        // Cache successful response
        this.set(key, data, ttl, tags)
        this.pendingRequests.delete(key)
        return data
      },
      (error) => {
        // Don't cache errors, just clean up
        this.pendingRequests.delete(key)
        throw error
      }
    )

    this.pendingRequests.set(key, requestPromise)
    return requestPromise
  }

  /**
   * Generate cache key for API requests
   */
  generateKey(
    method: string,
    url: string,
    params?: Record<string, any>,
    data?: any
  ): string {
    const parts = [method.toUpperCase(), url]
    
    if (params) {
      const sortedParams = Object.keys(params)
        .sort()
        .map(key => `${key}=${params[key]}`)
        .join('&')
      parts.push(sortedParams)
    }
    
    if (data) {
      parts.push(JSON.stringify(data))
    }
    
    return parts.join('|')
  }

  /**
   * Invalidate API cache by endpoint
   */
  invalidateEndpoint(endpoint: string): number {
    const pattern = new RegExp(`GET\\|${endpoint.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)
    return this.invalidateByPattern(pattern)
  }

  /**
   * Invalidate related cache entries
   */
  invalidateRelated(resource: string): number {
    return this.invalidateByTags([resource])
  }
}

// Global cache instances
export const globalCache = new CacheService()
export const apiCache = new APICacheService()

// Cleanup on page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    globalCache.destroy()
    apiCache.destroy()
  })
}

export default {
  CacheService,
  APICacheService,
  globalCache,
  apiCache
}



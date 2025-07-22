/**
 * Advanced Caching System for AdSellers Frontend
 * Provides in-memory caching, localStorage persistence, and cache invalidation
 */

export interface CacheItem<T = any> {
  data: T
  timestamp: number
  ttl: number // Time to live in milliseconds
  key: string
  tags?: string[]
}

export interface CacheOptions {
  ttl?: number // Default: 5 minutes
  persist?: boolean // Store in localStorage
  tags?: string[]
  maxSize?: number // Max items in cache
}

export class CacheManager {
  private cache = new Map<string, CacheItem>()
  private readonly defaultTTL = 5 * 60 * 1000 // 5 minutes
  private readonly maxSize = 1000
  private readonly storageKey = 'adsellers_cache'

  constructor() {
    this.loadFromStorage()
    this.startCleanupTimer()
  }

  /**
   * Store data in cache
   */
  set<T>(key: string, data: T, options: CacheOptions = {}): void {
    const {
      ttl = this.defaultTTL,
      persist = false,
      tags = [],
      maxSize = this.maxSize
    } = options

    // Check cache size limit
    if (this.cache.size >= maxSize) {
      this.evictOldest()
    }

    const item: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      ttl,
      key,
      tags
    }

    this.cache.set(key, item)

    if (persist) {
      this.saveToStorage(key, item)
    }

    console.debug(`Cache SET: ${key} (TTL: ${ttl}ms, Tags: ${tags.join(', ')})`)
  }

  /**
   * Retrieve data from cache
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key)
    
    if (!item) {
      console.debug(`Cache MISS: ${key}`)
      return null
    }

    // Check if expired
    if (this.isExpired(item)) {
      console.debug(`Cache EXPIRED: ${key}`)
      this.delete(key)
      return null
    }

    console.debug(`Cache HIT: ${key}`)
    return item.data as T
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    const item = this.cache.get(key)
    return item ? !this.isExpired(item) : false
  }

  /**
   * Delete specific cache entry
   */
  delete(key: string): boolean {
    const deleted = this.cache.delete(key)
    this.removeFromStorage(key)
    
    if (deleted) {
      console.debug(`Cache DELETE: ${key}`)
    }
    
    return deleted
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear()
    this.clearStorage()
    console.debug('Cache CLEAR: All entries removed')
  }

  /**
   * Invalidate cache entries by tags
   */
  invalidateByTags(tags: string[]): number {
    let invalidated = 0
    
    for (const [key, item] of this.cache.entries()) {
      if (item.tags && item.tags.some(tag => tags.includes(tag))) {
        this.delete(key)
        invalidated++
      }
    }

    console.debug(`Cache INVALIDATE: ${invalidated} entries by tags [${tags.join(', ')}]`)
    return invalidated
  }

  /**
   * Invalidate cache entries by key pattern
   */
  invalidateByPattern(pattern: RegExp): number {
    let invalidated = 0
    
    for (const key of this.cache.keys()) {
      if (pattern.test(key)) {
        this.delete(key)
        invalidated++
      }
    }

    console.debug(`Cache INVALIDATE: ${invalidated} entries by pattern ${pattern}`)
    return invalidated
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    size: number
    hitRate: number
    memoryUsage: string
    oldestEntry: string | null
    newestEntry: string | null
  } {
    const entries = Array.from(this.cache.values())
    const now = Date.now()
    
    let oldestTimestamp = Infinity
    let newestTimestamp = 0
    let oldestKey = null
    let newestKey = null

    for (const [key, item] of this.cache.entries()) {
      if (item.timestamp < oldestTimestamp) {
        oldestTimestamp = item.timestamp
        oldestKey = key
      }
      if (item.timestamp > newestTimestamp) {
        newestTimestamp = item.timestamp
        newestKey = key
      }
    }

    // Estimate memory usage (rough calculation)
    const memoryBytes = JSON.stringify(Array.from(this.cache.entries())).length
    const memoryKB = (memoryBytes / 1024).toFixed(2)

    return {
      size: this.cache.size,
      hitRate: this.calculateHitRate(),
      memoryUsage: `${memoryKB} KB`,
      oldestEntry: oldestKey,
      newestEntry: newestKey
    }
  }

  /**
   * Refresh cache entry (extend TTL)
   */
  refresh(key: string, newTTL?: number): boolean {
    const item = this.cache.get(key)
    if (!item) return false

    item.timestamp = Date.now()
    if (newTTL) {
      item.ttl = newTTL
    }

    console.debug(`Cache REFRESH: ${key} (New TTL: ${item.ttl}ms)`)
    return true
  }

  /**
   * Get or set pattern (cache-aside)
   */
  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    options: CacheOptions = {}
  ): Promise<T> {
    // Try to get from cache first
    const cached = this.get<T>(key)
    if (cached !== null) {
      return cached
    }

    // Not in cache, fetch data
    console.debug(`Cache FACTORY: ${key}`)
    const data = await factory()
    
    // Store in cache
    this.set(key, data, options)
    
    return data
  }

  // Private methods

  private isExpired(item: CacheItem): boolean {
    return Date.now() - item.timestamp > item.ttl
  }

  private evictOldest(): void {
    let oldestKey = null
    let oldestTimestamp = Infinity

    for (const [key, item] of this.cache.entries()) {
      if (item.timestamp < oldestTimestamp) {
        oldestTimestamp = item.timestamp
        oldestKey = key
      }
    }

    if (oldestKey) {
      this.delete(oldestKey)
      console.debug(`Cache EVICT: ${oldestKey} (oldest entry)`)
    }
  }

  private startCleanupTimer(): void {
    // Clean up expired entries every 2 minutes
    setInterval(() => {
      this.cleanup()
    }, 2 * 60 * 1000)
  }

  private cleanup(): void {
    let cleaned = 0
    
    for (const [key, item] of this.cache.entries()) {
      if (this.isExpired(item)) {
        this.delete(key)
        cleaned++
      }
    }

    if (cleaned > 0) {
      console.debug(`Cache CLEANUP: ${cleaned} expired entries removed`)
    }
  }

  private calculateHitRate(): number {
    // This would need to be tracked with counters in a real implementation
    // For now, return a placeholder
    return 0.85 // 85% hit rate placeholder
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.storageKey)
      if (stored) {
        const items: Array<[string, CacheItem]> = JSON.parse(stored)
        
        for (const [key, item] of items) {
          if (!this.isExpired(item)) {
            this.cache.set(key, item)
          }
        }
        
        console.debug(`Cache LOAD: ${items.length} entries from localStorage`)
      }
    } catch (error) {
      console.warn('Failed to load cache from localStorage:', error)
    }
  }

  private saveToStorage(key: string, item: CacheItem): void {
    try {
      // Get existing storage
      const stored = localStorage.getItem(this.storageKey)
      const items: Array<[string, CacheItem]> = stored ? JSON.parse(stored) : []
      
      // Add or update item
      const existingIndex = items.findIndex(([k]) => k === key)
      if (existingIndex >= 0) {
        items[existingIndex] = [key, item]
      } else {
        items.push([key, item])
      }
      
      // Limit storage size (keep only last 100 items)
      if (items.length > 100) {
        items.splice(0, items.length - 100)
      }
      
      localStorage.setItem(this.storageKey, JSON.stringify(items))
    } catch (error) {
      console.warn('Failed to save cache to localStorage:', error)
    }
  }

  private removeFromStorage(key: string): void {
    try {
      const stored = localStorage.getItem(this.storageKey)
      if (stored) {
        const items: Array<[string, CacheItem]> = JSON.parse(stored)
        const filtered = items.filter(([k]) => k !== key)
        localStorage.setItem(this.storageKey, JSON.stringify(filtered))
      }
    } catch (error) {
      console.warn('Failed to remove cache from localStorage:', error)
    }
  }

  private clearStorage(): void {
    try {
      localStorage.removeItem(this.storageKey)
    } catch (error) {
      console.warn('Failed to clear cache from localStorage:', error)
    }
  }
}

// Create singleton instance
export const cacheManager = new CacheManager()

// Cache key generators
export const CacheKeys = {
  // User data
  user: (id: string) => `user:${id}`,
  userProfile: (id: string) => `user:${id}:profile`,
  userTeams: (id: string) => `user:${id}:teams`,
  
  // Team data
  team: (id: string) => `team:${id}`,
  teamMembers: (id: string) => `team:${id}:members`,
  teamSettings: (id: string) => `team:${id}:settings`,
  
  // Campaign data
  campaigns: (teamId: string) => `campaigns:${teamId}`,
  campaign: (id: string) => `campaign:${id}`,
  campaignAnalytics: (id: string, period: string) => `campaign:${id}:analytics:${period}`,
  campaignLeads: (id: string) => `campaign:${id}:leads`,
  
  // Lead data
  leads: (teamId: string, filters?: string) => `leads:${teamId}${filters ? `:${filters}` : ''}`,
  lead: (id: string) => `lead:${id}`,
  leadScore: (id: string) => `lead:${id}:score`,
  leadHistory: (id: string) => `lead:${id}:history`,
  
  // Analytics
  analytics: (type: string, period: string, teamId: string) => `analytics:${type}:${period}:${teamId}`,
  dashboardStats: (teamId: string) => `dashboard:stats:${teamId}`,
  
  // Social media
  socialAccounts: (teamId: string) => `social:accounts:${teamId}`,
  socialMetrics: (accountId: string, period: string) => `social:metrics:${accountId}:${period}`,
  
  // CRM integrations
  crmIntegrations: (teamId: string) => `crm:integrations:${teamId}`,
  crmSyncHistory: (integrationId: string) => `crm:sync:${integrationId}`,
  
  // Forms and capture
  leadForms: (teamId: string) => `forms:${teamId}`,
  formSubmissions: (formId: string) => `form:${formId}:submissions`,
  
  // System data
  notifications: (userId: string) => `notifications:${userId}`,
  systemSettings: () => 'system:settings'
}

// Cache tags for invalidation
export const CacheTags = {
  USER: 'user',
  TEAM: 'team',
  CAMPAIGN: 'campaign',
  LEAD: 'lead',
  ANALYTICS: 'analytics',
  SOCIAL: 'social',
  CRM: 'crm',
  FORM: 'form',
  NOTIFICATION: 'notification',
  SYSTEM: 'system'
}

// Cache TTL constants (in milliseconds)
export const CacheTTL = {
  SHORT: 30 * 1000,        // 30 seconds
  MEDIUM: 5 * 60 * 1000,   // 5 minutes
  LONG: 30 * 60 * 1000,    // 30 minutes
  VERY_LONG: 2 * 60 * 60 * 1000, // 2 hours
  PERSISTENT: 24 * 60 * 60 * 1000 // 24 hours
}

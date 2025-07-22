/**
 * Performance Optimization Utilities
 * Provides tools for monitoring and optimizing application performance
 */

// Performance monitoring interface
export interface PerformanceMetrics {
  loadTime: number
  renderTime: number
  interactionTime: number
  memoryUsage: number
  bundleSize: number
  apiResponseTime: number
}

// Performance observer for tracking metrics
export class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    loadTime: 0,
    renderTime: 0,
    interactionTime: 0,
    memoryUsage: 0,
    bundleSize: 0,
    apiResponseTime: 0
  }

  private observers: PerformanceObserver[] = []

  constructor() {
    this.initializeObservers()
  }

  /**
   * Initialize performance observers
   */
  private initializeObservers(): void {
    if (typeof window === 'undefined') return

    // Navigation timing observer
    if ('PerformanceObserver' in window) {
      try {
        const navigationObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries()
          entries.forEach((entry) => {
            if (entry.entryType === 'navigation') {
              const navEntry = entry as PerformanceNavigationTiming
              this.metrics.loadTime = navEntry.loadEventEnd - navEntry.navigationStart
              this.metrics.renderTime = navEntry.domContentLoadedEventEnd - navEntry.navigationStart
            }
          })
        })

        navigationObserver.observe({ entryTypes: ['navigation'] })
        this.observers.push(navigationObserver)
      } catch (error) {
        console.warn('Navigation observer not supported:', error)
      }

      // Resource timing observer
      try {
        const resourceObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries()
          entries.forEach((entry) => {
            if (entry.entryType === 'resource') {
              const resourceEntry = entry as PerformanceResourceTiming
              if (resourceEntry.name.includes('/api/')) {
                this.metrics.apiResponseTime = resourceEntry.responseEnd - resourceEntry.requestStart
              }
            }
          })
        })

        resourceObserver.observe({ entryTypes: ['resource'] })
        this.observers.push(resourceObserver)
      } catch (error) {
        console.warn('Resource observer not supported:', error)
      }

      // Long task observer
      try {
        const longTaskObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries()
          entries.forEach((entry) => {
            if (entry.entryType === 'longtask') {
              console.warn('Long task detected:', entry.duration, 'ms')
            }
          })
        })

        longTaskObserver.observe({ entryTypes: ['longtask'] })
        this.observers.push(longTaskObserver)
      } catch (error) {
        console.warn('Long task observer not supported:', error)
      }
    }
  }

  /**
   * Get current performance metrics
   */
  getMetrics(): PerformanceMetrics {
    // Update memory usage if available
    if ('memory' in performance) {
      this.metrics.memoryUsage = (performance as any).memory.usedJSHeapSize
    }

    return { ...this.metrics }
  }

  /**
   * Measure function execution time
   */
  measureFunction<T>(name: string, fn: () => T): T {
    const start = performance.now()
    const result = fn()
    const end = performance.now()
    
    console.log(`${name} execution time: ${end - start}ms`)
    return result
  }

  /**
   * Measure async function execution time
   */
  async measureAsyncFunction<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const start = performance.now()
    const result = await fn()
    const end = performance.now()
    
    console.log(`${name} execution time: ${end - start}ms`)
    return result
  }

  /**
   * Create performance mark
   */
  mark(name: string): void {
    if ('mark' in performance) {
      performance.mark(name)
    }
  }

  /**
   * Measure between two marks
   */
  measure(name: string, startMark: string, endMark: string): number {
    if ('measure' in performance) {
      performance.measure(name, startMark, endMark)
      const entries = performance.getEntriesByName(name, 'measure')
      return entries[entries.length - 1]?.duration || 0
    }
    return 0
  }

  /**
   * Get Core Web Vitals
   */
  getCoreWebVitals(): Promise<{
    FCP: number // First Contentful Paint
    LCP: number // Largest Contentful Paint
    FID: number // First Input Delay
    CLS: number // Cumulative Layout Shift
  }> {
    return new Promise((resolve) => {
      const vitals = {
        FCP: 0,
        LCP: 0,
        FID: 0,
        CLS: 0
      }

      // First Contentful Paint
      const fcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const fcpEntry = entries.find(entry => entry.name === 'first-contentful-paint')
        if (fcpEntry) {
          vitals.FCP = fcpEntry.startTime
        }
      })
      fcpObserver.observe({ entryTypes: ['paint'] })

      // Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lcpEntry = entries[entries.length - 1]
        if (lcpEntry) {
          vitals.LCP = lcpEntry.startTime
        }
      })
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] })

      // First Input Delay
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        entries.forEach((entry) => {
          vitals.FID = (entry as any).processingStart - entry.startTime
        })
      })
      fidObserver.observe({ entryTypes: ['first-input'] })

      // Cumulative Layout Shift
      let clsValue = 0
      const clsObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        entries.forEach((entry) => {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value
          }
        })
        vitals.CLS = clsValue
      })
      clsObserver.observe({ entryTypes: ['layout-shift'] })

      // Return vitals after a delay to collect data
      setTimeout(() => {
        resolve(vitals)
      }, 3000)
    })
  }

  /**
   * Cleanup observers
   */
  disconnect(): void {
    this.observers.forEach(observer => observer.disconnect())
    this.observers = []
  }
}

// Bundle size analyzer
export class BundleAnalyzer {
  /**
   * Analyze bundle sizes
   */
  static analyzeBundles(): Promise<{
    totalSize: number
    chunks: Array<{
      name: string
      size: number
      gzipSize: number
    }>
  }> {
    return new Promise((resolve) => {
      // This would typically integrate with webpack-bundle-analyzer
      // For now, we'll simulate the analysis
      const chunks = [
        { name: 'vendor', size: 512000, gzipSize: 128000 },
        { name: 'app', size: 256000, gzipSize: 64000 },
        { name: 'common', size: 128000, gzipSize: 32000 }
      ]

      const totalSize = chunks.reduce((sum, chunk) => sum + chunk.size, 0)

      resolve({
        totalSize,
        chunks
      })
    })
  }

  /**
   * Get recommendations for bundle optimization
   */
  static getOptimizationRecommendations(analysis: any): string[] {
    const recommendations: string[] = []

    if (analysis.totalSize > 1000000) {
      recommendations.push('Consider code splitting to reduce bundle size')
    }

    const vendorChunk = analysis.chunks.find((chunk: any) => chunk.name === 'vendor')
    if (vendorChunk && vendorChunk.size > 500000) {
      recommendations.push('Vendor bundle is large, consider splitting vendor dependencies')
    }

    recommendations.push('Enable gzip compression on server')
    recommendations.push('Implement lazy loading for non-critical components')
    recommendations.push('Use tree shaking to eliminate dead code')

    return recommendations
  }
}

// Image optimization utilities
export class ImageOptimizer {
  /**
   * Lazy load images
   */
  static setupLazyLoading(): void {
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement
            if (img.dataset.src) {
              img.src = img.dataset.src
              img.classList.remove('lazy')
              imageObserver.unobserve(img)
            }
          }
        })
      })

      document.querySelectorAll('img[data-src]').forEach((img) => {
        imageObserver.observe(img)
      })
    }
  }

  /**
   * Convert images to WebP format
   */
  static supportsWebP(): Promise<boolean> {
    return new Promise((resolve) => {
      const webP = new Image()
      webP.onload = webP.onerror = () => {
        resolve(webP.height === 2)
      }
      webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA'
    })
  }

  /**
   * Optimize image loading
   */
  static optimizeImageSrc(src: string, width?: number, height?: number): string {
    // This would typically integrate with an image optimization service
    // For now, we'll add query parameters for optimization hints
    const url = new URL(src, window.location.origin)
    
    if (width) url.searchParams.set('w', width.toString())
    if (height) url.searchParams.set('h', height.toString())
    url.searchParams.set('q', '80') // Quality
    url.searchParams.set('f', 'webp') // Format

    return url.toString()
  }
}

// API response caching
export class APICache {
  private cache = new Map<string, {
    data: any
    timestamp: number
    ttl: number
  }>()

  /**
   * Get cached response
   */
  get(key: string): any | null {
    const cached = this.cache.get(key)
    if (!cached) return null

    const now = Date.now()
    if (now - cached.timestamp > cached.ttl) {
      this.cache.delete(key)
      return null
    }

    return cached.data
  }

  /**
   * Set cached response
   */
  set(key: string, data: any, ttl: number = 300000): void { // 5 minutes default
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    })
  }

  /**
   * Clear cache
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * Clear expired entries
   */
  cleanup(): void {
    const now = Date.now()
    for (const [key, cached] of this.cache.entries()) {
      if (now - cached.timestamp > cached.ttl) {
        this.cache.delete(key)
      }
    }
  }
}

// Memory management utilities
export class MemoryManager {
  /**
   * Monitor memory usage
   */
  static getMemoryInfo(): {
    used: number
    total: number
    limit: number
  } | null {
    if ('memory' in performance) {
      const memory = (performance as any).memory
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        limit: memory.jsHeapSizeLimit
      }
    }
    return null
  }

  /**
   * Force garbage collection (if available)
   */
  static forceGC(): void {
    if ('gc' in window) {
      (window as any).gc()
    }
  }

  /**
   * Clean up event listeners and observers
   */
  static cleanup(element: HTMLElement): void {
    // Remove all event listeners
    const newElement = element.cloneNode(true)
    element.parentNode?.replaceChild(newElement, element)
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor()

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  // Setup lazy loading for images
  document.addEventListener('DOMContentLoaded', () => {
    ImageOptimizer.setupLazyLoading()
  })

  // Cleanup memory periodically
  setInterval(() => {
    const cache = new APICache()
    cache.cleanup()
  }, 300000) // Every 5 minutes
}

export default {
  PerformanceMonitor,
  BundleAnalyzer,
  ImageOptimizer,
  APICache,
  MemoryManager,
  performanceMonitor
}

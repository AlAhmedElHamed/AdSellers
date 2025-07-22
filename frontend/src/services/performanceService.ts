/**
 * Performance Optimization Service
 * Provides comprehensive performance monitoring, optimization, and enhancement features
 */

export interface PerformanceMetrics {
  id: string
  timestamp: number
  type: 'navigation' | 'resource' | 'paint' | 'layout' | 'memory' | 'network'
  name: string
  value: number
  unit: string
  url?: string
  initiator?: string
  transferSize?: number
  encodedBodySize?: number
  decodedBodySize?: number
  duration?: number
  startTime?: number
  entryType?: string
}

export interface PerformanceReport {
  id: string
  timestamp: number
  url: string
  metrics: {
    fcp: number // First Contentful Paint
    lcp: number // Largest Contentful Paint
    fid: number // First Input Delay
    cls: number // Cumulative Layout Shift
    ttfb: number // Time to First Byte
    domComplete: number
    loadComplete: number
  }
  resources: ResourceTiming[]
  vitals: WebVitals
  recommendations: PerformanceRecommendation[]
}

export interface ResourceTiming {
  name: string
  type: string
  size: number
  duration: number
  cached: boolean
  compressed: boolean
}

export interface WebVitals {
  fcp: { value: number; rating: 'good' | 'needs-improvement' | 'poor' }
  lcp: { value: number; rating: 'good' | 'needs-improvement' | 'poor' }
  fid: { value: number; rating: 'good' | 'needs-improvement' | 'poor' }
  cls: { value: number; rating: 'good' | 'needs-improvement' | 'poor' }
  ttfb: { value: number; rating: 'good' | 'needs-improvement' | 'poor' }
}

export interface PerformanceRecommendation {
  id: string
  type: 'critical' | 'warning' | 'info'
  category: 'images' | 'scripts' | 'styles' | 'fonts' | 'network' | 'rendering'
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
  effort: 'high' | 'medium' | 'low'
  savings: number // potential time savings in ms
}

export interface PerformanceConfig {
  enableAutoOptimization: boolean
  enableResourceHints: boolean
  enableImageOptimization: boolean
  enableCodeSplitting: boolean
  enableServiceWorker: boolean
  enableCompression: boolean
  cacheStrategy: 'aggressive' | 'moderate' | 'conservative'
  budgets: {
    totalSize: number // KB
    scriptSize: number // KB
    styleSize: number // KB
    imageSize: number // KB
    fontSize: number // KB
  }
}

class PerformanceService {
  private metrics: PerformanceMetrics[] = []
  private reports: PerformanceReport[] = []
  private config: PerformanceConfig
  private observer: PerformanceObserver | null = null
  private vitalsObserver: PerformanceObserver | null = null
  private isMonitoring = false

  constructor() {
    this.config = this.loadConfig()
    this.initializePerformanceMonitoring()
    this.setupResourceHints()
  }

  // Configuration Management
  private loadConfig(): PerformanceConfig {
    const saved = localStorage.getItem('performance_config')
    return saved ? JSON.parse(saved) : {
      enableAutoOptimization: true,
      enableResourceHints: true,
      enableImageOptimization: true,
      enableCodeSplitting: true,
      enableServiceWorker: true,
      enableCompression: true,
      cacheStrategy: 'moderate',
      budgets: {
        totalSize: 2048, // 2MB
        scriptSize: 512,  // 512KB
        styleSize: 256,   // 256KB
        imageSize: 1024,  // 1MB
        fontSize: 128     // 128KB
      }
    }
  }

  updateConfig(updates: Partial<PerformanceConfig>): void {
    this.config = { ...this.config, ...updates }
    localStorage.setItem('performance_config', JSON.stringify(this.config))
    
    if (updates.enableResourceHints !== undefined) {
      this.setupResourceHints()
    }
  }

  getConfig(): PerformanceConfig {
    return { ...this.config }
  }

  // Performance Monitoring
  startMonitoring(): void {
    if (this.isMonitoring || !('PerformanceObserver' in window)) return

    this.isMonitoring = true

    // Navigation and Resource Timing
    this.observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        this.processPerformanceEntry(entry)
      }
    })

    this.observer.observe({ entryTypes: ['navigation', 'resource', 'paint', 'layout-shift', 'largest-contentful-paint'] })

    // Web Vitals
    this.vitalsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        this.processVitalsEntry(entry)
      }
    })

    this.vitalsObserver.observe({ entryTypes: ['first-input'] })

    // Memory monitoring
    this.startMemoryMonitoring()

    // Generate initial report
    setTimeout(() => this.generatePerformanceReport(), 5000)
  }

  stopMonitoring(): void {
    if (!this.isMonitoring) return

    this.isMonitoring = false
    this.observer?.disconnect()
    this.vitalsObserver?.disconnect()
    this.observer = null
    this.vitalsObserver = null
  }

  private initializePerformanceMonitoring(): void {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.startMonitoring())
    } else {
      this.startMonitoring()
    }
  }

  private processPerformanceEntry(entry: PerformanceEntry): void {
    const metric: PerformanceMetrics = {
      id: this.generateId(),
      timestamp: Date.now(),
      type: this.getMetricType(entry.entryType),
      name: entry.name,
      value: entry.duration || (entry as any).value || 0,
      unit: 'ms',
      startTime: entry.startTime,
      duration: entry.duration,
      entryType: entry.entryType
    }

    // Add resource-specific data
    if (entry.entryType === 'resource') {
      const resourceEntry = entry as PerformanceResourceTiming
      metric.transferSize = resourceEntry.transferSize
      metric.encodedBodySize = resourceEntry.encodedBodySize
      metric.decodedBodySize = resourceEntry.decodedBodySize
      metric.initiator = resourceEntry.initiatorType
    }

    this.metrics.push(metric)
    this.cleanupOldMetrics()
  }

  private processVitalsEntry(entry: PerformanceEntry): void {
    const metric: PerformanceMetrics = {
      id: this.generateId(),
      timestamp: Date.now(),
      type: 'navigation',
      name: entry.entryType,
      value: (entry as any).processingStart - entry.startTime,
      unit: 'ms',
      startTime: entry.startTime,
      duration: entry.duration,
      entryType: entry.entryType
    }

    this.metrics.push(metric)
  }

  private getMetricType(entryType: string): PerformanceMetrics['type'] {
    switch (entryType) {
      case 'navigation': return 'navigation'
      case 'resource': return 'resource'
      case 'paint':
      case 'largest-contentful-paint': return 'paint'
      case 'layout-shift': return 'layout'
      default: return 'navigation'
    }
  }

  private startMemoryMonitoring(): void {
    const checkMemory = () => {
      if ('memory' in performance) {
        const memory = (performance as any).memory
        const metric: PerformanceMetrics = {
          id: this.generateId(),
          timestamp: Date.now(),
          type: 'memory',
          name: 'heap-used',
          value: memory.usedJSHeapSize,
          unit: 'bytes'
        }
        this.metrics.push(metric)
      }
    }

    checkMemory()
    setInterval(checkMemory, 30000) // Every 30 seconds
  }

  // Performance Analysis
  generatePerformanceReport(): PerformanceReport {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
    const paints = performance.getEntriesByType('paint')
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]

    const fcp = paints.find(p => p.name === 'first-contentful-paint')?.startTime || 0
    const lcp = this.getLargestContentfulPaint()
    const fid = this.getFirstInputDelay()
    const cls = this.getCumulativeLayoutShift()
    const ttfb = navigation?.responseStart - navigation?.requestStart || 0

    const report: PerformanceReport = {
      id: this.generateId(),
      timestamp: Date.now(),
      url: window.location.href,
      metrics: {
        fcp,
        lcp,
        fid,
        cls,
        ttfb,
        domComplete: navigation?.domComplete || 0,
        loadComplete: navigation?.loadEventEnd || 0
      },
      resources: this.analyzeResources(resources),
      vitals: this.calculateWebVitals({ fcp, lcp, fid, cls, ttfb }),
      recommendations: this.generateRecommendations(resources, { fcp, lcp, fid, cls, ttfb })
    }

    this.reports.push(report)
    this.cleanupOldReports()

    return report
  }

  private getLargestContentfulPaint(): number {
    const lcpEntries = this.metrics.filter(m => m.name === 'largest-contentful-paint')
    return lcpEntries.length > 0 ? Math.max(...lcpEntries.map(e => e.value)) : 0
  }

  private getFirstInputDelay(): number {
    const fidEntries = this.metrics.filter(m => m.entryType === 'first-input')
    return fidEntries.length > 0 ? fidEntries[0].value : 0
  }

  private getCumulativeLayoutShift(): number {
    const clsEntries = this.metrics.filter(m => m.entryType === 'layout-shift')
    return clsEntries.reduce((sum, entry) => sum + entry.value, 0)
  }

  private analyzeResources(resources: PerformanceResourceTiming[]): ResourceTiming[] {
    return resources.map(resource => ({
      name: resource.name,
      type: this.getResourceType(resource.name),
      size: resource.transferSize || 0,
      duration: resource.duration,
      cached: resource.transferSize === 0 && resource.decodedBodySize > 0,
      compressed: (resource.encodedBodySize || 0) < (resource.decodedBodySize || 0)
    }))
  }

  private getResourceType(url: string): string {
    const extension = url.split('.').pop()?.toLowerCase()
    switch (extension) {
      case 'js': return 'script'
      case 'css': return 'stylesheet'
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'gif':
      case 'webp':
      case 'svg': return 'image'
      case 'woff':
      case 'woff2':
      case 'ttf':
      case 'otf': return 'font'
      default: return 'other'
    }
  }

  private calculateWebVitals(metrics: any): WebVitals {
    return {
      fcp: { value: metrics.fcp, rating: this.rateMetric('fcp', metrics.fcp) },
      lcp: { value: metrics.lcp, rating: this.rateMetric('lcp', metrics.lcp) },
      fid: { value: metrics.fid, rating: this.rateMetric('fid', metrics.fid) },
      cls: { value: metrics.cls, rating: this.rateMetric('cls', metrics.cls) },
      ttfb: { value: metrics.ttfb, rating: this.rateMetric('ttfb', metrics.ttfb) }
    }
  }

  private rateMetric(metric: string, value: number): 'good' | 'needs-improvement' | 'poor' {
    const thresholds = {
      fcp: { good: 1800, poor: 3000 },
      lcp: { good: 2500, poor: 4000 },
      fid: { good: 100, poor: 300 },
      cls: { good: 0.1, poor: 0.25 },
      ttfb: { good: 800, poor: 1800 }
    }

    const threshold = thresholds[metric as keyof typeof thresholds]
    if (!threshold) return 'good'

    if (value <= threshold.good) return 'good'
    if (value <= threshold.poor) return 'needs-improvement'
    return 'poor'
  }

  private generateRecommendations(resources: PerformanceResourceTiming[], metrics: any): PerformanceRecommendation[] {
    const recommendations: PerformanceRecommendation[] = []

    // Large resource recommendations
    const largeResources = resources.filter(r => (r.transferSize || 0) > 100000) // > 100KB
    if (largeResources.length > 0) {
      recommendations.push({
        id: this.generateId(),
        type: 'warning',
        category: 'network',
        title: 'Large Resources Detected',
        description: `${largeResources.length} resources are larger than 100KB`,
        impact: 'high',
        effort: 'medium',
        savings: largeResources.reduce((sum, r) => sum + (r.transferSize || 0), 0) * 0.3
      })
    }

    // Uncompressed resources
    const uncompressed = resources.filter(r => 
      (r.transferSize || 0) > 10000 && 
      (r.encodedBodySize || 0) >= (r.decodedBodySize || 0)
    )
    if (uncompressed.length > 0) {
      recommendations.push({
        id: this.generateId(),
        type: 'warning',
        category: 'network',
        title: 'Enable Compression',
        description: `${uncompressed.length} resources could benefit from compression`,
        impact: 'medium',
        effort: 'low',
        savings: uncompressed.reduce((sum, r) => sum + (r.transferSize || 0), 0) * 0.6
      })
    }

    // Poor Core Web Vitals
    if (metrics.lcp > 2500) {
      recommendations.push({
        id: this.generateId(),
        type: 'critical',
        category: 'rendering',
        title: 'Improve Largest Contentful Paint',
        description: 'LCP is slower than recommended (>2.5s)',
        impact: 'high',
        effort: 'high',
        savings: metrics.lcp - 2500
      })
    }

    if (metrics.fid > 100) {
      recommendations.push({
        id: this.generateId(),
        type: 'warning',
        category: 'scripts',
        title: 'Reduce First Input Delay',
        description: 'FID is slower than recommended (>100ms)',
        impact: 'medium',
        effort: 'medium',
        savings: metrics.fid - 100
      })
    }

    if (metrics.cls > 0.1) {
      recommendations.push({
        id: this.generateId(),
        type: 'warning',
        category: 'rendering',
        title: 'Reduce Layout Shifts',
        description: 'CLS is higher than recommended (>0.1)',
        impact: 'medium',
        effort: 'medium',
        savings: 0
      })
    }

    return recommendations
  }

  // Performance Optimization
  async optimizeImages(): Promise<void> {
    if (!this.config.enableImageOptimization) return

    const images = document.querySelectorAll('img[src]')
    images.forEach(img => {
      const image = img as HTMLImageElement
      
      // Add loading="lazy" for off-screen images
      if (!image.loading && this.isElementBelowFold(image)) {
        image.loading = 'lazy'
      }

      // Add decoding="async" for better performance
      if (!image.decoding) {
        image.decoding = 'async'
      }
    })
  }

  setupResourceHints(): void {
    if (!this.config.enableResourceHints) return

    // DNS prefetch for external domains
    const externalDomains = this.getExternalDomains()
    externalDomains.forEach(domain => {
      this.addResourceHint('dns-prefetch', `//${domain}`)
    })

    // Preconnect to critical origins
    const criticalOrigins = ['fonts.googleapis.com', 'fonts.gstatic.com']
    criticalOrigins.forEach(origin => {
      this.addResourceHint('preconnect', `https://${origin}`, true)
    })
  }

  private addResourceHint(rel: string, href: string, crossorigin = false): void {
    const existing = document.querySelector(`link[rel="${rel}"][href="${href}"]`)
    if (existing) return

    const link = document.createElement('link')
    link.rel = rel
    link.href = href
    if (crossorigin) link.crossOrigin = 'anonymous'
    
    document.head.appendChild(link)
  }

  private getExternalDomains(): string[] {
    const domains = new Set<string>()
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
    
    resources.forEach(resource => {
      try {
        const url = new URL(resource.name)
        if (url.hostname !== window.location.hostname) {
          domains.add(url.hostname)
        }
      } catch (e) {
        // Invalid URL, skip
      }
    })

    return Array.from(domains)
  }

  private isElementBelowFold(element: HTMLElement): boolean {
    const rect = element.getBoundingClientRect()
    return rect.top > window.innerHeight
  }

  // Service Worker Management
  async registerServiceWorker(): Promise<void> {
    if (!this.config.enableServiceWorker || !('serviceWorker' in navigator)) return

    try {
      const registration = await navigator.serviceWorker.register('/sw.js')
      console.log('Service Worker registered:', registration)
    } catch (error) {
      console.error('Service Worker registration failed:', error)
    }
  }

  // Data Management
  getMetrics(limit = 100): PerformanceMetrics[] {
    return this.metrics.slice(-limit)
  }

  getReports(limit = 10): PerformanceReport[] {
    return this.reports.slice(-limit)
  }

  getLatestReport(): PerformanceReport | null {
    return this.reports.length > 0 ? this.reports[this.reports.length - 1] : null
  }

  clearMetrics(): void {
    this.metrics = []
    this.reports = []
  }

  private cleanupOldMetrics(): void {
    const maxAge = 24 * 60 * 60 * 1000 // 24 hours
    const cutoff = Date.now() - maxAge
    this.metrics = this.metrics.filter(m => m.timestamp > cutoff)
  }

  private cleanupOldReports(): void {
    const maxReports = 50
    if (this.reports.length > maxReports) {
      this.reports = this.reports.slice(-maxReports)
    }
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9)
  }

  // Performance Budget Monitoring
  checkPerformanceBudgets(): { passed: boolean; violations: string[] } {
    const violations: string[] = []
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
    
    const sizes = {
      total: 0,
      script: 0,
      style: 0,
      image: 0,
      font: 0
    }

    resources.forEach(resource => {
      const size = (resource.transferSize || 0) / 1024 // Convert to KB
      const type = this.getResourceType(resource.name)
      
      sizes.total += size
      
      switch (type) {
        case 'script': sizes.script += size; break
        case 'stylesheet': sizes.style += size; break
        case 'image': sizes.image += size; break
        case 'font': sizes.font += size; break
      }
    })

    if (sizes.total > this.config.budgets.totalSize) {
      violations.push(`Total size (${sizes.total.toFixed(0)}KB) exceeds budget (${this.config.budgets.totalSize}KB)`)
    }

    if (sizes.script > this.config.budgets.scriptSize) {
      violations.push(`Script size (${sizes.script.toFixed(0)}KB) exceeds budget (${this.config.budgets.scriptSize}KB)`)
    }

    if (sizes.style > this.config.budgets.styleSize) {
      violations.push(`Style size (${sizes.style.toFixed(0)}KB) exceeds budget (${this.config.budgets.styleSize}KB)`)
    }

    if (sizes.image > this.config.budgets.imageSize) {
      violations.push(`Image size (${sizes.image.toFixed(0)}KB) exceeds budget (${this.config.budgets.imageSize}KB)`)
    }

    if (sizes.font > this.config.budgets.fontSize) {
      violations.push(`Font size (${sizes.font.toFixed(0)}KB) exceeds budget (${this.config.budgets.fontSize}KB)`)
    }

    return {
      passed: violations.length === 0,
      violations
    }
  }
}

// Export singleton instance
export const performanceService = new PerformanceService()
export default performanceService

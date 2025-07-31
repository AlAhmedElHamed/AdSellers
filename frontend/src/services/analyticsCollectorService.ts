import { ref, computed } from 'vue'
import { useApi } from '@/plugins/api'
import { useAuth } from '@/stores/auth'
import { useNotification } from '@/stores/notifications'

// Types
export interface AnalyticsEvent {
  id?: string
  eventType: string
  category: string
  action: string
  label?: string
  value?: number
  properties: Record<string, any>
  userId?: string
  sessionId: string
  timestamp: Date
  url?: string
  userAgent?: string
  ipAddress?: string
  referrer?: string
  deviceInfo?: DeviceInfo
  geoLocation?: GeoLocation
}

export interface DeviceInfo {
  type: 'desktop' | 'mobile' | 'tablet'
  os: string
  browser: string
  screenResolution: string
  language: string
  timezone: string
}

export interface GeoLocation {
  country: string
  region: string
  city: string
  latitude?: number
  longitude?: number
}

export interface PageView {
  id?: string
  url: string
  title: string
  referrer?: string
  userId?: string
  sessionId: string
  timestamp: Date
  timeOnPage?: number
  scrollDepth?: number
  exitPage?: boolean
}

export interface UserInteraction {
  id?: string
  type: 'click' | 'scroll' | 'form_submit' | 'download' | 'video_play' | 'search'
  element: string
  elementId?: string
  elementClass?: string
  elementText?: string
  position?: { x: number; y: number }
  userId?: string
  sessionId: string
  timestamp: Date
  pageUrl: string
  additionalData?: Record<string, any>
}

export interface ConversionEvent {
  id?: string
  type: 'signup' | 'purchase' | 'subscription' | 'lead_capture' | 'campaign_click' | 'form_completion'
  value?: number
  currency?: string
  campaignId?: string
  leadId?: string
  userId?: string
  sessionId: string
  timestamp: Date
  properties: Record<string, any>
  funnel?: string
  step?: number
}

export interface PerformanceMetric {
  id?: string
  type: 'page_load' | 'api_response' | 'user_action' | 'error'
  metric: string
  value: number
  unit: string
  url?: string
  userId?: string
  sessionId: string
  timestamp: Date
  additionalData?: Record<string, any>
}

export interface ErrorEvent {
  id?: string
  type: 'javascript' | 'network' | 'validation' | 'api' | 'authentication'
  message: string
  stack?: string
  url?: string
  lineNumber?: number
  columnNumber?: number
  userId?: string
  sessionId: string
  timestamp: Date
  severity: 'low' | 'medium' | 'high' | 'critical'
  resolved?: boolean
}

export interface SessionInfo {
  sessionId: string
  userId?: string
  startTime: Date
  endTime?: Date
  duration?: number
  pageViews: number
  interactions: number
  conversions: number
  referrer?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  deviceInfo: DeviceInfo
  geoLocation?: GeoLocation
}

export interface AnalyticsConfig {
  enabled: boolean
  trackPageViews: boolean
  trackUserInteractions: boolean
  trackConversions: boolean
  trackPerformance: boolean
  trackErrors: boolean
  batchSize: number
  flushInterval: number
  retryAttempts: number
  anonymizeIp: boolean
  respectDoNotTrack: boolean
  cookieConsent: boolean
}

class AnalyticsCollectorService {
  private api = useApi()
  private auth = useAuth()
  private notifications = useNotification()
  
  private eventQueue: AnalyticsEvent[] = []
  private pageViewQueue: PageView[] = []
  private interactionQueue: UserInteraction[] = []
  private conversionQueue: ConversionEvent[] = []
  private performanceQueue: PerformanceMetric[] = []
  private errorQueue: ErrorEvent[] = []
  
  private sessionId: string = ''
  private sessionInfo: SessionInfo | null = null
  private config: AnalyticsConfig = {
    enabled: true,
    trackPageViews: true,
    trackUserInteractions: true,
    trackConversions: true,
    trackPerformance: true,
    trackErrors: true,
    batchSize: 50,
    flushInterval: 30000, // 30 seconds
    retryAttempts: 3,
    anonymizeIp: true,
    respectDoNotTrack: true,
    cookieConsent: true
  }
  
  private flushTimer: NodeJS.Timeout | null = null
  private isInitialized = false

  constructor() {
    this.initializeSession()
    this.setupEventListeners()
    this.startFlushTimer()
  }

  // Initialization
  async initialize(customConfig?: Partial<AnalyticsConfig>) {
    try {
      if (customConfig) {
        this.config = { ...this.config, ...customConfig }
      }

      // Check for Do Not Track
      if (this.config.respectDoNotTrack && navigator.doNotTrack === '1') {
        this.config.enabled = false
        return
      }

      // Initialize session
      this.initializeSession()
      
      // Load configuration from server
      await this.loadServerConfig()
      
      this.isInitialized = true
    } catch (error) {
      console.error('Failed to initialize analytics collector:', error)
    }
  }

  private async loadServerConfig() {
    try {
      const serverConfig = await this.api.get<AnalyticsConfig>('/analytics/config')
      this.config = { ...this.config, ...serverConfig }
    } catch (error) {
      console.warn('Failed to load server analytics config, using defaults')
    }
  }

  private initializeSession() {
    this.sessionId = this.generateSessionId()
    this.sessionInfo = {
      sessionId: this.sessionId,
      userId: this.auth.user?.id,
      startTime: new Date(),
      pageViews: 0,
      interactions: 0,
      conversions: 0,
      referrer: document.referrer,
      deviceInfo: this.getDeviceInfo(),
      geoLocation: undefined // Will be populated by server
    }

    // Extract UTM parameters
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get('utm_source')) this.sessionInfo.utmSource = urlParams.get('utm_source')!
    if (urlParams.get('utm_medium')) this.sessionInfo.utmMedium = urlParams.get('utm_medium')!
    if (urlParams.get('utm_campaign')) this.sessionInfo.utmCampaign = urlParams.get('utm_campaign')!
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private getDeviceInfo(): DeviceInfo {
    const ua = navigator.userAgent
    return {
      type: this.getDeviceType(),
      os: this.getOperatingSystem(ua),
      browser: this.getBrowser(ua),
      screenResolution: `${screen.width}x${screen.height}`,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    }
  }

  private getDeviceType(): 'desktop' | 'mobile' | 'tablet' {
    const ua = navigator.userAgent
    if (/tablet|ipad|playbook|silk/i.test(ua)) return 'tablet'
    if (/mobile|iphone|ipod|android|blackberry|opera|mini|windows\sce|palm|smartphone|iemobile/i.test(ua)) return 'mobile'
    return 'desktop'
  }

  private getOperatingSystem(ua: string): string {
    if (ua.includes('Windows')) return 'Windows'
    if (ua.includes('Mac')) return 'macOS'
    if (ua.includes('Linux')) return 'Linux'
    if (ua.includes('Android')) return 'Android'
    if (ua.includes('iOS')) return 'iOS'
    return 'Unknown'
  }

  private getBrowser(ua: string): string {
    if (ua.includes('Chrome')) return 'Chrome'
    if (ua.includes('Firefox')) return 'Firefox'
    if (ua.includes('Safari')) return 'Safari'
    if (ua.includes('Edge')) return 'Edge'
    if (ua.includes('Opera')) return 'Opera'
    return 'Unknown'
  }

  // Event Tracking Methods
  trackEvent(eventType: string, category: string, action: string, label?: string, value?: number, properties: Record<string, any> = {}) {
    if (!this.config.enabled || !this.isInitialized) return

    const event: AnalyticsEvent = {
      eventType,
      category,
      action,
      label,
      value,
      properties,
      userId: this.auth.user?.id,
      sessionId: this.sessionId,
      timestamp: new Date(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      referrer: document.referrer
    }

    this.eventQueue.push(event)
    this.checkFlushThreshold()
  }

  trackPageView(url?: string, title?: string) {
    if (!this.config.enabled || !this.config.trackPageViews) return

    const pageView: PageView = {
      url: url || window.location.href,
      title: title || document.title,
      referrer: document.referrer,
      userId: this.auth.user?.id,
      sessionId: this.sessionId,
      timestamp: new Date()
    }

    this.pageViewQueue.push(pageView)
    
    if (this.sessionInfo) {
      this.sessionInfo.pageViews++
    }

    this.checkFlushThreshold()
  }

  trackUserInteraction(type: UserInteraction['type'], element: string, additionalData: Record<string, any> = {}) {
    if (!this.config.enabled || !this.config.trackUserInteractions) return

    const interaction: UserInteraction = {
      type,
      element,
      elementId: additionalData.elementId,
      elementClass: additionalData.elementClass,
      elementText: additionalData.elementText,
      position: additionalData.position,
      userId: this.auth.user?.id,
      sessionId: this.sessionId,
      timestamp: new Date(),
      pageUrl: window.location.href,
      additionalData
    }

    this.interactionQueue.push(interaction)
    
    if (this.sessionInfo) {
      this.sessionInfo.interactions++
    }

    this.checkFlushThreshold()
  }

  trackConversion(type: ConversionEvent['type'], value?: number, currency?: string, properties: Record<string, any> = {}) {
    if (!this.config.enabled || !this.config.trackConversions) return

    const conversion: ConversionEvent = {
      type,
      value,
      currency,
      campaignId: properties.campaignId,
      leadId: properties.leadId,
      userId: this.auth.user?.id,
      sessionId: this.sessionId,
      timestamp: new Date(),
      properties,
      funnel: properties.funnel,
      step: properties.step
    }

    this.conversionQueue.push(conversion)
    
    if (this.sessionInfo) {
      this.sessionInfo.conversions++
    }

    this.checkFlushThreshold()
  }

  trackPerformance(type: PerformanceMetric['type'], metric: string, value: number, unit: string, additionalData: Record<string, any> = {}) {
    if (!this.config.enabled || !this.config.trackPerformance) return

    const performance: PerformanceMetric = {
      type,
      metric,
      value,
      unit,
      url: window.location.href,
      userId: this.auth.user?.id,
      sessionId: this.sessionId,
      timestamp: new Date(),
      additionalData
    }

    this.performanceQueue.push(performance)
    this.checkFlushThreshold()
  }

  trackError(type: ErrorEvent['type'], message: string, severity: ErrorEvent['severity'] = 'medium', additionalData: Record<string, any> = {}) {
    if (!this.config.enabled || !this.config.trackErrors) return

    const error: ErrorEvent = {
      type,
      message,
      stack: additionalData.stack,
      url: window.location.href,
      lineNumber: additionalData.lineNumber,
      columnNumber: additionalData.columnNumber,
      userId: this.auth.user?.id,
      sessionId: this.sessionId,
      timestamp: new Date(),
      severity,
      resolved: false
    }

    this.errorQueue.push(error)
    this.checkFlushThreshold()
  }

  // Specialized tracking methods
  trackCampaignClick(campaignId: string, adId?: string, placement?: string) {
    this.trackEvent('campaign', 'engagement', 'click', campaignId, undefined, {
      campaignId,
      adId,
      placement
    })
  }

  trackFormSubmission(formId: string, formType: string, success: boolean, errors?: string[]) {
    this.trackEvent('form', 'submission', success ? 'success' : 'error', formId, undefined, {
      formId,
      formType,
      success,
      errors
    })
  }

  trackSearchQuery(query: string, results: number, category?: string) {
    this.trackEvent('search', 'query', 'search', query, results, {
      query,
      results,
      category
    })
  }

  trackVideoInteraction(videoId: string, action: 'play' | 'pause' | 'complete' | 'skip', position?: number) {
    this.trackEvent('video', 'interaction', action, videoId, position, {
      videoId,
      position
    })
  }

  trackDownload(fileName: string, fileType: string, fileSize?: number) {
    this.trackEvent('download', 'file', 'download', fileName, fileSize, {
      fileName,
      fileType,
      fileSize
    })
  }

  // Event Listeners Setup
  private setupEventListeners() {
    // Page visibility change
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.flush()
      }
    })

    // Before unload
    window.addEventListener('beforeunload', () => {
      this.endSession()
      this.flush()
    })

    // Error tracking
    window.addEventListener('error', (event) => {
      this.trackError('javascript', event.message, 'high', {
        stack: event.error?.stack,
        lineNumber: event.lineno,
        columnNumber: event.colno,
        filename: event.filename
      })
    })

    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.trackError('javascript', `Unhandled promise rejection: ${event.reason}`, 'high', {
        reason: event.reason
      })
    })

    // Performance tracking
    if ('performance' in window) {
      window.addEventListener('load', () => {
        setTimeout(() => {
          const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
          if (perfData) {
            this.trackPerformance('page_load', 'dom_content_loaded', perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart, 'ms')
            this.trackPerformance('page_load', 'load_complete', perfData.loadEventEnd - perfData.loadEventStart, 'ms')
            this.trackPerformance('page_load', 'total_load_time', perfData.loadEventEnd - perfData.fetchStart, 'ms')
          }
        }, 0)
      })
    }
  }

  // Data Flushing
  private checkFlushThreshold() {
    const totalEvents = this.eventQueue.length + this.pageViewQueue.length + 
                       this.interactionQueue.length + this.conversionQueue.length + 
                       this.performanceQueue.length + this.errorQueue.length

    if (totalEvents >= this.config.batchSize) {
      this.flush()
    }
  }

  private startFlushTimer() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer)
    }

    this.flushTimer = setInterval(() => {
      this.flush()
    }, this.config.flushInterval)
  }

  async flush() {
    if (!this.config.enabled) return

    const batchData = {
      events: [...this.eventQueue],
      pageViews: [...this.pageViewQueue],
      interactions: [...this.interactionQueue],
      conversions: [...this.conversionQueue],
      performance: [...this.performanceQueue],
      errors: [...this.errorQueue],
      session: this.sessionInfo
    }

    // Clear queues
    this.eventQueue = []
    this.pageViewQueue = []
    this.interactionQueue = []
    this.conversionQueue = []
    this.performanceQueue = []
    this.errorQueue = []

    if (this.hasData(batchData)) {
      await this.sendBatch(batchData)
    }
  }

  private hasData(batchData: any): boolean {
    return batchData.events.length > 0 || 
           batchData.pageViews.length > 0 || 
           batchData.interactions.length > 0 || 
           batchData.conversions.length > 0 || 
           batchData.performance.length > 0 || 
           batchData.errors.length > 0
  }

  private async sendBatch(batchData: any, attempt: number = 1) {
    try {
      await this.api.post('/analytics/batch', batchData)
    } catch (error) {
      console.error('Failed to send analytics batch:', error)
      
      if (attempt < this.config.retryAttempts) {
        setTimeout(() => {
          this.sendBatch(batchData, attempt + 1)
        }, Math.pow(2, attempt) * 1000) // Exponential backoff
      }
    }
  }

  // Session Management
  private endSession() {
    if (this.sessionInfo) {
      this.sessionInfo.endTime = new Date()
      this.sessionInfo.duration = this.sessionInfo.endTime.getTime() - this.sessionInfo.startTime.getTime()
    }
  }

  // Configuration
  updateConfig(newConfig: Partial<AnalyticsConfig>) {
    this.config = { ...this.config, ...newConfig }
    
    if (this.flushTimer) {
      clearInterval(this.flushTimer)
      this.startFlushTimer()
    }
  }

  getConfig(): AnalyticsConfig {
    return { ...this.config }
  }

  // Utility methods
  getSessionId(): string {
    return this.sessionId
  }

  getSessionInfo(): SessionInfo | null {
    return this.sessionInfo
  }

  isEnabled(): boolean {
    return this.config.enabled && this.isInitialized
  }

  // Cleanup
  destroy() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer)
    }
    
    this.flush()
    this.endSession()
  }
}

// Singleton instance
let analyticsCollectorInstance: AnalyticsCollectorService | null = null

export const useAnalyticsCollector = () => {
  if (!analyticsCollectorInstance) {
    analyticsCollectorInstance = new AnalyticsCollectorService()
  }

  const analyticsCollector = analyticsCollectorInstance

  // Reactive state
  const isEnabled = computed(() => analyticsCollector.isEnabled())
  const sessionId = computed(() => analyticsCollector.getSessionId())
  const config = computed(() => analyticsCollector.getConfig())

  return {
    analyticsCollector,
    isEnabled,
    sessionId,
    config,
    
    // Methods
    initialize: analyticsCollector.initialize.bind(analyticsCollector),
    trackEvent: analyticsCollector.trackEvent.bind(analyticsCollector),
    trackPageView: analyticsCollector.trackPageView.bind(analyticsCollector),
    trackUserInteraction: analyticsCollector.trackUserInteraction.bind(analyticsCollector),
    trackConversion: analyticsCollector.trackConversion.bind(analyticsCollector),
    trackPerformance: analyticsCollector.trackPerformance.bind(analyticsCollector),
    trackError: analyticsCollector.trackError.bind(analyticsCollector),
    trackCampaignClick: analyticsCollector.trackCampaignClick.bind(analyticsCollector),
    trackFormSubmission: analyticsCollector.trackFormSubmission.bind(analyticsCollector),
    trackSearchQuery: analyticsCollector.trackSearchQuery.bind(analyticsCollector),
    trackVideoInteraction: analyticsCollector.trackVideoInteraction.bind(analyticsCollector),
    trackDownload: analyticsCollector.trackDownload.bind(analyticsCollector),
    flush: analyticsCollector.flush.bind(analyticsCollector),
    updateConfig: analyticsCollector.updateConfig.bind(analyticsCollector),
    destroy: analyticsCollector.destroy.bind(analyticsCollector)
  }
}

export default AnalyticsCollectorService



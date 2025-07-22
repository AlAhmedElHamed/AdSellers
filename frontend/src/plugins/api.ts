import type { App } from 'vue'
import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { cacheManager, CacheKeys, CacheTags, CacheTTL, type CacheOptions } from '@/utils/cache'

// API configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Add request timestamp for debugging
    ;(config as any).metadata = { startTime: new Date() }

    // Log request in development
    if (import.meta.env.DEV) {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, config.data)
    }

    return config
  },
  (error) => {
    console.error('API Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Calculate request duration
    const duration = new Date().getTime() - (response.config as any).metadata?.startTime?.getTime()
    
    // Log response in development
    if (import.meta.env.DEV) {
      console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url} (${duration}ms)`, response.data)
    }

    return response
  },
  async (error) => {
    const originalRequest = error.config
    const notificationStore = useNotificationStore()

    // Log error in development
    if (import.meta.env.DEV) {
      console.error(`❌ API Error: ${originalRequest?.method?.toUpperCase()} ${originalRequest?.url}`, error.response?.data || error.message)
    }

    // Handle 401 Unauthorized - Token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const authStore = useAuthStore()
        const refreshed = await authStore.refreshAccessToken()
        
        if (refreshed) {
          // Retry original request with new token
          const token = localStorage.getItem('accessToken')
          originalRequest.headers.Authorization = `Bearer ${token}`
          return apiClient(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        const authStore = useAuthStore()
        await authStore.logout()
        return Promise.reject(refreshError)
      }
    }

    // Handle common HTTP errors
    switch (error.response?.status) {
      case 400:
        notificationStore.error('Bad Request', 'Invalid request data')
        break
      case 403:
        notificationStore.forbiddenError()
        break
      case 404:
        notificationStore.error('Not Found', 'The requested resource was not found')
        break
      case 422:
        // Validation errors are handled by individual components
        break
      case 429:
        notificationStore.error('Too Many Requests', 'Please slow down and try again later')
        break
      case 500:
        notificationStore.error('Server Error', 'An internal server error occurred')
        break
      case 503:
        notificationStore.error('Service Unavailable', 'The service is temporarily unavailable')
        break
      default:
        if (!error.response) {
          notificationStore.networkError()
        }
    }

    return Promise.reject(error)
  }
)

// API service class
class ApiService {
  private client: AxiosInstance

  constructor(client: AxiosInstance) {
    this.client = client
  }

  // GET request
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config)
    return response.data
  }

  // POST request
  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config)
    return response.data
  }

  // PUT request
  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, config)
    return response.data
  }

  // PATCH request
  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.patch<T>(url, data, config)
    return response.data
  }

  // DELETE request
  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config)
    return response.data
  }

  // Upload file
  async upload<T = any>(url: string, file: File, onProgress?: (progress: number) => void): Promise<T> {
    const formData = new FormData()
    formData.append('file', file)

    const config: AxiosRequestConfig = {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }

    if (onProgress) {
      config.onUploadProgress = (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1))
        onProgress(progress)
      }
    }

    const response = await this.client.post<T>(url, formData, config)
    return response.data
  }

  // Download file
  async download(url: string, filename?: string): Promise<void> {
    const response = await this.client.get(url, {
      responseType: 'blob'
    })

    const blob = new Blob([response.data])
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = filename || 'download'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(downloadUrl)
  }

  // Get request with loading state
  async getWithLoading<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const notificationStore = useNotificationStore()
    
    try {
      return await this.get<T>(url, config)
    } catch (error) {
      notificationStore.handleApiError(error)
      throw error
    }
  }

  // Post request with loading state
  async postWithLoading<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const notificationStore = useNotificationStore()
    
    try {
      return await this.post<T>(url, data, config)
    } catch (error) {
      notificationStore.handleApiError(error)
      throw error
    }
  }

  // Cached GET request
  async getCached<T = any>(
    url: string, 
    cacheKey: string, 
    options: CacheOptions & AxiosRequestConfig = {}
  ): Promise<T> {
    const { ttl = CacheTTL.MEDIUM, persist = false, tags = [], ...axiosConfig } = options
    
    return await cacheManager.getOrSet(
      cacheKey,
      () => this.get<T>(url, axiosConfig),
      { ttl, persist, tags }
    )
  }

  // Cached GET with automatic key generation
  async getWithCache<T = any>(
    url: string,
    options: CacheOptions & AxiosRequestConfig & { keyPrefix?: string } = {}
  ): Promise<T> {
    const { keyPrefix = 'api', ttl = CacheTTL.MEDIUM, ...restOptions } = options
    const cacheKey = `${keyPrefix}:${url.replace(/[^a-zA-Z0-9]/g, '_')}`
    
    return this.getCached<T>(url, cacheKey, { ttl, ...restOptions })
  }

  // Invalidate cache by tags
  invalidateCache(tags: string[]): number {
    return cacheManager.invalidateByTags(tags)
  }

  // Invalidate cache by URL pattern
  invalidateCacheByPattern(pattern: RegExp): number {
    return cacheManager.invalidateByPattern(pattern)
  }

  // Clear specific cache key
  clearCache(key: string): boolean {
    return cacheManager.delete(key)
  }

  // Get cache statistics
  getCacheStats() {
    return cacheManager.getStats()
  }

  // Optimized methods for common operations
  
  // Get user data with caching
  async getUserData<T = any>(userId: string, options: CacheOptions = {}): Promise<T> {
    return this.getCached<T>(
      `/users/${userId}`,
      CacheKeys.user(userId),
      { ttl: CacheTTL.LONG, tags: [CacheTags.USER], ...options }
    )
  }

  // Get team data with caching
  async getTeamData<T = any>(teamId: string, options: CacheOptions = {}): Promise<T> {
    return this.getCached<T>(
      `/teams/${teamId}`,
      CacheKeys.team(teamId),
      { ttl: CacheTTL.LONG, tags: [CacheTags.TEAM], ...options }
    )
  }

  // Get campaigns with caching
  async getCampaigns<T = any>(teamId: string, options: CacheOptions = {}): Promise<T> {
    return this.getCached<T>(
      `/teams/${teamId}/campaigns`,
      CacheKeys.campaigns(teamId),
      { ttl: CacheTTL.MEDIUM, tags: [CacheTags.CAMPAIGN], ...options }
    )
  }

  // Get leads with caching
  async getLeads<T = any>(teamId: string, filters?: any, options: CacheOptions = {}): Promise<T> {
    const filterKey = filters ? JSON.stringify(filters) : ''
    return this.getCached<T>(
      `/teams/${teamId}/leads${filters ? '?' + new URLSearchParams(filters).toString() : ''}`,
      CacheKeys.leads(teamId, filterKey),
      { ttl: CacheTTL.SHORT, tags: [CacheTags.LEAD], ...options }
    )
  }

  // Get analytics with caching
  async getAnalytics<T = any>(
    type: string, 
    period: string, 
    teamId: string, 
    options: CacheOptions = {}
  ): Promise<T> {
    return this.getCached<T>(
      `/analytics/${type}?period=${period}&teamId=${teamId}`,
      CacheKeys.analytics(type, period, teamId),
      { ttl: CacheTTL.MEDIUM, tags: [CacheTags.ANALYTICS], ...options }
    )
  }

  // Batch operations with cache invalidation
  async createCampaign<T = any>(teamId: string, data: any): Promise<T> {
    const result = await this.post<T>(`/teams/${teamId}/campaigns`, data)
    
    // Invalidate related caches
    this.invalidateCache([CacheTags.CAMPAIGN])
    this.clearCache(CacheKeys.campaigns(teamId))
    
    return result
  }

  async updateCampaign<T = any>(campaignId: string, data: any): Promise<T> {
    const result = await this.put<T>(`/campaigns/${campaignId}`, data)
    
    // Invalidate related caches
    this.invalidateCache([CacheTags.CAMPAIGN])
    this.clearCache(CacheKeys.campaign(campaignId))
    
    return result
  }

  async deleteCampaign<T = any>(campaignId: string, teamId: string): Promise<T> {
    const result = await this.delete<T>(`/campaigns/${campaignId}`)
    
    // Invalidate related caches
    this.invalidateCache([CacheTags.CAMPAIGN])
    this.clearCache(CacheKeys.campaign(campaignId))
    this.clearCache(CacheKeys.campaigns(teamId))
    
    return result
  }

  // Lead operations with cache invalidation
  async createLead<T = any>(teamId: string, data: any): Promise<T> {
    const result = await this.post<T>(`/teams/${teamId}/leads`, data)
    
    // Invalidate related caches
    this.invalidateCache([CacheTags.LEAD])
    this.invalidateCacheByPattern(new RegExp(`leads:${teamId}`))
    
    return result
  }

  async updateLead<T = any>(leadId: string, data: any): Promise<T> {
    const result = await this.put<T>(`/leads/${leadId}`, data)
    
    // Invalidate related caches
    this.invalidateCache([CacheTags.LEAD])
    this.clearCache(CacheKeys.lead(leadId))
    
    return result
  }
}

// Create API service instance
const apiService = new ApiService(apiClient)

// API plugin
export const apiPlugin = {
  install(app: App) {
    // Make API service available globally
    app.config.globalProperties.$api = apiService
    app.config.globalProperties.$http = apiClient
    
    // Provide API service
    app.provide('apiService', apiService)
    app.provide('httpClient', apiClient)
  }
}

// Composable for API usage
export function useApi() {
  return {
    api: apiService,
    http: apiClient,
    
    // Convenience methods
    get: apiService.get.bind(apiService),
    post: apiService.post.bind(apiService),
    put: apiService.put.bind(apiService),
    patch: apiService.patch.bind(apiService),
    delete: apiService.delete.bind(apiService),
    upload: apiService.upload.bind(apiService),
    download: apiService.download.bind(apiService)
  }
}

// Export API service and client
export { apiService, apiClient }
export default apiService

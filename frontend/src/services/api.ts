import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import type { UserRole } from '@/types/auth'
import { USER_ROLES, hasPermission } from '@/types/roles'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

// Role-based endpoint access control
const ROLE_ENDPOINT_ACCESS: Record<string, UserRole[]> = {
  '/admin': [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
  '/superadmin': [USER_ROLES.SUPER_ADMIN],
  '/system': [USER_ROLES.SUPER_ADMIN, USER_ROLES.TECH_SUPPORT],
  '/users': [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
  '/teams': [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.AGENCY],
  '/financial': [USER_ROLES.SUPER_ADMIN, USER_ROLES.AGENCY],
  '/support': [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT],
  '/diagnostics': [USER_ROLES.SUPER_ADMIN, USER_ROLES.TECH_SUPPORT],
  '/campaigns': [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.AGENCY, USER_ROLES.MEDIA_BUYER],
  '/analytics': [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.AGENCY, USER_ROLES.MEDIA_BUYER],
  '/optimization': [USER_ROLES.AGENCY, USER_ROLES.MEDIA_BUYER]
}

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000 // 30 seconds timeout
})

// Helper function to check endpoint access
const canAccessEndpoint = (endpoint: string, userRole: UserRole): boolean => {
  for (const [pattern, allowedRoles] of Object.entries(ROLE_ENDPOINT_ACCESS)) {
    if (endpoint.startsWith(pattern)) {
      return allowedRoles.includes(userRole)
    }
  }
  return true // Allow access to public endpoints
}

// Helper function to get user role from token
const getUserRoleFromToken = (): UserRole | null => {
  try {
    const token = localStorage.getItem('accessToken')
    if (!token) return null
    
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.role || null
  } catch {
    return null
  }
}

// Request interceptor to add auth token and role-based access control
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token
    const token = localStorage.getItem('accessToken')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Check role-based access for protected endpoints
    if (config.url) {
      const userRole = getUserRoleFromToken()
      if (userRole && !canAccessEndpoint(config.url, userRole)) {
        throw new Error(`Access denied: Insufficient permissions for ${config.url}`)
      }
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle common errors and token refresh
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Response logged
    return response
  },
  async (error) => {
    const originalRequest = error.config

    // Handle 401 Unauthorized - token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('refreshToken')
        if (refreshToken) {
          // Try to refresh the token
          const response = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh`, {
            refreshToken
          })
          
          const { accessToken, refreshToken: newRefreshToken } = response.data
          
          // Update stored tokens
          localStorage.setItem('accessToken', accessToken)
          localStorage.setItem('refreshToken', newRefreshToken)
          
          // Retry the original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`
          }
          return apiClient(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        
        // Only redirect if we're not already on the login page
        if (window.location.pathname !== '/auth/login') {
          window.location.href = '/auth/login'
        }
      }
    }

    // Handle other common errors
    if (error.response?.status === 403) {
      // Access forbidden
    } else if (error.response?.status === 404) {
      // Resource not found
    } else if (error.response?.status >= 500) {
      // Server error
    }

    return Promise.reject(error)
  }
)

// Helper functions for common HTTP methods
export const api = {
  get: <T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return apiClient.get(url, config)
  },
  
  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return apiClient.post(url, data, config)
  },
  
  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return apiClient.put(url, data, config)
  },
  
  patch: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return apiClient.patch(url, data, config)
  },
  
  delete: <T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return apiClient.delete(url, config)
  }
}

// Export the axios instance for direct use if needed
// Role-specific API helpers
export const roleBasedApi = {
  // Super Admin specific endpoints
  superAdmin: {
    getSystemHealth: () => api.get('/dashboard/superadmin/system/health'),
    getSecurityAlerts: () => api.get('/dashboard/superadmin/security/alerts'),
    resolveSecurityAlert: (alertId: string) => api.put(`/dashboard/superadmin/security/alerts/${alertId}/resolve`),
    getFinancialOverview: () => api.get('/dashboard/superadmin/financial/overview'),
    getUserManagement: (params?: { page?: number, limit?: number, filter?: string }) => 
      api.get('/dashboard/superadmin/users/management', { params }),
    getUserActivities: (params?: { limit?: number }) => 
      api.get('/dashboard/superadmin/users/activities', { params }),
    createUser: (userData: any) => api.post('/dashboard/superadmin/users', userData),
    updateUser: (userId: string, userData: any) => api.put(`/dashboard/superadmin/users/${userId}`, userData),
    deleteUser: (userId: string) => api.delete(`/dashboard/superadmin/users/${userId}`),
    exportUsers: (format: string = 'csv') => api.get('/dashboard/superadmin/users/export', { params: { format } }),
    updateSystemSettings: (settings: any) => api.put('/dashboard/superadmin/system/settings', settings)
  },

  // Agency specific endpoints
  agency: {
    getTeamMembers: () => api.get('/teams/members'),
    getTeamPerformance: () => api.get('/teams/performance'),
    getClients: () => api.get('/teams/clients'),
    getFinancialData: () => api.get('/financial/data'),
    getCampaignStrategies: () => api.get('/campaigns/strategies'),
    createClient: (clientData: any) => api.post('/teams/clients', clientData),
    updateTeamMember: (id: string, data: any) => api.put(`/teams/members/${id}`, data)
  },

  // Media Buyer specific endpoints
  mediaBuyer: {
    getCampaigns: () => api.get('/campaigns'),
    getCreatives: () => api.get('/campaigns/creatives'),
    getOptimizationSuggestions: () => api.get('/optimization/suggestions'),
    getPlatformAccounts: () => api.get('/campaigns/platforms'),
    getPerformanceMetrics: () => api.get('/analytics/performance'),
    createCampaign: (campaignData: any) => api.post('/campaigns', campaignData),
    updateCreative: (id: string, data: any) => api.put(`/campaigns/creatives/${id}`, data)
  },

  // Tech Support specific endpoints
  techSupport: {
    getSupportTickets: () => api.get('/support/tickets'),
    getKnowledgeBase: () => api.get('/support/knowledge-base'),
    getSystemDiagnostics: () => api.get('/diagnostics/system'),
    getCustomerHealth: () => api.get('/support/customer-health'),
    getEscalations: () => api.get('/support/escalations'),
    createTicket: (ticketData: any) => api.post('/support/tickets', ticketData),
    updateTicket: (id: string, data: any) => api.put(`/support/tickets/${id}`, data),
    addTicketComment: (ticketId: string, comment: any) => api.post(`/support/tickets/${ticketId}/comments`, comment)
  },

  // Admin specific endpoints
  admin: {
    getUsers: () => api.get('/users'),
    getUserDirectory: () => api.get('/users/directory'),
    getSystemReports: () => api.get('/admin/reports'),
    createUser: (userData: any) => api.post('/users', userData),
    updateUser: (id: string, data: any) => api.put(`/users/${id}`, data),
    deleteUser: (id: string) => api.delete(`/users/${id}`)
  }
}

export { apiClient }
export default api

// Types for common API responses
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    statusCode: number
    details?: any
  }
  meta?: {
    total?: number
    page?: number
    limit?: number
    hasMore?: boolean
  }
}

// Helper function to handle API responses with proper error handling
export const handleApiResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  if (response.data.success && response.data.data !== undefined) {
    return response.data.data
  } else if (response.data.error) {
    throw new Error(response.data.error.message || 'API request failed')
  } else {
    throw new Error('Invalid API response format')
  }
}

// Helper function for paginated responses
export const handlePaginatedResponse = <T>(response: AxiosResponse<ApiResponse<T[]>>) => {
  if (response.data.success && response.data.data !== undefined) {
    return {
      data: response.data.data,
      meta: response.data.meta || {}
    }
  } else if (response.data.error) {
    throw new Error(response.data.error.message || 'API request failed')
  } else {
    throw new Error('Invalid API response format')
  }
}

// Upload helper for file uploads
export const uploadFile = async (
  url: string, 
  file: File, 
  onProgress?: (progress: number) => void
): Promise<AxiosResponse> => {
  const formData = new FormData()
  formData.append('file', file)
  
  return apiClient.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        onProgress(progress)
      }
    }
  })
}

// Download helper for file downloads
export const downloadFile = async (url: string, filename?: string): Promise<void> => {
  const response = await apiClient.get(url, {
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



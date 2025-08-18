import axios, { AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios';

// Extend the InternalAxiosRequestConfig to include _retry property
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Create axios instance with base configuration
export const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token storage utilities
class TokenStorage {
  private static readonly ACCESS_TOKEN_KEY = 'accessToken';
  private static readonly REFRESH_TOKEN_KEY = 'refreshToken';
  
  static getAccessToken(): string | null {
    return localStorage.getItem(this.ACCESS_TOKEN_KEY);
  }
  
  static getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }
  
  static setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(this.ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
  }
  
  static clearTokens(): void {
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
  }
}

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = TokenStorage.getAccessToken();
    console.log('🚀 Making API request:', {
      url: config.url,
      method: config.method,
      baseURL: config.baseURL,
      fullURL: `${config.baseURL}${config.url}`,
      hasToken: !!token,
      tokenPreview: token ? token.substring(0, 30) + '...' : 'none'
    });
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ Authorization header added:', config.headers.Authorization.substring(0, 50) + '...');
    } else {
      console.log('⚠️ No token available for request');
    }
    
    return config;
  },
  (error) => {
    console.log('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for token refresh and error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    console.log('❌ API Error occurred:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      method: error.config?.method,
      responseData: error.response?.data,
      headers: error.response?.headers
    });
    
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && originalRequest && !(originalRequest as ExtendedAxiosRequestConfig)._retry) {
      console.log('🔄 Attempting token refresh for 401 error...', {
        originalUrl: originalRequest.url,
        method: originalRequest.method,
        hasRefreshToken: !!TokenStorage.getRefreshToken()
      });
      (originalRequest as ExtendedAxiosRequestConfig)._retry = true;
      
      try {
        // Get refresh token from storage
        const refreshToken = TokenStorage.getRefreshToken();
        if (!refreshToken) {
          console.log('❌ No refresh token available, redirecting to login');
          throw new Error('No refresh token available');
        }
        
        console.log('🔑 Attempting to refresh token...');
        // Attempt to refresh token
        const refreshResponse = await axios.post(`http://localhost:3000/api/v1/auth/refresh`, {
          refreshToken
        }, {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        console.log('✅ Token refresh successful:', {
          hasAccessToken: !!refreshResponse.data?.data?.accessToken,
          hasRefreshToken: !!refreshResponse.data?.data?.refreshToken
        });
        
        const { accessToken, refreshToken: newRefreshToken } = refreshResponse.data.data || refreshResponse.data;
        
        if (!accessToken) {
          throw new Error('No access token received from refresh endpoint');
        }
        
        TokenStorage.setTokens(accessToken, newRefreshToken || refreshToken);
        
        // Retry original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          console.log('🔄 Retrying original request with new token');
        }
        
        return apiClient(originalRequest);
      } catch (refreshError: any) {
        console.log('❌ Token refresh failed:', {
          error: refreshError.message,
          status: refreshError.response?.status,
          data: refreshError.response?.data
        });
        
        // Refresh failed, clear tokens and redirect to login
        TokenStorage.clearTokens();
        
        // Only redirect if not already on login page
        if (!window.location.pathname.includes('/login')) {
          console.log('🔄 Redirecting to login page...');
          window.location.href = '/login';
        }
        
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// API response wrapper
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
}

// Generic API methods
export const api = {
  get: <T = any>(url: string, config = {}) => 
    apiClient.get<T>(url, config).then(response => response.data),
  
  post: <T = any>(url: string, data = {}, config = {}) => 
    apiClient.post<T>(url, data, config).then(response => response.data),
  
  put: <T = any>(url: string, data = {}, config = {}) => 
    apiClient.put<T>(url, data, config).then(response => response.data),

  patch: <T = any>(url: string, data = {}, config = {}) => 
    apiClient.patch<T>(url, data, config).then(response => response.data),

  delete: <T = any>(url: string, config = {}) => 
    apiClient.delete<T>(url, config).then(response => response.data),
};

export { TokenStorage };
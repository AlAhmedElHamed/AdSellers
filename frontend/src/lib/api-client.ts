import { CampaignFilters, Campaign, CampaignCreateData, CampaignUpdateData, CampaignStatus } from '../types/campaign';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          errorData.message || `HTTP ${response.status}: ${response.statusText}`,
          response.status,
          errorData
        );
      }

      // Handle empty responses
      if (response.status === 204) {
        return {} as T;
      }

      return await response.json();
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        error instanceof Error ? error.message : 'Network error',
        0
      );
    }
  }

  private buildQueryString(params: Record<string, any>): string {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(item => searchParams.append(key, String(item)));
        } else if (value instanceof Date) {
          searchParams.append(key, value.toISOString());
        } else {
          searchParams.append(key, String(value));
        }
      }
    });
    
    return searchParams.toString();
  }

  // Campaign endpoints
  campaigns = {
    list: async (filters?: CampaignFilters): Promise<Campaign[]> => {
      const queryString = filters ? this.buildQueryString(filters) : '';
      const endpoint = `/v1/campaigns${queryString ? `?${queryString}` : ''}`;
      return this.request<Campaign[]>(endpoint);
    },

    get: async (id: string): Promise<Campaign> => {
      return this.request<Campaign>(`/v1/campaigns/${id}`);
    },

    create: async (data: CampaignCreateData): Promise<Campaign> => {
      return this.request<Campaign>('/v1/campaigns', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    update: async (id: string, data: CampaignUpdateData): Promise<Campaign> => {
      return this.request<Campaign>(`/v1/campaigns/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },

    delete: async (id: string): Promise<void> => {
      return this.request<void>(`/v1/campaigns/${id}`, {
        method: 'DELETE',
      });
    },

    bulkStatusChange: async (ids: string[], status: CampaignStatus): Promise<void> => {
      return this.request<void>('/v1/campaigns/bulk/status', {
        method: 'PATCH',
        body: JSON.stringify({ ids, status }),
      });
    },

    bulkDelete: async (ids: string[]): Promise<void> => {
      return this.request<void>('/v1/campaigns/bulk/delete', {
        method: 'DELETE',
        body: JSON.stringify({ ids }),
      });
    },

    bulkDuplicate: async (ids: string[]): Promise<Campaign[]> => {
      return this.request<Campaign[]>('/v1/campaigns/bulk/duplicate', {
        method: 'POST',
        body: JSON.stringify({ ids }),
      });
    },

    bulkEdit: async (ids: string[], updates: Partial<Campaign>): Promise<void> => {
      return this.request<void>('/v1/campaigns/bulk/edit', {
        method: 'PATCH',
        body: JSON.stringify({ ids, updates }),
      });
    },

    getMetadata: async (): Promise<{
      teams: string[];
      users: string[];
      tags: string[];
    }> => {
      return this.request<{
        teams: string[];
        users: string[];
        tags: string[];
      }>('/v1/campaigns/metadata');
    },

    getPerformance: async (id: string, dateRange?: { from: Date; to: Date }) => {
      const queryString = dateRange ? this.buildQueryString({
        from: dateRange.from,
        to: dateRange.to,
      }) : '';
      const endpoint = `/v1/campaigns/${id}/performance${queryString ? `?${queryString}` : ''}`;
      return this.request(endpoint);
    },
  };

  // Analytics endpoints
  analytics = {
    getDashboard: async (filters?: any) => {
      const queryString = filters ? this.buildQueryString(filters) : '';
      const endpoint = `/v1/analytics/dashboard${queryString ? `?${queryString}` : ''}`;
      return this.request(endpoint);
    },

    getCampaignAnalytics: async (campaignId: string, filters?: any) => {
      const queryString = filters ? this.buildQueryString(filters) : '';
      const endpoint = `/v1/analytics/campaigns/${campaignId}${queryString ? `?${queryString}` : ''}`;
      return this.request(endpoint);
    },

    getPerformanceMetrics: async (filters?: any) => {
      const queryString = filters ? this.buildQueryString(filters) : '';
      const endpoint = `/v1/analytics/performance${queryString ? `?${queryString}` : ''}`;
      return this.request(endpoint);
    },
  };

  // AI endpoints
  ai = {
    getRecommendations: async (campaignId?: string) => {
      const endpoint = campaignId 
        ? `/v1/ai/recommendations/${campaignId}`
        : '/v1/ai/recommendations';
      return this.request(endpoint);
    },

    generateCreative: async (data: any) => {
      return this.request('/v1/ai/creative/generate', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    optimizeBudget: async (campaignId: string, data: any) => {
      return this.request(`/v1/ai/optimize/budget/${campaignId}`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
  };

  // Auth endpoints
  auth = {
    login: async (credentials: { email: string; password: string }) => {
      return this.request('/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
    },

    logout: async () => {
      return this.request('/v1/auth/logout', {
        method: 'POST',
      });
    },

    refresh: async () => {
      return this.request('/v1/auth/refresh', {
        method: 'POST',
      });
    },

    me: async () => {
      return this.request('/v1/auth/me');
    },
  };

  // User endpoints
  users = {
    list: async (filters?: any) => {
      const queryString = filters ? this.buildQueryString(filters) : '';
      const endpoint = `/v1/users${queryString ? `?${queryString}` : ''}`;
      return this.request(endpoint);
    },

    get: async (id: string) => {
      return this.request(`/v1/users/${id}`);
    },

    update: async (id: string, data: any) => {
      return this.request(`/v1/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
  };

  // Team endpoints
  teams = {
    list: async (filters?: any) => {
      const queryString = filters ? this.buildQueryString(filters) : '';
      const endpoint = `/v1/teams${queryString ? `?${queryString}` : ''}`;
      return this.request(endpoint);
    },

    get: async (id: string) => {
      return this.request(`/v1/teams/${id}`);
    },

    create: async (data: any) => {
      return this.request('/v1/teams', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    update: async (id: string, data: any) => {
      return this.request(`/v1/teams/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },

    delete: async (id: string) => {
      return this.request(`/v1/teams/${id}`, {
        method: 'DELETE',
      });
    },
  };
}

// Create and export the API client instance
export const apiClient = new ApiClient();
export { ApiError };
export default apiClient;
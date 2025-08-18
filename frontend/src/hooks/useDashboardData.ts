import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../services/api';
import { useAuth } from './useAuth';

// Types
export interface DashboardMetrics {
  totalRevenue: number;
  totalCampaigns: number;
  activeAds: number;
  conversionRate: number;
  clickThroughRate: number;
  costPerClick: number;
  returnOnAdSpend: number;
  impressions: number;
}

export interface TimeSeriesData {
  date: string;
  revenue: number;
  clicks: number;
  impressions: number;
  conversions: number;
  cost: number;
}

export interface CampaignPerformance {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'completed';
  budget: number;
  spent: number;
  revenue: number;
  clicks: number;
  impressions: number;
  conversions: number;
  ctr: number;
  cpc: number;
  roas: number;
  startDate: string;
  endDate?: string;
}

export interface AdPerformance {
  id: string;
  campaignId: string;
  campaignName: string;
  title: string;
  status: 'active' | 'paused' | 'rejected';
  clicks: number;
  impressions: number;
  conversions: number;
  cost: number;
  revenue: number;
  ctr: number;
  cpc: number;
  conversionRate: number;
}

export interface DashboardFilters {
  dateRange?: {
    start: string;
    end: string;
  };
  campaignIds?: string[];
  adIds?: string[];
  status?: string[];
  platform?: string[];
}

// API Functions
const dashboardApi = {
  // Get overview metrics
  getMetrics: async (filters?: DashboardFilters): Promise<DashboardMetrics> => {
    const { data } = await apiClient.get('/analytics/metrics', {
      params: filters,
    });
    return data;
  },

  // Get time series data
  getTimeSeriesData: async (filters?: DashboardFilters): Promise<TimeSeriesData[]> => {
    const { data } = await apiClient.get('/analytics/time-series', {
      params: filters,
    });
    return data;
  },

  // Get campaign performance
  getCampaignPerformance: async (filters?: DashboardFilters): Promise<CampaignPerformance[]> => {
    const { data } = await apiClient.get('/campaigns/analytics/trends', {
      params: filters,
    });
    return data;
  },

  // Get ad performance
  getAdPerformance: async (filters?: DashboardFilters): Promise<AdPerformance[]> => {
    const { data } = await apiClient.get('/analytics/ads', {
      params: filters,
    });
    return data;
  },

  // Get top performing campaigns
  getTopCampaigns: async (limit = 10, metric = 'revenue'): Promise<CampaignPerformance[]> => {
    const { data } = await apiClient.get('/campaigns/analytics/top-performing', {
      params: { limit, metric },
    });
    return data;
  },

  // Get top performing ads
  getTopAds: async (limit = 10, metric = 'revenue'): Promise<AdPerformance[]> => {
    const { data } = await apiClient.get('/analytics/ads/top', {
      params: { limit, metric },
    });
    return data;
  },

  // Export dashboard data
  exportData: async (type: 'csv' | 'xlsx', filters?: DashboardFilters): Promise<Blob> => {
    const { data } = await apiClient.get('/analytics/export', {
      params: { type, ...filters },
      responseType: 'blob',
    });
    return data;
  },
};

// Custom Hooks
export const useDashboardMetrics = (filters?: DashboardFilters) => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['dashboard', 'metrics', filters],
    queryFn: () => dashboardApi.getMetrics(filters),
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30 * 1000, // 30 seconds
  });
};

export const useTimeSeriesData = (filters?: DashboardFilters) => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['dashboard', 'time-series', filters],
    queryFn: () => dashboardApi.getTimeSeriesData(filters),
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 60 * 1000, // 1 minute
  });
};

export const useCampaignPerformance = (filters?: DashboardFilters) => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['dashboard', 'campaigns', filters],
    queryFn: () => dashboardApi.getCampaignPerformance(filters),
    enabled: !!user,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useAdPerformance = (filters?: DashboardFilters) => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['dashboard', 'ads', filters],
    queryFn: () => dashboardApi.getAdPerformance(filters),
    enabled: !!user,
    staleTime: 2 * 60 * 1000,
  });
};

export const useTopCampaigns = (limit = 10, metric = 'revenue') => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['dashboard', 'top-campaigns', limit, metric],
    queryFn: () => dashboardApi.getTopCampaigns(limit, metric),
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });
};

export const useTopAds = (limit = 10, metric = 'revenue') => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['dashboard', 'top-ads', limit, metric],
    queryFn: () => dashboardApi.getTopAds(limit, metric),
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });
};

export const useExportDashboardData = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ type, filters }: { type: 'csv' | 'xlsx'; filters?: DashboardFilters }) =>
      dashboardApi.exportData(type, filters),
    onSuccess: (blob, { type }) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `dashboard-data.${type}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
  });
};

// Refresh all dashboard data
export const useRefreshDashboard = () => {
  const queryClient = useQueryClient();
  
  return () => {
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
};

// Real-time data subscription (for WebSocket integration)
export const useDashboardSubscription = (filters?: DashboardFilters) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  // This would be implemented with WebSocket connection
  // For now, we'll use polling as a fallback
  return useQuery({
    queryKey: ['dashboard', 'subscription', filters],
    queryFn: () => dashboardApi.getMetrics(filters),
    enabled: !!user,
    refetchInterval: 10 * 1000, // 10 seconds for real-time feel
    refetchIntervalInBackground: true,
  });
};
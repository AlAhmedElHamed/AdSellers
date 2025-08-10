import { apiClient } from './api';
import { DashboardMetrics, TimeSeriesData, CampaignPerformance, AdPerformance, DashboardFilters } from '../hooks/useDashboardData';

// Dashboard Service Class
class DashboardService {
  private baseUrl = '/api/analytics';

  // Get overview metrics
  async getMetrics(filters?: DashboardFilters): Promise<DashboardMetrics> {
    try {
      const { data } = await apiClient.get(`${this.baseUrl}/metrics`, {
        params: filters,
      });
      return data;
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
      throw error;
    }
  }

  // Get time series data for charts
  async getTimeSeriesData(filters?: DashboardFilters): Promise<TimeSeriesData[]> {
    try {
      const { data } = await apiClient.get(`${this.baseUrl}/time-series`, {
        params: filters,
      });
      return data;
    } catch (error) {
      console.error('Error fetching time series data:', error);
      throw error;
    }
  }

  // Get campaign performance data
  async getCampaignPerformance(filters?: DashboardFilters): Promise<CampaignPerformance[]> {
    try {
      const { data } = await apiClient.get(`${this.baseUrl}/campaigns`, {
        params: filters,
      });
      return data;
    } catch (error) {
      console.error('Error fetching campaign performance:', error);
      throw error;
    }
  }

  // Get ad performance data
  async getAdPerformance(filters?: DashboardFilters): Promise<AdPerformance[]> {
    try {
      const { data } = await apiClient.get(`${this.baseUrl}/ads`, {
        params: filters,
      });
      return data;
    } catch (error) {
      console.error('Error fetching ad performance:', error);
      throw error;
    }
  }

  // Get top performing campaigns
  async getTopCampaigns(limit = 10, metric = 'revenue'): Promise<CampaignPerformance[]> {
    try {
      const { data } = await apiClient.get(`${this.baseUrl}/campaigns/top`, {
        params: { limit, metric },
      });
      return data;
    } catch (error) {
      console.error('Error fetching top campaigns:', error);
      throw error;
    }
  }

  // Get top performing ads
  async getTopAds(limit = 10, metric = 'revenue'): Promise<AdPerformance[]> {
    try {
      const { data } = await apiClient.get(`${this.baseUrl}/ads/top`, {
        params: { limit, metric },
      });
      return data;
    } catch (error) {
      console.error('Error fetching top ads:', error);
      throw error;
    }
  }

  // Export dashboard data
  async exportData(type: 'csv' | 'xlsx', filters?: DashboardFilters): Promise<Blob> {
    try {
      const { data } = await apiClient.get(`${this.baseUrl}/export`, {
        params: { type, ...filters },
        responseType: 'blob',
      });
      return data;
    } catch (error) {
      console.error('Error exporting dashboard data:', error);
      throw error;
    }
  }

  // Get dashboard summary for quick overview
  async getDashboardSummary(filters?: DashboardFilters): Promise<{
    metrics: DashboardMetrics;
    topCampaigns: CampaignPerformance[];
    topAds: AdPerformance[];
    recentActivity: any[];
  }> {
    try {
      const { data } = await apiClient.get(`${this.baseUrl}/summary`, {
        params: filters,
      });
      return data;
    } catch (error) {
      console.error('Error fetching dashboard summary:', error);
      throw error;
    }
  }

  // Get real-time metrics (for WebSocket fallback)
  async getRealTimeMetrics(): Promise<DashboardMetrics> {
    try {
      const { data } = await apiClient.get(`${this.baseUrl}/realtime/metrics`);
      return data;
    } catch (error) {
      console.error('Error fetching real-time metrics:', error);
      throw error;
    }
  }

  // Get alerts and notifications
  async getAlerts(): Promise<{
    id: string;
    type: 'warning' | 'error' | 'info' | 'success';
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
  }[]> {
    try {
      const { data } = await apiClient.get(`${this.baseUrl}/alerts`);
      return data;
    } catch (error) {
      console.error('Error fetching alerts:', error);
      throw error;
    }
  }

  // Mark alert as read
  async markAlertAsRead(alertId: string): Promise<void> {
    try {
      await apiClient.patch(`${this.baseUrl}/alerts/${alertId}/read`);
    } catch (error) {
      console.error('Error marking alert as read:', error);
      throw error;
    }
  }

  // Get performance insights
  async getPerformanceInsights(filters?: DashboardFilters): Promise<{
    insights: {
      type: 'opportunity' | 'warning' | 'success';
      title: string;
      description: string;
      impact: 'high' | 'medium' | 'low';
      actionable: boolean;
    }[];
    recommendations: {
      title: string;
      description: string;
      expectedImpact: string;
      difficulty: 'easy' | 'medium' | 'hard';
    }[];
  }> {
    try {
      const { data } = await apiClient.get(`${this.baseUrl}/insights`, {
        params: filters,
      });
      return data;
    } catch (error) {
      console.error('Error fetching performance insights:', error);
      throw error;
    }
  }
}

// Create singleton instance
export const dashboardService = new DashboardService();
export default dashboardService;
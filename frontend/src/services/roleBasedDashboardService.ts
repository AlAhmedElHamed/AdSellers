import { apiClient } from './api';
import { DashboardMetrics, TimeSeriesData, CampaignPerformance, AdPerformance, DashboardFilters } from '../hooks/useDashboardData';

// Role-specific Dashboard Service
class RoleBasedDashboardService {
  private baseUrl = '/api/v1';

  // Get user role from auth context or user object
  private getUserRole(): string {
    // This should be retrieved from your auth context/store
    // For now, we'll get it from localStorage or user object
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.role || user.primaryRole || 'unknown';
  }

  // Admin Dashboard Methods
  async getAdminStats(timeframe?: string): Promise<any> {
    try {
      console.log('🔍 Fetching admin dashboard stats');
      const { data } = await apiClient.get(`${this.baseUrl}/admin/stats`, {
        params: { timeframe }
      });
      return data;
    } catch (error) {
      console.error('Error fetching admin stats:', error);
      throw error;
    }
  }

  async getAdminOverview(): Promise<any> {
    try {
      console.log('🔍 Fetching admin dashboard overview');
      const { data } = await apiClient.get(`${this.baseUrl}/admin/overview`);
      return data;
    } catch (error) {
      console.error('Error fetching admin overview:', error);
      throw error;
    }
  }

  // Media Buyer Dashboard Methods
  async getMediaBuyerStats(timeframe?: string): Promise<any> {
    try {
      console.log('🔍 Fetching media buyer stats');
      const { data } = await apiClient.get(`${this.baseUrl}/mediabuyer/stats`, {
        params: { timeframe }
      });
      return data;
    } catch (error) {
      console.error('Error fetching media buyer stats:', error);
      throw error;
    }
  }

  async getMediaBuyerCampaigns(page = 1, limit = 10, status?: string): Promise<any> {
    try {
      console.log('🔍 Fetching media buyer campaigns');
      const { data } = await apiClient.get(`${this.baseUrl}/mediabuyer/campaigns`, {
        params: { page, limit, status }
      });
      return data;
    } catch (error) {
      console.error('Error fetching media buyer campaigns:', error);
      throw error;
    }
  }

  async getMediaBuyerAdSets(page = 1, limit = 10, campaignId?: string): Promise<any> {
    try {
      console.log('🔍 Fetching media buyer ad sets');
      const { data } = await apiClient.get(`${this.baseUrl}/mediabuyer/adsets`, {
        params: { page, limit, campaignId }
      });
      return data;
    } catch (error) {
      console.error('Error fetching media buyer ad sets:', error);
      throw error;
    }
  }

  async getMediaBuyerLeads(page = 1, limit = 10, status?: string): Promise<any> {
    try {
      console.log('🔍 Fetching media buyer leads');
      const { data } = await apiClient.get(`${this.baseUrl}/mediabuyer/leads`, {
        params: { page, limit, status }
      });
      return data;
    } catch (error) {
      console.error('Error fetching media buyer leads:', error);
      throw error;
    }
  }

  async getMediaBuyerPerformance(timeframe?: string, campaignId?: string): Promise<any> {
    try {
      console.log('🔍 Fetching media buyer performance');
      const { data } = await apiClient.get(`${this.baseUrl}/mediabuyer/performance`, {
        params: { timeframe, campaignId }
      });
      return data;
    } catch (error) {
      console.error('Error fetching media buyer performance:', error);
      throw error;
    }
  }

  // Tech Support Dashboard Methods
  async getTechSupportStats(): Promise<any> {
    try {
      console.log('🔍 Fetching tech support stats');
      const { data } = await apiClient.get(`${this.baseUrl}/techsupport/stats`);
      return data;
    } catch (error) {
      console.error('Error fetching tech support stats:', error);
      throw error;
    }
  }

  async getTechSupportTickets(page = 1, limit = 10, status?: string): Promise<any> {
    try {
      console.log('🔍 Fetching tech support tickets');
      const { data } = await apiClient.get(`${this.baseUrl}/techsupport/tickets`, {
        params: { page, limit, status }
      });
      return data;
    } catch (error) {
      console.error('Error fetching tech support tickets:', error);
      throw error;
    }
  }

  async getTechSupportSystem(): Promise<any> {
    try {
      console.log('🔍 Fetching tech support system info');
      const { data } = await apiClient.get(`${this.baseUrl}/techsupport/system`);
      return data;
    } catch (error) {
      console.error('Error fetching tech support system info:', error);
      throw error;
    }
  }

  async getTechSupportUsers(page = 1, limit = 10): Promise<any> {
    try {
      console.log('🔍 Fetching tech support users');
      const { data } = await apiClient.get(`${this.baseUrl}/techsupport/users`, {
        params: { page, limit }
      });
      return data;
    } catch (error) {
      console.error('Error fetching tech support users:', error);
      throw error;
    }
  }

  // Agency Dashboard Methods
  async getAgencyStats(): Promise<any> {
    try {
      console.log('🔍 Fetching agency stats');
      const { data } = await apiClient.get(`${this.baseUrl}/agency/dashboard`);
      return data;
    } catch (error) {
      console.error('Error fetching agency stats:', error);
      throw error;
    }
  }

  async getAgencyCampaigns(page = 1, limit = 10): Promise<any> {
    try {
      console.log('🔍 Fetching agency campaigns');
      const { data } = await apiClient.get(`${this.baseUrl}/agency/campaigns`, {
        params: { page, limit }
      });
      return data;
    } catch (error) {
      console.error('Error fetching agency campaigns:', error);
      throw error;
    }
  }

  async getAgencyLeads(page = 1, limit = 10): Promise<any> {
    try {
      console.log('🔍 Fetching agency leads');
      const { data } = await apiClient.get(`${this.baseUrl}/agency/leads`, {
        params: { page, limit }
      });
      return data;
    } catch (error) {
      console.error('Error fetching agency leads:', error);
      throw error;
    }
  }

  async getAgencyClients(): Promise<any> {
    try {
      console.log('🔍 Fetching agency clients');
      const { data } = await apiClient.get(`${this.baseUrl}/agency/clients`);
      return data;
    } catch (error) {
      console.error('Error fetching agency clients:', error);
      throw error;
    }
  }

  // Universal method that routes to the correct role-specific method
  async getDashboardData(userRole?: string): Promise<any> {
    const role = userRole || this.getUserRole();
    
    console.log(`🎯 Getting dashboard data for role: ${role}`);
    
    try {
      switch (role) {
        case 'admin':
        case 'super_admin':
          return {
            stats: await this.getAdminStats(),
            overview: await this.getAdminOverview()
          };
        
        case 'media_buyer':
          return {
            stats: await this.getMediaBuyerStats(),
            campaigns: await this.getMediaBuyerCampaigns(),
            performance: await this.getMediaBuyerPerformance()
          };
        
        case 'tech_support':
          return {
            stats: await this.getTechSupportStats(),
            tickets: await this.getTechSupportTickets(),
            system: await this.getTechSupportSystem()
          };
        
        case 'agency':
          return {
            stats: await this.getAgencyStats(),
            campaigns: await this.getAgencyCampaigns(),
            clients: await this.getAgencyClients()
          };
        
        default:
          console.warn(`Unknown role: ${role}, cannot fetch dashboard data`);
          throw new Error(`Dashboard not available for role: ${role}`);
      }
    } catch (error) {
      console.error(`Error fetching dashboard data for role ${role}:`, error);
      throw error;
    }
  }

  // Test method to verify API connectivity for each role
  async testRoleEndpoints(userRole?: string): Promise<{ [key: string]: boolean }> {
    const role = userRole || this.getUserRole();
    const results: { [key: string]: boolean } = {};
    
    console.log(`🧪 Testing endpoints for role: ${role}`);
    
    try {
      switch (role) {
        case 'admin':
        case 'super_admin':
          try {
            await this.getAdminStats();
            results['admin_stats'] = true;
          } catch {
            results['admin_stats'] = false;
          }
          break;
        
        case 'media_buyer':
          try {
            await this.getMediaBuyerStats();
            results['mediabuyer_stats'] = true;
          } catch {
            results['mediabuyer_stats'] = false;
          }
          break;
        
        case 'tech_support':
          try {
            await this.getTechSupportStats();
            results['techsupport_stats'] = true;
          } catch {
            results['techsupport_stats'] = false;
          }
          break;
        
        case 'agency':
          try {
            await this.getAgencyStats();
            results['agency_stats'] = true;
          } catch {
            results['agency_stats'] = false;
          }
          break;
      }
      
      return results;
    } catch (error) {
      console.error(`Error testing endpoints for role ${role}:`, error);
      return results;
    }
  }
}

// Create singleton instance
export const roleBasedDashboardService = new RoleBasedDashboardService();
export default roleBasedDashboardService;

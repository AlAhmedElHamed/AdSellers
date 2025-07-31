import { api } from './api';

export interface MetaAdAccount {
  id: string;
  name: string;
  status: string;
  currency: string;
  timezone: string;
  balance: string;
  amountSpent: string;
}

export interface ConnectionStatus {
  isConnected: boolean;
  hasAdAccount: boolean;
  adAccountId?: string;
}

export interface CampaignPreview {
  name: string;
  objective: string;
  budget: {
    daily?: number;
    lifetime?: number;
  };
  targeting: {
    ageRange: string;
    genders: string;
    locations: string;
    interests: string;
  };
  adSets: {
    name: string;
    budget: number;
    ads: {
      name: string;
      title: string;
      description: string;
      callToAction: string;
    }[];
  }[];
}

export interface CampaignPerformance {
  campaignId: string;
  impressions: number;
  clicks: number;
  spend: number;
  ctr: number;
  cpc: number;
  cpm: number;
  conversions?: number;
  conversionRate?: number;
  roas?: number;
}

export interface DeploymentResult {
  campaignName: string;
  success: boolean;
  campaignId?: string;
  adSetIds?: string[];
  adIds?: string[];
  error?: string;
}

class MetaAdsService {
  private baseUrl = '/api/v1/meta-ads';
  private userId: string | null = null;

  constructor() {
    // Get user ID from localStorage or auth store
    this.userId = localStorage.getItem('userId') || '1'; // Fallback for development
  }

  /**
   * Initialize OAuth flow for Meta Ads
   */
  async initializeOAuth(): Promise<{ success: boolean; oauthUrl: string; message: string }> {
    try {
      const response = await api.post(`${this.baseUrl}/oauth/init`, {
        userId: this.userId
      });
      return response.data;
    } catch (error) {
      console.error('Failed to initialize OAuth:', error);
      throw new Error('Failed to initialize Meta Ads OAuth flow');
    }
  }

  /**
   * Handle OAuth callback (called from popup)
   */
  async handleOAuthCallback(code: string, state?: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await api.post(`${this.baseUrl}/oauth/callback`, {
        userId: this.userId,
        code,
        state
      });
      return response.data;
    } catch (error) {
      console.error('Failed to handle OAuth callback:', error);
      throw new Error('Failed to complete Meta Ads authorization');
    }
  }

  /**
   * Get connection status for current user
   */
  async getConnectionStatus(): Promise<{ success: boolean; status: ConnectionStatus }> {
    try {
      const response = await api.get(`${this.baseUrl}/status/${this.userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get connection status:', error);
      throw new Error('Failed to check Meta Ads connection status');
    }
  }

  /**
   * Get user's Meta ad accounts
   */
  async getAdAccounts(): Promise<{ success: boolean; accounts: MetaAdAccount[] }> {
    try {
      const response = await api.get(`${this.baseUrl}/accounts/${this.userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get ad accounts:', error);
      throw new Error('Failed to retrieve Meta Ads accounts');
    }
  }

  /**
   * Set active ad account
   */
  async setAdAccount(adAccountId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await api.post(`${this.baseUrl}/accounts/${this.userId}/select`, {
        adAccountId
      });
      return response.data;
    } catch (error) {
      console.error('Failed to set ad account:', error);
      throw new Error('Failed to select Meta Ads account');
    }
  }

  /**
   * Convert AI recommendations to Meta Ads campaigns
   */
  async convertRecommendations(
    recommendations: any,
    options?: any
  ): Promise<{ 
    success: boolean; 
    campaigns: any[]; 
    previews: CampaignPreview[]; 
    message: string 
  }> {
    try {
      const response = await api.post(`${this.baseUrl}/convert`, {
        recommendations,
        options
      });
      return response.data;
    } catch (error) {
      console.error('Failed to convert recommendations:', error);
      throw new Error('Failed to convert AI recommendations to Meta Ads campaigns');
    }
  }

  /**
   * Deploy campaigns to Meta Ads
   */
  async deployCampaigns(
    campaigns: any[]
  ): Promise<{ 
    success: boolean; 
    message: string; 
    results: DeploymentResult[];
    summary: {
      total: number;
      successful: number;
      failed: number;
    }
  }> {
    try {
      const response = await api.post(`${this.baseUrl}/deploy/${this.userId}`, {
        campaigns
      });
      return response.data;
    } catch (error) {
      console.error('Failed to deploy campaigns:', error);
      throw new Error('Failed to deploy campaigns to Meta Ads');
    }
  }

  /**
   * Get campaign performance data
   */
  async getCampaignPerformance(
    campaignId: string,
    dateRange?: { since: string; until: string }
  ): Promise<{ success: boolean; performance: CampaignPerformance; message: string }> {
    try {
      const params = dateRange ? { dateRange: JSON.stringify(dateRange) } : {};
      const response = await api.get(
        `${this.baseUrl}/performance/${this.userId}/${campaignId}`,
        { params }
      );
      return response.data;
    } catch (error) {
      console.error('Failed to get campaign performance:', error);
      throw new Error('Failed to retrieve campaign performance data');
    }
  }

  /**
   * Test Meta Ads API connection
   */
  async testConnection(): Promise<{ success: boolean; message: string; accountCount?: number }> {
    try {
      const response = await api.get(`${this.baseUrl}/test/${this.userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to test connection:', error);
      throw new Error('Meta Ads connection test failed');
    }
  }

  /**
   * Disconnect Meta Ads account
   */
  async disconnect(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await api.post(`${this.baseUrl}/disconnect/${this.userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to disconnect account:', error);
      throw new Error('Failed to disconnect Meta Ads account');
    }
  }

  /**
   * Set user ID (for authentication integration)
   */
  setUserId(userId: string): void {
    this.userId = userId;
    localStorage.setItem('userId', userId);
  }

  /**
   * Get current user ID
   */
  getUserId(): string | null {
    return this.userId;
  }

  /**
   * Format currency amount
   */
  formatCurrency(amount: string | number, currency: string = 'USD'): string {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(num / 100);
  }

  /**
   * Format performance metrics
   */
  formatPerformanceMetrics(performance: CampaignPerformance): any {
    return {
      ...performance,
      formattedSpend: this.formatCurrency(performance.spend),
      formattedCpc: this.formatCurrency(performance.cpc),
      formattedCpm: this.formatCurrency(performance.cpm),
      formattedCtr: `${performance.ctr.toFixed(2)}%`,
      formattedConversionRate: performance.conversionRate 
        ? `${performance.conversionRate.toFixed(2)}%` 
        : 'N/A',
      formattedRoas: performance.roas 
        ? `${performance.roas.toFixed(2)}x` 
        : 'N/A'
    };
  }

  /**
   * Validate campaign data before deployment
   */
  validateCampaignData(campaign: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!campaign.name || campaign.name.trim().length === 0) {
      errors.push('Campaign name is required');
    }

    if (!campaign.objective) {
      errors.push('Campaign objective is required');
    }

    if (!campaign.dailyBudget && !campaign.lifetimeBudget) {
      errors.push('Either daily budget or lifetime budget is required');
    }

    if (campaign.dailyBudget && campaign.dailyBudget < 1) {
      errors.push('Daily budget must be at least $1');
    }

    if (!campaign.adSets || campaign.adSets.length === 0) {
      errors.push('At least one ad set is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Get campaign objectives with descriptions
   */
  getCampaignObjectives(): { value: string; label: string; description: string }[] {
    return [
      {
        value: 'REACH',
        label: 'Reach',
        description: 'Show your ad to as many people as possible'
      },
      {
        value: 'LINK_CLICKS',
        label: 'Traffic',
        description: 'Drive traffic to your website or app'
      },
      {
        value: 'ENGAGEMENT',
        label: 'Engagement',
        description: 'Get more likes, comments, and shares'
      },
      {
        value: 'LEAD_GENERATION',
        label: 'Lead Generation',
        description: 'Collect leads for your business'
      },
      {
        value: 'CONVERSIONS',
        label: 'Conversions',
        description: 'Drive valuable actions on your website'
      },
      {
        value: 'APP_INSTALLS',
        label: 'App Installs',
        description: 'Get more people to install your app'
      },
      {
        value: 'VIDEO_VIEWS',
        label: 'Video Views',
        description: 'Get more people to watch your videos'
      },
      {
        value: 'BRAND_AWARENESS',
        label: 'Brand Awareness',
        description: 'Increase awareness of your brand'
      }
    ];
  }
}

export const metaAdsService = new MetaAdsService();
export default metaAdsService;



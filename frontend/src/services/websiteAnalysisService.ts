import { apiClient } from './api';

export interface WebsiteAnalysisResult {
  id: string;
  url: string;
  businessType: string;
  industry: string;
  targetAudience: {
    demographics: string[];
    interests: string[];
    behaviors: string[];
  };
  brandVoice: {
    tone: string;
    personality: string[];
    values: string[];
  };
  competitiveAdvantages: string[];
  marketingOpportunities: {
    channels: string[];
    strategies: string[];
    keywords: string[];
  };
  contentThemes: string[];
  recommendedBudget: {
    min: number;
    max: number;
    allocation: {
      search: number;
      social: number;
      display: number;
    };
  };
  confidence: number;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
}

export interface WebsiteAnalysisOptions {
  includeCompetitorAnalysis?: boolean;
  includeKeywordResearch?: boolean;
  depth?: 'basic' | 'comprehensive';
}

class WebsiteAnalysisService {
  /**
   * Start website analysis
   */
  async analyzeWebsite(url: string, options?: WebsiteAnalysisOptions): Promise<WebsiteAnalysisResult> {
    try {
      const response = await apiClient.post('/ai/website-analysis', {
        url,
        options: options || {}
      });

      return response.data.data;
    } catch (error: any) {
      console.error('Website analysis failed:', error);
      throw new Error(error.response?.data?.error || 'Failed to analyze website');
    }
  }

  /**
   * Get website analysis by ID
   */
  async getAnalysis(analysisId: string): Promise<WebsiteAnalysisResult> {
    try {
      const response = await apiClient.get(`/ai/website-analysis/${analysisId}`);
      return response.data.data;
    } catch (error: any) {
      console.error('Failed to get website analysis:', error);
      throw new Error(error.response?.data?.error || 'Failed to get website analysis');
    }
  }

  /**
   * Get user's website analysis history
   */
  async getAnalysisHistory(page = 1, limit = 20): Promise<{
    analyses: WebsiteAnalysisResult[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    try {
      const response = await apiClient.get('/ai/website-analysis', {
        params: { page, limit }
      });
      return response.data.data;
    } catch (error: any) {
      console.error('Failed to get analysis history:', error);
      throw new Error(error.response?.data?.error || 'Failed to get analysis history');
    }
  }

  /**
   * Get the most recent completed analysis for a URL
   */
  async getRecentAnalysis(url?: string): Promise<WebsiteAnalysisResult | null> {
    try {
      const history = await this.getAnalysisHistory(1, 10);
      
      if (url) {
        // Find most recent analysis for specific URL
        const analysis = history.analyses.find(
          a => a.url === url && a.status === 'completed'
        );
        return analysis || null;
      } else {
        // Return most recent completed analysis
        const analysis = history.analyses.find(a => a.status === 'completed');
        return analysis || null;
      }
    } catch (error) {
      console.error('Failed to get recent analysis:', error);
      return null;
    }
  }

  /**
   * Quick website analysis for immediate use
   */
  async quickAnalyze(url: string): Promise<WebsiteAnalysisResult> {
    try {
      const response = await apiClient.post('/ai/quick-analyze', { url });
      return response.data.data;
    } catch (error: any) {
      console.error('Quick analysis failed:', error);
      throw new Error(error.response?.data?.error || 'Failed to perform quick analysis');
    }
  }

  /**
   * Test if a website is accessible for analysis
   */
  async testWebsiteAccess(url: string): Promise<{ accessible: boolean; error?: string }> {
    try {
      const response = await apiClient.post('/ai/test-website-access', { url });
      return response.data.data;
    } catch (error: any) {
      console.error('Website access test failed:', error);
      return {
        accessible: false,
        error: error.response?.data?.error || 'Failed to test website access'
      };
    }
  }
}

export const websiteAnalysisService = new WebsiteAnalysisService();

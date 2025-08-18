import { AIService, AIResponse, AIModel } from './types';
import { apiClient } from '../api';

interface TargetingData {
  ageRange: [number, number];
  gender: string;
  languages: string[];
  locations: Array<{
    id: string;
    name: string;
    type: string;
    population?: number;
  }>;
  interests: Array<{
    id: string;
    name: string;
    category: string;
  }>;
  behaviors: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  customAudiences: string[];
  deviceTypes: string;
  excludeMobile: boolean;
}

interface AITargetingResponse {
  targeting: TargetingData;
  explanation: string;
  confidence: number;
}

interface AudienceTargetingPayload {
  websiteAnalysisId: string;
  campaignObjective?: string;
  adAccountIds?: string[];
  targetMarkets?: string[];
}

interface GeminiConfig {
  baseUrl: string;
  model: string;
  maxTokens: number;
}

export class GeminiService implements AIService {
  private model: string;
  private maxTokens: number;

  constructor(config?: Partial<GeminiConfig>) {
    this.model = config?.model || 'gemini-pro';
    this.maxTokens = config?.maxTokens || 2000;
  }

  async generateTargeting(
    campaignDescription: string,
    campaignObjective?: string,
    websiteAnalysisId?: string,
    adAccountIds?: string[],
    targetMarkets?: string[]
  ): Promise<AIResponse> {
    try {
      // Use placeholder websiteAnalysisId if not provided
      const payload: AudienceTargetingPayload = {
        websiteAnalysisId: websiteAnalysisId || '00000000-0000-0000-0000-000000000000',
        campaignObjective,
        adAccountIds: adAccountIds || [],
        targetMarkets: targetMarkets || ['US']
      };

      const response = await apiClient.post('/ai/recommendations/audience-targeting', payload);

      // Transform backend response to match expected targeting structure
      const backendData = response.data.data;
      const targetingData = {
        targeting: {
          ageRange: backendData.demographics?.ageRange || [25, 45],
          gender: backendData.demographics?.gender || 'all',
          languages: backendData.demographics?.languages || ['English'],
          locations: backendData.locations || [{
            id: 'us',
            name: 'United States',
            type: 'country',
            population: 331000000
          }],
          interests: backendData.interests || [],
          behaviors: backendData.behaviors || [],
          customAudiences: backendData.customAudiences || [],
          deviceTypes: backendData.deviceTypes || 'all',
          excludeMobile: backendData.excludeMobile || false
        },
        explanation: backendData.explanation || 'AI-generated targeting recommendations',
        confidence: backendData.confidence || 0.8
      };

      return {
        success: true,
        data: targetingData,
        model: this.model,
        usage: {
          promptTokens: campaignDescription.length,
          completionTokens: JSON.stringify(targetingData).length,
          totalTokens: campaignDescription.length + JSON.stringify(targetingData).length
        }
      };
    } catch (error: any) {
      console.error('API request error:', error);
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to generate targeting',
        model: this.model
      };
    }
  }

  // Legacy method for backward compatibility
  async generateMockTargeting(
    campaignDescription: string,
    campaignObjective?: string,
    websiteAnalysisId?: string
  ): Promise<AITargetingResponse> {
    const response = await this.generateTargeting(
      campaignDescription,
      campaignObjective,
      websiteAnalysisId
    );
    
    if (response.success) {
      return {
        targeting: response.data.targeting || response.data,
        explanation: response.data.explanation || 'AI-generated targeting suggestions',
        confidence: response.data.confidence || 0.8
      };
    } else {
      // Fallback mock data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        targeting: {
          ageRange: [25, 45],
          gender: 'all',
          languages: ['English'],
          locations: [
            {
              id: 'us',
              name: 'United States',
              type: 'country',
              population: 331000000
            }
          ],
          interests: [
            {
              id: 'tech',
              name: 'Technology',
              category: 'Technology'
            }
          ],
          behaviors: [
            {
              id: 'online_shoppers',
              name: 'Online Shoppers',
              description: 'People who frequently shop online'
            }
          ],
          customAudiences: ['Website Visitors'],
          deviceTypes: 'all',
          excludeMobile: false,
        },
        explanation: `Fallback targeting for "${campaignDescription}"`,
        confidence: 0.6,
      };
    }
  }

  async getAvailableModels(): Promise<AIModel[]> {
    try {
      const response = await apiClient.get('/ai/models');

      return response.data.data.map((model: any) => ({
        id: model.id,
        name: model.name,
        description: model.description,
        maxTokens: this.maxTokens,
        provider: 'google',
        available: model.available
      }));
    } catch (error) {
      console.error('Failed to fetch available models:', error);
      // Return fallback models
      return [
        {
          id: 'gemini-pro',
          name: 'Gemini Pro',
          description: 'Google\'s most capable model for complex reasoning tasks',
          maxTokens: this.maxTokens,
          provider: 'google',
          available: false
        }
      ];
    }
  }

  isConfigured(): boolean {
    return true;
  }
}

export const geminiService = new GeminiService();
export type { TargetingData, AITargetingResponse };
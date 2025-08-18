export interface AIService {
  generateTargeting(
    campaignDescription: string,
    campaignObjective?: string,
    websiteAnalysisId?: string,
    adAccountIds?: string[],
    targetMarkets?: string[]
  ): Promise<AIResponse>;
  getAvailableModels(): Promise<AIModel[]>;
  isConfigured(): boolean;
}

export interface AIResponse {
  success: boolean;
  data?: any;
  error?: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface AIModel {
  id: string;
  name: string;
  description: string;
  maxTokens: number;
  provider: string;
  available: boolean;
}

export interface AIUsageStats {
  totalRequests: number;
  totalTokens: number;
  totalCost: number;
  averageResponseTime: number;
  successRate: number;
}

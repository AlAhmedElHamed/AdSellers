import { api } from './api'
import type { 
  Campaign, 
  OptimizationRecommendation, 
  PredictiveAnalytics,
  BidOptimization,
  AudienceOptimization,
  CreativeOptimization,
  BudgetOptimization
} from '@/types/ai-optimization'

/**
 * AI-Powered Campaign Optimization Service
 * Provides intelligent recommendations and automated optimizations
 */
export class AIOptimizationService {
  
  /**
   * Get AI-powered optimization recommendations for a campaign
   */
  async getOptimizationRecommendations(campaignId: string): Promise<OptimizationRecommendation[]> {
    try {
      const response = await api.get(`/ai/campaigns/${campaignId}/recommendations`)
      return response.data
    } catch (error) {
      console.error('Failed to get optimization recommendations:', error)
      throw error
    }
  }

  /**
   * Apply AI optimization recommendations to a campaign
   */
  async applyOptimizations(
    campaignId: string, 
    optimizations: string[]
  ): Promise<{ success: boolean; appliedCount: number; errors?: string[] }> {
    try {
      const response = await api.post(`/ai/campaigns/${campaignId}/apply-optimizations`, {
        optimizations
      })
      return response.data
    } catch (error) {
      console.error('Failed to apply optimizations:', error)
      throw error
    }
  }

  /**
   * Get predictive analytics for campaign performance
   */
  async getPredictiveAnalytics(campaignId: string, timeframe: string = '30d'): Promise<PredictiveAnalytics> {
    try {
      const response = await api.get(`/ai/campaigns/${campaignId}/predictions`, {
        params: { timeframe }
      })
      return response.data
    } catch (error) {
      console.error('Failed to get predictive analytics:', error)
      throw error
    }
  }

  /**
   * Get AI-powered bid optimization recommendations
   */
  async getBidOptimization(campaignId: string): Promise<BidOptimization> {
    try {
      const response = await api.get(`/ai/campaigns/${campaignId}/bid-optimization`)
      return response.data
    } catch (error) {
      console.error('Failed to get bid optimization:', error)
      throw error
    }
  }

  /**
   * Get audience targeting optimization recommendations
   */
  async getAudienceOptimization(campaignId: string): Promise<AudienceOptimization> {
    try {
      const response = await api.get(`/ai/campaigns/${campaignId}/audience-optimization`)
      return response.data
    } catch (error) {
      console.error('Failed to get audience optimization:', error)
      throw error
    }
  }

  /**
   * Get creative performance optimization recommendations
   */
  async getCreativeOptimization(campaignId: string): Promise<CreativeOptimization> {
    try {
      const response = await api.get(`/ai/campaigns/${campaignId}/creative-optimization`)
      return response.data
    } catch (error) {
      console.error('Failed to get creative optimization:', error)
      throw error
    }
  }

  /**
   * Get budget allocation optimization recommendations
   */
  async getBudgetOptimization(teamId: string): Promise<BudgetOptimization> {
    try {
      const response = await api.get(`/ai/teams/${teamId}/budget-optimization`)
      return response.data
    } catch (error) {
      console.error('Failed to get budget optimization:', error)
      throw error
    }
  }

  /**
   * Generate AI-powered campaign insights and recommendations
   */
  async generateCampaignInsights(campaignId: string): Promise<{
    insights: string[]
    recommendations: OptimizationRecommendation[]
    riskFactors: string[]
    opportunities: string[]
  }> {
    try {
      const response = await api.post(`/ai/campaigns/${campaignId}/generate-insights`)
      return response.data
    } catch (error) {
      console.error('Failed to generate campaign insights:', error)
      throw error
    }
  }

  /**
   * Get AI-powered competitor analysis
   */
  async getCompetitorAnalysis(campaignId: string): Promise<{
    competitors: Array<{
      name: string
      estimatedSpend: number
      marketShare: number
      strengths: string[]
      weaknesses: string[]
    }>
    recommendations: string[]
    opportunities: string[]
  }> {
    try {
      const response = await api.get(`/ai/campaigns/${campaignId}/competitor-analysis`)
      return response.data
    } catch (error) {
      console.error('Failed to get competitor analysis:', error)
      throw error
    }
  }

  /**
   * Get AI-powered seasonal trend analysis
   */
  async getSeasonalTrends(industry: string, timeframe: string = '12m'): Promise<{
    trends: Array<{
      period: string
      expectedPerformance: number
      confidence: number
      recommendations: string[]
    }>
    seasonalFactors: Record<string, number>
    bestPeriods: string[]
  }> {
    try {
      const response = await api.get('/ai/trends/seasonal', {
        params: { industry, timeframe }
      })
      return response.data
    } catch (error) {
      console.error('Failed to get seasonal trends:', error)
      throw error
    }
  }

  /**
   * Get AI-powered performance forecasting
   */
  async getPerformanceForecast(
    campaignId: string, 
    forecastDays: number = 30
  ): Promise<{
    forecast: Array<{
      date: string
      predictedSpend: number
      predictedRevenue: number
      predictedROAS: number
      confidence: number
    }>
    totalPredictions: {
      spend: number
      revenue: number
      roas: number
      leads: number
    }
    confidenceLevel: number
  }> {
    try {
      const response = await api.get(`/ai/campaigns/${campaignId}/forecast`, {
        params: { days: forecastDays }
      })
      return response.data
    } catch (error) {
      console.error('Failed to get performance forecast:', error)
      throw error
    }
  }

  /**
   * Get AI-powered anomaly detection
   */
  async getAnomalyDetection(campaignId: string): Promise<{
    anomalies: Array<{
      type: 'performance_drop' | 'cost_spike' | 'conversion_anomaly' | 'traffic_anomaly'
      severity: 'low' | 'medium' | 'high' | 'critical'
      description: string
      detectedAt: string
      affectedMetrics: string[]
      suggestedActions: string[]
    }>
    overallHealth: 'healthy' | 'warning' | 'critical'
    recommendations: string[]
  }> {
    try {
      const response = await api.get(`/ai/campaigns/${campaignId}/anomaly-detection`)
      return response.data
    } catch (error) {
      console.error('Failed to get anomaly detection:', error)
      throw error
    }
  }

  /**
   * Get AI-powered optimization score for a campaign
   */
  async getOptimizationScore(campaignId: string): Promise<{
    overallScore: number
    categoryScores: {
      bidding: number
      targeting: number
      creative: number
      budget: number
      timing: number
    }
    improvementAreas: Array<{
      category: string
      currentScore: number
      potentialScore: number
      recommendations: string[]
    }>
  }> {
    try {
      const response = await api.get(`/ai/campaigns/${campaignId}/optimization-score`)
      return response.data
    } catch (error) {
      console.error('Failed to get optimization score:', error)
      throw error
    }
  }

  /**
   * Enable or disable auto-optimization for a campaign
   */
  async toggleAutoOptimization(
    campaignId: string, 
    enabled: boolean,
    settings?: {
      maxBidIncrease?: number
      maxBudgetIncrease?: number
      enabledOptimizations?: string[]
    }
  ): Promise<{ success: boolean; message: string }> {
    try {
      const response = await api.post(`/ai/campaigns/${campaignId}/auto-optimization`, {
        enabled,
        settings
      })
      return response.data
    } catch (error) {
      console.error('Failed to toggle auto-optimization:', error)
      throw error
    }
  }
}

export const aiOptimizationService = new AIOptimizationService()



import { apiClient } from './api'

export interface WebsiteContent {
  title?: string
  headings?: string[]
  bodyText?: string
  links?: string[]
  contactInfo?: {
    email?: string
    phone?: string
    address?: string
  }
  businessIndicators?: {
    hasEcommerce?: boolean
    hasBooking?: boolean
    hasContactForm?: boolean
    hasPricing?: boolean
  }
  performanceMetrics?: {
    loadTime?: number
    mobileOptimized?: boolean
    seoScore?: number
  }
}

export interface BusinessClassification {
  businessType: string
  industry: string
  targetMarket: string
  confidence?: number
  keyServices?: string[]
  businessModel?: string
}

export interface BrandVoiceAnalysis {
  tone: string
  style: string
  keyMessages?: string[]
  brandPersonality?: string[]
  communicationStyle?: string
}

export interface CompetitorAnalysis {
  competitors?: string[]
  competitiveAdvantages?: string[]
  marketPosition?: string
  differentiators?: string[]
}

export interface AIAnalysisResult {
  id: string
  url: string
  status: 'completed' | 'failed' | 'partial'
  websiteContent?: WebsiteContent
  businessClassification?: BusinessClassification
  brandVoice?: BrandVoiceAnalysis
  competitorAnalysis?: CompetitorAnalysis
  createdAt: string
  updatedAt: string
  error?: string
}

export interface CampaignRecommendation {
  id: string
  campaignName: string
  platform: string
  objective: string
  budget: number
  targetAudience: string
  adCopy?: string
  keywords?: string[]
  demographics?: {
    ageRange?: string
    gender?: string
    interests?: string[]
    locations?: string[]
  }
  creativeRecommendations?: {
    imageStyle?: string
    videoLength?: string
    callToAction?: string
  }
  confidence?: number
  reasoning?: string
}

export interface QuickAnalysisResult {
  success: boolean
  data?: {
    title?: string
    headings?: string[]
    bodyText?: string
    links?: string[]
    contactInfo?: any
    businessIndicators?: any
    performanceMetrics?: any
  }
  error?: {
    code: string
    message: string
    statusCode: number
  }
}

class AIService {
  /**
   * Perform quick website analysis
   */
  async quickAnalyze(url: string): Promise<QuickAnalysisResult> {
    try {
      const response = await apiClient.post('/ai/quick-analyze', { url })
      return response.data
    } catch (error: any) {
      console.error('Quick analysis failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to analyze website')
    }
  }

  /**
   * Perform comprehensive website analysis
   */
  async analyzeWebsite(url: string): Promise<AIAnalysisResult> {
    try {
      const response = await apiClient.post('/ai/analyze', { url })
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Analysis failed')
      }
      
      return response.data.data
    } catch (error: any) {
      console.error('Website analysis failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to analyze website')
    }
  }

  /**
   * Get analysis result by ID
   */
  async getAnalysisResult(analysisId: string): Promise<AIAnalysisResult> {
    try {
      const response = await apiClient.get(`/ai/analysis/${analysisId}`)
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to get analysis result')
      }
      
      return response.data.data
    } catch (error: any) {
      console.error('Get analysis result failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to get analysis result')
    }
  }

  /**
   * Generate campaign recommendations based on analysis
   */
  async generateRecommendations(analysisId: string): Promise<CampaignRecommendation[]> {
    try {
      const response = await apiClient.post('/ai/recommendations', { analysisId })
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to generate recommendations')
      }
      
      return response.data.data
    } catch (error: any) {
      console.error('Generate recommendations failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to generate recommendations')
    }
  }

  /**
   * Get existing recommendations for an analysis
   */
  async getRecommendations(analysisId: string): Promise<CampaignRecommendation[]> {
    try {
      const response = await apiClient.get(`/ai/recommendations/${analysisId}`)
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to get recommendations')
      }
      
      return response.data.data
    } catch (error: any) {
      console.error('Get recommendations failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to get recommendations')
    }
  }

  // ALPHA PHASE METHODS

  /**
   * Perform advanced content analysis
   */
  async performAdvancedContentAnalysis(websiteContent: WebsiteContent): Promise<any> {
    try {
      const response = await apiClient.post('/ai/alpha/advanced-content-analysis', {
        websiteContent
      })
      return response.data.data
    } catch (error: any) {
      console.error('Advanced content analysis failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to perform advanced content analysis')
    }
  }

  /**
   * Research competitors
   */
  async researchCompetitors(websiteContent: WebsiteContent, maxCompetitors: number = 5): Promise<any> {
    try {
      const response = await apiClient.post('/ai/alpha/competitor-research', {
        websiteContent,
        maxCompetitors
      })
      return response.data.data
    } catch (error: any) {
      console.error('Competitor research failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to research competitors')
    }
  }

  /**
   * Get industry benchmark data
   */
  async getIndustryBenchmark(industry: string, businessType: string): Promise<any> {
    try {
      const response = await apiClient.post('/ai/alpha/industry-benchmark', {
        industry,
        businessType
      })
      return response.data.data
    } catch (error: any) {
      console.error('Industry benchmark failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to get industry benchmark')
    }
  }

  /**
   * Generate smart recommendations
   */
  async generateSmartRecommendations(context: any): Promise<any> {
    try {
      const response = await apiClient.post('/ai/alpha/smart-recommendations', {
        context
      })
      return response.data.data
    } catch (error: any) {
      console.error('Smart recommendations failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to generate smart recommendations')
    }
  }

  /**
   * Process AI request through multi-provider system
   */
  async processAIRequest(request: any): Promise<any> {
    try {
      const response = await apiClient.post('/ai/alpha/process-request', {
        request
      })
      return response.data.data
    } catch (error: any) {
      console.error('AI request processing failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to process AI request')
    }
  }

  /**
   * Get AI usage statistics
   */
  async getAIUsageStats(): Promise<any> {
    try {
      const response = await apiClient.get('/ai/alpha/usage-stats')
      return response.data.data
    } catch (error: any) {
      console.error('AI usage stats failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to get AI usage stats')
    }
  }

  /**
   * Get AI provider status
   */
  async getAIProviderStatus(): Promise<any> {
    try {
      const response = await apiClient.get('/ai/alpha/provider-status')
      return response.data.data
    } catch (error: any) {
      console.error('AI provider status failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to get AI provider status')
    }
  }

  /**
   * Get user's analysis history
   */
  async getAnalysisHistory(limit = 10, offset = 0): Promise<{
    analyses: AIAnalysisResult[]
    total: number
    hasMore: boolean
  }> {
    try {
      const response = await apiClient.get('/ai/history', {
        params: { limit, offset }
      })
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to get analysis history')
      }
      
      return response.data.data
    } catch (error: any) {
      console.error('Get analysis history failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to get analysis history')
    }
  }

  /**
   * Delete an analysis
   */
  async deleteAnalysis(analysisId: string): Promise<void> {
    try {
      const response = await apiClient.delete(`/ai/analysis/${analysisId}`)
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to delete analysis')
      }
    } catch (error: any) {
      console.error('Delete analysis failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to delete analysis')
    }
  }

  /**
   * Check AI service health
   */
  async checkHealth(): Promise<{
    status: string
    services: {
      openai: boolean
      claude: boolean
      websiteAnalyzer: boolean
    }
    timestamp: string
  }> {
    try {
      const response = await apiClient.get('/ai/health')
      return response.data
    } catch (error: any) {
      console.error('AI health check failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to check AI service health')
    }
  }

  /**
   * Initialize AI services (admin only)
   */
  async initializeServices(): Promise<void> {
    try {
      const response = await apiClient.post('/ai/initialize')
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to initialize AI services')
      }
    } catch (error: any) {
      console.error('Initialize AI services failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to initialize AI services')
    }
  }

  /**
   * Get AI service configuration (admin only)
   */
  async getConfiguration(): Promise<{
    openai: {
      enabled: boolean
      model: string
      maxTokens: number
    }
    claude: {
      enabled: boolean
      model: string
      maxTokens: number
    }
    websiteAnalyzer: {
      enabled: boolean
      timeout: number
      maxRetries: number
    }
  }> {
    try {
      const response = await apiClient.get('/ai/config')
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to get AI configuration')
      }
      
      return response.data.data
    } catch (error: any) {
      console.error('Get AI configuration failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to get AI configuration')
    }
  }

  /**
   * Update AI service configuration (admin only)
   */
  async updateConfiguration(config: any): Promise<void> {
    try {
      const response = await apiClient.put('/ai/config', config)
      
      if (!response.data.success) {
        throw new Error(response.data.error?.message || 'Failed to update AI configuration')
      }
    } catch (error: any) {
      console.error('Update AI configuration failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to update AI configuration')
    }
  }

  // BETA PHASE METHODS

  /**
   * Generate ad copy variations
   */
  async generateAdCopy(request: {
    productName: string
    targetAudience: string
    platform: string
    campaignGoal?: string
    tone?: string
    keyFeatures?: string
    variationCount?: number
  }): Promise<any> {
    try {
      const response = await apiClient.post('/ai/beta/generate-ad-copy', {
        request
      })
      return response.data
    } catch (error: any) {
      console.error('Ad copy generation failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to generate ad copy')
    }
  }

  /**
   * Generate creative asset suggestions
   */
  async generateCreativeAssetSuggestions(request: {
    businessInfo: {
      name: string
      industry: string
      targetAudience: string
      valueProposition: string
      brandVoice: {
        tone: string[]
      }
    }
    productInfo: {
      name: string
      benefits: string[]
    }
    platform: string
    campaignType: string
  }): Promise<any> {
    try {
      const response = await apiClient.post('/ai/beta/creative-asset-suggestions', request)
      return response.data
    } catch (error: any) {
      console.error('Creative asset suggestions failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to generate creative asset suggestions')
    }
  }

  /**
   * Optimize ad copy for specific audience
   */
  async optimizeAdCopyForAudience(request: {
    originalCopy: string
    targetAudience: string
    platform?: string
    goals?: string[]
  }): Promise<any> {
    try {
      const response = await apiClient.post('/ai/beta/optimize-for-audience', {
        request
      })
      return response.data
    } catch (error: any) {
      console.error('Ad copy optimization failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to optimize ad copy')
    }
  }

  /**
   * Generate personalized content
   */
  async generatePersonalizedContent(request: {
    contentType: string
    userProfile: any
    context?: any
  }): Promise<any> {
    try {
      const response = await apiClient.post('/ai/beta/personalize-content', {
        request
      })
      return response.data
    } catch (error: any) {
      console.error('Personalized content generation failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to generate personalized content')
    }
  }

  // BETA.2 PHASE METHODS - Performance Analytics

  /**
   * Analyze campaign performance data
   */
  async analyzePerformance(campaignData: any[]): Promise<any> {
    try {
      const response = await apiClient.post('/ai/beta2/analyze-performance', {
        campaignData
      })
      return response.data
    } catch (error: any) {
      console.error('Performance analysis failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to analyze performance data')
    }
  }

  /**
   * Generate predictive performance models
   */
  async generatePredictiveModel(campaignData: any[]): Promise<any> {
    try {
      const response = await apiClient.post('/ai/beta2/generate-predictive-model', {
        campaignData
      })
      return response.data
    } catch (error: any) {
      console.error('Predictive model generation failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to generate predictive model')
    }
  }

  /**
   * Generate optimization recommendations
   */
  async generateOptimizationRecommendations(campaignData: any[]): Promise<any> {
    try {
      const response = await apiClient.post('/ai/beta2/optimization-recommendations', {
        campaignData
      })
      return response.data
    } catch (error: any) {
      console.error('Optimization recommendations failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to generate optimization recommendations')
    }
  }

  /**
   * Predict ROI for different budget scenarios
   */
  async predictROI(campaignData: any[], budgetScenarios: number[]): Promise<any> {
    try {
      const response = await apiClient.post('/ai/beta2/predict-roi', {
        campaignData,
        budgetScenarios
      })
      return response.data
    } catch (error: any) {
      console.error('ROI prediction failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to predict ROI')
    }
  }

  // CONTINUOUS LEARNING SYSTEM METHODS

  /**
   * Collect performance feedback for continuous learning
   */
  async collectPerformanceFeedback(feedback: {
    campaignId: string
    actualPerformance: any
    predictedPerformance: any
    userRating?: number
    comments?: string
  }): Promise<any> {
    try {
      const response = await apiClient.post('/ai/continuous-learning/collect-feedback', feedback)
      return response.data
    } catch (error: any) {
      console.error('Performance feedback collection failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to collect performance feedback')
    }
  }

  /**
   * Process feedback pipeline for model improvement
   */
  async processFeedbackPipeline(): Promise<any> {
    try {
      const response = await apiClient.post('/ai/continuous-learning/process-feedback')
      return response.data
    } catch (error: any) {
      console.error('Feedback pipeline processing failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to process feedback pipeline')
    }
  }

  /**
   * Track user behavior patterns
   */
  async trackUserBehavior(behaviorData: {
    userId: string
    sessionId: string
    actions: any[]
    preferences: any
    timestamp: string
  }): Promise<any> {
    try {
      const response = await apiClient.post('/ai/continuous-learning/track-behavior', behaviorData)
      return response.data
    } catch (error: any) {
      console.error('User behavior tracking failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to track user behavior')
    }
  }

  /**
   * Generate personalized recommendations based on learning
   */
  async generatePersonalizedRecommendations(userId: string): Promise<any> {
    try {
      const response = await apiClient.post('/ai/continuous-learning/personalized-recommendations', { userId })
      return response.data
    } catch (error: any) {
      console.error('Personalized recommendations generation failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to generate personalized recommendations')
    }
  }

  /**
   * Monitor industry trends for adaptive learning
   */
  async monitorIndustryTrends(): Promise<any> {
    try {
      const response = await apiClient.get('/ai/continuous-learning/industry-trends')
      return response.data
    } catch (error: any) {
      console.error('Industry trends monitoring failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to monitor industry trends')
    }
  }

  /**
   * Adapt to seasonal patterns
   */
  async adaptToSeasonalPatterns(): Promise<any> {
    try {
      const response = await apiClient.post('/ai/continuous-learning/seasonal-adaptation')
      return response.data
    } catch (error: any) {
      console.error('Seasonal adaptation failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to adapt to seasonal patterns')
    }
  }

  /**
   * Aggregate anonymized cross-client data
   */
  async aggregateAnonymizedData(): Promise<any> {
    try {
      const response = await apiClient.post('/ai/continuous-learning/aggregate-data')
      return response.data
    } catch (error: any) {
      console.error('Anonymized data aggregation failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to aggregate anonymized data')
    }
  }

  /**
   * Generate collective intelligence insights
   */
  async generateCollectiveIntelligence(): Promise<any> {
    try {
      const response = await apiClient.get('/ai/continuous-learning/collective-intelligence')
      return response.data
    } catch (error: any) {
      console.error('Collective intelligence generation failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to generate collective intelligence')
    }
  }

  // ALPHA.2 PHASE METHODS - Smart Decision Wizards

  /**
   * Edit campaign plan with AI assistance
   */
  async editCampaignPlan(planData: any, editInstructions: string): Promise<any> {
    try {
      const response = await apiClient.post('/ai/alpha2/edit-plan', {
        planData,
        editInstructions
      })
      return response.data
    } catch (error: any) {
      console.error('Campaign plan editing failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to edit campaign plan')
    }
  }

  /**
   * Generate alternative campaign strategies
   */
  async generateAlternativeStrategies(originalPlan: any, priorities: string[]): Promise<any> {
    try {
      const response = await apiClient.post('/ai/alpha2/generate-alternatives', {
        originalPlan,
        priorities
      })
      return response.data
    } catch (error: any) {
      console.error('Alternative strategy generation failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to generate alternative strategies')
    }
  }

  /**
   * Export strategy comparison data
   */
  async exportStrategyComparison(strategies: any[], format: 'pdf' | 'excel' | 'json' = 'json'): Promise<any> {
    try {
      const response = await apiClient.post('/ai/alpha2/export-comparison', {
        strategies,
        format
      })
      return response.data
    } catch (error: any) {
      console.error('Strategy comparison export failed:', error)
      throw new Error(error.response?.data?.error?.message || 'Failed to export strategy comparison')
    }
  }
}

export const aiService = new AIService()
export default aiService



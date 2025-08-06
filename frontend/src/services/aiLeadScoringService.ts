/**
 * AI Lead Scoring Service for AdSellers
 * Provides machine learning-based lead scoring and qualification
 */

import { useApi } from '@/plugins/api'
import type { Lead } from '@/types/lead'

export interface LeadScoringModel {
  id: string
  name: string
  version: string
  accuracy: number
  features: string[]
  lastTrained: Date
  status: 'active' | 'training' | 'inactive'
  modelType: 'classification' | 'regression' | 'ensemble'
}

export interface ScoringFeature {
  id: string
  name: string
  category: 'demographic' | 'behavioral' | 'engagement' | 'firmographic' | 'temporal'
  weight: number
  importance: number
  dataType: 'numeric' | 'categorical' | 'boolean' | 'text'
  description: string
}

export interface LeadScore {
  leadId: string
  score: number
  confidence: number
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  factors: Array<{
    feature: string
    impact: number
    value: any
    explanation: string
  }>
  predictions: {
    conversionProbability: number
    expectedValue: number
    timeToConvert: number
    churnRisk: number
  }
  recommendations: string[]
  lastUpdated: Date
}

export interface ScoringRule {
  id: string
  name: string
  condition: string
  action: 'increase' | 'decrease' | 'set'
  value: number
  priority: number
  enabled: boolean
  description: string
}

export interface ModelTrainingData {
  features: Record<string, any>[]
  labels: number[]
  validationSplit: number
  epochs: number
  batchSize: number
  learningRate: number
}

export interface ModelPerformance {
  accuracy: number
  precision: number
  recall: number
  f1Score: number
  auc: number
  confusionMatrix: number[][]
  featureImportance: Array<{
    feature: string
    importance: number
  }>
}

class AILeadScoringService {
  private api = useApi()
  private currentModel: LeadScoringModel | null = null
  private scoringCache = new Map<string, LeadScore>()

  /**
   * Initialize the AI lead scoring service
   */
  async initialize(): Promise<void> {
    try {
      this.currentModel = await this.getCurrentModel()
      // AI Lead Scoring Service initialized with model
    } catch (error) {
      console.error('Failed to initialize AI Lead Scoring Service:', error)
      // Use fallback rule-based scoring
      this.currentModel = this.createFallbackModel()
    }
  }

  /**
   * Score a single lead using AI model
   */
  async scoreLead(lead: Lead): Promise<LeadScore> {
    try {
      // Check cache first
      const cached = this.scoringCache.get(lead.id)
      if (cached && this.isCacheValid(cached)) {
        return cached
      }

      // Extract features from lead data
      const features = this.extractFeatures(lead)

      // Get AI prediction
      const prediction = await this.predictWithModel(features)

      // Create lead score
      const leadScore: LeadScore = {
        leadId: lead.id,
        score: Math.round(prediction.score * 100),
        confidence: prediction.confidence,
        grade: this.scoreToGrade(prediction.score),
        factors: this.explainScore(features, prediction),
        predictions: {
          conversionProbability: prediction.conversionProbability,
          expectedValue: prediction.expectedValue,
          timeToConvert: prediction.timeToConvert,
          churnRisk: prediction.churnRisk
        },
        recommendations: this.generateRecommendations(prediction, features),
        lastUpdated: new Date()
      }

      // Cache the result
      this.scoringCache.set(lead.id, leadScore)

      return leadScore
    } catch (error) {
      console.error('Failed to score lead:', error)
      // Fallback to rule-based scoring
      return this.fallbackScoring(lead)
    }
  }

  /**
   * Score multiple leads in batch
   */
  async scoreLeads(leads: Lead[]): Promise<LeadScore[]> {
    const batchSize = 50
    const results: LeadScore[] = []

    for (let i = 0; i < leads.length; i += batchSize) {
      const batch = leads.slice(i, i + batchSize)
      const batchResults = await Promise.all(
        batch.map(lead => this.scoreLead(lead))
      )
      results.push(...batchResults)
    }

    return results
  }

  /**
   * Get available scoring models
   */
  async getModels(): Promise<LeadScoringModel[]> {
    try {
      const response = await this.api.get<LeadScoringModel[]>('/api/v1/ai/models/lead-scoring')
      return response
    } catch (error) {
      console.error('Failed to fetch scoring models:', error)
      return [this.createFallbackModel()]
    }
  }

  /**
   * Get current active model
   */
  async getCurrentModel(): Promise<LeadScoringModel> {
    try {
      const response = await this.api.get<LeadScoringModel>('/api/v1/ai/models/lead-scoring/current')
      return response
    } catch (error) {
      console.error('Failed to get current model:', error)
      return this.createFallbackModel()
    }
  }

  /**
   * Switch to a different model
   */
  async switchModel(modelId: string): Promise<void> {
    try {
      await this.api.post(`/api/v1/ai/models/lead-scoring/${modelId}/activate`)
      this.currentModel = await this.getCurrentModel()
      this.clearCache()
    } catch (error) {
      console.error('Failed to switch model:', error)
      throw error
    }
  }

  /**
   * Train a new model with provided data
   */
  async trainModel(
    name: string,
    trainingData: ModelTrainingData,
    onProgress?: (progress: number) => void
  ): Promise<LeadScoringModel> {
    try {
      const response = await this.api.post<{ jobId: string }>('/api/v1/ai/models/lead-scoring/train', {
        name,
        trainingData
      })

      // Poll for training progress
      const model = await this.pollTrainingProgress(response.jobId, onProgress)
      return model
    } catch (error) {
      console.error('Failed to train model:', error)
      throw error
    }
  }

  /**
   * Get model performance metrics
   */
  async getModelPerformance(modelId: string): Promise<ModelPerformance> {
    try {
      const response = await this.api.get<ModelPerformance>(`/api/v1/ai/models/lead-scoring/${modelId}/performance`)
      return response
    } catch (error) {
      console.error('Failed to get model performance:', error)
      throw error
    }
  }

  /**
   * Get scoring features and their importance
   */
  async getScoringFeatures(): Promise<ScoringFeature[]> {
    try {
      const response = await this.api.get<ScoringFeature[]>('/api/v1/ai/features/lead-scoring')
      return response
    } catch (error) {
      console.error('Failed to get scoring features:', error)
      return this.getDefaultFeatures()
    }
  }

  /**
   * Update feature weights
   */
  async updateFeatureWeights(weights: Record<string, number>): Promise<void> {
    try {
      await this.api.put('/api/v1/ai/features/lead-scoring/weights', { weights })
      this.clearCache() // Clear cache as scoring will change
    } catch (error) {
      console.error('Failed to update feature weights:', error)
      throw error
    }
  }

  /**
   * Get scoring rules
   */
  async getScoringRules(): Promise<ScoringRule[]> {
    try {
      const response = await this.api.get<ScoringRule[]>('/api/v1/ai/rules/lead-scoring')
      return response
    } catch (error) {
      console.error('Failed to get scoring rules:', error)
      return []
    }
  }

  /**
   * Create or update scoring rule
   */
  async saveScoringRule(rule: Omit<ScoringRule, 'id'> | ScoringRule): Promise<ScoringRule> {
    try {
      const isUpdate = 'id' in rule
      const endpoint = isUpdate 
        ? `/api/v1/ai/rules/lead-scoring/${rule.id}`
        : '/api/v1/ai/rules/lead-scoring'
      
      const response = await this.api[isUpdate ? 'put' : 'post']<ScoringRule>(endpoint, rule)
      this.clearCache() // Clear cache as scoring rules changed
      return response
    } catch (error) {
      console.error('Failed to save scoring rule:', error)
      throw error
    }
  }

  /**
   * Delete scoring rule
   */
  async deleteScoringRule(ruleId: string): Promise<void> {
    try {
      await this.api.delete(`/api/v1/ai/rules/lead-scoring/${ruleId}`)
      this.clearCache()
    } catch (error) {
      console.error('Failed to delete scoring rule:', error)
      throw error
    }
  }

  /**
   * Get lead score history
   */
  async getScoreHistory(leadId: string): Promise<Array<{
    score: number
    timestamp: Date
    reason: string
  }>> {
    try {
      const response = await this.api.get(`/api/v1/leads/${leadId}/score-history`)
      return response.map((item: any) => ({
        ...item,
        timestamp: new Date(item.timestamp)
      }))
    } catch (error) {
      console.error('Failed to get score history:', error)
      return []
    }
  }

  /**
   * Explain why a lead received a specific score
   */
  async explainScore(leadId: string): Promise<{
    score: number
    explanation: string
    factors: Array<{
      factor: string
      impact: number
      description: string
    }>
  }> {
    try {
      const response = await this.api.get(`/api/v1/leads/${leadId}/score-explanation`)
      return response
    } catch (error) {
      console.error('Failed to get score explanation:', error)
      throw error
    }
  }

  /**
   * Extract features from lead data
   */
  private extractFeatures(lead: Lead): Record<string, any> {
    return {
      // Demographic features
      age: this.calculateAge(lead.dateOfBirth),
      gender: lead.gender,
      location: lead.location,
      jobTitle: lead.jobTitle,
      company: lead.company,
      industry: lead.industry,

      // Behavioral features
      emailOpens: lead.emailOpens || 0,
      emailClicks: lead.emailClicks || 0,
      websiteVisits: lead.websiteVisits || 0,
      pageViews: lead.pageViews || 0,
      timeOnSite: lead.timeOnSite || 0,
      downloadCount: lead.downloadCount || 0,

      // Engagement features
      lastActivity: this.daysSince(lead.lastActivityAt),
      engagementScore: lead.engagementScore || 0,
      socialMediaActivity: lead.socialMediaActivity || 0,
      eventAttendance: lead.eventAttendance || 0,

      // Firmographic features
      companySize: lead.companySize,
      companyRevenue: lead.companyRevenue,
      companyIndustry: lead.companyIndustry,
      companyLocation: lead.companyLocation,

      // Temporal features
      daysSinceCreated: this.daysSince(lead.createdAt),
      dayOfWeek: new Date().getDay(),
      hourOfDay: new Date().getHours(),
      monthOfYear: new Date().getMonth(),

      // Source features
      source: lead.source,
      campaign: lead.campaign,
      medium: lead.medium,
      referrer: lead.referrer
    }
  }

  /**
   * Make prediction using the current model
   */
  private async predictWithModel(features: Record<string, any>): Promise<{
    score: number
    confidence: number
    conversionProbability: number
    expectedValue: number
    timeToConvert: number
    churnRisk: number
  }> {
    try {
      if (!this.currentModel || this.currentModel.status !== 'active') {
        return this.fallbackPrediction(features)
      }

      const response = await this.api.post('/api/v1/ai/predict/lead-score', {
        modelId: this.currentModel.id,
        features
      })

      return response
    } catch (error) {
      console.error('Model prediction failed:', error)
      return this.fallbackPrediction(features)
    }
  }

  /**
   * Fallback prediction using rule-based scoring
   */
  private fallbackPrediction(features: Record<string, any>): {
    score: number
    confidence: number
    conversionProbability: number
    expectedValue: number
    timeToConvert: number
    churnRisk: number
  } {
    let score = 0.5 // Base score

    // Engagement scoring
    if (features.emailOpens > 5) score += 0.1
    if (features.emailClicks > 2) score += 0.15
    if (features.websiteVisits > 3) score += 0.1
    if (features.timeOnSite > 300) score += 0.1

    // Demographic scoring
    if (features.jobTitle && features.jobTitle.toLowerCase().includes('manager')) score += 0.1
    if (features.companySize && features.companySize > 100) score += 0.1

    // Recency scoring
    if (features.lastActivity < 7) score += 0.1
    else if (features.lastActivity > 30) score -= 0.2

    // Normalize score
    score = Math.max(0, Math.min(1, score))

    return {
      score,
      confidence: 0.7,
      conversionProbability: score * 0.8,
      expectedValue: score * 1000,
      timeToConvert: Math.max(1, 30 - (score * 25)),
      churnRisk: 1 - score
    }
  }

  /**
   * Convert score to letter grade
   */
  private scoreToGrade(score: number): 'A' | 'B' | 'C' | 'D' | 'F' {
    if (score >= 0.9) return 'A'
    if (score >= 0.8) return 'B'
    if (score >= 0.7) return 'C'
    if (score >= 0.6) return 'D'
    return 'F'
  }

  /**
   * Explain score factors
   */
  private explainScore(features: Record<string, any>, prediction: any): Array<{
    feature: string
    impact: number
    value: any
    explanation: string
  }> {
    const factors = []

    // High-impact factors
    if (features.emailClicks > 0) {
      factors.push({
        feature: 'Email Engagement',
        impact: 0.2,
        value: features.emailClicks,
        explanation: 'High email click-through rate indicates strong interest'
      })
    }

    if (features.websiteVisits > 0) {
      factors.push({
        feature: 'Website Visits',
        impact: 0.15,
        value: features.websiteVisits,
        explanation: 'Multiple website visits show continued engagement'
      })
    }

    if (features.lastActivity < 7) {
      factors.push({
        feature: 'Recent Activity',
        impact: 0.1,
        value: `${features.lastActivity} days ago`,
        explanation: 'Recent activity indicates active interest'
      })
    }

    return factors
  }

  /**
   * Generate recommendations based on score
   */
  private generateRecommendations(prediction: any, features: Record<string, any>): string[] {
    const recommendations = []

    if (prediction.score > 0.8) {
      recommendations.push('High-priority lead - contact immediately')
      recommendations.push('Consider direct phone outreach')
    } else if (prediction.score > 0.6) {
      recommendations.push('Qualified lead - schedule follow-up')
      recommendations.push('Send personalized email campaign')
    } else if (prediction.score > 0.4) {
      recommendations.push('Nurture with educational content')
      recommendations.push('Add to drip email campaign')
    } else {
      recommendations.push('Low priority - add to general newsletter')
      recommendations.push('Monitor for increased engagement')
    }

    // Specific recommendations based on features
    if (features.emailOpens < 2) {
      recommendations.push('Improve email subject lines to increase opens')
    }

    if (features.websiteVisits === 0) {
      recommendations.push('Drive traffic to website with targeted content')
    }

    return recommendations
  }

  /**
   * Fallback scoring for when AI model is unavailable
   */
  private fallbackScoring(lead: Lead): LeadScore {
    const features = this.extractFeatures(lead)
    const prediction = this.fallbackPrediction(features)

    return {
      leadId: lead.id,
      score: Math.round(prediction.score * 100),
      confidence: prediction.confidence,
      grade: this.scoreToGrade(prediction.score),
      factors: this.explainScore(features, prediction),
      predictions: {
        conversionProbability: prediction.conversionProbability,
        expectedValue: prediction.expectedValue,
        timeToConvert: prediction.timeToConvert,
        churnRisk: prediction.churnRisk
      },
      recommendations: this.generateRecommendations(prediction, features),
      lastUpdated: new Date()
    }
  }

  /**
   * Create fallback model for when AI is unavailable
   */
  private createFallbackModel(): LeadScoringModel {
    return {
      id: 'fallback-rule-based',
      name: 'Rule-Based Scoring',
      version: '1.0.0',
      accuracy: 0.75,
      features: ['email_engagement', 'website_activity', 'demographic_data'],
      lastTrained: new Date(),
      status: 'active',
      modelType: 'classification'
    }
  }

  /**
   * Get default scoring features
   */
  private getDefaultFeatures(): ScoringFeature[] {
    return [
      {
        id: 'email_opens',
        name: 'Email Opens',
        category: 'engagement',
        weight: 0.15,
        importance: 0.8,
        dataType: 'numeric',
        description: 'Number of emails opened by the lead'
      },
      {
        id: 'website_visits',
        name: 'Website Visits',
        category: 'behavioral',
        weight: 0.2,
        importance: 0.9,
        dataType: 'numeric',
        description: 'Number of website visits'
      },
      {
        id: 'job_title',
        name: 'Job Title',
        category: 'demographic',
        weight: 0.1,
        importance: 0.6,
        dataType: 'categorical',
        description: 'Professional job title'
      }
    ]
  }

  /**
   * Utility functions
   */
  private calculateAge(dateOfBirth?: Date): number {
    if (!dateOfBirth) return 0
    const today = new Date()
    const birth = new Date(dateOfBirth)
    return today.getFullYear() - birth.getFullYear()
  }

  private daysSince(date?: Date): number {
    if (!date) return 999
    const now = new Date()
    const past = new Date(date)
    return Math.floor((now.getTime() - past.getTime()) / (1000 * 60 * 60 * 24))
  }

  private isCacheValid(score: LeadScore): boolean {
    const maxAge = 60 * 60 * 1000 // 1 hour
    return Date.now() - score.lastUpdated.getTime() < maxAge
  }

  private clearCache(): void {
    this.scoringCache.clear()
  }

  private async pollTrainingProgress(
    jobId: string, 
    onProgress?: (progress: number) => void
  ): Promise<LeadScoringModel> {
    return new Promise((resolve, reject) => {
      const poll = async () => {
        try {
          const response = await this.api.get(`/api/v1/ai/training-jobs/${jobId}`)
          
          if (onProgress) {
            onProgress(response.progress)
          }

          if (response.status === 'completed') {
            resolve(response.model)
          } else if (response.status === 'failed') {
            reject(new Error(response.error))
          } else {
            setTimeout(poll, 2000) // Poll every 2 seconds
          }
        } catch (error) {
          reject(error)
        }
      }
      
      poll()
    })
  }
}

// Create singleton instance
export const aiLeadScoringService = new AILeadScoringService()

// Composable for using AI lead scoring
export function useAILeadScoring() {
  return {
    service: aiLeadScoringService,
    
    initialize: () => aiLeadScoringService.initialize(),
    scoreLead: (lead: Lead) => aiLeadScoringService.scoreLead(lead),
    scoreLeads: (leads: Lead[]) => aiLeadScoringService.scoreLeads(leads),
    
    getModels: () => aiLeadScoringService.getModels(),
    getCurrentModel: () => aiLeadScoringService.getCurrentModel(),
    switchModel: (modelId: string) => aiLeadScoringService.switchModel(modelId),
    trainModel: (name: string, data: ModelTrainingData, onProgress?: (progress: number) => void) =>
      aiLeadScoringService.trainModel(name, data, onProgress),
    
    getModelPerformance: (modelId: string) => aiLeadScoringService.getModelPerformance(modelId),
    getScoringFeatures: () => aiLeadScoringService.getScoringFeatures(),
    updateFeatureWeights: (weights: Record<string, number>) => 
      aiLeadScoringService.updateFeatureWeights(weights),
    
    getScoringRules: () => aiLeadScoringService.getScoringRules(),
    saveScoringRule: (rule: Omit<ScoringRule, 'id'> | ScoringRule) => 
      aiLeadScoringService.saveScoringRule(rule),
    deleteScoringRule: (ruleId: string) => aiLeadScoringService.deleteScoringRule(ruleId),
    
    getScoreHistory: (leadId: string) => aiLeadScoringService.getScoreHistory(leadId),
    explainScore: (leadId: string) => aiLeadScoringService.explainScore(leadId)
  }
}



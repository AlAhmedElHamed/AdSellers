import { api } from './api'

export interface TestHypothesis {
  description: string
  expectedImprovement: number
  confidence: number
}

export interface TestVariant {
  id: string
  name: string
  description: string
  weight: number
  config: Record<string, any>
}

export interface ABTest {
  id: string
  name: string
  campaignId: string
  testType: string
  status: 'draft' | 'running' | 'paused' | 'completed' | 'stopped'
  hypothesis: TestHypothesis
  variants: TestVariant[]
  requiredSampleSize: number
  currentSampleSize?: number
  startDate?: Date
  endDate?: Date
  createdAt: Date
  updatedAt: Date
}

export interface TestResults {
  testId: string
  winner: string
  improvement: number
  confidence: number
  pValue: number
  insights: string[]
  recommendations: string[]
  metrics: Record<string, any>
}

export interface TestMetrics {
  conversions: number
  impressions: number
  clicks: number
  conversionRate: number
  cost: number
  costPerConversion: number
}

export interface WinnerPrediction {
  variantId: string
  probability: number
  confidence: number
  estimatedTimeToSignificance?: number
}

export interface TestStrategy {
  recommendedTest: Omit<ABTest, 'id' | 'createdAt' | 'updatedAt'>
  estimatedDuration: number
  expectedResults: {
    minDetectableEffect: number
    statisticalPower: number
    significanceLevel: number
  }
  recommendations: string[]
}

export interface SignificanceResult {
  isSignificant: boolean
  pValue: number
  confidence: number
  sampleSize: number
  requiredSampleSize: number
  estimatedTimeToSignificance?: number
}

class ABTestingService {
  private baseUrl = '/api/v1/ab-testing'

  /**
   * Generate automated test strategy
   */
  async generateTestStrategy(campaignId: string, testType: string): Promise<TestStrategy> {
    try {
      const response = await api.post(`${this.baseUrl}/generate-strategy`, {
        campaignId,
        testType
      })
      return response.data
    } catch (error) {
      console.error('Error generating test strategy:', error)
      throw new Error('Failed to generate test strategy')
    }
  }

  /**
   * Monitor statistical significance
   */
  async monitorSignificance(testId: string): Promise<SignificanceResult> {
    try {
      const response = await api.get(`${this.baseUrl}/monitor-significance/${testId}`)
      return response.data
    } catch (error) {
      console.error('Error monitoring significance:', error)
      throw new Error('Failed to monitor significance')
    }
  }

  /**
   * Predict test winner
   */
  async predictWinner(testId: string): Promise<WinnerPrediction> {
    try {
      const response = await api.get(`${this.baseUrl}/predict-winner/${testId}`)
      return response.data
    } catch (error) {
      console.error('Error predicting winner:', error)
      throw new Error('Failed to predict winner')
    }
  }

  /**
   * Interpret test results
   */
  async interpretResults(testId: string): Promise<TestResults> {
    try {
      const response = await api.get(`${this.baseUrl}/interpret-results/${testId}`)
      return response.data
    } catch (error) {
      console.error('Error interpreting results:', error)
      throw new Error('Failed to interpret results')
    }
  }

  /**
   * Create a new A/B test
   */
  async createTest(testData: Omit<ABTest, 'id' | 'createdAt' | 'updatedAt'>): Promise<ABTest> {
    try {
      const response = await api.post(`${this.baseUrl}/tests`, testData)
      return response.data
    } catch (error) {
      console.error('Error creating test:', error)
      throw new Error('Failed to create test')
    }
  }

  /**
   * Start an A/B test
   */
  async startTest(testId: string): Promise<ABTest> {
    try {
      const response = await api.post(`${this.baseUrl}/tests/${testId}/start`)
      return response.data
    } catch (error) {
      console.error('Error starting test:', error)
      throw new Error('Failed to start test')
    }
  }

  /**
   * Stop an A/B test
   */
  async stopTest(testId: string): Promise<ABTest> {
    try {
      const response = await api.post(`${this.baseUrl}/tests/${testId}/stop`)
      return response.data
    } catch (error) {
      console.error('Error stopping test:', error)
      throw new Error('Failed to stop test')
    }
  }

  /**
   * Get test status and current metrics
   */
  async getTestStatus(testId: string): Promise<{
    test: ABTest
    metrics: TestMetrics
    significance: SignificanceResult
    prediction?: WinnerPrediction
  }> {
    try {
      const response = await api.get(`${this.baseUrl}/tests/${testId}/status`)
      return response.data
    } catch (error) {
      console.error('Error getting test status:', error)
      throw new Error('Failed to get test status')
    }
  }

  /**
   * Get all tests for a campaign
   */
  async getTestsByCampaign(campaignId: string): Promise<ABTest[]> {
    try {
      const response = await api.get(`${this.baseUrl}/tests`, {
        params: { campaignId }
      })
      return response.data
    } catch (error) {
      console.error('Error getting tests:', error)
      throw new Error('Failed to get tests')
    }
  }

  /**
   * Get all active tests
   */
  async getActiveTests(): Promise<ABTest[]> {
    try {
      const response = await api.get(`${this.baseUrl}/tests`, {
        params: { status: 'running' }
      })
      return response.data
    } catch (error) {
      console.error('Error getting active tests:', error)
      throw new Error('Failed to get active tests')
    }
  }

  /**
   * Get completed tests with results
   */
  async getCompletedTests(): Promise<(ABTest & { results?: TestResults })[]> {
    try {
      const response = await api.get(`${this.baseUrl}/tests`, {
        params: { status: 'completed' }
      })
      return response.data
    } catch (error) {
      console.error('Error getting completed tests:', error)
      throw new Error('Failed to get completed tests')
    }
  }

  /**
   * Update test configuration
   */
  async updateTest(testId: string, updates: Partial<ABTest>): Promise<ABTest> {
    try {
      const response = await api.patch(`${this.baseUrl}/tests/${testId}`, updates)
      return response.data
    } catch (error) {
      console.error('Error updating test:', error)
      throw new Error('Failed to update test')
    }
  }

  /**
   * Delete a test
   */
  async deleteTest(testId: string): Promise<void> {
    try {
      await api.delete(`${this.baseUrl}/tests/${testId}`)
    } catch (error) {
      console.error('Error deleting test:', error)
      throw new Error('Failed to delete test')
    }
  }

  /**
   * Get test analytics and insights
   */
  async getTestAnalytics(testId: string): Promise<{
    performance: TestMetrics[]
    timeline: Array<{
      date: string
      metrics: TestMetrics
      significance: number
    }>
    insights: string[]
    recommendations: string[]
  }> {
    try {
      const response = await api.get(`${this.baseUrl}/tests/${testId}/analytics`)
      return response.data
    } catch (error) {
      console.error('Error getting test analytics:', error)
      throw new Error('Failed to get test analytics')
    }
  }

  /**
   * Export test results
   */
  async exportTestResults(testId: string, format: 'csv' | 'json' | 'pdf' = 'csv'): Promise<Blob> {
    try {
      const response = await api.get(`${this.baseUrl}/tests/${testId}/export`, {
        params: { format },
        responseType: 'blob'
      })
      return response.data
    } catch (error) {
      console.error('Error exporting test results:', error)
      throw new Error('Failed to export test results')
    }
  }

  /**
   * Get test recommendations based on historical data
   */
  async getTestRecommendations(campaignId: string): Promise<{
    recommendations: Array<{
      testType: string
      priority: 'high' | 'medium' | 'low'
      expectedImprovement: number
      description: string
      reasoning: string
    }>
    insights: string[]
  }> {
    try {
      const response = await api.get(`${this.baseUrl}/recommendations`, {
        params: { campaignId }
      })
      return response.data
    } catch (error) {
      console.error('Error getting test recommendations:', error)
      throw new Error('Failed to get test recommendations')
    }
  }

  /**
   * Validate test configuration
   */
  async validateTestConfig(testConfig: Omit<ABTest, 'id' | 'createdAt' | 'updatedAt'>): Promise<{
    isValid: boolean
    errors: string[]
    warnings: string[]
    suggestions: string[]
  }> {
    try {
      const response = await api.post(`${this.baseUrl}/validate`, testConfig)
      return response.data
    } catch (error) {
      console.error('Error validating test config:', error)
      throw new Error('Failed to validate test configuration')
    }
  }

  /**
   * Get test performance summary
   */
  async getTestSummary(): Promise<{
    totalTests: number
    activeTests: number
    completedTests: number
    averageImprovement: number
    averageDuration: number
    successRate: number
    topPerformingTests: Array<{
      id: string
      name: string
      improvement: number
      confidence: number
    }>
  }> {
    try {
      const response = await api.get(`${this.baseUrl}/summary`)
      return response.data
    } catch (error) {
      console.error('Error getting test summary:', error)
      throw new Error('Failed to get test summary')
    }
  }
}

export const abTestingService = new ABTestingService()
export default abTestingService



import { api } from './api'
import type { 
  CustomReport, 
  ReportTemplate, 
  ReportWidget,
  ReportFilter,
  ReportSchedule,
  ReportExport,
  AdvancedAnalytics
} from '@/types/custom-reports'

/**
 * Custom Report Builder Service
 * Provides advanced analytics and custom reporting capabilities
 */
export class CustomReportService {

  /**
   * Get available report templates
   */
  async getReportTemplates(): Promise<ReportTemplate[]> {
    try {
      const response = await api.get('/reports/templates')
      return response.data
    } catch (error) {
      console.error('Failed to get report templates:', error)
      throw error
    }
  }

  /**
   * Create a new custom report
   */
  async createCustomReport(report: Partial<CustomReport>): Promise<CustomReport> {
    try {
      const response = await api.post('/reports/custom', report)
      return response.data
    } catch (error) {
      console.error('Failed to create custom report:', error)
      throw error
    }
  }

  /**
   * Get user's custom reports
   */
  async getCustomReports(userId?: string): Promise<CustomReport[]> {
    try {
      const response = await api.get('/reports/custom', {
        params: { userId }
      })
      return response.data
    } catch (error) {
      console.error('Failed to get custom reports:', error)
      throw error
    }
  }

  /**
   * Update an existing custom report
   */
  async updateCustomReport(reportId: string, updates: Partial<CustomReport>): Promise<CustomReport> {
    try {
      const response = await api.put(`/reports/custom/${reportId}`, updates)
      return response.data
    } catch (error) {
      console.error('Failed to update custom report:', error)
      throw error
    }
  }

  /**
   * Delete a custom report
   */
  async deleteCustomReport(reportId: string): Promise<{ success: boolean }> {
    try {
      const response = await api.delete(`/reports/custom/${reportId}`)
      return response.data
    } catch (error) {
      console.error('Failed to delete custom report:', error)
      throw error
    }
  }

  /**
   * Generate report data
   */
  async generateReportData(
    reportId: string, 
    dateRange: { startDate: string; endDate: string },
    filters?: ReportFilter[]
  ): Promise<{
    data: any[]
    metadata: {
      totalRecords: number
      generatedAt: string
      executionTime: number
    }
  }> {
    try {
      const response = await api.post(`/reports/custom/${reportId}/generate`, {
        dateRange,
        filters
      })
      return response.data
    } catch (error) {
      console.error('Failed to generate report data:', error)
      throw error
    }
  }

  /**
   * Get available report widgets
   */
  async getAvailableWidgets(): Promise<ReportWidget[]> {
    try {
      const response = await api.get('/reports/widgets')
      return response.data
    } catch (error) {
      console.error('Failed to get available widgets:', error)
      throw error
    }
  }

  /**
   * Create a custom widget
   */
  async createCustomWidget(widget: Partial<ReportWidget>): Promise<ReportWidget> {
    try {
      const response = await api.post('/reports/widgets', widget)
      return response.data
    } catch (error) {
      console.error('Failed to create custom widget:', error)
      throw error
    }
  }

  /**
   * Get advanced analytics data
   */
  async getAdvancedAnalytics(
    type: 'cohort' | 'funnel' | 'attribution' | 'segmentation',
    params: Record<string, any>
  ): Promise<AdvancedAnalytics> {
    try {
      const response = await api.get(`/analytics/advanced/${type}`, { params })
      return response.data
    } catch (error) {
      console.error('Failed to get advanced analytics:', error)
      throw error
    }
  }

  /**
   * Get cohort analysis data
   */
  async getCohortAnalysis(
    startDate: string,
    endDate: string,
    cohortType: 'daily' | 'weekly' | 'monthly' = 'weekly'
  ): Promise<{
    cohorts: Array<{
      cohortDate: string
      cohortSize: number
      retentionData: Array<{
        period: number
        users: number
        percentage: number
      }>
    }>
    averageRetention: number[]
    insights: string[]
  }> {
    try {
      const response = await api.get('/analytics/cohort', {
        params: { startDate, endDate, cohortType }
      })
      return response.data
    } catch (error) {
      console.error('Failed to get cohort analysis:', error)
      throw error
    }
  }

  /**
   * Get funnel analysis data
   */
  async getFunnelAnalysis(
    funnelSteps: string[],
    dateRange: { startDate: string; endDate: string },
    segmentation?: Record<string, any>
  ): Promise<{
    funnel: Array<{
      step: string
      users: number
      conversionRate: number
      dropoffRate: number
    }>
    totalConversionRate: number
    bottlenecks: Array<{
      step: string
      dropoffRate: number
      recommendations: string[]
    }>
    insights: string[]
  }> {
    try {
      const response = await api.post('/analytics/funnel', {
        steps: funnelSteps,
        dateRange,
        segmentation
      })
      return response.data
    } catch (error) {
      console.error('Failed to get funnel analysis:', error)
      throw error
    }
  }

  /**
   * Get attribution analysis
   */
  async getAttributionAnalysis(
    model: 'first_touch' | 'last_touch' | 'linear' | 'time_decay' | 'position_based',
    dateRange: { startDate: string; endDate: string }
  ): Promise<{
    attribution: Array<{
      channel: string
      touchpoints: number
      attributedConversions: number
      attributedRevenue: number
      attributionPercentage: number
    }>
    modelComparison: Record<string, any>
    insights: string[]
    recommendations: string[]
  }> {
    try {
      const response = await api.get('/analytics/attribution', {
        params: { model, ...dateRange }
      })
      return response.data
    } catch (error) {
      console.error('Failed to get attribution analysis:', error)
      throw error
    }
  }

  /**
   * Get advanced segmentation data
   */
  async getAdvancedSegmentation(
    segmentCriteria: Array<{
      field: string
      operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between'
      value: any
    }>,
    metrics: string[]
  ): Promise<{
    segments: Array<{
      name: string
      size: number
      metrics: Record<string, number>
      characteristics: string[]
    }>
    insights: string[]
    recommendations: string[]
  }> {
    try {
      const response = await api.post('/analytics/segmentation', {
        criteria: segmentCriteria,
        metrics
      })
      return response.data
    } catch (error) {
      console.error('Failed to get advanced segmentation:', error)
      throw error
    }
  }

  /**
   * Schedule a report
   */
  async scheduleReport(
    reportId: string,
    schedule: ReportSchedule
  ): Promise<{ success: boolean; scheduleId: string }> {
    try {
      const response = await api.post(`/reports/custom/${reportId}/schedule`, schedule)
      return response.data
    } catch (error) {
      console.error('Failed to schedule report:', error)
      throw error
    }
  }

  /**
   * Export report data
   */
  async exportReport(
    reportId: string,
    format: 'csv' | 'xlsx' | 'pdf' | 'json',
    options?: ReportExport
  ): Promise<{ downloadUrl: string; expiresAt: string }> {
    try {
      const response = await api.post(`/reports/custom/${reportId}/export`, {
        format,
        options
      })
      return response.data
    } catch (error) {
      console.error('Failed to export report:', error)
      throw error
    }
  }

  /**
   * Get report sharing settings
   */
  async getReportSharing(reportId: string): Promise<{
    isPublic: boolean
    sharedWith: Array<{
      userId: string
      email: string
      permission: 'view' | 'edit'
    }>
    publicUrl?: string
  }> {
    try {
      const response = await api.get(`/reports/custom/${reportId}/sharing`)
      return response.data
    } catch (error) {
      console.error('Failed to get report sharing:', error)
      throw error
    }
  }

  /**
   * Update report sharing settings
   */
  async updateReportSharing(
    reportId: string,
    sharing: {
      isPublic?: boolean
      sharedWith?: Array<{
        email: string
        permission: 'view' | 'edit'
      }>
    }
  ): Promise<{ success: boolean }> {
    try {
      const response = await api.put(`/reports/custom/${reportId}/sharing`, sharing)
      return response.data
    } catch (error) {
      console.error('Failed to update report sharing:', error)
      throw error
    }
  }

  /**
   * Get real-time analytics data
   */
  async getRealTimeAnalytics(
    metrics: string[],
    dimensions?: string[]
  ): Promise<{
    data: Array<Record<string, any>>
    lastUpdated: string
    refreshRate: number
  }> {
    try {
      const response = await api.get('/analytics/realtime', {
        params: { metrics: metrics.join(','), dimensions: dimensions?.join(',') }
      })
      return response.data
    } catch (error) {
      console.error('Failed to get real-time analytics:', error)
      throw error
    }
  }

  /**
   * Get predictive insights
   */
  async getPredictiveInsights(
    metric: string,
    timeframe: number = 30
  ): Promise<{
    predictions: Array<{
      date: string
      predicted: number
      confidence: number
      factors: string[]
    }>
    trends: Array<{
      trend: string
      strength: number
      description: string
    }>
    recommendations: string[]
  }> {
    try {
      const response = await api.get('/analytics/predictive', {
        params: { metric, timeframe }
      })
      return response.data
    } catch (error) {
      console.error('Failed to get predictive insights:', error)
      throw error
    }
  }

  /**
   * Get benchmark data
   */
  async getBenchmarkData(
    industry: string,
    metrics: string[]
  ): Promise<{
    benchmarks: Record<string, {
      value: number
      percentile: number
      industry_average: number
      top_quartile: number
    }>
    comparison: 'above_average' | 'average' | 'below_average'
    insights: string[]
  }> {
    try {
      const response = await api.get('/analytics/benchmarks', {
        params: { industry, metrics: metrics.join(',') }
      })
      return response.data
    } catch (error) {
      console.error('Failed to get benchmark data:', error)
      throw error
    }
  }
}

export const customReportService = new CustomReportService()



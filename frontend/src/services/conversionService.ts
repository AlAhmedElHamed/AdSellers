import { api } from './api'
import type { ConversionEvent } from '@/stores/roleStores/mediaBuyerStore'

export interface ConversionOverview {
  totalConversions: number
  conversionRate: number
  costPerConversion: number
  totalValue: number
}

export interface ConversionFunnel {
  step: string
  count: number
  rate: number
  dropoffRate: number
}

export interface AttributionAnalysis {
  channel: string
  campaign: string
  conversions: number
  value: number
  percentage: number
}

export interface ConversionTest {
  id: string
  eventId: string
  status: 'pending' | 'success' | 'failed'
  testData: any
  result?: {
    received: boolean
    value?: number
    timestamp?: Date
  }
  createdAt: Date
}

class ConversionService {
  async getConversionEvents(): Promise<{ data: ConversionEvent[] }> {
    const response = await api.get('/conversion/events')
    return response.data
  }

  async getConversionOverview(): Promise<{ data: ConversionOverview }> {
    const response = await api.get('/conversion/overview')
    return response.data
  }

  async getConversionFunnel(eventId?: string): Promise<{ data: ConversionFunnel[] }> {
    const url = eventId ? `/conversion/funnel?eventId=${eventId}` : '/conversion/funnel'
    const response = await api.get(url)
    return response.data
  }

  async getAttributionAnalysis(timeframe: string = '30d'): Promise<{ data: AttributionAnalysis[] }> {
    const response = await api.get(`/conversion/attribution?timeframe=${timeframe}`)
    return response.data
  }

  async createConversionEvent(eventData: Omit<ConversionEvent, 'id' | 'performance' | 'funnel'>): Promise<{ data: ConversionEvent }> {
    const response = await api.post('/conversion/events', eventData)
    return response.data
  }

  async updateConversionEvent(eventId: string, updates: Partial<ConversionEvent>): Promise<{ data: ConversionEvent }> {
    const response = await api.put(`/conversion/events/${eventId}`, updates)
    return response.data
  }

  async deleteConversionEvent(eventId: string): Promise<void> {
    await api.delete(`/conversion/events/${eventId}`)
  }

  async testConversion(eventId: string, testData?: any): Promise<{ data: ConversionTest }> {
    const response = await api.post(`/conversion/events/${eventId}/test`, { testData })
    return response.data
  }

  async getConversionTest(testId: string): Promise<{ data: ConversionTest }> {
    const response = await api.get(`/conversion/tests/${testId}`)
    return response.data
  }

  async validateConversionSetup(eventId: string): Promise<{ data: { isValid: boolean, issues: string[] } }> {
    const response = await api.post(`/conversion/events/${eventId}/validate`)
    return response.data
  }

  async getConversionInsights(): Promise<{ data: any[] }> {
    const response = await api.get('/conversion/insights')
    return response.data
  }

  async getConversionRecommendations(): Promise<{ data: any[] }> {
    const response = await api.get('/conversion/recommendations')
    return response.data
  }

  async exportConversionReport(eventIds: string[], format: 'csv' | 'xlsx' = 'csv', timeframe: string = '30d'): Promise<{ data: { downloadUrl: string } }> {
    const response = await api.post('/conversion/export', {
      eventIds,
      format,
      timeframe
    })
    return response.data
  }

  async getConversionTrends(eventId: string, timeframe: string = '30d'): Promise<{ data: any[] }> {
    const response = await api.get(`/conversion/trends/${eventId}?timeframe=${timeframe}`)
    return response.data
  }

  async duplicateConversionEvent(eventId: string, newName: string): Promise<{ data: ConversionEvent }> {
    const response = await api.post(`/conversion/events/${eventId}/duplicate`, { name: newName })
    return response.data
  }

  async pauseConversionEvent(eventId: string): Promise<{ data: ConversionEvent }> {
    const response = await api.post(`/conversion/events/${eventId}/pause`)
    return response.data
  }

  async resumeConversionEvent(eventId: string): Promise<{ data: ConversionEvent }> {
    const response = await api.post(`/conversion/events/${eventId}/resume`)
    return response.data
  }

  async getConversionsByPlatform(timeframe: string = '30d'): Promise<{ data: Record<string, number> }> {
    const response = await api.get(`/conversion/by-platform?timeframe=${timeframe}`)
    return response.data
  }
}

export const conversionService = new ConversionService()



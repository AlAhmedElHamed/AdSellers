import { api } from './api'
import type { Competitor } from '@/stores/roleStores/mediaBuyerStore'

export interface CompetitiveOverview {
  totalCompetitors: number
  marketShare: number
  averageCpc: number
  newAdsThisWeek: number
}

export interface MarketShareData {
  competitor: string
  share: number
  trend: number
}

export interface CompetitiveInsight {
  type: 'opportunity' | 'threat' | 'trend'
  title: string
  description: string
  impact: 'low' | 'medium' | 'high'
  actionable: boolean
  relatedCompetitor?: string
}

export interface KeywordIntelligence {
  keyword: string
  competitors: string[]
  avgCpc: number
  searchVolume: number
  difficulty: number
  opportunity: 'low' | 'medium' | 'high'
}

export interface AdIntelligence {
  id: string
  competitor: string
  title: string
  description: string
  imageUrl?: string
  videoUrl?: string
  platform: string
  firstSeen: Date
  lastSeen: Date
  estimatedSpend: number
  engagement: {
    likes?: number
    shares?: number
    comments?: number
  }
  performance: {
    estimatedImpressions: number
    estimatedClicks: number
    estimatedCtr: number
  }
}

export interface CompetitorAlert {
  id: string
  competitorId: string
  type: 'new_ad' | 'budget_change' | 'keyword_bid' | 'strategy_change'
  message: string
  severity: 'low' | 'medium' | 'high'
  createdAt: Date
  read: boolean
}

class CompetitorService {
  async getCompetitors(): Promise<{ data: Competitor[] }> {
    const response = await api.get('/competitor/list')
    return response.data
  }

  async getCompetitiveOverview(): Promise<{ data: CompetitiveOverview }> {
    const response = await api.get('/competitor/overview')
    return response.data
  }

  async getMarketShare(): Promise<{ data: MarketShareData[] }> {
    const response = await api.get('/competitor/market-share')
    return response.data
  }

  async getCompetitiveInsights(): Promise<{ data: CompetitiveInsight[] }> {
    const response = await api.get('/competitor/insights')
    return response.data
  }

  async getKeywordIntelligence(): Promise<{ data: KeywordIntelligence[] }> {
    const response = await api.get('/competitor/keywords')
    return response.data
  }

  async getAdIntelligence(competitorId?: string): Promise<{ data: AdIntelligence[] }> {
    const url = competitorId ? `/competitor/ads?competitorId=${competitorId}` : '/competitor/ads'
    const response = await api.get(url)
    return response.data
  }

  async addCompetitor(competitorData: { name: string, domain: string, industry: string }): Promise<{ data: Competitor }> {
    const response = await api.post('/competitor/add', competitorData)
    return response.data
  }

  async removeCompetitor(competitorId: string): Promise<void> {
    await api.delete(`/competitor/${competitorId}`)
  }

  async updateCompetitor(competitorId: string, updates: Partial<Competitor>): Promise<{ data: Competitor }> {
    const response = await api.put(`/competitor/${competitorId}`, updates)
    return response.data
  }

  async getCompetitorDetails(competitorId: string): Promise<{ data: Competitor }> {
    const response = await api.get(`/competitor/${competitorId}`)
    return response.data
  }

  async analyzeCompetitorStrategy(competitorId: string): Promise<{ data: any }> {
    const response = await api.post(`/competitor/${competitorId}/analyze`)
    return response.data
  }

  async getCompetitorAlerts(): Promise<{ data: CompetitorAlert[] }> {
    const response = await api.get('/competitor/alerts')
    return response.data
  }

  async createCompetitorAlert(alertData: { competitorId: string, type: string, conditions: any }): Promise<{ data: CompetitorAlert }> {
    const response = await api.post('/competitor/alerts', alertData)
    return response.data
  }

  async markAlertAsRead(alertId: string): Promise<void> {
    await api.put(`/competitor/alerts/${alertId}/read`)
  }

  async exportCompetitorReport(competitorIds: string[], format: 'csv' | 'xlsx' = 'csv'): Promise<{ data: { downloadUrl: string } }> {
    const response = await api.post('/competitor/export', {
      competitorIds,
      format
    })
    return response.data
  }

  async benchmarkPerformance(competitorIds: string[], metrics: string[]): Promise<{ data: any }> {
    const response = await api.post('/competitor/benchmark', {
      competitorIds,
      metrics
    })
    return response.data
  }

  async searchCompetitors(query: string, industry?: string): Promise<{ data: { name: string, domain: string, industry: string }[] }> {
    const response = await api.get(`/competitor/search?q=${encodeURIComponent(query)}${industry ? `&industry=${industry}` : ''}`)
    return response.data
  }

  async getCompetitorTrends(competitorId: string, timeframe: string = '30d'): Promise<{ data: any[] }> {
    const response = await api.get(`/competitor/${competitorId}/trends?timeframe=${timeframe}`)
    return response.data
  }

  async getAdLibrary(competitorId: string, platform?: string): Promise<{ data: AdIntelligence[] }> {
    const url = platform ? `/competitor/${competitorId}/ad-library?platform=${platform}` : `/competitor/${competitorId}/ad-library`
    const response = await api.get(url)
    return response.data
  }

  async getKeywordOpportunities(): Promise<{ data: KeywordIntelligence[] }> {
    const response = await api.get('/competitor/keyword-opportunities')
    return response.data
  }

  async getCompetitorRecommendations(): Promise<{ data: any[] }> {
    const response = await api.get('/competitor/recommendations')
    return response.data
  }
}

export const competitorService = new CompetitorService()



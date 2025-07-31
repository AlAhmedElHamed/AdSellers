import { api } from './api'
import type { BidStrategy } from '@/stores/roleStores/mediaBuyerStore'

export interface BidOverview {
  avgCpc: number
  avgCpm: number
  winRate: number
  totalBids: number
}

export interface BidRule {
  id: string
  name: string
  strategyId: string
  condition: {
    metric: 'cpc' | 'cpm' | 'ctr' | 'cpa' | 'roas'
    operator: 'greater_than' | 'less_than' | 'equals'
    value: number
  }
  action: {
    type: 'increase_bid' | 'decrease_bid' | 'pause_campaign' | 'change_strategy'
    value?: number
    percentage?: number
  }
  status: 'active' | 'paused'
  lastTriggered?: Date
  createdAt: Date
}

export interface BidSimulation {
  currentBid: number
  suggestedBid: number
  estimatedImpressions: number
  estimatedClicks: number
  estimatedCost: number
  estimatedConversions: number
  confidenceLevel: number
}

class BidManagementService {
  async getBidStrategies(): Promise<{ data: BidStrategy[] }> {
    const response = await api.get('/bid-management/strategies')
    return response.data
  }

  async getBidOverview(): Promise<{ data: BidOverview }> {
    const response = await api.get('/bid-management/overview')
    return response.data
  }

  async createBidStrategy(strategyData: Omit<BidStrategy, 'id' | 'createdAt' | 'lastModified'>): Promise<{ data: BidStrategy }> {
    const response = await api.post('/bid-management/strategies', strategyData)
    return response.data
  }

  async updateBidStrategy(strategyId: string, updates: Partial<BidStrategy>): Promise<{ data: BidStrategy }> {
    const response = await api.put(`/bid-management/strategies/${strategyId}`, updates)
    return response.data
  }

  async deleteBidStrategy(strategyId: string): Promise<void> {
    await api.delete(`/bid-management/strategies/${strategyId}`)
  }

  async getBidRules(strategyId?: string): Promise<{ data: BidRule[] }> {
    const url = strategyId ? `/bid-management/rules?strategyId=${strategyId}` : '/bid-management/rules'
    const response = await api.get(url)
    return response.data
  }

  async createBidRule(ruleData: Omit<BidRule, 'id' | 'createdAt'>): Promise<{ data: BidRule }> {
    const response = await api.post('/bid-management/rules', ruleData)
    return response.data
  }

  async updateBidRule(ruleId: string, updates: Partial<BidRule>): Promise<{ data: BidRule }> {
    const response = await api.put(`/bid-management/rules/${ruleId}`, updates)
    return response.data
  }

  async deleteBidRule(ruleId: string): Promise<void> {
    await api.delete(`/bid-management/rules/${ruleId}`)
  }

  async simulateBid(campaignId: string, bidAmount: number): Promise<{ data: BidSimulation }> {
    const response = await api.post('/bid-management/simulate', {
      campaignId,
      bidAmount
    })
    return response.data
  }

  async optimizeBids(campaignIds: string[], strategy: 'maximize_clicks' | 'target_cpa' | 'target_roas', targetValue?: number): Promise<{ data: { optimizedBids: Record<string, number> } }> {
    const response = await api.post('/bid-management/optimize', {
      campaignIds,
      strategy,
      targetValue
    })
    return response.data
  }

  async applyBidOptimization(campaignIds: string[], bidAdjustments: Record<string, number>): Promise<{ data: { success: boolean } }> {
    const response = await api.post('/bid-management/apply-optimization', {
      campaignIds,
      bidAdjustments
    })
    return response.data
  }

  async getBidRecommendations(): Promise<{ data: any[] }> {
    const response = await api.get('/bid-management/recommendations')
    return response.data
  }

  async exportBidReport(strategyIds: string[], format: 'csv' | 'xlsx' = 'csv'): Promise<{ data: { downloadUrl: string } }> {
    const response = await api.post('/bid-management/export', {
      strategyIds,
      format
    })
    return response.data
  }

  async getBidHistory(campaignId: string, days: number = 30): Promise<{ data: any[] }> {
    const response = await api.get(`/bid-management/history/${campaignId}?days=${days}`)
    return response.data
  }
}

export const bidManagementService = new BidManagementService()



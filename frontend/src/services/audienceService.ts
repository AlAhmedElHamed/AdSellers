import { api } from './api'
import type { AudienceSegment } from '@/stores/roleStores/mediaBuyerStore'

export interface AudienceInsights {
  totalReach: number
  engagement: number
  conversion: number
  cpa: number
  demographics: {
    age: Record<string, number>
    gender: Record<string, number>
    education: Record<string, number>
    location: Record<string, number>
  }
  interests: string[]
  behaviors: string[]
}

export interface LookalikeAudience {
  id: string
  name: string
  sourceAudienceId: string
  similarity: number
  size: number
  estimatedReach: number
  status: 'generating' | 'ready' | 'error'
  createdAt: Date
}

export interface AudienceBuilder {
  demographics: {
    ageRange: [number, number]
    genders: string[]
    education: string[]
    locations: string[]
  }
  interests: string[]
  behaviors: string[]
  customAudiences: string[]
  exclusions: {
    audiences: string[]
    demographics: any
  }
}

class AudienceService {
  async getAudienceSegments(): Promise<{ data: AudienceSegment[] }> {
    const response = await api.get('/audience/segments')
    return response.data
  }

  async getAudienceInsights(): Promise<{ data: AudienceInsights }> {
    const response = await api.get('/audience/insights')
    return response.data
  }

  async getTopPerformingSegments(metric: string = 'ctr'): Promise<{ data: AudienceSegment[] }> {
    const response = await api.get(`/audience/segments/top?metric=${metric}`)
    return response.data
  }

  async getLookalikeAudiences(): Promise<{ data: LookalikeAudience[] }> {
    const response = await api.get('/audience/lookalike')
    return response.data
  }

  async generateLookalikeAudience(sourceAudienceId: string, similarity: number): Promise<{ data: LookalikeAudience }> {
    const response = await api.post('/audience/lookalike/generate', {
      sourceAudienceId,
      similarity
    })
    return response.data
  }

  async createLookalikeAudience(lookalikeId: string, name: string): Promise<{ data: AudienceSegment }> {
    const response = await api.post('/audience/lookalike/create', {
      lookalikeId,
      name
    })
    return response.data
  }

  async buildAudience(audienceData: AudienceBuilder): Promise<{ data: { estimatedReach: number } }> {
    const response = await api.post('/audience/build', audienceData)
    return response.data
  }

  async createAudience(audienceData: AudienceBuilder & { name: string }): Promise<{ data: AudienceSegment }> {
    const response = await api.post('/audience/create', audienceData)
    return response.data
  }

  async updateAudienceSegment(segmentId: string, updates: Partial<AudienceSegment>): Promise<{ data: AudienceSegment }> {
    const response = await api.put(`/audience/segments/${segmentId}`, updates)
    return response.data
  }

  async deleteAudienceSegment(segmentId: string): Promise<void> {
    await api.delete(`/audience/segments/${segmentId}`)
  }

  async exportAudienceData(segmentIds: string[], format: 'csv' | 'xlsx' = 'csv'): Promise<{ data: { downloadUrl: string } }> {
    const response = await api.post('/audience/export', {
      segmentIds,
      format
    })
    return response.data
  }

  async compareAudiences(segmentIds: string[]): Promise<{ data: any }> {
    const response = await api.post('/audience/compare', { segmentIds })
    return response.data
  }

  async getAIRecommendations(): Promise<{ data: any[] }> {
    const response = await api.get('/audience/ai-recommendations')
    return response.data
  }
}

export const audienceService = new AudienceService()



import { apiClient } from '@/plugins/api'

export interface Campaign {
  id: string
  name: string
  description?: string
  type: CampaignType
  status: CampaignStatus
  objective: CampaignObjective
  budget: CampaignBudget
  targeting: CampaignTargeting
  schedule: CampaignSchedule
  creatives: CampaignCreative[]
  platforms: SocialPlatform[]
  metrics: CampaignMetrics
  settings: CampaignSettings
  teamId: string
  createdBy: string
  createdAt: Date
  updatedAt: Date
  launchedAt?: Date
  completedAt?: Date
}

export type CampaignType = 'lead_generation' | 'brand_awareness' | 'traffic' | 'conversions' | 'engagement' | 'app_installs'

export type CampaignStatus = 'draft' | 'review' | 'approved' | 'active' | 'paused' | 'completed' | 'cancelled' | 'archived'

export type CampaignObjective = 
  | 'lead_generation' | 'website_traffic' | 'brand_awareness' | 'reach' | 'engagement'
  | 'conversions' | 'catalog_sales' | 'store_visits' | 'app_installs' | 'video_views'

export type SocialPlatform = 'facebook' | 'instagram' | 'google' | 'linkedin' | 'twitter' | 'tiktok' | 'snapchat' | 'pinterest'

export interface CampaignBudget {
  type: 'daily' | 'lifetime'
  amount: number
  currency: string
  bidStrategy: 'lowest_cost' | 'cost_cap' | 'bid_cap' | 'target_cost'
  bidAmount?: number
  spentAmount: number
  remainingAmount: number
}

export interface CampaignTargeting {
  locations: Location[]
  demographics: Demographics
  interests: string[]
  behaviors: string[]
  customAudiences: string[]
  lookalikeSources: string[]
  exclusions: Exclusions
  placements: Placement[]
}

export interface Location {
  type: 'country' | 'region' | 'city' | 'postal_code' | 'address'
  name: string
  key: string
  radius?: number
}

export interface Demographics {
  ageMin?: number
  ageMax?: number
  genders: ('male' | 'female' | 'all')[]
  languages: string[]
  education: string[]
  relationshipStatus: string[]
  workEmployers: string[]
  workPositions: string[]
}

export interface Exclusions {
  locations: Location[]
  interests: string[]
  behaviors: string[]
  customAudiences: string[]
}

export type Placement = 
  | 'facebook_feed' | 'facebook_right_column' | 'facebook_marketplace' | 'facebook_video_feeds'
  | 'instagram_feed' | 'instagram_stories' | 'instagram_reels' | 'instagram_explore'
  | 'google_search' | 'google_display' | 'google_youtube' | 'google_shopping'
  | 'linkedin_feed' | 'linkedin_messaging' | 'twitter_timeline' | 'twitter_search'

export interface CampaignSchedule {
  startDate: Date
  endDate?: Date
  timezone: string
  dayParting?: DayParting[]
  flightDates?: DateRange[]
}

export interface DayParting {
  days: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[]
  startTime: string // HH:MM format
  endTime: string   // HH:MM format
}

export interface DateRange {
  startDate: Date
  endDate: Date
}

export interface CampaignCreative {
  id: string
  name: string
  type: CreativeType
  format: CreativeFormat
  assets: CreativeAsset[]
  copy: CreativeCopy
  callToAction: CallToAction
  landingPage: string
  isActive: boolean
  performance: CreativePerformance
}

export type CreativeType = 'image' | 'video' | 'carousel' | 'collection' | 'slideshow' | 'canvas'

export type CreativeFormat = 'single_image' | 'single_video' | 'carousel_image' | 'carousel_video' | 'collection' | 'slideshow'

export interface CreativeAsset {
  id: string
  type: 'image' | 'video' | 'thumbnail'
  url: string
  width: number
  height: number
  size: number
  filename: string
}

export interface CreativeCopy {
  headline: string
  primaryText: string
  description?: string
  displayLink?: string
  websiteUrl: string
}

export interface CallToAction {
  type: 'learn_more' | 'shop_now' | 'sign_up' | 'download' | 'get_quote' | 'contact_us' | 'book_now' | 'apply_now'
  text?: string
}

export interface CreativePerformance {
  impressions: number
  clicks: number
  ctr: number
  cpc: number
  cpm: number
  conversions: number
  conversionRate: number
  cost: number
}

export interface CampaignMetrics {
  impressions: number
  reach: number
  clicks: number
  ctr: number
  cpc: number
  cpm: number
  frequency: number
  conversions: number
  conversionRate: number
  costPerConversion: number
  leads: number
  costPerLead: number
  revenue: number
  roas: number
  spend: number
  qualityScore: number
}

export interface CampaignSettings {
  optimization: OptimizationSettings
  tracking: TrackingSettings
  advanced: AdvancedSettings
}

export interface OptimizationSettings {
  optimizationGoal: 'impressions' | 'clicks' | 'conversions' | 'leads' | 'revenue'
  conversionWindow: '1_day' | '7_days' | '28_days'
  attributionSetting: 'first_click' | 'last_click' | 'linear' | 'time_decay'
  learningPhase: boolean
  autoOptimization: boolean
}

export interface TrackingSettings {
  pixelId?: string
  conversionTracking: boolean
  utmParameters: UTMParameters
  customEvents: string[]
}

export interface UTMParameters {
  source: string
  medium: string
  campaign: string
  term?: string
  content?: string
}

export interface AdvancedSettings {
  frequencyCap?: FrequencyCap
  brandSafety: BrandSafetySettings
  contentCategories: string[]
  deviceTargeting: DeviceTargeting
}

export interface FrequencyCap {
  impressions: number
  timeWindow: 'hour' | 'day' | 'week' | 'month'
}

export interface BrandSafetySettings {
  blockList: string[]
  allowList: string[]
  contentRating: 'all' | 'standard' | 'limited' | 'expanded'
}

export interface DeviceTargeting {
  devices: ('desktop' | 'mobile' | 'tablet')[]
  operatingSystems: string[]
  browsers: string[]
  connectionTypes: ('wifi' | 'cellular')[]
}

export interface CreateCampaignRequest {
  name: string
  description?: string
  type: CampaignType
  objective: CampaignObjective
  budget: Omit<CampaignBudget, 'spentAmount' | 'remainingAmount'>
  targeting: CampaignTargeting
  schedule: CampaignSchedule
  platforms: SocialPlatform[]
  settings?: Partial<CampaignSettings>
}

export interface UpdateCampaignRequest {
  name?: string
  description?: string
  status?: CampaignStatus
  budget?: Partial<CampaignBudget>
  targeting?: Partial<CampaignTargeting>
  schedule?: Partial<CampaignSchedule>
  settings?: Partial<CampaignSettings>
}

export interface CampaignAnalytics {
  overview: CampaignMetrics
  timeSeriesData: TimeSeriesData[]
  platformBreakdown: PlatformMetrics[]
  audienceInsights: AudienceInsights
  creativePerformance: CreativePerformance[]
  conversionFunnel: ConversionFunnelStep[]
}

export interface TimeSeriesData {
  date: Date
  impressions: number
  clicks: number
  conversions: number
  spend: number
  leads: number
}

export interface PlatformMetrics {
  platform: SocialPlatform
  metrics: CampaignMetrics
  share: number
}

export interface AudienceInsights {
  demographics: {
    age: { range: string; percentage: number }[]
    gender: { type: string; percentage: number }[]
    location: { name: string; percentage: number }[]
  }
  interests: { name: string; affinity: number }[]
  behaviors: { name: string; percentage: number }[]
  devices: { type: string; percentage: number }[]
}

export interface ConversionFunnelStep {
  step: string
  users: number
  conversionRate: number
  dropoffRate: number
}

class CampaignService {
  // Campaign CRUD Operations
  async getCampaigns(teamId: string, filters?: {
    status?: CampaignStatus[]
    type?: CampaignType[]
    platforms?: SocialPlatform[]
    dateRange?: DateRange
    search?: string
  }): Promise<Campaign[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/campaigns`, {
      params: filters
    })
    
    return response.data.map((campaign: any) => ({
      ...campaign,
      createdAt: new Date(campaign.createdAt),
      updatedAt: new Date(campaign.updatedAt),
      launchedAt: campaign.launchedAt ? new Date(campaign.launchedAt) : undefined,
      completedAt: campaign.completedAt ? new Date(campaign.completedAt) : undefined,
      schedule: {
        ...campaign.schedule,
        startDate: new Date(campaign.schedule.startDate),
        endDate: campaign.schedule.endDate ? new Date(campaign.schedule.endDate) : undefined,
        flightDates: campaign.schedule.flightDates?.map((range: any) => ({
          startDate: new Date(range.startDate),
          endDate: new Date(range.endDate)
        }))
      }
    }))
  }

  async getCampaign(teamId: string, campaignId: string): Promise<Campaign> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/campaigns/${campaignId}`)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      launchedAt: response.data.launchedAt ? new Date(response.data.launchedAt) : undefined,
      completedAt: response.data.completedAt ? new Date(response.data.completedAt) : undefined,
      schedule: {
        ...response.data.schedule,
        startDate: new Date(response.data.schedule.startDate),
        endDate: response.data.schedule.endDate ? new Date(response.data.schedule.endDate) : undefined,
        flightDates: response.data.schedule.flightDates?.map((range: any) => ({
          startDate: new Date(range.startDate),
          endDate: new Date(range.endDate)
        }))
      }
    }
  }

  async createCampaign(teamId: string, data: CreateCampaignRequest): Promise<Campaign> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns`, data)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      schedule: {
        ...response.data.schedule,
        startDate: new Date(response.data.schedule.startDate),
        endDate: response.data.schedule.endDate ? new Date(response.data.schedule.endDate) : undefined
      }
    }
  }

  async updateCampaign(teamId: string, campaignId: string, data: UpdateCampaignRequest): Promise<Campaign> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/campaigns/${campaignId}`, data)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      launchedAt: response.data.launchedAt ? new Date(response.data.launchedAt) : undefined,
      completedAt: response.data.completedAt ? new Date(response.data.completedAt) : undefined
    }
  }

  async deleteCampaign(teamId: string, campaignId: string): Promise<void> {
    await apiClient.delete(`/api/v1/teams/${teamId}/campaigns/${campaignId}`)
  }

  async duplicateCampaign(teamId: string, campaignId: string, name: string): Promise<Campaign> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns/${campaignId}/duplicate`, { name })
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt)
    }
  }

  // Campaign Status Management
  async launchCampaign(teamId: string, campaignId: string): Promise<Campaign> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns/${campaignId}/launch`)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      launchedAt: new Date(response.data.launchedAt)
    }
  }

  async pauseCampaign(teamId: string, campaignId: string): Promise<Campaign> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns/${campaignId}/pause`)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt)
    }
  }

  async resumeCampaign(teamId: string, campaignId: string): Promise<Campaign> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns/${campaignId}/resume`)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt)
    }
  }

  async stopCampaign(teamId: string, campaignId: string): Promise<Campaign> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns/${campaignId}/stop`)
    
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt),
      completedAt: new Date(response.data.completedAt)
    }
  }

  // Campaign Analytics
  async getCampaignAnalytics(teamId: string, campaignId: string, dateRange?: DateRange): Promise<CampaignAnalytics> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/campaigns/${campaignId}/analytics`, {
      params: dateRange
    })
    
    return {
      ...response.data,
      timeSeriesData: response.data.timeSeriesData.map((data: any) => ({
        ...data,
        date: new Date(data.date)
      }))
    }
  }

  async getCampaignMetrics(teamId: string, campaignId: string): Promise<CampaignMetrics> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/campaigns/${campaignId}/metrics`)
    return response.data
  }

  async exportCampaignData(teamId: string, campaignId: string, format: 'csv' | 'xlsx' | 'pdf'): Promise<Blob> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/campaigns/${campaignId}/export`, {
      params: { format },
      responseType: 'blob'
    })
    return response.data
  }

  // Creative Management
  async getCreatives(teamId: string, campaignId: string): Promise<CampaignCreative[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/campaigns/${campaignId}/creatives`)
    return response.data
  }

  async createCreative(teamId: string, campaignId: string, data: Omit<CampaignCreative, 'id' | 'performance'>): Promise<CampaignCreative> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns/${campaignId}/creatives`, data)
    return response.data
  }

  async updateCreative(teamId: string, campaignId: string, creativeId: string, data: Partial<CampaignCreative>): Promise<CampaignCreative> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/campaigns/${campaignId}/creatives/${creativeId}`, data)
    return response.data
  }

  async deleteCreative(teamId: string, campaignId: string, creativeId: string): Promise<void> {
    await apiClient.delete(`/api/v1/teams/${teamId}/campaigns/${campaignId}/creatives/${creativeId}`)
  }

  async uploadCreativeAsset(teamId: string, campaignId: string, file: File): Promise<CreativeAsset> {
    const formData = new FormData()
    formData.append('asset', file)
    
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns/${campaignId}/assets`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  }

  // Targeting & Audience
  async getTargetingOptions(platform: SocialPlatform): Promise<{
    interests: { id: string; name: string; category: string }[]
    behaviors: { id: string; name: string; category: string }[]
    demographics: { field: string; options: string[] }[]
  }> {
    const response = await apiClient.get(`/api/v1/targeting/${platform}`)
    return response.data
  }

  async estimateAudience(targeting: CampaignTargeting): Promise<{
    estimatedReach: number
    competition: 'low' | 'medium' | 'high'
    suggestedBid: number
  }> {
    const response = await apiClient.post('/api/v1/targeting/estimate', targeting)
    return response.data
  }

  async saveAudience(teamId: string, name: string, targeting: CampaignTargeting): Promise<{
    id: string
    name: string
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/audiences`, {
      name,
      targeting
    })
    return response.data
  }

  async getSavedAudiences(teamId: string): Promise<{
    id: string
    name: string
    targeting: CampaignTargeting
    estimatedSize: number
    createdAt: Date
  }[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/audiences`)
    return response.data.map((audience: any) => ({
      ...audience,
      createdAt: new Date(audience.createdAt)
    }))
  }

  // Campaign Optimization
  async getOptimizationSuggestions(teamId: string, campaignId: string): Promise<{
    type: 'budget' | 'targeting' | 'creative' | 'bidding'
    title: string
    description: string
    impact: 'low' | 'medium' | 'high'
    effort: 'low' | 'medium' | 'high'
    estimatedImprovement: string
  }[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/campaigns/${campaignId}/optimization`)
    return response.data
  }

  async applyOptimization(teamId: string, campaignId: string, optimizationId: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/campaigns/${campaignId}/optimization/${optimizationId}/apply`)
  }

  // A/B Testing
  async createAbTest(teamId: string, campaignId: string, data: {
    name: string
    testType: 'creative' | 'audience' | 'placement' | 'budget'
    variants: any[]
    trafficSplit: number[]
    duration: number
  }): Promise<{
    id: string
    status: 'running' | 'completed' | 'stopped'
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/campaigns/${campaignId}/ab-tests`, data)
    return response.data
  }

  async getAbTestResults(teamId: string, campaignId: string, testId: string): Promise<{
    status: 'running' | 'completed' | 'inconclusive'
    winner?: string
    confidence: number
    results: any[]
  }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/campaigns/${campaignId}/ab-tests/${testId}/results`)
    return response.data
  }

  // Campaign Strategy Methods
  async getCampaignStrategies(): Promise<{ data: any }> {
    const response = await apiClient.get('/api/v1/campaign-strategies')
    return response.data
  }

  async createCampaignStrategy(strategyData: any): Promise<{ data: any }> {
    const response = await apiClient.post('/api/v1/campaign-strategies', strategyData)
    return response.data
  }

  async updateCampaignStrategy(strategyId: string, updates: any): Promise<{ data: any }> {
    const response = await apiClient.put(`/api/v1/campaign-strategies/${strategyId}`, updates)
    return response.data
  }
}

export const campaignService = new CampaignService()
export default campaignService



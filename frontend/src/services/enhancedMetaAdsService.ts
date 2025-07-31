import { api } from './api'
import type {
  AdvantageAudienceConfig,
  AdvantageShoppingConfig,
  MetaAdvancedCampaign,
  MetaCreativeOptimization,
  MetaAttributionSettings,
  MetaConversionsAPI,
  MetaBusinessManager
} from '@/types/enhanced-meta-ads'

/**
 * Enhanced Meta Ads Service
 * Provides advanced Meta advertising features including Advantage+ campaigns,
 * enhanced attribution, and latest Meta advertising innovations
 */
export class EnhancedMetaAdsService {

  /**
   * Create Advantage+ Shopping Campaign
   */
  async createAdvantageShoppingCampaign(config: AdvantageShoppingConfig): Promise<MetaAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/meta/advantage-shopping', {
        name: config.name,
        budget: config.budget,
        bidStrategy: 'LOWEST_COST_WITHOUT_CAP',
        optimization_goal: 'OFFSITE_CONVERSIONS',
        advantage_plus_creative: true,
        advantage_plus_audience: true,
        advantage_plus_placements: true,
        product_catalog_id: config.productCatalogId,
        pixel_id: config.pixelId,
        conversion_events: config.conversionEvents,
        creative_assets: config.creativeAssets,
        audience_controls: config.audienceControls
      })
      return response.data
    } catch (error) {
      console.error('Failed to create Advantage+ Shopping campaign:', error)
      throw error
    }
  }

  /**
   * Create Advantage+ App Campaign
   */
  async createAdvantageAppCampaign(config: {
    name: string
    budget: number
    appId: string
    appEvents: string[]
    creativeAssets: any[]
    audienceControls?: any
  }): Promise<MetaAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/meta/advantage-app', {
        name: config.name,
        budget: config.budget,
        optimization_goal: 'APP_INSTALLS',
        advantage_plus_creative: true,
        advantage_plus_audience: true,
        advantage_plus_placements: true,
        promoted_object: {
          application_id: config.appId,
          object_store_url: config.appId
        },
        app_events: config.appEvents,
        creative_assets: config.creativeAssets,
        audience_controls: config.audienceControls
      })
      return response.data
    } catch (error) {
      console.error('Failed to create Advantage+ App campaign:', error)
      throw error
    }
  }

  /**
   * Setup Enhanced Conversions API
   */
  async setupConversionsAPI(config: MetaConversionsAPI): Promise<{
    success: boolean
    accessToken: string
    testEventCode: string
    verificationStatus: string
  }> {
    try {
      const response = await api.post('/integrations/meta/conversions-api/setup', {
        pixel_id: config.pixelId,
        access_token: config.accessToken,
        test_event_code: config.testEventCode,
        server_events_endpoint: config.serverEventsEndpoint,
        deduplication_keys: config.deduplicationKeys,
        data_processing_options: config.dataProcessingOptions
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup Conversions API:', error)
      throw error
    }
  }

  /**
   * Send server-side events via Conversions API
   */
  async sendServerEvent(events: Array<{
    event_name: string
    event_time: number
    user_data: any
    custom_data?: any
    event_source_url?: string
    action_source: 'email' | 'website' | 'phone_call' | 'chat' | 'physical_store' | 'system_generated' | 'other'
  }>): Promise<{ events_received: number; messages: any[] }> {
    try {
      const response = await api.post('/integrations/meta/conversions-api/events', {
        data: events,
        test_event_code: process.env.VITE_META_TEST_EVENT_CODE
      })
      return response.data
    } catch (error) {
      console.error('Failed to send server events:', error)
      throw error
    }
  }

  /**
   * Get Advantage+ Audience insights
   */
  async getAdvantageAudienceInsights(campaignId: string): Promise<{
    audience_expansion: {
      enabled: boolean
      expansion_rate: number
      performance_lift: number
    }
    detailed_targeting: {
      interests: string[]
      behaviors: string[]
      demographics: any
    }
    lookalike_audiences: Array<{
      source: string
      percentage: number
      performance: any
    }>
    recommendations: string[]
  }> {
    try {
      const response = await api.get(`/integrations/meta/campaigns/${campaignId}/advantage-audience-insights`)
      return response.data
    } catch (error) {
      console.error('Failed to get Advantage+ Audience insights:', error)
      throw error
    }
  }

  /**
   * Get Creative Optimization insights
   */
  async getCreativeOptimizationInsights(adSetId: string): Promise<MetaCreativeOptimization> {
    try {
      const response = await api.get(`/integrations/meta/adsets/${adSetId}/creative-optimization`)
      return response.data
    } catch (error) {
      console.error('Failed to get creative optimization insights:', error)
      throw error
    }
  }

  /**
   * Setup Attribution Settings
   */
  async setupAttributionSettings(config: MetaAttributionSettings): Promise<{ success: boolean }> {
    try {
      const response = await api.post('/integrations/meta/attribution/setup', {
        attribution_spec: config.attributionSpec,
        view_through_lookback: config.viewThroughLookback,
        click_through_lookback: config.clickThroughLookback,
        conversion_windows: config.conversionWindows,
        attribution_model: config.attributionModel
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup attribution settings:', error)
      throw error
    }
  }

  /**
   * Get Business Manager insights
   */
  async getBusinessManagerInsights(businessId: string): Promise<MetaBusinessManager> {
    try {
      const response = await api.get(`/integrations/meta/business/${businessId}/insights`)
      return response.data
    } catch (error) {
      console.error('Failed to get Business Manager insights:', error)
      throw error
    }
  }

  /**
   * Create Dynamic Product Ads with Advantage+
   */
  async createDynamicProductAds(config: {
    campaignName: string
    productCatalogId: string
    productSetId: string
    budget: number
    audienceControls: any
    creativeTemplates: any[]
  }): Promise<MetaAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/meta/dynamic-product-ads', {
        name: config.campaignName,
        product_catalog_id: config.productCatalogId,
        product_set_id: config.productSetId,
        budget: config.budget,
        optimization_goal: 'OFFSITE_CONVERSIONS',
        advantage_plus_creative: true,
        advantage_plus_audience: true,
        dynamic_creative: true,
        audience_controls: config.audienceControls,
        creative_templates: config.creativeTemplates
      })
      return response.data
    } catch (error) {
      console.error('Failed to create Dynamic Product Ads:', error)
      throw error
    }
  }

  /**
   * Get Automated Rules insights
   */
  async getAutomatedRulesInsights(accountId: string): Promise<{
    active_rules: Array<{
      id: string
      name: string
      entity_type: string
      conditions: any[]
      actions: any[]
      status: string
      last_triggered: string
    }>
    performance_impact: {
      cost_savings: number
      performance_improvement: number
      time_saved_hours: number
    }
    recommendations: string[]
  }> {
    try {
      const response = await api.get(`/integrations/meta/accounts/${accountId}/automated-rules`)
      return response.data
    } catch (error) {
      console.error('Failed to get automated rules insights:', error)
      throw error
    }
  }

  /**
   * Setup Collaborative Ads
   */
  async setupCollaborativeAds(config: {
    brandPartnerId: string
    productCatalogId: string
    campaignObjective: string
    budget: number
    audienceSharing: boolean
    creativeSharing: boolean
  }): Promise<{ success: boolean; campaignId: string }> {
    try {
      const response = await api.post('/integrations/meta/collaborative-ads/setup', {
        brand_partner_id: config.brandPartnerId,
        product_catalog_id: config.productCatalogId,
        campaign_objective: config.campaignObjective,
        budget: config.budget,
        audience_sharing_enabled: config.audienceSharing,
        creative_sharing_enabled: config.creativeSharing
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup Collaborative Ads:', error)
      throw error
    }
  }

  /**
   * Get Instagram Shopping insights
   */
  async getInstagramShoppingInsights(accountId: string): Promise<{
    shopping_tags_performance: Array<{
      product_id: string
      product_name: string
      clicks: number
      impressions: number
      ctr: number
      revenue: number
    }>
    shop_performance: {
      profile_visits: number
      website_clicks: number
      product_views: number
      purchases: number
    }
    recommendations: string[]
  }> {
    try {
      const response = await api.get(`/integrations/meta/accounts/${accountId}/instagram-shopping`)
      return response.data
    } catch (error) {
      console.error('Failed to get Instagram Shopping insights:', error)
      throw error
    }
  }

  /**
   * Setup Facebook Shops integration
   */
  async setupFacebookShops(config: {
    businessId: string
    catalogId: string
    shopName: string
    shopDescription: string
    coverPhoto: string
    profilePhoto: string
    paymentSettings: any
  }): Promise<{ success: boolean; shopId: string }> {
    try {
      const response = await api.post('/integrations/meta/facebook-shops/setup', {
        business_id: config.businessId,
        catalog_id: config.catalogId,
        shop_name: config.shopName,
        shop_description: config.shopDescription,
        cover_photo: config.coverPhoto,
        profile_photo: config.profilePhoto,
        payment_settings: config.paymentSettings
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup Facebook Shops:', error)
      throw error
    }
  }

  /**
   * Get Reels Ads performance
   */
  async getReelsAdsPerformance(campaignId: string): Promise<{
    reels_metrics: {
      impressions: number
      reach: number
      video_views: number
      video_completion_rate: number
      engagement_rate: number
      cost_per_view: number
    }
    audience_insights: {
      age_breakdown: any
      gender_breakdown: any
      location_breakdown: any
    }
    creative_insights: {
      top_performing_elements: string[]
      optimization_suggestions: string[]
    }
  }> {
    try {
      const response = await api.get(`/integrations/meta/campaigns/${campaignId}/reels-performance`)
      return response.data
    } catch (error) {
      console.error('Failed to get Reels Ads performance:', error)
      throw error
    }
  }

  /**
   * Setup Meta Advantage+ Creative
   */
  async setupAdvantageCreative(config: {
    adAccountId: string
    creativeAssets: Array<{
      type: 'image' | 'video'
      url: string
      title?: string
      description?: string
    }>
    textVariations: string[]
    callToActionVariations: string[]
    enableDynamicCreative: boolean
  }): Promise<{ success: boolean; creativeId: string }> {
    try {
      const response = await api.post('/integrations/meta/advantage-creative/setup', {
        ad_account_id: config.adAccountId,
        creative_assets: config.creativeAssets,
        text_variations: config.textVariations,
        call_to_action_variations: config.callToActionVariations,
        enable_dynamic_creative: config.enableDynamicCreative,
        optimization_goals: ['REACH', 'IMPRESSIONS', 'CLICKS', 'CONVERSIONS']
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup Advantage+ Creative:', error)
      throw error
    }
  }
}

export const enhancedMetaAdsService = new EnhancedMetaAdsService()



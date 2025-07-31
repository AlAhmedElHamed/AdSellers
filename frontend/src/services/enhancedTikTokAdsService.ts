import { api } from './api'
import type {
  TikTokSparkAdsConfig,
  TikTokAdvancedCampaign,
  TikTokCreativeOptimization,
  TikTokAudienceInsights,
  TikTokBusinessCenter,
  TikTokPixelEvents,
  TikTokShoppingAds
} from '@/types/enhanced-tiktok-ads'

/**
 * Enhanced TikTok Ads Service
 * Provides advanced TikTok advertising features including Spark Ads,
 * TikTok Shopping, and latest TikTok advertising innovations
 */
export class EnhancedTikTokAdsService {

  /**
   * Create Spark Ads campaign using existing TikTok content
   */
  async createSparkAdsCampaign(config: TikTokSparkAdsConfig): Promise<TikTokAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/tiktok/spark-ads', {
        campaign_name: config.campaignName,
        budget: config.budget,
        optimization_goal: config.optimizationGoal,
        spark_ad_config: {
          video_id: config.videoId,
          creator_id: config.creatorId,
          authorization_code: config.authorizationCode,
          branded_content_toggle: config.brandedContentToggle
        },
        targeting: config.targeting,
        bidding_strategy: config.biddingStrategy,
        placement: ['PLACEMENT_TYPE_AUTOMATIC']
      })
      return response.data
    } catch (error) {
      console.error('Failed to create Spark Ads campaign:', error)
      throw error
    }
  }

  /**
   * Setup TikTok Shopping Ads
   */
  async setupShoppingAds(config: TikTokShoppingAds): Promise<TikTokAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/tiktok/shopping-ads', {
        campaign_name: config.campaignName,
        budget: config.budget,
        optimization_goal: 'COMPLETE_PAYMENT',
        catalog_id: config.catalogId,
        product_set_id: config.productSetId,
        dynamic_product_ads: true,
        shopping_ads_type: config.shoppingAdsType,
        creative_config: {
          video_templates: config.videoTemplates,
          product_showcase_format: config.productShowcaseFormat,
          call_to_action: 'SHOP_NOW'
        },
        targeting: config.targeting
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup Shopping Ads:', error)
      throw error
    }
  }

  /**
   * Get TikTok Creator insights for Spark Ads
   */
  async getCreatorInsights(creatorId: string): Promise<{
    creator_profile: {
      username: string
      follower_count: number
      engagement_rate: number
      content_categories: string[]
      audience_demographics: any
    }
    content_performance: Array<{
      video_id: string
      views: number
      likes: number
      shares: number
      comments: number
      engagement_rate: number
      spark_ads_eligible: boolean
    }>
    collaboration_metrics: {
      brand_partnerships: number
      avg_campaign_performance: any
      audience_overlap: number
    }
    recommendations: string[]
  }> {
    try {
      const response = await api.get(`/integrations/tiktok/creators/${creatorId}/insights`)
      return response.data
    } catch (error) {
      console.error('Failed to get creator insights:', error)
      throw error
    }
  }

  /**
   * Setup TikTok Pixel with enhanced events
   */
  async setupEnhancedPixel(config: {
    pixelId: string
    websiteUrl: string
    enhancedEvents: TikTokPixelEvents[]
    serverSideTracking: boolean
    dataProcessingOptions: any
  }): Promise<{
    success: boolean
    pixel_code: string
    verification_status: string
    enhanced_events_status: any
  }> {
    try {
      const response = await api.post('/integrations/tiktok/pixel/enhanced-setup', {
        pixel_id: config.pixelId,
        website_url: config.websiteUrl,
        enhanced_events: config.enhancedEvents,
        server_side_tracking: config.serverSideTracking,
        data_processing_options: config.dataProcessingOptions,
        automatic_enhanced_matching: true
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup enhanced pixel:', error)
      throw error
    }
  }

  /**
   * Get TikTok Audience Network insights
   */
  async getAudienceNetworkInsights(campaignId: string): Promise<{
    network_performance: {
      tiktok_placement: any
      pangle_placement: any
      global_app_bundle: any
    }
    audience_insights: TikTokAudienceInsights
    optimization_recommendations: string[]
    placement_recommendations: Array<{
      placement: string
      performance_score: number
      recommendation: string
    }>
  }> {
    try {
      const response = await api.get(`/integrations/tiktok/campaigns/${campaignId}/audience-network`)
      return response.data
    } catch (error) {
      console.error('Failed to get Audience Network insights:', error)
      throw error
    }
  }

  /**
   * Create TikTok Live Shopping campaign
   */
  async createLiveShoppingCampaign(config: {
    campaignName: string
    budget: number
    liveStreamId: string
    productCatalogId: string
    hostCreatorId: string
    scheduledTime: string
    targeting: any
  }): Promise<TikTokAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/tiktok/live-shopping', {
        campaign_name: config.campaignName,
        budget: config.budget,
        optimization_goal: 'LIVE_STREAM_VIEW',
        live_shopping_config: {
          live_stream_id: config.liveStreamId,
          product_catalog_id: config.productCatalogId,
          host_creator_id: config.hostCreatorId,
          scheduled_time: config.scheduledTime,
          interactive_features: ['PRODUCT_TAGS', 'LIVE_CHAT', 'SHOPPING_BAG']
        },
        targeting: config.targeting,
        placement: ['PLACEMENT_TYPE_TIKTOK']
      })
      return response.data
    } catch (error) {
      console.error('Failed to create Live Shopping campaign:', error)
      throw error
    }
  }

  /**
   * Get TikTok Creative Optimization insights
   */
  async getCreativeOptimization(adGroupId: string): Promise<TikTokCreativeOptimization> {
    try {
      const response = await api.get(`/integrations/tiktok/adgroups/${adGroupId}/creative-optimization`)
      return response.data
    } catch (error) {
      console.error('Failed to get creative optimization:', error)
      throw error
    }
  }

  /**
   * Setup TikTok Business Center integration
   */
  async setupBusinessCenter(config: {
    businessName: string
    businessType: string
    industry: string
    website: string
    businessCertification: any
  }): Promise<TikTokBusinessCenter> {
    try {
      const response = await api.post('/integrations/tiktok/business-center/setup', {
        business_name: config.businessName,
        business_type: config.businessType,
        industry: config.industry,
        website: config.website,
        business_certification: config.businessCertification,
        verification_documents: []
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup Business Center:', error)
      throw error
    }
  }

  /**
   * Get TikTok Hashtag Challenge insights
   */
  async getHashtagChallengeInsights(challengeId: string): Promise<{
    challenge_performance: {
      total_views: number
      total_participants: number
      user_generated_content: number
      engagement_rate: number
      viral_coefficient: number
    }
    trending_metrics: {
      hashtag_mentions: number
      trending_rank: number
      geographic_spread: any
      demographic_breakdown: any
    }
    content_analysis: {
      top_performing_videos: any[]
      creative_themes: string[]
      music_trends: string[]
    }
    roi_metrics: {
      brand_awareness_lift: number
      purchase_intent_lift: number
      cost_per_engagement: number
    }
  }> {
    try {
      const response = await api.get(`/integrations/tiktok/hashtag-challenges/${challengeId}/insights`)
      return response.data
    } catch (error) {
      console.error('Failed to get Hashtag Challenge insights:', error)
      throw error
    }
  }

  /**
   * Create TikTok Brand Takeover campaign
   */
  async createBrandTakeoverCampaign(config: {
    campaignName: string
    budget: number
    takeoverType: 'TOP_VIEW' | 'BRAND_TAKEOVER' | 'IN_FEED_BRAND_TAKEOVER'
    creativeAssets: any[]
    targetingCountries: string[]
    flightDates: { startDate: string; endDate: string }
  }): Promise<TikTokAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/tiktok/brand-takeover', {
        campaign_name: config.campaignName,
        budget: config.budget,
        takeover_type: config.takeoverType,
        creative_assets: config.creativeAssets,
        targeting: {
          geo_locations: config.targetingCountries,
          age_groups: ['AGE_13_17', 'AGE_18_24', 'AGE_25_34', 'AGE_35_44', 'AGE_45_54', 'AGE_55_PLUS']
        },
        flight_dates: config.flightDates,
        frequency_cap: { impression: 1, time_window: 'DAILY' }
      })
      return response.data
    } catch (error) {
      console.error('Failed to create Brand Takeover campaign:', error)
      throw error
    }
  }

  /**
   * Get TikTok Music Library for ads
   */
  async getMusicLibrary(filters: {
    genre?: string[]
    mood?: string[]
    duration?: { min: number; max: number }
    commercial_use: boolean
  }): Promise<{
    music_tracks: Array<{
      track_id: string
      title: string
      artist: string
      duration: number
      genre: string
      mood: string[]
      preview_url: string
      commercial_license: boolean
      trending_score: number
    }>
    trending_sounds: Array<{
      sound_id: string
      title: string
      usage_count: number
      trend_score: number
      category: string
    }>
    recommendations: string[]
  }> {
    try {
      const response = await api.get('/integrations/tiktok/music-library', { params: filters })
      return response.data
    } catch (error) {
      console.error('Failed to get music library:', error)
      throw error
    }
  }

  /**
   * Setup TikTok Attribution with enhanced tracking
   */
  async setupEnhancedAttribution(config: {
    attributionWindows: {
      view_through: number
      click_through: number
    }
    conversionEvents: string[]
    crossDeviceTracking: boolean
    incrementalityTesting: boolean
  }): Promise<{ success: boolean; attribution_id: string }> {
    try {
      const response = await api.post('/integrations/tiktok/attribution/enhanced-setup', {
        attribution_windows: config.attributionWindows,
        conversion_events: config.conversionEvents,
        cross_device_tracking: config.crossDeviceTracking,
        incrementality_testing: config.incrementalityTesting,
        attribution_model: 'DATA_DRIVEN'
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup enhanced attribution:', error)
      throw error
    }
  }

  /**
   * Get TikTok Automated Creative Optimization
   */
  async getAutomatedCreativeOptimization(campaignId: string): Promise<{
    auto_optimization_status: boolean
    creative_variations: Array<{
      creative_id: string
      performance_score: number
      optimization_suggestions: string[]
      auto_applied_changes: string[]
    }>
    performance_insights: {
      best_performing_elements: string[]
      underperforming_elements: string[]
      optimization_opportunities: string[]
    }
    recommendations: {
      creative_refresh: boolean
      budget_reallocation: any
      targeting_adjustments: any
    }
  }> {
    try {
      const response = await api.get(`/integrations/tiktok/campaigns/${campaignId}/auto-creative-optimization`)
      return response.data
    } catch (error) {
      console.error('Failed to get automated creative optimization:', error)
      throw error
    }
  }

  /**
   * Setup TikTok Catalog Manager for Shopping
   */
  async setupCatalogManager(config: {
    catalogName: string
    businessId: string
    productFeed: {
      feed_url: string
      feed_format: 'CSV' | 'TSV' | 'XML'
      update_schedule: string
    }
    catalogSettings: {
      currency: string
      locale: string
      time_zone: string
    }
  }): Promise<{
    success: boolean
    catalog_id: string
    feed_status: string
    product_count: number
  }> {
    try {
      const response = await api.post('/integrations/tiktok/catalog-manager/setup', {
        catalog_name: config.catalogName,
        business_id: config.businessId,
        product_feed: config.productFeed,
        catalog_settings: config.catalogSettings,
        auto_sync_enabled: true
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup Catalog Manager:', error)
      throw error
    }
  }
}

export const enhancedTikTokAdsService = new EnhancedTikTokAdsService()



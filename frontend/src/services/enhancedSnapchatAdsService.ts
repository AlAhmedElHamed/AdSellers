import { api } from './api'
import type {
  SnapchatARLensConfig,
  SnapchatAdvancedCampaign,
  SnapchatAudienceInsights,
  SnapchatCreativeOptimization,
  SnapchatBusinessManager,
  SnapchatPixelEvents,
  SnapchatCommercialAds
} from '@/types/enhanced-snapchat-ads'

/**
 * Enhanced Snapchat Ads Service
 * Provides advanced Snapchat advertising features including AR Lens integration,
 * Snapchat Shopping, and latest Snapchat advertising innovations
 */
export class EnhancedSnapchatAdsService {

  /**
   * Create AR Lens campaign with custom lens integration
   */
  async createARLensCampaign(config: SnapchatARLensConfig): Promise<SnapchatAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/snapchat/ar-lens', {
        campaign_name: config.campaignName,
        budget: config.budget,
        optimization_goal: 'SWIPES',
        ar_lens_config: {
          lens_id: config.lensId,
          lens_type: config.lensType,
          ar_experience: config.arExperience,
          call_to_action: config.callToAction,
          attachment_url: config.attachmentUrl
        },
        targeting: config.targeting,
        placement: ['SNAP_ADS', 'STORY_ADS'],
        creative_elements: config.creativeElements
      })
      return response.data
    } catch (error) {
      console.error('Failed to create AR Lens campaign:', error)
      throw error
    }
  }

  /**
   * Setup Snapchat Commercial Ads (longer video format)
   */
  async setupCommercialAds(config: SnapchatCommercialAds): Promise<SnapchatAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/snapchat/commercial-ads', {
        campaign_name: config.campaignName,
        budget: config.budget,
        optimization_goal: config.optimizationGoal,
        commercial_config: {
          video_asset: config.videoAsset,
          duration: config.duration, // Up to 3 minutes
          interactive_elements: config.interactiveElements,
          call_to_action: config.callToAction,
          brand_name: config.brandName
        },
        targeting: config.targeting,
        placement: ['SNAP_ADS'],
        frequency_cap: config.frequencyCap
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup Commercial Ads:', error)
      throw error
    }
  }

  /**
   * Create Snapchat Shopping Ads with product catalog
   */
  async createShoppingAds(config: {
    campaignName: string
    budget: number
    catalogId: string
    productSetId: string
    shoppingFormat: 'SINGLE_PRODUCT' | 'COLLECTION' | 'DYNAMIC_PRODUCT'
    targeting: any
  }): Promise<SnapchatAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/snapchat/shopping-ads', {
        campaign_name: config.campaignName,
        budget: config.budget,
        optimization_goal: 'PURCHASES',
        shopping_config: {
          catalog_id: config.catalogId,
          product_set_id: config.productSetId,
          shopping_format: config.shoppingFormat,
          dynamic_product_ads: true,
          call_to_action: 'SHOP_NOW'
        },
        targeting: config.targeting,
        placement: ['SNAP_ADS', 'STORY_ADS']
      })
      return response.data
    } catch (error) {
      console.error('Failed to create Shopping Ads:', error)
      throw error
    }
  }

  /**
   * Get Snapchat Audience Insights with Snap Lifestyle Categories
   */
  async getAudienceInsights(adAccountId: string): Promise<SnapchatAudienceInsights> {
    try {
      const response = await api.get(`/integrations/snapchat/accounts/${adAccountId}/audience-insights`)
      return response.data
    } catch (error) {
      console.error('Failed to get audience insights:', error)
      throw error
    }
  }

  /**
   * Setup Snapchat Pixel with enhanced conversion tracking
   */
  async setupEnhancedPixel(config: {
    pixelId: string
    websiteUrl: string
    enhancedConversions: boolean
    serverSideApi: boolean
    conversionEvents: SnapchatPixelEvents[]
    dataProcessingOptions: any
  }): Promise<{
    success: boolean
    pixel_code: string
    verification_status: string
    enhanced_conversions_status: boolean
  }> {
    try {
      const response = await api.post('/integrations/snapchat/pixel/enhanced-setup', {
        pixel_id: config.pixelId,
        website_url: config.websiteUrl,
        enhanced_conversions: config.enhancedConversions,
        server_side_api: config.serverSideApi,
        conversion_events: config.conversionEvents,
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
   * Get Snapchat Creative Optimization insights
   */
  async getCreativeOptimization(adSetId: string): Promise<SnapchatCreativeOptimization> {
    try {
      const response = await api.get(`/integrations/snapchat/adsets/${adSetId}/creative-optimization`)
      return response.data
    } catch (error) {
      console.error('Failed to get creative optimization:', error)
      throw error
    }
  }

  /**
   * Create Snapchat Story Ads with immersive format
   */
  async createStoryAds(config: {
    campaignName: string
    budget: number
    storyAssets: Array<{
      type: 'IMAGE' | 'VIDEO'
      url: string
      duration?: number
    }>
    interactiveElements: string[]
    targeting: any
  }): Promise<SnapchatAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/snapchat/story-ads', {
        campaign_name: config.campaignName,
        budget: config.budget,
        optimization_goal: 'STORY_OPENS',
        story_config: {
          story_assets: config.storyAssets,
          interactive_elements: config.interactiveElements,
          auto_advance: true,
          story_duration: 'FULL_STORY'
        },
        targeting: config.targeting,
        placement: ['STORY_ADS']
      })
      return response.data
    } catch (error) {
      console.error('Failed to create Story Ads:', error)
      throw error
    }
  }

  /**
   * Setup Snapchat Business Manager integration
   */
  async setupBusinessManager(config: {
    businessName: string
    businessType: string
    industry: string
    website: string
    businessVerification: any
  }): Promise<SnapchatBusinessManager> {
    try {
      const response = await api.post('/integrations/snapchat/business-manager/setup', {
        business_name: config.businessName,
        business_type: config.businessType,
        industry: config.industry,
        website: config.website,
        business_verification: config.businessVerification,
        roles_and_permissions: {
          admin: true,
          advertiser: true,
          analyst: false
        }
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup Business Manager:', error)
      throw error
    }
  }

  /**
   * Get Snapchat Lens Studio integration for custom AR experiences
   */
  async getLensStudioIntegration(): Promise<{
    available_templates: Array<{
      template_id: string
      name: string
      category: string
      complexity: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
      preview_url: string
      customization_options: string[]
    }>
    custom_lens_capabilities: {
      face_tracking: boolean
      world_tracking: boolean
      hand_tracking: boolean
      body_tracking: boolean
      voice_ml: boolean
    }
    integration_tools: {
      lens_web_builder: boolean
      camera_kit: boolean
      creative_kit: boolean
    }
  }> {
    try {
      const response = await api.get('/integrations/snapchat/lens-studio')
      return response.data
    } catch (error) {
      console.error('Failed to get Lens Studio integration:', error)
      throw error
    }
  }

  /**
   * Create Snapchat Collection Ads for product discovery
   */
  async createCollectionAds(config: {
    campaignName: string
    budget: number
    catalogId: string
    collectionType: 'LIFESTYLE' | 'PRODUCT_CATALOG' | 'INSTANT_EXPERIENCE'
    coverAsset: any
    productTiles: any[]
    targeting: any
  }): Promise<SnapchatAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/snapchat/collection-ads', {
        campaign_name: config.campaignName,
        budget: config.budget,
        optimization_goal: 'CATALOG_SALES',
        collection_config: {
          catalog_id: config.catalogId,
          collection_type: config.collectionType,
          cover_asset: config.coverAsset,
          product_tiles: config.productTiles,
          instant_experience_url: config.collectionType === 'INSTANT_EXPERIENCE' ? 'auto_generate' : null
        },
        targeting: config.targeting,
        placement: ['SNAP_ADS']
      })
      return response.data
    } catch (error) {
      console.error('Failed to create Collection Ads:', error)
      throw error
    }
  }

  /**
   * Get Snapchat Audience Network performance
   */
  async getAudienceNetworkPerformance(campaignId: string): Promise<{
    network_breakdown: {
      snapchat_properties: any
      audience_network: any
    }
    placement_performance: Array<{
      placement: string
      impressions: number
      clicks: number
      conversions: number
      cost_per_result: number
    }>
    optimization_recommendations: string[]
  }> {
    try {
      const response = await api.get(`/integrations/snapchat/campaigns/${campaignId}/audience-network`)
      return response.data
    } catch (error) {
      console.error('Failed to get Audience Network performance:', error)
      throw error
    }
  }

  /**
   * Setup Snapchat Advanced Bidding with Goal-Based Bidding
   */
  async setupAdvancedBidding(config: {
    campaignId: string
    biddingStrategy: 'AUTO_BID' | 'TARGET_COST' | 'LOWEST_COST' | 'GOAL_BASED'
    targetMetric?: string
    targetValue?: number
    bidCap?: number
    roas_target?: number
  }): Promise<{ success: boolean; bidding_id: string }> {
    try {
      const response = await api.post('/integrations/snapchat/advanced-bidding/setup', {
        campaign_id: config.campaignId,
        bidding_strategy: config.biddingStrategy,
        target_metric: config.targetMetric,
        target_value: config.targetValue,
        bid_cap: config.bidCap,
        roas_target: config.roas_target,
        optimization_preferences: {
          delivery_optimization: 'PRIORITIZE_RESULTS',
          learning_phase_optimization: true
        }
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup advanced bidding:', error)
      throw error
    }
  }

  /**
   * Get Snapchat Snap Publisher insights
   */
  async getSnapPublisherInsights(publisherId: string): Promise<{
    publisher_profile: {
      username: string
      subscriber_count: number
      story_views: number
      engagement_rate: number
      content_categories: string[]
    }
    content_performance: Array<{
      snap_id: string
      views: number
      screenshots: number
      shares: number
      story_completion_rate: number
    }>
    audience_demographics: {
      age_breakdown: any
      gender_breakdown: any
      location_breakdown: any
      interests: string[]
    }
    collaboration_opportunities: {
      brand_partnerships_available: boolean
      sponsored_content_rate: number
      audience_overlap_score: number
    }
  }> {
    try {
      const response = await api.get(`/integrations/snapchat/publishers/${publisherId}/insights`)
      return response.data
    } catch (error) {
      console.error('Failed to get Snap Publisher insights:', error)
      throw error
    }
  }

  /**
   * Setup Snapchat Dynamic Ads with real-time product updates
   */
  async setupDynamicAds(config: {
    campaignName: string
    budget: number
    catalogId: string
    dynamicFormat: 'SINGLE_IMAGE' | 'CAROUSEL' | 'COLLECTION'
    retargetingConfig: any
    prospectingConfig: any
  }): Promise<SnapchatAdvancedCampaign> {
    try {
      const response = await api.post('/integrations/snapchat/dynamic-ads', {
        campaign_name: config.campaignName,
        budget: config.budget,
        optimization_goal: 'PURCHASES',
        dynamic_config: {
          catalog_id: config.catalogId,
          dynamic_format: config.dynamicFormat,
          retargeting_config: config.retargetingConfig,
          prospecting_config: config.prospectingConfig,
          auto_optimization: true,
          real_time_updates: true
        },
        placement: ['SNAP_ADS', 'STORY_ADS']
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup Dynamic Ads:', error)
      throw error
    }
  }

  /**
   * Get Snapchat Spotlight integration for viral content
   */
  async getSpotlightIntegration(): Promise<{
    spotlight_eligibility: {
      content_guidelines: string[]
      monetization_requirements: any
      viral_potential_score: number
    }
    trending_topics: Array<{
      topic: string
      trend_score: number
      hashtags: string[]
      content_suggestions: string[]
    }>
    performance_insights: {
      top_performing_content: any[]
      engagement_patterns: any
      audience_preferences: any
    }
    advertising_opportunities: {
      sponsored_spotlight: boolean
      brand_integration: boolean
      creator_partnerships: boolean
    }
  }> {
    try {
      const response = await api.get('/integrations/snapchat/spotlight')
      return response.data
    } catch (error) {
      console.error('Failed to get Spotlight integration:', error)
      throw error
    }
  }
}

export const enhancedSnapchatAdsService = new EnhancedSnapchatAdsService()



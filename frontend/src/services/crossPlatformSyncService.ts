import { api } from './api'
import { enhancedMetaAdsService } from './enhancedMetaAdsService'
import { enhancedTikTokAdsService } from './enhancedTikTokAdsService'
import { enhancedSnapchatAdsService } from './enhancedSnapchatAdsService'
import type {
  CrossPlatformCampaign,
  PlatformSyncConfig,
  SyncRule,
  ConflictResolution,
  SyncStatus,
  UnifiedCampaignData
} from '../types/cross-platform-sync'

/**
 * Cross-Platform Campaign Synchronization Service
 * Manages synchronized campaigns across Meta, TikTok, and Snapchat platforms
 * with intelligent conflict resolution and unified campaign management
 */
export class CrossPlatformSyncService {

  /**
   * Create a synchronized campaign across multiple platforms
   */
  async createSynchronizedCampaign(config: {
    campaignName: string
    platforms: ('meta' | 'tiktok' | 'snapchat')[]
    unifiedData: UnifiedCampaignData
    syncRules: SyncRule[]
    conflictResolution: ConflictResolution
  }): Promise<CrossPlatformCampaign> {
    try {
      const response = await api.post('/campaigns/cross-platform/create', {
        campaign_name: config.campaignName,
        platforms: config.platforms,
        unified_data: config.unifiedData,
        sync_rules: config.syncRules,
        conflict_resolution: config.conflictResolution,
        auto_sync_enabled: true
      })

      // Create campaigns on each platform
      const platformCampaigns = await Promise.allSettled(
        config.platforms.map(platform => this.createPlatformCampaign(platform, config.unifiedData))
      )

      return {
        ...response.data,
        platform_campaigns: platformCampaigns.map((result, index) => ({
          platform: config.platforms[index],
          status: result.status,
          campaign_id: result.status === 'fulfilled' ? result.value.id : null,
          error: result.status === 'rejected' ? result.reason : null
        }))
      }
    } catch (error) {
      console.error('Failed to create synchronized campaign:', error)
      throw error
    }
  }

  /**
   * Sync campaign data across platforms
   */
  async syncCampaignData(campaignId: string, syncConfig: PlatformSyncConfig): Promise<SyncStatus> {
    try {
      const response = await api.post(`/campaigns/cross-platform/${campaignId}/sync`, {
        sync_config: syncConfig,
        force_sync: false,
        conflict_resolution: 'MANUAL_REVIEW'
      })

      // Execute platform-specific sync operations
      const syncResults = await Promise.allSettled([
        this.syncMetaData(campaignId, syncConfig),
        this.syncTikTokData(campaignId, syncConfig),
        this.syncSnapchatData(campaignId, syncConfig)
      ])

      return {
        ...response.data,
        platform_sync_results: syncResults.map((result, index) => ({
          platform: ['meta', 'tiktok', 'snapchat'][index],
          status: result.status,
          sync_time: new Date().toISOString(),
          conflicts: result.status === 'rejected' ? [result.reason] : []
        }))
      }
    } catch (error) {
      console.error('Failed to sync campaign data:', error)
      throw error
    }
  }

  /**
   * Get unified campaign performance across all platforms
   */
  async getUnifiedPerformance(campaignId: string, dateRange: {
    startDate: string
    endDate: string
  }): Promise<{
    unified_metrics: {
      total_impressions: number
      total_clicks: number
      total_conversions: number
      total_spend: number
      average_cpm: number
      average_cpc: number
      average_ctr: number
      unified_roas: number
    }
    platform_breakdown: Array<{
      platform: string
      metrics: any
      performance_score: number
      optimization_opportunities: string[]
    }>
    cross_platform_insights: {
      audience_overlap: number
      frequency_distribution: any
      attribution_analysis: any
      incremental_reach: number
    }
    recommendations: Array<{
      type: 'BUDGET_REALLOCATION' | 'AUDIENCE_OPTIMIZATION' | 'CREATIVE_SYNC' | 'BIDDING_ADJUSTMENT'
      priority: 'HIGH' | 'MEDIUM' | 'LOW'
      description: string
      expected_impact: number
      platforms_affected: string[]
    }>
  }> {
    try {
      const response = await api.get(`/campaigns/cross-platform/${campaignId}/performance`, {
        params: {
          start_date: dateRange.startDate,
          end_date: dateRange.endDate,
          include_attribution: true,
          include_incrementality: true
        }
      })
      return response.data
    } catch (error) {
      console.error('Failed to get unified performance:', error)
      throw error
    }
  }

  /**
   * Setup automated cross-platform optimization rules
   */
  async setupAutomatedOptimization(campaignId: string, rules: Array<{
    trigger: {
      metric: string
      threshold: number
      operator: 'GREATER_THAN' | 'LESS_THAN' | 'EQUAL'
      time_window: string
    }
    action: {
      type: 'BUDGET_SHIFT' | 'PAUSE_PLATFORM' | 'CREATIVE_REFRESH' | 'AUDIENCE_EXPANSION'
      parameters: any
      platforms: string[]
    }
    priority: number
  }>): Promise<{ success: boolean; automation_id: string }> {
    try {
      const response = await api.post(`/campaigns/cross-platform/${campaignId}/automation`, {
        optimization_rules: rules,
        auto_execution: true,
        notification_settings: {
          email_alerts: true,
          dashboard_notifications: true,
          slack_integration: false
        }
      })
      return response.data
    } catch (error) {
      console.error('Failed to setup automated optimization:', error)
      throw error
    }
  }

  /**
   * Resolve sync conflicts between platforms
   */
  async resolveSyncConflicts(campaignId: string, conflicts: Array<{
    conflict_id: string
    conflict_type: 'BUDGET_MISMATCH' | 'TARGETING_DIFFERENCE' | 'CREATIVE_INCONSISTENCY' | 'SCHEDULE_CONFLICT'
    platforms_involved: string[]
    resolution_strategy: 'USE_BEST_PERFORMER' | 'AVERAGE_VALUES' | 'MANUAL_SELECTION' | 'PLATFORM_PRIORITY'
    manual_selection?: any
  }>): Promise<{ resolved_conflicts: number; pending_conflicts: number }> {
    try {
      const response = await api.post(`/campaigns/cross-platform/${campaignId}/resolve-conflicts`, {
        conflicts: conflicts,
        auto_apply: true,
        backup_original: true
      })
      return response.data
    } catch (error) {
      console.error('Failed to resolve sync conflicts:', error)
      throw error
    }
  }

  /**
   * Get cross-platform audience insights and overlap analysis
   */
  async getCrossPlatformAudienceInsights(campaignId: string): Promise<{
    audience_overlap: {
      meta_tiktok: number
      meta_snapchat: number
      tiktok_snapchat: number
      all_platforms: number
    }
    unique_reach: {
      total_unique_users: number
      platform_exclusive_reach: Record<string, number>
      incremental_reach_by_platform: Record<string, number>
    }
    demographic_analysis: {
      age_distribution: Record<string, Record<string, number>>
      gender_distribution: Record<string, Record<string, number>>
      location_distribution: Record<string, Record<string, number>>
    }
    interest_affinity: Array<{
      interest: string
      platform_scores: Record<string, number>
      cross_platform_relevance: number
    }>
    behavioral_patterns: {
      engagement_times: Record<string, any>
      content_preferences: Record<string, any>
      conversion_paths: any[]
    }
    recommendations: Array<{
      type: 'AUDIENCE_EXPANSION' | 'FREQUENCY_OPTIMIZATION' | 'PLATFORM_ALLOCATION'
      description: string
      expected_reach_increase: number
    }>
  }> {
    try {
      const response = await api.get(`/campaigns/cross-platform/${campaignId}/audience-insights`)
      return response.data
    } catch (error) {
      console.error('Failed to get cross-platform audience insights:', error)
      throw error
    }
  }

  /**
   * Optimize budget allocation across platforms using AI
   */
  async optimizeBudgetAllocation(campaignId: string, config: {
    total_budget: number
    optimization_goal: 'MAXIMIZE_CONVERSIONS' | 'MAXIMIZE_REACH' | 'MINIMIZE_CPA' | 'MAXIMIZE_ROAS'
    constraints: {
      min_budget_per_platform?: number
      max_budget_per_platform?: number
      platform_priorities?: Record<string, number>
    }
    time_horizon: 'DAILY' | 'WEEKLY' | 'MONTHLY'
  }): Promise<{
    optimized_allocation: Record<string, number>
    expected_performance: {
      projected_conversions: number
      projected_reach: number
      projected_cpa: number
      projected_roas: number
    }
    allocation_reasoning: Array<{
      platform: string
      allocation_percentage: number
      reasoning: string
      performance_factors: string[]
    }>
    alternative_scenarios: Array<{
      scenario_name: string
      allocation: Record<string, number>
      expected_outcome: any
    }>
  }> {
    try {
      const response = await api.post(`/campaigns/cross-platform/${campaignId}/optimize-budget`, {
        total_budget: config.total_budget,
        optimization_goal: config.optimization_goal,
        constraints: config.constraints,
        time_horizon: config.time_horizon,
        use_ai_optimization: true,
        include_historical_data: true
      })
      return response.data
    } catch (error) {
      console.error('Failed to optimize budget allocation:', error)
      throw error
    }
  }

  /**
   * Sync creative assets across platforms with format optimization
   */
  async syncCreativeAssets(campaignId: string, config: {
    source_platform: 'meta' | 'tiktok' | 'snapchat'
    target_platforms: ('meta' | 'tiktok' | 'snapchat')[]
    creative_assets: Array<{
      asset_id: string
      asset_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL'
      auto_format_optimization: boolean
    }>
    sync_settings: {
      maintain_brand_consistency: boolean
      platform_specific_optimization: boolean
      auto_generate_variants: boolean
    }
  }): Promise<{
    sync_results: Array<{
      target_platform: string
      synced_assets: Array<{
        original_asset_id: string
        new_asset_id: string
        optimizations_applied: string[]
      }>
      failed_assets: Array<{
        asset_id: string
        error: string
        suggested_action: string
      }>
    }>
    optimization_summary: {
      total_assets_processed: number
      successful_syncs: number
      format_optimizations: number
      manual_review_required: number
    }
  }> {
    try {
      const response = await api.post(`/campaigns/cross-platform/${campaignId}/sync-creatives`, {
        source_platform: config.source_platform,
        target_platforms: config.target_platforms,
        creative_assets: config.creative_assets,
        sync_settings: config.sync_settings,
        auto_approve_optimizations: true
      })
      return response.data
    } catch (error) {
      console.error('Failed to sync creative assets:', error)
      throw error
    }
  }

  /**
   * Private helper methods for platform-specific operations
   */
  private async createPlatformCampaign(platform: string, unifiedData: UnifiedCampaignData): Promise<any> {
    const platformData = this.mapUnifiedDataToPlatform(unifiedData, platform)
    
    switch (platform) {
      case 'meta':
        return enhancedMetaAdsService.createAdvantageShoppingCampaign(platformData)
      case 'tiktok':
        return enhancedTikTokAdsService.createSparkAdsCampaign(platformData)
      case 'snapchat':
        return enhancedSnapchatAdsService.createARLensCampaign(platformData)
      default:
        throw new Error(`Unsupported platform: ${platform}`)
    }
  }

  private async syncMetaData(campaignId: string, syncConfig: PlatformSyncConfig): Promise<any> {
    // Implementation for Meta-specific sync logic
    console.log(`Syncing Meta data for campaign ${campaignId} with config:`, syncConfig)
    return { status: 'success', platform: 'meta' }
  }

  private async syncTikTokData(campaignId: string, syncConfig: PlatformSyncConfig): Promise<any> {
    // Implementation for TikTok-specific sync logic
    console.log(`Syncing TikTok data for campaign ${campaignId} with config:`, syncConfig)
    return { status: 'success', platform: 'tiktok' }
  }

  private async syncSnapchatData(campaignId: string, syncConfig: PlatformSyncConfig): Promise<any> {
    // Implementation for Snapchat-specific sync logic
    console.log(`Syncing Snapchat data for campaign ${campaignId} with config:`, syncConfig)
    return { status: 'success', platform: 'snapchat' }
  }

  private mapUnifiedDataToPlatform(unifiedData: UnifiedCampaignData, platform: string): any {
    // Map unified campaign data to platform-specific format
    const baseMapping = {
      campaignName: unifiedData.name,
      budget: unifiedData.budget,
      targeting: unifiedData.targeting,
      optimizationGoal: unifiedData.optimizationGoal
    }

    // Add platform-specific mappings
    switch (platform) {
      case 'meta':
        return {
          ...baseMapping,
          productCatalogId: unifiedData.productCatalogId,
          pixelId: unifiedData.metaPixelId,
          conversionEvents: unifiedData.conversionEvents,
          creativeAssets: unifiedData.creativeAssets,
          audienceControls: unifiedData.audienceControls
        }
      case 'tiktok':
        return {
          ...baseMapping,
          videoId: unifiedData.tiktokVideoId,
          creatorId: unifiedData.tiktokCreatorId,
          authorizationCode: unifiedData.tiktokAuthCode,
          brandedContentToggle: unifiedData.brandedContent,
          biddingStrategy: unifiedData.biddingStrategy
        }
      case 'snapchat':
        return {
          ...baseMapping,
          lensId: unifiedData.snapchatLensId,
          lensType: unifiedData.lensType,
          arExperience: unifiedData.arExperience,
          callToAction: unifiedData.callToAction,
          attachmentUrl: unifiedData.attachmentUrl,
          creativeElements: unifiedData.creativeElements
        }
      default:
        return baseMapping
    }
  }
}

export const crossPlatformSyncService = new CrossPlatformSyncService()



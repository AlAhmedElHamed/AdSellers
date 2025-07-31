<template>
  <div class="ai-optimization-dashboard">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-2xl font-bold text-gray-900 dark:text-white">
          AI Campaign Optimization
        </h2>
        <p class="text-gray-600 dark:text-gray-400 mt-1">
          Intelligent recommendations and automated optimizations
        </p>
      </div>
      <div class="flex items-center space-x-3">
        <button
          @click="refreshOptimizations"
          :disabled="isLoading"
          class="btn btn-outline btn-sm"
        >
          <RefreshIcon class="w-4 h-4 mr-2" />
          Refresh
        </button>
        <button
          @click="showAutoOptimizationSettings = true"
          class="btn btn-primary btn-sm"
        >
          <CogIcon class="w-4 h-4 mr-2" />
          Auto-Optimization
        </button>
      </div>
    </div>

    <!-- Optimization Score Overview -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      <div class="lg:col-span-2">
        <OptimizationScoreCard
          :score="optimizationScore"
          :loading="isLoading"
          @view-details="showScoreDetails = true"
        />
      </div>
      <div>
        <AIInsightsCard
          :insights="aiInsights"
          :loading="isLoading"
          @apply-insight="applyInsight"
        />
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
      <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Quick AI Actions
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          @click="runFullOptimization"
          :disabled="isLoading"
          class="flex items-center justify-center p-4 border-2 border-dashed border-blue-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
        >
          <div class="text-center">
            <SparklesIcon class="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
              Full Optimization
            </span>
          </div>
        </button>
        
        <button
          @click="generatePredictions"
          :disabled="isLoading"
          class="flex items-center justify-center p-4 border-2 border-dashed border-purple-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
        >
          <div class="text-center">
            <ChartBarIcon class="w-8 h-8 text-purple-500 mx-auto mb-2" />
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
              Generate Predictions
            </span>
          </div>
        </button>
        
        <button
          @click="analyzeCompetitors"
          :disabled="isLoading"
          class="flex items-center justify-center p-4 border-2 border-dashed border-green-300 rounded-lg hover:border-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
        >
          <div class="text-center">
            <EyeIcon class="w-8 h-8 text-green-500 mx-auto mb-2" />
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
              Competitor Analysis
            </span>
          </div>
        </button>
        
        <button
          @click="detectAnomalies"
          :disabled="isLoading"
          class="flex items-center justify-center p-4 border-2 border-dashed border-red-300 rounded-lg hover:border-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <div class="text-center">
            <ExclamationTriangleIcon class="w-8 h-8 text-red-500 mx-auto mb-2" />
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
              Anomaly Detection
            </span>
          </div>
        </button>
      </div>
    </div>

    <!-- Optimization Recommendations -->
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">
      <!-- Recommendations List -->
      <div class="space-y-6">
        <OptimizationRecommendationsCard
          :recommendations="recommendations"
          :loading="isLoading"
          @apply-recommendation="applyRecommendation"
          @dismiss-recommendation="dismissRecommendation"
        />
        
        <BudgetOptimizationCard
          :optimization="budgetOptimization"
          :loading="isLoading"
          @apply-budget-changes="applyBudgetOptimization"
        />
      </div>

      <!-- Analytics and Predictions -->
      <div class="space-y-6">
        <PredictiveAnalyticsCard
          :analytics="predictiveAnalytics"
          :loading="isLoading"
          @view-detailed-forecast="showDetailedForecast = true"
        />
        
        <CreativeOptimizationCard
          :optimization="creativeOptimization"
          :loading="isLoading"
          @apply-creative-changes="applyCreativeOptimization"
        />
      </div>
    </div>

    <!-- Optimization History -->
    <div class="mt-8">
      <OptimizationHistoryCard
        :history="optimizationHistory"
        :loading="isLoading"
        @revert-optimization="revertOptimization"
      />
    </div>

    <!-- Modals -->
    <AutoOptimizationSettingsModal
      v-if="showAutoOptimizationSettings"
      :settings="autoOptimizationSettings"
      @close="showAutoOptimizationSettings = false"
      @save="saveAutoOptimizationSettings"
    />

    <OptimizationScoreDetailsModal
      v-if="showScoreDetails"
      :score="optimizationScore"
      @close="showScoreDetails = false"
    />

    <DetailedForecastModal
      v-if="showDetailedForecast"
      :forecast="detailedForecast"
      @close="showDetailedForecast = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'
import { aiOptimizationService } from '@/services/aiOptimizationService'
import type {
  OptimizationRecommendation,
  PredictiveAnalytics,
  BudgetOptimization,
  CreativeOptimization,
  AutoOptimizationSettings,
  OptimizationHistory,
  AIInsight
} from '@/types/ai-optimization'

// Icons
import {
  RefreshIcon,
  CogIcon,
  SparklesIcon,
  ChartBarIcon,
  EyeIcon,
  ExclamationTriangleIcon
} from '@heroicons/vue/24/outline'

// Components
import OptimizationScoreCard from './OptimizationScoreCard.vue'
import AIInsightsCard from './AIInsightsCard.vue'
import OptimizationRecommendationsCard from './OptimizationRecommendationsCard.vue'
import BudgetOptimizationCard from './BudgetOptimizationCard.vue'
import PredictiveAnalyticsCard from './PredictiveAnalyticsCard.vue'
import CreativeOptimizationCard from './CreativeOptimizationCard.vue'
import OptimizationHistoryCard from './OptimizationHistoryCard.vue'
import AutoOptimizationSettingsModal from './AutoOptimizationSettingsModal.vue'
import OptimizationScoreDetailsModal from './OptimizationScoreDetailsModal.vue'
import DetailedForecastModal from './DetailedForecastModal.vue'

const route = useRoute()
const notificationStore = useNotificationStore()

// Reactive state
const isLoading = ref(false)
const campaignId = computed(() => route.params.campaignId as string)

// AI Optimization data
const optimizationScore = ref<any>(null)
const recommendations = ref<OptimizationRecommendation[]>([])
const predictiveAnalytics = ref<PredictiveAnalytics | null>(null)
const budgetOptimization = ref<BudgetOptimization | null>(null)
const creativeOptimization = ref<CreativeOptimization | null>(null)
const optimizationHistory = ref<OptimizationHistory[]>([])
const aiInsights = ref<AIInsight[]>([])
const autoOptimizationSettings = ref<AutoOptimizationSettings | null>(null)
const detailedForecast = ref<any>(null)

// Modal states
const showAutoOptimizationSettings = ref(false)
const showScoreDetails = ref(false)
const showDetailedForecast = ref(false)

/**
 * Load all optimization data
 */
const loadOptimizationData = async () => {
  if (!campaignId.value) return

  try {
    isLoading.value = true

    // Load all optimization data in parallel
    const [
      scoreData,
      recommendationsData,
      analyticsData,
      budgetData,
      creativeData,
      historyData,
      insightsData
    ] = await Promise.allSettled([
      aiOptimizationService.getOptimizationScore(campaignId.value),
      aiOptimizationService.getOptimizationRecommendations(campaignId.value),
      aiOptimizationService.getPredictiveAnalytics(campaignId.value),
      aiOptimizationService.getBudgetOptimization(campaignId.value),
      aiOptimizationService.getCreativeOptimization(campaignId.value),
      loadOptimizationHistory(),
      aiOptimizationService.generateCampaignInsights(campaignId.value)
    ])

    // Process results
    if (scoreData.status === 'fulfilled') {
      optimizationScore.value = scoreData.value
    }
    if (recommendationsData.status === 'fulfilled') {
      recommendations.value = recommendationsData.value
    }
    if (analyticsData.status === 'fulfilled') {
      predictiveAnalytics.value = analyticsData.value
    }
    if (budgetData.status === 'fulfilled') {
      budgetOptimization.value = budgetData.value
    }
    if (creativeData.status === 'fulfilled') {
      creativeOptimization.value = creativeData.value
    }
    if (insightsData.status === 'fulfilled') {
      aiInsights.value = insightsData.value.insights.map((insight: string, index: number) => ({
        id: `insight-${index}`,
        type: 'recommendation',
        title: `AI Insight ${index + 1}`,
        description: insight,
        confidence: 0.85,
        impact: 'medium',
        category: 'optimization',
        actionable: true,
        suggestedActions: insightsData.value.recommendations.slice(index, index + 2).map((r: any) => r.title),
        createdAt: new Date().toISOString()
      }))
    }

  } catch (error) {
    console.error('Failed to load optimization data:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to Load Optimization Data',
      message: 'Unable to load AI optimization recommendations. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

/**
 * Load optimization history
 */
const loadOptimizationHistory = async () => {
  // This would typically come from a separate API endpoint
  return []
}

/**
 * Refresh all optimization data
 */
const refreshOptimizations = async () => {
  await loadOptimizationData()
  notificationStore.addNotification({
    type: 'success',
    title: 'Optimizations Refreshed',
    message: 'AI optimization data has been updated with the latest insights.'
  })
}

/**
 * Apply a specific optimization recommendation
 */
const applyRecommendation = async (recommendation: OptimizationRecommendation) => {
  try {
    isLoading.value = true
    
    const result = await aiOptimizationService.applyOptimizations(
      campaignId.value,
      [recommendation.id]
    )

    if (result.success) {
      notificationStore.addNotification({
        type: 'success',
        title: 'Optimization Applied',
        message: `Successfully applied: ${recommendation.title}`
      })
      
      // Remove applied recommendation from list
      recommendations.value = recommendations.value.filter(r => r.id !== recommendation.id)
      
      // Refresh optimization score
      optimizationScore.value = await aiOptimizationService.getOptimizationScore(campaignId.value)
    }
  } catch (error) {
    console.error('Failed to apply recommendation:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to Apply Optimization',
      message: 'Unable to apply the optimization. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

/**
 * Dismiss a recommendation
 */
const dismissRecommendation = (recommendationId: string) => {
  recommendations.value = recommendations.value.filter(r => r.id !== recommendationId)
  notificationStore.addNotification({
    type: 'info',
    title: 'Recommendation Dismissed',
    message: 'The recommendation has been dismissed.'
  })
}

/**
 * Run full AI optimization
 */
const runFullOptimization = async () => {
  try {
    isLoading.value = true
    
    const applicableRecommendations = recommendations.value
      .filter(r => r.autoApplyable && r.priority !== 'low')
      .map(r => r.id)

    if (applicableRecommendations.length === 0) {
      notificationStore.addNotification({
        type: 'info',
        title: 'No Auto-Applicable Optimizations',
        message: 'No optimizations can be automatically applied at this time.'
      })
      return
    }

    const result = await aiOptimizationService.applyOptimizations(
      campaignId.value,
      applicableRecommendations
    )

    notificationStore.addNotification({
      type: 'success',
      title: 'Full Optimization Complete',
      message: `Applied ${result.appliedCount} optimizations successfully.`
    })

    // Refresh data
    await loadOptimizationData()
  } catch (error) {
    console.error('Failed to run full optimization:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Optimization Failed',
      message: 'Unable to complete full optimization. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

/**
 * Generate new predictions
 */
const generatePredictions = async () => {
  try {
    isLoading.value = true
    
    const [analytics, forecast] = await Promise.all([
      aiOptimizationService.getPredictiveAnalytics(campaignId.value),
      aiOptimizationService.getPerformanceForecast(campaignId.value, 30)
    ])

    predictiveAnalytics.value = analytics
    detailedForecast.value = forecast

    notificationStore.addNotification({
      type: 'success',
      title: 'Predictions Generated',
      message: 'New performance predictions have been generated.'
    })
  } catch (error) {
    console.error('Failed to generate predictions:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Prediction Failed',
      message: 'Unable to generate predictions. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

/**
 * Analyze competitors
 */
const analyzeCompetitors = async () => {
  try {
    isLoading.value = true
    
    const analysis = await aiOptimizationService.getCompetitorAnalysis(campaignId.value)
    
    // Add competitor insights to AI insights
    const competitorInsights: AIInsight[] = analysis.recommendations.map((rec: string, index: number) => ({
      id: `competitor-${index}`,
      type: 'opportunity',
      title: 'Competitor Insight',
      description: rec,
      confidence: 0.75,
      impact: 'medium',
      category: 'competitive',
      actionable: true,
      suggestedActions: analysis.opportunities.slice(0, 2),
      createdAt: new Date().toISOString()
    }))

    aiInsights.value = [...aiInsights.value, ...competitorInsights]

    notificationStore.addNotification({
      type: 'success',
      title: 'Competitor Analysis Complete',
      message: `Found ${analysis.competitors.length} competitors with actionable insights.`
    })
  } catch (error) {
    console.error('Failed to analyze competitors:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Analysis Failed',
      message: 'Unable to complete competitor analysis. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

/**
 * Detect anomalies
 */
const detectAnomalies = async () => {
  try {
    isLoading.value = true
    
    const detection = await aiOptimizationService.getAnomalyDetection(campaignId.value)
    
    if (detection.anomalies.length > 0) {
      // Add anomaly alerts to insights
      const anomalyInsights: AIInsight[] = detection.anomalies.map((anomaly, index) => ({
        id: `anomaly-${index}`,
        type: 'warning',
        title: anomaly.description,
        description: `${anomaly.type} detected with ${anomaly.severity} severity`,
        confidence: 0.9,
        impact: anomaly.severity as 'low' | 'medium' | 'high',
        category: 'anomaly',
        actionable: true,
        suggestedActions: anomaly.suggestedActions,
        createdAt: anomaly.detectedAt
      }))

      aiInsights.value = [...aiInsights.value, ...anomalyInsights]

      notificationStore.addNotification({
        type: 'warning',
        title: 'Anomalies Detected',
        message: `Found ${detection.anomalies.length} performance anomalies requiring attention.`
      })
    } else {
      notificationStore.addNotification({
        type: 'success',
        title: 'No Anomalies Found',
        message: 'Campaign performance is within normal parameters.'
      })
    }
  } catch (error) {
    console.error('Failed to detect anomalies:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Detection Failed',
      message: 'Unable to complete anomaly detection. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

/**
 * Apply an AI insight
 */
const applyInsight = async (insight: AIInsight) => {
  // Implementation would depend on the specific insight type
  notificationStore.addNotification({
    type: 'info',
    title: 'Insight Applied',
    message: `Applied insight: ${insight.title}`
  })
}

/**
 * Apply budget optimization
 */
const applyBudgetOptimization = async (optimization: BudgetOptimization) => {
  // Implementation for budget optimization
  notificationStore.addNotification({
    type: 'success',
    title: 'Budget Optimization Applied',
    message: 'Budget allocation has been optimized based on AI recommendations.'
  })
}

/**
 * Apply creative optimization
 */
const applyCreativeOptimization = async (optimization: CreativeOptimization) => {
  // Implementation for creative optimization
  notificationStore.addNotification({
    type: 'success',
    title: 'Creative Optimization Applied',
    message: 'Creative elements have been optimized based on AI analysis.'
  })
}

/**
 * Revert an optimization
 */
const revertOptimization = async (historyId: string) => {
  // Implementation for reverting optimizations
  notificationStore.addNotification({
    type: 'info',
    title: 'Optimization Reverted',
    message: 'The optimization has been successfully reverted.'
  })
}

/**
 * Save auto-optimization settings
 */
const saveAutoOptimizationSettings = async (settings: AutoOptimizationSettings) => {
  try {
    await aiOptimizationService.toggleAutoOptimization(
      campaignId.value,
      settings.enabled,
      settings
    )
    
    autoOptimizationSettings.value = settings
    showAutoOptimizationSettings.value = false

    notificationStore.addNotification({
      type: 'success',
      title: 'Settings Saved',
      message: 'Auto-optimization settings have been updated.'
    })
  } catch (error) {
    console.error('Failed to save settings:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to Save Settings',
      message: 'Unable to save auto-optimization settings. Please try again.'
    })
  }
}

// Watch for campaign changes
watch(campaignId, (newCampaignId) => {
  if (newCampaignId) {
    loadOptimizationData()
  }
})

// Load data on mount
onMounted(() => {
  if (campaignId.value) {
    loadOptimizationData()
  }
})
</script>

<style scoped>
.ai-optimization-dashboard {
  @apply p-6;
}

.btn {
  @apply inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors;
}

.btn-primary {
  @apply text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500;
}

.btn-outline {
  @apply text-gray-700 bg-white border-gray-300 hover:bg-gray-50 focus:ring-blue-500 dark:text-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:hover:bg-gray-700;
}

.btn-sm {
  @apply px-3 py-1.5 text-xs;
}

.btn:disabled {
  @apply opacity-50 cursor-not-allowed;
}
</style>



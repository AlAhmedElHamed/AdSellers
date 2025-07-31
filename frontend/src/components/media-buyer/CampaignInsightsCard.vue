<template>
  <div class="campaign-insights-card bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
    <!-- Card Header -->
    <div class="card-header p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white">
          <i class="fas fa-lightbulb text-yellow-500 mr-2"></i>
          Campaign Insights
        </h3>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedCampaign" 
            class="text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 bg-white dark:bg-gray-800 dark:text-gray-200"
            @change="loadCampaignData"
          >
            <option value="all">All Campaigns</option>
            <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">
              {{ campaign.name }}
            </option>
          </select>
          <button 
            class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none"
            @click="refreshData"
            :disabled="isLoading"
          >
            <i class="fas fa-sync-alt" :class="{ 'animate-spin': isLoading }"></i>
          </button>
        </div>
      </div>
    </div>
    
    <!-- Loading State -->
    <div v-if="isLoading" class="p-8 flex justify-center items-center">
      <div class="spinner mr-3"></div>
      <span class="text-gray-600 dark:text-gray-400">Analyzing campaign data...</span>
    </div>

    <!-- Content -->
    <div v-else class="p-4">
      <!-- Campaign Health Score -->
      <div class="mb-6">
        <div class="flex items-center justify-between mb-2">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300">Campaign Health</h4>
          <div 
            class="text-xs px-2 py-1 rounded-full" 
            :class="getHealthScoreClass(campaignData.healthScore)"
          >
            {{ getHealthScoreLabel(campaignData.healthScore) }}
          </div>
        </div>
        <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-2">
          <div 
            class="h-2.5 rounded-full" 
            :class="getHealthScoreBarClass(campaignData.healthScore)"
            :style="{ width: `${campaignData.healthScore}%` }"
          ></div>
        </div>
        <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>Needs Attention</span>
          <span>Good</span>
          <span>Excellent</span>
        </div>
      </div>

      <!-- Key Insights -->
      <div class="mb-6">
        <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Key Insights</h4>
        <div class="space-y-3">
          <div 
            v-for="(insight, index) in campaignData.insights" 
            :key="index"
            class="p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-150"
          >
            <div class="flex items-start">
              <div 
                class="h-8 w-8 rounded-full flex items-center justify-center mr-3 flex-shrink-0"
                :class="getInsightTypeClass(insight.type)"
              >
                <i :class="getInsightTypeIcon(insight.type)" class="text-white"></i>
              </div>
              <div>
                <h5 class="text-sm font-medium text-gray-900 dark:text-white mb-1">{{ insight.title }}</h5>
                <p class="text-xs text-gray-600 dark:text-gray-400">{{ insight.description }}</p>
                <div class="mt-2 flex items-center">
                  <span 
                    class="text-xs px-2 py-0.5 rounded-full mr-2" 
                    :class="getInsightImpactClass(insight.impact)"
                  >
                    {{ insight.impact.charAt(0).toUpperCase() + insight.impact.slice(1) }} Impact
                  </span>
                  <span class="text-xs text-gray-500 dark:text-gray-400">
                    <i class="fas fa-calendar-alt mr-1"></i>
                    {{ insight.date }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Performance Anomalies -->
      <div class="mb-6">
        <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Performance Anomalies</h4>
        <div v-if="campaignData.anomalies.length === 0" class="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
          <i class="fas fa-check-circle text-green-500 text-2xl mb-2"></i>
          <p class="text-sm text-gray-600 dark:text-gray-400">No anomalies detected in the selected timeframe.</p>
        </div>
        <div v-else class="space-y-3">
          <div 
            v-for="(anomaly, index) in campaignData.anomalies" 
            :key="index"
            class="p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-150"
            :class="{
              'border-l-4 border-l-red-500': anomaly.severity === 'high',
              'border-l-4 border-l-yellow-500': anomaly.severity === 'medium',
              'border-l-4 border-l-blue-500': anomaly.severity === 'low'
            }"
          >
            <div class="flex items-start">
              <div 
                class="h-8 w-8 rounded-full flex items-center justify-center mr-3 flex-shrink-0"
                :class="getAnomalySeverityClass(anomaly.severity)"
              >
                <i class="fas fa-exclamation-triangle text-white"></i>
              </div>
              <div>
                <h5 class="text-sm font-medium text-gray-900 dark:text-white mb-1">{{ anomaly.title }}</h5>
                <p class="text-xs text-gray-600 dark:text-gray-400">{{ anomaly.description }}</p>
                <div class="mt-2 flex items-center">
                  <span 
                    class="text-xs px-2 py-0.5 rounded-full mr-2" 
                    :class="getAnomalySeverityBadgeClass(anomaly.severity)"
                  >
                    {{ anomaly.severity.charAt(0).toUpperCase() + anomaly.severity.slice(1) }} Severity
                  </span>
                  <span class="text-xs text-gray-500 dark:text-gray-400">
                    <i class="fas fa-calendar-alt mr-1"></i>
                    {{ anomaly.detectedDate }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recommendations -->
      <div>
        <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Recommendations</h4>
        <div class="space-y-3">
          <div 
            v-for="(recommendation, index) in campaignData.recommendations" 
            :key="index"
            class="p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-150"
          >
            <div class="flex items-start">
              <div 
                class="h-8 w-8 rounded-full flex items-center justify-center mr-3 flex-shrink-0 bg-blue-600"
              >
                <i class="fas fa-lightbulb text-white"></i>
              </div>
              <div class="flex-1">
                <h5 class="text-sm font-medium text-gray-900 dark:text-white mb-1">{{ recommendation.title }}</h5>
                <p class="text-xs text-gray-600 dark:text-gray-400 mb-2">{{ recommendation.description }}</p>
                
                <div class="bg-gray-50 dark:bg-gray-900 p-2 rounded-md mb-2 text-xs">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-gray-500 dark:text-gray-400">Expected Impact</span>
                    <span class="font-medium text-gray-700 dark:text-gray-300">
                      {{ recommendation.expectedImpact }}
                    </span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-gray-500 dark:text-gray-400">Effort Required</span>
                    <span class="font-medium text-gray-700 dark:text-gray-300">
                      {{ recommendation.effortRequired }}
                    </span>
                  </div>
                </div>
                
                <div class="flex justify-end space-x-2">
                  <button 
                    @click="applyRecommendation(recommendation)" 
                    class="text-xs px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-200"
                  >
                    Apply
                  </button>
                  <button 
                    @click="dismissRecommendation(recommendation, index)" 
                    class="text-xs px-3 py-1 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md transition-colors duration-200"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

// State
const isLoading = ref(false)
const selectedCampaign = ref('all')
const campaigns = ref([
  { id: 'camp1', name: 'Summer Product Launch' },
  { id: 'camp2', name: 'Retargeting Campaign' },
  { id: 'camp3', name: 'Brand Awareness' },
  { id: 'camp4', name: 'Holiday Promotion' }
])

const campaignData = ref({
  healthScore: 78,
  insights: [
    {
      title: 'CTR Improvement',
      description: 'Your CTR has improved by 15% over the last 7 days, outperforming industry average by 8%.',
      type: 'positive',
      impact: 'high',
      date: 'Today'
    },
    {
      title: 'Audience Engagement',
      description: 'The 25-34 age demographic is showing 2.3x higher engagement than other segments.',
      type: 'insight',
      impact: 'medium',
      date: 'Yesterday'
    },
    {
      title: 'Budget Utilization',
      description: 'Campaign is trending to underspend by 15% this month based on current pacing.',
      type: 'warning',
      impact: 'medium',
      date: '2 days ago'
    }
  ],
  anomalies: [
    {
      title: 'Sudden CPC Increase',
      description: 'CPC increased by 30% in the last 24 hours for keywords in the "product features" ad group.',
      severity: 'high',
      detectedDate: 'Today'
    },
    {
      title: 'Conversion Rate Drop',
      description: 'Conversion rate for mobile users decreased by 18% compared to the previous week.',
      severity: 'medium',
      detectedDate: 'Yesterday'
    }
  ],
  recommendations: [
    {
      title: 'Increase budget allocation for top performing ad group',
      description: 'The "Product Features" ad group is delivering a 4.2x ROAS, 35% higher than other ad groups.',
      expectedImpact: 'High (+15% ROAS)',
      effortRequired: 'Low (5 min)',
      id: 'rec1'
    },
    {
      title: 'Pause 3 underperforming keywords',
      description: 'Keywords "generic term", "broad match", and "low intent" have spent $250 with no conversions.',
      expectedImpact: 'Medium (+8% CVR)',
      effortRequired: 'Low (2 min)',
      id: 'rec2'
    },
    {
      title: 'Add negative keywords from search term report',
      description: 'We identified 15 irrelevant search terms that are generating clicks but no conversions.',
      expectedImpact: 'Medium (+10% ROAS)',
      effortRequired: 'Medium (10 min)',
      id: 'rec3'
    }
  ]
})

// Methods
const loadCampaignData = () => {
  isLoading.value = true
  // In a real implementation, this would fetch data from an API based on the selected campaign
  setTimeout(() => {
    // Update mock data based on selected campaign
    if (selectedCampaign.value === 'camp1') {
      campaignData.value = {
        healthScore: 85,
        insights: [
          {
            title: 'Strong Performance',
            description: 'This campaign is outperforming your account average by 27% in terms of ROAS.',
            type: 'positive',
            impact: 'high',
            date: 'Today'
          },
          {
            title: 'Mobile Performance',
            description: 'Mobile conversions have increased by 32% week-over-week.',
            type: 'positive',
            impact: 'medium',
            date: 'Yesterday'
          },
          {
            title: 'Ad Rotation',
            description: 'Ad variation B is outperforming other variations with 2.1x higher CTR.',
            type: 'insight',
            impact: 'medium',
            date: '3 days ago'
          }
        ],
        anomalies: [],
        recommendations: [
          {
            title: 'Increase mobile bid adjustments',
            description: 'Given the strong mobile performance, increasing mobile bid adjustments by 15% could drive more conversions.',
            expectedImpact: 'High (+20% Conv. Volume)',
            effortRequired: 'Low (2 min)',
            id: 'rec4'
          },
          {
            title: 'Expand to similar audiences',
            description: 'Current audience performance suggests expansion to similar segments would be beneficial.',
            expectedImpact: 'Medium (+15% Reach)',
            effortRequired: 'Medium (15 min)',
            id: 'rec5'
          }
        ]
      }
    } else if (selectedCampaign.value === 'camp2') {
      campaignData.value = {
        healthScore: 62,
        insights: [
          {
            title: 'Frequency Capping',
            description: 'Users are seeing ads 5.3 times on average, which may lead to ad fatigue.',
            type: 'warning',
            impact: 'medium',
            date: 'Today'
          },
          {
            title: 'Audience Saturation',
            description: 'Primary retargeting audience is showing signs of saturation with declining CTR.',
            type: 'warning',
            impact: 'high',
            date: 'Yesterday'
          }
        ],
        anomalies: [
          {
            title: 'CTR Decline',
            description: 'CTR has declined by 25% over the past 5 days across all ad groups.',
            severity: 'medium',
            detectedDate: '2 days ago'
          }
        ],
        recommendations: [
          {
            title: 'Refresh ad creatives',
            description: 'Current ads have been running for 45+ days. Creating new variations could improve engagement.',
            expectedImpact: 'High (+30% CTR)',
            effortRequired: 'Medium (30 min)',
            id: 'rec6'
          },
          {
            title: 'Implement frequency capping',
            description: 'Limit ad exposure to 3 impressions per user per week to reduce ad fatigue.',
            expectedImpact: 'Medium (+15% CVR)',
            effortRequired: 'Low (5 min)',
            id: 'rec7'
          },
          {
            title: 'Expand retargeting window',
            description: 'Current 15-day window could be extended to 30 days to capture more potential customers.',
            expectedImpact: 'Medium (+20% Audience Size)',
            effortRequired: 'Low (5 min)',
            id: 'rec8'
          }
        ]
      }
    } else if (selectedCampaign.value === 'camp3') {
      campaignData.value = {
        healthScore: 45,
        insights: [
          {
            title: 'Low Engagement',
            description: 'Campaign has 40% lower engagement rate compared to industry benchmarks.',
            type: 'negative',
            impact: 'high',
            date: 'Today'
          },
          {
            title: 'Creative Fatigue',
            description: 'All creatives showing significant decline in CTR over the past 2 weeks.',
            type: 'negative',
            impact: 'high',
            date: 'Yesterday'
          }
        ],
        anomalies: [
          {
            title: 'Sudden Impression Drop',
            description: 'Impressions dropped by 45% yesterday across all platforms.',
            severity: 'high',
            detectedDate: 'Today'
          },
          {
            title: 'High CPM Spike',
            description: 'CPM increased by 60% on Facebook placements in the last 3 days.',
            severity: 'high',
            detectedDate: '3 days ago'
          }
        ],
        recommendations: [
          {
            title: 'Pause campaign and restructure',
            description: 'Current performance suggests a need for complete restructuring of targeting and creatives.',
            expectedImpact: 'High (Prevent further losses)',
            effortRequired: 'High (2-3 hours)',
            id: 'rec9'
          },
          {
            title: 'Develop new creative concepts',
            description: 'Current creative approach is not resonating with the target audience.',
            expectedImpact: 'High (+50% CTR potential)',
            effortRequired: 'High (1-2 days)',
            id: 'rec10'
          },
          {
            title: 'Revise audience targeting',
            description: 'Current audience segments are too broad, leading to irrelevant impressions.',
            expectedImpact: 'High (+40% Relevance Score)',
            effortRequired: 'Medium (45 min)',
            id: 'rec11'
          }
        ]
      }
    } else {
      // Default data for 'all' or any other selection
      campaignData.value = {
        healthScore: 78,
        insights: [
          {
            title: 'CTR Improvement',
            description: 'Your CTR has improved by 15% over the last 7 days, outperforming industry average by 8%.',
            type: 'positive',
            impact: 'high',
            date: 'Today'
          },
          {
            title: 'Audience Engagement',
            description: 'The 25-34 age demographic is showing 2.3x higher engagement than other segments.',
            type: 'insight',
            impact: 'medium',
            date: 'Yesterday'
          },
          {
            title: 'Budget Utilization',
            description: 'Campaign is trending to underspend by 15% this month based on current pacing.',
            type: 'warning',
            impact: 'medium',
            date: '2 days ago'
          }
        ],
        anomalies: [
          {
            title: 'Sudden CPC Increase',
            description: 'CPC increased by 30% in the last 24 hours for keywords in the "product features" ad group.',
            severity: 'high',
            detectedDate: 'Today'
          },
          {
            title: 'Conversion Rate Drop',
            description: 'Conversion rate for mobile users decreased by 18% compared to the previous week.',
            severity: 'medium',
            detectedDate: 'Yesterday'
          }
        ],
        recommendations: [
          {
            title: 'Increase budget allocation for top performing ad group',
            description: 'The "Product Features" ad group is delivering a 4.2x ROAS, 35% higher than other ad groups.',
            expectedImpact: 'High (+15% ROAS)',
            effortRequired: 'Low (5 min)',
            id: 'rec1'
          },
          {
            title: 'Pause 3 underperforming keywords',
            description: 'Keywords "generic term", "broad match", and "low intent" have spent $250 with no conversions.',
            expectedImpact: 'Medium (+8% CVR)',
            effortRequired: 'Low (2 min)',
            id: 'rec2'
          },
          {
            title: 'Add negative keywords from search term report',
            description: 'We identified 15 irrelevant search terms that are generating clicks but no conversions.',
            expectedImpact: 'Medium (+10% ROAS)',
            effortRequired: 'Medium (10 min)',
            id: 'rec3'
          }
        ]
      }
    }
    
    isLoading.value = false
  }, 800)
}

const refreshData = () => {
  loadCampaignData()
}

const applyRecommendation = (recommendation: any) => {
  // In a real implementation, this would apply the recommendation
  alert(`Applying recommendation: ${recommendation.title}`)
  // Then remove it from the list
  campaignData.value.recommendations = campaignData.value.recommendations.filter(rec => rec.id !== recommendation.id)
}

const dismissRecommendation = (recommendation: any, index: number) => {
  // In a real implementation, this would dismiss the recommendation
  campaignData.value.recommendations = campaignData.value.recommendations.filter(rec => rec.id !== recommendation.id)
}

const getHealthScoreClass = (score: number) => {
  if (score >= 80) {
    return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
  } else if (score >= 60) {
    return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'
  } else {
    return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
  }
}

const getHealthScoreLabel = (score: number) => {
  if (score >= 80) {
    return 'Excellent'
  } else if (score >= 60) {
    return 'Good'
  } else {
    return 'Needs Attention'
  }
}

const getHealthScoreBarClass = (score: number) => {
  if (score >= 80) {
    return 'bg-green-600'
  } else if (score >= 60) {
    return 'bg-yellow-500'
  } else {
    return 'bg-red-600'
  }
}

const getInsightTypeClass = (type: string) => {
  const typeClasses: Record<string, string> = {
    'positive': 'bg-green-600',
    'negative': 'bg-red-600',
    'warning': 'bg-yellow-600',
    'insight': 'bg-blue-600'
  }
  
  return typeClasses[type] || 'bg-gray-600'
}

const getInsightTypeIcon = (type: string) => {
  const typeIcons: Record<string, string> = {
    'positive': 'fas fa-arrow-up',
    'negative': 'fas fa-arrow-down',
    'warning': 'fas fa-exclamation-triangle',
    'insight': 'fas fa-lightbulb'
  }
  
  return typeIcons[type] || 'fas fa-info-circle'
}

const getInsightImpactClass = (impact: string) => {
  const impactClasses: Record<string, string> = {
    'high': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    'medium': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    'low': 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
  }
  
  return impactClasses[impact] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
}

const getAnomalySeverityClass = (severity: string) => {
  const severityClasses: Record<string, string> = {
    'high': 'bg-red-600',
    'medium': 'bg-yellow-600',
    'low': 'bg-blue-600'
  }
  
  return severityClasses[severity] || 'bg-gray-600'
}

const getAnomalySeverityBadgeClass = (severity: string) => {
  const severityClasses: Record<string, string> = {
    'high': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    'medium': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    'low': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
  }
  
  return severityClasses[severity] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
}

// Lifecycle hooks
onMounted(() => {
  loadCampaignData()
})
</script>

<style scoped>
.campaign-insights-card {
  transition: all 0.3s ease;
}

.spinner {
  border: 3px solid rgba(160, 174, 192, 0.3);
  border-radius: 50%;
  border-top: 3px solid #3b82f6;
  width: 24px;
  height: 24px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>



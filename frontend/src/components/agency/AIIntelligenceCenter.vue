<template>
  <div class="ai-intelligence-center bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
    <!-- Header -->
    <div class="center-header p-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-purple-50">
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <div class="ai-icon mr-3 bg-indigo-100 text-indigo-600 p-2 rounded-lg">
            <i class="ti ti-brain text-xl"></i>
          </div>
          <div>
            <h3 class="text-lg font-semibold text-gray-800">AI Intelligence Center</h3>
            <p class="text-sm text-gray-600 mt-1">AI-powered insights and recommendations</p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <button 
            class="text-gray-500 hover:text-gray-700 focus:outline-none"
            @click="refreshInsights"
            :disabled="isLoading"
          >
            <i class="ti ti-refresh" :class="{ 'animate-spin': isLoading }"></i>
          </button>
          <button 
            class="text-gray-500 hover:text-gray-700 focus:outline-none"
            @click="toggleSettings"
          >
            <i class="ti ti-settings"></i>
          </button>
        </div>
      </div>
    </div>
    
    <!-- AI Settings Panel (hidden by default) -->
    <div 
      v-if="showSettings" 
      class="settings-panel p-4 border-b border-gray-200 bg-gray-50"
    >
      <h4 class="text-sm font-semibold text-gray-700 mb-3">AI Intelligence Settings</h4>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="setting-group">
          <h5 class="text-xs font-medium text-gray-600 mb-2">Insight Categories</h5>
          <div class="space-y-2">
            <label class="flex items-center">
              <input type="checkbox" v-model="settings.categories.performance" class="form-checkbox h-4 w-4 text-indigo-600">
              <span class="ml-2 text-sm text-gray-700">Performance Insights</span>
            </label>
            <label class="flex items-center">
              <input type="checkbox" v-model="settings.categories.budget" class="form-checkbox h-4 w-4 text-indigo-600">
              <span class="ml-2 text-sm text-gray-700">Budget Optimization</span>
            </label>
            <label class="flex items-center">
              <input type="checkbox" v-model="settings.categories.trends" class="form-checkbox h-4 w-4 text-indigo-600">
              <span class="ml-2 text-sm text-gray-700">Market Trends</span>
            </label>
            <label class="flex items-center">
              <input type="checkbox" v-model="settings.categories.creative" class="form-checkbox h-4 w-4 text-indigo-600">
              <span class="ml-2 text-sm text-gray-700">Creative Recommendations</span>
            </label>
          </div>
        </div>
        <div class="setting-group">
          <h5 class="text-xs font-medium text-gray-600 mb-2">Insight Frequency</h5>
          <div class="relative">
            <select 
              v-model="settings.frequency" 
              class="block w-full text-sm border border-gray-300 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="realtime">Real-time</option>
            </select>
          </div>
          
          <h5 class="text-xs font-medium text-gray-600 mt-4 mb-2">Insight Depth</h5>
          <div class="relative">
            <select 
              v-model="settings.depth" 
              class="block w-full text-sm border border-gray-300 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="basic">Basic</option>
              <option value="detailed">Detailed</option>
              <option value="comprehensive">Comprehensive</option>
            </select>
          </div>
        </div>
      </div>
      <div class="flex justify-end mt-4">
        <button 
          class="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          @click="saveSettings"
        >
          Save Settings
        </button>
      </div>
    </div>
    
    <!-- AI Insights Dashboard -->
    <div class="insights-dashboard p-4">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <!-- AI Health Score -->
        <div class="health-score-card p-4 rounded-lg border border-indigo-200 bg-indigo-50">
          <div class="flex items-center justify-between mb-3">
            <h4 class="text-sm font-semibold text-gray-800">Agency Health Score</h4>
            <i class="ti ti-heartbeat text-indigo-600"></i>
          </div>
          <div class="score-display flex items-center">
            <div class="relative w-16 h-16 mr-3">
              <svg class="w-full h-full" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="16" fill="none" stroke="#E2E8F0" stroke-width="2"></circle>
                <circle 
                  cx="18" 
                  cy="18" 
                  r="16" 
                  fill="none" 
                  :stroke="getHealthScoreColor(aiHealthScore)" 
                  stroke-width="2" 
                  stroke-dasharray="100" 
                  :stroke-dashoffset="100 - aiHealthScore"
                  transform="rotate(-90 18 18)"
                ></circle>
                <text 
                  x="18" 
                  y="20" 
                  text-anchor="middle" 
                  :fill="getHealthScoreColor(aiHealthScore)" 
                  font-size="8"
                  font-weight="bold"
                >
                  {{ aiHealthScore }}
                </text>
              </svg>
            </div>
            <div>
              <div class="text-lg font-bold" :class="getHealthScoreTextClass(aiHealthScore)">{{ getHealthScoreLabel(aiHealthScore) }}</div>
              <p class="text-xs text-gray-600">{{ aiHealthScoreInsight }}</p>
            </div>
          </div>
        </div>
        
        <!-- AI Opportunity Score -->
        <div class="opportunity-score-card p-4 rounded-lg border border-green-200 bg-green-50">
          <div class="flex items-center justify-between mb-3">
            <h4 class="text-sm font-semibold text-gray-800">Growth Opportunity</h4>
            <i class="ti ti-chart-arrows-vertical text-green-600"></i>
          </div>
          <div class="score-display flex items-center">
            <div class="relative w-16 h-16 mr-3">
              <svg class="w-full h-full" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="16" fill="none" stroke="#E2E8F0" stroke-width="2"></circle>
                <circle 
                  cx="18" 
                  cy="18" 
                  r="16" 
                  fill="none" 
                  stroke="#10B981" 
                  stroke-width="2" 
                  stroke-dasharray="100" 
                  :stroke-dashoffset="100 - aiOpportunityScore"
                  transform="rotate(-90 18 18)"
                ></circle>
                <text 
                  x="18" 
                  y="20" 
                  text-anchor="middle" 
                  fill="#10B981" 
                  font-size="8"
                  font-weight="bold"
                >
                  {{ aiOpportunityScore }}
                </text>
              </svg>
            </div>
            <div>
              <div class="text-lg font-bold text-green-700">High Potential</div>
              <p class="text-xs text-gray-600">{{ aiOpportunityInsight }}</p>
            </div>
          </div>
        </div>
        
        <!-- AI Risk Assessment -->
        <div class="risk-assessment-card p-4 rounded-lg border border-yellow-200 bg-yellow-50">
          <div class="flex items-center justify-between mb-3">
            <h4 class="text-sm font-semibold text-gray-800">Risk Assessment</h4>
            <i class="ti ti-shield text-yellow-600"></i>
          </div>
          <div class="score-display flex items-center">
            <div class="relative w-16 h-16 mr-3">
              <svg class="w-full h-full" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="16" fill="none" stroke="#E2E8F0" stroke-width="2"></circle>
                <circle 
                  cx="18" 
                  cy="18" 
                  r="16" 
                  fill="none" 
                  stroke="#F59E0B" 
                  stroke-width="2" 
                  stroke-dasharray="100" 
                  :stroke-dashoffset="100 - aiRiskScore"
                  transform="rotate(-90 18 18)"
                ></circle>
                <text 
                  x="18" 
                  y="20" 
                  text-anchor="middle" 
                  fill="#F59E0B" 
                  font-size="8"
                  font-weight="bold"
                >
                  {{ aiRiskScore }}
                </text>
              </svg>
            </div>
            <div>
              <div class="text-lg font-bold text-yellow-700">Moderate Risk</div>
              <p class="text-xs text-gray-600">{{ aiRiskInsight }}</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- AI Strategic Insights -->
      <div class="strategic-insights mb-6">
        <div class="flex items-center justify-between mb-3">
          <h4 class="text-md font-semibold text-gray-800">Strategic Insights</h4>
          <div class="flex items-center">
            <span class="text-xs text-gray-500 mr-2">Filter:</span>
            <select 
              v-model="selectedInsightCategory" 
              class="text-xs border border-gray-300 rounded-md px-2 py-1 bg-white"
            >
              <option value="all">All Insights</option>
              <option value="performance">Performance</option>
              <option value="budget">Budget</option>
              <option value="trends">Market Trends</option>
              <option value="creative">Creative</option>
            </select>
          </div>
        </div>
        
        <div class="insights-grid grid grid-cols-1 md:grid-cols-2 gap-4">
          <div 
            v-for="insight in filteredInsights" 
            :key="insight.id"
            class="insight-card p-4 rounded-lg border hover:shadow-md transition-all duration-200"
            :class="getInsightCardClass(insight.category)"
          >
            <div class="flex items-start">
              <div 
                class="insight-icon p-2 rounded-md mr-3" 
                :class="getInsightIconClass(insight.category)"
              >
                <i :class="[insight.icon, 'text-lg']"></i>
              </div>
              <div class="flex-1">
                <div class="flex items-center justify-between">
                  <h5 class="text-sm font-semibold text-gray-800">{{ insight.title }}</h5>
                  <span 
                    class="text-xs px-2 py-0.5 rounded-full" 
                    :class="getInsightTagClass(insight.category)"
                  >
                    {{ getCategoryLabel(insight.category) }}
                  </span>
                </div>
                <p class="text-xs text-gray-600 mt-1">{{ insight.description }}</p>
                <div class="flex items-center justify-between mt-3">
                  <div class="text-xs text-gray-500">{{ insight.date }}</div>
                  <button 
                    class="text-xs text-indigo-600 hover:text-indigo-800 flex items-center"
                    @click="applyInsight(insight)"
                  >
                    Apply Insight
                    <i class="ti ti-arrow-right ml-1"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- AI Recommendation Engine -->
      <div class="recommendation-engine border-t border-gray-200 pt-6">
        <div class="flex items-center justify-between mb-4">
          <h4 class="text-md font-semibold text-gray-800">AI Recommendations</h4>
          <button 
            class="text-xs px-3 py-1 bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200 focus:outline-none"
            @click="generateRecommendations"
          >
            Generate New Recommendations
          </button>
        </div>
        
        <div class="recommendations-container">
          <div 
            v-for="(recommendation, index) in aiRecommendations" 
            :key="index"
            class="recommendation-item p-4 mb-3 rounded-lg border border-gray-200 hover:border-indigo-200 transition-colors duration-200"
          >
            <div class="flex items-start">
              <div class="recommendation-priority mr-3">
                <div 
                  class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  :class="getPriorityClass(recommendation.priority)"
                >
                  {{ recommendation.priority }}
                </div>
              </div>
              <div class="flex-1">
                <h5 class="text-sm font-medium text-gray-800">{{ recommendation.title }}</h5>
                <p class="text-xs text-gray-600 mt-1">{{ recommendation.description }}</p>
                
                <div class="recommendation-details mt-3">
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                    <div class="detail-item">
                      <span class="text-gray-500">Impact:</span>
                      <span class="font-medium text-gray-700">{{ recommendation.impact }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="text-gray-500">Effort:</span>
                      <span class="font-medium text-gray-700">{{ recommendation.effort }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="text-gray-500">Timeline:</span>
                      <span class="font-medium text-gray-700">{{ recommendation.timeline }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="text-gray-500">Confidence:</span>
                      <span class="font-medium text-gray-700">{{ recommendation.confidence }}%</span>
                    </div>
                  </div>
                </div>
                
                <div class="recommendation-actions flex items-center justify-end mt-3 space-x-2">
                  <button 
                    class="text-xs px-2 py-1 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none"
                    @click="dismissRecommendation(index)"
                  >
                    Dismiss
                  </button>
                  <button 
                    class="text-xs px-2 py-1 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none"
                    @click="implementRecommendation(recommendation)"
                  >
                    Implement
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
import { ref, computed, onMounted } from 'vue'

// Props
interface Props {
  agencyId?: string
}

const props = withDefaults(defineProps<Props>(), {
  agencyId: 'current'
})

// State
const isLoading = ref(false)
const showSettings = ref(false)
const selectedInsightCategory = ref('all')

// AI Scores
const aiHealthScore = ref(82)
const aiHealthScoreInsight = ref('Your agency is performing well with strong client retention and campaign performance.')
const aiOpportunityScore = ref(76)
const aiOpportunityInsight = ref('Potential for 15-20% growth in the retail and technology sectors based on market trends.')
const aiRiskScore = ref(35)
const aiRiskInsight = ref('Low risk profile with some exposure to seasonal fluctuations in the retail sector.')

// AI Settings
const settings = ref({
  categories: {
    performance: true,
    budget: true,
    trends: true,
    creative: true
  },
  frequency: 'daily',
  depth: 'detailed'
})

// AI Strategic Insights
const aiInsights = ref([
  {
    id: 1,
    title: 'Campaign Performance Optimization',
    description: 'Social media campaigns for Nexus Technologies are outperforming industry benchmarks by 32%. Consider reallocating budget from underperforming search campaigns.',
    category: 'performance',
    icon: 'ti ti-chart-bar',
    date: 'Today',
    confidence: 92
  },
  {
    id: 2,
    title: 'Budget Allocation Opportunity',
    description: 'Current budget distribution shows 15% inefficiency in display ad spend. Recommend shifting $12,500 to high-performing social and email channels.',
    category: 'budget',
    icon: 'ti ti-coin',
    date: 'Today',
    confidence: 88
  },
  {
    id: 3,
    title: 'Emerging Market Trend',
    description: 'Analysis of market data indicates growing interest in sustainable products among your target demographic. Consider highlighting sustainability in upcoming campaigns.',
    category: 'trends',
    icon: 'ti ti-trending-up',
    date: 'Yesterday',
    confidence: 78
  },
  {
    id: 4,
    title: 'Creative Asset Optimization',
    description: 'A/B testing shows that video content with product demonstrations generates 47% higher engagement than static images. Recommend increasing video content.',
    category: 'creative',
    icon: 'ti ti-photo',
    date: 'Yesterday',
    confidence: 85
  },
  {
    id: 5,
    title: 'Seasonal Campaign Opportunity',
    description: 'Historical data suggests optimal timing for holiday campaign launch is 6 weeks before peak season. Recommend preparing assets by October 15.',
    category: 'performance',
    icon: 'ti ti-calendar',
    date: '2 days ago',
    confidence: 90
  },
  {
    id: 6,
    title: 'Competitor Strategy Shift',
    description: 'Major competitors have increased spending on influencer marketing by 35% this quarter. Consider evaluating your influencer strategy to maintain market position.',
    category: 'trends',
    icon: 'ti ti-users',
    date: '3 days ago',
    confidence: 82
  }
])

// AI Recommendations
const aiRecommendations = ref([
  {
    title: 'Optimize Social Media Ad Spend',
    description: 'Increase budget allocation for Instagram and TikTok campaigns by 20% based on recent performance data and audience engagement metrics.',
    priority: 1,
    impact: 'High',
    effort: 'Low',
    timeline: '1-2 weeks',
    confidence: 94,
    category: 'budget'
  },
  {
    title: 'Implement Cross-Channel Attribution Model',
    description: 'Current last-click attribution model undervalues top-of-funnel activities. Implement multi-touch attribution to better understand customer journey.',
    priority: 2,
    impact: 'High',
    effort: 'Medium',
    timeline: '3-4 weeks',
    confidence: 89,
    category: 'performance'
  },
  {
    title: 'Develop Sustainability-Focused Campaign',
    description: 'Create a campaign highlighting client sustainability initiatives to capitalize on growing consumer interest in eco-friendly products and services.',
    priority: 3,
    impact: 'Medium',
    effort: 'Medium',
    timeline: '4-6 weeks',
    confidence: 82,
    category: 'creative'
  },
  {
    title: 'Restructure Team Workload Distribution',
    description: 'Analysis shows uneven workload distribution among team members. Redistribute campaign responsibilities to optimize efficiency and prevent burnout.',
    priority: 4,
    impact: 'Medium',
    effort: 'Low',
    timeline: '1-2 weeks',
    confidence: 78,
    category: 'performance'
  }
])

// Computed properties
const filteredInsights = computed(() => {
  if (selectedInsightCategory.value === 'all') {
    return aiInsights.value
  }
  
  return aiInsights.value.filter(insight => insight.category === selectedInsightCategory.value)
})

// Methods
const toggleSettings = () => {
  showSettings.value = !showSettings.value
}

const saveSettings = () => {
  // In a real application, this would save settings to an API
  showSettings.value = false
  refreshInsights()
}

const refreshInsights = async () => {
  isLoading.value = true
  
  try {
    // In a real application, this would be an API call
    // await fetchAIInsights(props.agencyId, settings.value)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update AI scores with slight variations to simulate real-time changes
    aiHealthScore.value = Math.min(100, Math.max(0, aiHealthScore.value + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 3)))
    aiOpportunityScore.value = Math.min(100, Math.max(0, aiOpportunityScore.value + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 3)))
    aiRiskScore.value = Math.min(100, Math.max(0, aiRiskScore.value + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 2)))
    
    // In a real application, we would update the insights and recommendations from the API response
  } catch (error) {
    console.error('Error refreshing AI insights:', error)
  } finally {
    isLoading.value = false
  }
}

const generateRecommendations = async () => {
  isLoading.value = true
  
  try {
    // In a real application, this would be an API call
    // await generateAIRecommendations(props.agencyId, settings.value)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // In a real application, we would update the recommendations from the API response
    // For demo purposes, we'll just shuffle the existing recommendations
    aiRecommendations.value = [...aiRecommendations.value].sort(() => Math.random() - 0.5)
  } catch (error) {
    console.error('Error generating AI recommendations:', error)
  } finally {
    isLoading.value = false
  }
}

const applyInsight = (insight: any) => {
  // In a real application, this would apply the insight to the relevant part of the system
  console.log('Applying insight:', insight)
  
  // Show a success message or trigger an action based on the insight category
  alert(`Insight applied: ${insight.title}`)
}

const dismissRecommendation = (index: number) => {
  // Remove the recommendation from the list
  aiRecommendations.value.splice(index, 1)
}

const implementRecommendation = (recommendation: any) => {
  // In a real application, this would implement the recommendation
  console.log('Implementing recommendation:', recommendation)
  
  // Show a success message or trigger an action based on the recommendation category
  alert(`Recommendation implemented: ${recommendation.title}`)
  
  // Remove the recommendation from the list
  const index = aiRecommendations.value.findIndex(r => r.title === recommendation.title)
  if (index !== -1) {
    aiRecommendations.value.splice(index, 1)
  }
}

const getHealthScoreColor = (score: number) => {
  if (score >= 80) return '#10B981' // green
  if (score >= 60) return '#3B82F6' // blue
  if (score >= 40) return '#F59E0B' // amber
  return '#EF4444' // red
}

const getHealthScoreTextClass = (score: number) => {
  if (score >= 80) return 'text-green-700'
  if (score >= 60) return 'text-blue-700'
  if (score >= 40) return 'text-yellow-700'
  return 'text-red-700'
}

const getHealthScoreLabel = (score: number) => {
  if (score >= 80) return 'Excellent'
  if (score >= 60) return 'Good'
  if (score >= 40) return 'Average'
  return 'Needs Improvement'
}

const getInsightCardClass = (category: string) => {
  switch (category) {
    case 'performance':
      return 'border-blue-200 hover:border-blue-300'
    case 'budget':
      return 'border-green-200 hover:border-green-300'
    case 'trends':
      return 'border-purple-200 hover:border-purple-300'
    case 'creative':
      return 'border-orange-200 hover:border-orange-300'
    default:
      return 'border-gray-200 hover:border-gray-300'
  }
}

const getInsightIconClass = (category: string) => {
  switch (category) {
    case 'performance':
      return 'bg-blue-100 text-blue-600'
    case 'budget':
      return 'bg-green-100 text-green-600'
    case 'trends':
      return 'bg-purple-100 text-purple-600'
    case 'creative':
      return 'bg-orange-100 text-orange-600'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

const getInsightTagClass = (category: string) => {
  switch (category) {
    case 'performance':
      return 'bg-blue-100 text-blue-800'
    case 'budget':
      return 'bg-green-100 text-green-800'
    case 'trends':
      return 'bg-purple-100 text-purple-800'
    case 'creative':
      return 'bg-orange-100 text-orange-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getCategoryLabel = (category: string) => {
  switch (category) {
    case 'performance':
      return 'Performance'
    case 'budget':
      return 'Budget'
    case 'trends':
      return 'Market Trends'
    case 'creative':
      return 'Creative'
    default:
      return category
  }
}

const getPriorityClass = (priority: number) => {
  switch (priority) {
    case 1:
      return 'bg-red-600'
    case 2:
      return 'bg-orange-500'
    case 3:
      return 'bg-yellow-500'
    case 4:
    case 5:
      return 'bg-blue-500'
    default:
      return 'bg-gray-500'
  }
}

// Lifecycle hooks
onMounted(() => {
  refreshInsights()
})
</script>

<style scoped>
.ai-intelligence-center {
  transition: all 0.3s ease;
}

.insight-card {
  transition: all 0.3s ease;
}

.insight-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.recommendation-item {
  transition: all 0.3s ease;
}

.recommendation-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

circle {
  transition: stroke-dashoffset 0.8s ease;
}

@media (max-width: 768px) {
  .insights-grid {
    grid-template-columns: 1fr;
  }
}
</style>



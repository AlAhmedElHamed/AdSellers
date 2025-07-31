<template>
  <div class="optimization-center">
    <!-- Header Section -->
    <div class="header-section mb-8">
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Optimization Center
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            AI-powered insights and recommendations to improve campaign performance
          </p>
        </div>
        
        <div class="flex items-center space-x-4 mt-4 lg:mt-0">
          <button class="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
            <i class="fas fa-sync-alt mr-2"></i>
            Refresh Insights
          </button>
          
          <button class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            <i class="fas fa-magic mr-2"></i>
            Auto-Optimize
          </button>
        </div>
      </div>
    </div>

    <!-- Optimization Score Card -->
    <div class="optimization-score mb-8">
      <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
            Overall Optimization Score
          </h2>
          <div class="flex items-center space-x-2">
            <span class="text-sm text-gray-500 dark:text-gray-400">Last updated:</span>
            <span class="text-sm font-medium text-gray-900 dark:text-white">{{ lastUpdated }}</span>
          </div>
        </div>
        
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Score Circle -->
          <div class="flex items-center justify-center">
            <div class="relative w-32 h-32">
              <svg class="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  stroke="currentColor"
                  stroke-width="8"
                  fill="none"
                  class="text-gray-200 dark:text-gray-700"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  stroke="currentColor"
                  stroke-width="8"
                  fill="none"
                  stroke-linecap="round"
                  :stroke-dasharray="circumference"
                  :stroke-dashoffset="circumference - (optimizationScore / 100) * circumference"
                  :class="getScoreColor(optimizationScore)"
                  class="transition-all duration-1000 ease-out"
                />
              </svg>
              <div class="absolute inset-0 flex items-center justify-center">
                <div class="text-center">
                  <div class="text-3xl font-bold text-gray-900 dark:text-white">{{ optimizationScore }}</div>
                  <div class="text-sm text-gray-500 dark:text-gray-400">Score</div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Score Breakdown -->
          <div class="lg:col-span-2 space-y-4">
            <div 
              v-for="category in scoreBreakdown"
              :key="category.name"
              class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
            >
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 rounded-lg flex items-center justify-center" :class="category.iconBg">
                  <i :class="category.icon" class="text-white"></i>
                </div>
                <div>
                  <div class="font-medium text-gray-900 dark:text-white">{{ category.name }}</div>
                  <div class="text-sm text-gray-500 dark:text-gray-400">{{ category.description }}</div>
                </div>
              </div>
              
              <div class="flex items-center space-x-4">
                <div class="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    class="h-2 rounded-full transition-all duration-500"
                    :class="getScoreColor(category.score)"
                    :style="{ width: `${category.score}%` }"
                  ></div>
                </div>
                <span class="text-lg font-semibold text-gray-900 dark:text-white w-8">{{ category.score }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions & Recommendations -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      <!-- Priority Recommendations -->
      <div class="priority-recommendations bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
            Priority Recommendations
          </h2>
          <span class="px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200 text-xs font-medium rounded-full">
            {{ priorityRecommendations.length }} High Impact
          </span>
        </div>
        
        <div class="space-y-4">
          <div 
            v-for="recommendation in priorityRecommendations"
            :key="recommendation.id"
            class="recommendation-card p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
            @click="viewRecommendation(recommendation)"
          >
            <div class="flex items-start space-x-3">
              <div class="w-8 h-8 rounded-lg flex items-center justify-center" :class="recommendation.iconBg">
                <i :class="recommendation.icon" class="text-white text-sm"></i>
              </div>
              
              <div class="flex-1">
                <div class="flex items-center justify-between mb-2">
                  <h3 class="font-medium text-gray-900 dark:text-white">{{ recommendation.title }}</h3>
                  <span class="text-sm font-medium" :class="getImpactColor(recommendation.impact)">
                    {{ recommendation.impact }} Impact
                  </span>
                </div>
                
                <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">{{ recommendation.description }}</p>
                
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                    <span>{{ recommendation.campaign }}</span>
                    <span>•</span>
                    <span>Potential: {{ recommendation.potential }}</span>
                  </div>
                  
                  <button 
                    @click.stop="applyRecommendation(recommendation)"
                    class="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Quick Optimization Actions -->
      <div class="quick-actions bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Quick Optimization Actions
        </h2>
        
        <div class="grid grid-cols-1 gap-4">
          <button 
            v-for="action in quickActions"
            :key="action.id"
            @click="executeAction(action)"
            class="action-card p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
          >
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-lg flex items-center justify-center" :class="action.iconBg">
                <i :class="action.icon" class="text-white"></i>
              </div>
              
              <div class="flex-1">
                <div class="font-medium text-gray-900 dark:text-white">{{ action.title }}</div>
                <div class="text-sm text-gray-500 dark:text-gray-400">{{ action.description }}</div>
              </div>
              
              <div class="text-right">
                <div class="text-sm font-medium text-green-600 dark:text-green-400">{{ action.benefit }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400">Expected</div>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Performance Insights -->
    <div class="performance-insights mb-8">
      <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
            Performance Insights
          </h2>
          
          <div class="flex items-center space-x-4">
            <select 
              v-model="selectedTimeframe"
              class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div 
            v-for="insight in performanceInsights"
            :key="insight.metric"
            class="insight-card p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
          >
            <div class="flex items-center justify-between mb-3">
              <div class="w-8 h-8 rounded-lg flex items-center justify-center" :class="insight.iconBg">
                <i :class="insight.icon" class="text-white text-sm"></i>
              </div>
              <span class="text-xs font-medium px-2 py-1 rounded-full" :class="getTrendClass(insight.trend)">
                {{ insight.trend > 0 ? '+' : '' }}{{ insight.trend }}%
              </span>
            </div>
            
            <div class="mb-2">
              <div class="text-2xl font-bold text-gray-900 dark:text-white">{{ insight.value }}</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">{{ insight.metric }}</div>
            </div>
            
            <div class="text-xs text-gray-600 dark:text-gray-400">
              {{ insight.insight }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Campaign Performance Table -->
    <div class="campaign-performance bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
      <div class="p-6 border-b border-gray-200 dark:border-gray-700">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
            Campaign Performance Analysis
          </h2>
          
          <div class="flex items-center space-x-4">
            <select 
              v-model="performanceFilter"
              class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="all">All Campaigns</option>
              <option value="underperforming">Underperforming</option>
              <option value="high_potential">High Potential</option>
              <option value="top_performers">Top Performers</option>
            </select>
            
            <button class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
              <i class="fas fa-download mr-2"></i>
              Export Report
            </button>
          </div>
        </div>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Campaign
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Optimization Score
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Performance
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Issues
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Recommendations
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
            <tr 
              v-for="campaign in filteredCampaigns"
              :key="campaign.id"
              class="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-10 w-10">
                    <div class="h-10 w-10 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                      <span class="text-white font-semibold text-sm">{{ campaign.name.charAt(0) }}</span>
                    </div>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">{{ campaign.name }}</div>
                    <div class="text-sm text-gray-500 dark:text-gray-400">{{ campaign.platform }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center space-x-2">
                  <div class="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      class="h-2 rounded-full transition-all duration-500"
                      :class="getScoreColor(campaign.optimizationScore)"
                      :style="{ width: `${campaign.optimizationScore}%` }"
                    ></div>
                  </div>
                  <span class="text-sm font-medium text-gray-900 dark:text-white">{{ campaign.optimizationScore }}</span>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="space-y-1">
                  <div class="flex justify-between text-sm">
                    <span class="text-gray-600 dark:text-gray-400">CTR:</span>
                    <span class="font-medium" :class="getCTRClass(campaign.ctr)">{{ campaign.ctr }}%</span>
                  </div>
                  <div class="flex justify-between text-sm">
                    <span class="text-gray-600 dark:text-gray-400">ROAS:</span>
                    <span class="font-medium" :class="getROASClass(campaign.roas)">{{ campaign.roas }}x</span>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="space-y-1">
                  <span 
                    v-for="issue in campaign.issues"
                    :key="issue"
                    class="inline-block px-2 py-1 text-xs font-medium rounded-full mr-1 mb-1"
                    :class="getIssueClass(issue)"
                  >
                    {{ issue }}
                  </span>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-white">
                  {{ campaign.recommendationCount }} available
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex items-center space-x-2">
                  <button 
                    @click="optimizeCampaign(campaign)"
                    class="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                    title="Optimize Campaign"
                  >
                    <i class="fas fa-magic"></i>
                  </button>
                  <button 
                    @click="viewCampaignDetails(campaign)"
                    class="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300"
                    title="View Details"
                  >
                    <i class="fas fa-eye"></i>
                  </button>
                  <button 
                    @click="viewRecommendations(campaign)"
                    class="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                    title="View Recommendations"
                  >
                    <i class="fas fa-lightbulb"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Reactive data
const selectedTimeframe = ref('30d')
const performanceFilter = ref('all')
const optimizationScore = ref(78)
const circumference = ref(2 * Math.PI * 50)
const lastUpdated = ref('2 hours ago')

// Score breakdown data
const scoreBreakdown = ref([
  {
    name: 'Targeting Efficiency',
    description: 'Audience targeting and reach optimization',
    score: 85,
    icon: 'fas fa-bullseye',
    iconBg: 'bg-blue-500'
  },
  {
    name: 'Budget Allocation',
    description: 'Budget distribution across campaigns',
    score: 72,
    icon: 'fas fa-dollar-sign',
    iconBg: 'bg-green-500'
  },
  {
    name: 'Creative Performance',
    description: 'Ad creative effectiveness and engagement',
    score: 68,
    icon: 'fas fa-palette',
    iconBg: 'bg-purple-500'
  },
  {
    name: 'Bid Strategy',
    description: 'Bidding optimization and cost efficiency',
    score: 91,
    icon: 'fas fa-chart-line',
    iconBg: 'bg-orange-500'
  }
])

// Priority recommendations
const priorityRecommendations = ref([
  {
    id: 1,
    title: 'Increase Budget for High-Performing Ad Set',
    description: 'Ad Set "Summer Collection" is showing 4.2x ROAS. Consider increasing budget by 30%.',
    impact: 'High',
    campaign: 'Summer Sale 2024',
    potential: '+$2,400 revenue',
    icon: 'fas fa-arrow-up',
    iconBg: 'bg-green-500'
  },
  {
    id: 2,
    title: 'Pause Underperforming Keywords',
    description: '5 keywords with CTR below 1% are consuming 15% of your budget.',
    impact: 'Medium',
    campaign: 'Brand Awareness Q3',
    potential: '-$180 waste',
    icon: 'fas fa-pause',
    iconBg: 'bg-red-500'
  },
  {
    id: 3,
    title: 'Expand Successful Audience',
    description: 'Create lookalike audience based on your top 5% converters.',
    impact: 'High',
    campaign: 'Retargeting Campaign',
    potential: '+35% reach',
    icon: 'fas fa-users',
    iconBg: 'bg-blue-500'
  },
  {
    id: 4,
    title: 'Update Ad Creative',
    description: 'Current creative has been running for 14 days. Refresh to avoid ad fatigue.',
    impact: 'Medium',
    campaign: 'Product Launch',
    potential: '+12% CTR',
    icon: 'fas fa-sync',
    iconBg: 'bg-purple-500'
  }
])

// Quick actions
const quickActions = ref([
  {
    id: 1,
    title: 'Auto-Pause Low Performers',
    description: 'Automatically pause ads with CTR < 1%',
    benefit: 'Save 15%',
    icon: 'fas fa-pause-circle',
    iconBg: 'bg-red-500'
  },
  {
    id: 2,
    title: 'Increase Top Performer Budgets',
    description: 'Boost budget for campaigns with ROAS > 3x',
    benefit: '+25% ROI',
    icon: 'fas fa-rocket',
    iconBg: 'bg-green-500'
  },
  {
    id: 3,
    title: 'Update Bid Strategies',
    description: 'Switch to value-based bidding for converters',
    benefit: '+18% Conv.',
    icon: 'fas fa-cog',
    iconBg: 'bg-blue-500'
  },
  {
    id: 4,
    title: 'Refresh Ad Creatives',
    description: 'Update creatives showing fatigue signs',
    benefit: '+22% CTR',
    icon: 'fas fa-image',
    iconBg: 'bg-purple-500'
  }
])

// Performance insights
const performanceInsights = ref([
  {
    metric: 'Average CTR',
    value: '2.4%',
    trend: 12,
    insight: 'Above industry average',
    icon: 'fas fa-mouse-pointer',
    iconBg: 'bg-blue-500'
  },
  {
    metric: 'Cost per Click',
    value: '$1.23',
    trend: -8,
    insight: 'Decreased from last month',
    icon: 'fas fa-dollar-sign',
    iconBg: 'bg-green-500'
  },
  {
    metric: 'Conversion Rate',
    value: '3.8%',
    trend: 15,
    insight: 'Strong improvement',
    icon: 'fas fa-shopping-cart',
    iconBg: 'bg-purple-500'
  },
  {
    metric: 'ROAS',
    value: '4.2x',
    trend: 7,
    insight: 'Exceeding target',
    icon: 'fas fa-chart-line',
    iconBg: 'bg-orange-500'
  }
])

// Campaign performance data
const campaigns = ref([
  {
    id: 1,
    name: 'Summer Sale 2024',
    platform: 'Facebook',
    optimizationScore: 85,
    ctr: 2.4,
    roas: 4.2,
    issues: ['High CPC'],
    recommendationCount: 3
  },
  {
    id: 2,
    name: 'Brand Awareness Q3',
    platform: 'Google',
    optimizationScore: 72,
    ctr: 1.8,
    roas: 2.1,
    issues: ['Low CTR', 'Budget Waste'],
    recommendationCount: 5
  },
  {
    id: 3,
    name: 'Product Launch',
    platform: 'Instagram',
    optimizationScore: 68,
    ctr: 3.1,
    roas: 3.5,
    issues: ['Ad Fatigue'],
    recommendationCount: 2
  },
  {
    id: 4,
    name: 'Retargeting Campaign',
    platform: 'Facebook',
    optimizationScore: 91,
    ctr: 4.2,
    roas: 5.8,
    issues: [],
    recommendationCount: 1
  },
  {
    id: 5,
    name: 'LinkedIn B2B Campaign',
    platform: 'LinkedIn',
    optimizationScore: 76,
    ctr: 2.8,
    roas: 3.2,
    issues: ['High CPC'],
    recommendationCount: 4
  }
])

// Computed properties
const filteredCampaigns = computed(() => {
  if (performanceFilter.value === 'all') return campaigns.value
  
  switch (performanceFilter.value) {
    case 'underperforming':
      return campaigns.value.filter(c => c.optimizationScore < 75)
    case 'high_potential':
      return campaigns.value.filter(c => c.recommendationCount > 2)
    case 'top_performers':
      return campaigns.value.filter(c => c.optimizationScore >= 85)
    default:
      return campaigns.value
  }
})

// Methods
const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-green-500'
  if (score >= 60) return 'text-yellow-500'
  return 'text-red-500'
}

const getImpactColor = (impact: string) => {
  switch (impact) {
    case 'High': return 'text-red-600'
    case 'Medium': return 'text-yellow-600'
    case 'Low': return 'text-green-600'
    default: return 'text-gray-600'
  }
}

const getTrendClass = (trend: number) => {
  if (trend > 0) return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200'
  if (trend < 0) return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200'
  return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200'
}

const getCTRClass = (ctr: number) => {
  if (ctr >= 3) return 'text-green-600'
  if (ctr >= 2) return 'text-yellow-600'
  return 'text-red-600'
}

const getROASClass = (roas: number) => {
  if (roas >= 4) return 'text-green-600'
  if (roas >= 2) return 'text-yellow-600'
  return 'text-red-600'
}

const getIssueClass = (issue: string) => {
  switch (issue) {
    case 'High CPC':
      return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200'
    case 'Low CTR':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200'
    case 'Budget Waste':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-200'
    case 'Ad Fatigue':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200'
  }
}

const viewRecommendation = (recommendation: any) => {
  console.log('View recommendation:', recommendation)
}

const applyRecommendation = (recommendation: any) => {
  console.log('Apply recommendation:', recommendation)
}

const executeAction = (action: any) => {
  console.log('Execute action:', action)
}

const optimizeCampaign = (campaign: any) => {
  console.log('Optimize campaign:', campaign)
}

const viewCampaignDetails = (campaign: any) => {
  console.log('View campaign details:', campaign)
}

const viewRecommendations = (campaign: any) => {
  console.log('View recommendations for campaign:', campaign)
}

// Lifecycle
onMounted(() => {
  // Initialize optimization center
})
</script>

<style scoped>
.optimization-center {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.recommendation-card {
  transition: all 0.2s ease;
}

.recommendation-card:hover {
  transform: translateY(-1px);
}

.action-card {
  transition: all 0.2s ease;
}

.action-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.insight-card {
  transition: all 0.2s ease;
}

.insight-card:hover {
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .optimization-center {
    padding: 1rem;
  }
}
</style>



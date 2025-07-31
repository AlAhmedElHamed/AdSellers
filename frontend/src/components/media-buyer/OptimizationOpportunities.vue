<template>
  <div class="optimization-opportunities bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
    <!-- Card Header -->
    <div class="card-header p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white">
          <i class="fas fa-lightbulb text-yellow-500 mr-2"></i>
          Optimization Opportunities
        </h3>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedFilter" 
            class="text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 bg-white dark:bg-gray-800 dark:text-gray-200"
            @change="filterOpportunities"
          >
            <option value="all">All Opportunities</option>
            <option value="high">High Impact</option>
            <option value="medium">Medium Impact</option>
            <option value="low">Low Impact</option>
          </select>
          <button 
            class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none"
            @click="refreshOpportunities"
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
      <span class="text-gray-600 dark:text-gray-400">Analyzing campaigns for optimization opportunities...</span>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredOpportunities.length === 0" class="p-8 text-center">
      <div class="mb-4">
        <i class="fas fa-search text-4xl text-gray-400 dark:text-gray-600"></i>
      </div>
      <h4 class="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">No optimization opportunities found</h4>
      <p class="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
        {{ 
          selectedFilter === 'all' 
            ? 'Your campaigns are performing well! We\'ll notify you when new opportunities are detected.'
            : `No ${selectedFilter} impact opportunities found. Try selecting a different filter.`
        }}
      </p>
      <button 
        @click="refreshOpportunities" 
        class="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-200"
      >
        Refresh Analysis
      </button>
    </div>

    <!-- Opportunities List -->
    <div v-else class="p-4">
      <!-- Summary Stats -->
      <div class="grid grid-cols-3 gap-4 mb-6">
        <div class="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-500 dark:text-gray-400">High Impact</span>
            <span class="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">
              {{ opportunityCounts.high }}
            </span>
          </div>
          <div class="text-xl font-bold text-green-600 dark:text-green-400 mt-1">
            +{{ highImpactValue }}%
          </div>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Potential performance gain</p>
        </div>
        
        <div class="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-500 dark:text-gray-400">Medium Impact</span>
            <span class="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
              {{ opportunityCounts.medium }}
            </span>
          </div>
          <div class="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">
            +{{ mediumImpactValue }}%
          </div>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Potential performance gain</p>
        </div>
        
        <div class="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-500 dark:text-gray-400">Low Impact</span>
            <span class="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300">
              {{ opportunityCounts.low }}
            </span>
          </div>
          <div class="text-xl font-bold text-yellow-600 dark:text-yellow-400 mt-1">
            +{{ lowImpactValue }}%
          </div>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Potential performance gain</p>
        </div>
      </div>

      <!-- Opportunities Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div 
          v-for="opportunity in filteredOpportunities" 
          :key="opportunity.id"
          class="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200"
          :class="{
            'border-l-4 border-l-green-500': opportunity.impact === 'high',
            'border-l-4 border-l-blue-500': opportunity.impact === 'medium',
            'border-l-4 border-l-yellow-500': opportunity.impact === 'low'
          }"
        >
          <div class="flex items-start">
            <div 
              class="h-10 w-10 rounded-full flex items-center justify-center mr-3 flex-shrink-0"
              :class="getOpportunityClass(opportunity.impact)"
            >
              <i :class="getOpportunityIcon(opportunity.type)" class="text-white"></i>
            </div>
            <div class="flex-1">
              <div class="flex items-start justify-between mb-2">
                <h5 class="text-md font-medium text-gray-900 dark:text-white">{{ opportunity.title }}</h5>
                <span 
                  class="text-xs px-2 py-1 rounded-full" 
                  :class="getImpactBadgeClass(opportunity.impact)"
                >
                  {{ opportunity.impact.charAt(0).toUpperCase() + opportunity.impact.slice(1) }}
                </span>
              </div>
              
              <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">{{ opportunity.description }}</p>
              
              <div class="bg-gray-50 dark:bg-gray-900 p-3 rounded-md mb-3">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs text-gray-500 dark:text-gray-400">Expected Impact</span>
                  <span class="text-xs font-medium text-gray-700 dark:text-gray-300">
                    +{{ opportunity.estimatedImpact }}% {{ opportunity.impactMetric }}
                  </span>
                </div>
                
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs text-gray-500 dark:text-gray-400">Effort Required</span>
                  <span class="text-xs font-medium text-gray-700 dark:text-gray-300">
                    {{ opportunity.effortLevel }}
                  </span>
                </div>
                
                <div class="flex items-center justify-between">
                  <span class="text-xs text-gray-500 dark:text-gray-400">Implementation Time</span>
                  <span class="text-xs font-medium text-gray-700 dark:text-gray-300">
                    {{ opportunity.implementationTime }}
                  </span>
                </div>
              </div>
              
              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-500 dark:text-gray-400">
                  <i class="fas fa-calendar-alt mr-1"></i>
                  Detected {{ formatDate(opportunity.detectedAt) }}
                </span>
                <div class="space-x-2">
                  <button 
                    @click="applyOpportunity(opportunity)" 
                    class="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-200"
                  >
                    Apply
                  </button>
                  <button 
                    @click="dismissOpportunity(opportunity)" 
                    class="text-xs px-3 py-1.5 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md transition-colors duration-200"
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
import { ref, computed, onMounted } from 'vue'

// State
const isLoading = ref(false)
const selectedFilter = ref('all')
const opportunities = ref([])

// Computed
const filteredOpportunities = computed(() => {
  if (selectedFilter.value === 'all') {
    return opportunities.value
  }
  return opportunities.value.filter((opp: any) => opp.impact === selectedFilter.value)
})

const opportunityCounts = computed(() => {
  return {
    high: opportunities.value.filter((opp: any) => opp.impact === 'high').length,
    medium: opportunities.value.filter((opp: any) => opp.impact === 'medium').length,
    low: opportunities.value.filter((opp: any) => opp.impact === 'low').length
  }
})

const highImpactValue = computed(() => {
  const highImpactOpps = opportunities.value.filter((opp: any) => opp.impact === 'high')
  if (highImpactOpps.length === 0) return 0
  return Math.round(highImpactOpps.reduce((sum: number, opp: any) => sum + opp.estimatedImpact, 0))
})

const mediumImpactValue = computed(() => {
  const mediumImpactOpps = opportunities.value.filter((opp: any) => opp.impact === 'medium')
  if (mediumImpactOpps.length === 0) return 0
  return Math.round(mediumImpactOpps.reduce((sum: number, opp: any) => sum + opp.estimatedImpact, 0))
})

const lowImpactValue = computed(() => {
  const lowImpactOpps = opportunities.value.filter((opp: any) => opp.impact === 'low')
  if (lowImpactOpps.length === 0) return 0
  return Math.round(lowImpactOpps.reduce((sum: number, opp: any) => sum + opp.estimatedImpact, 0))
})

// Methods
const filterOpportunities = () => {
  // This would typically filter from the server in a real implementation
  // For now, we're just using the computed property
}

const refreshOpportunities = () => {
  isLoading.value = true
  // In a real implementation, this would fetch data from an API
  setTimeout(() => {
    // Mock data update
    loadMockData()
    isLoading.value = false
  }, 1500)
}

const applyOpportunity = (opportunity: any) => {
  // In a real implementation, this would apply the optimization
  alert(`Applying optimization: ${opportunity.title}`)
  // Then remove it from the list
  opportunities.value = opportunities.value.filter((opp: any) => opp.id !== opportunity.id)
}

const dismissOpportunity = (opportunity: any) => {
  // In a real implementation, this would dismiss the optimization
  opportunities.value = opportunities.value.filter((opp: any) => opp.id !== opportunity.id)
}

const formatDate = (date: Date) => {
  // Format relative date
  const now = new Date()
  const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffInDays === 0) {
    return 'today'
  } else if (diffInDays === 1) {
    return 'yesterday'
  } else if (diffInDays < 7) {
    return `${diffInDays} days ago`
  } else if (diffInDays < 30) {
    const weeks = Math.floor(diffInDays / 7)
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`
  } else {
    return date.toLocaleDateString()
  }
}

const getOpportunityClass = (impact: string) => {
  const impactClasses: Record<string, string> = {
    'high': 'bg-green-600',
    'medium': 'bg-blue-600',
    'low': 'bg-yellow-600'
  }
  
  return impactClasses[impact] || 'bg-gray-600'
}

const getImpactBadgeClass = (impact: string) => {
  const impactClasses: Record<string, string> = {
    'high': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    'medium': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    'low': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'
  }
  
  return impactClasses[impact] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
}

const getOpportunityIcon = (type: string) => {
  const typeIcons: Record<string, string> = {
    'keyword': 'fas fa-key',
    'creative': 'fas fa-paint-brush',
    'audience': 'fas fa-users',
    'schedule': 'fas fa-calendar-alt',
    'budget': 'fas fa-dollar-sign',
    'bid': 'fas fa-hand-holding-usd',
    'targeting': 'fas fa-bullseye',
    'placement': 'fas fa-map-marker-alt',
    'ad': 'fas fa-ad'
  }
  
  return typeIcons[type] || 'fas fa-lightbulb'
}

// Load mock data
const loadMockData = () => {
  opportunities.value = [
    {
      id: 1,
      title: 'Increase bid for top performing keywords',
      description: 'Keywords "digital marketing" and "PPC management" are converting well below target CPA. Increasing bids by 15-20% could improve ad position and conversion volume.',
      type: 'keyword',
      impact: 'high',
      estimatedImpact: 15,
      impactMetric: 'Conversion Rate',
      effortLevel: 'Low',
      implementationTime: '5-10 minutes',
      detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 2) // 2 hours ago
    },
    {
      id: 2,
      title: 'Pause underperforming ad creatives',
      description: 'Three ad creatives have CTR below 0.5% with high impression count. Pausing these would improve overall campaign quality score and reduce wasted spend.',
      type: 'creative',
      impact: 'medium',
      estimatedImpact: 8,
      impactMetric: 'CTR',
      effortLevel: 'Low',
      implementationTime: '5 minutes',
      detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 5) // 5 hours ago
    },
    {
      id: 3,
      title: 'Optimize audience targeting',
      description: 'Current audience segments show overlap and inefficient spend. Refining audience targeting could reduce audience overlap by 35% and improve ROAS.',
      type: 'audience',
      impact: 'high',
      estimatedImpact: 12,
      impactMetric: 'ROAS',
      effortLevel: 'Medium',
      implementationTime: '15-20 minutes',
      detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 24) // 1 day ago
    },
    {
      id: 4,
      title: 'Adjust campaign schedule',
      description: 'Performance data shows better conversion rates during weekdays between 9am-5pm. Adjusting ad scheduling could improve overall campaign efficiency.',
      type: 'schedule',
      impact: 'medium',
      estimatedImpact: 7,
      impactMetric: 'Conversion Rate',
      effortLevel: 'Low',
      implementationTime: '10 minutes',
      detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2) // 2 days ago
    },
    {
      id: 5,
      title: 'Reallocate budget to top performing campaigns',
      description: 'Campaign "Summer Promotion" is outperforming others with 4.5x ROAS. Shifting 20% of budget from lower performing campaigns could improve overall account performance.',
      type: 'budget',
      impact: 'high',
      estimatedImpact: 18,
      impactMetric: 'Account ROAS',
      effortLevel: 'Medium',
      implementationTime: '10-15 minutes',
      detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3) // 3 days ago
    },
    {
      id: 6,
      title: 'Add negative keywords',
      description: 'Search term report shows irrelevant clicks from terms like "free" and "jobs". Adding these as negative keywords could reduce wasted spend.',
      type: 'keyword',
      impact: 'medium',
      estimatedImpact: 5,
      impactMetric: 'Cost Efficiency',
      effortLevel: 'Low',
      implementationTime: '5-10 minutes',
      detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4) // 4 days ago
    },
    {
      id: 7,
      title: 'Implement responsive search ads',
      description: 'Several ad groups are still using expanded text ads only. Adding responsive search ads could improve ad relevance and CTR.',
      type: 'ad',
      impact: 'low',
      estimatedImpact: 4,
      impactMetric: 'CTR',
      effortLevel: 'Medium',
      implementationTime: '30-45 minutes',
      detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5) // 5 days ago
    },
    {
      id: 8,
      title: 'Optimize landing page load speed',
      description: 'Landing page for "Product Launch" campaign loads in 5.2s on mobile. Improving load time could reduce bounce rate and improve conversion rate.',
      type: 'landing',
      impact: 'low',
      estimatedImpact: 3,
      impactMetric: 'Conversion Rate',
      effortLevel: 'High',
      implementationTime: '1-2 days',
      detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6) // 6 days ago
    }
  ]
}

// Lifecycle hooks
onMounted(() => {
  refreshOpportunities()
})
</script>

<style scoped>
.optimization-opportunities {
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



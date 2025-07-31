<template>
  <div class="campaign-performance-card bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
    <!-- Card Header -->
    <div class="card-header p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white">Campaign Performance</h3>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedTimeframe" 
            class="text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 bg-white dark:bg-gray-800 dark:text-gray-200"
            @change="updatePerformanceData"
          >
            <option v-for="option in timeframeOptions" :key="option.value" :value="option.value">
              {{ option.label }}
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
    
    <!-- Performance Metrics -->
    <div class="metrics-grid grid grid-cols-2 md:grid-cols-4 gap-4 p-4">
      <div 
        v-for="metric in performanceMetrics" 
        :key="metric.id"
        class="metric-item p-3 rounded-lg" 
        :class="getMetricClass(metric)"
      >
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ metric.label }}</span>
          <span 
            class="text-xs px-2 py-1 rounded-full" 
            :class="getTrendClass(metric.trend)"
          >
            <i :class="getTrendIcon(metric.trend)" class="mr-1"></i>
            {{ metric.trend > 0 ? '+' : '' }}{{ metric.trend }}%
          </span>
        </div>
        <div class="flex items-end justify-between">
          <div>
            <span class="text-2xl font-bold" :class="getValueClass(metric)">{{ formatValue(metric) }}</span>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ metric.description }}</p>
          </div>
          <div class="h-10 w-16">
            <!-- Mini chart would go here in a real implementation -->
            <div class="mini-chart" :class="`mini-chart-${metric.id}`"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Campaign Performance Chart -->
    <div class="p-4 border-t border-gray-200 dark:border-gray-700">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-md font-semibold text-gray-800 dark:text-white">Performance Trends</h4>
        <div class="flex space-x-2">
          <button 
            v-for="chart in chartTypes" 
            :key="chart.value"
            @click="selectedChartType = chart.value"
            class="px-3 py-1 text-xs rounded-md focus:outline-none"
            :class="selectedChartType === chart.value ? 
              'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' : 
              'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'"
          >
            {{ chart.label }}
          </button>
        </div>
      </div>
      
      <div class="chart-container h-64 relative">
        <!-- Chart would be rendered here in a real implementation -->
        <div v-if="isLoading" class="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 dark:bg-gray-800 dark:bg-opacity-75">
          <div class="spinner"></div>
        </div>
        <canvas ref="performanceChart"></canvas>
      </div>
    </div>

    <!-- Campaign Breakdown -->
    <div class="p-4 border-t border-gray-200 dark:border-gray-700">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-md font-semibold text-gray-800 dark:text-white">Campaign Breakdown</h4>
        <div>
          <select 
            v-model="selectedBreakdown" 
            class="text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 bg-white dark:bg-gray-800 dark:text-gray-200"
            @change="updateBreakdownData"
          >
            <option v-for="option in breakdownOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>
      </div>
      
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Campaign</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Impressions</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">CTR</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Conv. Rate</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Cost/Conv.</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ROAS</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
            <tr v-for="campaign in campaignData" :key="campaign.id" class="hover:bg-gray-50 dark:hover:bg-gray-900">
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="h-8 w-8 flex-shrink-0 mr-3">
                    <div class="h-full w-full rounded-full flex items-center justify-center" :class="getPlatformClass(campaign.platform)">
                      <i :class="getPlatformIcon(campaign.platform)" class="text-white text-xs"></i>
                    </div>
                  </div>
                  <div>
                    <div class="text-sm font-medium text-gray-900 dark:text-white">{{ campaign.name }}</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400">{{ campaign.platform }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{{ formatNumber(campaign.impressions) }}</td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{{ campaign.ctr }}%</td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{{ campaign.conversionRate }}%</td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">${{ campaign.costPerConversion }}</td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span 
                  class="px-2 py-1 text-xs rounded-full" 
                  :class="getRoasClass(campaign.roas)"
                >
                  {{ campaign.roas }}x
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Optimization Opportunities -->
    <div class="p-4 border-t border-gray-200 dark:border-gray-700">
      <h4 class="text-md font-semibold text-gray-800 dark:text-white mb-4">Optimization Opportunities</h4>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div 
          v-for="opportunity in optimizationOpportunities" 
          :key="opportunity.id"
          class="p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200"
        >
          <div class="flex items-start">
            <div 
              class="h-8 w-8 rounded-full flex items-center justify-center mr-3 flex-shrink-0"
              :class="getOpportunityClass(opportunity.impact)"
            >
              <i :class="getOpportunityIcon(opportunity.type)" class="text-white"></i>
            </div>
            <div>
              <h5 class="text-sm font-medium text-gray-900 dark:text-white mb-1">{{ opportunity.title }}</h5>
              <p class="text-xs text-gray-600 dark:text-gray-400 mb-2">{{ opportunity.description }}</p>
              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-500 dark:text-gray-400">
                  <i class="fas fa-chart-line mr-1"></i>
                  Est. Impact: +{{ opportunity.estimatedImpact }}%
                </span>
                <button class="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import Chart from 'chart.js/auto'

// State
const isLoading = ref(false)
const selectedTimeframe = ref('7d')
const selectedChartType = ref('impressions')
const selectedBreakdown = ref('platform')
const performanceChart = ref<HTMLCanvasElement | null>(null)
const chartInstance = ref<Chart | null>(null)

// Options
const timeframeOptions = [
  { label: 'Today', value: '1d' },
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 30 Days', value: '30d' },
  { label: 'Last Quarter', value: '90d' }
]

const chartTypes = [
  { label: 'Impressions', value: 'impressions' },
  { label: 'Clicks', value: 'clicks' },
  { label: 'Conversions', value: 'conversions' },
  { label: 'Spend', value: 'spend' },
  { label: 'ROAS', value: 'roas' }
]

const breakdownOptions = [
  { label: 'By Platform', value: 'platform' },
  { label: 'By Campaign Type', value: 'type' },
  { label: 'By Objective', value: 'objective' },
  { label: 'By Status', value: 'status' }
]

// Mock Data
const performanceMetrics = ref([
  {
    id: 'impressions',
    label: 'Impressions',
    value: 1245789,
    trend: 12.3,
    description: 'vs. previous period',
    color: 'blue'
  },
  {
    id: 'clicks',
    label: 'Clicks',
    value: 45678,
    trend: 8.7,
    description: 'vs. previous period',
    color: 'green'
  },
  {
    id: 'conversions',
    label: 'Conversions',
    value: 1234,
    trend: -2.1,
    description: 'vs. previous period',
    color: 'purple'
  },
  {
    id: 'cpa',
    label: 'Cost per Acquisition',
    value: 12.45,
    trend: -5.3,
    description: 'vs. previous period',
    color: 'yellow',
    isCurrency: true
  }
])

const campaignData = ref([
  {
    id: 1,
    name: 'Summer Sale Promotion',
    platform: 'Facebook',
    impressions: 458923,
    ctr: 2.34,
    conversionRate: 3.21,
    costPerConversion: 14.56,
    roas: 4.2
  },
  {
    id: 2,
    name: 'Product Launch Campaign',
    platform: 'Google',
    impressions: 325678,
    ctr: 1.87,
    conversionRate: 2.45,
    costPerConversion: 18.32,
    roas: 3.1
  },
  {
    id: 3,
    name: 'Retargeting Campaign',
    platform: 'Instagram',
    impressions: 187456,
    ctr: 3.12,
    conversionRate: 4.67,
    costPerConversion: 9.87,
    roas: 5.8
  },
  {
    id: 4,
    name: 'Brand Awareness',
    platform: 'LinkedIn',
    impressions: 98765,
    ctr: 1.23,
    conversionRate: 1.45,
    costPerConversion: 32.45,
    roas: 1.9
  },
  {
    id: 5,
    name: 'Video Promotion',
    platform: 'YouTube',
    impressions: 245678,
    ctr: 1.56,
    conversionRate: 2.12,
    costPerConversion: 21.34,
    roas: 2.7
  }
])

const optimizationOpportunities = ref([
  {
    id: 1,
    title: 'Increase bid for top performing keywords',
    description: 'Keywords "digital marketing" and "PPC management" are converting well below target CPA',
    type: 'keyword',
    impact: 'high',
    estimatedImpact: 15
  },
  {
    id: 2,
    title: 'Pause underperforming ad creatives',
    description: 'Three ad creatives have CTR below 0.5% with high impression count',
    type: 'creative',
    impact: 'medium',
    estimatedImpact: 8
  },
  {
    id: 3,
    title: 'Optimize audience targeting',
    description: 'Current audience segments show overlap and inefficient spend',
    type: 'audience',
    impact: 'high',
    estimatedImpact: 12
  },
  {
    id: 4,
    title: 'Adjust campaign schedule',
    description: 'Performance data shows better conversion rates during weekdays',
    type: 'schedule',
    impact: 'medium',
    estimatedImpact: 7
  }
])

// Methods
const updatePerformanceData = () => {
  isLoading.value = true
  // In a real implementation, this would fetch data from an API
  setTimeout(() => {
    // Mock data update
    isLoading.value = false
    renderChart()
  }, 1000)
}

const updateBreakdownData = () => {
  isLoading.value = true
  // In a real implementation, this would fetch data from an API
  setTimeout(() => {
    // Mock data update
    isLoading.value = false
  }, 800)
}

const refreshData = () => {
  updatePerformanceData()
}

const formatValue = (metric: any) => {
  if (metric.isCurrency) {
    return `$${formatNumber(metric.value)}`
  }
  return formatNumber(metric.value)
}

const formatNumber = (num: number) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

const getMetricClass = (metric: any) => {
  return {
    'bg-blue-50 dark:bg-blue-900/20': metric.color === 'blue',
    'bg-green-50 dark:bg-green-900/20': metric.color === 'green',
    'bg-purple-50 dark:bg-purple-900/20': metric.color === 'purple',
    'bg-yellow-50 dark:bg-yellow-900/20': metric.color === 'yellow'
  }
}

const getValueClass = (metric: any) => {
  return {
    'text-blue-600 dark:text-blue-400': metric.color === 'blue',
    'text-green-600 dark:text-green-400': metric.color === 'green',
    'text-purple-600 dark:text-purple-400': metric.color === 'purple',
    'text-yellow-600 dark:text-yellow-400': metric.color === 'yellow'
  }
}

const getTrendClass = (trend: number) => {
  if (trend > 0) {
    return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
  } else if (trend < 0) {
    return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
  }
  return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
}

const getTrendIcon = (trend: number) => {
  if (trend > 0) {
    return 'fas fa-arrow-up'
  } else if (trend < 0) {
    return 'fas fa-arrow-down'
  }
  return 'fas fa-minus'
}

const getPlatformClass = (platform: string) => {
  const platformClasses: Record<string, string> = {
    'Facebook': 'bg-blue-600',
    'Instagram': 'bg-purple-600',
    'Google': 'bg-red-600',
    'YouTube': 'bg-red-700',
    'LinkedIn': 'bg-blue-800',
    'Twitter': 'bg-blue-400',
    'TikTok': 'bg-black',
    'Pinterest': 'bg-red-500'
  }
  
  return platformClasses[platform] || 'bg-gray-600'
}

const getPlatformIcon = (platform: string) => {
  const platformIcons: Record<string, string> = {
    'Facebook': 'fab fa-facebook-f',
    'Instagram': 'fab fa-instagram',
    'Google': 'fab fa-google',
    'YouTube': 'fab fa-youtube',
    'LinkedIn': 'fab fa-linkedin-in',
    'Twitter': 'fab fa-twitter',
    'TikTok': 'fab fa-tiktok',
    'Pinterest': 'fab fa-pinterest-p'
  }
  
  return platformIcons[platform] || 'fas fa-ad'
}

const getRoasClass = (roas: number) => {
  if (roas >= 4) {
    return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
  } else if (roas >= 2) {
    return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
  } else if (roas >= 1) {
    return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'
  }
  return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
}

const getOpportunityClass = (impact: string) => {
  const impactClasses: Record<string, string> = {
    'high': 'bg-green-600',
    'medium': 'bg-blue-600',
    'low': 'bg-yellow-600'
  }
  
  return impactClasses[impact] || 'bg-gray-600'
}

const getOpportunityIcon = (type: string) => {
  const typeIcons: Record<string, string> = {
    'keyword': 'fas fa-key',
    'creative': 'fas fa-paint-brush',
    'audience': 'fas fa-users',
    'schedule': 'fas fa-calendar-alt',
    'budget': 'fas fa-dollar-sign',
    'bid': 'fas fa-hand-holding-usd'
  }
  
  return typeIcons[type] || 'fas fa-lightbulb'
}

// Chart rendering
const renderChart = () => {
  if (!performanceChart.value) return
  
  // Destroy existing chart if it exists
  if (chartInstance.value) {
    chartInstance.value.destroy()
  }
  
  // Mock data for the chart
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  
  // Different datasets based on selected chart type
  let datasets = []
  let chartOptions = {}
  
  switch (selectedChartType.value) {
    case 'impressions':
      datasets = [{
        label: 'Impressions',
        data: [65000, 72000, 68000, 75000, 82000, 56000, 70000],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4
      }]
      break
    case 'clicks':
      datasets = [{
        label: 'Clicks',
        data: [1200, 1350, 1100, 1450, 1600, 900, 1300],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4
      }]
      break
    case 'conversions':
      datasets = [{
        label: 'Conversions',
        data: [45, 52, 38, 61, 55, 32, 48],
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: true,
        tension: 0.4
      }]
      break
    case 'spend':
      datasets = [{
        label: 'Spend ($)',
        data: [320, 380, 290, 410, 450, 260, 350],
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: true,
        tension: 0.4
      }]
      break
    case 'roas':
      datasets = [{
        label: 'ROAS',
        data: [2.8, 3.2, 2.5, 3.5, 3.8, 2.2, 3.0],
        borderColor: '#ec4899',
        backgroundColor: 'rgba(236, 72, 153, 0.1)',
        fill: true,
        tension: 0.4
      }]
      break
  }
  
  // Create the chart
  chartInstance.value = new Chart(performanceChart.value, {
    type: 'line',
    data: {
      labels,
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          mode: 'index',
          intersect: false
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          }
        },
        y: {
          beginAtZero: true,
          grid: {
            borderDash: [2],
            color: 'rgba(160, 174, 192, 0.2)'
          }
        }
      }
    }
  })
}

// Lifecycle hooks
onMounted(() => {
  updatePerformanceData()
})
</script>

<style scoped>
.campaign-performance-card {
  transition: all 0.3s ease;
}

.mini-chart {
  height: 100%;
  width: 100%;
  position: relative;
}

/* Mock mini charts with CSS gradients */
.mini-chart-impressions {
  background: linear-gradient(to top right, rgba(59, 130, 246, 0.2), rgba(59, 130, 246, 0.5));
  border-radius: 4px;
}

.mini-chart-clicks {
  background: linear-gradient(to top right, rgba(16, 185, 129, 0.2), rgba(16, 185, 129, 0.5));
  border-radius: 4px;
}

.mini-chart-conversions {
  background: linear-gradient(to top right, rgba(139, 92, 246, 0.2), rgba(139, 92, 246, 0.5));
  border-radius: 4px;
}

.mini-chart-cpa {
  background: linear-gradient(to top right, rgba(245, 158, 11, 0.2), rgba(245, 158, 11, 0.5));
  border-radius: 4px;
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



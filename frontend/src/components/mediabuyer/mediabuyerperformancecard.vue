<template>
  <div class="performance-card bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
    <!-- Card Header -->
    <div class="card-header p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white">
          <i class="fas fa-chart-line text-blue-500 mr-2"></i>
          Performance Analytics
        </h3>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedTimeframe" 
            class="text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 bg-white dark:bg-gray-800 dark:text-gray-200"
            @change="updateData"
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="quarter">Last Quarter</option>
          </select>
          <button 
            class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none"
            @click="refreshData"
            :disabled="isLoading"
          >
            <i class="fas fa-sync-alt" :class="{ 'animate-spin': isLoading }"></i>
          </button>
          <button 
            class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none"
            @click="toggleFullscreen"
          >
            <i class="fas" :class="isFullscreen ? 'fa-compress-alt' : 'fa-expand-alt'"></i>
          </button>
        </div>
      </div>
    </div>
    
    <!-- Loading State -->
    <div v-if="isLoading" class="p-8 flex justify-center items-center">
      <div class="spinner mr-3"></div>
      <span class="text-gray-600 dark:text-gray-400">Loading performance data...</span>
    </div>

    <!-- Content -->
    <div v-else class="p-4">
      <!-- Key Metrics Summary -->
      <div class="grid grid-cols-4 gap-4 mb-6">
        <div 
          v-for="metric in keyMetrics" 
          :key="metric.id"
          class="p-3 rounded-lg border border-gray-200 dark:border-gray-700"
        >
          <div class="flex items-center justify-between mb-1">
            <span class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ metric.label }}</span>
            <span 
              class="text-xs px-2 py-0.5 rounded-full flex items-center" 
              :class="getMetricChangeClass(metric.change)"
            >
              <i 
                class="fas mr-1" 
                :class="metric.change > 0 ? 'fa-arrow-up' : (metric.change < 0 ? 'fa-arrow-down' : 'fa-minus')"
              ></i>
              {{ Math.abs(metric.change) }}%
            </span>
          </div>
          <div class="text-xl font-bold text-gray-800 dark:text-white">
            {{ formatMetricValue(metric.value, metric.format) }}
          </div>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
            vs. previous {{ selectedTimeframe === 'today' ? 'day' : (selectedTimeframe === 'week' ? 'week' : 'period') }}
          </p>
        </div>
      </div>

      <!-- Performance Trends Chart -->
      <div class="mb-6">
        <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Performance Trends</h4>
        <div class="h-64 w-full">
          <canvas ref="trendsChart"></canvas>
        </div>
      </div>

      <!-- Performance Breakdown -->
      <div class="grid grid-cols-2 gap-6">
        <!-- Channel Performance -->
        <div>
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Channel Performance</h4>
          <div class="h-48 w-full">
            <canvas ref="channelChart"></canvas>
          </div>
          <div class="mt-3 grid grid-cols-2 gap-2">
            <div 
              v-for="(channel, index) in channelData" 
              :key="index"
              class="flex items-center text-sm"
            >
              <div 
                class="w-3 h-3 rounded-full mr-2" 
                :style="{ backgroundColor: channelColors[index % channelColors.length] }"
              ></div>
              <span class="text-gray-700 dark:text-gray-300">{{ channel.label }}</span>
              <span class="ml-auto font-medium text-gray-900 dark:text-gray-100">
                {{ formatMetricValue(channel.value, 'currency') }}
              </span>
            </div>
          </div>
        </div>

        <!-- Campaign Performance -->
        <div>
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Top Campaigns</h4>
          <div class="space-y-3">
            <div 
              v-for="campaign in topCampaigns" 
              :key="campaign.id"
              class="p-3 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <div class="flex items-center justify-between mb-1">
                <span class="text-sm font-medium text-gray-800 dark:text-gray-200">{{ campaign.name }}</span>
                <span 
                  class="text-xs px-2 py-0.5 rounded-full" 
                  :class="getStatusClass(campaign.status)"
                >
                  {{ campaign.status }}
                </span>
              </div>
              <div class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
                <span>{{ campaign.platform }}</span>
                <span>{{ formatDateRange(campaign.dateRange) }}</span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <div class="text-gray-500 dark:text-gray-400">Spend</div>
                  <div class="font-medium text-gray-800 dark:text-gray-200">
                    {{ formatMetricValue(campaign.spend, 'currency') }}
                  </div>
                </div>
                <div>
                  <div class="text-gray-500 dark:text-gray-400">ROAS</div>
                  <div 
                    class="font-medium" 
                    :class="getRoasClass(campaign.roas)"
                  >
                    {{ campaign.roas }}x
                  </div>
                </div>
                <div>
                  <div class="text-gray-500 dark:text-gray-400">{{ campaign.primaryMetric.label }}</div>
                  <div class="font-medium text-gray-800 dark:text-gray-200">
                    {{ formatMetricValue(campaign.primaryMetric.value, campaign.primaryMetric.format) }}
                  </div>
                </div>
              </div>
              <div class="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                <div 
                  class="bg-blue-600 h-1.5 rounded-full" 
                  :style="{ width: `${campaign.progress}%` }"
                ></div>
              </div>
              <div class="mt-1 flex justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>Budget: {{ formatMetricValue(campaign.budget, 'currency') }}</span>
                <span>{{ campaign.progress }}% spent</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue'
import Chart from 'chart.js/auto'

// State
const isLoading = ref(false)
const isFullscreen = ref(false)
const selectedTimeframe = ref('week')
const trendsChart = ref<HTMLCanvasElement | null>(null)
const channelChart = ref<HTMLCanvasElement | null>(null)
const trendsChartInstance = ref<Chart | null>(null)
const channelChartInstance = ref<Chart | null>(null)

// Mock Data
const keyMetrics = ref([
  { id: 1, label: 'Total Spend', value: 12450.75, change: 8.3, format: 'currency' },
  { id: 2, label: 'Conversions', value: 342, change: 12.5, format: 'number' },
  { id: 3, label: 'Avg. CPC', value: 1.87, change: -5.2, format: 'currency' },
  { id: 4, label: 'ROAS', value: 3.2, change: 15.7, format: 'multiplier' }
])

const channelData = ref([
  { label: 'Google Ads', value: 5840.25 },
  { label: 'Facebook', value: 3210.50 },
  { label: 'Instagram', value: 1950.75 },
  { label: 'LinkedIn', value: 950.25 },
  { label: 'TikTok', value: 499.00 }
])

const channelColors = [
  '#4285F4', // Google Blue
  '#1877F2', // Facebook Blue
  '#E1306C', // Instagram Pink
  '#0077B5', // LinkedIn Blue
  '#000000', // TikTok Black
  '#FF6900', // Other Orange
]

const topCampaigns = ref([
  {
    id: 1,
    name: 'Summer Product Launch',
    status: 'Active',
    platform: 'Google Ads, Facebook',
    dateRange: { start: new Date(2023, 5, 1), end: new Date(2023, 7, 31) },
    spend: 4250.50,
    budget: 10000,
    progress: 42.5,
    roas: 4.2,
    primaryMetric: { label: 'Conv.', value: 156, format: 'number' }
  },
  {
    id: 2,
    name: 'Retargeting Campaign',
    status: 'Active',
    platform: 'Google Ads, Instagram',
    dateRange: { start: new Date(2023, 4, 15), end: new Date(2023, 8, 15) },
    spend: 3120.25,
    budget: 5000,
    progress: 62.4,
    roas: 3.8,
    primaryMetric: { label: 'CTR', value: 2.7, format: 'percentage' }
  },
  {
    id: 3,
    name: 'Brand Awareness',
    status: 'Paused',
    platform: 'Facebook, Instagram, TikTok',
    dateRange: { start: new Date(2023, 3, 1), end: new Date(2023, 6, 30) },
    spend: 2850.00,
    budget: 5000,
    progress: 57.0,
    roas: 1.5,
    primaryMetric: { label: 'Impr.', value: 125000, format: 'number' }
  }
])

// Chart data
const trendsData = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [
    {
      label: 'Spend',
      data: [1250, 1450, 1320, 1850, 2100, 1750, 1600],
      borderColor: '#3B82F6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      tension: 0.4,
      yAxisID: 'y'
    },
    {
      label: 'Conversions',
      data: [42, 38, 45, 57, 65, 52, 48],
      borderColor: '#10B981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4,
      yAxisID: 'y1'
    }
  ]
}

// Methods
const updateData = () => {
  isLoading.value = true
  // In a real implementation, this would fetch data from an API based on the selected timeframe
  setTimeout(() => {
    // Update mock data based on timeframe
    if (selectedTimeframe.value === 'today') {
      trendsData.labels = ['9am', '10am', '11am', '12pm', '1pm', '2pm', '3pm', '4pm', '5pm']
      trendsData.datasets[0].data = [150, 220, 310, 280, 350, 420, 380, 450, 410]
      trendsData.datasets[1].data = [5, 8, 12, 10, 15, 18, 16, 20, 17]
    } else if (selectedTimeframe.value === 'week') {
      trendsData.labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      trendsData.datasets[0].data = [1250, 1450, 1320, 1850, 2100, 1750, 1600]
      trendsData.datasets[1].data = [42, 38, 45, 57, 65, 52, 48]
    } else if (selectedTimeframe.value === 'month') {
      trendsData.labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4']
      trendsData.datasets[0].data = [8500, 9200, 10500, 11800]
      trendsData.datasets[1].data = [280, 310, 350, 390]
    }
    
    // Update charts
    updateCharts()
    isLoading.value = false
  }, 800)
}

const refreshData = () => {
  updateData()
}

const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value
  // In a real implementation, this would toggle fullscreen mode
  // For now, we'll just toggle the state
  
  // Resize charts after DOM update
  nextTick(() => {
    if (trendsChartInstance.value) {
      trendsChartInstance.value.resize()
    }
    if (channelChartInstance.value) {
      channelChartInstance.value.resize()
    }
  })
}

const formatMetricValue = (value: number, format: string) => {
  if (format === 'currency') {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  } else if (format === 'percentage') {
    return `${value}%`
  } else if (format === 'multiplier') {
    return `${value}x`
  } else if (format === 'number') {
    return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toString()
  }
  return value.toString()
}

const getMetricChangeClass = (change: number) => {
  if (change > 0) {
    return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
  } else if (change < 0) {
    return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
  }
  return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
}

const getStatusClass = (status: string) => {
  const statusClasses: Record<string, string> = {
    'Active': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    'Paused': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    'Ended': 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    'Draft': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
  }
  
  return statusClasses[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
}

const getRoasClass = (roas: number) => {
  if (roas >= 3) {
    return 'text-green-600 dark:text-green-400'
  } else if (roas >= 2) {
    return 'text-blue-600 dark:text-blue-400'
  } else if (roas >= 1) {
    return 'text-yellow-600 dark:text-yellow-400'
  }
  return 'text-red-600 dark:text-red-400'
}

const formatDateRange = (dateRange: { start: Date, end: Date }) => {
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
  return `${formatDate(dateRange.start)} - ${formatDate(dateRange.end)}`
}

const initCharts = () => {
  // Initialize trends chart
  if (trendsChart.value) {
    trendsChartInstance.value = new Chart(trendsChart.value, {
      type: 'line',
      data: trendsData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              usePointStyle: true,
              boxWidth: 6
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                let label = context.dataset.label || '';
                if (label) {
                  label += ': ';
                }
                if (context.datasetIndex === 0) {
                  label += '$' + context.parsed.y.toFixed(2);
                } else {
                  label += context.parsed.y;
                }
                return label;
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            }
          },
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            title: {
              display: true,
              text: 'Spend ($)'
            },
            grid: {
              borderDash: [2, 4]
            }
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            title: {
              display: true,
              text: 'Conversions'
            },
            grid: {
              display: false
            }
          }
        }
      }
    })
  }

  // Initialize channel chart
  if (channelChart.value) {
    channelChartInstance.value = new Chart(channelChart.value, {
      type: 'doughnut',
      data: {
        labels: channelData.value.map(channel => channel.label),
        datasets: [{
          data: channelData.value.map(channel => channel.value),
          backgroundColor: channelColors,
          borderWidth: 1,
          borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const value = context.raw as number;
                const total = (context.dataset.data as number[]).reduce((a, b) => (a as number) + (b as number), 0) as number;
                const percentage = Math.round((value / total) * 100);
                return `${context.label}: $${value.toFixed(2)} (${percentage}%)`;
              }
            }
          }
        }
      }
    })
  }
}

const updateCharts = () => {
  if (trendsChartInstance.value) {
    trendsChartInstance.value.data = trendsData;
    trendsChartInstance.value.update();
  }
  
  if (channelChartInstance.value) {
    // In a real implementation, this would update with new data
    channelChartInstance.value.update();
  }
}

// Lifecycle hooks
onMounted(() => {
  initCharts()
})

watch(selectedTimeframe, () => {
  updateData()
})
</script>

<style scoped>
.performance-card {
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



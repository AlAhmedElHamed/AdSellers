<template>
  <div class="agency-performance-card bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
    <!-- Card Header -->
    <div class="card-header p-4 border-b border-gray-200 bg-gray-50">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-800">Agency Performance</h3>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedTimeframe" 
            class="text-sm border border-gray-300 rounded-md px-2 py-1 bg-white"
            @change="updatePerformanceData"
          >
            <option v-for="option in timeframeOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
          <button 
            class="text-gray-500 hover:text-gray-700 focus:outline-none"
            @click="refreshData"
            :disabled="isLoading"
          >
            <i class="ti ti-refresh" :class="{ 'animate-spin': isLoading }"></i>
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
          <span class="text-sm font-medium text-gray-600">{{ metric.label }}</span>
          <i :class="[metric.icon, 'text-lg', getMetricIconClass(metric)]"></i>
        </div>
        <div class="flex items-end space-x-2">
          <span class="text-2xl font-bold">{{ formatMetricValue(metric) }}</span>
          <div class="flex items-center text-sm">
            <i 
              :class="[
                metric.trend > 0 ? 'ti ti-trending-up' : 'ti ti-trending-down',
                metric.trend > 0 ? 'text-green-600' : 'text-red-600'
              ]"
            ></i>
            <span 
              :class="[
                metric.trend > 0 ? 'text-green-600' : 'text-red-600'
              ]"
            >
              {{ Math.abs(metric.trend) }}%
            </span>
          </div>
        </div>
        <div class="text-xs text-gray-500 mt-1">vs. previous {{ selectedTimeframe }}</div>
      </div>
    </div>
    
    <!-- Performance Chart -->
    <div class="performance-chart p-4 border-t border-gray-200">
      <div class="chart-container h-64">
        <canvas ref="performanceChart"></canvas>
      </div>
    </div>
    
    <!-- Key Insights -->
    <div class="key-insights p-4 border-t border-gray-200 bg-blue-50">
      <h4 class="text-sm font-semibold text-gray-700 mb-2">Key Insights</h4>
      <ul class="space-y-2">
        <li v-for="(insight, index) in keyInsights" :key="index" class="flex items-start">
          <i class="ti ti-bulb text-blue-600 mr-2 mt-0.5"></i>
          <span class="text-sm text-gray-700">{{ insight }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import Chart from 'chart.js/auto'

// Props
interface Props {
  agencyId?: string
}

const props = withDefaults(defineProps<Props>(), {
  agencyId: 'current'
})

// State
const selectedTimeframe = ref('month')
const timeframeOptions = ref([
  { label: 'Last 7 Days', value: 'week' },
  { label: 'Last 30 Days', value: 'month' },
  { label: 'Last Quarter', value: 'quarter' },
  { label: 'Year to Date', value: 'year' }
])

const isLoading = ref(false)
const performanceChart = ref<HTMLCanvasElement | null>(null)
const chartInstance = ref<Chart | null>(null)

// Performance metrics data
const performanceMetrics = ref([
  {
    id: 'roi',
    label: 'ROI',
    value: 287,
    suffix: '%',
    trend: 12.4,
    icon: 'ti ti-chart-arrows',
    status: 'excellent'
  },
  {
    id: 'conversion',
    label: 'Conversion Rate',
    value: 4.8,
    suffix: '%',
    trend: 2.1,
    icon: 'ti ti-exchange',
    status: 'good'
  },
  {
    id: 'cpa',
    label: 'Cost per Acquisition',
    value: 28.5,
    prefix: '$',
    trend: -8.3,
    icon: 'ti ti-coin',
    status: 'good'
  },
  {
    id: 'campaigns',
    label: 'Active Campaigns',
    value: 24,
    trend: 4.2,
    icon: 'ti ti-ad',
    status: 'average'
  }
])

// Chart data
const chartData = ref({
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  datasets: [
    {
      label: 'ROI',
      data: [210, 220, 230, 250, 265, 240, 255, 260, 270, 280, 285, 287],
      borderColor: '#3B82F6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      tension: 0.4,
      fill: true
    },
    {
      label: 'Conversion Rate',
      data: [3.2, 3.4, 3.6, 3.8, 4.0, 4.1, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8],
      borderColor: '#10B981',
      backgroundColor: 'rgba(16, 185, 129, 0.0)',
      tension: 0.4,
      fill: false
    }
  ]
})

// Key insights
const keyInsights = ref([
  'Your ROI has increased by 12.4% compared to last month, primarily driven by improved targeting in display campaigns.',
  'Conversion rates are steadily improving across all channels, with email campaigns showing the highest performance.',
  'Cost per acquisition has decreased by 8.3%, indicating improved campaign efficiency.',
  'Consider reallocating budget from underperforming search campaigns to high-performing social media campaigns.'
])

// Methods
const getMetricClass = (metric: any) => {
  switch (metric.status) {
    case 'excellent':
      return 'bg-blue-50 border border-blue-200'
    case 'good':
      return 'bg-green-50 border border-green-200'
    case 'average':
      return 'bg-yellow-50 border border-yellow-200'
    case 'poor':
      return 'bg-orange-50 border border-orange-200'
    case 'critical':
      return 'bg-red-50 border border-red-200'
    default:
      return 'bg-gray-50 border border-gray-200'
  }
}

const getMetricIconClass = (metric: any) => {
  switch (metric.status) {
    case 'excellent':
      return 'text-blue-600'
    case 'good':
      return 'text-green-600'
    case 'average':
      return 'text-yellow-600'
    case 'poor':
      return 'text-orange-600'
    case 'critical':
      return 'text-red-600'
    default:
      return 'text-gray-600'
  }
}

const formatMetricValue = (metric: any) => {
  let formattedValue = ''
  
  if (metric.prefix) {
    formattedValue += metric.prefix
  }
  
  formattedValue += typeof metric.value === 'number' && !Number.isInteger(metric.value)
    ? metric.value.toFixed(1)
    : metric.value
  
  if (metric.suffix) {
    formattedValue += metric.suffix
  }
  
  return formattedValue
}

const initChart = () => {
  if (!performanceChart.value) return
  
  const ctx = performanceChart.value.getContext('2d')
  if (!ctx) return
  
  // Destroy existing chart if it exists
  if (chartInstance.value) {
    chartInstance.value.destroy()
  }
  
  // Create new chart
  chartInstance.value = new Chart(ctx, {
    type: 'line',
    data: chartData.value,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: false,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            boxWidth: 12,
            usePointStyle: true,
            pointStyle: 'circle'
          }
        },
        tooltip: {
          mode: 'index',
          intersect: false
        }
      },
      interaction: {
        mode: 'nearest',
        axis: 'x',
        intersect: false
      }
    }
  })
}

const updatePerformanceData = async () => {
  isLoading.value = true
  
  try {
    // In a real application, this would be an API call
    // await fetchPerformanceData(props.agencyId, selectedTimeframe.value)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Mock data update based on timeframe
    if (selectedTimeframe.value === 'week') {
      performanceMetrics.value[0].value = 265
      performanceMetrics.value[0].trend = 8.2
      performanceMetrics.value[1].value = 4.5
      performanceMetrics.value[1].trend = 1.8
      chartData.value.labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      chartData.value.datasets[0].data = [250, 255, 258, 260, 262, 264, 265]
      chartData.value.datasets[1].data = [4.2, 4.3, 4.3, 4.4, 4.4, 4.5, 4.5]
    } else if (selectedTimeframe.value === 'month') {
      performanceMetrics.value[0].value = 287
      performanceMetrics.value[0].trend = 12.4
      performanceMetrics.value[1].value = 4.8
      performanceMetrics.value[1].trend = 2.1
      chartData.value.labels = Array.from({ length: 30 }, (_, i) => (i + 1).toString())
      chartData.value.datasets[0].data = Array.from({ length: 30 }, (_, i) => 260 + (i * 0.9))
      chartData.value.datasets[1].data = Array.from({ length: 30 }, (_, i) => 4.3 + (i * 0.017))
    } else if (selectedTimeframe.value === 'quarter') {
      performanceMetrics.value[0].value = 312
      performanceMetrics.value[0].trend = 18.5
      performanceMetrics.value[1].value = 5.2
      performanceMetrics.value[1].trend = 3.4
      chartData.value.labels = ['Jan', 'Feb', 'Mar']
      chartData.value.datasets[0].data = [270, 290, 312]
      chartData.value.datasets[1].data = [4.8, 5.0, 5.2]
    } else if (selectedTimeframe.value === 'year') {
      performanceMetrics.value[0].value = 342
      performanceMetrics.value[0].trend = 24.7
      performanceMetrics.value[1].value = 5.6
      performanceMetrics.value[1].trend = 4.2
      chartData.value.labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      chartData.value.datasets[0].data = [210, 220, 230, 250, 265, 280, 290, 300, 315, 325, 335, 342]
      chartData.value.datasets[1].data = [3.2, 3.4, 3.6, 3.8, 4.0, 4.3, 4.5, 4.8, 5.0, 5.2, 5.4, 5.6]
    }
    
    // Update chart
    if (chartInstance.value) {
      chartInstance.value.update()
    }
  } catch (error) {
    console.error('Error updating performance data:', error)
  } finally {
    isLoading.value = false
  }
}

const refreshData = () => {
  updatePerformanceData()
}

// Lifecycle hooks
onMounted(() => {
  initChart()
  updatePerformanceData()
})

// Watch for changes in timeframe
watch(selectedTimeframe, () => {
  updatePerformanceData()
})
</script>

<style scoped>
.agency-performance-card {
  transition: all 0.3s ease;
}

.metric-item {
  transition: all 0.3s ease;
}

.metric-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.chart-container {
  position: relative;
}

@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .metrics-grid {
    grid-template-columns: repeat(1, 1fr);
  }
}
</style>



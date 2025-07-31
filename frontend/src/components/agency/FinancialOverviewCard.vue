<template>
  <div class="financial-overview-card bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
    <!-- Card Header -->
    <div class="card-header p-4 border-b border-gray-200 bg-gray-50">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-gray-800">Financial Overview</h3>
          <p class="text-sm text-gray-600 mt-1">Budget allocation and revenue tracking</p>
        </div>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedTimeframe" 
            class="text-sm border border-gray-300 rounded-md px-2 py-1 bg-white"
            @change="updateFinancialData"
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
    
    <!-- Financial Summary -->
    <div class="financial-summary grid grid-cols-2 md:grid-cols-4 gap-4 p-4">
      <div 
        v-for="metric in financialMetrics" 
        :key="metric.id"
        class="metric-item p-3 rounded-lg" 
        :class="getMetricClass(metric)"
      >
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-gray-600">{{ metric.label }}</span>
          <i :class="[metric.icon, 'text-lg', getMetricIconClass(metric)]"></i>
        </div>
        <div class="flex items-end space-x-2">
          <span class="text-2xl font-bold">{{ formatCurrency(metric.value) }}</span>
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
      </div>
    </div>
    
    <!-- Budget Allocation Chart -->
    <div class="budget-allocation p-4 border-t border-gray-200">
      <div class="flex items-center justify-between mb-3">
        <h4 class="text-md font-semibold text-gray-800">Budget Allocation</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedBudgetView" 
            class="text-xs border border-gray-300 rounded-md px-2 py-1 bg-white"
            @change="updateBudgetChart"
          >
            <option value="channel">By Channel</option>
            <option value="client">By Client</option>
            <option value="campaign">By Campaign Type</option>
          </select>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="chart-container h-64 md:col-span-2">
          <canvas ref="budgetChart"></canvas>
        </div>
        <div class="budget-legend space-y-3">
          <div 
            v-for="(item, index) in budgetAllocation" 
            :key="index"
            class="legend-item flex items-center justify-between p-2 rounded-md hover:bg-gray-50"
          >
            <div class="flex items-center">
              <div 
                class="w-3 h-3 rounded-full mr-2" 
                :style="{ backgroundColor: chartColors[index % chartColors.length] }"
              ></div>
              <span class="text-sm text-gray-700">{{ item.label }}</span>
            </div>
            <div class="flex flex-col items-end">
              <span class="text-sm font-medium text-gray-900">{{ formatCurrency(item.value) }}</span>
              <span class="text-xs text-gray-500">{{ (item.percentage).toFixed(1) }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Revenue Tracking -->
    <div class="revenue-tracking p-4 border-t border-gray-200">
      <div class="flex items-center justify-between mb-3">
        <h4 class="text-md font-semibold text-gray-800">Revenue Tracking</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedRevenueView" 
            class="text-xs border border-gray-300 rounded-md px-2 py-1 bg-white"
            @change="updateRevenueChart"
          >
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
      </div>
      <div class="chart-container h-64">
        <canvas ref="revenueChart"></canvas>
      </div>
    </div>
    
    <!-- Financial Alerts -->
    <div class="financial-alerts p-4 border-t border-gray-200 bg-blue-50">
      <h4 class="text-sm font-semibold text-gray-700 mb-2">Financial Alerts</h4>
      <div class="alerts-container space-y-2">
        <div 
          v-for="(alert, index) in financialAlerts" 
          :key="index"
          class="alert-item flex items-start p-2 rounded-md" 
          :class="getAlertClass(alert.severity)"
        >
          <i :class="[getAlertIcon(alert.severity), 'mr-2 mt-0.5']"></i>
          <div>
            <div class="text-sm font-medium">{{ alert.title }}</div>
            <div class="text-xs mt-0.5">{{ alert.description }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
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

const selectedBudgetView = ref('channel')
const selectedRevenueView = ref('monthly')
const isLoading = ref(false)

const budgetChart = ref<HTMLCanvasElement | null>(null)
const revenueChart = ref<HTMLCanvasElement | null>(null)
const budgetChartInstance = ref<Chart | null>(null)
const revenueChartInstance = ref<Chart | null>(null)

// Chart colors
const chartColors = [
  '#3B82F6', // blue
  '#10B981', // green
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#F97316'  // orange
]

// Financial metrics data
const financialMetrics = ref([
  {
    id: 'total_budget',
    label: 'Total Budget',
    value: 250000,
    trend: 0,
    icon: 'ti ti-wallet',
    status: 'neutral'
  },
  {
    id: 'spent',
    label: 'Budget Spent',
    value: 142500,
    trend: 12.3,
    icon: 'ti ti-coin',
    status: 'good'
  },
  {
    id: 'revenue',
    label: 'Revenue Generated',
    value: 385000,
    trend: 18.7,
    icon: 'ti ti-chart-bar',
    status: 'excellent'
  },
  {
    id: 'roi',
    label: 'ROI',
    value: 270,
    suffix: '%',
    trend: 6.2,
    icon: 'ti ti-chart-arrows',
    status: 'good'
  }
])

// Budget allocation data
const budgetAllocation = ref([
  { label: 'Social Media', value: 75000, percentage: 30 },
  { label: 'Search Ads', value: 62500, percentage: 25 },
  { label: 'Display Ads', value: 37500, percentage: 15 },
  { label: 'Email Marketing', value: 25000, percentage: 10 },
  { label: 'Content Marketing', value: 25000, percentage: 10 },
  { label: 'Other Channels', value: 25000, percentage: 10 }
])

// Budget allocation by client
const budgetByClient = ref([
  { label: 'Nexus Technologies', value: 62500, percentage: 25 },
  { label: 'Summit Retail', value: 50000, percentage: 20 },
  { label: 'Horizon Healthcare', value: 37500, percentage: 15 },
  { label: 'Velocity Motors', value: 37500, percentage: 15 },
  { label: 'Pinnacle Financial', value: 25000, percentage: 10 },
  { label: 'Other Clients', value: 37500, percentage: 15 }
])

// Budget allocation by campaign type
const budgetByCampaign = ref([
  { label: 'Brand Awareness', value: 75000, percentage: 30 },
  { label: 'Lead Generation', value: 62500, percentage: 25 },
  { label: 'Conversion', value: 50000, percentage: 20 },
  { label: 'Retargeting', value: 37500, percentage: 15 },
  { label: 'Seasonal Promotions', value: 25000, percentage: 10 }
])

// Revenue data
const revenueData = ref({
  monthly: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    actual: [280000, 295000, 310000, 325000, 340000, 355000, 360000, 365000, 370000, 375000, 380000, 385000],
    projected: [280000, 295000, 310000, 325000, 340000, 355000, 370000, 385000, 400000, 415000, 430000, 445000],
    expenses: [95000, 100000, 105000, 110000, 115000, 120000, 125000, 130000, 135000, 138000, 140000, 142500]
  },
  quarterly: {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    actual: [885000, 1020000, 1095000, 1140000],
    projected: [885000, 1020000, 1155000, 1290000],
    expenses: [300000, 345000, 390000, 420500]
  },
  yearly: {
    labels: ['2020', '2021', '2022', '2023'],
    actual: [2800000, 3200000, 3600000, 4140000],
    projected: [2800000, 3200000, 3600000, 4350000],
    expenses: [1050000, 1150000, 1250000, 1455500]
  }
})

// Financial alerts
const financialAlerts = ref([
  {
    title: 'Budget threshold reached for Social Media campaigns',
    description: '85% of allocated budget has been spent. Consider reviewing allocation.',
    severity: 'warning'
  },
  {
    title: 'Exceptional ROI for Nexus Technologies campaigns',
    description: 'Campaigns showing 320% ROI, 50% above average. Consider increasing budget allocation.',
    severity: 'success'
  },
  {
    title: 'Underperforming Display Ad campaigns',
    description: 'Display campaigns for Velocity Motors showing 15% below expected ROI.',
    severity: 'danger'
  }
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

const formatCurrency = (value: number) => {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`
  } else if (value >= 1000) {
    return `$${(value / 1000).toFixed(1)}K`
  } else {
    return `$${value}`
  }
}

const getAlertClass = (severity: string) => {
  switch (severity) {
    case 'success':
      return 'bg-green-100 text-green-800'
    case 'warning':
      return 'bg-yellow-100 text-yellow-800'
    case 'danger':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-blue-100 text-blue-800'
  }
}

const getAlertIcon = (severity: string) => {
  switch (severity) {
    case 'success':
      return 'ti ti-circle-check text-green-600'
    case 'warning':
      return 'ti ti-alert-triangle text-yellow-600'
    case 'danger':
      return 'ti ti-alert-circle text-red-600'
    default:
      return 'ti ti-info-circle text-blue-600'
  }
}

const initBudgetChart = () => {
  if (!budgetChart.value) return
  
  const ctx = budgetChart.value.getContext('2d')
  if (!ctx) return
  
  // Destroy existing chart if it exists
  if (budgetChartInstance.value) {
    budgetChartInstance.value.destroy()
  }
  
  // Get current budget allocation data based on selected view
  const currentBudgetData = getBudgetDataForView()
  
  // Create new chart
  budgetChartInstance.value = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: currentBudgetData.map(item => item.label),
      datasets: [{
        data: currentBudgetData.map(item => item.value),
        backgroundColor: chartColors.slice(0, currentBudgetData.length),
        borderWidth: 1,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const label = context.label || ''
              const value = context.raw as number
              const percentage = (value / financialMetrics.value[0].value * 100).toFixed(1)
              return `${label}: ${formatCurrency(value)} (${percentage}%)`
            }
          }
        }
      },
      cutout: '70%'
    }
  })
}

const initRevenueChart = () => {
  if (!revenueChart.value) return
  
  const ctx = revenueChart.value.getContext('2d')
  if (!ctx) return
  
  // Destroy existing chart if it exists
  if (revenueChartInstance.value) {
    revenueChartInstance.value.destroy()
  }
  
  // Get current revenue data based on selected view
  const currentRevenueData = revenueData.value[selectedRevenueView.value as keyof typeof revenueData.value]
  
  // Create new chart
  revenueChartInstance.value = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: currentRevenueData.labels,
      datasets: [
        {
          label: 'Actual Revenue',
          data: currentRevenueData.actual,
          backgroundColor: chartColors[0],
          borderColor: chartColors[0],
          borderWidth: 1
        },
        {
          label: 'Projected Revenue',
          data: currentRevenueData.projected,
          backgroundColor: 'rgba(0, 0, 0, 0)',
          borderColor: chartColors[1],
          borderWidth: 2,
          type: 'line',
          tension: 0.4
        },
        {
          label: 'Expenses',
          data: currentRevenueData.expenses,
          backgroundColor: chartColors[3],
          borderColor: chartColors[3],
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: false,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          ticks: {
            callback: function(value) {
              return formatCurrency(value as number)
            }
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
          callbacks: {
            label: function(context) {
              const label = context.dataset.label || ''
              const value = context.raw as number
              return `${label}: ${formatCurrency(value)}`
            }
          }
        }
      }
    }
  })
}

const getBudgetDataForView = () => {
  switch (selectedBudgetView.value) {
    case 'client':
      return budgetByClient.value
    case 'campaign':
      return budgetByCampaign.value
    case 'channel':
    default:
      return budgetAllocation.value
  }
}

const updateBudgetChart = () => {
  if (budgetChartInstance.value) {
    const currentBudgetData = getBudgetDataForView()
    
    budgetChartInstance.value.data.labels = currentBudgetData.map(item => item.label)
    budgetChartInstance.value.data.datasets[0].data = currentBudgetData.map(item => item.value)
    budgetChartInstance.value.data.datasets[0].backgroundColor = chartColors.slice(0, currentBudgetData.length)
    
    budgetChartInstance.value.update()
  }
}

const updateRevenueChart = () => {
  if (revenueChartInstance.value) {
    const currentRevenueData = revenueData.value[selectedRevenueView.value as keyof typeof revenueData.value]
    
    revenueChartInstance.value.data.labels = currentRevenueData.labels
    revenueChartInstance.value.data.datasets[0].data = currentRevenueData.actual
    revenueChartInstance.value.data.datasets[1].data = currentRevenueData.projected
    revenueChartInstance.value.data.datasets[2].data = currentRevenueData.expenses
    
    revenueChartInstance.value.update()
  }
}

const updateFinancialData = async () => {
  isLoading.value = true
  
  try {
    // In a real application, this would be an API call
    // await fetchFinancialData(props.agencyId, selectedTimeframe.value)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Mock data update based on timeframe
    if (selectedTimeframe.value === 'week') {
      financialMetrics.value[1].value = 35000
      financialMetrics.value[1].trend = 3.2
      financialMetrics.value[2].value = 92000
      financialMetrics.value[2].trend = 5.1
    } else if (selectedTimeframe.value === 'month') {
      financialMetrics.value[1].value = 142500
      financialMetrics.value[1].trend = 12.3
      financialMetrics.value[2].value = 385000
      financialMetrics.value[2].trend = 18.7
    } else if (selectedTimeframe.value === 'quarter') {
      financialMetrics.value[1].value = 420500
      financialMetrics.value[1].trend = 15.8
      financialMetrics.value[2].value = 1140000
      financialMetrics.value[2].trend = 22.4
    } else if (selectedTimeframe.value === 'year') {
      financialMetrics.value[1].value = 1455500
      financialMetrics.value[1].trend = 18.2
      financialMetrics.value[2].value = 4140000
      financialMetrics.value[2].trend = 29.3
    }
    
    // Update ROI based on new values
    const spent = financialMetrics.value[1].value
    const revenue = financialMetrics.value[2].value
    const roi = Math.round((revenue - spent) / spent * 100)
    
    financialMetrics.value[3].value = roi
    
    // Update charts
    if (budgetChartInstance.value) {
      budgetChartInstance.value.update()
    }
    
    if (revenueChartInstance.value) {
      revenueChartInstance.value.update()
    }
  } catch (error) {
    console.error('Error updating financial data:', error)
  } finally {
    isLoading.value = false
  }
}

const refreshData = () => {
  updateFinancialData()
}

// Lifecycle hooks
onMounted(() => {
  initBudgetChart()
  initRevenueChart()
  updateFinancialData()
})

// Watch for changes in timeframe
watch(selectedTimeframe, () => {
  updateFinancialData()
})
</script>

<style scoped>
.financial-overview-card {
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

.legend-item {
  transition: all 0.2s ease;
}

.alert-item {
  transition: all 0.2s ease;
}

@media (max-width: 768px) {
  .budget-allocation > div {
    grid-template-columns: 1fr;
  }
}
</style>



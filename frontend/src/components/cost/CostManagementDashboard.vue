<template>
  <div class="cost-management-dashboard">
    <!-- Header -->
    <div class="dashboard-header">
      <h2 class="dashboard-title">
        <i class="fas fa-chart-line"></i>
        {{ $t('cost.dashboard.title') }}
      </h2>
      <div class="header-actions">
        <button 
          class="btn btn-outline-primary"
          @click="refreshData"
          :disabled="loading"
        >
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
          {{ $t('common.refresh') }}
        </button>
        <button 
          v-if="userTier !== 'free'"
          class="btn btn-primary"
          @click="showBudgetModal = true"
        >
          <i class="fas fa-cog"></i>
          {{ $t('cost.dashboard.manageBudgets') }}
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">{{ $t('common.loading') }}</span>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="alert alert-danger">
      <i class="fas fa-exclamation-triangle"></i>
      {{ error }}
    </div>

    <!-- Dashboard Content -->
    <div v-else class="dashboard-content">
      <!-- Spending Summary Cards -->
      <div class="row mb-4">
        <div class="col-md-3">
          <div class="card spending-card daily">
            <div class="card-body">
              <div class="spending-header">
                <h6 class="card-title">{{ $t('cost.dashboard.dailySpending') }}</h6>
                <i class="fas fa-calendar-day"></i>
              </div>
              <div class="spending-amount">
                ${{ spendingSummary.daily.toFixed(2) }}
              </div>
              <div class="spending-trend" :class="getTrendClass('daily')">
                <i :class="getTrendIcon('daily')"></i>
                {{ getTrendText('daily') }}
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="card spending-card weekly">
            <div class="card-body">
              <div class="spending-header">
                <h6 class="card-title">{{ $t('cost.dashboard.weeklySpending') }}</h6>
                <i class="fas fa-calendar-week"></i>
              </div>
              <div class="spending-amount">
                ${{ spendingSummary.weekly.toFixed(2) }}
              </div>
              <div class="spending-trend" :class="getTrendClass('weekly')">
                <i :class="getTrendIcon('weekly')"></i>
                {{ getTrendText('weekly') }}
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="card spending-card monthly">
            <div class="card-body">
              <div class="spending-header">
                <h6 class="card-title">{{ $t('cost.dashboard.monthlySpending') }}</h6>
                <i class="fas fa-calendar-alt"></i>
              </div>
              <div class="spending-amount">
                ${{ spendingSummary.monthly.toFixed(2) }}
              </div>
              <div class="spending-trend" :class="getTrendClass('monthly')">
                <i :class="getTrendIcon('monthly')"></i>
                {{ getTrendText('monthly') }}
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="card spending-card savings">
            <div class="card-body">
              <div class="spending-header">
                <h6 class="card-title">{{ $t('cost.dashboard.potentialSavings') }}</h6>
                <i class="fas fa-piggy-bank"></i>
              </div>
              <div class="spending-amount savings-amount">
                ${{ potentialSavings.toFixed(2) }}
              </div>
              <div class="spending-trend positive">
                <i class="fas fa-arrow-down"></i>
                {{ optimizations.length }} {{ $t('cost.dashboard.recommendations') }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Alerts Section -->
      <div v-if="alerts.length > 0" class="row mb-4">
        <div class="col-12">
          <div class="card alerts-card">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="fas fa-exclamation-triangle text-warning"></i>
                {{ $t('cost.dashboard.alerts') }}
              </h5>
            </div>
            <div class="card-body">
              <div class="alert-list">
                <div 
                  v-for="alert in alerts" 
                  :key="alert.id"
                  class="alert-item"
                  :class="getAlertClass(alert.type)"
                >
                  <div class="alert-content">
                    <div class="alert-message">{{ alert.message }}</div>
                    <div class="alert-details">
                      ${{ alert.currentAmount.toFixed(2) }} / ${{ alert.threshold.toFixed(2) }}
                    </div>
                  </div>
                  <div class="alert-time">
                    {{ formatTime(alert.timestamp) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="row mb-4">
        <!-- Spending by Service Chart -->
        <div class="col-md-6">
          <div class="card chart-card">
            <div class="card-header">
              <h5 class="mb-0">{{ $t('cost.dashboard.spendingByService') }}</h5>
            </div>
            <div class="card-body">
              <canvas ref="serviceChart" width="400" height="300"></canvas>
            </div>
          </div>
        </div>
        
        <!-- Spending Trend Chart -->
        <div class="col-md-6">
          <div class="card chart-card">
            <div class="card-header">
              <h5 class="mb-0">{{ $t('cost.dashboard.spendingTrend') }}</h5>
            </div>
            <div class="card-body">
              <canvas ref="trendChart" width="400" height="300"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- Optimizations Section -->
      <div v-if="optimizations.length > 0" class="row mb-4">
        <div class="col-12">
          <div class="card optimizations-card">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="fas fa-lightbulb text-warning"></i>
                {{ $t('cost.dashboard.optimizationRecommendations') }}
              </h5>
            </div>
            <div class="card-body">
              <div class="optimization-list">
                <div 
                  v-for="optimization in optimizations" 
                  :key="optimization.service"
                  class="optimization-item"
                >
                  <div class="optimization-header">
                    <h6 class="optimization-service">{{ optimization.service }}</h6>
                    <div class="optimization-savings">
                      <span class="savings-amount">-${{ optimization.savings.toFixed(2) }}</span>
                      <span class="confidence-badge" :class="getConfidenceClass(optimization.confidence)">
                        {{ Math.round(optimization.confidence * 100) }}% {{ $t('cost.dashboard.confidence') }}
                      </span>
                    </div>
                  </div>
                  <p class="optimization-recommendation">{{ optimization.recommendation }}</p>
                  <div class="optimization-details">
                    <span class="current-cost">{{ $t('cost.dashboard.current') }}: ${{ optimization.currentCost.toFixed(2) }}</span>
                    <span class="optimized-cost">{{ $t('cost.dashboard.optimized') }}: ${{ optimization.optimizedCost.toFixed(2) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Usage Analytics Table -->
      <div class="row">
        <div class="col-12">
          <div class="card analytics-card">
            <div class="card-header">
              <h5 class="mb-0">{{ $t('cost.dashboard.usageAnalytics') }}</h5>
              <div class="card-actions">
                <select v-model="analyticsPeriod" @change="loadAnalytics" class="form-select form-select-sm">
                  <option value="7">{{ $t('cost.dashboard.last7Days') }}</option>
                  <option value="30">{{ $t('cost.dashboard.last30Days') }}</option>
                  <option value="90">{{ $t('cost.dashboard.last90Days') }}</option>
                </select>
              </div>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th>{{ $t('cost.dashboard.service') }}</th>
                      <th>{{ $t('cost.dashboard.requests') }}</th>
                      <th>{{ $t('cost.dashboard.tokens') }}</th>
                      <th>{{ $t('cost.dashboard.totalCost') }}</th>
                      <th>{{ $t('cost.dashboard.avgCostPerRequest') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(service, name) in analytics.byService" :key="name">
                      <td>
                        <span class="service-name">{{ name }}</span>
                      </td>
                      <td>{{ service.requests.toLocaleString() }}</td>
                      <td>{{ service.tokens.toLocaleString() }}</td>
                      <td>${{ service.cost.toFixed(4) }}</td>
                      <td>${{ (service.cost / service.requests).toFixed(4) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Budget Management Modal -->
    <BudgetManagementModal 
      v-if="showBudgetModal"
      @close="showBudgetModal = false"
      @updated="handleBudgetUpdate"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useNotificationStore } from '@/stores/notifications'
import { useApi } from '@/plugins/api'
import BudgetManagementModal from './BudgetManagementModal.vue'
import Chart from 'chart.js/auto'

// Define types for better type safety
interface CostAlert {
  id: string
  type: string
  message: string
  currentAmount: number
  threshold: number
  timestamp: string
}

interface Optimization {
  service: string
  savings: number
  confidence: number
  recommendation: string
  currentCost: number
  optimizedCost: number
}

const { t } = useI18n()
const notifications = useNotificationStore()
const api = useApi()

// Reactive data
const loading = ref(true)
const error = ref('')
const showBudgetModal = ref(false)
const analyticsPeriod = ref('30')

// Data
const spendingSummary = ref({
  daily: 0,
  weekly: 0,
  monthly: 0,
  byService: {} as Record<string, number>,
  alerts: []
})

const analytics = ref({
  totalCost: 0,
  totalTokens: 0,
  requestCount: 0,
  averageCostPerRequest: 0,
  byService: {} as Record<string, { cost: number; tokens: number; requests: number }>,
  byDay: {} as Record<string, { cost: number; tokens: number; requests: number }>,
  trend: 'stable' as 'increasing' | 'decreasing' | 'stable'
})

const optimizations = ref<Optimization[]>([])
const alerts = ref<CostAlert[]>([])
const comparison = ref({
  weekly: { current: 0, previous: 0, change: 0, changePercent: 0 },
  monthly: { current: 0, previous: 0, change: 0, changePercent: 0 }
})

const userTier = ref('free')

// Charts
const serviceChart = ref<HTMLCanvasElement>()
const trendChart = ref<HTMLCanvasElement>()
let serviceChartInstance: Chart | null = null
let trendChartInstance: Chart | null = null

// Computed
const potentialSavings = computed(() => {
  return optimizations.value.reduce((sum: number, opt: any) => sum + opt.savings, 0)
})

// Methods
const loadData = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const [summaryRes, analyticsRes, optimizationsRes, alertsRes, comparisonRes, budgetRes] = await Promise.all([
      api.get('/cost/summary'),
      api.get(`/cost/analytics?days=${analyticsPeriod.value}`),
      api.get('/cost/optimizations').catch(() => ({ data: { data: { optimizations: [] } } })),
      api.get('/cost/alerts'),
      api.get('/cost/comparison').catch(() => ({ data: { data: comparison.value } })),
      api.get('/cost/budget-limits')
    ])
    
    spendingSummary.value = summaryRes.data.data
    analytics.value = analyticsRes.data.data
    optimizations.value = optimizationsRes.data.data?.optimizations || []
    alerts.value = alertsRes.data.data
    comparison.value = comparisonRes.data.data
    userTier.value = budgetRes.data.data.tierLimits.tier
    
    await updateCharts()
  } catch (err: any) {
    error.value = err.response?.data?.error || t('cost.dashboard.loadError')
    notifications.addNotification({
      type: 'error',
      title: t('cost.dashboard.loadError'),
      message: error.value
    })
  } finally {
    loading.value = false
  }
}

const loadAnalytics = async () => {
  try {
    const response = await api.get(`/cost/analytics?days=${analyticsPeriod.value}`)
    analytics.value = response.data.data
    await updateCharts()
  } catch (err: any) {
    notifications.addNotification({
      type: 'error',
      title: t('cost.dashboard.analyticsError'),
      message: err.response?.data?.error || t('common.error')
    })
  }
}

const refreshData = () => {
  loadData()
}

const updateCharts = async () => {
  await nextTick()
  createServiceChart()
  createTrendChart()
}

const createServiceChart = () => {
  if (!serviceChart.value) return
  
  if (serviceChartInstance) {
    serviceChartInstance.destroy()
  }
  
  const ctx = serviceChart.value.getContext('2d')
  if (!ctx) return
  
  const services = Object.keys(analytics.value.byService)
  const costs = services.map(service => analytics.value.byService[service].cost)
  
  serviceChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: services,
      datasets: [{
        data: costs,
        backgroundColor: [
          '#FF6384',
          '#36A2EB', 
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40'
        ]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  })
}

const createTrendChart = () => {
  if (!trendChart.value) return
  
  if (trendChartInstance) {
    trendChartInstance.destroy()
  }
  
  const ctx = trendChart.value.getContext('2d')
  if (!ctx) return
  
  const days = Object.keys(analytics.value.byDay).sort()
  const costs = days.map(day => analytics.value.byDay[day].cost)
  
  trendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: days.map(day => new Date(day).toLocaleDateString()),
      datasets: [{
        label: t('cost.dashboard.dailyCost'),
        data: costs,
        borderColor: '#36A2EB',
        backgroundColor: 'rgba(54, 162, 235, 0.1)',
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return '$' + value
            }
          }
        }
      }
    }
  })
}

const getTrendClass = (period: string) => {
  const change = comparison.value[period as keyof typeof comparison.value]?.changePercent || 0
  if (change > 5) return 'negative'
  if (change < -5) return 'positive'
  return 'neutral'
}

const getTrendIcon = (period: string) => {
  const change = comparison.value[period as keyof typeof comparison.value]?.changePercent || 0
  if (change > 5) return 'fas fa-arrow-up'
  if (change < -5) return 'fas fa-arrow-down'
  return 'fas fa-minus'
}

const getTrendText = (period: string) => {
  const change = comparison.value[period as keyof typeof comparison.value]?.changePercent || 0
  return Math.abs(change).toFixed(1) + '%'
}

const getAlertClass = (type: string) => {
  switch (type) {
    case 'limit': return 'alert-danger'
    case 'threshold': return 'alert-warning'
    default: return 'alert-info'
  }
}

const getConfidenceClass = (confidence: number) => {
  if (confidence >= 0.8) return 'high-confidence'
  if (confidence >= 0.6) return 'medium-confidence'
  return 'low-confidence'
}

const formatTime = (timestamp: string) => {
  return new Date(timestamp).toLocaleString()
}

const handleBudgetUpdate = () => {
  showBudgetModal.value = false
  refreshData()
}

// Lifecycle
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.cost-management-dashboard {
  padding: 1.5rem;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.dashboard-title {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.dashboard-title i {
  margin-right: 0.5rem;
  color: #3498db;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.spending-card {
  border: none;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  transition: transform 0.2s;
}

.spending-card:hover {
  transform: translateY(-2px);
}

.spending-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.spending-header i {
  font-size: 1.5rem;
  opacity: 0.7;
}

.spending-amount {
  font-size: 2rem;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.savings-amount {
  color: #27ae60 !important;
}

.spending-trend {
  font-size: 0.875rem;
  font-weight: 500;
}

.spending-trend.positive {
  color: #27ae60;
}

.spending-trend.negative {
  color: #e74c3c;
}

.spending-trend.neutral {
  color: #7f8c8d;
}

.alerts-card {
  border-left: 4px solid #f39c12;
}

.alert-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-radius: 0.5rem;
  margin-bottom: 0.5rem;
}

.alert-item.alert-danger {
  background-color: #fdf2f2;
  border-left: 4px solid #e74c3c;
}

.alert-item.alert-warning {
  background-color: #fefbf3;
  border-left: 4px solid #f39c12;
}

.alert-message {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.alert-details {
  font-size: 0.875rem;
  color: #7f8c8d;
}

.alert-time {
  font-size: 0.75rem;
  color: #95a5a6;
}

.chart-card {
  height: 400px;
}

.chart-card .card-body {
  height: calc(100% - 60px);
}

.optimization-item {
  border: 1px solid #ecf0f1;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1rem;
}

.optimization-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.optimization-service {
  margin: 0;
  color: #2c3e50;
}

.optimization-savings {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.savings-amount {
  font-weight: bold;
  color: #27ae60;
}

.confidence-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 500;
}

.confidence-badge.high-confidence {
  background-color: #d4edda;
  color: #155724;
}

.confidence-badge.medium-confidence {
  background-color: #fff3cd;
  color: #856404;
}

.confidence-badge.low-confidence {
  background-color: #f8d7da;
  color: #721c24;
}

.optimization-recommendation {
  margin: 0.5rem 0;
  color: #5a6c7d;
}

.optimization-details {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #7f8c8d;
}

.analytics-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.service-name {
  font-weight: 500;
  color: #2c3e50;
}

.table th {
  border-top: none;
  font-weight: 600;
  color: #5a6c7d;
}

.table td {
  vertical-align: middle;
}

@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .header-actions {
    justify-content: center;
  }
  
  .optimization-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .optimization-details {
    flex-direction: column;
    gap: 0.25rem;
  }
}
</style>



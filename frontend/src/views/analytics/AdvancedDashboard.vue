<template>
  <div class="advanced-dashboard">
    <!-- Dashboard Header -->
    <div class="dashboard-header mb-4">
      <div class="row align-items-center">
        <div class="col-md-6">
          <h1 class="h3 mb-0">Advanced Analytics Dashboard</h1>
          <p class="text-muted mb-0">Comprehensive insights and performance metrics</p>
        </div>
        <div class="col-md-6 text-end">
          <div class="btn-group me-2">
            <button 
              type="button" 
              class="btn btn-outline-primary dropdown-toggle"
              data-bs-toggle="dropdown"
            >
              <i class="fas fa-calendar-alt me-1"></i>
              {{ selectedDateRange.label }}
            </button>
            <ul class="dropdown-menu">
              <li v-for="range in dateRanges" :key="range.value">
                <a 
                  class="dropdown-item" 
                  href="#"
                  @click.prevent="selectDateRange(range)"
                  :class="{ active: selectedDateRange.value === range.value }"
                >
                  {{ range.label }}
                </a>
              </li>
            </ul>
          </div>
          <button 
            class="btn btn-primary me-2"
            @click="refreshDashboard"
            :disabled="loading"
          >
            <i class="fas fa-sync-alt me-1" :class="{ 'fa-spin': loading }"></i>
            Refresh
          </button>
          <button 
            class="btn btn-outline-secondary"
            @click="showCustomizeModal = true"
          >
            <i class="fas fa-cog me-1"></i>
            Customize
          </button>
        </div>
      </div>
    </div>

    <!-- Key Performance Indicators -->
    <div class="kpi-section mb-4">
      <div class="row">
        <div class="col-xl-3 col-md-6 mb-3" v-for="kpi in kpis" :key="kpi.id">
          <div class="card kpi-card h-100">
            <div class="card-body">
              <div class="d-flex align-items-center">
                <div class="flex-shrink-0">
                  <div class="kpi-icon" :class="`bg-${kpi.color}`">
                    <i :class="kpi.icon"></i>
                  </div>
                </div>
                <div class="flex-grow-1 ms-3">
                  <div class="kpi-value">{{ formatValue(kpi.value, kpi.format) }}</div>
                  <div class="kpi-label">{{ kpi.label }}</div>
                  <div class="kpi-change" :class="getChangeClass(kpi.change)">
                    <i :class="getChangeIcon(kpi.change)"></i>
                    {{ Math.abs(kpi.change) }}% vs last period
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Widget Grid -->
    <div class="widgets-grid">
      <div class="row" v-if="!loading">
        <!-- Revenue Trends Chart -->
        <div class="col-xl-8 col-lg-7 mb-4">
          <div class="card widget-card h-100">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h5 class="card-title mb-0">Revenue Trends</h5>
              <div class="widget-controls">
                <div class="btn-group btn-group-sm">
                  <button 
                    v-for="period in ['daily', 'weekly', 'monthly']" 
                    :key="period"
                    class="btn btn-outline-secondary"
                    :class="{ active: revenuePeriod === period }"
                    @click="revenuePeriod = period"
                  >
                    {{ period.charAt(0).toUpperCase() + period.slice(1) }}
                  </button>
                </div>
              </div>
            </div>
            <div class="card-body">
              <canvas ref="revenueChart" height="300"></canvas>
            </div>
          </div>
        </div>

        <!-- Top Campaigns -->
        <div class="col-xl-4 col-lg-5 mb-4">
          <div class="card widget-card h-100">
            <div class="card-header">
              <h5 class="card-title mb-0">Top Performing Campaigns</h5>
            </div>
            <div class="card-body">
              <div class="campaign-list">
                <div 
                  v-for="campaign in topCampaigns" 
                  :key="campaign.id"
                  class="campaign-item d-flex align-items-center mb-3"
                >
                  <div class="campaign-avatar me-3">
                    <img :src="campaign.avatar" :alt="campaign.name" class="rounded">
                  </div>
                  <div class="flex-grow-1">
                    <div class="campaign-name fw-semibold">{{ campaign.name }}</div>
                    <div class="campaign-metrics text-muted small">
                      {{ formatValue(campaign.revenue, 'currency') }} revenue • 
                      {{ campaign.conversions }} conversions
                    </div>
                  </div>
                  <div class="campaign-roas">
                    <span class="badge bg-success">{{ campaign.roas }}x ROAS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Conversion Funnel -->
        <div class="col-xl-6 col-lg-6 mb-4">
          <div class="card widget-card h-100">
            <div class="card-header">
              <h5 class="card-title mb-0">Conversion Funnel</h5>
            </div>
            <div class="card-body">
              <canvas ref="funnelChart" height="250"></canvas>
            </div>
          </div>
        </div>

        <!-- Lead Sources -->
        <div class="col-xl-6 col-lg-6 mb-4">
          <div class="card widget-card h-100">
            <div class="card-header">
              <h5 class="card-title mb-0">Lead Sources</h5>
            </div>
            <div class="card-body">
              <canvas ref="leadSourceChart" height="250"></canvas>
            </div>
          </div>
        </div>

        <!-- Recent Activity Feed -->
        <div class="col-xl-4 col-lg-12 mb-4">
          <div class="card widget-card h-100">
            <div class="card-header">
              <h5 class="card-title mb-0">Recent Activity</h5>
            </div>
            <div class="card-body">
              <div class="activity-feed">
                <div 
                  v-for="activity in recentActivities" 
                  :key="activity.id"
                  class="activity-item d-flex mb-3"
                >
                  <div class="activity-icon me-3">
                    <i :class="activity.icon" :style="{ color: activity.color }"></i>
                  </div>
                  <div class="flex-grow-1">
                    <div class="activity-text">{{ activity.text }}</div>
                    <div class="activity-time text-muted small">{{ formatTime(activity.timestamp) }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Performance Heatmap -->
        <div class="col-xl-8 col-lg-12 mb-4">
          <div class="card widget-card h-100">
            <div class="card-header">
              <h5 class="card-title mb-0">Performance Heatmap</h5>
            </div>
            <div class="card-body">
              <div class="heatmap-container">
                <canvas ref="heatmapChart" height="200"></canvas>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-else class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-muted">Loading dashboard data...</p>
      </div>
    </div>

    <!-- Customize Dashboard Modal -->
    <div 
      class="modal fade" 
      id="customizeDashboardModal" 
      tabindex="-1"
      :class="{ show: showCustomizeModal }"
      :style="{ display: showCustomizeModal ? 'block' : 'none' }"
    >
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Customize Dashboard</h5>
            <button 
              type="button" 
              class="btn-close" 
              @click="showCustomizeModal = false"
            ></button>
          </div>
          <div class="modal-body">
            <div class="row">
              <div class="col-md-6">
                <h6>Available Widgets</h6>
                <div class="widget-list">
                  <div 
                    v-for="widget in availableWidgets" 
                    :key="widget.id"
                    class="widget-option d-flex align-items-center mb-2"
                    :class="{ disabled: !widget.enabled }"
                  >
                    <input 
                      type="checkbox" 
                      class="form-check-input me-2"
                      :checked="widget.active"
                      @change="toggleWidget(widget)"
                    >
                    <div class="flex-grow-1">
                      <div class="widget-name">{{ widget.name }}</div>
                      <div class="widget-description text-muted small">{{ widget.description }}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <h6>Widget Settings</h6>
                <div class="widget-settings">
                  <div class="mb-3">
                    <label class="form-label">Refresh Interval</label>
                    <select class="form-select" v-model="dashboardSettings.refreshInterval">
                      <option value="30">30 seconds</option>
                      <option value="60">1 minute</option>
                      <option value="300">5 minutes</option>
                      <option value="600">10 minutes</option>
                      <option value="0">Manual only</option>
                    </select>
                  </div>
                  <div class="mb-3">
                    <label class="form-label">Default Date Range</label>
                    <select class="form-select" v-model="dashboardSettings.defaultDateRange">
                      <option value="7d">Last 7 days</option>
                      <option value="30d">Last 30 days</option>
                      <option value="90d">Last 90 days</option>
                      <option value="1y">Last year</option>
                    </select>
                  </div>
                  <div class="form-check">
                    <input 
                      class="form-check-input" 
                      type="checkbox" 
                      v-model="dashboardSettings.autoRefresh"
                    >
                    <label class="form-check-label">
                      Enable auto-refresh
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="showCustomizeModal = false"
            >
              Cancel
            </button>
            <button 
              type="button" 
              class="btn btn-primary"
              @click="saveDashboardSettings"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useApi } from '@/plugins/api'
import { useNotificationStore } from '@/stores/notifications'

// Register Chart.js components
Chart.register(...registerables)

// Composables
const api = useApi()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(true)
const showCustomizeModal = ref(false)
const revenuePeriod = ref('daily')

// Chart references
const revenueChart = ref<HTMLCanvasElement>()
const funnelChart = ref<HTMLCanvasElement>()
const leadSourceChart = ref<HTMLCanvasElement>()
const heatmapChart = ref<HTMLCanvasElement>()

// Chart instances
let revenueChartInstance: Chart | null = null
let funnelChartInstance: Chart | null = null
let leadSourceChartInstance: Chart | null = null
let heatmapChartInstance: Chart | null = null

// Date ranges
const dateRanges = [
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'Last 90 days', value: '90d' },
  { label: 'Last year', value: '1y' },
  { label: 'Custom range', value: 'custom' }
]

const selectedDateRange = ref(dateRanges[1])

// Dashboard data
const kpis = ref([
  {
    id: 'revenue',
    label: 'Total Revenue',
    value: 125430,
    format: 'currency',
    change: 12.5,
    icon: 'fas fa-dollar-sign',
    color: 'success'
  },
  {
    id: 'leads',
    label: 'Total Leads',
    value: 2847,
    format: 'number',
    change: -3.2,
    icon: 'fas fa-users',
    color: 'primary'
  },
  {
    id: 'conversion',
    label: 'Conversion Rate',
    value: 3.45,
    format: 'percentage',
    change: 8.1,
    icon: 'fas fa-chart-line',
    color: 'info'
  },
  {
    id: 'roas',
    label: 'Average ROAS',
    value: 4.2,
    format: 'decimal',
    change: 15.3,
    icon: 'fas fa-trophy',
    color: 'warning'
  }
])

const topCampaigns = ref([
  {
    id: 1,
    name: 'Summer Sale 2024',
    avatar: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"%3E%3Crect width="40" height="40" fill="%2328a745"/%3E%3Ctext x="20" y="25" text-anchor="middle" fill="white" font-family="Arial" font-size="12"%3ESS%3C/text%3E%3C/svg%3E',
    revenue: 25430,
    conversions: 145,
    roas: 5.2
  },
  {
    id: 2,
    name: 'Black Friday Special',
    avatar: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"%3E%3Crect width="40" height="40" fill="%23dc3545"/%3E%3Ctext x="20" y="25" text-anchor="middle" fill="white" font-family="Arial" font-size="12"%3EBF%3C/text%3E%3C/svg%3E',
    revenue: 18920,
    conversions: 98,
    roas: 4.8
  },
  {
    id: 3,
    name: 'Product Launch',
    avatar: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"%3E%3Crect width="40" height="40" fill="%23007bff"/%3E%3Ctext x="20" y="25" text-anchor="middle" fill="white" font-family="Arial" font-size="12"%3EPL%3C/text%3E%3C/svg%3E',
    revenue: 15680,
    conversions: 87,
    roas: 4.1
  }
])

const recentActivities = ref([
  {
    id: 1,
    text: 'New lead qualified from Summer Sale campaign',
    icon: 'fas fa-user-plus',
    color: '#28a745',
    timestamp: new Date(Date.now() - 5 * 60 * 1000)
  },
  {
    id: 2,
    text: 'Campaign "Product Launch" reached 1000 impressions',
    icon: 'fas fa-eye',
    color: '#007bff',
    timestamp: new Date(Date.now() - 15 * 60 * 1000)
  },
  {
    id: 3,
    text: 'Revenue goal for this month achieved',
    icon: 'fas fa-trophy',
    color: '#ffc107',
    timestamp: new Date(Date.now() - 30 * 60 * 1000)
  }
])

const availableWidgets = ref([
  {
    id: 'revenue-trends',
    name: 'Revenue Trends',
    description: 'Track revenue over time',
    active: true,
    enabled: true
  },
  {
    id: 'top-campaigns',
    name: 'Top Campaigns',
    description: 'Best performing campaigns',
    active: true,
    enabled: true
  },
  {
    id: 'conversion-funnel',
    name: 'Conversion Funnel',
    description: 'Lead conversion stages',
    active: true,
    enabled: true
  },
  {
    id: 'lead-sources',
    name: 'Lead Sources',
    description: 'Where leads come from',
    active: true,
    enabled: true
  },
  {
    id: 'activity-feed',
    name: 'Activity Feed',
    description: 'Recent system activities',
    active: true,
    enabled: true
  },
  {
    id: 'performance-heatmap',
    name: 'Performance Heatmap',
    description: 'Time-based performance visualization',
    active: true,
    enabled: true
  }
])

const dashboardSettings = reactive({
  refreshInterval: 300,
  defaultDateRange: '30d',
  autoRefresh: true
})

// Auto-refresh timer
let refreshTimer: NodeJS.Timeout | null = null

// Computed properties
const formatValue = (value: number, format: string): string => {
  switch (format) {
    case 'currency':
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(value)
    case 'percentage':
      return `${value}%`
    case 'decimal':
      return `${value}x`
    case 'number':
    default:
      return new Intl.NumberFormat('en-US').format(value)
  }
}

const getChangeClass = (change: number): string => {
  return change >= 0 ? 'text-success' : 'text-danger'
}

const getChangeIcon = (change: number): string => {
  return change >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'
}

const formatTime = (timestamp: Date): string => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

// Methods
const selectDateRange = (range: typeof dateRanges[0]) => {
  selectedDateRange.value = range
  refreshDashboard()
}

const refreshDashboard = async () => {
  loading.value = true
  
  try {
    // Simulate API calls
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update charts
    await nextTick()
    updateCharts()
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Dashboard Updated',
      message: 'Analytics data has been refreshed'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Update Failed',
      message: 'Failed to refresh dashboard data'
    })
  } finally {
    loading.value = false
  }
}

const updateCharts = () => {
  updateRevenueChart()
  updateFunnelChart()
  updateLeadSourceChart()
  updateHeatmapChart()
}

const updateRevenueChart = () => {
  if (!revenueChart.value) return

  const ctx = revenueChart.value.getContext('2d')
  if (!ctx) return

  if (revenueChartInstance) {
    revenueChartInstance.destroy()
  }

  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const data = [12000, 19000, 15000, 25000, 22000, 30000, 28000, 35000, 32000, 40000, 38000, 45000]

  revenueChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Revenue',
        data,
        borderColor: '#007bff',
        backgroundColor: 'rgba(0, 123, 255, 0.1)',
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => '$' + (value as number).toLocaleString()
          }
        }
      }
    }
  })
}

const updateFunnelChart = () => {
  if (!funnelChart.value) return

  const ctx = funnelChart.value.getContext('2d')
  if (!ctx) return

  if (funnelChartInstance) {
    funnelChartInstance.destroy()
  }

  funnelChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Visitors', 'Leads', 'Qualified', 'Customers'],
      datasets: [{
        data: [10000, 2500, 850, 245],
        backgroundColor: ['#007bff', '#28a745', '#ffc107', '#dc3545']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: {
          display: false
        }
      }
    }
  })
}

const updateLeadSourceChart = () => {
  if (!leadSourceChart.value) return

  const ctx = leadSourceChart.value.getContext('2d')
  if (!ctx) return

  if (leadSourceChartInstance) {
    leadSourceChartInstance.destroy()
  }

  leadSourceChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Facebook Ads', 'Google Ads', 'Organic', 'Email', 'Direct'],
      datasets: [{
        data: [35, 25, 20, 12, 8],
        backgroundColor: ['#3b5998', '#4285f4', '#28a745', '#ffc107', '#6c757d']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  })
}

const updateHeatmapChart = () => {
  if (!heatmapChart.value) return

  const ctx = heatmapChart.value.getContext('2d')
  if (!ctx) return

  if (heatmapChartInstance) {
    heatmapChartInstance.destroy()
  }

  // Simple heatmap simulation with bar chart
  const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)
  const data = Array.from({ length: 24 }, () => Math.floor(Math.random() * 100))

  heatmapChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: hours,
      datasets: [{
        label: 'Activity',
        data,
        backgroundColor: data.map(value => {
          const intensity = value / 100
          return `rgba(0, 123, 255, ${intensity})`
        })
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        x: {
          display: true
        },
        y: {
          display: false
        }
      }
    }
  })
}

const toggleWidget = (widget: typeof availableWidgets.value[0]) => {
  widget.active = !widget.active
}

const saveDashboardSettings = () => {
  // Save settings to localStorage or API
  localStorage.setItem('dashboardSettings', JSON.stringify(dashboardSettings))
  
  // Update auto-refresh timer
  setupAutoRefresh()
  
  showCustomizeModal.value = false
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Settings Saved',
    message: 'Dashboard settings have been updated'
  })
}

const setupAutoRefresh = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }

  if (dashboardSettings.autoRefresh && dashboardSettings.refreshInterval > 0) {
    refreshTimer = setInterval(() => {
      refreshDashboard()
    }, dashboardSettings.refreshInterval * 1000)
  }
}

// Lifecycle hooks
onMounted(async () => {
  // Load saved settings
  const savedSettings = localStorage.getItem('dashboardSettings')
  if (savedSettings) {
    Object.assign(dashboardSettings, JSON.parse(savedSettings))
  }

  // Initial data load
  await refreshDashboard()
  
  // Setup auto-refresh
  setupAutoRefresh()
})

onUnmounted(() => {
  // Cleanup chart instances
  if (revenueChartInstance) revenueChartInstance.destroy()
  if (funnelChartInstance) funnelChartInstance.destroy()
  if (leadSourceChartInstance) leadSourceChartInstance.destroy()
  if (heatmapChartInstance) heatmapChartInstance.destroy()

  // Clear auto-refresh timer
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
})
</script>

<style scoped>
.advanced-dashboard {
  padding: 1.5rem;
}

.kpi-card {
  border: none;
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
  transition: all 0.15s ease-in-out;
}

.kpi-card:hover {
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.kpi-icon {
  width: 48px;
  height: 48px;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.25rem;
}

.kpi-value {
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1;
  margin-bottom: 0.25rem;
}

.kpi-label {
  font-size: 0.875rem;
  color: #6c757d;
  margin-bottom: 0.25rem;
}

.kpi-change {
  font-size: 0.75rem;
  font-weight: 600;
}

.widget-card {
  border: none;
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
}

.campaign-item {
  padding: 0.75rem;
  border-radius: 0.5rem;
  transition: background-color 0.15s ease-in-out;
}

.campaign-item:hover {
  background-color: #f8f9fa;
}

.campaign-avatar img {
  width: 40px;
  height: 40px;
  object-fit: cover;
}

.activity-item {
  padding: 0.5rem 0;
  border-bottom: 1px solid #f8f9fa;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #f8f9fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
}

.widget-option.disabled {
  opacity: 0.6;
  pointer-events: none;
}

.heatmap-container {
  position: relative;
  height: 200px;
}

@media (max-width: 768px) {
  .advanced-dashboard {
    padding: 1rem;
  }
  
  .dashboard-header .col-md-6:last-child {
    text-align: left !important;
    margin-top: 1rem;
  }
  
  .btn-group {
    margin-bottom: 0.5rem;
  }
}
</style>



<template>
  <div class="analytics-dashboard container-xxl flex-grow-1 container-p-y">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="fw-bold py-1 mb-1">Analytics Dashboard</h4>
        <p class="text-muted mb-0">Real-time insights and performance metrics</p>
      </div>
      <div class="d-flex gap-2">
        <div class="dropdown">
          <button class="btn btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
            <i class="ti tabler-filter me-1"></i>{{ selectedTimeRange.label }}
          </button>
          <ul class="dropdown-menu">
            <li v-for="range in timeRanges" :key="range.value">
              <a class="dropdown-item" href="javascript:void(0)" @click.prevent="selectTimeRange(range)">{{ range.label }}</a>
            </li>
          </ul>
        </div>
        <button class="btn btn-outline-primary" @click="refreshDashboard">
          <i class="ti tabler-refresh me-1" :class="{ 'spinner-border spinner-border-sm': loading.refresh }"></i>Refresh
        </button>
        <button class="btn btn-primary" @click="showCustomizeModal = true">
          <i class="ti tabler-settings me-1"></i>Customize
        </button>
      </div>
    </div>

    <!-- Key Metrics Row -->
    <div class="row g-4 mb-4">
      <div class="col-sm-6 col-xl-3" v-for="metric in keyMetrics" :key="metric.id">
        <div class="card metric-card">
          <div class="card-body">
            <div class="d-flex align-items-start justify-content-between">
              <div class="content-left">
                <span class="fw-medium d-block mb-1 metric-label">{{ metric.label }}</span>
                <div class="d-flex align-items-baseline mt-1">
                  <h4 class="mb-0 me-2 metric-value">{{ formatMetricValue(metric.value, metric.format) }}</h4>
                  <small :class="getTrendClass(metric.trend)">
                    <i :class="getTrendIcon(metric.trend)"></i>
                    {{ Math.abs(metric.trendPercentage) }}%
                  </small>
                </div>
                <small class="text-muted">vs last period</small>
              </div>
              <div class="avatar">
                <div class="avatar-initial rounded" :class="`bg-label-${metric.color}`">
                  <i :class="`ti ${metric.icon} text-${metric.color}`"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="row mb-4">
      <div class="col-lg-8">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="card-title mb-0">Performance Overview</h5>
            <div class="card-actions">
              <div class="btn-group" role="group">
                <input type="radio" class="btn-check" name="chartMetric" id="revenue" value="revenue" v-model="selectedChartMetric">
                <label class="btn btn-outline-primary btn-sm" for="revenue">Revenue</label>
                <input type="radio" class="btn-check" name="chartMetric" id="leads" value="leads" v-model="selectedChartMetric">
                <label class="btn btn-outline-primary btn-sm" for="leads">Leads</label>
                <input type="radio" class="btn-check" name="chartMetric" id="campaigns" value="campaigns" v-model="selectedChartMetric">
                <label class="btn btn-outline-primary btn-sm" for="campaigns">Campaigns</label>
              </div>
            </div>
          </div>
          <div class="card-body">
            <canvas ref="performanceChart" height="300"></canvas>
          </div>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Traffic Sources</h5>
          </div>
          <div class="card-body">
            <canvas ref="trafficChart" height="300"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- Top Campaigns -->
    <div class="row mb-4">
      <div class="col-lg-6">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="card-title mb-0">Top Campaigns</h5>
            <button class="btn btn-sm btn-outline-primary" @click="viewAllCampaigns">
              <i class="ti tabler-external-link me-1"></i>View All
            </button>
          </div>
          <div class="card-datatable table-responsive">
            <table class="table table-hover border-top">
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Impressions</th>
                  <th>Clicks</th>
                  <th>CTR</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="campaign in topCampaigns" :key="campaign.id">
                  <td>
                    <div class="d-flex align-items-center">
                      <span class="badge rounded-pill me-2" :class="`bg-label-${getCampaignStatusColor(campaign.status)}`">
                        <i class="ti" :class="getCampaignStatusIcon(campaign.status)"></i>
                      </span>
                      <div>{{ campaign.name }}</div>
                    </div>
                  </td>
                  <td>{{ formatNumber(campaign.impressions) }}</td>
                  <td>{{ formatNumber(campaign.clicks) }}</td>
                  <td>
                    <span class="badge rounded-pill" :class="getCTRBadgeClass(campaign.ctr)">
                      {{ formatPercentage(campaign.ctr) }}
                    </span>
                  </td>
                  <td class="fw-bold text-success">{{ formatCurrency(campaign.revenue) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div class="col-lg-6">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="card-title mb-0">Recent Leads</h5>
            <button class="btn btn-sm btn-outline-primary" @click="viewAllLeads">
              <i class="ti tabler-external-link me-1"></i>View All
            </button>
          </div>
          <div class="card-body p-0">
            <ul class="list-group list-group-flush">
              <li v-for="lead in recentLeads" :key="lead.id" class="list-group-item list-group-item-action p-4">
                <div class="d-flex align-items-center gap-3">
                  <div class="avatar">
                    <span class="avatar-initial rounded-circle" :class="`bg-label-${getAvatarColor(lead.name)}`">
                      {{ getInitials(lead.name) }}
                    </span>
                  </div>
                  <div class="flex-grow-1">
                    <div class="d-flex justify-content-between align-items-center">
                      <div>
                        <h6 class="mb-0 fw-semibold">{{ lead.name }}</h6>
                        <small class="text-muted">{{ lead.email }}</small>
                      </div>
                      <div class="text-end">
                        <span class="badge rounded-pill" :class="getLeadStatusBadgeClass(lead.status)">
                          {{ lead.status }}
                        </span>
                        <div class="text-muted small">{{ formatTimeAgo(lead.createdAt) }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- AI Insights -->
    <div class="row mb-4">
      <div class="col-lg-8">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="card-title mb-0">AI Insights</h5>
            <div class="dropdown">
              <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                <i class="ti tabler-filter me-1"></i>Filter
              </button>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item" href="javascript:void(0)">All Insights</a></li>
                <li><a class="dropdown-item" href="javascript:void(0)">Trends</a></li>
                <li><a class="dropdown-item" href="javascript:void(0)">Anomalies</a></li>
                <li><a class="dropdown-item" href="javascript:void(0)">Recommendations</a></li>
              </ul>
            </div>
          </div>
          <div class="card-body p-0">
            <ul class="list-group list-group-flush">
              <li v-for="insight in insights" :key="insight.id" class="list-group-item list-group-item-action p-4">
                <div class="d-flex gap-3">
                  <div class="flex-shrink-0">
                    <div class="avatar avatar-sm">
                      <span class="avatar-initial rounded" :class="`bg-label-${getInsightColor(insight.impact)}`">
                        <i class="ti" :class="getInsightIcon(insight.type)"></i>
                      </span>
                    </div>
                  </div>
                  <div class="flex-grow-1">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                      <h6 class="mb-0 fw-semibold">{{ insight.title }}</h6>
                      <div>
                        <span class="badge rounded-pill" :class="`bg-label-${getInsightColor(insight.impact)}`">{{ insight.impact }}</span>
                        <button class="btn btn-sm btn-icon" @click="dismissInsight(insight.id)">
                          <i class="ti tabler-x"></i>
                        </button>
                      </div>
                    </div>
                    <p class="mb-2">{{ insight.description }}</p>
                    <div class="d-flex justify-content-between align-items-center">
                      <small class="text-muted">{{ formatTimeAgo(insight.timestamp) }}</small>
                      <button class="btn btn-sm btn-link" @click="viewInsightDetails(insight)">
                        View Details <i class="ti tabler-chevron-right ms-1"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h5 class="mb-0">System Alerts</h5>
          </div>
          <div class="card-body">
            <div class="col-lg-4">
              <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center">
                  <h5 class="card-title mb-0">Alerts</h5>
                  <span class="badge rounded-pill bg-danger">{{ alerts.length }}</span>
                </div>
                <div class="card-body p-0">
                  <ul class="list-group list-group-flush">
                    <li v-for="alert in alerts" :key="alert.id" class="list-group-item list-group-item-action p-4">
                      <div class="d-flex gap-3">
                        <div class="flex-shrink-0">
                          <div class="avatar avatar-sm">
                            <span class="avatar-initial rounded" :class="`bg-label-${getAlertColor(alert.severity)}`">
                              <i class="ti" :class="getAlertIcon(alert.type)"></i>
                            </span>
                          </div>
                        </div>
                        <div class="flex-grow-1">
                          <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="mb-0 fw-semibold">{{ alert.title }}</h6>
                            <span class="badge rounded-pill" :class="`bg-label-${getAlertColor(alert.severity)}`">{{ alert.severity }}</span>
                          </div>
                          <p class="mb-2">{{ alert.message }}</p>
                          <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted">{{ formatTimeAgo(alert.timestamp) }}</small>
                            <button class="btn btn-sm btn-outline-secondary" @click="resolveAlert(alert.id)">
                              <i class="ti tabler-check me-1"></i>Resolve
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                    <li v-if="alerts.length === 0" class="list-group-item text-center p-4">
                      <div class="avatar avatar-lg mx-auto mb-3">
                        <span class="avatar-initial rounded-circle bg-label-success">
                          <i class="ti tabler-check fs-3"></i>
                        </span>
                      </div>
                      <p class="mb-0">No active alerts</p>
                    </li>
                  </ul>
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
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useAnalytics } from '@/services/analyticsService'
import { useAnalyticsCollector } from '@/services/analyticsCollectorService'

Chart.register(...registerables)

// Composables
const { analyticsService, formatCurrency, formatPercentage, formatNumber } = useAnalytics()
const { analyticsCollector } = useAnalyticsCollector()

// Reactive data
const loading = ref({
  refresh: false,
  insights: false
})

const selectedTimeRange = ref({ value: '30d', label: 'Last 30 days' })
const selectedChartMetric = ref('revenue')
const showCustomizeModal = ref(false)

// Time range options
const timeRanges = ref([
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 3 months' },
  { value: '180d', label: 'Last 6 months' },
  { value: '1y', label: 'Last year' }
])

// Key metrics
const keyMetrics = ref([
  {
    id: 'revenue',
    label: 'Total Revenue',
    value: 125000,
    format: 'currency',
    trend: 'up',
    trendPercentage: 12.5,
    icon: 'fas fa-dollar-sign',
    color: 'success',
    type: 'revenue'
  },
  {
    id: 'leads',
    label: 'New Leads',
    value: 1250,
    format: 'number',
    trend: 'up',
    trendPercentage: 8.3,
    icon: 'fas fa-users',
    color: 'primary',
    type: 'leads'
  },
  {
    id: 'campaigns',
    label: 'Active Campaigns',
    value: 45,
    format: 'number',
    trend: 'stable',
    trendPercentage: 0,
    icon: 'fas fa-bullhorn',
    color: 'info',
    type: 'campaigns'
  },
  {
    id: 'conversion',
    label: 'Conversion Rate',
    value: 3.2,
    format: 'percentage',
    trend: 'up',
    trendPercentage: 15.2,
    icon: 'fas fa-chart-line',
    color: 'warning',
    type: 'conversion'
  }
])

// Mock data
const topCampaigns = ref([
  {
    id: '1',
    name: 'Summer Sale 2024',
    type: 'Facebook Ads',
    status: 'active',
    impressions: 125000,
    clicks: 3200,
    ctr: 2.56,
    revenue: 15000
  },
  {
    id: '2',
    name: 'Google Search Campaign',
    type: 'Google Ads',
    status: 'active',
    impressions: 98000,
    clicks: 4100,
    ctr: 4.18,
    revenue: 22000
  }
])

const recentLeads = ref([
  {
    id: '1',
    name: 'John Smith',
    email: 'john@company.com',
    company: 'Tech Corp',
    score: 85,
    createdAt: new Date(Date.now() - 3600000)
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah@startup.io',
    company: 'Startup Inc',
    score: 72,
    createdAt: new Date(Date.now() - 7200000)
  }
])

const insights = ref([
  {
    id: '1',
    type: 'trend',
    title: 'Campaign Performance Spike',
    description: 'Your Google Ads campaign is performing 25% better than usual. Consider increasing budget allocation.',
    confidence: 0.89,
    impact: 'high',
    timestamp: new Date()
  }
])

const alerts = ref([
  {
    id: '1',
    type: 'performance',
    title: 'High API Response Time',
    message: 'Analytics API response time is above normal threshold',
    severity: 'warning',
    timestamp: new Date(Date.now() - 1800000)
  }
])

// Chart references
const performanceChart = ref(null)
const trafficChart = ref(null)

let performanceChartInstance = null
let trafficChartInstance = null

// Methods
const selectTimeRange = (range: any) => {
  selectedTimeRange.value = range
  refreshDashboard()
}

const refreshDashboard = async () => {
  loading.value.refresh = true
  try {
    analyticsCollector.trackEvent('dashboard', 'interaction', 'refresh', selectedTimeRange.value.value)
    await new Promise(resolve => setTimeout(resolve, 1000))
    await nextTick()
    updateCharts()
  } catch (error) {
    console.error('Failed to refresh dashboard:', error)
  } finally {
    loading.value.refresh = false
  }
}

const refreshInsights = async () => {
  loading.value.insights = true
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    insights.value.unshift({
      id: Date.now().toString(),
      type: 'recommendation',
      title: 'Budget Optimization Opportunity',
      description: 'Reallocating 15% of budget from Campaign A to Campaign B could increase ROI by 8%.',
      confidence: 0.82,
      impact: 'medium',
      timestamp: new Date()
    })
  } catch (error) {
    console.error('Failed to refresh insights:', error)
  } finally {
    loading.value.insights = false
  }
}

const updateCharts = () => {
  createPerformanceChart()
  createTrafficChart()
}

const createPerformanceChart = () => {
  if (!performanceChart.value) return

  const ctx = performanceChart.value.getContext('2d')
  
  if (performanceChartInstance) {
    performanceChartInstance.destroy()
  }

  const getChartData = () => {
    const labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4']
    switch (selectedChartMetric.value) {
      case 'revenue':
        return {
          labels,
          datasets: [{
            label: 'Revenue',
            data: [25000, 32000, 28000, 35000],
            borderColor: '#198754',
            backgroundColor: 'rgba(25, 135, 84, 0.1)',
            tension: 0.4,
            fill: true
          }]
        }
      case 'leads':
        return {
          labels,
          datasets: [{
            label: 'Leads',
            data: [280, 350, 320, 420],
            borderColor: '#0d6efd',
            backgroundColor: 'rgba(13, 110, 253, 0.1)',
            tension: 0.4,
            fill: true
          }]
        }
      case 'campaigns':
        return {
          labels,
          datasets: [{
            label: 'Active Campaigns',
            data: [35, 42, 38, 45],
            borderColor: '#0dcaf0',
            backgroundColor: 'rgba(13, 202, 240, 0.1)',
            tension: 0.4,
            fill: true
          }]
        }
      default:
        return { labels: [], datasets: [] }
    }
  }

  performanceChartInstance = new Chart(ctx, {
    type: 'line',
    data: getChartData(),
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
            callback: function(value) {
              if (selectedChartMetric.value === 'revenue') {
                return formatCurrency(value)
              }
              return formatNumber(value)
            }
          }
        }
      }
    }
  })
}

const createTrafficChart = () => {
  if (!trafficChart.value) return

  const ctx = trafficChart.value.getContext('2d')
  
  if (trafficChartInstance) {
    trafficChartInstance.destroy()
  }

  const chartData = {
    labels: ['Google Ads', 'Facebook', 'Organic', 'Direct', 'LinkedIn'],
    datasets: [{
      data: [35, 25, 20, 15, 5],
      backgroundColor: ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#6f42c1'],
      borderWidth: 0
    }]
  }

  trafficChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: chartData,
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

// Utility methods
const formatMetricValue = (value: number, format: string) => {
  switch (format) {
    case 'currency':
      return formatCurrency(value)
    case 'percentage':
      return formatPercentage(value)
    case 'number':
      return formatNumber(value)
    default:
      return value.toString()
  }
}

const getTrendClass = (trend: string) => {
  const classes = {
    up: 'text-success',
    down: 'text-danger',
    stable: 'text-muted'
  }
  return classes[trend] || 'text-muted'
}

const getTrendIcon = (trend: number) => {
  if (trend > 0) return 'ti tabler-arrow-up'
  if (trend < 0) return 'ti tabler-arrow-down'
  return 'ti tabler-minus'
}

const getCTRBadgeClass = (ctr: number) => {
  if (ctr >= 5) return 'bg-label-success'
  if (ctr >= 2) return 'bg-label-info'
  if (ctr >= 1) return 'bg-label-warning'
  return 'bg-label-danger'
}

const getLeadStatusBadgeClass = (status: string) => {
  const statusMap: Record<string, string> = {
    'new': 'bg-label-primary',
    'contacted': 'bg-label-info',
    'qualified': 'bg-label-success',
    'proposal': 'bg-label-warning',
    'negotiation': 'bg-label-danger',
    'closed': 'bg-label-secondary'
  }
  return statusMap[status.toLowerCase()] || 'bg-label-secondary'
}

const getAvatarColor = (name: string) => {
  const colors = ['primary', 'success', 'info', 'warning', 'danger', 'secondary']
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase()
}

const getInsightIcon = (type: string) => {
  const icons = {
    trend: 'tabler-chart-line',
    anomaly: 'tabler-alert-triangle',
    recommendation: 'tabler-bulb'
  }
  return icons[type] || 'tabler-info-circle'
}

const getInsightColor = (impact: string) => {
  const colors = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  }
  return colors[impact] || 'secondary'
}

const getAlertIcon = (type: string) => {
  const icons = {
    performance: 'tabler-gauge',
    security: 'tabler-shield',
    system: 'tabler-server'
  }
  return icons[type] || 'tabler-alert-circle'
}

const getAlertColor = (severity: string) => {
  const colors = {
    info: 'info',
    warning: 'warning',
    error: 'danger',
    critical: 'danger'
  }
  return colors[severity] || 'secondary'
}

const formatTimeAgo = (date: Date) => {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  
  if (hours < 1) return 'Just now'
  if (hours === 1) return '1 hour ago'
  if (hours < 24) return `${hours} hours ago`
  
  const days = Math.floor(hours / 24)
  if (days === 1) return '1 day ago'
  return `${days} days ago`
}

const viewAllCampaigns = () => {
  analyticsCollector.trackEvent('dashboard', 'navigation', 'view_all_campaigns')
}

const viewAllLeads = () => {
  analyticsCollector.trackEvent('dashboard', 'navigation', 'view_all_leads')
}

const viewInsightDetails = (insight: any) => {
  analyticsCollector.trackEvent('dashboard', 'insight', 'view_details', insight.id)
}

const dismissInsight = (insightId: string) => {
  insights.value = insights.value.filter(i => i.id !== insightId)
  analyticsCollector.trackEvent('dashboard', 'insight', 'dismiss', insightId)
}

const resolveAlert = (alertId: string) => {
  alerts.value = alerts.value.filter(a => a.id !== alertId)
  analyticsCollector.trackEvent('dashboard', 'alert', 'resolve', alertId)
}

// Watchers
watch(selectedChartMetric, () => {
  createPerformanceChart()
})

// Lifecycle
onMounted(async () => {
  await nextTick()
  updateCharts()
})
</script>

<style scoped>
/* CoreUI-specific styles */
.analytics-dashboard {
  /* Using CoreUI container padding */
  padding: 0;
}

.metric-card {
  transition: all 0.2s ease-in-out;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--bs-box-shadow) !important;
}

.avatar-initial {
  color: var(--bs-white);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 500;
  height: 100%;
  width: 100%;
}

.card {
  transition: all 0.2s ease-in-out;
  margin-bottom: 1.5rem;
  box-shadow: var(--bs-card-box-shadow);
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: var(--bs-card-hover-box-shadow) !important;
}

.card-title {
  font-weight: 500;
  color: var(--bs-heading-color);
}

.card-header {
  background-color: transparent;
  border-bottom: 1px solid var(--bs-border-color);
  padding: 1.5rem;
}

.card-body {
  padding: 1.5rem;
}

.card-datatable {
  padding: 0;
}

.table th {
  font-weight: 600;
  color: var(--bs-table-color);
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.5px;
}

.badge {
  font-size: 0.75rem;
  font-weight: 500;
  padding: 0.35em 0.65em;
}

.badge.rounded-pill {
  padding-right: 0.65em;
  padding-left: 0.65em;
}

.btn-group .btn-check:checked + .btn {
  background-color: var(--bs-primary);
  border-color: var(--bs-primary);
  color: var(--bs-white);
}

.list-group-item-action:hover {
  background-color: var(--bs-tertiary-bg);
}

canvas {
  max-height: 300px;
}

@media (max-width: 768px) {
  .card-header {
    padding: 1rem;
  }
  
  .card-body {
    padding: 1rem;
  }
  
  .list-group-item {
    padding: 0.75rem 1rem;
  }
}
</style>



<template>
  <div class="campaign-oversight-dashboard">
    <div class="dashboard-header">
      <div class="header-content">
        <h3 class="dashboard-title">
          <i class="fas fa-megaphone"></i>
          Campaign Oversight
        </h3>
        <p class="dashboard-subtitle">Monitor and manage all advertising campaigns</p>
      </div>
      <div class="header-actions">
        <div class="time-filter">
          <select v-model="selectedPeriod" @change="loadCampaignData" class="period-select">
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
        </div>
        <button @click="refreshData" class="refresh-btn" :disabled="loading">
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
        </button>
        <button @click="exportReport" class="export-btn">
          <i class="fas fa-download"></i>
          Export
        </button>
      </div>
    </div>

    <div class="dashboard-content">
      <!-- Campaign Statistics -->
      <div class="campaign-stats">
        <div class="stat-card">
          <div class="stat-icon total-campaigns">
            <i class="fas fa-bullhorn"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ campaignStats.totalCampaigns }}</div>
            <div class="stat-label">Total Campaigns</div>
            <div class="stat-change" :class="getChangeClass(campaignStats.totalCampaignsChange)">
              <i :class="getChangeIcon(campaignStats.totalCampaignsChange)"></i>
              {{ Math.abs(campaignStats.totalCampaignsChange) }}%
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon active-campaigns">
            <i class="fas fa-play-circle"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ campaignStats.activeCampaigns }}</div>
            <div class="stat-label">Active Campaigns</div>
            <div class="stat-change" :class="getChangeClass(campaignStats.activeCampaignsChange)">
              <i :class="getChangeIcon(campaignStats.activeCampaignsChange)"></i>
              {{ Math.abs(campaignStats.activeCampaignsChange) }}%
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon total-spend">
            <i class="fas fa-dollar-sign"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">${{ formatNumber(campaignStats.totalSpend) }}</div>
            <div class="stat-label">Total Spend</div>
            <div class="stat-change" :class="getChangeClass(campaignStats.totalSpendChange)">
              <i :class="getChangeIcon(campaignStats.totalSpendChange)"></i>
              {{ Math.abs(campaignStats.totalSpendChange) }}%
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon avg-roas">
            <i class="fas fa-chart-line"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ campaignStats.avgROAS }}x</div>
            <div class="stat-label">Average ROAS</div>
            <div class="stat-change" :class="getChangeClass(campaignStats.avgROASChange)">
              <i :class="getChangeIcon(campaignStats.avgROASChange)"></i>
              {{ Math.abs(campaignStats.avgROASChange) }}%
            </div>
          </div>
        </div>
      </div>

      <!-- Campaign Performance Chart -->
      <div class="performance-chart">
        <div class="chart-header">
          <h4 class="chart-title">Campaign Performance Trends</h4>
          <div class="chart-filters">
            <button 
              v-for="metric in performanceMetrics" 
              :key="metric.key"
              @click="selectedMetric = metric.key"
              class="metric-btn"
              :class="{ active: selectedMetric === metric.key }"
            >
              {{ metric.label }}
            </button>
          </div>
        </div>
        <div class="chart-container">
          <canvas ref="performanceChart" class="chart-canvas"></canvas>
        </div>
      </div>

      <!-- Platform Distribution -->
      <div class="platform-distribution">
        <h4 class="section-title">Campaign Distribution by Platform</h4>
        <div class="platform-stats">
          <div v-for="platform in platformData" :key="platform.name" class="platform-item">
            <div class="platform-info">
              <div class="platform-icon" :class="platform.name.toLowerCase()">
                <i :class="getPlatformIcon(platform.name)"></i>
              </div>
              <div class="platform-details">
                <div class="platform-name">{{ platform.name }}</div>
                <div class="platform-campaigns">{{ platform.campaigns }} campaigns</div>
              </div>
            </div>
            <div class="platform-metrics">
              <div class="platform-spend">${{ formatNumber(platform.spend) }}</div>
              <div class="platform-performance" :class="getPerformanceClass(platform.performance)">
                {{ platform.performance }}% performance
              </div>
            </div>
            <div class="platform-progress">
              <div class="progress-bar">
                <div 
                  class="progress-fill" 
                  :style="{ width: `${(platform.spend / maxPlatformSpend) * 100}%` }"
                  :class="platform.name.toLowerCase()"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Campaign Activities -->
      <div class="recent-activities">
        <div class="activities-header">
          <h4 class="section-title">Recent Campaign Activities</h4>
          <div class="activity-filters">
            <select v-model="selectedActivityType" @change="filterActivities" class="activity-filter">
              <option value="">All Activities</option>
              <option value="created">Campaign Created</option>
              <option value="launched">Campaign Launched</option>
              <option value="paused">Campaign Paused</option>
              <option value="optimized">Campaign Optimized</option>
              <option value="completed">Campaign Completed</option>
            </select>
          </div>
        </div>
        <div class="activities-list">
          <div v-for="activity in filteredActivities" :key="activity.id" class="activity-item">
            <div class="activity-icon" :class="activity.type">
              <i :class="getActivityIcon(activity.type)"></i>
            </div>
            <div class="activity-content">
              <div class="activity-text">{{ activity.description }}</div>
              <div class="activity-meta">
                <span class="activity-user">by {{ activity.user }}</span>
                <span class="activity-time">{{ formatTime(activity.timestamp) }}</span>
              </div>
            </div>
            <div class="activity-actions">
              <button @click="viewCampaign(activity.campaignId)" class="view-btn" title="View Campaign">
                <i class="fas fa-eye"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Performing Campaigns -->
      <div class="top-campaigns">
        <div class="campaigns-header">
          <h4 class="section-title">Top Performing Campaigns</h4>
          <div class="sort-options">
            <select v-model="sortBy" @change="sortCampaigns" class="sort-select">
              <option value="roas">Sort by ROAS</option>
              <option value="spend">Sort by Spend</option>
              <option value="conversions">Sort by Conversions</option>
              <option value="ctr">Sort by CTR</option>
            </select>
          </div>
        </div>
        <div class="campaigns-table">
          <div class="table-header">
            <div class="header-cell campaign-name">Campaign</div>
            <div class="header-cell platform">Platform</div>
            <div class="header-cell spend">Spend</div>
            <div class="header-cell roas">ROAS</div>
            <div class="header-cell status">Status</div>
            <div class="header-cell actions">Actions</div>
          </div>
          <div class="table-body">
            <div v-for="campaign in topCampaigns" :key="campaign.id" class="table-row">
              <div class="table-cell campaign-name">
                <div class="campaign-info">
                  <div class="campaign-title">{{ campaign.name }}</div>
                  <div class="campaign-agency">{{ campaign.agency }}</div>
                </div>
              </div>
              <div class="table-cell platform">
                <div class="platform-badge" :class="campaign.platform.toLowerCase()">
                  <i :class="getPlatformIcon(campaign.platform)"></i>
                  {{ campaign.platform }}
                </div>
              </div>
              <div class="table-cell spend">
                <div class="spend-amount">${{ formatNumber(campaign.spend) }}</div>
                <div class="spend-change" :class="getChangeClass(campaign.spendChange)">
                  <i :class="getChangeIcon(campaign.spendChange)"></i>
                  {{ Math.abs(campaign.spendChange) }}%
                </div>
              </div>
              <div class="table-cell roas">
                <div class="roas-value" :class="getROASClass(campaign.roas)">{{ campaign.roas }}x</div>
              </div>
              <div class="table-cell status">
                <span class="status-badge" :class="campaign.status">
                  {{ formatStatus(campaign.status) }}
                </span>
              </div>
              <div class="table-cell actions">
                <div class="action-buttons">
                  <button @click="viewCampaign(campaign.id)" class="action-btn view" title="View Details">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button @click="editCampaign(campaign.id)" class="action-btn edit" title="Edit Campaign">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button @click="pauseCampaign(campaign.id)" class="action-btn pause" title="Pause Campaign">
                    <i class="fas fa-pause"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Campaign Alerts -->
      <div class="campaign-alerts">
        <h4 class="section-title">Campaign Alerts</h4>
        <div class="alerts-list">
          <div v-for="alert in campaignAlerts" :key="alert.id" class="alert-item" :class="alert.severity">
            <div class="alert-icon">
              <i :class="getAlertIcon(alert.severity)"></i>
            </div>
            <div class="alert-content">
              <div class="alert-title">{{ alert.title }}</div>
              <div class="alert-message">{{ alert.message }}</div>
              <div class="alert-time">{{ formatTime(alert.timestamp) }}</div>
            </div>
            <div class="alert-actions">
              <button @click="resolveAlert(alert.id)" class="resolve-btn">
                <i class="fas fa-check"></i>
              </button>
              <button @click="dismissAlert(alert.id)" class="dismiss-btn">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

interface CampaignStats {
  totalCampaigns: number
  totalCampaignsChange: number
  activeCampaigns: number
  activeCampaignsChange: number
  totalSpend: number
  totalSpendChange: number
  avgROAS: number
  avgROASChange: number
}

interface PlatformData {
  name: string
  campaigns: number
  spend: number
  performance: number
}

interface Activity {
  id: string
  type: 'created' | 'launched' | 'paused' | 'optimized' | 'completed'
  description: string
  user: string
  campaignId: string
  timestamp: Date
}

interface Campaign {
  id: string
  name: string
  agency: string
  platform: string
  spend: number
  spendChange: number
  roas: number
  status: 'active' | 'paused' | 'completed' | 'draft'
}

interface Alert {
  id: string
  severity: 'high' | 'medium' | 'low'
  title: string
  message: string
  timestamp: Date
}

const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const selectedPeriod = ref('7d')
const selectedMetric = ref('spend')
const selectedActivityType = ref('')
const sortBy = ref('roas')
const performanceChart = ref<HTMLCanvasElement>()

const performanceMetrics = [
  { key: 'spend', label: 'Spend' },
  { key: 'roas', label: 'ROAS' },
  { key: 'conversions', label: 'Conversions' },
  { key: 'ctr', label: 'CTR' }
]

const campaignStats = reactive<CampaignStats>({
  totalCampaigns: 1247,
  totalCampaignsChange: 8.2,
  activeCampaigns: 892,
  activeCampaignsChange: 12.5,
  totalSpend: 2847392,
  totalSpendChange: 15.7,
  avgROAS: 3.2,
  avgROASChange: 5.3
})

const platformData = ref<PlatformData[]>([
  { name: 'Facebook', campaigns: 456, spend: 1247892, performance: 87 },
  { name: 'Google', campaigns: 342, spend: 892456, performance: 92 },
  { name: 'TikTok', campaigns: 234, spend: 456789, performance: 78 },
  { name: 'Snapchat', campaigns: 156, spend: 234567, performance: 83 },
  { name: 'Twitter', campaigns: 89, spend: 123456, performance: 75 }
])

const activities = ref<Activity[]>([
  {
    id: '1',
    type: 'created',
    description: 'New campaign "Summer Sale 2024" created for Fashion Brand',
    user: 'Sarah Johnson',
    campaignId: 'camp_001',
    timestamp: new Date(Date.now() - 1000 * 60 * 15)
  },
  {
    id: '2',
    type: 'launched',
    description: 'Campaign "Black Friday Deals" launched on Facebook',
    user: 'Mike Wilson',
    campaignId: 'camp_002',
    timestamp: new Date(Date.now() - 1000 * 60 * 45)
  },
  {
    id: '3',
    type: 'optimized',
    description: 'Campaign "Holiday Collection" optimized for better performance',
    user: 'Emily Davis',
    campaignId: 'camp_003',
    timestamp: new Date(Date.now() - 1000 * 60 * 120)
  },
  {
    id: '4',
    type: 'paused',
    description: 'Campaign "Spring Collection" paused due to budget constraints',
    user: 'John Smith',
    campaignId: 'camp_004',
    timestamp: new Date(Date.now() - 1000 * 60 * 180)
  }
])

const topCampaigns = ref<Campaign[]>([
  {
    id: '1',
    name: 'Holiday Sale 2024',
    agency: 'Creative Agency',
    platform: 'Facebook',
    spend: 45678,
    spendChange: 12.5,
    roas: 4.2,
    status: 'active'
  },
  {
    id: '2',
    name: 'Black Friday Deals',
    agency: 'Marketing Pro',
    platform: 'Google',
    spend: 38945,
    spendChange: -5.2,
    roas: 3.8,
    status: 'active'
  },
  {
    id: '3',
    name: 'Summer Collection',
    agency: 'Brand Masters',
    platform: 'TikTok',
    spend: 29876,
    spendChange: 8.7,
    roas: 3.5,
    status: 'paused'
  }
])

const campaignAlerts = ref<Alert[]>([
  {
    id: '1',
    severity: 'high',
    title: 'Budget Overspend Alert',
    message: 'Campaign "Holiday Sale" has exceeded 90% of daily budget',
    timestamp: new Date(Date.now() - 1000 * 60 * 30)
  },
  {
    id: '2',
    severity: 'medium',
    title: 'Performance Drop',
    message: 'Campaign "Black Friday" ROAS dropped below 3.0x',
    timestamp: new Date(Date.now() - 1000 * 60 * 60)
  },
  {
    id: '3',
    severity: 'low',
    title: 'Campaign Approval Needed',
    message: 'New campaign "Winter Collection" requires approval',
    timestamp: new Date(Date.now() - 1000 * 60 * 120)
  }
])

// Computed properties
const maxPlatformSpend = computed(() => {
  return Math.max(...platformData.value.map(p => p.spend))
})

const filteredActivities = computed(() => {
  if (!selectedActivityType.value) return activities.value
  return activities.value.filter(activity => activity.type === selectedActivityType.value)
})

// Methods
const loadCampaignData = async () => {
  loading.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    console.log('Loading campaign data for period:', selectedPeriod.value)
  } finally {
    loading.value = false
  }
}

const refreshData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    notificationStore.addNotification({
      type: 'success',
      title: 'Data Refreshed',
      message: 'Campaign data has been updated successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Refresh Failed',
      message: 'Failed to refresh campaign data'
    })
  } finally {
    loading.value = false
  }
}

const exportReport = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Export Started',
    message: 'Campaign report is being prepared'
  })
}

const filterActivities = () => {
  // Filter logic is handled by computed property
}

const sortCampaigns = () => {
  // Sort campaigns based on selected criteria
  console.log('Sorting campaigns by:', sortBy.value)
}

const viewCampaign = (campaignId: string) => {
  console.log('Viewing campaign:', campaignId)
}

const editCampaign = (campaignId: string) => {
  console.log('Editing campaign:', campaignId)
}

const pauseCampaign = (campaignId: string) => {
  console.log('Pausing campaign:', campaignId)
  notificationStore.addNotification({
    type: 'success',
    title: 'Campaign Paused',
    message: 'Campaign has been paused successfully'
  })
}

const resolveAlert = (alertId: string) => {
  const index = campaignAlerts.value.findIndex(alert => alert.id === alertId)
  if (index > -1) {
    campaignAlerts.value.splice(index, 1)
    notificationStore.addNotification({
      type: 'success',
      title: 'Alert Resolved',
      message: 'Alert has been marked as resolved'
    })
  }
}

const dismissAlert = (alertId: string) => {
  const index = campaignAlerts.value.findIndex(alert => alert.id === alertId)
  if (index > -1) {
    campaignAlerts.value.splice(index, 1)
  }
}

// Utility functions
const getChangeClass = (change: number) => {
  if (change > 0) return 'positive'
  if (change < 0) return 'negative'
  return 'neutral'
}

const getChangeIcon = (change: number) => {
  if (change > 0) return 'fas fa-arrow-up'
  if (change < 0) return 'fas fa-arrow-down'
  return 'fas fa-minus'
}

const getPerformanceClass = (performance: number) => {
  if (performance >= 90) return 'excellent'
  if (performance >= 80) return 'good'
  if (performance >= 70) return 'average'
  return 'poor'
}

const getROASClass = (roas: number) => {
  if (roas >= 4) return 'excellent'
  if (roas >= 3) return 'good'
  if (roas >= 2) return 'average'
  return 'poor'
}

const getPlatformIcon = (platform: string) => {
  const icons = {
    Facebook: 'fab fa-facebook',
    Google: 'fab fa-google',
    TikTok: 'fab fa-tiktok',
    Snapchat: 'fab fa-snapchat',
    Twitter: 'fab fa-twitter'
  }
  return icons[platform as keyof typeof icons] || 'fas fa-globe'
}

const getActivityIcon = (type: string) => {
  const icons = {
    created: 'fas fa-plus-circle',
    launched: 'fas fa-rocket',
    paused: 'fas fa-pause-circle',
    optimized: 'fas fa-cogs',
    completed: 'fas fa-check-circle'
  }
  return icons[type as keyof typeof icons] || 'fas fa-info-circle'
}

const getAlertIcon = (severity: string) => {
  const icons = {
    high: 'fas fa-exclamation-triangle',
    medium: 'fas fa-exclamation-circle',
    low: 'fas fa-info-circle'
  }
  return icons[severity as keyof typeof icons] || 'fas fa-bell'
}

const formatNumber = (num: number) => {
  return new Intl.NumberFormat().format(num)
}

const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatTime = (timestamp: Date) => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  
  if (minutes < 60) {
    return `${minutes}m ago`
  } else if (hours < 24) {
    return `${hours}h ago`
  } else {
    return timestamp.toLocaleDateString()
  }
}

const initializeChart = () => {
  // Chart initialization would go here
  console.log('Initializing performance chart')
}

// Lifecycle
onMounted(async () => {
  await loadCampaignData()
  await nextTick()
  initializeChart()
})
</script>

<style scoped>
.campaign-oversight-dashboard {
  @apply bg-white rounded-lg shadow-sm border border-gray-200;
}

.dashboard-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.dashboard-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2;
}

.dashboard-subtitle {
  @apply text-sm text-gray-600 mt-1;
}

.header-actions {
  @apply flex items-center gap-3;
}

.period-select {
  @apply px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.refresh-btn, .export-btn {
  @apply px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2;
}

.refresh-btn:disabled {
  @apply opacity-50 cursor-not-allowed;
}

.dashboard-content {
  @apply p-6 space-y-6;
}

.campaign-stats {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4;
}

.stat-card {
  @apply bg-gray-50 rounded-lg p-4 flex items-center gap-3;
}

.stat-icon {
  @apply w-12 h-12 rounded-lg flex items-center justify-center text-white;
}

.stat-icon.total-campaigns {
  @apply bg-blue-500;
}

.stat-icon.active-campaigns {
  @apply bg-green-500;
}

.stat-icon.total-spend {
  @apply bg-purple-500;
}

.stat-icon.avg-roas {
  @apply bg-orange-500;
}

.stat-content {
  @apply flex-1;
}

.stat-value {
  @apply text-2xl font-bold text-gray-900;
}

.stat-label {
  @apply text-sm text-gray-600;
}

.stat-change {
  @apply text-xs font-medium flex items-center gap-1 mt-1;
}

.stat-change.positive {
  @apply text-green-600;
}

.stat-change.negative {
  @apply text-red-600;
}

.stat-change.neutral {
  @apply text-gray-600;
}

.performance-chart {
  @apply bg-gray-50 rounded-lg p-4;
}

.chart-header {
  @apply flex items-center justify-between mb-4;
}

.chart-title {
  @apply text-lg font-semibold text-gray-900;
}

.chart-filters {
  @apply flex items-center gap-2;
}

.metric-btn {
  @apply px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.metric-btn.active {
  @apply bg-blue-500 text-white border-blue-500;
}

.chart-container {
  @apply h-64;
}

.chart-canvas {
  @apply w-full h-full;
}

.section-title {
  @apply text-lg font-semibold text-gray-900 mb-4;
}

.platform-distribution {
  @apply bg-gray-50 rounded-lg p-4;
}

.platform-stats {
  @apply space-y-3;
}

.platform-item {
  @apply flex items-center gap-4 p-3 bg-white rounded-lg;
}

.platform-info {
  @apply flex items-center gap-3 flex-1;
}

.platform-icon {
  @apply w-10 h-10 rounded-lg flex items-center justify-center text-white;
}

.platform-icon.facebook {
  @apply bg-blue-600;
}

.platform-icon.google {
  @apply bg-red-500;
}

.platform-icon.tiktok {
  @apply bg-black;
}

.platform-icon.snapchat {
  @apply bg-yellow-400;
}

.platform-icon.twitter {
  @apply bg-blue-400;
}

.platform-details {
  @apply flex flex-col;
}

.platform-name {
  @apply font-medium text-gray-900;
}

.platform-campaigns {
  @apply text-sm text-gray-600;
}

.platform-metrics {
  @apply text-right;
}

.platform-spend {
  @apply font-semibold text-gray-900;
}

.platform-performance {
  @apply text-sm;
}

.platform-performance.excellent {
  @apply text-green-600;
}

.platform-performance.good {
  @apply text-blue-600;
}

.platform-performance.average {
  @apply text-yellow-600;
}

.platform-performance.poor {
  @apply text-red-600;
}

.platform-progress {
  @apply w-24;
}

.progress-bar {
  @apply w-full h-2 bg-gray-200 rounded-full overflow-hidden;
}

.progress-fill {
  @apply h-full transition-all duration-300;
}

.progress-fill.facebook {
  @apply bg-blue-600;
}

.progress-fill.google {
  @apply bg-red-500;
}

.progress-fill.tiktok {
  @apply bg-black;
}

.progress-fill.snapchat {
  @apply bg-yellow-400;
}

.progress-fill.twitter {
  @apply bg-blue-400;
}

.recent-activities {
  @apply bg-gray-50 rounded-lg p-4;
}

.activities-header {
  @apply flex items-center justify-between mb-4;
}

.activity-filter {
  @apply px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.activities-list {
  @apply space-y-3;
}

.activity-item {
  @apply flex items-start gap-3 p-3 bg-white rounded-lg;
}

.activity-icon {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-white text-sm;
}

.activity-icon.created {
  @apply bg-blue-500;
}

.activity-icon.launched {
  @apply bg-green-500;
}

.activity-icon.paused {
  @apply bg-yellow-500;
}

.activity-icon.optimized {
  @apply bg-purple-500;
}

.activity-icon.completed {
  @apply bg-gray-500;
}

.activity-content {
  @apply flex-1;
}

.activity-text {
  @apply text-sm text-gray-900;
}

.activity-meta {
  @apply flex items-center gap-2 mt-1 text-xs text-gray-600;
}

.activity-actions {
  @apply flex items-center;
}

.view-btn {
  @apply p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors;
}

.top-campaigns {
  @apply bg-gray-50 rounded-lg p-4;
}

.campaigns-header {
  @apply flex items-center justify-between mb-4;
}

.sort-select {
  @apply px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.campaigns-table {
  @apply bg-white rounded-lg overflow-hidden;
}

.table-header {
  @apply grid grid-cols-6 gap-4 p-4 bg-gray-100 text-sm font-medium text-gray-700;
}

.table-body {
  @apply divide-y divide-gray-200;
}

.table-row {
  @apply grid grid-cols-6 gap-4 p-4 hover:bg-gray-50;
}

.table-cell {
  @apply flex items-center;
}

.campaign-info {
  @apply flex flex-col;
}

.campaign-title {
  @apply font-medium text-gray-900;
}

.campaign-agency {
  @apply text-sm text-gray-600;
}

.platform-badge {
  @apply px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1;
}

.platform-badge.facebook {
  @apply bg-blue-100 text-blue-800;
}

.platform-badge.google {
  @apply bg-red-100 text-red-800;
}

.platform-badge.tiktok {
  @apply bg-gray-100 text-gray-800;
}

.spend-amount {
  @apply font-semibold text-gray-900;
}

.spend-change {
  @apply text-xs font-medium flex items-center gap-1;
}

.roas-value {
  @apply font-semibold;
}

.roas-value.excellent {
  @apply text-green-600;
}

.roas-value.good {
  @apply text-blue-600;
}

.roas-value.average {
  @apply text-yellow-600;
}

.roas-value.poor {
  @apply text-red-600;
}

.status-badge {
  @apply px-2 py-1 rounded-full text-xs font-medium;
}

.status-badge.active {
  @apply bg-green-100 text-green-800;
}

.status-badge.paused {
  @apply bg-yellow-100 text-yellow-800;
}

.status-badge.completed {
  @apply bg-gray-100 text-gray-800;
}

.status-badge.draft {
  @apply bg-blue-100 text-blue-800;
}

.action-buttons {
  @apply flex items-center gap-1;
}

.action-btn {
  @apply p-2 rounded-lg transition-colors;
}

.action-btn.view {
  @apply text-blue-600 hover:bg-blue-100;
}

.action-btn.edit {
  @apply text-green-600 hover:bg-green-100;
}

.action-btn.pause {
  @apply text-orange-600 hover:bg-orange-100;
}

.campaign-alerts {
  @apply bg-gray-50 rounded-lg p-4;
}

.alerts-list {
  @apply space-y-3;
}

.alert-item {
  @apply flex items-start gap-3 p-4 bg-white rounded-lg border-l-4;
}

.alert-item.high {
  @apply border-red-500;
}

.alert-item.medium {
  @apply border-yellow-500;
}

.alert-item.low {
  @apply border-blue-500;
}

.alert-icon {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-white;
}

.alert-item.high .alert-icon {
  @apply bg-red-500;
}

.alert-item.medium .alert-icon {
  @apply bg-yellow-500;
}

.alert-item.low .alert-icon {
  @apply bg-blue-500;
}

.alert-content {
  @apply flex-1;
}

.alert-title {
  @apply font-medium text-gray-900;
}

.alert-message {
  @apply text-sm text-gray-600 mt-1;
}

.alert-time {
  @apply text-xs text-gray-500 mt-1;
}

.alert-actions {
  @apply flex items-center gap-2;
}

.resolve-btn {
  @apply p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors;
}

.dismiss-btn {
  @apply p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}
</style>



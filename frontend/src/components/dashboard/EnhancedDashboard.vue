<template>
  <div class="enhanced-dashboard">
    <!-- Header Section -->
    <div class="dashboard-header">
      <div class="header-content">
        <div class="welcome-section">
          <h1 class="dashboard-title">
            <span class="gradient-text">Welcome back,</span>
            <span class="user-name">{{ userStore.user?.firstName || 'User' }}</span>
          </h1>
          <p class="dashboard-subtitle">
            Here's what's happening with your campaigns today
          </p>
        </div>
        <div class="quick-actions">
          <button 
            class="action-btn primary"
            @click="createCampaign"
          >
            <i class="fas fa-plus"></i>
            New Campaign
          </button>
          <button 
            class="action-btn secondary"
            @click="analyzeWebsite"
          >
            <i class="fas fa-chart-line"></i>
            AI Analysis
          </button>
        </div>
      </div>
    </div>

    <!-- Key Metrics Cards -->
    <div class="metrics-grid">
      <MetricCard
        v-for="metric in keyMetrics"
        :key="metric.id"
        :title="metric.title"
        :value="metric.value"
        :change="metric.change"
        :trend="metric.trend"
        :icon="metric.icon"
        :color="metric.color"
        :loading="metricsLoading"
        @click="navigateToDetail(metric.route)"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="content-grid">
      <!-- Performance Chart -->
      <div class="chart-container">
        <div class="chart-header">
          <h3 class="chart-title">Performance Overview</h3>
          <div class="chart-controls">
            <select v-model="selectedTimeRange" @change="updateChartData">
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>
        <PerformanceChart
          :data="chartData"
          :loading="chartLoading"
          :height="300"
        />
      </div>

      <!-- Campaign Performance Table -->
      <div class="campaigns-container">
        <div class="campaigns-header">
          <h3 class="campaigns-title">Top Performing Campaigns</h3>
          <router-link to="/campaigns" class="view-all-link">
            View All
            <i class="fas fa-arrow-right"></i>
          </router-link>
        </div>
        <CampaignTable
          :campaigns="topCampaigns"
          :loading="campaignsLoading"
          :compact="true"
          @campaign-click="viewCampaign"
        />
      </div>

      <!-- AI Insights Panel -->
      <div class="insights-container">
        <div class="insights-header">
          <h3 class="insights-title">
            <i class="fas fa-brain"></i>
            AI Insights
          </h3>
          <button 
            class="refresh-btn"
            @click="refreshInsights"
            :disabled="insightsLoading"
          >
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': insightsLoading }"></i>
          </button>
        </div>
        <AIInsightsPanel
          :insights="aiInsights"
          :loading="insightsLoading"
          @insight-action="handleInsightAction"
        />
      </div>

      <!-- Recent Activity Feed -->
      <div class="activity-container">
        <div class="activity-header">
          <h3 class="activity-title">Recent Activity</h3>
          <div class="activity-filters">
            <button 
              v-for="filter in activityFilters"
              :key="filter.value"
              class="filter-btn"
              :class="{ active: selectedActivityFilter === filter.value }"
              @click="selectedActivityFilter = filter.value"
            >
              {{ filter.label }}
            </button>
          </div>
        </div>
        <ActivityFeed
          :activities="filteredActivities"
          :loading="activitiesLoading"
        />
      </div>
    </div>

    <!-- Quick Stats Bar -->
    <div class="quick-stats">
      <div class="stat-item">
        <span class="stat-label">Active Campaigns</span>
        <span class="stat-value">{{ quickStats.activeCampaigns }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Total Leads</span>
        <span class="stat-value">{{ quickStats.totalLeads }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Conversion Rate</span>
        <span class="stat-value">{{ quickStats.conversionRate }}%</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">ROI</span>
        <span class="stat-value">{{ quickStats.roi }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import MetricCard from './MetricCard.vue'
import PerformanceChart from './PerformanceChart.vue'
import CampaignTable from './CampaignTable.vue'
import AIInsightsPanel from './AIInsightsPanel.vue'
import ActivityFeed from './ActivityFeed.vue'

const router = useRouter()
const userStore = useAuthStore()
const notificationStore = useNotificationStore()

// Reactive data
const selectedTimeRange = ref('30d')
const selectedActivityFilter = ref('all')
const metricsLoading = ref(true)
const chartLoading = ref(true)
const campaignsLoading = ref(true)
const insightsLoading = ref(true)
const activitiesLoading = ref(true)

// Mock data - replace with actual API calls
const keyMetrics = ref([
  {
    id: 'impressions',
    title: 'Total Impressions',
    value: '2.4M',
    change: '+12.5%',
    trend: 'up',
    icon: 'fas fa-eye',
    color: 'blue',
    route: '/analytics'
  },
  {
    id: 'clicks',
    title: 'Total Clicks',
    value: '48.2K',
    change: '+8.3%',
    trend: 'up',
    icon: 'fas fa-mouse-pointer',
    color: 'green',
    route: '/analytics'
  },
  {
    id: 'conversions',
    title: 'Conversions',
    value: '1,247',
    change: '+15.7%',
    trend: 'up',
    icon: 'fas fa-chart-line',
    color: 'purple',
    route: '/analytics'
  },
  {
    id: 'cost',
    title: 'Total Spend',
    value: '$12,450',
    change: '-3.2%',
    trend: 'down',
    icon: 'fas fa-dollar-sign',
    color: 'orange',
    route: '/analytics'
  }
])

const chartData = ref({
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [
    {
      label: 'Impressions',
      data: [12000, 19000, 15000, 25000, 22000, 30000],
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)'
    },
    {
      label: 'Clicks',
      data: [800, 1200, 950, 1600, 1400, 1900],
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)'
    }
  ]
})

const topCampaigns = ref([
  {
    id: '1',
    name: 'Summer Sale Campaign',
    status: 'active',
    impressions: 125000,
    clicks: 2500,
    conversions: 85,
    spend: 1250,
    ctr: 2.0,
    cpc: 0.50,
    roas: 4.2
  },
  {
    id: '2',
    name: 'Brand Awareness Q2',
    status: 'active',
    impressions: 98000,
    clicks: 1960,
    conversions: 62,
    spend: 980,
    ctr: 2.0,
    cpc: 0.50,
    roas: 3.8
  }
])

const aiInsights = ref([
  {
    id: '1',
    type: 'optimization',
    title: 'Increase Budget for High-Performing Campaign',
    description: 'Your "Summer Sale Campaign" is performing 40% above average. Consider increasing the budget by $500.',
    confidence: 0.92,
    impact: 'high',
    action: 'increase_budget'
  },
  {
    id: '2',
    type: 'targeting',
    title: 'Refine Audience Targeting',
    description: 'Age group 25-34 shows 60% higher conversion rates. Consider focusing more budget on this segment.',
    confidence: 0.87,
    impact: 'medium',
    action: 'refine_targeting'
  }
])

const activities = ref([
  {
    id: '1',
    type: 'campaign',
    title: 'Campaign "Summer Sale" was created',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    user: 'John Doe',
    icon: 'fas fa-plus-circle',
    color: 'green'
  },
  {
    id: '2',
    type: 'optimization',
    title: 'AI optimization applied to "Brand Awareness Q2"',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
    user: 'AI System',
    icon: 'fas fa-robot',
    color: 'blue'
  }
])

const quickStats = ref({
  activeCampaigns: 12,
  totalLeads: 1247,
  conversionRate: 2.8,
  roi: 340
})

const activityFilters = [
  { label: 'All', value: 'all' },
  { label: 'Campaigns', value: 'campaign' },
  { label: 'Optimizations', value: 'optimization' },
  { label: 'Alerts', value: 'alert' }
]

// Computed properties
const filteredActivities = computed(() => {
  if (selectedActivityFilter.value === 'all') {
    return activities.value
  }
  return activities.value.filter(activity => activity.type === selectedActivityFilter.value)
})

// Methods
const createCampaign = () => {
  router.push('/campaigns/create')
}

const analyzeWebsite = () => {
  router.push('/ai/analysis')
}

const navigateToDetail = (route: string) => {
  router.push(route)
}

const viewCampaign = (campaignId: string) => {
  router.push(`/campaigns/${campaignId}`)
}

const updateChartData = async () => {
  chartLoading.value = true
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000))
  chartLoading.value = false
}

const refreshInsights = async () => {
  insightsLoading.value = true
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1500))
  insightsLoading.value = false
}

const handleInsightAction = (insight: any, action: string) => {
  notificationStore.addNotification({
    type: 'success',
    title: 'Action Applied',
    message: `Applied ${action} for insight: ${insight.title}`
  })
}

const loadDashboardData = async () => {
  try {
    // Simulate loading all dashboard data
    await Promise.all([
      new Promise(resolve => setTimeout(resolve, 800)),
      new Promise(resolve => setTimeout(resolve, 1000)),
      new Promise(resolve => setTimeout(resolve, 1200))
    ])
    
    metricsLoading.value = false
    chartLoading.value = false
    campaignsLoading.value = false
    insightsLoading.value = false
    activitiesLoading.value = false
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Error Loading Dashboard',
      message: 'Failed to load dashboard data. Please try again.'
    })
  }
}

// Lifecycle
onMounted(() => {
  loadDashboardData()
})

// Watchers
watch(selectedTimeRange, () => {
  updateChartData()
})
</script>

<style scoped>
.enhanced-dashboard {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  min-height: 100vh;
}

.dashboard-header {
  margin-bottom: 2rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 2rem;
  border-radius: 1rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.welcome-section {
  flex: 1;
}

.dashboard-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.gradient-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.user-name {
  color: #1f2937;
}

.dashboard-subtitle {
  color: #6b7280;
  font-size: 1.1rem;
  margin: 0;
}

.quick-actions {
  display: flex;
  gap: 1rem;
}

.action-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.action-btn.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.action-btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
}

.action-btn.secondary {
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
}

.action-btn.secondary:hover {
  background: #667eea;
  color: white;
  transform: translateY(-2px);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
}

.chart-container,
.campaigns-container,
.insights-container,
.activity-container {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.chart-container {
  grid-column: 1 / 2;
  grid-row: 1 / 2;
}

.campaigns-container {
  grid-column: 1 / 2;
  grid-row: 2 / 3;
}

.insights-container {
  grid-column: 2 / 3;
  grid-row: 1 / 2;
}

.activity-container {
  grid-column: 2 / 3;
  grid-row: 2 / 3;
}

.chart-header,
.campaigns-header,
.insights-header,
.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.chart-title,
.campaigns-title,
.insights-title,
.activity-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.chart-controls select {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background: white;
}

.view-all-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  transition: color 0.2s;
}

.view-all-link:hover {
  color: #4f46e5;
}

.refresh-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 0.375rem;
  transition: all 0.2s;
}

.refresh-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.activity-filters {
  display: flex;
  gap: 0.5rem;
}

.filter-btn {
  padding: 0.375rem 0.75rem;
  border: none;
  border-radius: 0.375rem;
  background: #f3f4f6;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.filter-btn.active,
.filter-btn:hover {
  background: #667eea;
  color: white;
}

.quick-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  background: white;
  padding: 1.5rem;
  border-radius: 1rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.stat-item {
  text-align: center;
  padding: 1rem;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
}

.stat-label {
  display: block;
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.5rem;
}

.stat-value {
  display: block;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
}

@media (max-width: 1024px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .chart-container,
  .campaigns-container,
  .insights-container,
  .activity-container {
    grid-column: 1 / -1;
  }
}

@media (max-width: 768px) {
  .enhanced-dashboard {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .dashboard-title {
    font-size: 2rem;
    flex-direction: column;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>



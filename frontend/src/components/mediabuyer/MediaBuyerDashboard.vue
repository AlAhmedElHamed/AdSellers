<template>
  <div class="media-buyer-dashboard" data-testid="media-buyer-dashboard">
    <!-- Loading State -->
    <div v-if="isLoading" class="loading-state" data-testid="loading-spinner">
      <div class="dashboard-skeleton" data-testid="dashboard-skeleton">
        <div class="animate-pulse space-y-4">
          <div class="h-4 bg-gray-300 rounded w-3/4"></div>
          <div class="h-4 bg-gray-300 rounded w-1/2"></div>
          <div class="h-32 bg-gray-300 rounded"></div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state" data-testid="error-message">
      <div class="bg-red-50 border border-red-200 rounded-md p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <i class="fas fa-exclamation-circle text-red-400"></i>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">Error Loading Dashboard</h3>
            <div class="mt-2 text-sm text-red-700">
              <p>{{ error }}</p>
            </div>
            <div class="mt-4">
              <button
                @click="retryLoad"
                class="bg-red-100 px-3 py-2 rounded-md text-sm font-medium text-red-800 hover:bg-red-200"
                data-testid="retry-button"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Dashboard Content -->
    <div v-else class="dashboard-content">
      <!-- Campaign Performance Metrics -->
      <div class="campaign-metrics mb-6" data-testid="campaign-metrics">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="metric-card bg-white rounded-lg shadow p-6" data-testid="total-spend">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <i class="fas fa-dollar-sign text-blue-600"></i>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">Total Spend</p>
                <p class="text-2xl font-semibold text-gray-900">${{ formatCurrency(metrics.totalSpend) }}</p>
              </div>
            </div>
          </div>

          <div class="metric-card bg-white rounded-lg shadow p-6" data-testid="total-revenue">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <i class="fas fa-chart-line text-green-600"></i>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">Total Revenue</p>
                <p class="text-2xl font-semibold text-gray-900">${{ formatCurrency(metrics.totalRevenue) }}</p>
              </div>
            </div>
          </div>

          <div class="metric-card bg-white rounded-lg shadow p-6" data-testid="roas-metric">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <i class="fas fa-percentage text-purple-600"></i>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">ROAS</p>
                <p class="text-2xl font-semibold text-gray-900">{{ metrics.roas }}x</p>
              </div>
            </div>
          </div>

          <div class="metric-card bg-white rounded-lg shadow p-6" data-testid="conversion-rate">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <i class="fas fa-target text-orange-600"></i>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">Conversion Rate</p>
                <p class="text-2xl font-semibold text-gray-900">{{ metrics.conversionRate }}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Active Campaigns Widget -->
      <div class="active-campaigns-widget mb-6" data-testid="active-campaigns-widget">
        <div class="bg-white rounded-lg shadow">
          <div class="px-6 py-4 border-b border-gray-200">
            <h3 class="text-lg font-medium text-gray-900">Active Campaigns</h3>
            <p class="text-sm text-gray-500" data-testid="campaign-count">{{ activeCampaigns.length }} campaigns running</p>
          </div>
          <div class="p-6">
            <div class="campaign-list" data-testid="campaign-list">
              <div v-for="campaign in activeCampaigns" :key="campaign.id" class="campaign-item flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <div class="flex items-center">
                  <div class="flex-shrink-0">
                    <div class="w-3 h-3 bg-green-400 rounded-full"></div>
                  </div>
                  <div class="ml-3">
                    <p class="text-sm font-medium text-gray-900">{{ campaign.name }}</p>
                    <p class="text-sm text-gray-500">{{ campaign.platform }}</p>
                  </div>
                </div>
                <div class="flex items-center space-x-2">
                  <button
                    @click="pauseCampaign(campaign.id)"
                    class="text-sm text-orange-600 hover:text-orange-800"
                    data-testid="pause-campaign-btn"
                  >
                    Pause
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Lead Tracking Widget -->
      <div class="lead-tracking-widget mb-6" data-testid="lead-tracking-widget">
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Lead Tracking</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="text-center" data-testid="total-leads">
              <p class="text-2xl font-semibold text-gray-900">{{ metrics.totalLeads }}</p>
              <p class="text-sm text-gray-500">Total Leads</p>
            </div>
            <div class="text-center" data-testid="cost-per-lead">
              <p class="text-2xl font-semibold text-gray-900">${{ metrics.costPerLead }}</p>
              <p class="text-sm text-gray-500">Cost per Lead</p>
            </div>
            <div class="text-center" data-testid="lead-quality-score">
              <p class="text-2xl font-semibold text-gray-900">{{ metrics.leadQualityScore }}/10</p>
              <p class="text-sm text-gray-500">Quality Score</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Budget Management Widget -->
      <div class="budget-management-widget mb-6" data-testid="budget-management-widget">
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-medium text-gray-900">Budget Management</h3>
            <button
              @click="showBudgetAdjustment = true"
              class="text-sm text-blue-600 hover:text-blue-800"
              data-testid="adjust-budget-btn"
            >
              Adjust Budget
            </button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="text-center" data-testid="daily-budget">
              <p class="text-2xl font-semibold text-gray-900">${{ metrics.dailyBudget }}</p>
              <p class="text-sm text-gray-500">Daily Budget</p>
            </div>
            <div class="text-center" data-testid="budget-utilization">
              <p class="text-2xl font-semibold text-gray-900">{{ metrics.budgetUtilization }}%</p>
              <p class="text-sm text-gray-500">Utilization</p>
            </div>
            <div class="text-center" data-testid="remaining-budget">
              <p class="text-2xl font-semibold text-gray-900">${{ metrics.remainingBudget }}</p>
              <p class="text-sm text-gray-500">Remaining</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Performance Charts -->
      <div class="performance-charts mb-6" data-testid="performance-charts">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="bg-white rounded-lg shadow p-6" data-testid="spend-chart">
            <h4 class="text-md font-medium text-gray-900 mb-4">Spend Trend</h4>
            <div class="h-32 bg-gray-100 rounded flex items-center justify-center">
              <p class="text-gray-500">Spend Chart</p>
            </div>
          </div>
          <div class="bg-white rounded-lg shadow p-6" data-testid="conversion-chart">
            <h4 class="text-md font-medium text-gray-900 mb-4">Conversions</h4>
            <div class="h-32 bg-gray-100 rounded flex items-center justify-center">
              <p class="text-gray-500">Conversion Chart</p>
            </div>
          </div>
          <div class="bg-white rounded-lg shadow p-6" data-testid="roas-trend-chart">
            <h4 class="text-md font-medium text-gray-900 mb-4">ROAS Trend</h4>
            <div class="h-32 bg-gray-100 rounded flex items-center justify-center">
              <p class="text-gray-500">ROAS Chart</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions mb-6" data-testid="quick-actions">
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              @click="createCampaign"
              class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              data-testid="create-campaign-btn"
            >
              Create Campaign
            </button>
            <button
              @click="createAd"
              class="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
              data-testid="create-ad-btn"
            >
              Create Ad
            </button>
            <button
              @click="viewLeads"
              class="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700"
              data-testid="view-leads-btn"
            >
              View Leads
            </button>
            <button
              @click="optimizeCampaigns"
              class="bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700"
              data-testid="optimize-campaigns-btn"
            >
              Optimize Campaigns
            </button>
          </div>
          <div class="mt-4">
            <button
              @click="refreshData"
              class="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
              data-testid="refresh-data-btn"
            >
              Refresh Data
            </button>
          </div>
        </div>
      </div>

      <!-- Performance Trends -->
      <div class="performance-trends mb-6" data-testid="performance-trends">
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Performance Trends</h3>
          <div class="trend-indicators" data-testid="trend-indicators">
            <div class="growth-metrics" data-testid="growth-metrics">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="metric">
                  <p class="text-sm text-gray-500">Week over Week Growth</p>
                  <p class="text-lg font-semibold text-green-600">+12.5%</p>
                </div>
                <div class="metric">
                  <p class="text-sm text-gray-500">Month over Month Growth</p>
                  <p class="text-lg font-semibold text-green-600">+8.3%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Platform-specific Metrics -->
      <div class="platform-metrics mb-6" data-testid="platform-metrics">
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Platform Performance</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="platform-card" data-testid="facebook-metrics">
              <h4 class="font-medium text-gray-900">Facebook</h4>
              <p class="text-sm text-gray-500">ROAS: 4.2x</p>
            </div>
            <div class="platform-card" data-testid="google-metrics">
              <h4 class="font-medium text-gray-900">Google</h4>
              <p class="text-sm text-gray-500">ROAS: 3.8x</p>
            </div>
            <div class="platform-card" data-testid="tiktok-metrics">
              <h4 class="font-medium text-gray-900">TikTok</h4>
              <p class="text-sm text-gray-500">ROAS: 5.1x</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Real-time Alerts -->
      <div class="real-time-alerts mb-6" data-testid="real-time-alerts">
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Real-time Alerts</h3>
          <div class="space-y-4">
            <div class="budget-alerts" data-testid="budget-alerts">
              <h4 class="font-medium text-gray-900 mb-2">Budget Alerts</h4>
              <div class="bg-yellow-50 border border-yellow-200 rounded p-3">
                <p class="text-sm text-yellow-800">Campaign "Summer Sale" is approaching daily budget limit</p>
              </div>
            </div>
            <div class="performance-alerts" data-testid="performance-alerts">
              <h4 class="font-medium text-gray-900 mb-2">Performance Alerts</h4>
              <div class="bg-green-50 border border-green-200 rounded p-3">
                <p class="text-sm text-green-800">ROAS improved by 15% in the last hour</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="recent-activity mb-6" data-testid="recent-activity">
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
          <div class="activity-feed" data-testid="activity-feed">
            <div v-for="activity in recentActivities" :key="activity.id" class="activity-item py-2 border-b border-gray-100 last:border-b-0">
              <p class="text-sm text-gray-900">{{ activity.description }}</p>
              <p class="text-xs text-gray-500">{{ activity.timestamp }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Mobile Layout -->
      <div v-if="isMobile" class="mobile-dashboard-layout" data-testid="mobile-dashboard-layout">
        <div class="mobile-quick-actions" data-testid="mobile-quick-actions">
          <button class="mobile-action-btn">Quick Create</button>
        </div>
      </div>

      <!-- Notification Settings -->
      <div class="notification-settings">
        <button @click="openNotificationSettings" class="text-sm text-blue-600" data-testid="notification-settings">
          Notification Settings
        </button>
      </div>

      <!-- Notification Preferences Modal -->
      <div v-if="showNotificationPreferences" class="notification-preferences-modal fixed inset-0 z-50 flex items-center justify-center" data-testid="notification-preferences-modal">
        <div class="modal-overlay absolute inset-0 bg-black bg-opacity-50" @click="showNotificationPreferences = false"></div>
        <div class="modal-content bg-white rounded-lg shadow-lg p-6 relative z-10">
          <h3 class="text-lg font-medium mb-4">Notification Preferences</h3>
          <p class="text-sm text-gray-600 mb-4">Configure your notification settings</p>
          <button @click="showNotificationPreferences = false" class="bg-gray-500 text-white px-4 py-2 rounded">Close</button>
        </div>
      </div>
    </div>

    <!-- Budget Adjustment Modal -->
    <div v-if="showBudgetAdjustment" class="budget-adjustment-modal fixed inset-0 z-50 flex items-center justify-center" data-testid="budget-adjustment-modal">
      <div class="modal-overlay absolute inset-0 bg-black bg-opacity-50" @click="showBudgetAdjustment = false"></div>
      <div class="modal-content bg-white rounded-lg shadow-lg p-6 relative z-10">
        <h3 class="text-lg font-medium mb-4">Adjust Budget</h3>
        <button @click="showBudgetAdjustment = false" class="bg-gray-500 text-white px-4 py-2 rounded">Close</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useAccessControl } from '@/composables/useAccessControl'
import { useDashboardStore } from '@/stores/dashboard'

// Define emits
const emit = defineEmits<{
  'campaign-status-change': [campaignId: number, status: string]
  'create-campaign': []
  'create-ad': []
}>()

// Stores
const authStore = useAuthStore()
const accessControl = useAccessControl()
const dashboardStore = useDashboardStore()

// Reactive data
const showBudgetAdjustment = ref(false)
const showNotificationPreferences = ref(false)
const isMobile = ref(false)

// Computed properties
const isLoading = computed(() => dashboardStore.isLoading)
const error = computed(() => dashboardStore.error)
const metrics = computed(() => dashboardStore.metrics || {
  totalSpend: 15420,
  totalRevenue: 65280,
  roas: 4.2,
  conversionRate: 3.8,
  totalLeads: 1250,
  costPerLead: 12.34,
  leadQualityScore: 8.5,
  dailyBudget: 500,
  budgetUtilization: 85,
  remainingBudget: 75
})

const activeCampaigns = ref([
  { id: 1, name: 'Summer Sale Campaign', platform: 'Facebook' },
  { id: 2, name: 'Product Launch', platform: 'Google' },
  { id: 3, name: 'Brand Awareness', platform: 'TikTok' }
])

const recentActivities = ref([
  { id: 1, description: 'Campaign "Summer Sale" performance improved by 15%', timestamp: '2 hours ago' },
  { id: 2, description: 'New lead generated from Google Ads', timestamp: '4 hours ago' },
  { id: 3, description: 'Budget adjustment completed for Facebook campaign', timestamp: '6 hours ago' }
])

// Methods
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US').format(value)
}

const createCampaign = () => {
  // Emit campaign creation event
  emit('create-campaign')
  console.log('Creating campaign...')
}

const createAd = () => {
  // Emit ad creation event
  emit('create-ad')
  console.log('Creating ad...')
}

const viewLeads = () => {
  // Navigate to leads view
  console.log('Viewing leads...')
}

const refreshData = () => {
  dashboardStore.refreshData()
}

const retryLoad = () => {
  dashboardStore.fetchMetrics()
}

const openNotificationSettings = () => {
  showNotificationPreferences.value = true
}

const pauseCampaign = (campaignId: number) => {
  // Emit campaign status change event
  emit('campaign-status-change', campaignId, 'paused')
  console.log('Pausing campaign:', campaignId)
}

const optimizeCampaigns = () => {
  // Navigate to campaign optimization
  console.log('Optimizing campaigns...')
}

// Lifecycle
onMounted(() => {
  // Check if mobile
  isMobile.value = window.innerWidth < 768
  
  // Listen for resize events
  window.addEventListener('resize', () => {
    isMobile.value = window.innerWidth < 768
  })
  
  // Fetch dashboard data
  if (!dashboardStore.metrics) {
    dashboardStore.fetchMetrics()
  }
})
</script>

<style scoped>
.media-buyer-dashboard {
  padding: 1.5rem;
  min-height: 100vh;
  background-color: #f9fafb;
}

.metric-card {
  transition: transform 0.2s ease-in-out;
}

.metric-card:hover {
  transform: translateY(-2px);
}

.campaign-item {
  transition: background-color 0.2s ease-in-out;
}

.campaign-item:hover {
  background-color: #f9fafb;
}

.platform-card {
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  transition: border-color 0.2s ease-in-out;
}

.platform-card:hover {
  border-color: #3b82f6;
}

.mobile-action-btn {
  background-color: #3b82f6;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 500;
}

.modal-content {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 1000;
}

@media (max-width: 768px) {
  .media-buyer-dashboard {
    padding: 1rem;
  }
  
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>



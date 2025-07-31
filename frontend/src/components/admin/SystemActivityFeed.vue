<template>
  <div class="system-activity-feed">
    <div class="feed-header">
      <div class="header-content">
        <h3 class="feed-title">
          <i class="fas fa-stream"></i>
          System Activity Feed
        </h3>
        <p class="feed-subtitle">Real-time system events and user activities</p>
      </div>
      <div class="header-actions">
        <div class="activity-stats">
          <div class="stat-item">
            <span class="stat-value">{{ totalActivities }}</span>
            <span class="stat-label">Total</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ activeUsers }}</span>
            <span class="stat-label">Active Users</span>
          </div>
        </div>
        <div class="header-controls">
          <button @click="toggleAutoRefresh" class="auto-refresh-btn" :class="{ active: autoRefresh }">
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': autoRefresh }"></i>
            <span>Auto Refresh</span>
          </button>
          <button @click="refreshFeed" class="refresh-btn" :disabled="loading">
            <i class="fas fa-redo" :class="{ 'fa-spin': loading }"></i>
          </button>
        </div>
      </div>
    </div>

    <div class="feed-filters">
      <div class="filter-group">
        <label class="filter-label">Activity Type:</label>
        <select v-model="selectedActivityType" @change="filterActivities" class="filter-select">
          <option value="all">All Activities</option>
          <option value="user">User Activities</option>
          <option value="system">System Events</option>
          <option value="security">Security Events</option>
          <option value="campaign">Campaign Activities</option>
          <option value="financial">Financial Activities</option>
          <option value="integration">Integration Events</option>
        </select>
      </div>
      <div class="filter-group">
        <label class="filter-label">Severity:</label>
        <select v-model="selectedSeverity" @change="filterActivities" class="filter-select">
          <option value="all">All Levels</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="error">Error</option>
          <option value="critical">Critical</option>
        </select>
      </div>
      <div class="filter-group">
        <label class="filter-label">Time Range:</label>
        <select v-model="selectedTimeRange" @change="filterActivities" class="filter-select">
          <option value="1h">Last Hour</option>
          <option value="6h">Last 6 Hours</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
        </select>
      </div>
      <div class="filter-group">
        <input 
          v-model="searchQuery" 
          @input="filterActivities"
          type="text" 
          placeholder="Search activities..."
          class="search-input"
        >
      </div>
    </div>

    <div class="feed-content">
      <div class="activity-timeline">
        <div v-for="activity in filteredActivities" :key="activity.id" class="activity-item" :class="activity.severity">
          <div class="activity-indicator">
            <div class="activity-dot" :class="activity.severity"></div>
            <div class="activity-line"></div>
          </div>
          <div class="activity-content">
            <div class="activity-header">
              <div class="activity-icon" :class="getActivityIconClass(activity.type, activity.severity)">
                <i :class="getActivityIcon(activity.type)"></i>
              </div>
              <div class="activity-info">
                <div class="activity-title">{{ activity.title }}</div>
                <div class="activity-meta">
                  <span class="activity-type">{{ formatActivityType(activity.type) }}</span>
                  <span class="activity-time">{{ formatTime(activity.timestamp) }}</span>
                  <span v-if="activity.user" class="activity-user">by {{ activity.user }}</span>
                </div>
              </div>
              <div class="activity-severity" :class="activity.severity">
                {{ formatSeverity(activity.severity) }}
              </div>
            </div>
            <div class="activity-description">{{ activity.description }}</div>
            <div v-if="activity.details" class="activity-details">
              <div class="details-toggle" @click="toggleDetails(activity.id)">
                <i class="fas fa-chevron-down" :class="{ 'rotate-180': expandedDetails.includes(activity.id) }"></i>
                <span>Details</span>
              </div>
              <div v-if="expandedDetails.includes(activity.id)" class="details-content">
                <div v-for="(value, key) in activity.details" :key="key" class="detail-item">
                  <span class="detail-key">{{ formatDetailKey(key) }}:</span>
                  <span class="detail-value">{{ value }}</span>
                </div>
              </div>
            </div>
            <div v-if="activity.actions" class="activity-actions">
              <button 
                v-for="action in activity.actions" 
                :key="action.label"
                @click="handleAction(action, activity)"
                class="action-btn"
                :class="action.type"
              >
                <i :class="action.icon"></i>
                {{ action.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredActivities.length === 0" class="empty-state">
        <div class="empty-icon">
          <i class="fas fa-stream"></i>
        </div>
        <div class="empty-title">No Activities Found</div>
        <div class="empty-description">
          {{ searchQuery ? 'No activities match your search criteria.' : 'No activities in the selected time range.' }}
        </div>
      </div>

      <div v-if="hasMore" class="load-more">
        <button @click="loadMore" class="load-more-btn" :disabled="loading">
          <i class="fas fa-spinner fa-spin" v-if="loading"></i>
          <i class="fas fa-chevron-down" v-else></i>
          {{ loading ? 'Loading...' : 'Load More Activities' }}
        </button>
      </div>
    </div>

    <!-- Activity Details Modal -->
    <div v-if="selectedActivity" class="modal-overlay" @click="closeActivityModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">Activity Details</h3>
          <button @click="closeActivityModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="activity-detail-section">
            <h4>Basic Information</h4>
            <div class="detail-grid">
              <div class="detail-row">
                <span class="detail-label">Title:</span>
                <span class="detail-value">{{ selectedActivity.title }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Type:</span>
                <span class="detail-value">{{ formatActivityType(selectedActivity.type) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Severity:</span>
                <span class="detail-value" :class="selectedActivity.severity">{{ formatSeverity(selectedActivity.severity) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Timestamp:</span>
                <span class="detail-value">{{ formatFullTime(selectedActivity.timestamp) }}</span>
              </div>
              <div v-if="selectedActivity.user" class="detail-row">
                <span class="detail-label">User:</span>
                <span class="detail-value">{{ selectedActivity.user }}</span>
              </div>
            </div>
          </div>
          <div class="activity-detail-section">
            <h4>Description</h4>
            <p class="detail-description">{{ selectedActivity.description }}</p>
          </div>
          <div v-if="selectedActivity.details" class="activity-detail-section">
            <h4>Additional Details</h4>
            <div class="detail-grid">
              <div v-for="(value, key) in selectedActivity.details" :key="key" class="detail-row">
                <span class="detail-label">{{ formatDetailKey(key) }}:</span>
                <span class="detail-value">{{ value }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeActivityModal" class="btn-secondary">
            Close
          </button>
          <button v-if="selectedActivity.actions" @click="exportActivity" class="btn-primary">
            <i class="fas fa-download"></i>
            Export Details
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

interface ActivityAction {
  label: string
  icon: string
  type: 'primary' | 'secondary' | 'danger'
  handler: string
}

interface Activity {
  id: string
  title: string
  description: string
  type: 'user' | 'system' | 'security' | 'campaign' | 'financial' | 'integration'
  severity: 'info' | 'warning' | 'error' | 'critical'
  timestamp: Date
  user?: string
  details?: Record<string, any>
  actions?: ActivityAction[]
}

const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const autoRefresh = ref(true)
const selectedActivityType = ref('all')
const selectedSeverity = ref('all')
const selectedTimeRange = ref('24h')
const searchQuery = ref('')
const expandedDetails = ref<string[]>([])
const selectedActivity = ref<Activity | null>(null)
const hasMore = ref(true)
const refreshInterval = ref<NodeJS.Timeout>()

const activities = ref<Activity[]>([
  {
    id: '1',
    title: 'User Login Successful',
    description: 'User john.doe@example.com successfully logged in from IP 192.168.1.100',
    type: 'user',
    severity: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    user: 'john.doe@example.com',
    details: {
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      location: 'New York, US',
      sessionId: 'sess_abc123'
    }
  },
  {
    id: '2',
    title: 'Campaign Created',
    description: 'New advertising campaign "Summer Sale 2024" created with budget $5,000',
    type: 'campaign',
    severity: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    user: 'sarah.marketing@agency.com',
    details: {
      campaignId: 'camp_xyz789',
      budget: '$5,000',
      platform: 'Facebook',
      targetAudience: '25-45 years, US',
      startDate: '2024-06-01'
    },
    actions: [
      { label: 'View Campaign', icon: 'fas fa-eye', type: 'primary', handler: 'viewCampaign' },
      { label: 'Edit', icon: 'fas fa-edit', type: 'secondary', handler: 'editCampaign' }
    ]
  },
  {
    id: '3',
    title: 'Security Alert: Multiple Failed Login Attempts',
    description: 'Multiple failed login attempts detected for user admin@adsellers.com from IP 203.0.113.45',
    type: 'security',
    severity: 'warning',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    details: {
      targetUser: 'admin@adsellers.com',
      sourceIP: '203.0.113.45',
      attemptCount: 5,
      timeWindow: '10 minutes',
      blocked: true
    },
    actions: [
      { label: 'Block IP', icon: 'fas fa-ban', type: 'danger', handler: 'blockIP' },
      { label: 'Investigate', icon: 'fas fa-search', type: 'primary', handler: 'investigate' }
    ]
  },
  {
    id: '4',
    title: 'Payment Processed',
    description: 'Payment of $1,250.00 processed successfully for invoice INV-2024-001',
    type: 'financial',
    severity: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 45),
    user: 'billing@adsellers.com',
    details: {
      invoiceId: 'INV-2024-001',
      amount: '$1,250.00',
      paymentMethod: 'Credit Card (**** 4532)',
      transactionId: 'txn_def456',
      customer: 'Acme Corp'
    }
  },
  {
    id: '5',
    title: 'System Backup Completed',
    description: 'Daily system backup completed successfully. 2.3GB of data backed up.',
    type: 'system',
    severity: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 60),
    details: {
      backupSize: '2.3GB',
      duration: '45 minutes',
      location: 'AWS S3 Bucket',
      retentionPeriod: '30 days'
    }
  },
  {
    id: '6',
    title: 'Integration Error: Facebook API',
    description: 'Facebook API integration failed due to rate limit exceeded',
    type: 'integration',
    severity: 'error',
    timestamp: new Date(Date.now() - 1000 * 60 * 90),
    details: {
      apiEndpoint: '/v18.0/act_123456789/campaigns',
      errorCode: 'RATE_LIMIT_EXCEEDED',
      retryAfter: '3600 seconds',
      affectedCampaigns: 12
    },
    actions: [
      { label: 'Retry Now', icon: 'fas fa-redo', type: 'primary', handler: 'retryIntegration' },
      { label: 'Check Status', icon: 'fas fa-info-circle', type: 'secondary', handler: 'checkStatus' }
    ]
  },
  {
    id: '7',
    title: 'Critical: Database Connection Lost',
    description: 'Primary database connection lost. Failover to secondary database initiated.',
    type: 'system',
    severity: 'critical',
    timestamp: new Date(Date.now() - 1000 * 60 * 120),
    details: {
      primaryDB: 'db-primary-01',
      secondaryDB: 'db-secondary-01',
      downtime: '2 minutes',
      affectedServices: ['Campaign Management', 'User Authentication']
    },
    actions: [
      { label: 'View Logs', icon: 'fas fa-file-alt', type: 'primary', handler: 'viewLogs' },
      { label: 'Contact Support', icon: 'fas fa-phone', type: 'danger', handler: 'contactSupport' }
    ]
  }
])

// Computed properties
const filteredActivities = computed(() => {
  let filtered = activities.value

  // Filter by activity type
  if (selectedActivityType.value !== 'all') {
    filtered = filtered.filter(activity => activity.type === selectedActivityType.value)
  }

  // Filter by severity
  if (selectedSeverity.value !== 'all') {
    filtered = filtered.filter(activity => activity.severity === selectedSeverity.value)
  }

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(activity => 
      activity.title.toLowerCase().includes(query) ||
      activity.description.toLowerCase().includes(query) ||
      (activity.user && activity.user.toLowerCase().includes(query))
    )
  }

  // Filter by time range
  const now = new Date()
  const timeRangeMs = {
    '1h': 60 * 60 * 1000,
    '6h': 6 * 60 * 60 * 1000,
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000
  }
  const cutoff = new Date(now.getTime() - timeRangeMs[selectedTimeRange.value as keyof typeof timeRangeMs])
  filtered = filtered.filter(activity => activity.timestamp >= cutoff)

  return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
})

const totalActivities = computed(() => activities.value.length)

const activeUsers = computed(() => {
  const users = new Set(activities.value.filter(a => a.user).map(a => a.user))
  return users.size
})

// Methods
const refreshFeed = async () => {
  loading.value = true
  try {
    // Simulate API call to refresh activities
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Feed Refreshed',
      message: 'Activity feed has been updated'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Refresh Failed',
      message: 'Failed to refresh activity feed'
    })
  } finally {
    loading.value = false
  }
}

const toggleAutoRefresh = () => {
  autoRefresh.value = !autoRefresh.value
  if (autoRefresh.value) {
    startAutoRefresh()
  } else {
    stopAutoRefresh()
  }
}

const filterActivities = () => {
  // Filtering is handled by computed property
  console.log('Filtering activities')
}

const toggleDetails = (activityId: string) => {
  const index = expandedDetails.value.indexOf(activityId)
  if (index > -1) {
    expandedDetails.value.splice(index, 1)
  } else {
    expandedDetails.value.push(activityId)
  }
}

const handleAction = (action: ActivityAction, activity: Activity) => {
  console.log(`Handling action: ${action.handler} for activity: ${activity.id}`)
  
  switch (action.handler) {
    case 'viewCampaign':
      // Navigate to campaign details
      break
    case 'editCampaign':
      // Open campaign editor
      break
    case 'blockIP':
      // Block IP address
      notificationStore.addNotification({
        type: 'success',
        title: 'IP Blocked',
        message: 'IP address has been blocked successfully'
      })
      break
    case 'investigate':
      // Open investigation panel
      break
    case 'retryIntegration':
      // Retry failed integration
      notificationStore.addNotification({
        type: 'info',
        title: 'Retrying Integration',
        message: 'Integration retry has been initiated'
      })
      break
    default:
      console.log(`Unknown action: ${action.handler}`)
  }
}

const loadMore = async () => {
  loading.value = true
  try {
    // Simulate loading more activities
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // In real implementation, this would fetch more data from API
    hasMore.value = false // For demo purposes
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Load Failed',
      message: 'Failed to load more activities'
    })
  } finally {
    loading.value = false
  }
}

const closeActivityModal = () => {
  selectedActivity.value = null
}

const exportActivity = () => {
  if (selectedActivity.value) {
    console.log('Exporting activity:', selectedActivity.value.id)
    notificationStore.addNotification({
      type: 'success',
      title: 'Export Started',
      message: 'Activity details export has been initiated'
    })
  }
}

// Utility functions
const formatActivityType = (type: string) => {
  const typeMap = {
    user: 'User Activity',
    system: 'System Event',
    security: 'Security Event',
    campaign: 'Campaign Activity',
    financial: 'Financial Activity',
    integration: 'Integration Event'
  }
  return typeMap[type as keyof typeof typeMap] || type
}

const formatSeverity = (severity: string) => {
  const severityMap = {
    info: 'Info',
    warning: 'Warning',
    error: 'Error',
    critical: 'Critical'
  }
  return severityMap[severity as keyof typeof severityMap] || severity
}

const getActivityIcon = (type: string) => {
  const iconMap = {
    user: 'fas fa-user',
    system: 'fas fa-cog',
    security: 'fas fa-shield-alt',
    campaign: 'fas fa-bullhorn',
    financial: 'fas fa-dollar-sign',
    integration: 'fas fa-plug'
  }
  return iconMap[type as keyof typeof iconMap] || 'fas fa-bell'
}

const getActivityIconClass = (type: string, severity: string) => {
  const baseClass = 'activity-icon'
  return `${baseClass} ${type} ${severity}`
}

const formatTime = (timestamp: Date) => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (minutes < 1) {
    return 'Just now'
  } else if (minutes < 60) {
    return `${minutes}m ago`
  } else if (hours < 24) {
    return `${hours}h ago`
  } else {
    return `${days}d ago`
  }
}

const formatFullTime = (timestamp: Date) => {
  return timestamp.toLocaleString()
}

const formatDetailKey = (key: string) => {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
}

const startAutoRefresh = () => {
  refreshInterval.value = setInterval(() => {
    refreshFeed()
  }, 30000) // Refresh every 30 seconds
}

const stopAutoRefresh = () => {
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value)
  }
}

// Lifecycle
onMounted(() => {
  if (autoRefresh.value) {
    startAutoRefresh()
  }
})

onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style scoped>
.system-activity-feed {
  @apply bg-white rounded-lg shadow-sm border border-gray-200;
}

.feed-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.feed-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2;
}

.feed-subtitle {
  @apply text-sm text-gray-600 mt-1;
}

.header-actions {
  @apply flex items-center gap-4;
}

.activity-stats {
  @apply flex items-center gap-4;
}

.stat-item {
  @apply text-center;
}

.stat-value {
  @apply block text-lg font-bold text-gray-900;
}

.stat-label {
  @apply text-xs text-gray-600;
}

.header-controls {
  @apply flex items-center gap-2;
}

.auto-refresh-btn {
  @apply flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.auto-refresh-btn.active {
  @apply bg-blue-500 text-white border-blue-500;
}

.refresh-btn {
  @apply p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors;
}

.refresh-btn:disabled {
  @apply opacity-50 cursor-not-allowed;
}

.feed-filters {
  @apply flex items-center gap-4 p-4 bg-gray-50 border-b border-gray-200;
}

.filter-group {
  @apply flex items-center gap-2;
}

.filter-label {
  @apply text-sm font-medium text-gray-700;
}

.filter-select {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.search-input {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64;
}

.feed-content {
  @apply p-6;
}

.activity-timeline {
  @apply space-y-4;
}

.activity-item {
  @apply flex gap-4 relative;
}

.activity-indicator {
  @apply flex flex-col items-center;
}

.activity-dot {
  @apply w-3 h-3 rounded-full border-2 border-white shadow-sm;
}

.activity-dot.info {
  @apply bg-blue-500;
}

.activity-dot.warning {
  @apply bg-yellow-500;
}

.activity-dot.error {
  @apply bg-red-500;
}

.activity-dot.critical {
  @apply bg-red-600;
}

.activity-line {
  @apply w-px bg-gray-200 flex-1 mt-2;
}

.activity-item:last-child .activity-line {
  @apply hidden;
}

.activity-content {
  @apply flex-1 pb-4;
}

.activity-header {
  @apply flex items-start gap-3 mb-2;
}

.activity-icon {
  @apply w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm;
}

.activity-icon.user.info {
  @apply bg-blue-500;
}

.activity-icon.system.info {
  @apply bg-gray-500;
}

.activity-icon.security.warning {
  @apply bg-yellow-500;
}

.activity-icon.campaign.info {
  @apply bg-green-500;
}

.activity-icon.financial.info {
  @apply bg-purple-500;
}

.activity-icon.integration.error {
  @apply bg-red-500;
}

.activity-icon.system.critical {
  @apply bg-red-600;
}

.activity-info {
  @apply flex-1;
}

.activity-title {
  @apply font-medium text-gray-900;
}

.activity-meta {
  @apply flex items-center gap-2 text-sm text-gray-600 mt-1;
}

.activity-type {
  @apply px-2 py-1 bg-gray-100 rounded-full text-xs;
}

.activity-time {
  @apply text-xs;
}

.activity-user {
  @apply text-xs;
}

.activity-severity {
  @apply px-2 py-1 rounded-full text-xs font-medium;
}

.activity-severity.info {
  @apply bg-blue-100 text-blue-800;
}

.activity-severity.warning {
  @apply bg-yellow-100 text-yellow-800;
}

.activity-severity.error {
  @apply bg-red-100 text-red-800;
}

.activity-severity.critical {
  @apply bg-red-200 text-red-900;
}

.activity-description {
  @apply text-sm text-gray-700 mb-3;
}

.activity-details {
  @apply bg-gray-50 rounded-lg p-3 mb-3;
}

.details-toggle {
  @apply flex items-center gap-2 text-sm text-blue-600 cursor-pointer hover:text-blue-800;
}

.details-toggle i {
  @apply transition-transform;
}

.rotate-180 {
  @apply transform rotate-180;
}

.details-content {
  @apply mt-3 space-y-2;
}

.detail-item {
  @apply flex justify-between text-sm;
}

.detail-key {
  @apply font-medium text-gray-700;
}

.detail-value {
  @apply text-gray-900;
}

.activity-actions {
  @apply flex items-center gap-2;
}

.action-btn {
  @apply flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors;
}

.action-btn.primary {
  @apply bg-blue-500 text-white hover:bg-blue-600;
}

.action-btn.secondary {
  @apply bg-gray-500 text-white hover:bg-gray-600;
}

.action-btn.danger {
  @apply bg-red-500 text-white hover:bg-red-600;
}

.empty-state {
  @apply text-center py-12;
}

.empty-icon {
  @apply text-4xl text-gray-400 mb-4;
}

.empty-title {
  @apply text-lg font-medium text-gray-900 mb-2;
}

.empty-description {
  @apply text-gray-600;
}

.load-more {
  @apply text-center mt-6;
}

.load-more-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-100 rounded-lg transition-colors mx-auto;
}

.load-more-btn:disabled {
  @apply opacity-50 cursor-not-allowed;
}

/* Modal Styles */
.modal-overlay {
  @apply fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50;
}

.modal-content {
  @apply bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden;
}

.modal-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.modal-title {
  @apply text-lg font-semibold text-gray-900;
}

.modal-close {
  @apply p-2 text-gray-400 hover:text-gray-600 rounded-lg transition-colors;
}

.modal-body {
  @apply p-6 overflow-y-auto max-h-[60vh];
}

.activity-detail-section {
  @apply mb-6;
}

.activity-detail-section h4 {
  @apply text-md font-semibold text-gray-900 mb-3;
}

.detail-grid {
  @apply space-y-3;
}

.detail-row {
  @apply flex justify-between py-2 border-b border-gray-100;
}

.detail-label {
  @apply font-medium text-gray-700;
}

.detail-value {
  @apply text-gray-900;
}

.detail-description {
  @apply text-gray-700 leading-relaxed;
}

.modal-footer {
  @apply flex items-center justify-end gap-3 p-6 border-t border-gray-200;
}

.btn-secondary {
  @apply px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.btn-primary {
  @apply flex items-center gap-2 px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors;
}
</style>



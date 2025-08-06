<template>
  <div class="system-activity-feed">
    <div class="feed-header">
      <div class="header-content">
        <h3 class="feed-title">
          <i class="fas fa-stream"></i>
          System Activity Feed
        </h3>
        </div>
        <div class="flex items-center space-x-3">
      </div>
      <div class="header-right">
        <button 
          @click="refreshFeed" 
          :disabled="loading"
          class="btn btn-secondary"
        >
          <i class="fas fa-sync-alt mr-2" :class="{ 'animate-spin': loading }"></i>
          Refresh
        </button>
        <button 
          @click="toggleAutoRefresh"
          :class="['btn', autoRefresh ? 'btn-primary' : 'btn-secondary']"
        >
          <i class="fas fa-play mr-2" v-if="!autoRefresh"></i>
          <i class="fas fa-pause mr-2" v-else></i>
          Auto Refresh
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="feed-filters">
      <div class="filter-group">
        <label class="filter-label">Activity Type:</label>
        <select v-model="selectedActivityType" class="filter-select">
          <option value="all">All Types</option>
          <option value="user_joined">User Joined</option>
          <option value="team_created">Team Created</option>
          <option value="performance_milestone">Performance Milestone</option>
          <option value="collaboration">Collaboration</option>
        </select>
      </div>
      
      <div class="filter-group">
        <label class="filter-label">Time Range:</label>
        <select v-model="selectedTimeRange" class="filter-select">
          <option value="1h">Last Hour</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>
      </div>
      
      <div class="filter-group">
        <label class="filter-label">Search:</label>
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Search activities..."
          class="filter-input"
        >
      </div>
    </div>

    <!-- Activity List -->
    <div class="activity-list">
      <div v-if="loading && activities.length === 0" class="loading-state">
        <i class="fas fa-spinner fa-spin text-2xl text-blue-500 mb-2"></i>
        <p>Loading activities...</p>
      </div>
      
      <div v-else-if="filteredActivities.length === 0" class="empty-state">
        <i class="fas fa-inbox text-4xl text-gray-400 mb-4"></i>
        <h4 class="text-lg font-semibold text-gray-600 mb-2">No Activities Found</h4>
        <p class="text-gray-500">No system activities match your current filters.</p>
      </div>
      
      <div v-else class="activity-items">
        <div 
          v-for="activity in filteredActivities" 
          :key="activity.id"
          class="activity-item"
          @click="selectedActivity = activity"
        >
          <div class="activity-icon">
            <i :class="getActivityIcon(activity.type)" :title="formatActivityType(activity.type)"></i>
          </div>
          
          <div class="activity-content">
            <div class="activity-header">
              <h4 class="activity-title">{{ activity.description }}</h4>
              <span class="activity-type">{{ formatActivityType(activity.type) }}</span>
            </div>
            
            <p class="activity-description">{{ activity.description }}</p>
            
            <div class="activity-meta">
              <span class="activity-time" :title="formatTime(activity.timestamp)">
                {{ formatTime(activity.timestamp) }}
              </span>
            </div>
            
            <!-- Expandable Details -->
            <div v-if="expandedDetails.includes(activity.id)" class="activity-details">
              <div class="details-content">
                <h5 class="details-title">Details:</h5>
                <div class="details-grid">
                  <div class="detail-item">
                    <span class="detail-key">Type:</span>
                    <span class="detail-value">{{ formatActivityType(activity.type) }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-key">Time:</span>
                    <span class="detail-value">{{ formatTime(activity.timestamp) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="activity-actions">
            <button 
              @click.stop="toggleDetails(activity.id)"
              class="action-btn"
              :title="expandedDetails.includes(activity.id) ? 'Hide Details' : 'Show Details'"
            >
              <i :class="expandedDetails.includes(activity.id) ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"></i>
            </button>
          </div>
        </div>
      </div>
      
      <!-- Load More -->
      <div v-if="hasMore && !loading" class="load-more">
        <button @click="loadMore" class="btn btn-secondary w-full">
          <i class="fas fa-plus mr-2"></i>
          Load More Activities
        </button>
      </div>
    </div>

    <!-- Activity Stats -->
    <div class="activity-stats">
      <div class="stat-item">
        <span class="stat-label">Total Activities:</span>
        <span class="stat-value">{{ totalActivities }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Last Updated:</span>
        <span class="stat-value">{{ formatTime(new Date()) }}</span>
      </div>
    </div>
  </div>

  <!-- Activity Detail Modal -->
  <div v-if="selectedActivity" class="modal-overlay" @click="closeActivityModal">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3 class="modal-title">Activity Details</h3>
        <button @click="closeActivityModal" class="modal-close">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="modal-body">
        <div class="activity-detail-view">
          <div class="detail-section">
            <h4>{{ selectedActivity.description }}</h4>
            <p class="text-gray-600">{{ selectedActivity.description }}</p>
          </div>
          
          <div class="detail-section">
            <div class="detail-grid">
              <div class="detail-row">
                <span class="detail-label">Type:</span>
                <span class="detail-value">{{ formatActivityType(selectedActivity.type) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Time:</span>
                <span class="detail-value">{{ formatTime(selectedActivity.timestamp) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="modal-footer">
        <button @click="exportActivity" class="btn btn-secondary">
          <i class="fas fa-download mr-2"></i>
          Export
        </button>
        <button @click="closeActivityModal" class="btn btn-primary">
          Close
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import { useDashboardApi, TeamActivity } from '@/services/dashboardApiService'

const notificationStore = useNotificationStore()
const dashboardApi = useDashboardApi()

// Reactive data
const loading = ref(false)
const autoRefresh = ref(true)
const selectedActivityType = ref('all')
const selectedTimeRange = ref('24h')
const searchQuery = ref('')
const expandedDetails = ref<string[]>([])
const selectedActivity = ref<TeamActivity | null>(null)
const hasMore = ref(true)
const refreshInterval = ref<NodeJS.Timeout | null>(null)
const activities = ref<TeamActivity[]>([])

// Computed properties
const filteredActivities = computed(() => {
  let filtered = activities.value
  
  // Filter by activity type
  if (selectedActivityType.value !== 'all') {
    filtered = filtered.filter(activity => activity.type === selectedActivityType.value)
  }
  
  // Filter by search query
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(activity => 
      activity.description.toLowerCase().includes(query)
    )
  }
  
  // Filter by time range
  if (selectedTimeRange.value !== 'all') {
    const now = new Date()
    const timeRanges = {
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000
    }
    const timeLimit = timeRanges[selectedTimeRange.value as keyof typeof timeRanges]
    if (timeLimit) {
      filtered = filtered.filter(activity => 
        now.getTime() - activity.timestamp.getTime() <= timeLimit
      )
    }
  }
  
  return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
})

const totalActivities = computed(() => activities.value.length)

// Methods
const loadActivities = async () => {
  loading.value = true
  try {
    const teamActivities = await dashboardApi.getTeamActivities('admin')
    activities.value = teamActivities
  } catch (error) {
    console.error('Failed to load activities:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Load Failed',
      message: 'Failed to load system activities'
    })
  } finally {
    loading.value = false
  }
}

const refreshFeed = async () => {
  await loadActivities()
  notificationStore.addNotification({
    type: 'success',
    title: 'Feed Refreshed',
    message: 'Activity feed has been updated'
  })
}

const toggleAutoRefresh = () => {
  autoRefresh.value = !autoRefresh.value
  if (autoRefresh.value) {
    startAutoRefresh()
  } else {
    stopAutoRefresh()
  }
}

const toggleDetails = (activityId: string) => {
  const index = expandedDetails.value.indexOf(activityId)
  if (index > -1) {
    expandedDetails.value.splice(index, 1)
  } else {
    expandedDetails.value.push(activityId)
  }
}

const loadMore = async () => {
  loading.value = true
  try {
    // In real implementation, this would fetch more data from API with pagination
    await new Promise(resolve => setTimeout(resolve, 1000))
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
    user_joined: 'User Joined',
    team_created: 'Team Created',
    performance_milestone: 'Performance Milestone',
    collaboration: 'Collaboration'
  }
  return typeMap[type as keyof typeof typeMap] || type
}

const getActivityIcon = (type: string) => {
  const iconMap = {
    user_joined: 'fas fa-user-plus',
    team_created: 'fas fa-users',
    performance_milestone: 'fas fa-trophy',
    collaboration: 'fas fa-handshake'
  }
  return iconMap[type as keyof typeof iconMap] || 'fas fa-bell'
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

const startAutoRefresh = () => {
  refreshInterval.value = setInterval(() => {
    refreshFeed()
  }, 30000) // Refresh every 30 seconds
}

const stopAutoRefresh = () => {
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value)
    refreshInterval.value = null
  }
}

// Lifecycle
onMounted(async () => {
  await loadActivities()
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



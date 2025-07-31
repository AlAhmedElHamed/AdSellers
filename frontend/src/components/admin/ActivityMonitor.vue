<template>
  <div class="activity-monitor">
    <div class="monitor-header">
      <div class="header-content">
        <h3 class="monitor-title">
          <i class="fas fa-activity"></i>
          Activity Monitor
        </h3>
        <p class="monitor-subtitle">Real-time user activities and system events</p>
      </div>
      <div class="header-controls">
        <div class="activity-stats">
          <div class="stat-item">
            <span class="stat-value">{{ activeUsers }}</span>
            <span class="stat-label">Active Users</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ todayActivities }}</span>
            <span class="stat-label">Today's Activities</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ alertCount }}</span>
            <span class="stat-label">Alerts</span>
          </div>
        </div>
        <div class="control-buttons">
          <button 
            @click="toggleAutoRefresh"
            class="auto-refresh-btn"
            :class="{ active: autoRefresh }"
          >
            <i class="fas" :class="autoRefresh ? 'fa-pause' : 'fa-play'"></i>
            {{ autoRefresh ? 'Pause' : 'Start' }} Auto-refresh
          </button>
          <button @click="refreshActivities" class="refresh-btn">
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': isRefreshing }"></i>
            Refresh
          </button>
        </div>
      </div>
    </div>

    <div class="monitor-filters">
      <div class="filter-row">
        <div class="search-group">
          <div class="search-input-wrapper">
            <i class="fas fa-search search-icon"></i>
            <input 
              v-model="searchQuery" 
              @input="handleSearch"
              type="text" 
              placeholder="Search activities by user, action, or resource..."
              class="search-input"
            >
          </div>
        </div>
        <div class="filter-controls">
          <select v-model="selectedType" @change="applyFilters" class="filter-select">
            <option value="all">All Types</option>
            <option value="user">User Activities</option>
            <option value="system">System Events</option>
            <option value="security">Security Events</option>
            <option value="campaign">Campaign Activities</option>
            <option value="financial">Financial Activities</option>
          </select>
          <select v-model="selectedSeverity" @change="applyFilters" class="filter-select">
            <option value="all">All Severities</option>
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
            <option value="critical">Critical</option>
          </select>
          <select v-model="timeRange" @change="applyTimeFilter" class="filter-select">
            <option value="realtime">Real-time</option>
            <option value="1h">Last Hour</option>
            <option value="6h">Last 6 Hours</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
          </select>
        </div>
      </div>
    </div>

    <div class="monitor-content">
      <div class="content-layout">
        <!-- Live Activity Feed -->
        <div class="activity-feed">
          <div class="feed-header">
            <h4 class="feed-title">
              <i class="fas fa-stream"></i>
              Live Activity Feed
              <span v-if="autoRefresh" class="live-indicator">
                <span class="live-dot"></span>
                LIVE
              </span>
            </h4>
            <div class="feed-controls">
              <button @click="clearFeed" class="clear-btn">
                <i class="fas fa-trash"></i>
                Clear
              </button>
              <button @click="exportActivities" class="export-btn">
                <i class="fas fa-download"></i>
                Export
              </button>
            </div>
          </div>

          <div class="feed-content">
            <div v-if="filteredActivities.length === 0" class="empty-feed">
              <div class="empty-icon">
                <i class="fas fa-stream"></i>
              </div>
              <div class="empty-title">No Activities</div>
              <div class="empty-description">
                {{ searchQuery ? 'No activities match your search criteria.' : 'No recent activities to display.' }}
              </div>
            </div>

            <div v-else class="activity-list">
              <div 
                v-for="activity in paginatedActivities" 
                :key="activity.id" 
                class="activity-item"
                :class="[activity.type, activity.severity]"
              >
                <div class="activity-indicator">
                  <div class="indicator-dot" :class="activity.severity">
                    <i class="indicator-icon" :class="getActivityIcon(activity.type)"></i>
                  </div>
                  <div class="indicator-line"></div>
                </div>
                <div class="activity-content">
                  <div class="activity-header">
                    <div class="activity-info">
                      <span class="activity-time">{{ formatTime(activity.timestamp) }}</span>
                      <span class="activity-user" v-if="activity.user">
                        <i class="fas fa-user"></i>
                        {{ activity.user }}
                      </span>
                      <span class="activity-type">
                        <i class="type-icon" :class="getTypeIcon(activity.type)"></i>
                        {{ formatType(activity.type) }}
                      </span>
                    </div>
                    <div class="activity-badges">
                      <span class="severity-badge" :class="activity.severity">
                        {{ formatSeverity(activity.severity) }}
                      </span>
                      <span v-if="activity.location" class="location-badge">
                        <i class="fas fa-map-marker-alt"></i>
                        {{ activity.location }}
                      </span>
                    </div>
                  </div>
                  <div class="activity-body">
                    <div class="activity-title">{{ activity.title }}</div>
                    <div class="activity-description" v-if="activity.description">
                      {{ activity.description }}
                    </div>
                    <div class="activity-metadata" v-if="activity.metadata">
                      <div class="metadata-items">
                        <span v-if="activity.metadata.resource" class="metadata-item">
                          <i class="fas fa-cube"></i>
                          {{ activity.metadata.resource }}
                        </span>
                        <span v-if="activity.metadata.ipAddress" class="metadata-item">
                          <i class="fas fa-globe"></i>
                          {{ activity.metadata.ipAddress }}
                        </span>
                        <span v-if="activity.metadata.userAgent" class="metadata-item">
                          <i class="fas fa-desktop"></i>
                          {{ getBrowserInfo(activity.metadata.userAgent) }}
                        </span>
                        <span v-if="activity.metadata.duration" class="metadata-item">
                          <i class="fas fa-clock"></i>
                          {{ activity.metadata.duration }}ms
                        </span>
                      </div>
                    </div>
                  </div>
                  <div class="activity-actions">
                    <button @click="viewActivityDetails(activity)" class="action-btn">
                      <i class="fas fa-eye"></i>
                      Details
                    </button>
                    <button v-if="activity.user" @click="viewUserProfile(activity.user)" class="action-btn">
                      <i class="fas fa-user"></i>
                      User Profile
                    </button>
                    <button v-if="activity.severity === 'error' || activity.severity === 'critical'" @click="createTicket(activity)" class="action-btn">
                      <i class="fas fa-ticket-alt"></i>
                      Create Ticket
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="filteredActivities.length > pageSize" class="feed-pagination">
              <button 
                @click="loadMore" 
                :disabled="isLoadingMore"
                class="load-more-btn"
              >
                <i v-if="isLoadingMore" class="fas fa-spinner fa-spin"></i>
                <i v-else class="fas fa-chevron-down"></i>
                {{ isLoadingMore ? 'Loading...' : 'Load More' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Activity Analytics Sidebar -->
        <div class="analytics-sidebar">
          <div class="sidebar-section">
            <h5 class="section-title">
              <i class="fas fa-chart-line"></i>
              Activity Trends
            </h5>
            <div class="trends-chart">
              <canvas ref="trendsChart" class="chart-canvas"></canvas>
            </div>
          </div>

          <div class="sidebar-section">
            <h5 class="section-title">
              <i class="fas fa-users"></i>
              Most Active Users
            </h5>
            <div class="active-users-list">
              <div 
                v-for="user in topActiveUsers" 
                :key="user.name" 
                class="user-item"
              >
                <div class="user-info">
                  <div class="user-avatar">
                    <img v-if="user.avatar" :src="user.avatar" :alt="user.name" class="avatar-img">
                    <div v-else class="avatar-placeholder">
                      {{ getInitials(user.name) }}
                    </div>
                  </div>
                  <div class="user-details">
                    <div class="user-name">{{ user.name }}</div>
                    <div class="user-role">{{ user.role }}</div>
                  </div>
                </div>
                <div class="user-activity-count">
                  {{ user.activityCount }}
                </div>
              </div>
            </div>
          </div>

          <div class="sidebar-section">
            <h5 class="section-title">
              <i class="fas fa-exclamation-triangle"></i>
              Recent Alerts
            </h5>
            <div class="alerts-list">
              <div 
                v-for="alert in recentAlerts" 
                :key="alert.id" 
                class="alert-item"
                :class="alert.severity"
              >
                <div class="alert-icon">
                  <i class="fas" :class="getAlertIcon(alert.severity)"></i>
                </div>
                <div class="alert-content">
                  <div class="alert-title">{{ alert.title }}</div>
                  <div class="alert-time">{{ formatRelativeTime(alert.timestamp) }}</div>
                </div>
                <button @click="dismissAlert(alert.id)" class="alert-dismiss">
                  <i class="fas fa-times"></i>
                </button>
              </div>
            </div>
          </div>

          <div class="sidebar-section">
            <h5 class="section-title">
              <i class="fas fa-chart-pie"></i>
              Activity Distribution
            </h5>
            <div class="distribution-chart">
              <div class="distribution-items">
                <div 
                  v-for="item in activityDistribution" 
                  :key="item.type" 
                  class="distribution-item"
                >
                  <div class="item-info">
                    <div class="item-color" :style="{ backgroundColor: item.color }"></div>
                    <span class="item-label">{{ formatType(item.type) }}</span>
                  </div>
                  <div class="item-stats">
                    <span class="item-count">{{ item.count }}</span>
                    <span class="item-percentage">{{ item.percentage }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Activity Details Modal -->
    <div v-if="showDetailsModal" class="modal-overlay" @click="closeDetailsModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">Activity Details</h3>
          <button @click="closeDetailsModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body" v-if="selectedActivity">
          <div class="activity-details">
            <div class="detail-section">
              <h4 class="detail-title">Basic Information</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label class="detail-label">Activity ID:</label>
                  <span class="detail-value">{{ selectedActivity.id }}</span>
                </div>
                <div class="detail-item">
                  <label class="detail-label">Timestamp:</label>
                  <span class="detail-value">{{ formatDateTime(selectedActivity.timestamp) }}</span>
                </div>
                <div class="detail-item">
                  <label class="detail-label">Type:</label>
                  <span class="type-badge" :class="selectedActivity.type">
                    {{ formatType(selectedActivity.type) }}
                  </span>
                </div>
                <div class="detail-item">
                  <label class="detail-label">Severity:</label>
                  <span class="severity-badge" :class="selectedActivity.severity">
                    {{ formatSeverity(selectedActivity.severity) }}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="detail-section" v-if="selectedActivity.user">
              <h4 class="detail-title">User Information</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label class="detail-label">User:</label>
                  <span class="detail-value">{{ selectedActivity.user }}</span>
                </div>
                <div class="detail-item" v-if="selectedActivity.userRole">
                  <label class="detail-label">Role:</label>
                  <span class="detail-value">{{ selectedActivity.userRole }}</span>
                </div>
                <div class="detail-item" v-if="selectedActivity.location">
                  <label class="detail-label">Location:</label>
                  <span class="detail-value">{{ selectedActivity.location }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-section">
              <h4 class="detail-title">Activity Details</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label class="detail-label">Title:</label>
                  <span class="detail-value">{{ selectedActivity.title }}</span>
                </div>
                <div class="detail-item" v-if="selectedActivity.description">
                  <label class="detail-label">Description:</label>
                  <span class="detail-value">{{ selectedActivity.description }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-section" v-if="selectedActivity.metadata">
              <h4 class="detail-title">Technical Details</h4>
              <div class="metadata-content">
                <pre class="metadata-json">{{ JSON.stringify(selectedActivity.metadata, null, 2) }}</pre>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="copyActivityDetails" class="btn-secondary">
            <i class="fas fa-copy"></i>
            Copy Details
          </button>
          <button @click="closeDetailsModal" class="btn-primary">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

interface Activity {
  id: string
  timestamp: Date
  type: 'user' | 'system' | 'security' | 'campaign' | 'financial'
  severity: 'info' | 'warning' | 'error' | 'critical'
  title: string
  description?: string
  user?: string
  userRole?: string
  location?: string
  metadata?: any
}

interface ActiveUser {
  name: string
  role: string
  avatar?: string
  activityCount: number
}

interface Alert {
  id: string
  title: string
  severity: 'warning' | 'error' | 'critical'
  timestamp: Date
}

interface ActivityDistribution {
  type: string
  count: number
  percentage: number
  color: string
}

const notificationStore = useNotificationStore()

// Reactive data
const searchQuery = ref('')
const selectedType = ref('all')
const selectedSeverity = ref('all')
const timeRange = ref('realtime')
const autoRefresh = ref(true)
const isRefreshing = ref(false)
const isLoadingMore = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const showDetailsModal = ref(false)
const selectedActivity = ref<Activity | null>(null)
const trendsChart = ref<HTMLCanvasElement | null>(null)

// Auto-refresh interval
let refreshInterval: NodeJS.Timeout | null = null

// Mock data
const activities = ref<Activity[]>([
  {
    id: 'act_001',
    timestamp: new Date(Date.now() - 1000 * 60 * 2),
    type: 'user',
    severity: 'info',
    title: 'User Login',
    description: 'Successful authentication',
    user: 'john.doe@example.com',
    userRole: 'Admin',
    location: 'New York, US',
    metadata: {
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      sessionId: 'sess_123'
    }
  },
  {
    id: 'act_002',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    type: 'security',
    severity: 'warning',
    title: 'Multiple Failed Login Attempts',
    description: 'Detected 5 failed login attempts from suspicious IP',
    location: 'Unknown',
    metadata: {
      ipAddress: '203.0.113.45',
      attemptCount: 5,
      blocked: true
    }
  },
  {
    id: 'act_003',
    timestamp: new Date(Date.now() - 1000 * 60 * 8),
    type: 'campaign',
    severity: 'info',
    title: 'Campaign Created',
    description: 'New advertising campaign "Summer Sale 2024" created',
    user: 'agency@example.com',
    userRole: 'Agency',
    location: 'London, UK',
    metadata: {
      campaignId: 'camp_456',
      budget: 5000,
      platform: 'Facebook'
    }
  },
  {
    id: 'act_004',
    timestamp: new Date(Date.now() - 1000 * 60 * 12),
    type: 'system',
    severity: 'error',
    title: 'Database Connection Failed',
    description: 'Failed to establish connection to primary database',
    metadata: {
      error: 'Connection timeout',
      retryCount: 3,
      duration: 5000
    }
  },
  {
    id: 'act_005',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    type: 'financial',
    severity: 'info',
    title: 'Payment Processed',
    description: 'Subscription payment processed successfully',
    user: 'billing@example.com',
    userRole: 'Admin',
    metadata: {
      amount: 1500,
      currency: 'USD',
      paymentMethod: 'credit_card',
      transactionId: 'txn_789'
    }
  }
])

const topActiveUsers = ref<ActiveUser[]>([
  { name: 'John Doe', role: 'Admin', activityCount: 45 },
  { name: 'Jane Smith', role: 'Agency', activityCount: 32 },
  { name: 'Mike Johnson', role: 'Media Buyer', activityCount: 28 },
  { name: 'Sarah Wilson', role: 'Tech Support', activityCount: 21 }
])

const recentAlerts = ref<Alert[]>([
  {
    id: 'alert_001',
    title: 'High CPU Usage Detected',
    severity: 'warning',
    timestamp: new Date(Date.now() - 1000 * 60 * 10)
  },
  {
    id: 'alert_002',
    title: 'Failed Payment Processing',
    severity: 'error',
    timestamp: new Date(Date.now() - 1000 * 60 * 25)
  },
  {
    id: 'alert_003',
    title: 'Security Breach Attempt',
    severity: 'critical',
    timestamp: new Date(Date.now() - 1000 * 60 * 45)
  }
])

// Computed properties
const filteredActivities = computed(() => {
  let filtered = activities.value

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(activity => 
      activity.title.toLowerCase().includes(query) ||
      activity.description?.toLowerCase().includes(query) ||
      activity.user?.toLowerCase().includes(query)
    )
  }

  // Type filter
  if (selectedType.value !== 'all') {
    filtered = filtered.filter(activity => activity.type === selectedType.value)
  }

  // Severity filter
  if (selectedSeverity.value !== 'all') {
    filtered = filtered.filter(activity => activity.severity === selectedSeverity.value)
  }

  // Time range filter
  if (timeRange.value !== 'realtime') {
    const now = new Date()
    let cutoff: Date
    
    switch (timeRange.value) {
      case '1h':
        cutoff = new Date(now.getTime() - 60 * 60 * 1000)
        break
      case '6h':
        cutoff = new Date(now.getTime() - 6 * 60 * 60 * 1000)
        break
      case '24h':
        cutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000)
        break
      case '7d':
        cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      default:
        cutoff = new Date(0)
    }
    
    filtered = filtered.filter(activity => activity.timestamp >= cutoff)
  }

  return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
})

const paginatedActivities = computed(() => {
  return filteredActivities.value.slice(0, currentPage.value * pageSize.value)
})

const activeUsers = computed(() => {
  const uniqueUsers = new Set()
  const recentTime = new Date(Date.now() - 30 * 60 * 1000) // Last 30 minutes
  
  activities.value.forEach(activity => {
    if (activity.user && activity.timestamp >= recentTime) {
      uniqueUsers.add(activity.user)
    }
  })
  
  return uniqueUsers.size
})

const todayActivities = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return activities.value.filter(activity => activity.timestamp >= today).length
})

const alertCount = computed(() => {
  return recentAlerts.value.length
})

const activityDistribution = computed((): ActivityDistribution[] => {
  const distribution = new Map<string, number>()
  const total = filteredActivities.value.length
  
  filteredActivities.value.forEach(activity => {
    distribution.set(activity.type, (distribution.get(activity.type) || 0) + 1)
  })
  
  const colors = {
    user: '#3B82F6',
    system: '#10B981',
    security: '#EF4444',
    campaign: '#8B5CF6',
    financial: '#F59E0B'
  }
  
  return Array.from(distribution.entries()).map(([type, count]) => ({
    type,
    count,
    percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    color: colors[type as keyof typeof colors] || '#6B7280'
  }))
})

// Methods
const handleSearch = () => {
  currentPage.value = 1
}

const applyFilters = () => {
  currentPage.value = 1
}

const applyTimeFilter = () => {
  currentPage.value = 1
}

const toggleAutoRefresh = () => {
  autoRefresh.value = !autoRefresh.value
  
  if (autoRefresh.value) {
    startAutoRefresh()
  } else {
    stopAutoRefresh()
  }
}

const startAutoRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
  
  refreshInterval = setInterval(() => {
    refreshActivities()
  }, 5000) // Refresh every 5 seconds
}

const stopAutoRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }
}

const refreshActivities = async () => {
  isRefreshing.value = true
  
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // Add some new mock activities
  const newActivity: Activity = {
    id: `act_${Date.now()}`,
    timestamp: new Date(),
    type: ['user', 'system', 'security', 'campaign', 'financial'][Math.floor(Math.random() * 5)] as Activity['type'],
    severity: ['info', 'warning', 'error'][Math.floor(Math.random() * 3)] as Activity['severity'],
    title: 'New Activity',
    description: 'This is a newly generated activity for demonstration',
    user: Math.random() > 0.5 ? 'demo@example.com' : undefined,
    metadata: { generated: true }
  }
  
  activities.value.unshift(newActivity)
  
  isRefreshing.value = false
  
  if (!autoRefresh.value) {
    notificationStore.addNotification({
      type: 'success',
      title: 'Activities Refreshed',
      message: 'Activity feed has been updated'
    })
  }
}

const clearFeed = () => {
  activities.value = []
  currentPage.value = 1
  
  notificationStore.addNotification({
    type: 'info',
    title: 'Feed Cleared',
    message: 'Activity feed has been cleared'
  })
}

const exportActivities = () => {
  console.log('Exporting activities:', filteredActivities.value)
  notificationStore.addNotification({
    type: 'success',
    title: 'Export Started',
    message: 'Activity export has been initiated'
  })
}

const loadMore = async () => {
  isLoadingMore.value = true
  
  // Simulate loading delay
  await new Promise(resolve => setTimeout(resolve, 500))
  
  currentPage.value++
  isLoadingMore.value = false
}

const viewActivityDetails = (activity: Activity) => {
  selectedActivity.value = activity
  showDetailsModal.value = true
}

const closeDetailsModal = () => {
  showDetailsModal.value = false
  selectedActivity.value = null
}

const viewUserProfile = (user: string) => {
  console.log('Viewing user profile:', user)
  notificationStore.addNotification({
    type: 'info',
    title: 'User Profile',
    message: `Opening profile for ${user}`
  })
}

const createTicket = (activity: Activity) => {
  console.log('Creating ticket for activity:', activity)
  notificationStore.addNotification({
    type: 'success',
    title: 'Ticket Created',
    message: `Support ticket created for activity: ${activity.title}`
  })
}

const dismissAlert = (alertId: string) => {
  const index = recentAlerts.value.findIndex(alert => alert.id === alertId)
  if (index !== -1) {
    recentAlerts.value.splice(index, 1)
  }
}

const copyActivityDetails = () => {
  if (selectedActivity.value) {
    const details = JSON.stringify(selectedActivity.value, null, 2)
    navigator.clipboard.writeText(details)
    notificationStore.addNotification({
      type: 'success',
      title: 'Copied',
      message: 'Activity details copied to clipboard'
    })
  }
}

// Utility functions
const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase()
}

const formatTime = (date: Date) => {
  return date.toLocaleTimeString()
}

const formatDateTime = (date: Date) => {
  return date.toLocaleString()
}

const formatRelativeTime = (date: Date) => {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

const formatType = (type: string) => {
  return type.charAt(0).toUpperCase() + type.slice(1)
}

const formatSeverity = (severity: string) => {
  return severity.charAt(0).toUpperCase() + severity.slice(1)
}

const getActivityIcon = (type: string) => {
  const iconMap = {
    user: 'fas fa-user',
    system: 'fas fa-cogs',
    security: 'fas fa-shield-alt',
    campaign: 'fas fa-bullhorn',
    financial: 'fas fa-dollar-sign'
  }
  return iconMap[type as keyof typeof iconMap] || 'fas fa-circle'
}

const getTypeIcon = (type: string) => {
  const iconMap = {
    user: 'fas fa-user',
    system: 'fas fa-server',
    security: 'fas fa-lock',
    campaign: 'fas fa-megaphone',
    financial: 'fas fa-credit-card'
  }
  return iconMap[type as keyof typeof iconMap] || 'fas fa-circle'
}

const getAlertIcon = (severity: string) => {
  const iconMap = {
    warning: 'fas fa-exclamation-triangle',
    error: 'fas fa-times-circle',
    critical: 'fas fa-exclamation-circle'
  }
  return iconMap[severity as keyof typeof iconMap] || 'fas fa-info-circle'
}

const getBrowserInfo = (userAgent: string) => {
  if (userAgent.includes('Chrome')) return 'Chrome'
  if (userAgent.includes('Firefox')) return 'Firefox'
  if (userAgent.includes('Safari')) return 'Safari'
  if (userAgent.includes('Edge')) return 'Edge'
  return 'Unknown Browser'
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
.activity-monitor {
  @apply bg-white rounded-lg shadow-sm border border-gray-200;
}

.monitor-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.monitor-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2;
}

.monitor-subtitle {
  @apply text-sm text-gray-600 mt-1;
}

.header-controls {
  @apply flex items-center gap-6;
}

.activity-stats {
  @apply flex items-center gap-6;
}

.stat-item {
  @apply text-center;
}

.stat-value {
  @apply block text-xl font-bold text-gray-900;
}

.stat-label {
  @apply text-xs text-gray-600;
}

.control-buttons {
  @apply flex items-center gap-3;
}

.auto-refresh-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.auto-refresh-btn.active {
  @apply bg-green-100 text-green-700 border-green-300;
}

.refresh-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.monitor-filters {
  @apply p-4 bg-gray-50 border-b border-gray-200;
}

.filter-row {
  @apply flex items-center gap-4;
}

.search-group {
  @apply flex-1;
}

.search-input-wrapper {
  @apply relative;
}

.search-icon {
  @apply absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400;
}

.search-input {
  @apply w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.filter-controls {
  @apply flex items-center gap-3;
}

.filter-select {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.monitor-content {
  @apply p-6;
}

.content-layout {
  @apply grid grid-cols-1 lg:grid-cols-3 gap-6;
}

.activity-feed {
  @apply lg:col-span-2 space-y-4;
}

.feed-header {
  @apply flex items-center justify-between;
}

.feed-title {
  @apply text-base font-semibold text-gray-900 flex items-center gap-2;
}

.live-indicator {
  @apply flex items-center gap-2 text-xs font-medium text-green-600;
}

.live-dot {
  @apply w-2 h-2 bg-green-500 rounded-full animate-pulse;
}

.feed-controls {
  @apply flex items-center gap-3;
}

.clear-btn,
.export-btn {
  @apply flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}

.feed-content {
  @apply space-y-4;
}

.empty-feed {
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

.activity-list {
  @apply space-y-4;
}

.activity-item {
  @apply flex gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200;
}

.activity-item.critical {
  @apply bg-red-50 border-red-200;
}

.activity-item.error {
  @apply bg-orange-50 border-orange-200;
}

.activity-indicator {
  @apply flex flex-col items-center;
}

.indicator-dot {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-white text-xs;
}

.indicator-dot.info {
  @apply bg-blue-500;
}

.indicator-dot.warning {
  @apply bg-yellow-500;
}

.indicator-dot.error {
  @apply bg-orange-500;
}

.indicator-dot.critical {
  @apply bg-red-500;
}

.indicator-line {
  @apply w-px h-full bg-gray-300 mt-2;
}

.activity-content {
  @apply flex-1 space-y-3;
}

.activity-header {
  @apply flex items-center justify-between;
}

.activity-info {
  @apply flex items-center gap-3 text-sm text-gray-600;
}

.activity-time {
  @apply font-medium text-gray-900;
}

.activity-user {
  @apply flex items-center gap-1;
}

.activity-type {
  @apply flex items-center gap-1;
}

.activity-badges {
  @apply flex items-center gap-2;
}

.severity-badge {
  @apply px-2 py-1 text-xs font-medium rounded-full;
}

.severity-badge.info {
  @apply bg-blue-100 text-blue-800;
}

.severity-badge.warning {
  @apply bg-yellow-100 text-yellow-800;
}

.severity-badge.error {
  @apply bg-orange-100 text-orange-800;
}

.severity-badge.critical {
  @apply bg-red-100 text-red-800;
}

.location-badge {
  @apply flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full;
}

.activity-body {
  @apply space-y-2;
}

.activity-title {
  @apply font-medium text-gray-900;
}

.activity-description {
  @apply text-sm text-gray-700;
}

.activity-metadata {
  @apply text-xs text-gray-600;
}

.metadata-items {
  @apply flex flex-wrap items-center gap-4;
}

.metadata-item {
  @apply flex items-center gap-1;
}

.activity-actions {
  @apply flex items-center gap-2;
}

.action-btn {
  @apply flex items-center gap-1 px-3 py-1 text-sm text-blue-600 hover:bg-blue-100 rounded transition-colors;
}

.feed-pagination {
  @apply text-center pt-4;
}

.load-more-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
}

.analytics-sidebar {
  @apply space-y-6;
}

.sidebar-section {
  @apply bg-gray-50 rounded-lg p-4;
}

.section-title {
  @apply text-sm font-semibold text-gray-900 flex items-center gap-2 mb-4;
}

.trends-chart {
  @apply h-32;
}

.chart-canvas {
  @apply w-full h-full;
}

.active-users-list {
  @apply space-y-3;
}

.user-item {
  @apply flex items-center justify-between;
}

.user-info {
  @apply flex items-center gap-3;
}

.user-avatar {
  @apply flex-shrink-0;
}

.avatar-img {
  @apply w-8 h-8 rounded-full object-cover;
}

.avatar-placeholder {
  @apply w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-xs font-medium text-gray-700;
}

.user-details {
  @apply min-w-0;
}

.user-name {
  @apply text-sm font-medium text-gray-900;
}

.user-role {
  @apply text-xs text-gray-600;
}

.user-activity-count {
  @apply text-sm font-bold text-blue-600;
}

.alerts-list {
  @apply space-y-3;
}

.alert-item {
  @apply flex items-center gap-3 p-3 rounded-lg;
}

.alert-item.warning {
  @apply bg-yellow-100;
}

.alert-item.error {
  @apply bg-orange-100;
}

.alert-item.critical {
  @apply bg-red-100;
}

.alert-icon {
  @apply flex-shrink-0 text-lg;
}

.alert-item.warning .alert-icon {
  @apply text-yellow-600;
}

.alert-item.error .alert-icon {
  @apply text-orange-600;
}

.alert-item.critical .alert-icon {
  @apply text-red-600;
}

.alert-content {
  @apply flex-1 min-w-0;
}

.alert-title {
  @apply text-sm font-medium text-gray-900;
}

.alert-time {
  @apply text-xs text-gray-600;
}

.alert-dismiss {
  @apply p-1 text-gray-400 hover:text-gray-600 rounded transition-colors;
}

.distribution-items {
  @apply space-y-3;
}

.distribution-item {
  @apply flex items-center justify-between;
}

.item-info {
  @apply flex items-center gap-2;
}

.item-color {
  @apply w-3 h-3 rounded-full;
}

.item-label {
  @apply text-sm text-gray-700;
}

.item-stats {
  @apply flex items-center gap-2 text-sm;
}

.item-count {
  @apply font-medium text-gray-900;
}

.item-percentage {
  @apply text-gray-600;
}

/* Modal Styles */
.modal-overlay {
  @apply fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50;
}

.modal-content {
  @apply bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden;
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
  @apply p-6 max-h-[70vh] overflow-y-auto;
}

.activity-details {
  @apply space-y-6;
}

.detail-section {
  @apply space-y-3;
}

.detail-title {
  @apply text-base font-semibold text-gray-900 border-b border-gray-200 pb-2;
}

.detail-grid {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4;
}

.detail-item {
  @apply space-y-1;
}

.detail-label {
  @apply text-sm font-medium text-gray-700;
}

.detail-value {
  @apply text-sm text-gray-900;
}

.type-badge {
  @apply inline-flex px-2 py-1 text-xs font-medium rounded-full;
}

.type-badge.user {
  @apply bg-blue-100 text-blue-800;
}

.type-badge.system {
  @apply bg-green-100 text-green-800;
}

.type-badge.security {
  @apply bg-red-100 text-red-800;
}

.type-badge.campaign {
  @apply bg-purple-100 text-purple-800;
}

.type-badge.financial {
  @apply bg-yellow-100 text-yellow-800;
}

.metadata-content {
  @apply bg-gray-50 rounded-lg p-4;
}

.metadata-json {
  @apply text-xs font-mono text-gray-700 whitespace-pre-wrap;
}

.modal-footer {
  @apply flex items-center justify-end gap-3 p-6 border-t border-gray-200;
}

.btn-secondary {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.btn-primary {
  @apply px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors;
}
</style>



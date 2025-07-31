<template>
  <div class="platform-health-monitor">
    <div class="monitor-header">
      <div class="header-content">
        <h3 class="monitor-title">
          <i class="fas fa-heartbeat"></i>
          Platform Health Monitor
        </h3>
        <p class="monitor-subtitle">Real-time system status and performance metrics</p>
      </div>
      <div class="header-actions">
        <div class="status-indicator" :class="overallHealthStatus">
          <div class="status-dot"></div>
          <span class="status-text">{{ formatHealthStatus(overallHealthStatus) }}</span>
        </div>
        <button @click="refreshHealth" class="refresh-btn" :disabled="loading">
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
        </button>
      </div>
    </div>

    <div class="monitor-content">
      <!-- System Overview -->
      <div class="system-overview">
        <div class="overview-grid">
          <div class="health-card">
            <div class="card-header">
              <div class="card-icon system">
                <i class="fas fa-server"></i>
              </div>
              <div class="card-info">
                <div class="card-title">System Health</div>
                <div class="card-status" :class="healthMetrics.system.status">
                  {{ healthMetrics.system.value }}%
                </div>
              </div>
            </div>
            <div class="card-details">
              <div class="detail-item">
                <span class="detail-label">CPU Usage:</span>
                <span class="detail-value">{{ healthMetrics.system.cpu }}%</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Memory:</span>
                <span class="detail-value">{{ healthMetrics.system.memory }}%</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Disk:</span>
                <span class="detail-value">{{ healthMetrics.system.disk }}%</span>
              </div>
            </div>
          </div>

          <div class="health-card">
            <div class="card-header">
              <div class="card-icon database">
                <i class="fas fa-database"></i>
              </div>
              <div class="card-info">
                <div class="card-title">Database</div>
                <div class="card-status" :class="healthMetrics.database.status">
                  {{ healthMetrics.database.responseTime }}ms
                </div>
              </div>
            </div>
            <div class="card-details">
              <div class="detail-item">
                <span class="detail-label">Connections:</span>
                <span class="detail-value">{{ healthMetrics.database.connections }}/{{ healthMetrics.database.maxConnections }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Queries/sec:</span>
                <span class="detail-value">{{ healthMetrics.database.queriesPerSecond }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Cache Hit:</span>
                <span class="detail-value">{{ healthMetrics.database.cacheHitRatio }}%</span>
              </div>
            </div>
          </div>

          <div class="health-card">
            <div class="card-header">
              <div class="card-icon api">
                <i class="fas fa-cloud"></i>
              </div>
              <div class="card-info">
                <div class="card-title">API Services</div>
                <div class="card-status" :class="healthMetrics.api.status">
                  {{ healthMetrics.api.uptime }}%
                </div>
              </div>
            </div>
            <div class="card-details">
              <div class="detail-item">
                <span class="detail-label">Requests/min:</span>
                <span class="detail-value">{{ healthMetrics.api.requestsPerMinute }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Avg Response:</span>
                <span class="detail-value">{{ healthMetrics.api.avgResponseTime }}ms</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Error Rate:</span>
                <span class="detail-value">{{ healthMetrics.api.errorRate }}%</span>
              </div>
            </div>
          </div>

          <div class="health-card">
            <div class="card-header">
              <div class="card-icon integrations">
                <i class="fas fa-puzzle-piece"></i>
              </div>
              <div class="card-info">
                <div class="card-title">Integrations</div>
                <div class="card-status" :class="healthMetrics.integrations.status">
                  {{ healthMetrics.integrations.activeCount }}/{{ healthMetrics.integrations.totalCount }}
                </div>
              </div>
            </div>
            <div class="card-details">
              <div class="detail-item">
                <span class="detail-label">Facebook:</span>
                <span class="detail-value" :class="getIntegrationStatus('facebook')">{{ getIntegrationStatusText('facebook') }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Google:</span>
                <span class="detail-value" :class="getIntegrationStatus('google')">{{ getIntegrationStatusText('google') }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">TikTok:</span>
                <span class="detail-value" :class="getIntegrationStatus('tiktok')">{{ getIntegrationStatusText('tiktok') }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Performance Metrics Chart -->
      <div class="performance-metrics">
        <div class="metrics-header">
          <h4 class="metrics-title">Performance Trends</h4>
          <div class="metrics-filters">
            <button 
              v-for="timeframe in timeframes" 
              :key="timeframe.value"
              @click="selectedTimeframe = timeframe.value"
              class="timeframe-btn"
              :class="{ active: selectedTimeframe === timeframe.value }"
            >
              {{ timeframe.label }}
            </button>
          </div>
        </div>
        <div class="chart-container">
          <canvas ref="performanceChart" class="performance-chart"></canvas>
        </div>
      </div>

      <!-- Service Status -->
      <div class="service-status">
        <h4 class="section-title">Service Status</h4>
        <div class="services-grid">
          <div v-for="service in services" :key="service.name" class="service-item">
            <div class="service-header">
              <div class="service-info">
                <div class="service-icon" :class="service.status">
                  <i :class="service.icon"></i>
                </div>
                <div class="service-details">
                  <div class="service-name">{{ service.name }}</div>
                  <div class="service-description">{{ service.description }}</div>
                </div>
              </div>
              <div class="service-status-badge" :class="service.status">
                {{ formatServiceStatus(service.status) }}
              </div>
            </div>
            <div class="service-metrics">
              <div class="metric">
                <span class="metric-label">Uptime:</span>
                <span class="metric-value">{{ service.uptime }}%</span>
              </div>
              <div class="metric">
                <span class="metric-label">Response:</span>
                <span class="metric-value">{{ service.responseTime }}ms</span>
              </div>
              <div class="metric">
                <span class="metric-label">Last Check:</span>
                <span class="metric-value">{{ formatTime(service.lastCheck) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Incidents -->
      <div class="recent-incidents">
        <div class="incidents-header">
          <h4 class="section-title">Recent Incidents</h4>
          <button @click="viewAllIncidents" class="view-all-btn">
            View All
          </button>
        </div>
        <div class="incidents-list">
          <div v-for="incident in recentIncidents" :key="incident.id" class="incident-item">
            <div class="incident-severity" :class="incident.severity">
              <i :class="getIncidentIcon(incident.severity)"></i>
            </div>
            <div class="incident-content">
              <div class="incident-title">{{ incident.title }}</div>
              <div class="incident-description">{{ incident.description }}</div>
              <div class="incident-meta">
                <span class="incident-time">{{ formatTime(incident.timestamp) }}</span>
                <span class="incident-duration">Duration: {{ incident.duration }}</span>
                <span class="incident-status" :class="incident.status">{{ formatIncidentStatus(incident.status) }}</span>
              </div>
            </div>
            <div class="incident-actions">
              <button @click="viewIncident(incident.id)" class="action-btn view">
                <i class="fas fa-eye"></i>
              </button>
              <button v-if="incident.status === 'open'" @click="resolveIncident(incident.id)" class="action-btn resolve">
                <i class="fas fa-check"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- System Alerts -->
      <div class="system-alerts">
        <div class="alerts-header">
          <h4 class="section-title">System Alerts</h4>
          <div class="alert-summary">
            <span class="alert-count critical">{{ alertCounts.critical }} Critical</span>
            <span class="alert-count warning">{{ alertCounts.warning }} Warning</span>
            <span class="alert-count info">{{ alertCounts.info }} Info</span>
          </div>
        </div>
        <div class="alerts-list">
          <div v-for="alert in systemAlerts" :key="alert.id" class="alert-item" :class="alert.severity">
            <div class="alert-icon">
              <i :class="getAlertIcon(alert.severity)"></i>
            </div>
            <div class="alert-content">
              <div class="alert-title">{{ alert.title }}</div>
              <div class="alert-message">{{ alert.message }}</div>
              <div class="alert-time">{{ formatTime(alert.timestamp) }}</div>
            </div>
            <div class="alert-actions">
              <button @click="acknowledgeAlert(alert.id)" class="acknowledge-btn">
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
import { ref, reactive, computed, onMounted, nextTick, onUnmounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

interface HealthMetrics {
  system: {
    status: 'healthy' | 'warning' | 'critical'
    value: number
    cpu: number
    memory: number
    disk: number
  }
  database: {
    status: 'healthy' | 'warning' | 'critical'
    responseTime: number
    connections: number
    maxConnections: number
    queriesPerSecond: number
    cacheHitRatio: number
  }
  api: {
    status: 'healthy' | 'warning' | 'critical'
    uptime: number
    requestsPerMinute: number
    avgResponseTime: number
    errorRate: number
  }
  integrations: {
    status: 'healthy' | 'warning' | 'critical'
    activeCount: number
    totalCount: number
    services: Record<string, 'online' | 'offline' | 'degraded'>
  }
}

interface Service {
  name: string
  description: string
  icon: string
  status: 'online' | 'offline' | 'degraded'
  uptime: number
  responseTime: number
  lastCheck: Date
}

interface Incident {
  id: string
  title: string
  description: string
  severity: 'critical' | 'major' | 'minor'
  status: 'open' | 'investigating' | 'resolved'
  timestamp: Date
  duration: string
}

interface Alert {
  id: string
  title: string
  message: string
  severity: 'critical' | 'warning' | 'info'
  timestamp: Date
}

const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const selectedTimeframe = ref('1h')
const performanceChart = ref<HTMLCanvasElement>()
const refreshInterval = ref<NodeJS.Timeout>()

const timeframes = [
  { value: '1h', label: '1H' },
  { value: '6h', label: '6H' },
  { value: '24h', label: '24H' },
  { value: '7d', label: '7D' }
]

const healthMetrics = reactive<HealthMetrics>({
  system: {
    status: 'healthy',
    value: 98,
    cpu: 45,
    memory: 67,
    disk: 23
  },
  database: {
    status: 'healthy',
    responseTime: 12,
    connections: 45,
    maxConnections: 100,
    queriesPerSecond: 1247,
    cacheHitRatio: 94
  },
  api: {
    status: 'warning',
    uptime: 99.2,
    requestsPerMinute: 3456,
    avgResponseTime: 156,
    errorRate: 0.8
  },
  integrations: {
    status: 'healthy',
    activeCount: 8,
    totalCount: 10,
    services: {
      facebook: 'online',
      google: 'online',
      tiktok: 'degraded',
      snapchat: 'online',
      twitter: 'offline'
    }
  }
})

const services = ref<Service[]>([
  {
    name: 'Authentication Service',
    description: 'User authentication and authorization',
    icon: 'fas fa-shield-alt',
    status: 'online',
    uptime: 99.9,
    responseTime: 45,
    lastCheck: new Date(Date.now() - 1000 * 60 * 2)
  },
  {
    name: 'Campaign Management',
    description: 'Campaign creation and management',
    icon: 'fas fa-bullhorn',
    status: 'online',
    uptime: 99.7,
    responseTime: 78,
    lastCheck: new Date(Date.now() - 1000 * 60 * 1)
  },
  {
    name: 'Analytics Engine',
    description: 'Data processing and analytics',
    icon: 'fas fa-chart-bar',
    status: 'degraded',
    uptime: 97.2,
    responseTime: 234,
    lastCheck: new Date(Date.now() - 1000 * 60 * 3)
  },
  {
    name: 'Payment Processing',
    description: 'Payment and billing services',
    icon: 'fas fa-credit-card',
    status: 'online',
    uptime: 99.8,
    responseTime: 67,
    lastCheck: new Date(Date.now() - 1000 * 60 * 1)
  }
])

const recentIncidents = ref<Incident[]>([
  {
    id: '1',
    title: 'API Response Time Degradation',
    description: 'Increased response times observed across API endpoints',
    severity: 'minor',
    status: 'investigating',
    timestamp: new Date(Date.now() - 1000 * 60 * 45),
    duration: '45 minutes'
  },
  {
    id: '2',
    title: 'Database Connection Pool Exhaustion',
    description: 'Temporary database connection issues resolved',
    severity: 'major',
    status: 'resolved',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3),
    duration: '15 minutes'
  },
  {
    id: '3',
    title: 'TikTok Integration Intermittent Failures',
    description: 'Sporadic failures in TikTok API integration',
    severity: 'minor',
    status: 'open',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
    duration: 'Ongoing'
  }
])

const systemAlerts = ref<Alert[]>([
  {
    id: '1',
    title: 'High Memory Usage',
    message: 'System memory usage has exceeded 80% threshold',
    severity: 'warning',
    timestamp: new Date(Date.now() - 1000 * 60 * 15)
  },
  {
    id: '2',
    title: 'API Rate Limit Approaching',
    message: 'Facebook API rate limit at 85% of daily quota',
    severity: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 30)
  },
  {
    id: '3',
    title: 'Disk Space Warning',
    message: 'Available disk space below 20% on primary storage',
    severity: 'critical',
    timestamp: new Date(Date.now() - 1000 * 60 * 60)
  }
])

// Computed properties
const overallHealthStatus = computed(() => {
  const statuses = [
    healthMetrics.system.status,
    healthMetrics.database.status,
    healthMetrics.api.status,
    healthMetrics.integrations.status
  ]
  
  if (statuses.includes('critical')) return 'critical'
  if (statuses.includes('warning')) return 'warning'
  return 'healthy'
})

const alertCounts = computed(() => {
  const counts = { critical: 0, warning: 0, info: 0 }
  systemAlerts.value.forEach(alert => {
    counts[alert.severity]++
  })
  return counts
})

// Methods
const refreshHealth = async () => {
  loading.value = true
  try {
    // Simulate API call to refresh health data
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update health metrics with new data
    // In real implementation, this would fetch from API
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Health Data Refreshed',
      message: 'Platform health metrics have been updated'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Refresh Failed',
      message: 'Failed to refresh health data'
    })
  } finally {
    loading.value = false
  }
}

const viewAllIncidents = () => {
  console.log('Viewing all incidents')
}

const viewIncident = (incidentId: string) => {
  console.log('Viewing incident:', incidentId)
}

const resolveIncident = (incidentId: string) => {
  const incident = recentIncidents.value.find(i => i.id === incidentId)
  if (incident) {
    incident.status = 'resolved'
    notificationStore.addNotification({
      type: 'success',
      title: 'Incident Resolved',
      message: `Incident "${incident.title}" has been marked as resolved`
    })
  }
}

const acknowledgeAlert = (alertId: string) => {
  console.log('Acknowledging alert:', alertId)
  notificationStore.addNotification({
    type: 'info',
    title: 'Alert Acknowledged',
    message: 'Alert has been acknowledged'
  })
}

const dismissAlert = (alertId: string) => {
  const index = systemAlerts.value.findIndex(alert => alert.id === alertId)
  if (index > -1) {
    systemAlerts.value.splice(index, 1)
  }
}

// Utility functions
const formatHealthStatus = (status: string) => {
  const statusMap = {
    healthy: 'Healthy',
    warning: 'Warning',
    critical: 'Critical'
  }
  return statusMap[status as keyof typeof statusMap] || status
}

const formatServiceStatus = (status: string) => {
  const statusMap = {
    online: 'Online',
    offline: 'Offline',
    degraded: 'Degraded'
  }
  return statusMap[status as keyof typeof statusMap] || status
}

const formatIncidentStatus = (status: string) => {
  const statusMap = {
    open: 'Open',
    investigating: 'Investigating',
    resolved: 'Resolved'
  }
  return statusMap[status as keyof typeof statusMap] || status
}

const getIntegrationStatus = (service: string) => {
  const status = healthMetrics.integrations.services[service]
  return status === 'online' ? 'text-green-600' : status === 'degraded' ? 'text-yellow-600' : 'text-red-600'
}

const getIntegrationStatusText = (service: string) => {
  const status = healthMetrics.integrations.services[service]
  return formatServiceStatus(status)
}

const getIncidentIcon = (severity: string) => {
  const icons = {
    critical: 'fas fa-exclamation-triangle',
    major: 'fas fa-exclamation-circle',
    minor: 'fas fa-info-circle'
  }
  return icons[severity as keyof typeof icons] || 'fas fa-bell'
}

const getAlertIcon = (severity: string) => {
  const icons = {
    critical: 'fas fa-exclamation-triangle',
    warning: 'fas fa-exclamation-circle',
    info: 'fas fa-info-circle'
  }
  return icons[severity as keyof typeof icons] || 'fas fa-bell'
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

const startAutoRefresh = () => {
  refreshInterval.value = setInterval(() => {
    refreshHealth()
  }, 30000) // Refresh every 30 seconds
}

const stopAutoRefresh = () => {
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value)
  }
}

// Lifecycle
onMounted(async () => {
  await nextTick()
  initializeChart()
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style scoped>
.platform-health-monitor {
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

.header-actions {
  @apply flex items-center gap-3;
}

.status-indicator {
  @apply flex items-center gap-2 px-3 py-2 rounded-lg;
}

.status-indicator.healthy {
  @apply bg-green-100 text-green-800;
}

.status-indicator.warning {
  @apply bg-yellow-100 text-yellow-800;
}

.status-indicator.critical {
  @apply bg-red-100 text-red-800;
}

.status-dot {
  @apply w-2 h-2 rounded-full;
}

.status-indicator.healthy .status-dot {
  @apply bg-green-500;
}

.status-indicator.warning .status-dot {
  @apply bg-yellow-500;
}

.status-indicator.critical .status-dot {
  @apply bg-red-500;
}

.status-text {
  @apply text-sm font-medium;
}

.refresh-btn {
  @apply p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors;
}

.refresh-btn:disabled {
  @apply opacity-50 cursor-not-allowed;
}

.monitor-content {
  @apply p-6 space-y-6;
}

.overview-grid {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4;
}

.health-card {
  @apply bg-gray-50 rounded-lg p-4;
}

.card-header {
  @apply flex items-center gap-3 mb-3;
}

.card-icon {
  @apply w-12 h-12 rounded-lg flex items-center justify-center text-white;
}

.card-icon.system {
  @apply bg-blue-500;
}

.card-icon.database {
  @apply bg-green-500;
}

.card-icon.api {
  @apply bg-purple-500;
}

.card-icon.integrations {
  @apply bg-orange-500;
}

.card-info {
  @apply flex-1;
}

.card-title {
  @apply font-medium text-gray-900;
}

.card-status {
  @apply text-2xl font-bold;
}

.card-status.healthy {
  @apply text-green-600;
}

.card-status.warning {
  @apply text-yellow-600;
}

.card-status.critical {
  @apply text-red-600;
}

.card-details {
  @apply space-y-2;
}

.detail-item {
  @apply flex justify-between text-sm;
}

.detail-label {
  @apply text-gray-600;
}

.detail-value {
  @apply font-medium text-gray-900;
}

.performance-metrics {
  @apply bg-gray-50 rounded-lg p-4;
}

.metrics-header {
  @apply flex items-center justify-between mb-4;
}

.metrics-title {
  @apply text-lg font-semibold text-gray-900;
}

.metrics-filters {
  @apply flex items-center gap-2;
}

.timeframe-btn {
  @apply px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.timeframe-btn.active {
  @apply bg-blue-500 text-white border-blue-500;
}

.chart-container {
  @apply h-64;
}

.performance-chart {
  @apply w-full h-full;
}

.section-title {
  @apply text-lg font-semibold text-gray-900 mb-4;
}

.services-grid {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4;
}

.service-item {
  @apply bg-gray-50 rounded-lg p-4;
}

.service-header {
  @apply flex items-center justify-between mb-3;
}

.service-info {
  @apply flex items-center gap-3;
}

.service-icon {
  @apply w-10 h-10 rounded-lg flex items-center justify-center text-white;
}

.service-icon.online {
  @apply bg-green-500;
}

.service-icon.offline {
  @apply bg-red-500;
}

.service-icon.degraded {
  @apply bg-yellow-500;
}

.service-details {
  @apply flex flex-col;
}

.service-name {
  @apply font-medium text-gray-900;
}

.service-description {
  @apply text-sm text-gray-600;
}

.service-status-badge {
  @apply px-2 py-1 rounded-full text-xs font-medium;
}

.service-status-badge.online {
  @apply bg-green-100 text-green-800;
}

.service-status-badge.offline {
  @apply bg-red-100 text-red-800;
}

.service-status-badge.degraded {
  @apply bg-yellow-100 text-yellow-800;
}

.service-metrics {
  @apply grid grid-cols-3 gap-2;
}

.metric {
  @apply text-center;
}

.metric-label {
  @apply text-xs text-gray-600;
}

.metric-value {
  @apply text-sm font-medium text-gray-900;
}

.recent-incidents {
  @apply bg-gray-50 rounded-lg p-4;
}

.incidents-header {
  @apply flex items-center justify-between mb-4;
}

.view-all-btn {
  @apply px-3 py-2 text-sm text-blue-600 hover:bg-blue-100 rounded-lg transition-colors;
}

.incidents-list {
  @apply space-y-3;
}

.incident-item {
  @apply flex items-start gap-3 p-3 bg-white rounded-lg;
}

.incident-severity {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-white;
}

.incident-severity.critical {
  @apply bg-red-500;
}

.incident-severity.major {
  @apply bg-orange-500;
}

.incident-severity.minor {
  @apply bg-yellow-500;
}

.incident-content {
  @apply flex-1;
}

.incident-title {
  @apply font-medium text-gray-900;
}

.incident-description {
  @apply text-sm text-gray-600 mt-1;
}

.incident-meta {
  @apply flex items-center gap-3 mt-2 text-xs text-gray-500;
}

.incident-status {
  @apply px-2 py-1 rounded-full font-medium;
}

.incident-status.open {
  @apply bg-red-100 text-red-800;
}

.incident-status.investigating {
  @apply bg-yellow-100 text-yellow-800;
}

.incident-status.resolved {
  @apply bg-green-100 text-green-800;
}

.incident-actions {
  @apply flex items-center gap-2;
}

.action-btn {
  @apply p-2 rounded-lg transition-colors;
}

.action-btn.view {
  @apply text-blue-600 hover:bg-blue-100;
}

.action-btn.resolve {
  @apply text-green-600 hover:bg-green-100;
}

.system-alerts {
  @apply bg-gray-50 rounded-lg p-4;
}

.alerts-header {
  @apply flex items-center justify-between mb-4;
}

.alert-summary {
  @apply flex items-center gap-4;
}

.alert-count {
  @apply text-sm font-medium;
}

.alert-count.critical {
  @apply text-red-600;
}

.alert-count.warning {
  @apply text-yellow-600;
}

.alert-count.info {
  @apply text-blue-600;
}

.alerts-list {
  @apply space-y-3;
}

.alert-item {
  @apply flex items-start gap-3 p-3 bg-white rounded-lg border-l-4;
}

.alert-item.critical {
  @apply border-red-500;
}

.alert-item.warning {
  @apply border-yellow-500;
}

.alert-item.info {
  @apply border-blue-500;
}

.alert-icon {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-white;
}

.alert-item.critical .alert-icon {
  @apply bg-red-500;
}

.alert-item.warning .alert-icon {
  @apply bg-yellow-500;
}

.alert-item.info .alert-icon {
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

.acknowledge-btn {
  @apply p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors;
}

.dismiss-btn {
  @apply p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}
</style>



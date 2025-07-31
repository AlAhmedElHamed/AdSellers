<template>
  <div class="system-monitoring">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">System Monitoring</h1>
        <p class="page-subtitle">Real-time system health, performance metrics, and infrastructure monitoring</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="exportReport">
          <i class="fas fa-download"></i>
          Export Report
        </button>
        <button class="btn btn-secondary" @click="refreshData">
          <i class="fas fa-sync" :class="{ 'fa-spin': isRefreshing }"></i>
          Refresh
        </button>
        <button class="btn btn-primary" @click="openAlertSettings">
          <i class="fas fa-bell"></i>
          Alert Settings
        </button>
      </div>
    </div>

    <!-- System Status Overview -->
    <div class="status-overview">
      <div class="status-cards">
        <div class="status-card" :class="systemHealth.overall.status">
          <div class="status-icon">
            <i :class="getStatusIcon(systemHealth.overall.status)"></i>
          </div>
          <div class="status-content">
            <h3>System Health</h3>
            <p class="status-value">{{ systemHealth.overall.score }}%</p>
            <p class="status-label">{{ formatStatus(systemHealth.overall.status) }}</p>
          </div>
        </div>
        
        <div class="status-card" :class="systemHealth.uptime.status">
          <div class="status-icon">
            <i class="fas fa-clock"></i>
          </div>
          <div class="status-content">
            <h3>Uptime</h3>
            <p class="status-value">{{ systemHealth.uptime.value }}</p>
            <p class="status-label">{{ systemHealth.uptime.description }}</p>
          </div>
        </div>
        
        <div class="status-card" :class="systemHealth.performance.status">
          <div class="status-icon">
            <i class="fas fa-tachometer-alt"></i>
          </div>
          <div class="status-content">
            <h3>Performance</h3>
            <p class="status-value">{{ systemHealth.performance.score }}%</p>
            <p class="status-label">{{ systemHealth.performance.description }}</p>
          </div>
        </div>
        
        <div class="status-card" :class="systemHealth.security.status">
          <div class="status-icon">
            <i class="fas fa-shield-alt"></i>
          </div>
          <div class="status-content">
            <h3>Security</h3>
            <p class="status-value">{{ systemHealth.security.score }}%</p>
            <p class="status-label">{{ systemHealth.security.description }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Monitoring Dashboard -->
    <div class="monitoring-dashboard">
      <!-- Real-time Metrics -->
      <div class="metrics-section">
        <div class="section-header">
          <h2>Real-time Metrics</h2>
          <div class="time-range-selector">
            <button 
              v-for="range in timeRanges" 
              :key="range.value"
              class="time-btn" 
              :class="{ active: selectedTimeRange === range.value }"
              @click="selectedTimeRange = range.value"
            >
              {{ range.label }}
            </button>
          </div>
        </div>
        
        <div class="metrics-grid">
          <!-- CPU Usage -->
          <div class="metric-card">
            <div class="metric-header">
              <h3>CPU Usage</h3>
              <span class="metric-value" :class="getCpuStatusClass(metrics.cpu.current)">{{ metrics.cpu.current }}%</span>
            </div>
            <div class="metric-chart">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: metrics.cpu.current + '%' }"></div>
              </div>
              <div class="metric-details">
                <span>Avg: {{ metrics.cpu.average }}%</span>
                <span>Peak: {{ metrics.cpu.peak }}%</span>
              </div>
            </div>
          </div>
          
          <!-- Memory Usage -->
          <div class="metric-card">
            <div class="metric-header">
              <h3>Memory Usage</h3>
              <span class="metric-value" :class="getMemoryStatusClass(metrics.memory.percentage)">{{ metrics.memory.percentage }}%</span>
            </div>
            <div class="metric-chart">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: metrics.memory.percentage + '%' }"></div>
              </div>
              <div class="metric-details">
                <span>Used: {{ metrics.memory.used }} GB</span>
                <span>Total: {{ metrics.memory.total }} GB</span>
              </div>
            </div>
          </div>
          
          <!-- Disk Usage -->
          <div class="metric-card">
            <div class="metric-header">
              <h3>Disk Usage</h3>
              <span class="metric-value" :class="getDiskStatusClass(metrics.disk.percentage)">{{ metrics.disk.percentage }}%</span>
            </div>
            <div class="metric-chart">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: metrics.disk.percentage + '%' }"></div>
              </div>
              <div class="metric-details">
                <span>Used: {{ metrics.disk.used }} TB</span>
                <span>Free: {{ metrics.disk.free }} TB</span>
              </div>
            </div>
          </div>
          
          <!-- Network Traffic -->
          <div class="metric-card">
            <div class="metric-header">
              <h3>Network Traffic</h3>
              <span class="metric-value">{{ metrics.network.current }} Mbps</span>
            </div>
            <div class="metric-chart">
              <div class="network-stats">
                <div class="stat-item">
                  <span class="stat-label">Inbound:</span>
                  <span class="stat-value">{{ metrics.network.inbound }} Mbps</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">Outbound:</span>
                  <span class="stat-value">{{ metrics.network.outbound }} Mbps</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Service Status -->
      <div class="services-section">
        <div class="section-header">
          <h2>Service Status</h2>
          <button class="btn btn-secondary btn-sm" @click="checkAllServices">
            <i class="fas fa-sync"></i>
            Check All
          </button>
        </div>
        
        <div class="services-grid">
          <div v-for="service in services" :key="service.id" class="service-card">
            <div class="service-header">
              <div class="service-info">
                <h3>{{ service.name }}</h3>
                <p>{{ service.description }}</p>
              </div>
              <div class="service-status">
                <span class="status-indicator" :class="service.status"></span>
                <span class="status-text">{{ formatStatus(service.status) }}</span>
              </div>
            </div>
            <div class="service-metrics">
              <div class="metric-item">
                <label>Response Time:</label>
                <span>{{ service.responseTime }}ms</span>
              </div>
              <div class="metric-item">
                <label>Uptime:</label>
                <span>{{ service.uptime }}%</span>
              </div>
              <div class="metric-item">
                <label>Last Check:</label>
                <span>{{ formatTime(service.lastCheck) }}</span>
              </div>
            </div>
            <div class="service-actions">
              <button class="btn btn-secondary btn-sm" @click="restartService(service)">
                <i class="fas fa-redo"></i>
                Restart
              </button>
              <button class="btn btn-secondary btn-sm" @click="viewServiceLogs(service)">
                <i class="fas fa-file-alt"></i>
                Logs
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Database Monitoring -->
      <div class="database-section">
        <div class="section-header">
          <h2>Database Performance</h2>
          <div class="db-selector">
            <select v-model="selectedDatabase" class="form-control">
              <option v-for="db in databases" :key="db.id" :value="db.id">
                {{ db.name }}
              </option>
            </select>
          </div>
        </div>
        
        <div class="database-metrics">
          <div class="db-metric-card">
            <h3>Connections</h3>
            <div class="metric-value">{{ currentDatabase.connections.active }}/{{ currentDatabase.connections.max }}</div>
            <div class="metric-progress">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: (currentDatabase.connections.active / currentDatabase.connections.max * 100) + '%' }"></div>
              </div>
            </div>
          </div>
          
          <div class="db-metric-card">
            <h3>Query Performance</h3>
            <div class="metric-value">{{ currentDatabase.queryPerformance.avgTime }}ms</div>
            <div class="metric-details">
              <span>Slow Queries: {{ currentDatabase.queryPerformance.slowQueries }}</span>
            </div>
          </div>
          
          <div class="db-metric-card">
            <h3>Storage</h3>
            <div class="metric-value">{{ currentDatabase.storage.used }} GB</div>
            <div class="metric-details">
              <span>Growth: +{{ currentDatabase.storage.growth }} GB/day</span>
            </div>
          </div>
          
          <div class="db-metric-card">
            <h3>Replication Lag</h3>
            <div class="metric-value">{{ currentDatabase.replication.lag }}ms</div>
            <div class="metric-details">
              <span>Status: {{ currentDatabase.replication.status }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Alerts -->
      <div class="alerts-section">
        <div class="section-header">
          <h2>Recent Alerts</h2>
          <div class="alert-filters">
            <button 
              v-for="severity in alertSeverities" 
              :key="severity"
              class="filter-btn" 
              :class="{ active: selectedSeverity === severity }"
              @click="selectedSeverity = selectedSeverity === severity ? null : severity"
            >
              {{ severity }}
            </button>
          </div>
        </div>
        
        <div class="alerts-list">
          <div v-for="alert in filteredAlerts" :key="alert.id" class="alert-item" :class="alert.severity">
            <div class="alert-icon">
              <i :class="getAlertIcon(alert.severity)"></i>
            </div>
            <div class="alert-content">
              <h4>{{ alert.title }}</h4>
              <p>{{ alert.message }}</p>
              <div class="alert-meta">
                <span class="alert-time">{{ formatTime(alert.timestamp) }}</span>
                <span class="alert-source">{{ alert.source }}</span>
              </div>
            </div>
            <div class="alert-actions">
              <button class="btn btn-secondary btn-sm" @click="acknowledgeAlert(alert)" v-if="!alert.acknowledged">
                <i class="fas fa-check"></i>
                Acknowledge
              </button>
              <button class="btn btn-secondary btn-sm" @click="resolveAlert(alert)" v-if="alert.acknowledged && !alert.resolved">
                <i class="fas fa-times"></i>
                Resolve
              </button>
            </div>
          </div>
          
          <div v-if="filteredAlerts.length === 0" class="no-alerts">
            <i class="fas fa-check-circle"></i>
            <p>No alerts matching the current filter</p>
          </div>
        </div>
      </div>

      <!-- System Logs -->
      <div class="logs-section">
        <div class="section-header">
          <h2>System Logs</h2>
          <div class="log-controls">
            <select v-model="selectedLogLevel" class="form-control">
              <option value="all">All Levels</option>
              <option value="error">Error</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
              <option value="debug">Debug</option>
            </select>
            <button class="btn btn-secondary btn-sm" @click="clearLogs">
              <i class="fas fa-trash"></i>
              Clear
            </button>
            <button class="btn btn-secondary btn-sm" @click="downloadLogs">
              <i class="fas fa-download"></i>
              Download
            </button>
          </div>
        </div>
        
        <div class="logs-container">
          <div class="log-entry" v-for="log in filteredLogs" :key="log.id" :class="log.level">
            <span class="log-timestamp">{{ formatLogTime(log.timestamp) }}</span>
            <span class="log-level">{{ log.level.toUpperCase() }}</span>
            <span class="log-source">{{ log.source }}</span>
            <span class="log-message">{{ log.message }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// Reactive data
const isRefreshing = ref(false)
const selectedTimeRange = ref('1h')
const selectedDatabase = ref(1)
const selectedSeverity = ref(null)
const selectedLogLevel = ref('all')

// Time ranges
const timeRanges = [
  { label: '1H', value: '1h' },
  { label: '6H', value: '6h' },
  { label: '24H', value: '24h' },
  { label: '7D', value: '7d' },
  { label: '30D', value: '30d' }
]

// Alert severities
const alertSeverities = ['critical', 'warning', 'info']

// System health data
const systemHealth = reactive({
  overall: {
    score: 94,
    status: 'healthy'
  },
  uptime: {
    value: '99.9%',
    status: 'healthy',
    description: '45 days, 12 hours'
  },
  performance: {
    score: 87,
    status: 'warning',
    description: 'Some optimization needed'
  },
  security: {
    score: 98,
    status: 'healthy',
    description: 'All systems secure'
  }
})

// Real-time metrics
const metrics = reactive({
  cpu: {
    current: 45,
    average: 38,
    peak: 72
  },
  memory: {
    percentage: 68,
    used: 13.6,
    total: 20
  },
  disk: {
    percentage: 34,
    used: 1.7,
    free: 3.3
  },
  network: {
    current: 125,
    inbound: 78,
    outbound: 47
  }
})

// Services data
const services = ref([
  {
    id: 1,
    name: 'Web Server',
    description: 'Main application server',
    status: 'healthy',
    responseTime: 45,
    uptime: 99.9,
    lastCheck: new Date(Date.now() - 2 * 60 * 1000)
  },
  {
    id: 2,
    name: 'Database',
    description: 'Primary database server',
    status: 'healthy',
    responseTime: 12,
    uptime: 99.8,
    lastCheck: new Date(Date.now() - 1 * 60 * 1000)
  },
  {
    id: 3,
    name: 'Cache Server',
    description: 'Redis cache server',
    status: 'warning',
    responseTime: 156,
    uptime: 98.5,
    lastCheck: new Date(Date.now() - 3 * 60 * 1000)
  },
  {
    id: 4,
    name: 'API Gateway',
    description: 'External API gateway',
    status: 'healthy',
    responseTime: 23,
    uptime: 99.7,
    lastCheck: new Date(Date.now() - 1 * 60 * 1000)
  },
  {
    id: 5,
    name: 'Message Queue',
    description: 'Background job processing',
    status: 'critical',
    responseTime: 2340,
    uptime: 85.2,
    lastCheck: new Date(Date.now() - 5 * 60 * 1000)
  },
  {
    id: 6,
    name: 'File Storage',
    description: 'File upload and storage service',
    status: 'healthy',
    responseTime: 89,
    uptime: 99.6,
    lastCheck: new Date(Date.now() - 2 * 60 * 1000)
  }
])

// Database data
const databases = ref([
  {
    id: 1,
    name: 'Primary Database',
    connections: { active: 45, max: 100 },
    queryPerformance: { avgTime: 23, slowQueries: 3 },
    storage: { used: 245, growth: 2.3 },
    replication: { lag: 12, status: 'healthy' }
  },
  {
    id: 2,
    name: 'Analytics Database',
    connections: { active: 23, max: 50 },
    queryPerformance: { avgTime: 156, slowQueries: 12 },
    storage: { used: 1240, growth: 15.7 },
    replication: { lag: 45, status: 'warning' }
  }
])

// Alerts data
const alerts = ref([
  {
    id: 1,
    title: 'High Memory Usage',
    message: 'Memory usage has exceeded 80% for the past 10 minutes',
    severity: 'warning',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    source: 'System Monitor',
    acknowledged: false,
    resolved: false
  },
  {
    id: 2,
    title: 'Message Queue Failure',
    message: 'Message queue service is not responding',
    severity: 'critical',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    source: 'Service Monitor',
    acknowledged: false,
    resolved: false
  },
  {
    id: 3,
    title: 'SSL Certificate Expiring',
    message: 'SSL certificate will expire in 7 days',
    severity: 'warning',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    source: 'Security Monitor',
    acknowledged: true,
    resolved: false
  },
  {
    id: 4,
    title: 'Backup Completed',
    message: 'Daily backup completed successfully',
    severity: 'info',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
    source: 'Backup Service',
    acknowledged: true,
    resolved: true
  }
])

// System logs
const logs = ref([
  {
    id: 1,
    timestamp: new Date(Date.now() - 1 * 60 * 1000),
    level: 'error',
    source: 'web-server',
    message: 'Failed to connect to database: connection timeout'
  },
  {
    id: 2,
    timestamp: new Date(Date.now() - 2 * 60 * 1000),
    level: 'warning',
    source: 'cache-server',
    message: 'Cache hit ratio below threshold: 65%'
  },
  {
    id: 3,
    timestamp: new Date(Date.now() - 3 * 60 * 1000),
    level: 'info',
    source: 'api-gateway',
    message: 'Rate limit applied to client 192.168.1.100'
  },
  {
    id: 4,
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    level: 'debug',
    source: 'auth-service',
    message: 'User authentication successful for user ID 12345'
  },
  {
    id: 5,
    timestamp: new Date(Date.now() - 8 * 60 * 1000),
    level: 'info',
    source: 'backup-service',
    message: 'Scheduled backup started for database primary'
  }
])

// Computed properties
const currentDatabase = computed(() => {
  return databases.value.find(db => db.id === selectedDatabase.value) || databases.value[0]
})

const filteredAlerts = computed(() => {
  if (!selectedSeverity.value) return alerts.value
  return alerts.value.filter(alert => alert.severity === selectedSeverity.value)
})

const filteredLogs = computed(() => {
  if (selectedLogLevel.value === 'all') return logs.value
  return logs.value.filter(log => log.level === selectedLogLevel.value)
})

// Methods
const refreshData = () => {
  isRefreshing.value = true
  // Simulate API call
  setTimeout(() => {
    isRefreshing.value = false
    notificationStore.addNotification({
      type: 'success',
      title: 'Data Refreshed',
      message: 'System monitoring data has been updated.'
    })
  }, 2000)
}

const exportReport = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Exporting Report',
    message: 'System monitoring report is being generated...'
  })
}

const openAlertSettings = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Alert Settings',
    message: 'Alert configuration dialog would open here.'
  })
}

const checkAllServices = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Checking Services',
    message: 'Running health checks on all services...'
  })
}

const restartService = (service) => {
  if (confirm(`Are you sure you want to restart ${service.name}?`)) {
    notificationStore.addNotification({
      type: 'warning',
      title: 'Service Restart',
      message: `Restarting ${service.name}...`
    })
  }
}

const viewServiceLogs = (service) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Service Logs',
    message: `Opening logs for ${service.name}...`
  })
}

const acknowledgeAlert = (alert) => {
  alert.acknowledged = true
  notificationStore.addNotification({
    type: 'success',
    title: 'Alert Acknowledged',
    message: `Alert "${alert.title}" has been acknowledged.`
  })
}

const resolveAlert = (alert) => {
  alert.resolved = true
  notificationStore.addNotification({
    type: 'success',
    title: 'Alert Resolved',
    message: `Alert "${alert.title}" has been resolved.`
  })
}

const clearLogs = () => {
  if (confirm('Are you sure you want to clear all logs?')) {
    logs.value = []
    notificationStore.addNotification({
      type: 'success',
      title: 'Logs Cleared',
      message: 'All system logs have been cleared.'
    })
  }
}

const downloadLogs = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Downloading Logs',
    message: 'System logs are being prepared for download...'
  })
}

// Utility functions
const getStatusIcon = (status) => {
  const icons = {
    healthy: 'fas fa-check-circle',
    warning: 'fas fa-exclamation-triangle',
    critical: 'fas fa-times-circle'
  }
  return icons[status] || 'fas fa-question-circle'
}

const formatStatus = (status) => {
  const statusMap = {
    healthy: 'Healthy',
    warning: 'Warning',
    critical: 'Critical'
  }
  return statusMap[status] || status
}

const getCpuStatusClass = (value) => {
  if (value >= 80) return 'critical'
  if (value >= 60) return 'warning'
  return 'healthy'
}

const getMemoryStatusClass = (value) => {
  if (value >= 85) return 'critical'
  if (value >= 70) return 'warning'
  return 'healthy'
}

const getDiskStatusClass = (value) => {
  if (value >= 90) return 'critical'
  if (value >= 75) return 'warning'
  return 'healthy'
}

const getAlertIcon = (severity) => {
  const icons = {
    critical: 'fas fa-exclamation-circle',
    warning: 'fas fa-exclamation-triangle',
    info: 'fas fa-info-circle'
  }
  return icons[severity] || 'fas fa-bell'
}

const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatLogTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// Auto-refresh data every 30 seconds
let refreshInterval

onMounted(() => {
  refreshInterval = setInterval(() => {
    // Simulate real-time data updates
    metrics.cpu.current = Math.floor(Math.random() * 30) + 30
    metrics.memory.percentage = Math.floor(Math.random() * 20) + 60
    metrics.network.current = Math.floor(Math.random() * 50) + 100
  }, 30000)
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.system-monitoring {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.header-content h1 {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.header-content p {
  color: #6b7280;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* Status Overview */
.status-overview {
  margin-bottom: 32px;
}

.status-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.status-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.2s;
}

.status-card.healthy {
  border-left: 4px solid #10b981;
}

.status-card.warning {
  border-left: 4px solid #f59e0b;
}

.status-card.critical {
  border-left: 4px solid #ef4444;
}

.status-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.status-card.healthy .status-icon {
  background: #d1fae5;
  color: #065f46;
}

.status-card.warning .status-icon {
  background: #fef3c7;
  color: #92400e;
}

.status-card.critical .status-icon {
  background: #fee2e2;
  color: #991b1b;
}

.status-content h3 {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  margin: 0 0 4px 0;
}

.status-value {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.status-label {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

/* Monitoring Dashboard */
.monitoring-dashboard {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

/* Time Range Selector */
.time-range-selector {
  display: flex;
  gap: 4px;
  background: #f3f4f6;
  border-radius: 8px;
  padding: 4px;
}

.time-btn {
  padding: 6px 12px;
  background: none;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
}

.time-btn:hover {
  color: #374151;
}

.time-btn.active {
  background: white;
  color: #3b82f6;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

/* Metrics Grid */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.metric-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.metric-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.metric-value {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
}

.metric-value.healthy {
  color: #10b981;
}

.metric-value.warning {
  color: #f59e0b;
}

.metric-value.critical {
  color: #ef4444;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 12px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981, #3b82f6);
  transition: width 0.3s ease;
}

.metric-details {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #6b7280;
}

.network-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  font-size: 12px;
  color: #6b7280;
}

.stat-value {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

/* Services Grid */
.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 20px;
}

.service-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.service-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.service-info h3 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.service-info p {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.service-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.status-indicator.healthy {
  background-color: #10b981;
}

.status-indicator.warning {
  background-color: #f59e0b;
}

.status-indicator.critical {
  background-color: #ef4444;
}

.status-text {
  font-size: 12px;
  font-weight: 500;
  color: #374151;
}

.service-metrics {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
}

.metric-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.metric-item label {
  color: #6b7280;
  font-weight: 500;
}

.metric-item span {
  color: #111827;
  font-weight: 600;
}

.service-actions {
  display: flex;
  gap: 8px;
}

/* Database Section */
.db-selector {
  min-width: 200px;
}

.database-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.db-metric-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.db-metric-card h3 {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  margin: 0 0 8px 0;
}

.db-metric-card .metric-value {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 12px;
}

.metric-progress {
  margin-bottom: 8px;
}

.db-metric-card .metric-details {
  font-size: 12px;
  color: #6b7280;
}

/* Alerts Section */
.alert-filters {
  display: flex;
  gap: 8px;
}

.filter-btn {
  padding: 6px 12px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
  text-transform: capitalize;
}

.filter-btn:hover {
  background: #e5e7eb;
}

.filter-btn.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.alerts-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.alert-item.critical {
  border-left: 4px solid #ef4444;
}

.alert-item.warning {
  border-left: 4px solid #f59e0b;
}

.alert-item.info {
  border-left: 4px solid #3b82f6;
}

.alert-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.alert-item.critical .alert-icon {
  background: #fee2e2;
  color: #991b1b;
}

.alert-item.warning .alert-icon {
  background: #fef3c7;
  color: #92400e;
}

.alert-item.info .alert-icon {
  background: #dbeafe;
  color: #1e40af;
}

.alert-content {
  flex: 1;
}

.alert-content h4 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.alert-content p {
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 8px 0;
}

.alert-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #9ca3af;
}

.alert-actions {
  display: flex;
  gap: 8px;
}

.no-alerts {
  text-align: center;
  padding: 40px;
  color: #6b7280;
}

.no-alerts i {
  font-size: 48px;
  margin-bottom: 16px;
  color: #10b981;
}

/* Logs Section */
.log-controls {
  display: flex;
  gap: 12px;
  align-items: center;
}

.log-controls .form-control {
  min-width: 150px;
}

.logs-container {
  background: #1f2937;
  border-radius: 8px;
  padding: 16px;
  max-height: 400px;
  overflow-y: auto;
  font-family: 'Courier New', monospace;
}

.log-entry {
  display: flex;
  gap: 12px;
  padding: 4px 0;
  font-size: 12px;
  border-bottom: 1px solid #374151;
}

.log-entry:last-child {
  border-bottom: none;
}

.log-timestamp {
  color: #9ca3af;
  min-width: 120px;
}

.log-level {
  min-width: 60px;
  font-weight: 600;
}

.log-entry.error .log-level {
  color: #ef4444;
}

.log-entry.warning .log-level {
  color: #f59e0b;
}

.log-entry.info .log-level {
  color: #3b82f6;
}

.log-entry.debug .log-level {
  color: #6b7280;
}

.log-source {
  color: #10b981;
  min-width: 100px;
}

.log-message {
  color: #f3f4f6;
  flex: 1;
}

/* Responsive Design */
@media (max-width: 768px) {
  .system-monitoring {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .status-cards {
    grid-template-columns: 1fr;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .services-grid {
    grid-template-columns: 1fr;
  }
  
  .database-metrics {
    grid-template-columns: 1fr;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .time-range-selector {
    width: 100%;
    justify-content: space-between;
  }
  
  .alert-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .alert-actions {
    width: 100%;
    justify-content: flex-end;
  }
  
  .log-controls {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>



<template>
  <div class="system-health-widget">
    <div class="widget-header">
      <div class="header-content">
        <div class="header-info">
          <h3 class="widget-title">
            <i class="fas fa-heartbeat"></i>
            System Health
          </h3>
          <p class="widget-subtitle">Real-time system status</p>
        </div>
        <div class="header-actions">
          <button class="action-btn" @click="refreshHealth" :disabled="loading">
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
          </button>
          <button class="action-btn" @click="openDashboard">
            <i class="fas fa-external-link-alt"></i>
          </button>
        </div>
      </div>
    </div>

    <div class="widget-content">
      <!-- Overall Health Score -->
      <div class="health-score">
        <div class="score-circle" :class="overallHealthClass">
          <div class="score-value">{{ overallHealth }}%</div>
          <div class="score-label">Health Score</div>
        </div>
        <div class="score-status">
          <div class="status-indicator" :class="overallHealthClass"></div>
          <span class="status-text">{{ overallHealthStatus }}</span>
        </div>
      </div>

      <!-- System Components -->
      <div class="components-grid">
        <div 
          v-for="component in systemComponents" 
          :key="component.id"
          class="component-card"
          :class="component.status"
          @click="viewComponentDetails(component)"
        >
          <div class="component-header">
            <div class="component-icon">
              <i :class="component.icon"></i>
            </div>
            <div class="component-status">
              <div class="status-dot" :class="component.status"></div>
            </div>
          </div>
          
          <div class="component-info">
            <h4 class="component-name">{{ component.name }}</h4>
            <p class="component-description">{{ component.description }}</p>
          </div>
          
          <div class="component-metrics">
            <div class="metric" v-for="metric in component.metrics" :key="metric.label">
              <span class="metric-label">{{ metric.label }}</span>
              <span class="metric-value" :class="metric.status">{{ metric.value }}</span>
            </div>
          </div>
          
          <div class="component-footer" v-if="component.lastCheck">
            <span class="last-check">Last check: {{ formatTime(component.lastCheck) }}</span>
          </div>
        </div>
      </div>

      <!-- Quick Metrics -->
      <div class="quick-metrics">
        <div class="metric-item">
          <div class="metric-icon">
            <i class="fas fa-server"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ serverMetrics.uptime }}</div>
            <div class="metric-label">Uptime</div>
          </div>
        </div>
        
        <div class="metric-item">
          <div class="metric-icon">
            <i class="fas fa-tachometer-alt"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ serverMetrics.responseTime }}ms</div>
            <div class="metric-label">Avg Response</div>
          </div>
        </div>
        
        <div class="metric-item">
          <div class="metric-icon">
            <i class="fas fa-users"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ serverMetrics.activeUsers }}</div>
            <div class="metric-label">Active Users</div>
          </div>
        </div>
        
        <div class="metric-item">
          <div class="metric-icon">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ serverMetrics.alerts }}</div>
            <div class="metric-label">Active Alerts</div>
          </div>
        </div>
      </div>

      <!-- Recent Incidents -->
      <div class="recent-incidents" v-if="recentIncidents.length > 0">
        <h4 class="section-title">
          <i class="fas fa-exclamation-circle"></i>
          Recent Incidents
        </h4>
        
        <div class="incidents-list">
          <div 
            v-for="incident in recentIncidents" 
            :key="incident.id"
            class="incident-item"
            :class="incident.severity"
            @click="viewIncident(incident)"
          >
            <div class="incident-severity">
              <div class="severity-indicator" :class="incident.severity"></div>
            </div>
            
            <div class="incident-content">
              <div class="incident-title">{{ incident.title }}</div>
              <div class="incident-meta">
                <span class="incident-time">{{ formatTime(incident.timestamp) }}</span>
                <span class="incident-component">{{ incident.component }}</span>
              </div>
            </div>
            
            <div class="incident-status">
              <span class="status-badge" :class="incident.status">{{ incident.status }}</span>
            </div>
          </div>
        </div>
        
        <div class="incidents-footer">
          <button class="view-all-btn" @click="viewAllIncidents">
            View All Incidents
            <i class="fas fa-arrow-right"></i>
          </button>
        </div>
      </div>

      <!-- System Alerts -->
      <div class="system-alerts" v-if="systemAlerts.length > 0">
        <h4 class="section-title">
          <i class="fas fa-bell"></i>
          System Alerts
        </h4>
        
        <div class="alerts-list">
          <div 
            v-for="alert in systemAlerts" 
            :key="alert.id"
            class="alert-item"
            :class="alert.type"
          >
            <div class="alert-icon">
              <i :class="getAlertIcon(alert.type)"></i>
            </div>
            
            <div class="alert-content">
              <div class="alert-message">{{ alert.message }}</div>
              <div class="alert-time">{{ formatTime(alert.timestamp) }}</div>
            </div>
            
            <div class="alert-actions">
              <button class="alert-action-btn" @click="acknowledgeAlert(alert)">
                <i class="fas fa-check"></i>
              </button>
              <button class="alert-action-btn" @click="dismissAlert(alert)">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Overlay -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <span>Checking system health...</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'

const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const lastUpdate = ref(new Date())
let refreshInterval = null

// Mock data
const overallHealth = ref(87)
const serverMetrics = ref({
  uptime: '99.9%',
  responseTime: 245,
  activeUsers: 1247,
  alerts: 3
})

const systemComponents = ref([
  {
    id: 'api-gateway',
    name: 'API Gateway',
    description: 'Main API endpoint',
    icon: 'fas fa-network-wired',
    status: 'healthy',
    lastCheck: new Date(Date.now() - 120000), // 2 minutes ago
    metrics: [
      { label: 'Response Time', value: '180ms', status: 'good' },
      { label: 'Success Rate', value: '99.8%', status: 'good' }
    ]
  },
  {
    id: 'database',
    name: 'Database',
    description: 'Primary PostgreSQL cluster',
    icon: 'fas fa-database',
    status: 'healthy',
    lastCheck: new Date(Date.now() - 60000), // 1 minute ago
    metrics: [
      { label: 'CPU Usage', value: '45%', status: 'good' },
      { label: 'Connections', value: '234/500', status: 'good' }
    ]
  },
  {
    id: 'cache',
    name: 'Redis Cache',
    description: 'Session and data cache',
    icon: 'fas fa-memory',
    status: 'warning',
    lastCheck: new Date(Date.now() - 90000), // 1.5 minutes ago
    metrics: [
      { label: 'Memory Usage', value: '78%', status: 'warning' },
      { label: 'Hit Rate', value: '94.2%', status: 'good' }
    ]
  },
  {
    id: 'queue',
    name: 'Message Queue',
    description: 'Background job processing',
    icon: 'fas fa-list',
    status: 'healthy',
    lastCheck: new Date(Date.now() - 180000), // 3 minutes ago
    metrics: [
      { label: 'Queue Size', value: '12', status: 'good' },
      { label: 'Processing Rate', value: '45/min', status: 'good' }
    ]
  },
  {
    id: 'storage',
    name: 'File Storage',
    description: 'AWS S3 bucket',
    icon: 'fas fa-cloud',
    status: 'healthy',
    lastCheck: new Date(Date.now() - 240000), // 4 minutes ago
    metrics: [
      { label: 'Availability', value: '100%', status: 'good' },
      { label: 'Latency', value: '89ms', status: 'good' }
    ]
  },
  {
    id: 'cdn',
    name: 'CDN',
    description: 'Content delivery network',
    icon: 'fas fa-globe',
    status: 'critical',
    lastCheck: new Date(Date.now() - 300000), // 5 minutes ago
    metrics: [
      { label: 'Cache Hit', value: '67%', status: 'critical' },
      { label: 'Bandwidth', value: '2.1 GB/s', status: 'good' }
    ]
  }
])

const recentIncidents = ref([
  {
    id: 'INC-001',
    title: 'CDN performance degradation',
    component: 'CDN',
    severity: 'high',
    status: 'investigating',
    timestamp: new Date(Date.now() - 900000) // 15 minutes ago
  },
  {
    id: 'INC-002',
    title: 'Redis memory usage spike',
    component: 'Cache',
    severity: 'medium',
    status: 'monitoring',
    timestamp: new Date(Date.now() - 1800000) // 30 minutes ago
  }
])

const systemAlerts = ref([
  {
    id: 'ALT-001',
    type: 'warning',
    message: 'Redis memory usage above 75% threshold',
    timestamp: new Date(Date.now() - 600000) // 10 minutes ago
  },
  {
    id: 'ALT-002',
    type: 'critical',
    message: 'CDN cache hit ratio below 70%',
    timestamp: new Date(Date.now() - 300000) // 5 minutes ago
  },
  {
    id: 'ALT-003',
    type: 'info',
    message: 'Scheduled maintenance window in 2 hours',
    timestamp: new Date(Date.now() - 1200000) // 20 minutes ago
  }
])

// Computed properties
const overallHealthClass = computed(() => {
  if (overallHealth.value >= 90) return 'excellent'
  if (overallHealth.value >= 75) return 'good'
  if (overallHealth.value >= 50) return 'warning'
  return 'critical'
})

const overallHealthStatus = computed(() => {
  if (overallHealth.value >= 90) return 'All Systems Operational'
  if (overallHealth.value >= 75) return 'Minor Issues Detected'
  if (overallHealth.value >= 50) return 'Performance Degraded'
  return 'Major Outage'
})

// Methods
const refreshHealth = async () => {
  loading.value = true
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Update last check times
    systemComponents.value.forEach(component => {
      component.lastCheck = new Date()
    })
    
    lastUpdate.value = new Date()
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Health Check Complete',
      message: 'System health data has been refreshed'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Health Check Failed',
      message: 'Unable to refresh system health data'
    })
  } finally {
    loading.value = false
  }
}

const openDashboard = () => {
  router.push('/dashboard/tech-support/system-monitoring')
}

const viewComponentDetails = (component) => {
  router.push(`/dashboard/tech-support/system-monitoring/components/${component.id}`)
}

const viewIncident = (incident) => {
  router.push(`/dashboard/tech-support/incidents/${incident.id}`)
}

const viewAllIncidents = () => {
  router.push('/dashboard/tech-support/incidents')
}

const getAlertIcon = (type) => {
  switch (type) {
    case 'critical': return 'fas fa-exclamation-triangle'
    case 'warning': return 'fas fa-exclamation-circle'
    case 'info': return 'fas fa-info-circle'
    default: return 'fas fa-bell'
  }
}

const acknowledgeAlert = (alert) => {
  const index = systemAlerts.value.findIndex(a => a.id === alert.id)
  if (index > -1) {
    systemAlerts.value.splice(index, 1)
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Alert Acknowledged',
      message: `Alert ${alert.id} has been acknowledged`
    })
  }
}

const dismissAlert = (alert) => {
  const index = systemAlerts.value.findIndex(a => a.id === alert.id)
  if (index > -1) {
    systemAlerts.value.splice(index, 1)
    
    notificationStore.addNotification({
      type: 'info',
      title: 'Alert Dismissed',
      message: `Alert ${alert.id} has been dismissed`
    })
  }
}

const formatTime = (date) => {
  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

const startAutoRefresh = () => {
  refreshInterval = setInterval(() => {
    if (!loading.value) {
      refreshHealth()
    }
  }, 300000) // Refresh every 5 minutes
}

const stopAutoRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }
}

// Lifecycle
onMounted(() => {
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style scoped>
.system-health-widget {
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* Widget Header */
.widget-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-info {
  flex: 1;
}

.widget-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.widget-title i {
  color: #10b981;
}

.widget-subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Widget Content */
.widget-content {
  flex: 1;
  padding: 20px 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Health Score */
.health-score {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
  background: #f9fafb;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.score-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  border: 4px solid;
}

.score-circle.excellent {
  border-color: #10b981;
  background: #ecfdf5;
}

.score-circle.good {
  border-color: #3b82f6;
  background: #eff6ff;
}

.score-circle.warning {
  border-color: #f59e0b;
  background: #fffbeb;
}

.score-circle.critical {
  border-color: #ef4444;
  background: #fef2f2;
}

.score-value {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
}

.score-label {
  font-size: 10px;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 500;
}

.score-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.status-indicator.excellent {
  background: #10b981;
}

.status-indicator.good {
  background: #3b82f6;
}

.status-indicator.warning {
  background: #f59e0b;
}

.status-indicator.critical {
  background: #ef4444;
}

.status-text {
  font-weight: 500;
  color: #111827;
}

/* Components Grid */
.components-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.component-card {
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.component-card:hover {
  border-color: #d1d5db;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.component-card.healthy {
  border-left: 4px solid #10b981;
}

.component-card.warning {
  border-left: 4px solid #f59e0b;
}

.component-card.critical {
  border-left: 4px solid #ef4444;
}

.component-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.component-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
}

.component-card.healthy .component-icon {
  background: #ecfdf5;
  color: #10b981;
}

.component-card.warning .component-icon {
  background: #fffbeb;
  color: #f59e0b;
}

.component-card.critical .component-icon {
  background: #fef2f2;
  color: #ef4444;
}

.component-status {
  display: flex;
  align-items: center;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.healthy {
  background: #10b981;
}

.status-dot.warning {
  background: #f59e0b;
}

.status-dot.critical {
  background: #ef4444;
}

.component-info {
  margin-bottom: 12px;
}

.component-name {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.component-description {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.component-metrics {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.metric {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metric-label {
  font-size: 12px;
  color: #6b7280;
}

.metric-value {
  font-size: 12px;
  font-weight: 500;
}

.metric-value.good {
  color: #10b981;
}

.metric-value.warning {
  color: #f59e0b;
}

.metric-value.critical {
  color: #ef4444;
}

.component-footer {
  padding-top: 12px;
  border-top: 1px solid #f3f4f6;
}

.last-check {
  font-size: 11px;
  color: #9ca3af;
}

/* Quick Metrics */
.quick-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.metric-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #3b82f6;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.metric-content {
  flex: 1;
}

.metric-item .metric-value {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  display: block;
}

.metric-item .metric-label {
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 500;
}

/* Recent Incidents */
.recent-incidents {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0;
  padding: 16px 20px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.section-title i {
  color: #f59e0b;
}

.incidents-list {
  display: flex;
  flex-direction: column;
}

.incident-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #f3f4f6;
  cursor: pointer;
  transition: all 0.2s;
}

.incident-item:hover {
  background: #f9fafb;
}

.incident-item:last-child {
  border-bottom: none;
}

.incident-severity {
  display: flex;
  align-items: center;
}

.severity-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.severity-indicator.high {
  background: #f59e0b;
}

.severity-indicator.medium {
  background: #3b82f6;
}

.severity-indicator.low {
  background: #10b981;
}

.incident-content {
  flex: 1;
  min-width: 0;
}

.incident-title {
  font-weight: 500;
  color: #111827;
  margin-bottom: 4px;
}

.incident-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #6b7280;
}

.incident-status {
  display: flex;
  align-items: center;
}

.status-badge {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.investigating {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.monitoring {
  background: #dbeafe;
  color: #1e40af;
}

.status-badge.resolved {
  background: #dcfce7;
  color: #166534;
}

.incidents-footer {
  padding: 16px 20px;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

.view-all-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s;
}

.view-all-btn:hover {
  color: #2563eb;
}

/* System Alerts */
.system-alerts {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.alerts-list {
  display: flex;
  flex-direction: column;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #f3f4f6;
}

.alert-item:last-child {
  border-bottom: none;
}

.alert-item.critical {
  background: #fef2f2;
  border-left: 4px solid #ef4444;
}

.alert-item.warning {
  background: #fffbeb;
  border-left: 4px solid #f59e0b;
}

.alert-item.info {
  background: #eff6ff;
  border-left: 4px solid #3b82f6;
}

.alert-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.alert-item.critical .alert-icon {
  color: #ef4444;
}

.alert-item.warning .alert-icon {
  color: #f59e0b;
}

.alert-item.info .alert-icon {
  color: #3b82f6;
}

.alert-content {
  flex: 1;
  min-width: 0;
}

.alert-message {
  font-weight: 500;
  color: #111827;
  margin-bottom: 4px;
}

.alert-time {
  font-size: 12px;
  color: #6b7280;
}

.alert-actions {
  display: flex;
  gap: 4px;
}

.alert-action-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: rgba(0, 0, 0, 0.05);
  color: #6b7280;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.alert-action-btn:hover {
  background: rgba(0, 0, 0, 0.1);
  color: #374151;
}

/* Loading Overlay */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #6b7280;
  font-size: 14px;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f4f6;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Responsive Design */
@media (max-width: 768px) {
  .components-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-metrics {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .health-score {
    flex-direction: column;
    text-align: center;
  }
  
  .widget-header {
    padding: 16px;
  }
  
  .widget-content {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .quick-metrics {
    grid-template-columns: 1fr;
  }
  
  .incident-meta {
    flex-direction: column;
    gap: 4px;
  }
}
</style>



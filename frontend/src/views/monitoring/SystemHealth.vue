<template>
  <div class="system-health-wrapper">
    <!-- Dashboard Header -->
    <div class="dashboard-header mb-4">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h1 class="h2 mb-2 text-heading fw-bold">System Health</h1>
          <p class="text-body mb-0">Monitor system performance and health metrics</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm" @click="exportMetrics">
            <i class="ti ti-download me-1"></i>
            Export
          </button>
          <button class="btn btn-outline-primary btn-sm" @click="refreshData">
            <i class="ti ti-refresh me-1"></i>
            Refresh
          </button>
          <div class="form-check form-switch ms-2">
            <input 
              class="form-check-input" 
              type="checkbox" 
              id="autoRefresh"
              v-model="autoRefresh"
            >
            <label class="form-check-label" for="autoRefresh">
              Auto Refresh
            </label>
          </div>
        </div>
      </div>
    </div>
    
    <!-- System Status Overview -->
    <div class="row g-4 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon" :class="getStatusIconClass(systemHealth.status)">
                <i class="ti ti-activity"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ getStatusLabel(systemHealth.status) }}</div>
                <div class="stats-label">System Status</div>
                <div class="stats-change text-muted">
                  <i class="ti ti-clock"></i>
                  Last check: {{ formatTime(systemHealth.timestamp) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-info-subtle">
                <i class="ti ti-clock text-info"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ formatUptime(systemHealth.uptime) }}</div>
                <div class="stats-label">System Uptime</div>
                <div class="stats-change text-success">
                  <i class="ti ti-trending-up"></i>
                  99.9% availability
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-warning-subtle">
                <i class="ti ti-server text-warning"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ systemHealth.version }}</div>
                <div class="stats-label">Version</div>
                <div class="stats-change text-muted">
                  <i class="ti ti-code"></i>
                  {{ systemHealth.environment }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-success-subtle">
                <i class="ti ti-users text-success"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ metrics.activeConnections || 0 }}</div>
                <div class="stats-label">Active Connections</div>
                <div class="stats-change text-info">
                  <i class="ti ti-arrow-up"></i>
                  {{ metrics.totalRequests || 0 }} total requests
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Service Health Status -->
    <div class="row g-4 mb-4">
      <div class="col-lg-8">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Service Health</h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-6" v-for="service in services" :key="service.name">
                <div class="service-item">
                  <div class="d-flex align-items-center justify-content-between">
                    <div class="d-flex align-items-center">
                      <div class="service-status" :class="getServiceStatusClass(service.status)">
                        <i class="ti ti-circle-filled"></i>
                      </div>
                      <div class="ms-2">
                        <div class="fw-medium">{{ service.name }}</div>
                        <small class="text-muted">{{ service.description }}</small>
                      </div>
                    </div>
                    <div class="text-end">
                      <div class="fw-medium">{{ service.responseTime }}ms</div>
                      <small class="text-muted">Response time</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-4">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Quick Actions</h5>
          </div>
          <div class="card-body">
            <div class="d-grid gap-2">
              <button class="btn btn-outline-primary btn-sm" @click="runHealthCheck">
                <i class="ti ti-refresh me-2"></i>
                Run Health Check
              </button>
              <button class="btn btn-outline-info btn-sm" @click="viewLogs">
                <i class="ti ti-file-text me-2"></i>
                View System Logs
              </button>
              <button class="btn btn-outline-warning btn-sm" @click="clearCache">
                <i class="ti ti-trash me-2"></i>
                Clear Cache
              </button>
              <button class="btn btn-outline-secondary btn-sm" @click="downloadReport">
                <i class="ti ti-download me-2"></i>
                Download Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Performance Metrics -->
    <div class="row g-4 mb-4">
      <div class="col-lg-6">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">CPU & Memory Usage</h5>
          </div>
          <div class="card-body">
            <div class="mb-4">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="text-body">CPU Usage</span>
                <span class="fw-medium">{{ metrics.cpu?.usage || 0 }}%</span>
              </div>
              <div class="progress mb-1" style="height: 8px;">
                <div 
                  class="progress-bar" 
                  :class="getCpuProgressClass(metrics.cpu?.usage || 0)"
                  :style="{ width: (metrics.cpu?.usage || 0) + '%' }"
                ></div>
              </div>
              <small class="text-muted">{{ metrics.cpu?.cores || 0 }} cores available</small>
            </div>
            
            <div class="mb-4">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="text-body">Memory Usage</span>
                <span class="fw-medium">{{ formatBytes(metrics.memory?.used || 0) }} / {{ formatBytes(metrics.memory?.total || 0) }}</span>
              </div>
              <div class="progress mb-1" style="height: 8px;">
                <div 
                  class="progress-bar" 
                  :class="getMemoryProgressClass(getMemoryPercentage())"
                  :style="{ width: getMemoryPercentage() + '%' }"
                ></div>
              </div>
              <small class="text-muted">{{ getMemoryPercentage() }}% used</small>
            </div>
            
            <div>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="text-body">Disk Usage</span>
                <span class="fw-medium">{{ formatBytes(metrics.disk?.used || 0) }} / {{ formatBytes(metrics.disk?.total || 0) }}</span>
              </div>
              <div class="progress mb-1" style="height: 8px;">
                <div 
                  class="progress-bar" 
                  :class="getDiskProgressClass(getDiskPercentage())"
                  :style="{ width: getDiskPercentage() + '%' }"
                ></div>
              </div>
              <small class="text-muted">{{ getDiskPercentage() }}% used</small>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-6">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Network & Database</h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div class="col-6">
                <div class="metric-item">
                  <div class="metric-icon bg-primary-subtle">
                    <i class="ti ti-arrow-down text-primary"></i>
                  </div>
                  <div class="metric-content">
                    <div class="metric-value">{{ formatBytes(metrics.network?.bytesIn || 0) }}</div>
                    <div class="metric-label">Bytes In</div>
                  </div>
                </div>
              </div>
              
              <div class="col-6">
                <div class="metric-item">
                  <div class="metric-icon bg-success-subtle">
                    <i class="ti ti-arrow-up text-success"></i>
                  </div>
                  <div class="metric-content">
                    <div class="metric-value">{{ formatBytes(metrics.network?.bytesOut || 0) }}</div>
                    <div class="metric-label">Bytes Out</div>
                  </div>
                </div>
              </div>
              
              <div class="col-6">
                <div class="metric-item">
                  <div class="metric-icon bg-info-subtle">
                    <i class="ti ti-database text-info"></i>
                  </div>
                  <div class="metric-content">
                    <div class="metric-value">{{ metrics.database?.connections || 0 }}</div>
                    <div class="metric-label">DB Connections</div>
                  </div>
                </div>
              </div>
              
              <div class="col-6">
                <div class="metric-item">
                  <div class="metric-icon bg-warning-subtle">
                    <i class="ti ti-clock text-warning"></i>
                  </div>
                  <div class="metric-content">
                    <div class="metric-value">{{ metrics.database?.avgQueryTime || 0 }}ms</div>
                    <div class="metric-label">Avg Query Time</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Recent Events -->
    <div class="card">
      <div class="card-header">
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="card-title mb-0">Recent System Events</h5>
          <button class="btn btn-outline-secondary btn-sm" @click="viewAllEvents">
            <i class="ti ti-external-link me-1"></i>
            View All
          </button>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Time</th>
                <th>Event</th>
                <th>Level</th>
                <th>Service</th>
                <th>Message</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="5" class="text-center py-4">
                  <div class="spinner-border spinner-border-sm me-2"></div>
                  Loading events...
                </td>
              </tr>
              <tr v-else-if="events.length === 0">
                <td colspan="5" class="text-center py-4 text-muted">
                  <i class="ti ti-info-circle display-4 mb-3"></i>
                  <p>No recent events</p>
                </td>
              </tr>
              <tr v-else v-for="event in events" :key="event.id">
                <td>
                  <small class="text-muted">{{ formatTime(event.timestamp) }}</small>
                </td>
                <td>
                  <span class="fw-medium">{{ event.type }}</span>
                </td>
                <td>
                  <span :class="getEventLevelClass(event.level)">{{ event.level }}</span>
                </td>
                <td>
                  <span class="badge bg-light text-dark">{{ event.service }}</span>
                </td>
                <td>
                  <span class="text-body">{{ event.message }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'

// Types
interface SystemHealth {
  status: string
  timestamp: string
  uptime: number
  version: string
  environment: string
}

interface ServiceHealth {
  name: string
  status: string
  description: string
  responseTime: number
}

interface SystemMetrics {
  activeConnections?: number
  totalRequests?: number
  cpu?: {
    usage: number
    cores: number
  }
  memory?: {
    used: number
    total: number
  }
  disk?: {
    used: number
    total: number
  }
  network?: {
    bytesIn: number
    bytesOut: number
  }
  database?: {
    connections: number
    avgQueryTime: number
  }
}

interface SystemEvent {
  id: string
  timestamp: string
  type: string
  level: string
  service: string
  message: string
}

// State
const loading = ref(false)
const autoRefresh = ref(true)
const refreshInterval = ref<NodeJS.Timeout | null>(null)

const systemHealth = ref<SystemHealth>({
  status: 'unknown',
  timestamp: new Date().toISOString(),
  uptime: 0,
  version: '1.0.0',
  environment: 'production'
})

const services = ref<ServiceHealth[]>([])
const metrics = ref<SystemMetrics>({})
const events = ref<SystemEvent[]>([])

// Methods
const fetchSystemHealth = async () => {
  try {
    const response = await fetch('/api/v1/health/full', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch system health')
    }
    
    const data = await response.json()
    systemHealth.value = {
      status: data.status || 'unknown',
      timestamp: data.timestamp || new Date().toISOString(),
      uptime: data.uptime || 0,
      version: data.version || '1.0.0',
      environment: data.environment || 'production'
    }
    
    services.value = data.services || []
    
  } catch (error) {
    console.error('Error fetching system health:', error)
    systemHealth.value.status = 'error'
  }
}

const fetchSystemMetrics = async () => {
  try {
    const response = await fetch('/api/v1/health/metrics', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch system metrics')
    }
    
    const data = await response.json()
    metrics.value = data
    
  } catch (error) {
    console.error('Error fetching system metrics:', error)
    // Set default values on error
    metrics.value = {
      activeConnections: 0,
      totalRequests: 0,
      cpu: { usage: 0, cores: 1 },
      memory: { used: 0, total: 1 },
      disk: { used: 0, total: 1 },
      network: { bytesIn: 0, bytesOut: 0 },
      database: { connections: 0, avgQueryTime: 0 }
    }
  }
}

const fetchSystemEvents = async () => {
  try {
    // This would be a separate endpoint for system events
    // For now, generate some mock events
    events.value = [
      {
        id: '1',
        timestamp: new Date().toISOString(),
        type: 'System Start',
        level: 'info',
        service: 'Core',
        message: 'System started successfully'
      },
      {
        id: '2',
        timestamp: new Date(Date.now() - 300000).toISOString(),
        type: 'Health Check',
        level: 'success',
        service: 'Monitor',
        message: 'All services healthy'
      }
    ]
  } catch (error) {
    console.error('Error fetching system events:', error)
  }
}

const refreshData = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchSystemHealth(),
      fetchSystemMetrics(),
      fetchSystemEvents()
    ])
  } finally {
    loading.value = false
  }
}

const startAutoRefresh = () => {
  if (autoRefresh.value && !refreshInterval.value) {
    refreshInterval.value = setInterval(refreshData, 30000) // Refresh every 30 seconds
  }
}

const stopAutoRefresh = () => {
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value)
    refreshInterval.value = null
  }
}

// Utility functions
const getStatusLabel = (status: string) => {
  const labels = {
    healthy: 'Healthy',
    warning: 'Warning',
    error: 'Error',
    unknown: 'Unknown'
  }
  return labels[status as keyof typeof labels] || status
}

const getStatusIconClass = (status: string) => {
  const classes = {
    healthy: 'stats-icon bg-success-subtle text-success',
    warning: 'stats-icon bg-warning-subtle text-warning',
    error: 'stats-icon bg-danger-subtle text-danger',
    unknown: 'stats-icon bg-secondary-subtle text-secondary'
  }
  return classes[status as keyof typeof classes] || 'stats-icon bg-secondary-subtle text-secondary'
}

const getServiceStatusClass = (status: string) => {
  const classes = {
    healthy: 'text-success',
    warning: 'text-warning',
    error: 'text-danger',
    unknown: 'text-secondary'
  }
  return classes[status as keyof typeof classes] || 'text-secondary'
}

const getCpuProgressClass = (usage: number) => {
  if (usage >= 90) return 'bg-danger'
  if (usage >= 70) return 'bg-warning'
  return 'bg-success'
}

const getMemoryProgressClass = (usage: number) => {
  if (usage >= 90) return 'bg-danger'
  if (usage >= 70) return 'bg-warning'
  return 'bg-info'
}

const getDiskProgressClass = (usage: number) => {
  if (usage >= 90) return 'bg-danger'
  if (usage >= 80) return 'bg-warning'
  return 'bg-primary'
}

const getMemoryPercentage = () => {
  const memory = metrics.value.memory
  if (!memory || memory.total === 0) return 0
  return Math.round((memory.used / memory.total) * 100)
}

const getDiskPercentage = () => {
  const disk = metrics.value.disk
  if (!disk || disk.total === 0) return 0
  return Math.round((disk.used / disk.total) * 100)
}

const getEventLevelClass = (level: string) => {
  const classes = {
    success: 'badge bg-success',
    info: 'badge bg-info',
    warning: 'badge bg-warning',
    error: 'badge bg-danger'
  }
  return classes[level as keyof typeof classes] || 'badge bg-secondary'
}

const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatUptime = (seconds: number) => {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`
  } else {
    return `${minutes}m`
  }
}

const formatTime = (timestamp: string) => {
  return new Date(timestamp).toLocaleTimeString()
}

// Action handlers
const runHealthCheck = () => {
  refreshData()
}

const viewLogs = () => {
  console.log('View system logs')
}

const clearCache = () => {
  console.log('Clear cache')
}

const downloadReport = () => {
  console.log('Download system report')
}

const exportMetrics = () => {
  console.log('Export metrics')
}

const viewAllEvents = () => {
  console.log('View all events')
}

// Watchers
computed(() => {
  if (autoRefresh.value) {
    startAutoRefresh()
  } else {
    stopAutoRefresh()
  }
})

// Lifecycle
onMounted(() => {
  refreshData()
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style lang="scss" scoped>
.stats-card {
  transition: transform 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
  }
}

.stats-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.stats-number {
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 1;
  margin-bottom: 0.25rem;
}

.stats-label {
  font-size: 0.875rem;
  color: var(--bs-secondary);
  margin-bottom: 0.5rem;
}

.stats-change {
  font-size: 0.75rem;
  font-weight: 500;
}

.service-item {
  padding: 1rem;
  border: 1px solid var(--bs-border-color);
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: var(--bs-primary);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
}

.service-status {
  font-size: 0.75rem;
}

.metric-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  border: 1px solid var(--bs-border-color);
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
}

.metric-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  margin-right: 0.75rem;
}

.metric-content {
  flex: 1;
}

.metric-value {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1;
  margin-bottom: 0.25rem;
}

.metric-label {
  font-size: 0.75rem;
  color: var(--bs-secondary);
}

.progress {
  background-color: var(--bs-light);
}

.table th {
  border-top: none;
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--bs-dark);
}

.table td {
  vertical-align: middle;
  font-size: 0.875rem;
}

.form-check-input:checked {
  background-color: var(--bs-primary);
  border-color: var(--bs-primary);
}
</style>
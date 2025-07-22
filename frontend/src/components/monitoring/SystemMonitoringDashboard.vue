<template>
  <div class="system-monitoring-dashboard">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="mb-1">{{ $t('monitoring.systemMonitoring') }}</h2>
        <p class="text-muted mb-0">{{ $t('monitoring.realTimeSystemHealth') }}</p>
      </div>
      <div class="d-flex gap-2">
        <CoreUIFormButton
          variant="outline-primary"
          size="small"
          @click="refreshData"
          :disabled="isRefreshing"
          :loading="isRefreshing"
          icon="ti ti-refresh"
        >
          {{ $t('common.refresh') }}
        </CoreUIFormButton>
      </div>
    </div>

    <!-- System Health Overview -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-heart text-primary me-2"></i>
              {{ $t('monitoring.systemHealth') }}
            </h5>
            <span 
              class="badge"
              :class="getHealthBadgeClass(systemHealth.overall)"
            >
              {{ $t(`monitoring.status.${systemHealth.overall}`) }}
            </span>
          </div>
          <div class="card-body">
            <div class="row">
              <div class="col-md-3">
                <div class="text-center">
                  <div 
                    class="health-indicator mx-auto mb-2"
                    :class="getHealthIndicatorClass(systemHealth.overall)"
                  >
                    <i class="ti ti-server fa-2x"></i>
                  </div>
                  <h6>{{ $t('monitoring.overallHealth') }}</h6>
                </div>
              </div>
              <div class="col-md-9">
                <div class="row">
                  <div class="col-sm-6 col-lg-3">
                    <div class="metric-card">
                      <div class="metric-icon">
                        <i class="ti ti-clock text-info"></i>
                      </div>
                      <div class="metric-content">
                        <h6>{{ $t('monitoring.uptime') }}</h6>
                        <p class="mb-0">{{ formatDuration(systemHealth.metrics.uptime) }}</p>
                      </div>
                    </div>
                  </div>
                  <div class="col-sm-6 col-lg-3">
                    <div class="metric-card">
                      <div class="metric-icon">
                        <i class="ti ti-gauge text-success"></i>
                      </div>
                      <div class="metric-content">
                        <h6>{{ $t('monitoring.responseTime') }}</h6>
                        <p class="mb-0">{{ systemHealth.metrics.responseTime.toFixed(0) }}ms</p>
                      </div>
                    </div>
                  </div>
                  <div class="col-sm-6 col-lg-3">
                    <div class="metric-card">
                      <div class="metric-icon">
                        <i class="ti ti-alert-triangle text-warning"></i>
                      </div>
                      <div class="metric-content">
                        <h6>{{ $t('monitoring.errorRate') }}</h6>
                        <p class="mb-0">{{ systemHealth.metrics.errorRate.toFixed(2) }}%</p>
                      </div>
                    </div>
                  </div>
                  <div class="col-sm-6 col-lg-3">
                    <div class="metric-card">
                      <div class="metric-icon">
                        <i class="ti ti-cpu text-primary"></i>
                      </div>
                      <div class="metric-content">
                        <h6>{{ $t('monitoring.memoryUsage') }}</h6>
                        <p class="mb-0">{{ systemHealth.metrics.memoryUsage.toFixed(1) }}MB</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Services Health -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-settings text-primary me-2"></i>
              {{ $t('monitoring.servicesHealth') }}
            </h5>
          </div>
          <div class="card-body">
            <div class="row">
              <div 
                v-for="service in systemHealth.services" 
                :key="service.name"
                class="col-md-6 col-lg-4 mb-3"
              >
                <div class="service-card">
                  <div class="d-flex align-items-center">
                    <div 
                      class="service-status me-3"
                      :class="getHealthIndicatorClass(service.status)"
                    >
                      <i class="ti ti-circle-filled"></i>
                    </div>
                    <div class="flex-grow-1">
                      <h6 class="mb-1">{{ service.name }}</h6>
                      <p class="text-muted small mb-0">
                        <span v-if="service.message">
                          {{ service.message }}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Charts -->
    <div class="row mb-4">
      <div class="col-md-6">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-chart-line text-primary me-2"></i>
              {{ $t('monitoring.performanceMetrics') }}
            </h5>
          </div>
          <div class="card-body">
            <canvas ref="performanceChart" height="300"></canvas>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-alert-circle text-danger me-2"></i>
              {{ $t('monitoring.errorTrends') }}
            </h5>
          </div>
          <div class="card-body">
            <canvas ref="errorChart" height="300"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- Alerts and Errors -->
    <div class="row mb-4">
      <div class="col-md-6">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-bell text-warning me-2"></i>
              {{ $t('monitoring.activeAlerts') }}
            </h5>
            <span class="badge bg-warning">{{ activeAlerts.length }}</span>
          </div>
          <div class="card-body">
            <div v-if="activeAlerts.length === 0" class="text-center py-3">
              <i class="ti ti-check text-success fa-3x mb-3"></i>
              <p class="text-muted">{{ $t('monitoring.noActiveAlerts') }}</p>
            </div>
            <div v-else class="alert-list">
              <div 
                v-for="alert in activeAlerts.slice(0, 5)" 
                :key="alert.id"
                class="alert-item"
                :class="getAlertClass(alert.severity)"
              >
                <div class="d-flex align-items-start">
                  <div class="alert-icon me-3">
                    <i :class="getAlertIcon(alert.severity)"></i>
                  </div>
                  <div class="flex-grow-1">
                    <h6 class="mb-1">{{ alert.title }}</h6>
                    <p class="mb-1 small">{{ alert.message }}</p>
                    <p class="text-muted small mb-0">
                      {{ formatTime(alert.timestamp) }}
                    </p>
                  </div>
                  <div class="alert-actions">
                    <CoreUIFormButton
                      variant="outline-secondary"
                      size="small"
                      @click="acknowledgeAlert(alert.id)"
                      :disabled="alert.acknowledged"
                      icon="ti ti-check"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-bug text-danger me-2"></i>
              {{ $t('monitoring.recentErrors') }}
            </h5>
            <span class="badge bg-danger">{{ recentErrors.length }}</span>
          </div>
          <div class="card-body">
            <div v-if="recentErrors.length === 0" class="text-center py-3">
              <i class="ti ti-shield-check text-success fa-3x mb-3"></i>
              <p class="text-muted">{{ $t('monitoring.noRecentErrors') }}</p>
            </div>
            <div v-else class="error-list">
              <div 
                v-for="error in recentErrors.slice(0, 5)" 
                :key="error.id"
                class="error-item"
              >
                <div class="d-flex align-items-start">
                  <div class="error-icon me-3">
                    <i class="ti ti-alert-circle text-danger"></i>
                  </div>
                  <div class="flex-grow-1">
                    <h6 class="mb-1">{{ error.message }}</h6>
                    <p class="text-muted small mb-1">{{ error.url }}</p>
                    <div class="d-flex justify-content-between align-items-center">
                      <span class="text-muted small">
                        {{ formatTime(error.timestamp) }}
                      </span>
                      <span v-if="error.occurrences > 1" class="badge bg-secondary">
                        {{ error.occurrences }}x
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import Chart from 'chart.js/auto'
// import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue' // TODO: Fix import path during final integration

// Mock types for monitoring service
interface SystemHealth {
  overall: 'healthy' | 'degraded' | 'unhealthy' | 'unknown'
  services: ServiceHealth[]
  metrics: {
    uptime: number
    responseTime: number
    errorRate: number
    memoryUsage: number
    cpuUsage: number
  }
  lastUpdated: number
}

interface ServiceHealth {
  name: string
  status: 'healthy' | 'degraded' | 'unhealthy'
  message: string
  lastCheck: number
}

interface Alert {
  id: string
  title: string
  message: string
  severity: AlertSeverity
  timestamp: number
  acknowledged: boolean
}

interface ErrorEntry {
  id: string
  message: string
  url: string
  timestamp: number
  occurrences: number
}

type AlertSeverity = 'critical' | 'error' | 'warning' | 'info'

// Mock monitoring service
const monitoringService = {
  async getSystemHealth(): Promise<SystemHealth> {
    return {
      overall: 'healthy' as const,
      services: [
        { name: 'Database', status: 'healthy' as const, message: 'All connections active', lastCheck: Date.now() },
        { name: 'API Gateway', status: 'healthy' as const, message: 'Response time normal', lastCheck: Date.now() },
        { name: 'Cache', status: 'degraded' as const, message: 'High memory usage', lastCheck: Date.now() }
      ],
      metrics: {
        uptime: 99.9,
        responseTime: 150,
        errorRate: 0.1,
        memoryUsage: 512.5,
        cpuUsage: 45.2
      },
      lastUpdated: Date.now()
    }
  },
  async getActiveAlerts(): Promise<Alert[]> {
    return [
      {
        id: '1',
        title: 'High Memory Usage',
        message: 'Cache service memory usage above 80%',
        severity: 'warning' as const,
        timestamp: Date.now() - 300000,
        acknowledged: false
      }
    ]
  },
  async getRecentErrors(): Promise<ErrorEntry[]> {
    return [
      {
        id: '1',
        message: 'Database connection timeout',
        url: '/api/campaigns',
        timestamp: Date.now() - 600000,
        occurrences: 3
      }
    ]
  },
  async getDashboardData() {
    const [health, alerts, errors] = await Promise.all([
      this.getSystemHealth(),
      this.getActiveAlerts(),
      this.getRecentErrors()
    ])
    return { health, alerts, errors }
  },
  getMetricData(metric: string, startTime: number, endTime: number) {
    const points = 24
    const interval = (endTime - startTime) / points
    return Array.from({ length: points }, (_, i) => ({
      timestamp: startTime + (i * interval),
      value: Math.random() * 100
    }))
  },
  async acknowledgeAlert(alertId: string): Promise<boolean> {
    console.log('Alert acknowledged:', alertId)
    return true
  }
}

const { t } = useI18n()

// Reactive data
const systemHealth = ref<SystemHealth>({
  overall: 'unknown',
  services: [],
  metrics: { uptime: 0, responseTime: 0, errorRate: 0, memoryUsage: 0, cpuUsage: 0 },
  lastUpdated: Date.now()
})

const activeAlerts = ref<Alert[]>([])
const recentErrors = ref<ErrorEntry[]>([])
const isRefreshing = ref(false)

// Chart references
const performanceChart = ref<HTMLCanvasElement>()
const errorChart = ref<HTMLCanvasElement>()
const chartInstances = new Map<string, Chart>()

// Auto-refresh interval
let refreshInterval: NodeJS.Timeout | null = null

onMounted(async () => {
  await loadDashboardData()
  await nextTick()
  initializeCharts()
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
  destroyCharts()
})

async function loadDashboardData(): Promise<void> {
  try {
    const dashboardData = await monitoringService.getDashboardData()
    systemHealth.value = dashboardData.health
    activeAlerts.value = dashboardData.alerts
    recentErrors.value = dashboardData.errors
  } catch (error) {
    console.error('Failed to load dashboard data:', error)
  }
}

async function refreshData(): Promise<void> {
  if (isRefreshing.value) return
  isRefreshing.value = true
  try {
    await loadDashboardData()
    updateCharts()
  } finally {
    isRefreshing.value = false
  }
}

async function acknowledgeAlert(alertId: string): Promise<void> {
  const success = await monitoringService.acknowledgeAlert(alertId)
  if (success) {
    const alert = activeAlerts.value.find(a => a.id === alertId)
    if (alert) alert.acknowledged = true
  }
}

function initializeCharts(): void {
  initializePerformanceChart()
  initializeErrorChart()
}

function initializePerformanceChart(): void {
  if (!performanceChart.value) return
  const ctx = performanceChart.value.getContext('2d')
  if (!ctx) return

  const now = Date.now()
  const timeRange = 24 * 60 * 60 * 1000
  const startTime = now - timeRange

  const responseTimeData = monitoringService.getMetricData('api_response_time', startTime, now)
  const memoryData = monitoringService.getMetricData('memory_usage', startTime, now)

  const chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: responseTimeData.map(d => new Date(d.timestamp).toLocaleTimeString()),
      datasets: [
        {
          label: 'Response Time (ms)',
          data: responseTimeData.map(d => d.value),
          borderColor: 'rgb(54, 162, 235)',
          backgroundColor: 'rgba(54, 162, 235, 0.1)',
          tension: 0.4
        },
        {
          label: 'Memory Usage (MB)',
          data: memoryData.map(d => d.value),
          borderColor: 'rgb(255, 99, 132)',
          backgroundColor: 'rgba(255, 99, 132, 0.1)',
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: true, position: 'top' } }
    }
  })

  chartInstances.set('performance', chart)
}

function initializeErrorChart(): void {
  if (!errorChart.value) return
  const ctx = errorChart.value.getContext('2d')
  if (!ctx) return

  const now = Date.now()
  const timeRange = 24 * 60 * 60 * 1000
  const startTime = now - timeRange
  const errorData = monitoringService.getMetricData('error_count', startTime, now)

  const chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: errorData.map(d => new Date(d.timestamp).toLocaleTimeString()),
      datasets: [{
        label: 'Error Count',
        data: errorData.map(d => d.value),
        backgroundColor: 'rgba(255, 99, 132, 0.6)',
        borderColor: 'rgb(255, 99, 132)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true } },
      plugins: { legend: { display: false } }
    }
  })

  chartInstances.set('error', chart)
}

function updateCharts(): void {
  destroyCharts()
  nextTick(() => initializeCharts())
}

function destroyCharts(): void {
  chartInstances.forEach(chart => chart.destroy())
  chartInstances.clear()
}

function startAutoRefresh(): void {
  refreshInterval = setInterval(() => refreshData(), 30000)
}

function stopAutoRefresh(): void {
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }
}

// Helper functions
function getHealthBadgeClass(status: string): string {
  switch (status) {
    case 'healthy': return 'bg-success'
    case 'degraded': return 'bg-warning'
    case 'unhealthy': return 'bg-danger'
    default: return 'bg-secondary'
  }
}

function getHealthIndicatorClass(status: string): string {
  switch (status) {
    case 'healthy': return 'text-success'
    case 'degraded': return 'text-warning'
    case 'unhealthy': return 'text-danger'
    default: return 'text-secondary'
  }
}

function getAlertClass(severity: AlertSeverity): string {
  switch (severity) {
    case 'critical': return 'alert-critical'
    case 'error': return 'alert-error'
    case 'warning': return 'alert-warning'
    default: return 'alert-info'
  }
}

function getAlertIcon(severity: AlertSeverity): string {
  switch (severity) {
    case 'critical': return 'fas fa-exclamation-triangle text-danger'
    case 'error': return 'fas fa-times-circle text-danger'
    case 'warning': return 'fas fa-exclamation-circle text-warning'
    default: return 'fas fa-info-circle text-info'
  }
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString()
}

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  
  if (days > 0) return `${days}d ${hours % 24}h`
  if (hours > 0) return `${hours}h ${minutes % 60}m`
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`
  return `${seconds}s`
}
</script>

<style scoped>
.health-indicator {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid currentColor;
  opacity: 0.8;
}

.metric-card {
  display: flex;
  align-items: center;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.02);
  border-radius: 8px;
  margin-bottom: 1rem;
}

.metric-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.8);
  margin-right: 1rem;
}

.service-card {
  padding: 1rem;
  background: rgba(0, 0, 0, 0.02);
  border-radius: 8px;
}

.alert-list, .error-list {
  max-height: 400px;
  overflow-y: auto;
}

.alert-item, .error-item {
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  background: rgba(0, 0, 0, 0.02);
}

.alert-critical { border-left: 4px solid #dc3545; }
.alert-error { border-left: 4px solid #dc3545; }
.alert-warning { border-left: 4px solid #ffc107; }
.alert-info { border-left: 4px solid #0dcaf0; }
</style>

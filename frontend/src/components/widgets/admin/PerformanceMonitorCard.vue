<template>
  <div class="performance-monitor-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-indigo-500">
          <Icon name="trending-up" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Performance Monitor</h3>
          <p class="text-sm text-gray-500">Real-time application performance metrics</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="refreshMetrics" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
        <select 
          v-model="selectedTimeframe" 
          @change="updateTimeframe"
          class="text-xs border border-gray-300 rounded px-2 py-1"
        >
          <option value="5m">Last 5 Minutes</option>
          <option value="1h">Last Hour</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
        </select>
      </div>
    </div>

    <!-- Performance Overview -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ performanceMetrics.uptime }}%</div>
        <div class="text-xs text-green-600 font-medium">Uptime</div>
        <div class="text-xs text-gray-500 mt-1">
          {{ performanceMetrics.uptimeDays }} days
        </div>
      </div>
      <div class="text-center p-4 bg-blue-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">{{ performanceMetrics.responseTime }}ms</div>
        <div class="text-xs text-blue-600 font-medium">Avg Response</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(performanceMetrics.responseTimeChange)">{{ formatChange(performanceMetrics.responseTimeChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-purple-50 rounded-lg">
        <div class="text-2xl font-bold text-purple-600">{{ performanceMetrics.throughput }}</div>
        <div class="text-xs text-purple-600 font-medium">Requests/min</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(performanceMetrics.throughputChange)">{{ formatChange(performanceMetrics.throughputChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-red-50 rounded-lg">
        <div class="text-2xl font-bold text-red-600">{{ performanceMetrics.errorRate }}%</div>
        <div class="text-xs text-red-600 font-medium">Error Rate</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(-performanceMetrics.errorRateChange)">{{ formatChange(performanceMetrics.errorRateChange) }}</span>
        </div>
      </div>
    </div>

    <!-- Performance Chart -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-3">
        <h4 class="text-sm font-medium text-gray-700">Performance Trends</h4>
        <div class="flex items-center space-x-4 text-xs">
          <div class="flex items-center space-x-1">
            <div class="w-3 h-3 bg-blue-500 rounded"></div>
            <span class="text-gray-600">Response Time</span>
          </div>
          <div class="flex items-center space-x-1">
            <div class="w-3 h-3 bg-green-500 rounded"></div>
            <span class="text-gray-600">Throughput</span>
          </div>
          <div class="flex items-center space-x-1">
            <div class="w-3 h-3 bg-red-500 rounded"></div>
            <span class="text-gray-600">Error Rate</span>
          </div>
        </div>
      </div>
      <div class="h-48 bg-gray-50 rounded-lg p-4">
        <!-- Chart placeholder - would integrate with actual charting library -->
        <div class="w-full h-full flex items-center justify-center text-gray-400">
          <div class="text-center">
            <Icon name="activity" class="w-8 h-8 mx-auto mb-2" />
            <p class="text-sm">Performance Chart</p>
            <p class="text-xs">{{ selectedTimeframe }} timeframe</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Service Health -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Service Health</h4>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div v-for="service in serviceHealth" :key="service.name" 
             class="p-4 border border-gray-200 rounded-lg">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center space-x-3">
              <div class="w-3 h-3 rounded-full" :class="getServiceStatusColor(service.status)"></div>
              <div>
                <div class="text-sm font-medium text-gray-900">{{ service.name }}</div>
                <div class="text-xs text-gray-500">{{ service.description }}</div>
              </div>
            </div>
            <span class="text-xs font-medium" :class="getServiceStatusTextColor(service.status)">
              {{ service.status.toUpperCase() }}
            </span>
          </div>
          <div class="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span class="text-gray-600">Response Time:</span>
              <span class="font-medium ml-1">{{ service.responseTime }}ms</span>
            </div>
            <div>
              <span class="text-gray-600">Last Check:</span>
              <span class="font-medium ml-1">{{ formatTime(service.lastCheck) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Alerts -->
    <div v-if="performanceAlerts.length > 0" class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Performance Alerts</h4>
      <div class="space-y-2">
        <div v-for="alert in performanceAlerts" :key="alert.id" 
             class="flex items-center justify-between p-3 rounded-lg" 
             :class="getAlertColor(alert.severity)">
          <div class="flex items-center space-x-3">
            <Icon :name="getAlertIcon(alert.severity)" class="w-4 h-4" />
            <div>
              <div class="text-sm font-medium">{{ alert.message }}</div>
              <div class="text-xs opacity-75">{{ alert.metric }} • {{ formatTime(alert.timestamp) }}</div>
            </div>
          </div>
          <button 
            @click="dismissAlert(alert.id)"
            class="text-xs opacity-75 hover:opacity-100 transition-opacity"
          >
            <Icon name="x" class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Resource Usage -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Resource Usage</h4>
      <div class="space-y-4">
        <div v-for="resource in resourceUsage" :key="resource.name" 
             class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <Icon :name="resource.icon" class="w-4 h-4 text-gray-500" />
            <span class="text-sm text-gray-700">{{ resource.name }}</span>
          </div>
          <div class="flex items-center space-x-3">
            <div class="w-24 bg-gray-200 rounded-full h-2">
              <div class="h-2 rounded-full transition-all duration-500" 
                   :class="getResourceColor(resource.usage)"
                   :style="{ width: `${resource.usage}%` }"></div>
            </div>
            <span class="text-sm font-medium text-gray-900 w-12 text-right">{{ resource.usage }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button class="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View Detailed Metrics
          </button>
          <button class="text-sm text-green-600 hover:text-green-800 font-medium">
            Export Report
          </button>
        </div>
        <div class="text-xs text-gray-500">
          Last updated: {{ formatTime(lastUpdated) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icon from '@/components/ui/Icon.vue'

interface PerformanceMetrics {
  uptime: number
  uptimeDays: number
  responseTime: number
  responseTimeChange: number
  throughput: number
  throughputChange: number
  errorRate: number
  errorRateChange: number
}

interface ServiceHealth {
  name: string
  description: string
  status: 'healthy' | 'warning' | 'critical' | 'down'
  responseTime: number
  lastCheck: string
}

interface PerformanceAlert {
  id: string
  message: string
  metric: string
  severity: 'info' | 'warning' | 'error'
  timestamp: string
}

interface ResourceUsage {
  name: string
  icon: string
  usage: number
}

// Props
interface Props {
  refreshInterval?: number
}

const props = withDefaults(defineProps<Props>(), {
  refreshInterval: 30000 // 30 seconds
})

// Reactive data
const isRefreshing = ref(false)
const selectedTimeframe = ref('1h')
const lastUpdated = ref(new Date().toISOString())

const performanceMetrics = ref<PerformanceMetrics>({
  uptime: 99.8,
  uptimeDays: 127,
  responseTime: 156,
  responseTimeChange: -8.2,
  throughput: 1247,
  throughputChange: 15.3,
  errorRate: 0.12,
  errorRateChange: -0.05
})

const serviceHealth = ref<ServiceHealth[]>([
  {
    name: 'API Gateway',
    description: 'Main application API',
    status: 'healthy',
    responseTime: 89,
    lastCheck: '2024-01-15T10:30:00Z'
  },
  {
    name: 'Database',
    description: 'Primary PostgreSQL cluster',
    status: 'healthy',
    responseTime: 23,
    lastCheck: '2024-01-15T10:29:00Z'
  },
  {
    name: 'Redis Cache',
    description: 'Session and data cache',
    status: 'warning',
    responseTime: 145,
    lastCheck: '2024-01-15T10:28:00Z'
  },
  {
    name: 'File Storage',
    description: 'AWS S3 bucket',
    status: 'healthy',
    responseTime: 67,
    lastCheck: '2024-01-15T10:30:00Z'
  }
])

const performanceAlerts = ref<PerformanceAlert[]>([
  {
    id: '1',
    message: 'Response time spike detected',
    metric: 'Average Response Time',
    severity: 'warning',
    timestamp: '2024-01-15T10:25:00Z'
  },
  {
    id: '2',
    message: 'Cache hit ratio below threshold',
    metric: 'Cache Performance',
    severity: 'info',
    timestamp: '2024-01-15T10:20:00Z'
  }
])

const resourceUsage = ref<ResourceUsage[]>([
  { name: 'CPU Usage', icon: 'cpu', usage: 45 },
  { name: 'Memory Usage', icon: 'hard-drive', usage: 67 },
  { name: 'Disk I/O', icon: 'database', usage: 23 },
  { name: 'Network Bandwidth', icon: 'wifi', usage: 34 }
])

// Methods
const refreshMetrics = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update metrics with some variation
    performanceMetrics.value = {
      ...performanceMetrics.value,
      responseTime: Math.max(50, Math.min(300, performanceMetrics.value.responseTime + (Math.random() - 0.5) * 20)),
      throughput: Math.max(800, Math.min(2000, performanceMetrics.value.throughput + (Math.random() - 0.5) * 100)),
      errorRate: Math.max(0, Math.min(2, performanceMetrics.value.errorRate + (Math.random() - 0.5) * 0.1))
    }
    
    lastUpdated.value = new Date().toISOString()
  } catch (error) {
    console.error('Failed to refresh performance metrics:', error)
  } finally {
    isRefreshing.value = false
  }
}

const updateTimeframe = () => {
  // Update data based on selected timeframe
  refreshMetrics()
}

const getChangeColor = (change: number): string => {
  if (change > 0) return 'text-green-600'
  if (change < 0) return 'text-red-600'
  return 'text-gray-600'
}

const formatChange = (change: number): string => {
  const sign = change > 0 ? '+' : ''
  return `${sign}${change.toFixed(1)}%`
}

const getServiceStatusColor = (status: string): string => {
  const colors = {
    'healthy': 'bg-green-500',
    'warning': 'bg-yellow-500',
    'critical': 'bg-red-500',
    'down': 'bg-gray-500'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-500'
}

const getServiceStatusTextColor = (status: string): string => {
  const colors = {
    'healthy': 'text-green-600',
    'warning': 'text-yellow-600',
    'critical': 'text-red-600',
    'down': 'text-gray-600'
  }
  return colors[status as keyof typeof colors] || 'text-gray-600'
}

const getAlertIcon = (severity: string): string => {
  const icons = {
    'info': 'info',
    'warning': 'alert-triangle',
    'error': 'alert-circle'
  }
  return icons[severity as keyof typeof icons] || 'info'
}

const getAlertColor = (severity: string): string => {
  const colors = {
    'info': 'bg-blue-50 text-blue-800 border border-blue-200',
    'warning': 'bg-yellow-50 text-yellow-800 border border-yellow-200',
    'error': 'bg-red-50 text-red-800 border border-red-200'
  }
  return colors[severity as keyof typeof colors] || 'bg-gray-50 text-gray-800 border border-gray-200'
}

const getResourceColor = (usage: number): string => {
  if (usage < 50) return 'bg-green-500'
  if (usage < 75) return 'bg-yellow-500'
  return 'bg-red-500'
}

const dismissAlert = (alertId: string) => {
  performanceAlerts.value = performanceAlerts.value.filter(alert => alert.id !== alertId)
}

const formatTime = (timestamp: string): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
}

// Lifecycle
let refreshInterval: NodeJS.Timeout | null = null

onMounted(() => {
  refreshMetrics()
  
  if (props.refreshInterval > 0) {
    refreshInterval = setInterval(refreshMetrics, props.refreshInterval)
  }
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.performance-monitor-card {
  min-height: 700px;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>



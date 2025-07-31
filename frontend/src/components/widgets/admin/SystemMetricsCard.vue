<template>
  <div class="system-metrics-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-purple-500">
          <Icon name="bar-chart" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">System Metrics</h3>
          <p class="text-sm text-gray-500">Performance and resource monitoring</p>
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
          v-model="selectedPeriod" 
          @change="updatePeriod"
          class="text-xs border border-gray-300 rounded px-2 py-1"
        >
          <option value="5m">Last 5 Minutes</option>
          <option value="1h">Last Hour</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
        </select>
      </div>
    </div>

    <!-- Key Metrics Overview -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-blue-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">{{ systemMetrics.cpuUsage }}%</div>
        <div class="text-xs text-blue-600 font-medium">CPU Usage</div>
        <div class="w-full bg-blue-200 rounded-full h-1 mt-2">
          <div class="bg-blue-600 h-1 rounded-full transition-all duration-500" 
               :style="{ width: `${systemMetrics.cpuUsage}%` }"></div>
        </div>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ systemMetrics.memoryUsage }}%</div>
        <div class="text-xs text-green-600 font-medium">Memory Usage</div>
        <div class="w-full bg-green-200 rounded-full h-1 mt-2">
          <div class="bg-green-600 h-1 rounded-full transition-all duration-500" 
               :style="{ width: `${systemMetrics.memoryUsage}%` }"></div>
        </div>
      </div>
      <div class="text-center p-4 bg-yellow-50 rounded-lg">
        <div class="text-2xl font-bold text-yellow-600">{{ systemMetrics.diskUsage }}%</div>
        <div class="text-xs text-yellow-600 font-medium">Disk Usage</div>
        <div class="w-full bg-yellow-200 rounded-full h-1 mt-2">
          <div class="bg-yellow-600 h-1 rounded-full transition-all duration-500" 
               :style="{ width: `${systemMetrics.diskUsage}%` }"></div>
        </div>
      </div>
      <div class="text-center p-4 bg-red-50 rounded-lg">
        <div class="text-2xl font-bold text-red-600">{{ systemMetrics.networkLatency }}ms</div>
        <div class="text-xs text-red-600 font-medium">Network Latency</div>
        <div class="w-full bg-red-200 rounded-full h-1 mt-2">
          <div class="bg-red-600 h-1 rounded-full transition-all duration-500" 
               :style="{ width: `${Math.min(systemMetrics.networkLatency / 10, 100)}%` }"></div>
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
            <span class="text-gray-600">CPU</span>
          </div>
          <div class="flex items-center space-x-1">
            <div class="w-3 h-3 bg-green-500 rounded"></div>
            <span class="text-gray-600">Memory</span>
          </div>
          <div class="flex items-center space-x-1">
            <div class="w-3 h-3 bg-yellow-500 rounded"></div>
            <span class="text-gray-600">Disk I/O</span>
          </div>
        </div>
      </div>
      <div class="h-48 bg-gray-50 rounded-lg p-4">
        <!-- Chart placeholder - would integrate with actual charting library -->
        <div class="w-full h-full flex items-center justify-center text-gray-400">
          <div class="text-center">
            <Icon name="trending-up" class="w-8 h-8 mx-auto mb-2" />
            <p class="text-sm">Performance Chart</p>
            <p class="text-xs">{{ selectedPeriod }} timeframe</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Detailed Metrics -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <!-- Server Resources -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-3">Server Resources</h4>
        <div class="space-y-3">
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center space-x-3">
              <Icon name="cpu" class="w-5 h-5 text-blue-500" />
              <div>
                <div class="text-sm font-medium text-gray-900">CPU Cores</div>
                <div class="text-xs text-gray-500">{{ serverResources.cpuCores }} cores active</div>
              </div>
            </div>
            <div class="text-sm font-semibold text-gray-900">{{ serverResources.cpuLoad }}</div>
          </div>
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center space-x-3">
              <Icon name="hard-drive" class="w-5 h-5 text-green-500" />
              <div>
                <div class="text-sm font-medium text-gray-900">Memory</div>
                <div class="text-xs text-gray-500">{{ serverResources.memoryTotal }} total</div>
              </div>
            </div>
            <div class="text-sm font-semibold text-gray-900">{{ serverResources.memoryUsed }}</div>
          </div>
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center space-x-3">
              <Icon name="database" class="w-5 h-5 text-yellow-500" />
              <div>
                <div class="text-sm font-medium text-gray-900">Storage</div>
                <div class="text-xs text-gray-500">{{ serverResources.storageTotal }} total</div>
              </div>
            </div>
            <div class="text-sm font-semibold text-gray-900">{{ serverResources.storageUsed }}</div>
          </div>
        </div>
      </div>

      <!-- Network & API -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-3">Network & API</h4>
        <div class="space-y-3">
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center space-x-3">
              <Icon name="globe" class="w-5 h-5 text-purple-500" />
              <div>
                <div class="text-sm font-medium text-gray-900">API Requests</div>
                <div class="text-xs text-gray-500">Per minute</div>
              </div>
            </div>
            <div class="text-sm font-semibold text-gray-900">{{ networkMetrics.apiRequests }}/min</div>
          </div>
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center space-x-3">
              <Icon name="clock" class="w-5 h-5 text-blue-500" />
              <div>
                <div class="text-sm font-medium text-gray-900">Response Time</div>
                <div class="text-xs text-gray-500">Average</div>
              </div>
            </div>
            <div class="text-sm font-semibold text-gray-900">{{ networkMetrics.avgResponseTime }}ms</div>
          </div>
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center space-x-3">
              <Icon name="wifi" class="w-5 h-5 text-green-500" />
              <div>
                <div class="text-sm font-medium text-gray-900">Bandwidth</div>
                <div class="text-xs text-gray-500">Current usage</div>
              </div>
            </div>
            <div class="text-sm font-semibold text-gray-900">{{ networkMetrics.bandwidth }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- System Alerts -->
    <div v-if="systemAlerts.length > 0">
      <h4 class="text-sm font-medium text-gray-700 mb-3">System Alerts</h4>
      <div class="space-y-2">
        <div v-for="alert in systemAlerts" :key="alert.id" 
             class="flex items-center justify-between p-3 rounded-lg" 
             :class="getAlertColor(alert.severity)">
          <div class="flex items-center space-x-3">
            <Icon :name="getAlertIcon(alert.severity)" class="w-4 h-4" />
            <div>
              <div class="text-sm font-medium">{{ alert.message }}</div>
              <div class="text-xs opacity-75">{{ formatTime(alert.timestamp) }}</div>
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

    <!-- System Status Summary -->
    <div class="mt-6 pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-2">
          <div class="w-3 h-3 rounded-full" :class="getSystemStatusColor()"></div>
          <span class="text-sm font-medium text-gray-900">System Status: {{ getSystemStatus() }}</span>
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

interface SystemMetrics {
  cpuUsage: number
  memoryUsage: number
  diskUsage: number
  networkLatency: number
}

interface ServerResources {
  cpuCores: number
  cpuLoad: string
  memoryTotal: string
  memoryUsed: string
  storageTotal: string
  storageUsed: string
}

interface NetworkMetrics {
  apiRequests: number
  avgResponseTime: number
  bandwidth: string
}

interface SystemAlert {
  id: string
  message: string
  severity: 'info' | 'warning' | 'error'
  timestamp: string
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
const selectedPeriod = ref('1h')
const lastUpdated = ref(new Date().toISOString())

const systemMetrics = ref<SystemMetrics>({
  cpuUsage: 45,
  memoryUsage: 67,
  diskUsage: 23,
  networkLatency: 89
})

const serverResources = ref<ServerResources>({
  cpuCores: 8,
  cpuLoad: '2.1',
  memoryTotal: '32 GB',
  memoryUsed: '21.4 GB',
  storageTotal: '1 TB',
  storageUsed: '230 GB'
})

const networkMetrics = ref<NetworkMetrics>({
  apiRequests: 1247,
  avgResponseTime: 156,
  bandwidth: '45.2 MB/s'
})

const systemAlerts = ref<SystemAlert[]>([
  {
    id: '1',
    message: 'High memory usage detected on server-02',
    severity: 'warning',
    timestamp: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    message: 'Database connection pool near capacity',
    severity: 'info',
    timestamp: '2024-01-15T10:25:00Z'
  }
])

// Computed properties
const getSystemStatus = (): string => {
  const avgUsage = (systemMetrics.value.cpuUsage + systemMetrics.value.memoryUsage + systemMetrics.value.diskUsage) / 3
  
  if (avgUsage < 50) return 'Optimal'
  if (avgUsage < 75) return 'Good'
  if (avgUsage < 90) return 'Warning'
  return 'Critical'
}

const getSystemStatusColor = (): string => {
  const status = getSystemStatus()
  const colors = {
    'Optimal': 'bg-green-500',
    'Good': 'bg-blue-500',
    'Warning': 'bg-yellow-500',
    'Critical': 'bg-red-500'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-500'
}

// Methods
const refreshMetrics = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update metrics with some variation
    systemMetrics.value = {
      cpuUsage: Math.max(10, Math.min(90, systemMetrics.value.cpuUsage + (Math.random() - 0.5) * 10)),
      memoryUsage: Math.max(20, Math.min(95, systemMetrics.value.memoryUsage + (Math.random() - 0.5) * 8)),
      diskUsage: Math.max(10, Math.min(80, systemMetrics.value.diskUsage + (Math.random() - 0.5) * 5)),
      networkLatency: Math.max(20, Math.min(200, systemMetrics.value.networkLatency + (Math.random() - 0.5) * 20))
    }
    
    lastUpdated.value = new Date().toISOString()
  } catch (error) {
    console.error('Failed to refresh system metrics:', error)
  } finally {
    isRefreshing.value = false
  }
}

const updatePeriod = () => {
  // Update data based on selected period
  refreshMetrics()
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

const dismissAlert = (alertId: string) => {
  systemAlerts.value = systemAlerts.value.filter(alert => alert.id !== alertId)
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
.system-metrics-card {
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



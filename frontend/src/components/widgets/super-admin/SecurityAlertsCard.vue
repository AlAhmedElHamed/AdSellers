<template>
  <div class="security-alerts-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg" :class="alertSeverityColor">
          <Icon name="shield-alert" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Security Alerts</h3>
          <p class="text-sm text-gray-500">Real-time security monitoring</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" 
              :class="alertBadgeColor">
          {{ activeAlerts.length }} Active
        </span>
        <button 
          @click="refreshAlerts" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
      </div>
    </div>

    <!-- Alert Summary -->
    <div class="grid grid-cols-4 gap-4 mb-6">
      <div class="text-center p-3 bg-red-50 rounded-lg">
        <div class="text-xl font-bold text-red-600">{{ criticalAlerts }}</div>
        <div class="text-xs text-red-600 font-medium">Critical</div>
      </div>
      <div class="text-center p-3 bg-orange-50 rounded-lg">
        <div class="text-xl font-bold text-orange-600">{{ highAlerts }}</div>
        <div class="text-xs text-orange-600 font-medium">High</div>
      </div>
      <div class="text-center p-3 bg-yellow-50 rounded-lg">
        <div class="text-xl font-bold text-yellow-600">{{ mediumAlerts }}</div>
        <div class="text-xs text-yellow-600 font-medium">Medium</div>
      </div>
      <div class="text-center p-3 bg-blue-50 rounded-lg">
        <div class="text-xl font-bold text-blue-600">{{ lowAlerts }}</div>
        <div class="text-xs text-blue-600 font-medium">Low</div>
      </div>
    </div>

    <!-- Filter Tabs -->
    <div class="flex space-x-1 mb-4 bg-gray-100 rounded-lg p-1">
      <button 
        v-for="filter in alertFilters" 
        :key="filter.value"
        @click="activeFilter = filter.value"
        class="flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors"
        :class="activeFilter === filter.value 
          ? 'bg-white text-gray-900 shadow-sm' 
          : 'text-gray-600 hover:text-gray-900'"
      >
        {{ filter.label }}
        <span v-if="filter.count > 0" class="ml-2 text-xs bg-gray-200 px-1.5 py-0.5 rounded-full">
          {{ filter.count }}
        </span>
      </button>
    </div>

    <!-- Alerts List -->
    <div class="space-y-3 max-h-96 overflow-y-auto">
      <div v-for="alert in filteredAlerts" :key="alert.id" 
           class="border rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
           :class="getAlertBorderColor(alert.severity)"
           @click="showAlertDetails(alert)">
        <div class="flex items-start justify-between">
          <div class="flex items-start space-x-3 flex-1">
            <div class="p-1.5 rounded-full" :class="getAlertIconColor(alert.severity)">
              <Icon :name="getAlertIcon(alert.type)" class="w-4 h-4" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center space-x-2 mb-1">
                <h4 class="text-sm font-semibold text-gray-900 truncate">{{ alert.title }}</h4>
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                      :class="getSeverityBadgeColor(alert.severity)">
                  {{ alert.severity.toUpperCase() }}
                </span>
              </div>
              <p class="text-sm text-gray-600 mb-2">{{ alert.description }}</p>
              <div class="flex items-center space-x-4 text-xs text-gray-500">
                <span>{{ formatTime(alert.timestamp) }}</span>
                <span>{{ alert.source }}</span>
                <span v-if="alert.affectedUsers">{{ alert.affectedUsers }} users affected</span>
              </div>
            </div>
          </div>
          <div class="flex items-center space-x-2 ml-4">
            <button 
              v-if="!alert.acknowledged"
              @click.stop="acknowledgeAlert(alert.id)"
              class="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
            >
              Acknowledge
            </button>
            <button 
              @click.stop="resolveAlert(alert.id)"
              class="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200 transition-colors"
            >
              Resolve
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="filteredAlerts.length === 0" class="text-center py-8">
      <Icon name="shield-check" class="w-12 h-12 text-gray-300 mx-auto mb-3" />
      <p class="text-gray-500">No {{ activeFilter === 'all' ? '' : activeFilter }} alerts found</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useSuperAdminStore } from '@/stores/roleStores/superAdminStore'
import Icon from '@/components/ui/Icon.vue'

interface SecurityAlert {
  id: string
  title: string
  description: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  type: 'authentication' | 'authorization' | 'data-breach' | 'malware' | 'ddos' | 'suspicious-activity'
  source: string
  timestamp: string
  acknowledged: boolean
  resolved: boolean
  affectedUsers?: number
}

// Props
interface Props {
  refreshInterval?: number
  maxAlerts?: number
}

const props = withDefaults(defineProps<Props>(), {
  refreshInterval: 30000, // 30 seconds
  maxAlerts: 50
})

// Store
const superAdminStore = useSuperAdminStore()

// Reactive data
const isRefreshing = ref(false)
const activeFilter = ref('all')
const securityAlerts = ref<SecurityAlert[]>([
  {
    id: '1',
    title: 'Multiple Failed Login Attempts',
    description: 'Unusual number of failed login attempts detected from IP 192.168.1.100',
    severity: 'high',
    type: 'authentication',
    source: 'Auth Service',
    timestamp: '2024-01-15T10:30:00Z',
    acknowledged: false,
    resolved: false,
    affectedUsers: 1
  },
  {
    id: '2',
    title: 'Suspicious API Access Pattern',
    description: 'Abnormal API usage pattern detected for user account',
    severity: 'medium',
    type: 'suspicious-activity',
    source: 'API Gateway',
    timestamp: '2024-01-15T09:45:00Z',
    acknowledged: true,
    resolved: false,
    affectedUsers: 3
  },
  {
    id: '3',
    title: 'Unauthorized Access Attempt',
    description: 'Attempt to access admin panel without proper authorization',
    severity: 'critical',
    type: 'authorization',
    source: 'Security Monitor',
    timestamp: '2024-01-15T08:15:00Z',
    acknowledged: false,
    resolved: false
  },
  {
    id: '4',
    title: 'Rate Limit Exceeded',
    description: 'API rate limit exceeded by client application',
    severity: 'low',
    type: 'ddos',
    source: 'Rate Limiter',
    timestamp: '2024-01-15T07:30:00Z',
    acknowledged: true,
    resolved: true
  }
])

// Computed properties
const activeAlerts = computed(() => 
  securityAlerts.value.filter(alert => !alert.resolved)
)

const criticalAlerts = computed(() => 
  activeAlerts.value.filter(alert => alert.severity === 'critical').length
)

const highAlerts = computed(() => 
  activeAlerts.value.filter(alert => alert.severity === 'high').length
)

const mediumAlerts = computed(() => 
  activeAlerts.value.filter(alert => alert.severity === 'medium').length
)

const lowAlerts = computed(() => 
  activeAlerts.value.filter(alert => alert.severity === 'low').length
)

const alertSeverityColor = computed(() => {
  if (criticalAlerts.value > 0) return 'bg-red-500'
  if (highAlerts.value > 0) return 'bg-orange-500'
  if (mediumAlerts.value > 0) return 'bg-yellow-500'
  return 'bg-green-500'
})

const alertBadgeColor = computed(() => {
  if (criticalAlerts.value > 0) return 'bg-red-100 text-red-800'
  if (highAlerts.value > 0) return 'bg-orange-100 text-orange-800'
  if (mediumAlerts.value > 0) return 'bg-yellow-100 text-yellow-800'
  return 'bg-green-100 text-green-800'
})

const alertFilters = computed(() => [
  { label: 'All', value: 'all', count: activeAlerts.value.length },
  { label: 'Critical', value: 'critical', count: criticalAlerts.value },
  { label: 'High', value: 'high', count: highAlerts.value },
  { label: 'Medium', value: 'medium', count: mediumAlerts.value },
  { label: 'Low', value: 'low', count: lowAlerts.value },
  { label: 'Unacknowledged', value: 'unacknowledged', count: activeAlerts.value.filter(a => !a.acknowledged).length }
])

const filteredAlerts = computed(() => {
  let filtered = activeAlerts.value
  
  if (activeFilter.value !== 'all') {
    if (activeFilter.value === 'unacknowledged') {
      filtered = filtered.filter(alert => !alert.acknowledged)
    } else {
      filtered = filtered.filter(alert => alert.severity === activeFilter.value)
    }
  }
  
  return filtered.slice(0, props.maxAlerts)
})

// Methods
const refreshAlerts = async () => {
  isRefreshing.value = true
  try {
    await superAdminStore.fetchSecurityAlerts()
    // Update local data with store data
  } catch (error) {
    console.error('Failed to refresh security alerts:', error)
  } finally {
    isRefreshing.value = false
  }
}

const acknowledgeAlert = async (alertId: string) => {
  const alert = securityAlerts.value.find(a => a.id === alertId)
  if (alert) {
    alert.acknowledged = true
  }
}

const resolveAlert = async (alertId: string) => {
  const alert = securityAlerts.value.find(a => a.id === alertId)
  if (alert) {
    alert.resolved = true
  }
}

const showAlertDetails = (alert: SecurityAlert) => {
  // Emit event or navigate to alert details
  console.log('Show alert details:', alert)
}

const getAlertBorderColor = (severity: string): string => {
  const colors = {
    critical: 'border-red-200',
    high: 'border-orange-200',
    medium: 'border-yellow-200',
    low: 'border-blue-200'
  }
  return colors[severity as keyof typeof colors] || 'border-gray-200'
}

const getAlertIconColor = (severity: string): string => {
  const colors = {
    critical: 'bg-red-100 text-red-600',
    high: 'bg-orange-100 text-orange-600',
    medium: 'bg-yellow-100 text-yellow-600',
    low: 'bg-blue-100 text-blue-600'
  }
  return colors[severity as keyof typeof colors] || 'bg-gray-100 text-gray-600'
}

const getSeverityBadgeColor = (severity: string): string => {
  const colors = {
    critical: 'bg-red-100 text-red-800',
    high: 'bg-orange-100 text-orange-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-blue-100 text-blue-800'
  }
  return colors[severity as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getAlertIcon = (type: string): string => {
  const icons = {
    authentication: 'user-x',
    authorization: 'shield-x',
    'data-breach': 'database-x',
    malware: 'bug',
    ddos: 'zap',
    'suspicious-activity': 'eye'
  }
  return icons[type as keyof typeof icons] || 'alert-triangle'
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
  refreshAlerts()
  
  if (props.refreshInterval > 0) {
    refreshInterval = setInterval(refreshAlerts, props.refreshInterval)
  }
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.security-alerts-card {
  min-height: 500px;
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



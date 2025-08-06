<template>
  <div class="system-health-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg" :class="healthStatusColor">
          <Icon :name="healthStatusIcon" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">System Health</h3>
          <p class="text-sm text-gray-500">Real-time system monitoring</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="refreshHealth" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
        <div class="text-xs text-gray-500">
          Last updated: {{ lastUpdated }}
        </div>
      </div>
    </div>

    <!-- Overall Health Status -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-medium text-gray-700">Overall Health</span>
        <span class="text-sm font-semibold" :class="healthTextColor">
          {{ healthStatus.overall.status }}
        </span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-2">
        <div 
          class="h-2 rounded-full transition-all duration-500" 
          :class="healthStatusColor"
          :style="{ width: `${healthStatus.overall.score}%` }"
        ></div>
      </div>
      <div class="text-xs text-gray-500 mt-1">
        Score: {{ healthStatus.overall.score }}/100
      </div>
    </div>

    <!-- System Components -->
    <div class="space-y-4">
      <h4 class="text-sm font-medium text-gray-700 mb-3">System Components</h4>
      
      <div 
        v-for="component in healthStatus.components" 
        :key="component.name"
        class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
      >
        <div class="flex items-center space-x-3">
          <div 
            class="w-3 h-3 rounded-full" 
            :class="getComponentStatusColor(component.status)"
          ></div>
          <div>
            <div class="text-sm font-medium text-gray-900">{{ component.name }}</div>
            <div class="text-xs text-gray-500">{{ component.description }}</div>
          </div>
        </div>
        <div class="text-right">
          <div class="text-sm font-medium" :class="getComponentTextColor(component.status)">
            {{ component.status }}
          </div>
          <div class="text-xs text-gray-500">
            {{ component.responseTime }}ms
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="mt-6 pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="text-sm text-gray-600">
          <Icon name="alert-triangle" class="w-4 h-4 inline mr-1" />
          {{ activeAlerts }} active alerts
        </div>
        <div class="flex space-x-2">
          <button 
            @click="viewSystemLogs"
            class="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            View Logs
          </button>
          <button 
            @click="runDiagnostics"
            class="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
          >
            Run Diagnostics
          </button>
        </div>
      </div>
    </div>

    <!-- Emergency Actions (only show if critical issues) -->
    <div v-if="hasCriticalIssues" class="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-2">
          <Icon name="alert-circle" class="w-4 h-4 text-red-600" />
          <span class="text-sm font-medium text-red-800">Critical Issues Detected</span>
        </div>
        <button 
          @click="initiateEmergencyProtocol"
          class="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
        >
          Emergency Protocol
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import Icon from '@/components/ui/Icon.vue'

interface SystemComponent {
  name: string
  description: string
  status: 'healthy' | 'warning' | 'critical' | 'offline'
  responseTime: number
  lastCheck: string
}

interface HealthStatus {
  overall: {
    status: string
    score: number
  }
  components: SystemComponent[]
  lastUpdated: string
}

// Reactive data
const isRefreshing = ref(false)
const activeAlerts = ref(3)
const healthStatus = ref<HealthStatus>({
  overall: {
    status: 'Healthy',
    score: 94
  },
  components: [
    {
      name: 'Database',
      description: 'Primary PostgreSQL cluster',
      status: 'healthy',
      responseTime: 12,
      lastCheck: '2 minutes ago'
    },
    {
      name: 'API Gateway',
      description: 'Main API endpoint',
      status: 'healthy',
      responseTime: 45,
      lastCheck: '1 minute ago'
    },
    {
      name: 'Redis Cache',
      description: 'Session and data cache',
      status: 'warning',
      responseTime: 89,
      lastCheck: '3 minutes ago'
    },
    {
      name: 'AI Services',
      description: 'OpenAI and Claude integrations',
      status: 'healthy',
      responseTime: 234,
      lastCheck: '1 minute ago'
    },
    {
      name: 'Payment Gateway',
      description: 'Stripe and PayPal services',
      status: 'healthy',
      responseTime: 156,
      lastCheck: '2 minutes ago'
    },
    {
      name: 'Email Service',
      description: 'SMTP and notification delivery',
      status: 'healthy',
      responseTime: 78,
      lastCheck: '1 minute ago'
    }
  ],
  lastUpdated: new Date().toLocaleTimeString()
})

const notificationStore = useNotificationStore()
let healthCheckInterval: NodeJS.Timeout | null = null

// Computed properties
const lastUpdated = computed(() => {
  return new Date().toLocaleTimeString()
})

const healthStatusColor = computed(() => {
  const score = healthStatus.value.overall.score
  if (score >= 90) return 'bg-green-500'
  if (score >= 70) return 'bg-yellow-500'
  return 'bg-red-500'
})

const healthStatusIcon = computed(() => {
  const score = healthStatus.value.overall.score
  if (score >= 90) return 'check-circle'
  if (score >= 70) return 'alert-triangle'
  return 'x-circle'
})

const healthTextColor = computed(() => {
  const score = healthStatus.value.overall.score
  if (score >= 90) return 'text-green-600'
  if (score >= 70) return 'text-yellow-600'
  return 'text-red-600'
})

const hasCriticalIssues = computed(() => {
  return healthStatus.value.components.some(c => c.status === 'critical' || c.status === 'offline')
})

// Methods
const getComponentStatusColor = (status: string) => {
  switch (status) {
    case 'healthy': return 'bg-green-500'
    case 'warning': return 'bg-yellow-500'
    case 'critical': return 'bg-red-500'
    case 'offline': return 'bg-gray-500'
    default: return 'bg-gray-500'
  }
}

const getComponentTextColor = (status: string) => {
  switch (status) {
    case 'healthy': return 'text-green-600'
    case 'warning': return 'text-yellow-600'
    case 'critical': return 'text-red-600'
    case 'offline': return 'text-gray-600'
    default: return 'text-gray-600'
  }
}

const refreshHealth = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update health status (in real app, this would fetch from API)
    healthStatus.value.lastUpdated = new Date().toLocaleTimeString()
    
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
    isRefreshing.value = false
  }
}

const viewSystemLogs = () => {
  // Navigate to system logs page
  console.log('Navigating to system logs...')
}

const runDiagnostics = () => {
  // Run system diagnostics
  console.log('Running system diagnostics...')
  notificationStore.addNotification({
    type: 'info',
    title: 'Diagnostics Started',
    message: 'System diagnostics are now running'
  })
}

const initiateEmergencyProtocol = () => {
  // Initiate emergency protocol
  console.log('Initiating emergency protocol...')
  notificationStore.addNotification({
    type: 'warning',
    title: 'Emergency Protocol Initiated',
    message: 'Emergency response procedures have been activated'
  })
}

const startHealthMonitoring = () => {
  // Start periodic health checks every 30 seconds
  healthCheckInterval = setInterval(() => {
    // In real app, this would make API calls to check system health
    healthStatus.value.lastUpdated = new Date().toLocaleTimeString()
  }, 30000)
}

const stopHealthMonitoring = () => {
  if (healthCheckInterval) {
    clearInterval(healthCheckInterval)
    healthCheckInterval = null
  }
}

// Lifecycle
onMounted(() => {
  startHealthMonitoring()
})

onUnmounted(() => {
  stopHealthMonitoring()
})
</script>

<style scoped>
.system-health-card {
  /* Custom styles for system health card */
}

/* Pulse animation for critical status */
.bg-red-500 {
  animation: pulse-red 2s infinite;
}

@keyframes pulse-red {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
}
</style>



<template>
  <div class="audit-log-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-gray-600">
          <Icon name="file-text" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Audit Log</h3>
          <p class="text-sm text-gray-500">System activity and security audit trail</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="refreshLogs" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
        <button 
          @click="exportLogs"
          class="px-3 py-1 bg-gray-600 text-white text-xs rounded-md hover:bg-gray-700 transition-colors"
        >
          Export
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Event Type</label>
        <select 
          v-model="filters.eventType" 
          @change="applyFilters"
          class="w-full text-xs border border-gray-300 rounded px-2 py-1"
        >
          <option value="">All Events</option>
          <option value="authentication">Authentication</option>
          <option value="authorization">Authorization</option>
          <option value="data_access">Data Access</option>
          <option value="configuration">Configuration</option>
          <option value="system">System</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Severity</label>
        <select 
          v-model="filters.severity" 
          @change="applyFilters"
          class="w-full text-xs border border-gray-300 rounded px-2 py-1"
        >
          <option value="">All Levels</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="error">Error</option>
          <option value="critical">Critical</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">User</label>
        <input 
          v-model="filters.user" 
          @input="applyFilters"
          type="text" 
          placeholder="Filter by user"
          class="w-full text-xs border border-gray-300 rounded px-2 py-1"
        />
      </div>
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Time Range</label>
        <select 
          v-model="filters.timeRange" 
          @change="applyFilters"
          class="w-full text-xs border border-gray-300 rounded px-2 py-1"
        >
          <option value="1h">Last Hour</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>
      </div>
    </div>

    <!-- Audit Statistics -->
    <div class="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      <div class="text-center p-3 bg-blue-50 rounded-lg">
        <div class="text-xl font-bold text-blue-600">{{ auditStats.total }}</div>
        <div class="text-xs text-blue-600 font-medium">Total Events</div>
      </div>
      <div class="text-center p-3 bg-green-50 rounded-lg">
        <div class="text-xl font-bold text-green-600">{{ auditStats.info }}</div>
        <div class="text-xs text-green-600 font-medium">Info</div>
      </div>
      <div class="text-center p-3 bg-yellow-50 rounded-lg">
        <div class="text-xl font-bold text-yellow-600">{{ auditStats.warning }}</div>
        <div class="text-xs text-yellow-600 font-medium">Warning</div>
      </div>
      <div class="text-center p-3 bg-red-50 rounded-lg">
        <div class="text-xl font-bold text-red-600">{{ auditStats.error }}</div>
        <div class="text-xs text-red-600 font-medium">Error</div>
      </div>
      <div class="text-center p-3 bg-purple-50 rounded-lg">
        <div class="text-xl font-bold text-purple-600">{{ auditStats.critical }}</div>
        <div class="text-xs text-purple-600 font-medium">Critical</div>
      </div>
    </div>

    <!-- Audit Log Entries -->
    <div class="space-y-3 mb-6">
      <div v-for="log in filteredLogs" :key="log.id" 
           class="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
        <div class="flex items-start justify-between mb-3">
          <div class="flex items-start space-x-3">
            <div class="w-2 h-2 rounded-full mt-2" :class="getSeverityColor(log.severity)"></div>
            <div class="flex-1">
              <div class="flex items-center space-x-2 mb-1">
                <h4 class="text-sm font-medium text-gray-900">{{ log.event }}</h4>
                <span class="text-xs px-2 py-0.5 rounded-full" :class="getEventTypeColor(log.eventType)">
                  {{ log.eventType.replace('_', ' ').toUpperCase() }}
                </span>
                <span class="text-xs px-2 py-0.5 rounded-full" :class="getSeverityBadgeColor(log.severity)">
                  {{ log.severity.toUpperCase() }}
                </span>
              </div>
              <p class="text-sm text-gray-600 mb-2">{{ log.description }}</p>
              <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs text-gray-500">
                <div>
                  <span class="font-medium">User:</span> {{ log.user || 'System' }}
                </div>
                <div>
                  <span class="font-medium">IP Address:</span> {{ log.ipAddress }}
                </div>
                <div>
                  <span class="font-medium">User Agent:</span> {{ log.userAgent || 'N/A' }}
                </div>
              </div>
            </div>
          </div>
          <div class="text-right">
            <div class="text-xs text-gray-600">{{ formatTime(log.timestamp) }}</div>
            <button 
              @click="viewLogDetails(log)"
              class="text-xs text-blue-600 hover:text-blue-800 mt-1"
            >
              View Details
            </button>
          </div>
        </div>
        
        <div v-if="log.metadata && Object.keys(log.metadata).length > 0" 
             class="mt-3 p-3 bg-gray-50 rounded border">
          <div class="text-xs font-medium text-gray-700 mb-2">Additional Information:</div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs">
            <div v-for="(value, key) in log.metadata" :key="key">
              <span class="text-gray-600">{{ formatMetadataKey(key) }}:</span>
              <span class="font-medium ml-1">{{ formatMetadataValue(value) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Load More -->
    <div v-if="hasMoreLogs" class="text-center">
      <button 
        @click="loadMoreLogs"
        :disabled="isLoadingMore"
        class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:border-gray-400 transition-colors"
      >
        <Icon v-if="isLoadingMore" name="loader" class="w-4 h-4 animate-spin inline mr-2" />
        {{ isLoadingMore ? 'Loading...' : 'Load More Logs' }}
      </button>
    </div>

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button class="text-sm text-gray-600 hover:text-gray-800 font-medium">
            Advanced Search
          </button>
          <button class="text-sm text-blue-600 hover:text-blue-800 font-medium">
            Create Alert Rule
          </button>
          <button class="text-sm text-purple-600 hover:text-purple-800 font-medium">
            Generate Report
          </button>
        </div>
        <div class="text-xs text-gray-500">
          Showing {{ filteredLogs.length }} of {{ auditStats.total }} events
        </div>
      </div>
    </div>

    <!-- Log Details Modal -->
    <div v-if="selectedLog" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[80vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">Audit Log Details</h3>
          <button @click="selectedLog = null" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <div class="space-y-4">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Event ID</label>
              <div class="text-sm font-mono bg-gray-50 p-2 rounded border">{{ selectedLog.id }}</div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Timestamp</label>
              <div class="text-sm bg-gray-50 p-2 rounded border">{{ formatFullTime(selectedLog.timestamp) }}</div>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Event</label>
            <div class="text-sm bg-gray-50 p-2 rounded border">{{ selectedLog.event }}</div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <div class="text-sm bg-gray-50 p-2 rounded border">{{ selectedLog.description }}</div>
          </div>
          
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
              <div class="text-sm bg-gray-50 p-2 rounded border">{{ selectedLog.eventType }}</div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Severity</label>
              <div class="text-sm bg-gray-50 p-2 rounded border">{{ selectedLog.severity }}</div>
            </div>
          </div>
          
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">User</label>
              <div class="text-sm bg-gray-50 p-2 rounded border">{{ selectedLog.user || 'System' }}</div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">IP Address</label>
              <div class="text-sm bg-gray-50 p-2 rounded border">{{ selectedLog.ipAddress }}</div>
            </div>
          </div>
          
          <div v-if="selectedLog.userAgent">
            <label class="block text-sm font-medium text-gray-700 mb-1">User Agent</label>
            <div class="text-sm bg-gray-50 p-2 rounded border break-all">{{ selectedLog.userAgent }}</div>
          </div>
          
          <div v-if="selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0">
            <label class="block text-sm font-medium text-gray-700 mb-1">Metadata</label>
            <div class="text-sm bg-gray-50 p-2 rounded border">
              <pre class="whitespace-pre-wrap">{{ JSON.stringify(selectedLog.metadata, null, 2) }}</pre>
            </div>
          </div>
        </div>
        
        <div class="flex items-center justify-end space-x-3 pt-4 mt-6 border-t border-gray-200">
          <button 
            @click="selectedLog = null"
            class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
          >
            Close
          </button>
          <button class="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700">
            Export This Log
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Icon from '@/components/ui/Icon.vue'

interface AuditLog {
  id: string
  event: string
  description: string
  eventType: 'authentication' | 'authorization' | 'data_access' | 'configuration' | 'system'
  severity: 'info' | 'warning' | 'error' | 'critical'
  user?: string
  ipAddress: string
  userAgent?: string
  timestamp: string
  metadata?: Record<string, any>
}

interface AuditStats {
  total: number
  info: number
  warning: number
  error: number
  critical: number
}

interface Filters {
  eventType: string
  severity: string
  user: string
  timeRange: string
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
const isLoadingMore = ref(false)
const hasMoreLogs = ref(true)
const selectedLog = ref<AuditLog | null>(null)

const filters = ref<Filters>({
  eventType: '',
  severity: '',
  user: '',
  timeRange: '24h'
})

const auditLogs = ref<AuditLog[]>([
  {
    id: '1',
    event: 'User Login',
    description: 'Successful user authentication',
    eventType: 'authentication',
    severity: 'info',
    user: 'john.doe@example.com',
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    timestamp: '2024-01-15T10:30:00Z',
    metadata: {
      sessionId: 'sess_123456789',
      loginMethod: 'password',
      mfaUsed: true
    }
  },
  {
    id: '2',
    event: 'Failed Login Attempt',
    description: 'Invalid credentials provided',
    eventType: 'authentication',
    severity: 'warning',
    user: 'unknown@example.com',
    ipAddress: '203.0.113.45',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    timestamp: '2024-01-15T10:25:00Z',
    metadata: {
      attemptCount: 3,
      reason: 'invalid_password'
    }
  },
  {
    id: '3',
    event: 'Configuration Change',
    description: 'Database connection pool size updated',
    eventType: 'configuration',
    severity: 'info',
    user: 'admin@example.com',
    ipAddress: '192.168.1.10',
    timestamp: '2024-01-15T09:30:00Z',
    metadata: {
      configKey: 'DATABASE_CONNECTION_POOL_SIZE',
      oldValue: 15,
      newValue: 20,
      requiresRestart: true
    }
  },
  {
    id: '4',
    event: 'Unauthorized Access Attempt',
    description: 'Attempt to access restricted resource without proper permissions',
    eventType: 'authorization',
    severity: 'error',
    user: 'user@example.com',
    ipAddress: '198.51.100.25',
    timestamp: '2024-01-15T09:15:00Z',
    metadata: {
      resource: '/admin/users',
      requiredRole: 'admin',
      userRole: 'user'
    }
  },
  {
    id: '5',
    event: 'System Error',
    description: 'Database connection timeout',
    eventType: 'system',
    severity: 'critical',
    ipAddress: '127.0.0.1',
    timestamp: '2024-01-15T08:45:00Z',
    metadata: {
      errorCode: 'DB_TIMEOUT',
      duration: '30000ms',
      affectedQueries: 15
    }
  },
  {
    id: '6',
    event: 'Data Export',
    description: 'User data exported to CSV',
    eventType: 'data_access',
    severity: 'info',
    user: 'manager@example.com',
    ipAddress: '192.168.1.50',
    timestamp: '2024-01-15T08:30:00Z',
    metadata: {
      exportType: 'csv',
      recordCount: 1250,
      fileSize: '2.5MB'
    }
  }
])

// Computed
const filteredLogs = computed(() => {
  let logs = auditLogs.value
  
  if (filters.value.eventType) {
    logs = logs.filter(log => log.eventType === filters.value.eventType)
  }
  
  if (filters.value.severity) {
    logs = logs.filter(log => log.severity === filters.value.severity)
  }
  
  if (filters.value.user) {
    logs = logs.filter(log => 
      log.user?.toLowerCase().includes(filters.value.user.toLowerCase())
    )
  }
  
  // Apply time range filter
  const now = new Date()
  const timeRangeMs = {
    '1h': 60 * 60 * 1000,
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000
  }[filters.value.timeRange] || 24 * 60 * 60 * 1000
  
  logs = logs.filter(log => {
    const logTime = new Date(log.timestamp)
    return now.getTime() - logTime.getTime() <= timeRangeMs
  })
  
  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
})

const auditStats = computed((): AuditStats => {
  const logs = filteredLogs.value
  return {
    total: logs.length,
    info: logs.filter(l => l.severity === 'info').length,
    warning: logs.filter(l => l.severity === 'warning').length,
    error: logs.filter(l => l.severity === 'error').length,
    critical: logs.filter(l => l.severity === 'critical').length
  }
})

// Methods
const refreshLogs = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
  } catch (error) {
    console.error('Failed to refresh audit logs:', error)
  } finally {
    isRefreshing.value = false
  }
}

const loadMoreLogs = async () => {
  isLoadingMore.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    // In real implementation, append more logs
    hasMoreLogs.value = false // For demo purposes
  } catch (error) {
    console.error('Failed to load more logs:', error)
  } finally {
    isLoadingMore.value = false
  }
}

const applyFilters = () => {
  // Filters are applied automatically through computed property
}

const exportLogs = () => {
  // Implement log export functionality
  console.log('Exporting logs...')
}

const viewLogDetails = (log: AuditLog) => {
  selectedLog.value = log
}

const getSeverityColor = (severity: string): string => {
  const colors = {
    'info': 'bg-blue-500',
    'warning': 'bg-yellow-500',
    'error': 'bg-red-500',
    'critical': 'bg-purple-500'
  }
  return colors[severity as keyof typeof colors] || 'bg-gray-500'
}

const getSeverityBadgeColor = (severity: string): string => {
  const colors = {
    'info': 'bg-blue-100 text-blue-800',
    'warning': 'bg-yellow-100 text-yellow-800',
    'error': 'bg-red-100 text-red-800',
    'critical': 'bg-purple-100 text-purple-800'
  }
  return colors[severity as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getEventTypeColor = (eventType: string): string => {
  const colors = {
    'authentication': 'bg-green-100 text-green-800',
    'authorization': 'bg-orange-100 text-orange-800',
    'data_access': 'bg-blue-100 text-blue-800',
    'configuration': 'bg-purple-100 text-purple-800',
    'system': 'bg-gray-100 text-gray-800'
  }
  return colors[eventType as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const formatMetadataKey = (key: string): string => {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
}

const formatMetadataValue = (value: any): string => {
  if (typeof value === 'object') {
    return JSON.stringify(value)
  }
  return String(value)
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

const formatFullTime = (timestamp: string): string => {
  return new Date(timestamp).toLocaleString()
}

// Lifecycle
onMounted(() => {
  refreshLogs()
})
</script>

<style scoped>
.audit-log-card {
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



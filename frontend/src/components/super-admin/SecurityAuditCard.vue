<template>
  <div class="security-audit-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 bg-red-500 rounded-lg">
          <Icon name="shield" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Security Audit</h3>
          <p class="text-sm text-gray-500">Monitor security events and system integrity</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <div 
          class="flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium"
          :class="securityStatus.level === 'high' ? 'bg-red-100 text-red-800' :
                  securityStatus.level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'"
        >
          <div 
            class="w-2 h-2 rounded-full"
            :class="securityStatus.level === 'high' ? 'bg-red-500' :
                    securityStatus.level === 'medium' ? 'bg-yellow-500' :
                    'bg-green-500'"
          ></div>
          {{ securityStatus.label }}
        </div>
        <button 
          @click="refreshSecurityData" 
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

    <!-- Security Overview -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-gradient-to-r from-red-500 to-red-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="alert-triangle" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            {{ securityMetrics.threatsBlocked > 0 ? 'Active' : 'Clear' }}
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ securityMetrics.threatsBlocked }}</div>
        <div class="text-sm opacity-90">Threats Blocked</div>
      </div>
      
      <div class="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="eye" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            24h
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ formatNumber(securityMetrics.auditEvents) }}</div>
        <div class="text-sm opacity-90">Audit Events</div>
      </div>
      
      <div class="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="log-in" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            +{{ securityMetrics.loginGrowth }}%
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ formatNumber(securityMetrics.loginAttempts) }}</div>
        <div class="text-sm opacity-90">Login Attempts</div>
      </div>
      
      <div class="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="check-circle" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            {{ securityMetrics.complianceScore }}%
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ securityMetrics.vulnerabilities }}</div>
        <div class="text-sm opacity-90">Vulnerabilities</div>
      </div>
    </div>

    <!-- Security Alerts -->
    <div v-if="securityAlerts.length > 0" class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Active Security Alerts</h4>
      <div class="space-y-2">
        <div 
          v-for="alert in securityAlerts.slice(0, 3)" 
          :key="alert.id"
          class="flex items-center justify-between p-3 rounded-lg" 
          :class="alert.severity === 'critical' ? 'bg-red-50 border border-red-200' : 
                  alert.severity === 'high' ? 'bg-orange-50 border border-orange-200' : 
                  alert.severity === 'medium' ? 'bg-yellow-50 border border-yellow-200' :
                  'bg-blue-50 border border-blue-200'"
        >
          <div class="flex items-center space-x-3">
            <Icon 
              :name="alert.severity === 'critical' ? 'x-circle' : 
                     alert.severity === 'high' ? 'alert-triangle' : 
                     alert.severity === 'medium' ? 'alert-circle' :
                     'info'"
              class="w-4 h-4" 
              :class="alert.severity === 'critical' ? 'text-red-600' : 
                      alert.severity === 'high' ? 'text-orange-600' : 
                      alert.severity === 'medium' ? 'text-yellow-600' :
                      'text-blue-600'"
            />
            <div>
              <div class="text-sm font-medium text-gray-900">{{ alert.title }}</div>
              <div class="text-xs text-gray-600">{{ alert.description }}</div>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <span 
              class="text-xs px-2 py-1 rounded-full font-medium"
              :class="alert.severity === 'critical' ? 'bg-red-100 text-red-800' : 
                      alert.severity === 'high' ? 'bg-orange-100 text-orange-800' : 
                      alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'"
            >
              {{ alert.severity.toUpperCase() }}
            </span>
            <button 
              @click="resolveAlert(alert.id)"
              class="text-gray-400 hover:text-gray-600"
            >
              <Icon name="check" class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      <button 
        v-if="securityAlerts.length > 3"
        @click="viewAllAlerts"
        class="mt-3 text-sm text-red-600 hover:text-red-800 transition-colors"
      >
        View {{ securityAlerts.length - 3 }} more alerts →
      </button>
    </div>

    <!-- Recent Security Events -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Recent Security Events</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedEventType" 
            @change="filterEvents"
            class="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="">All Events</option>
            <option value="login">Login Events</option>
            <option value="access">Access Events</option>
            <option value="system">System Events</option>
            <option value="threat">Threat Events</option>
          </select>
          <button 
            @click="viewAuditLog"
            class="text-sm text-red-600 hover:text-red-800 transition-colors"
          >
            Full Audit Log →
          </button>
        </div>
      </div>
      
      <div class="space-y-3">
        <div 
          v-for="event in filteredEvents.slice(0, 5)" 
          :key="event.id"
          class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div class="flex items-center space-x-3">
            <div 
              class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
              :class="getEventColor(event.type)"
            >
              <Icon :name="getEventIcon(event.type)" class="w-4 h-4" />
            </div>
            <div>
              <div class="text-sm font-medium text-gray-900">{{ event.title }}</div>
              <div class="text-xs text-gray-600">{{ event.description }}</div>
            </div>
          </div>
          <div class="text-right">
            <div class="text-xs text-gray-500">{{ formatEventTime(event.timestamp) }}</div>
            <div class="text-xs text-gray-400">{{ event.source }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Security Metrics Chart -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Security Trends (Last 7 Days)</h4>
      <div class="h-32 bg-gray-50 rounded-lg p-4">
        <div class="h-full flex items-end justify-between space-x-1">
          <div 
            v-for="(point, index) in securityTrends" 
            :key="index"
            class="bg-red-500 rounded-t transition-all duration-300 hover:bg-red-600 cursor-pointer relative group"
            :style="{ height: `${(point.threats / maxThreatValue) * 100}%`, width: '100%' }"
          >
            <!-- Tooltip -->
            <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {{ point.day }}: {{ point.threats }} threats
            </div>
          </div>
        </div>
      </div>
      <div class="flex justify-between text-xs text-gray-500 mt-2">
        <span>{{ securityTrends[0]?.day }}</span>
        <span>{{ securityTrends[Math.floor(securityTrends.length / 2)]?.day }}</span>
        <span>{{ securityTrends[securityTrends.length - 1]?.day }}</span>
      </div>
    </div>

    <!-- Security Configuration -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <!-- Security Settings -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-3">Security Configuration</h4>
        <div class="space-y-3">
          <div 
            v-for="setting in securitySettings" 
            :key="setting.name"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <div class="flex items-center space-x-3">
              <Icon :name="setting.icon" class="w-4 h-4 text-gray-600" />
              <div>
                <div class="text-sm font-medium text-gray-900">{{ setting.name }}</div>
                <div class="text-xs text-gray-500">{{ setting.description }}</div>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <span 
                class="text-xs px-2 py-1 rounded-full font-medium"
                :class="setting.enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
              >
                {{ setting.enabled ? 'Enabled' : 'Disabled' }}
              </span>
              <button 
                @click="toggleSetting(setting.name)"
                class="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Icon name="settings" class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Compliance Status -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-3">Compliance Status</h4>
        <div class="space-y-3">
          <div 
            v-for="compliance in complianceStatus" 
            :key="compliance.name"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <div class="flex items-center space-x-3">
              <div 
                class="w-3 h-3 rounded-full" 
                :class="compliance.status === 'compliant' ? 'bg-green-500' : 
                        compliance.status === 'partial' ? 'bg-yellow-500' : 
                        'bg-red-500'"
              ></div>
              <div>
                <div class="text-sm font-medium text-gray-900">{{ compliance.name }}</div>
                <div class="text-xs text-gray-500">{{ compliance.description }}</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-medium text-gray-900">{{ compliance.score }}%</div>
              <div class="text-xs text-gray-500">{{ compliance.status }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Failed Login Attempts -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Recent Failed Login Attempts</h4>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left font-medium text-gray-700">IP Address</th>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Username</th>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Attempts</th>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Last Attempt</th>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr 
              v-for="attempt in failedLogins.slice(0, 3)" 
              :key="attempt.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-4 py-3 font-mono text-gray-900">{{ attempt.ipAddress }}</td>
              <td class="px-4 py-3 text-gray-900">{{ attempt.username }}</td>
              <td class="px-4 py-3">
                <span 
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                  :class="attempt.attempts >= 5 ? 'bg-red-100 text-red-800' : 
                          attempt.attempts >= 3 ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-gray-100 text-gray-800'"
                >
                  {{ attempt.attempts }}
                </span>
              </td>
              <td class="px-4 py-3 text-gray-600">{{ formatEventTime(attempt.lastAttempt) }}</td>
              <td class="px-4 py-3">
                <span 
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                  :class="attempt.blocked ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'"
                >
                  {{ attempt.blocked ? 'Blocked' : 'Monitoring' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="text-sm text-gray-600">
          <Icon name="clock" class="w-4 h-4 inline mr-1" />
          Last scan: {{ lastScanTime }}
        </div>
        <div class="flex space-x-2">
          <button 
            @click="runSecurityScan"
            :disabled="isScanning"
            class="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
          >
            {{ isScanning ? 'Scanning...' : 'Run Scan' }}
          </button>
          <button 
            @click="exportSecurityReport"
            class="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Export Report
          </button>
          <button 
            @click="viewSecuritySettings"
            class="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
          >
            Security Settings
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import Icon from '@/components/ui/Icon.vue'

interface SecurityStatus {
  level: 'low' | 'medium' | 'high'
  label: string
}

interface SecurityMetrics {
  threatsBlocked: number
  auditEvents: number
  loginAttempts: number
  loginGrowth: number
  vulnerabilities: number
  complianceScore: number
}

interface SecurityAlert {
  id: string
  title: string
  description: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  timestamp: Date
}

interface SecurityEvent {
  id: string
  title: string
  description: string
  type: 'login' | 'access' | 'system' | 'threat'
  source: string
  timestamp: Date
}

interface SecurityTrend {
  day: string
  threats: number
}

interface SecuritySetting {
  name: string
  description: string
  icon: string
  enabled: boolean
}

interface ComplianceItem {
  name: string
  description: string
  status: 'compliant' | 'partial' | 'non-compliant'
  score: number
}

interface FailedLogin {
  id: string
  ipAddress: string
  username: string
  attempts: number
  lastAttempt: Date
  blocked: boolean
}

// Reactive data
const isRefreshing = ref(false)
const isScanning = ref(false)
const selectedEventType = ref('')
const lastScanTime = ref(new Date().toLocaleTimeString())

const securityStatus = ref<SecurityStatus>({
  level: 'medium',
  label: 'Medium Risk'
})

const securityMetrics = ref<SecurityMetrics>({
  threatsBlocked: 47,
  auditEvents: 1247,
  loginAttempts: 8934,
  loginGrowth: 12,
  vulnerabilities: 3,
  complianceScore: 94
})

const securityAlerts = ref<SecurityAlert[]>([
  {
    id: '1',
    title: 'Suspicious Login Activity',
    description: 'Multiple failed login attempts from IP 192.168.1.100',
    severity: 'high',
    timestamp: new Date(Date.now() - 1000 * 60 * 30)
  },
  {
    id: '2',
    title: 'Outdated Security Certificate',
    description: 'SSL certificate expires in 7 days',
    severity: 'medium',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2)
  },
  {
    id: '3',
    title: 'Unauthorized Access Attempt',
    description: 'Failed admin panel access from unknown location',
    severity: 'critical',
    timestamp: new Date(Date.now() - 1000 * 60 * 15)
  }
])

const securityEvents = ref<SecurityEvent[]>([
  {
    id: '1',
    title: 'User Login',
    description: 'john.smith@example.com logged in successfully',
    type: 'login',
    source: 'Web App',
    timestamp: new Date(Date.now() - 1000 * 60 * 5)
  },
  {
    id: '2',
    title: 'Permission Change',
    description: 'Admin role assigned to user sarah.johnson@agency.com',
    type: 'access',
    source: 'Admin Panel',
    timestamp: new Date(Date.now() - 1000 * 60 * 15)
  },
  {
    id: '3',
    title: 'System Update',
    description: 'Security patches applied to server infrastructure',
    type: 'system',
    source: 'System',
    timestamp: new Date(Date.now() - 1000 * 60 * 30)
  },
  {
    id: '4',
    title: 'Threat Detected',
    description: 'Malicious request blocked from IP 203.0.113.45',
    type: 'threat',
    source: 'Firewall',
    timestamp: new Date(Date.now() - 1000 * 60 * 45)
  }
])

const securityTrends = ref<SecurityTrend[]>([
  { day: 'Mon', threats: 23 },
  { day: 'Tue', threats: 31 },
  { day: 'Wed', threats: 18 },
  { day: 'Thu', threats: 42 },
  { day: 'Fri', threats: 35 },
  { day: 'Sat', threats: 28 },
  { day: 'Sun', threats: 47 }
])

const securitySettings = ref<SecuritySetting[]>([
  {
    name: 'Two-Factor Authentication',
    description: 'Require 2FA for all admin accounts',
    icon: 'shield',
    enabled: true
  },
  {
    name: 'IP Whitelisting',
    description: 'Restrict admin access to specific IPs',
    icon: 'globe',
    enabled: false
  },
  {
    name: 'Session Timeout',
    description: 'Auto-logout after 30 minutes of inactivity',
    icon: 'clock',
    enabled: true
  },
  {
    name: 'Audit Logging',
    description: 'Log all user actions and system events',
    icon: 'file-text',
    enabled: true
  }
])

const complianceStatus = ref<ComplianceItem[]>([
  {
    name: 'GDPR',
    description: 'General Data Protection Regulation',
    status: 'compliant',
    score: 98
  },
  {
    name: 'SOC 2',
    description: 'Service Organization Control 2',
    status: 'partial',
    score: 87
  },
  {
    name: 'ISO 27001',
    description: 'Information Security Management',
    status: 'compliant',
    score: 94
  },
  {
    name: 'PCI DSS',
    description: 'Payment Card Industry Data Security',
    status: 'non-compliant',
    score: 72
  }
])

const failedLogins = ref<FailedLogin[]>([
  {
    id: '1',
    ipAddress: '192.168.1.100',
    username: 'admin',
    attempts: 7,
    lastAttempt: new Date(Date.now() - 1000 * 60 * 15),
    blocked: true
  },
  {
    id: '2',
    ipAddress: '203.0.113.45',
    username: 'root',
    attempts: 3,
    lastAttempt: new Date(Date.now() - 1000 * 60 * 30),
    blocked: false
  },
  {
    id: '3',
    ipAddress: '198.51.100.22',
    username: 'administrator',
    attempts: 5,
    lastAttempt: new Date(Date.now() - 1000 * 60 * 45),
    blocked: true
  }
])

const notificationStore = useNotificationStore()

// Computed properties
const filteredEvents = computed(() => {
  if (!selectedEventType.value) {
    return securityEvents.value
  }
  return securityEvents.value.filter(event => event.type === selectedEventType.value)
})

const maxThreatValue = computed(() => {
  return Math.max(...securityTrends.value.map(trend => trend.threats))
})

// Methods
const formatNumber = (num: number): string => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

const formatEventTime = (date: Date): string => {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  
  if (minutes < 60) {
    return `${minutes}m ago`
  } else {
    return `${hours}h ago`
  }
}

const getEventColor = (type: string): string => {
  const colors = {
    login: 'bg-blue-500',
    access: 'bg-green-500',
    system: 'bg-purple-500',
    threat: 'bg-red-500'
  }
  return colors[type as keyof typeof colors] || 'bg-gray-500'
}

const getEventIcon = (type: string): string => {
  const icons = {
    login: 'log-in',
    access: 'key',
    system: 'settings',
    threat: 'alert-triangle'
  }
  return icons[type as keyof typeof icons] || 'activity'
}

const refreshSecurityData = async () => {
  isRefreshing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Security Data Refreshed',
      message: 'Security monitoring data has been updated'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Refresh Failed',
      message: 'Unable to refresh security data'
    })
  } finally {
    isRefreshing.value = false
  }
}

const resolveAlert = (alertId: string) => {
  const index = securityAlerts.value.findIndex(alert => alert.id === alertId)
  if (index > -1) {
    const alert = securityAlerts.value[index]
    securityAlerts.value.splice(index, 1)
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Alert Resolved',
      message: `Security alert "${alert.title}" has been resolved`
    })
  }
}

const filterEvents = () => {
  console.log('Filtering events by type:', selectedEventType.value)
}

const toggleSetting = (settingName: string) => {
  const setting = securitySettings.value.find(s => s.name === settingName)
  if (setting) {
    setting.enabled = !setting.enabled
    
    notificationStore.addNotification({
      type: 'info',
      title: 'Security Setting Updated',
      message: `${settingName} has been ${setting.enabled ? 'enabled' : 'disabled'}`
    })
  }
}

const runSecurityScan = async () => {
  isScanning.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    lastScanTime.value = new Date().toLocaleTimeString()
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Security Scan Complete',
      message: 'System security scan completed successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Scan Failed',
      message: 'Security scan could not be completed'
    })
  } finally {
    isScanning.value = false
  }
}

const exportSecurityReport = () => {
  console.log('Exporting security report...')
  notificationStore.addNotification({
    type: 'info',
    title: 'Export Started',
    message: 'Security report export is being prepared'
  })
}

const viewAllAlerts = () => {
  console.log('Navigating to all security alerts...')
}

const viewAuditLog = () => {
  console.log('Navigating to full audit log...')
}

const viewSecuritySettings = () => {
  console.log('Navigating to security settings...')
}

// Lifecycle
onMounted(() => {
  filterEvents()
})
</script>

<style scoped>
.security-audit-card {
  /* Custom styles for security audit card */
}

/* Gradient animations */
.bg-gradient-to-r {
  background-size: 200% 200%;
  animation: gradient-shift 3s ease infinite;
}

@keyframes gradient-shift {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}
</style>



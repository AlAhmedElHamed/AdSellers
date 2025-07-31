<template>
  <div class="security-dashboard">
    <!-- Header -->
    <div class="dashboard-header">
      <h2 class="dashboard-title">Security Dashboard</h2>
      <div class="dashboard-actions">
        <button @click="runSecurityScan" class="btn btn-primary" :disabled="isScanning">
          <i class="fas fa-shield-alt" :class="{ 'fa-spin': isScanning }"></i>
          {{ isScanning ? 'Scanning...' : 'Run Security Scan' }}
        </button>
      </div>
    </div>

    <!-- Security Overview -->
    <div class="security-overview">
      <div class="security-score-card">
        <div class="score-circle" :class="getScoreClass(securityScore)">
          <div class="score-value">{{ securityScore }}</div>
          <div class="score-label">Security Score</div>
        </div>
        <div class="score-details">
          <div class="score-description">
            {{ getScoreDescription(securityScore) }}
          </div>
          <div class="last-scan">
            Last scan: {{ formatTimestamp(lastScanTime) }}
          </div>
        </div>
      </div>

      <div class="threat-level-card">
        <div class="threat-indicator" :class="getThreatClass(threatLevel)">
          <i :class="getThreatIcon(threatLevel)"></i>
        </div>
        <div class="threat-details">
          <div class="threat-level">{{ threatLevel.toUpperCase() }}</div>
          <div class="threat-description">{{ getThreatDescription(threatLevel) }}</div>
        </div>
      </div>
    </div>

    <!-- Security Metrics -->
    <div class="security-metrics">
      <div class="metric-card">
        <div class="metric-icon success">
          <i class="fas fa-check-circle"></i>
        </div>
        <div class="metric-content">
          <div class="metric-value">{{ metrics.passedChecks }}</div>
          <div class="metric-label">Passed Checks</div>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon warning">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <div class="metric-content">
          <div class="metric-value">{{ metrics.warnings }}</div>
          <div class="metric-label">Warnings</div>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon danger">
          <i class="fas fa-times-circle"></i>
        </div>
        <div class="metric-content">
          <div class="metric-value">{{ metrics.criticalIssues }}</div>
          <div class="metric-label">Critical Issues</div>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon info">
          <i class="fas fa-shield-alt"></i>
        </div>
        <div class="metric-content">
          <div class="metric-value">{{ metrics.activeProtections }}</div>
          <div class="metric-label">Active Protections</div>
        </div>
      </div>
    </div>

    <!-- Security Checks -->
    <div class="security-checks">
      <h3 class="section-title">Security Checks</h3>
      <div class="checks-grid">
        <div
          v-for="check in securityChecks"
          :key="check.id"
          class="check-card"
          :class="getCheckStatusClass(check.status)"
        >
          <div class="check-header">
            <div class="check-icon">
              <i :class="getCheckIcon(check.status)"></i>
            </div>
            <div class="check-info">
              <div class="check-name">{{ check.name }}</div>
              <div class="check-category">{{ check.category }}</div>
            </div>
            <div class="check-status">
              <span class="status-badge" :class="getCheckStatusClass(check.status)">
                {{ check.status }}
              </span>
            </div>
          </div>
          <div class="check-description">{{ check.description }}</div>
          <div v-if="check.recommendation" class="check-recommendation">
            <strong>Recommendation:</strong> {{ check.recommendation }}
          </div>
          <div class="check-actions">
            <button
              v-if="check.fixable"
              @click="fixIssue(check)"
              class="btn btn-sm btn-primary"
              :disabled="isFixing[check.id]"
            >
              <i class="fas fa-wrench" :class="{ 'fa-spin': isFixing[check.id] }"></i>
              {{ isFixing[check.id] ? 'Fixing...' : 'Auto Fix' }}
            </button>
            <button @click="viewCheckDetails(check)" class="btn btn-sm btn-outline-secondary">
              <i class="fas fa-info-circle"></i>
              Details
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Security Events -->
    <div class="recent-events">
      <h3 class="section-title">Recent Security Events</h3>
      <div class="events-list">
        <div
          v-for="event in recentEvents"
          :key="event.id"
          class="event-item"
          :class="getEventSeverityClass(event.severity)"
        >
          <div class="event-icon">
            <i :class="getEventIcon(event.type)"></i>
          </div>
          <div class="event-content">
            <div class="event-title">{{ event.title }}</div>
            <div class="event-description">{{ event.description }}</div>
            <div class="event-meta">
              <span class="event-time">{{ getRelativeTime(event.timestamp) }}</span>
              <span class="event-source">{{ event.source }}</span>
            </div>
          </div>
          <div class="event-severity">
            <span class="severity-badge" :class="getEventSeverityClass(event.severity)">
              {{ event.severity }}
            </span>
          </div>
        </div>
      </div>
      <div class="events-footer">
        <router-link to="/security/audit-logs" class="btn btn-outline-primary">
          View All Events
        </router-link>
      </div>
    </div>

    <!-- Compliance Status -->
    <div class="compliance-status">
      <h3 class="section-title">Compliance Status</h3>
      <div class="compliance-grid">
        <div
          v-for="compliance in complianceChecks"
          :key="compliance.id"
          class="compliance-card"
          :class="getComplianceStatusClass(compliance.status)"
        >
          <div class="compliance-header">
            <div class="compliance-icon">
              <i :class="getComplianceIcon(compliance.type)"></i>
            </div>
            <div class="compliance-info">
              <div class="compliance-name">{{ compliance.name }}</div>
              <div class="compliance-description">{{ compliance.description }}</div>
            </div>
          </div>
          <div class="compliance-status-info">
            <div class="compliance-progress">
              <div class="progress-bar">
                <div
                  class="progress-fill"
                  :style="{ width: `${compliance.completionPercentage}%` }"
                  :class="getComplianceStatusClass(compliance.status)"
                ></div>
              </div>
              <span class="progress-text">{{ compliance.completionPercentage }}% Complete</span>
            </div>
            <div class="compliance-actions">
              <button @click="viewComplianceDetails(compliance)" class="btn btn-sm btn-outline-primary">
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAccessControl } from '@/composables/useAccessControl'
import { useNotificationStore } from '@/stores/notifications'

interface SecurityCheck {
  id: string
  name: string
  category: string
  description: string
  status: 'passed' | 'warning' | 'failed'
  recommendation?: string
  fixable: boolean
}

interface SecurityEvent {
  id: string
  title: string
  description: string
  type: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  timestamp: Date
  source: string
}

interface ComplianceCheck {
  id: string
  name: string
  description: string
  type: string
  status: 'compliant' | 'partial' | 'non-compliant'
  completionPercentage: number
}

const accessControl = useAccessControl()
const notificationStore = useNotificationStore()

// State
const securityScore = ref(85)
const threatLevel = ref<'low' | 'medium' | 'high' | 'critical'>('low')
const lastScanTime = ref(new Date())
const isScanning = ref(false)
const isFixing = ref<Record<string, boolean>>({})

const metrics = ref({
  passedChecks: 24,
  warnings: 3,
  criticalIssues: 1,
  activeProtections: 12
})

const securityChecks = ref<SecurityCheck[]>([
  {
    id: '1',
    name: 'Password Policy',
    category: 'Authentication',
    description: 'Strong password requirements are enforced',
    status: 'passed',
    fixable: false
  },
  {
    id: '2',
    name: 'Two-Factor Authentication',
    category: 'Authentication',
    description: '2FA is enabled for admin accounts',
    status: 'warning',
    recommendation: 'Enable 2FA for all user accounts',
    fixable: true
  },
  {
    id: '3',
    name: 'SSL Certificate',
    category: 'Encryption',
    description: 'Valid SSL certificate is installed',
    status: 'passed',
    fixable: false
  },
  {
    id: '4',
    name: 'API Rate Limiting',
    category: 'API Security',
    description: 'Rate limiting is not properly configured',
    status: 'failed',
    recommendation: 'Configure rate limiting for all API endpoints',
    fixable: true
  }
])

const recentEvents = ref<SecurityEvent[]>([
  {
    id: '1',
    title: 'Failed Login Attempt',
    description: 'Multiple failed login attempts from IP 192.168.1.100',
    type: 'authentication',
    severity: 'medium',
    timestamp: new Date(Date.now() - 300000),
    source: 'Authentication Service'
  },
  {
    id: '2',
    title: 'Suspicious API Activity',
    description: 'Unusual API usage pattern detected',
    type: 'api',
    severity: 'low',
    timestamp: new Date(Date.now() - 900000),
    source: 'API Gateway'
  }
])

const complianceChecks = ref<ComplianceCheck[]>([
  {
    id: '1',
    name: 'GDPR Compliance',
    description: 'General Data Protection Regulation compliance',
    type: 'gdpr',
    status: 'compliant',
    completionPercentage: 95
  },
  {
    id: '2',
    name: 'SOC 2 Type II',
    description: 'Service Organization Control 2 compliance',
    type: 'soc2',
    status: 'partial',
    completionPercentage: 78
  },
  {
    id: '3',
    name: 'PCI DSS',
    description: 'Payment Card Industry Data Security Standard',
    type: 'pci',
    status: 'compliant',
    completionPercentage: 100
  }
])

// Methods
const runSecurityScan = async () => {
  if (!accessControl.features.value.canManageSystemSecurity) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Access Denied',
      message: 'You do not have permission to run security scans.'
    })
    return
  }

  try {
    isScanning.value = true
    
    // Simulate security scan
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    lastScanTime.value = new Date()
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Security Scan Complete',
      message: 'Security scan completed successfully. No new threats detected.'
    })
  } catch (error) {
    console.error('Security scan failed:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Security Scan Failed',
      message: 'Unable to complete security scan. Please try again.'
    })
  } finally {
    isScanning.value = false
  }
}

const fixIssue = async (check: SecurityCheck) => {
  if (!accessControl.features.value.canManageSystemSecurity) return

  try {
    isFixing.value[check.id] = true
    
    // Simulate fix
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    check.status = 'passed'
    check.recommendation = undefined
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Issue Fixed',
      message: `${check.name} has been fixed successfully.`
    })
  } catch (error) {
    console.error('Failed to fix issue:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Fix Failed',
      message: `Unable to fix ${check.name}. Please try manual resolution.`
    })
  } finally {
    isFixing.value[check.id] = false
  }
}

const viewCheckDetails = (check: SecurityCheck) => {
  // Implementation for viewing check details
  console.log('View check details:', check)
}

const viewComplianceDetails = (compliance: ComplianceCheck) => {
  // Implementation for viewing compliance details
  console.log('View compliance details:', compliance)
}

// Utility methods
const getScoreClass = (score: number) => {
  if (score >= 90) return 'score-excellent'
  if (score >= 75) return 'score-good'
  if (score >= 60) return 'score-fair'
  return 'score-poor'
}

const getScoreDescription = (score: number) => {
  if (score >= 90) return 'Excellent security posture'
  if (score >= 75) return 'Good security with minor improvements needed'
  if (score >= 60) return 'Fair security with several areas for improvement'
  return 'Poor security requiring immediate attention'
}

const getThreatClass = (level: string) => `threat-${level}`
const getThreatIcon = (level: string) => {
  const icons = {
    low: 'fas fa-shield-alt',
    medium: 'fas fa-exclamation-triangle',
    high: 'fas fa-exclamation-circle',
    critical: 'fas fa-skull-crossbones'
  }
  return icons[level as keyof typeof icons]
}

const getThreatDescription = (level: string) => {
  const descriptions = {
    low: 'No immediate threats detected',
    medium: 'Some security concerns require attention',
    high: 'Significant security risks identified',
    critical: 'Critical security threats require immediate action'
  }
  return descriptions[level as keyof typeof descriptions]
}

const getCheckStatusClass = (status: string) => `check-${status}`
const getCheckIcon = (status: string) => {
  const icons = {
    passed: 'fas fa-check-circle',
    warning: 'fas fa-exclamation-triangle',
    failed: 'fas fa-times-circle'
  }
  return icons[status as keyof typeof icons]
}

const getEventSeverityClass = (severity: string) => `severity-${severity}`
const getEventIcon = (type: string) => {
  const icons = {
    authentication: 'fas fa-user-shield',
    api: 'fas fa-code',
    system: 'fas fa-server',
    network: 'fas fa-network-wired'
  }
  return icons[type as keyof typeof icons] || 'fas fa-exclamation-circle'
}

const getComplianceStatusClass = (status: string) => `compliance-${status}`
const getComplianceIcon = (type: string) => {
  const icons = {
    gdpr: 'fas fa-user-shield',
    soc2: 'fas fa-certificate',
    pci: 'fas fa-credit-card'
  }
  return icons[type as keyof typeof icons] || 'fas fa-clipboard-check'
}

const formatTimestamp = (timestamp: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(timestamp))
}

const getRelativeTime = (timestamp: Date) => {
  const diff = Date.now() - new Date(timestamp).getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
}

onMounted(() => {
  // Load initial data
})
</script>

<style scoped>
.security-dashboard { @apply space-y-6; }
.dashboard-header { @apply flex items-center justify-between; }
.dashboard-title { @apply text-2xl font-bold text-gray-900 dark:text-white; }
.dashboard-actions { @apply flex items-center space-x-3; }
.security-overview { @apply grid grid-cols-1 lg:grid-cols-2 gap-6; }
.security-score-card { @apply bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 flex items-center space-x-6; }
.score-circle { @apply w-24 h-24 rounded-full flex flex-col items-center justify-center text-white font-bold; }
.score-circle.score-excellent { @apply bg-green-500; }
.score-circle.score-good { @apply bg-blue-500; }
.score-circle.score-fair { @apply bg-yellow-500; }
.score-circle.score-poor { @apply bg-red-500; }
.score-value { @apply text-2xl; }
.score-label { @apply text-xs; }
.score-details { @apply space-y-2; }
.score-description { @apply text-lg font-medium text-gray-900 dark:text-white; }
.last-scan { @apply text-sm text-gray-500 dark:text-gray-400; }
.threat-level-card { @apply bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 flex items-center space-x-6; }
.threat-indicator { @apply w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl; }
.threat-indicator.threat-low { @apply bg-green-500; }
.threat-indicator.threat-medium { @apply bg-yellow-500; }
.threat-indicator.threat-high { @apply bg-orange-500; }
.threat-indicator.threat-critical { @apply bg-red-500; }
.threat-level { @apply text-xl font-bold text-gray-900 dark:text-white; }
.threat-description { @apply text-sm text-gray-500 dark:text-gray-400; }
.security-metrics { @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4; }
.metric-card { @apply bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 flex items-center space-x-4; }
.metric-icon { @apply w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl; }
.metric-icon.success { @apply bg-green-500; }
.metric-icon.warning { @apply bg-yellow-500; }
.metric-icon.danger { @apply bg-red-500; }
.metric-icon.info { @apply bg-blue-500; }
.metric-value { @apply text-2xl font-bold text-gray-900 dark:text-white; }
.metric-label { @apply text-sm text-gray-500 dark:text-gray-400; }
.security-checks { @apply space-y-4; }
.section-title { @apply text-lg font-semibold text-gray-900 dark:text-white; }
.checks-grid { @apply grid grid-cols-1 lg:grid-cols-2 gap-4; }
.check-card { @apply bg-white dark:bg-gray-800 rounded-lg p-4 border-l-4 border border-gray-200 dark:border-gray-700 space-y-3; }
.check-card.check-passed { @apply border-l-green-500; }
.check-card.check-warning { @apply border-l-yellow-500; }
.check-card.check-failed { @apply border-l-red-500; }
.check-header { @apply flex items-center justify-between; }
.check-icon { @apply text-xl; }
.check-card.check-passed .check-icon { @apply text-green-500; }
.check-card.check-warning .check-icon { @apply text-yellow-500; }
.check-card.check-failed .check-icon { @apply text-red-500; }
.check-name { @apply font-medium text-gray-900 dark:text-white; }
.check-category { @apply text-sm text-gray-500 dark:text-gray-400; }
.status-badge { @apply px-2 py-1 rounded-full text-xs font-medium; }
.status-badge.check-passed { @apply bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300; }
.status-badge.check-warning { @apply bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300; }
.status-badge.check-failed { @apply bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300; }
.check-description { @apply text-sm text-gray-600 dark:text-gray-400; }
.check-recommendation { @apply text-sm text-blue-600 dark:text-blue-400; }
.check-actions { @apply flex items-center space-x-2; }
.recent-events { @apply space-y-4; }
.events-list { @apply space-y-3; }
.event-item { @apply bg-white dark:bg-gray-800 rounded-lg p-4 border-l-4 border border-gray-200 dark:border-gray-700 flex items-center space-x-4; }
.event-item.severity-low { @apply border-l-blue-500; }
.event-item.severity-medium { @apply border-l-yellow-500; }
.event-item.severity-high { @apply border-l-orange-500; }
.event-item.severity-critical { @apply border-l-red-500; }
.event-icon { @apply text-xl; }
.event-item.severity-low .event-icon { @apply text-blue-500; }
.event-item.severity-medium .event-icon { @apply text-yellow-500; }
.event-item.severity-high .event-icon { @apply text-orange-500; }
.event-item.severity-critical .event-icon { @apply text-red-500; }
.event-content { @apply flex-1; }
.event-title { @apply font-medium text-gray-900 dark:text-white; }
.event-description { @apply text-sm text-gray-600 dark:text-gray-400; }
.event-meta { @apply flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400; }
.severity-badge { @apply px-2 py-1 rounded-full text-xs font-medium; }
.severity-badge.severity-low { @apply bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300; }
.severity-badge.severity-medium { @apply bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300; }
.severity-badge.severity-high { @apply bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300; }
.severity-badge.severity-critical { @apply bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300; }
.events-footer { @apply text-center pt-4; }
.compliance-status { @apply space-y-4; }
.compliance-grid { @apply grid grid-cols-1 lg:grid-cols-3 gap-4; }
.compliance-card { @apply bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 space-y-4; }
.compliance-header { @apply flex items-center space-x-4; }
.compliance-icon { @apply w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl; }
.compliance-card.compliance-compliant .compliance-icon { @apply bg-green-500; }
.compliance-card.compliance-partial .compliance-icon { @apply bg-yellow-500; }
.compliance-card.compliance-non-compliant .compliance-icon { @apply bg-red-500; }
.compliance-name { @apply font-medium text-gray-900 dark:text-white; }
.compliance-description { @apply text-sm text-gray-500 dark:text-gray-400; }
.compliance-progress { @apply space-y-2; }
.progress-bar { @apply w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2; }
.progress-fill { @apply h-2 rounded-full; }
.progress-fill.compliance-compliant { @apply bg-green-500; }
.progress-fill.compliance-partial { @apply bg-yellow-500; }
.progress-fill.compliance-non-compliant { @apply bg-red-500; }
.progress-text { @apply text-sm text-gray-600 dark:text-gray-400; }
.btn { @apply px-4 py-2 rounded-lg font-medium transition-colors duration-200 focus:outline-none focus:ring-2; }
.btn-primary { @apply bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500; }
.btn-outline-primary { @apply border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white; }
.btn-outline-secondary { @apply border border-gray-300 text-gray-700 hover:bg-gray-50; }
.btn-sm { @apply px-3 py-1 text-sm; }
.btn:disabled { @apply opacity-50 cursor-not-allowed; }
</style>



<template>
  <div class="audit-log-viewer">
    <!-- Header -->
    <div class="audit-header">
      <h2 class="audit-title">Audit Logs</h2>
      <div class="audit-actions">
        <button @click="exportLogs" class="btn btn-outline-primary" :disabled="isLoading">
          <i class="fas fa-download"></i> Export
        </button>
        <button @click="refreshLogs" class="btn btn-outline-secondary" :disabled="isLoading">
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading }"></i> Refresh
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="audit-filters">
      <div class="filter-grid">
        <div class="filter-group">
          <label>Date Range</label>
          <div class="date-range">
            <input v-model="filters.startDate" type="date" @change="applyFilters" />
            <span>to</span>
            <input v-model="filters.endDate" type="date" @change="applyFilters" />
          </div>
        </div>
        <div class="filter-group">
          <label>Action</label>
          <select v-model="filters.action" @change="applyFilters">
            <option value="">All Actions</option>
            <option value="login">Login</option>
            <option value="logout">Logout</option>
            <option value="create">Create</option>
            <option value="update">Update</option>
            <option value="delete">Delete</option>
          </select>
        </div>
        <div class="filter-group">
          <label>User</label>
          <input v-model="filters.userId" placeholder="User ID or Email" @input="debounceApplyFilters" />
        </div>
        <div class="filter-group">
          <label>Status</label>
          <select v-model="filters.success" @change="applyFilters">
            <option value="">All</option>
            <option value="true">Success</option>
            <option value="false">Failed</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="audit-stats">
      <div class="stat-card success">
        <i class="fas fa-check-circle"></i>
        <div>
          <div class="stat-value">{{ stats.successCount }}</div>
          <div class="stat-label">Successful</div>
        </div>
      </div>
      <div class="stat-card danger">
        <i class="fas fa-times-circle"></i>
        <div>
          <div class="stat-value">{{ stats.failureCount }}</div>
          <div class="stat-label">Failed</div>
        </div>
      </div>
      <div class="stat-card warning">
        <i class="fas fa-exclamation-triangle"></i>
        <div>
          <div class="stat-value">{{ stats.suspiciousCount }}</div>
          <div class="stat-label">Suspicious</div>
        </div>
      </div>
      <div class="stat-card info">
        <i class="fas fa-users"></i>
        <div>
          <div class="stat-value">{{ stats.uniqueUsers }}</div>
          <div class="stat-label">Users</div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="loading-state">
      <div class="loading-spinner"></div>
      <span>Loading audit logs...</span>
    </div>

    <!-- Logs Table -->
    <div v-else-if="logs.length > 0" class="logs-table-container">
      <table class="logs-table">
        <thead>
          <tr>
            <th @click="sortBy('timestamp')" class="sortable">
              Timestamp <i :class="getSortIcon('timestamp')"></i>
            </th>
            <th>Action</th>
            <th>User</th>
            <th>Resource</th>
            <th>Status</th>
            <th>IP Address</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="log in paginatedLogs" :key="log.id" class="log-row" :class="getLogRowClass(log)">
            <td>
              <div class="timestamp">{{ formatTimestamp(log.timestamp) }}</div>
              <div class="relative-time">{{ getRelativeTime(log.timestamp) }}</div>
            </td>
            <td>
              <span class="action-badge" :class="getActionClass(log.action)">
                <i :class="getActionIcon(log.action)"></i>
                {{ log.action }}
              </span>
            </td>
            <td>
              <div class="user-name">{{ log.user?.name || 'Unknown' }}</div>
              <div class="user-email">{{ log.user?.email || log.userId }}</div>
            </td>
            <td>{{ log.resource }}</td>
            <td>
              <span class="status-badge" :class="getStatusClass(log.success)">
                <i :class="getStatusIcon(log.success)"></i>
                {{ log.success ? 'Success' : 'Failed' }}
              </span>
            </td>
            <td>{{ log.ipAddress }}</td>
            <td>
              <button @click="showLogDetails(log)" class="btn btn-sm btn-outline-secondary">
                <i class="fas fa-eye"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div class="pagination">
        <div class="pagination-info">
          Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize, filteredLogs.length) }} 
          of {{ filteredLogs.length }} entries
        </div>
        <div class="pagination-controls">
          <button @click="currentPage = Math.max(1, currentPage - 1)" :disabled="currentPage === 1" class="btn btn-sm">
            <i class="fas fa-chevron-left"></i>
          </button>
          <span>Page {{ currentPage }} of {{ totalPages }}</span>
          <button @click="currentPage = Math.min(totalPages, currentPage + 1)" :disabled="currentPage === totalPages" class="btn btn-sm">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <i class="fas fa-clipboard-list"></i>
      <h3>No Audit Logs Found</h3>
      <p>No audit logs match your current filters.</p>
    </div>

    <!-- Log Details Modal -->
    <LogDetailsModal v-if="showDetailsModal && selectedLog" :log="selectedLog" @close="showDetailsModal = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAccessControl } from '@/composables/useAccessControl'
import { useNotificationStore } from '@/stores/notifications'
import LogDetailsModal from './LogDetailsModal.vue'

interface AuditLog {
  id: string
  timestamp: Date
  action: string
  resource: string
  userId: string
  user?: { name: string; email: string }
  success: boolean
  ipAddress: string
  description: string
  riskScore?: number
}

const accessControl = useAccessControl()
const notificationStore = useNotificationStore()

// State
const logs = ref<AuditLog[]>([])
const filteredLogs = ref<AuditLog[]>([])
const selectedLog = ref<AuditLog | null>(null)
const isLoading = ref(false)
const showDetailsModal = ref(false)
const currentPage = ref(1)
const pageSize = ref(50)
const sortField = ref<keyof AuditLog>('timestamp')
const sortDirection = ref<'asc' | 'desc'>('desc')

const filters = ref({
  startDate: '',
  endDate: '',
  action: '',
  userId: '',
  success: ''
})

const stats = ref({
  successCount: 0,
  failureCount: 0,
  suspiciousCount: 0,
  uniqueUsers: 0
})

// Computed
const totalPages = computed(() => Math.ceil(filteredLogs.value.length / pageSize.value))
const paginatedLogs = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredLogs.value.slice(start, start + pageSize.value)
})

// Methods
const loadAuditLogs = async () => {
  if (!accessControl.features.value.canViewSystemLogs) return
  
  try {
    isLoading.value = true
    // Mock data
    logs.value = [
      {
        id: '1',
        timestamp: new Date(),
        action: 'login',
        resource: 'user',
        userId: 'user123',
        user: { name: 'John Doe', email: 'john@example.com' },
        success: true,
        ipAddress: '192.168.1.1',
        description: 'User logged in successfully'
      }
    ]
    applyFilters()
    calculateStats()
  } catch (error) {
    console.error('Failed to load audit logs:', error)
  } finally {
    isLoading.value = false
  }
}

const applyFilters = () => {
  let filtered = [...logs.value]
  
  if (filters.value.startDate) {
    filtered = filtered.filter(log => log.timestamp >= new Date(filters.value.startDate))
  }
  if (filters.value.endDate) {
    const endDate = new Date(filters.value.endDate)
    endDate.setHours(23, 59, 59, 999)
    filtered = filtered.filter(log => log.timestamp <= endDate)
  }
  if (filters.value.action) {
    filtered = filtered.filter(log => log.action === filters.value.action)
  }
  if (filters.value.userId) {
    const query = filters.value.userId.toLowerCase()
    filtered = filtered.filter(log => 
      log.userId.toLowerCase().includes(query) ||
      log.user?.email.toLowerCase().includes(query)
    )
  }
  if (filters.value.success !== '') {
    filtered = filtered.filter(log => log.success === (filters.value.success === 'true'))
  }

  filteredLogs.value = filtered
  currentPage.value = 1
}

const debounceApplyFilters = (() => {
  let timeout: NodeJS.Timeout
  return () => {
    clearTimeout(timeout)
    timeout = setTimeout(applyFilters, 300)
  }
})()

const sortBy = (field: keyof AuditLog) => {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'desc'
  }
  applyFilters()
}

const calculateStats = () => {
  stats.value = {
    successCount: logs.value.filter(log => log.success).length,
    failureCount: logs.value.filter(log => !log.success).length,
    suspiciousCount: logs.value.filter(log => (log.riskScore || 0) > 0.5).length,
    uniqueUsers: new Set(logs.value.map(log => log.userId)).size
  }
}

const refreshLogs = () => loadAuditLogs()

const exportLogs = async () => {
  const csvContent = generateCSV(filteredLogs.value)
  const blob = new Blob([csvContent], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  window.URL.revokeObjectURL(url)
}

const generateCSV = (logs: AuditLog[]) => {
  const headers = ['Timestamp', 'Action', 'Resource', 'User', 'Success', 'IP Address']
  const rows = logs.map(log => [
    log.timestamp.toISOString(),
    log.action,
    log.resource,
    log.user?.email || log.userId,
    log.success ? 'Success' : 'Failed',
    log.ipAddress
  ])
  return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')
}

const showLogDetails = (log: AuditLog) => {
  selectedLog.value = log
  showDetailsModal.value = true
}

// Utility methods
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
  const days = Math.floor(hours / 24)
  
  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
}

const getActionClass = (action: string) => {
  const classes = {
    login: 'action-auth',
    logout: 'action-auth',
    create: 'action-create',
    update: 'action-update',
    delete: 'action-delete'
  }
  return classes[action as keyof typeof classes] || 'action-default'
}

const getActionIcon = (action: string) => {
  const icons = {
    login: 'fas fa-sign-in-alt',
    logout: 'fas fa-sign-out-alt',
    create: 'fas fa-plus',
    update: 'fas fa-edit',
    delete: 'fas fa-trash'
  }
  return icons[action as keyof typeof icons] || 'fas fa-question'
}

const getStatusClass = (success: boolean) => success ? 'status-success' : 'status-danger'
const getStatusIcon = (success: boolean) => success ? 'fas fa-check' : 'fas fa-times'
const getLogRowClass = (log: AuditLog) => !log.success ? 'log-failed' : ''
const getSortIcon = (field: string) => {
  if (sortField.value !== field) return 'fas fa-sort'
  return sortDirection.value === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down'
}

onMounted(() => {
  const endDate = new Date()
  const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000)
  filters.value.startDate = startDate.toISOString().split('T')[0]
  filters.value.endDate = endDate.toISOString().split('T')[0]
  loadAuditLogs()
})
</script>

<style scoped>
.audit-log-viewer { @apply space-y-6; }
.audit-header { @apply flex items-center justify-between; }
.audit-title { @apply text-2xl font-bold text-gray-900 dark:text-white; }
.audit-actions { @apply flex items-center space-x-3; }
.audit-filters { @apply bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700; }
.filter-grid { @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4; }
.filter-group { @apply space-y-2; }
.filter-group label { @apply block text-sm font-medium text-gray-700 dark:text-gray-300; }
.filter-group input, .filter-group select { @apply w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white; }
.date-range { @apply flex items-center space-x-2; }
.audit-stats { @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4; }
.stat-card { @apply bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 flex items-center space-x-4; }
.stat-card i { @apply text-2xl; }
.stat-card.success i { @apply text-green-500; }
.stat-card.danger i { @apply text-red-500; }
.stat-card.warning i { @apply text-yellow-500; }
.stat-card.info i { @apply text-blue-500; }
.stat-value { @apply text-xl font-bold text-gray-900 dark:text-white; }
.stat-label { @apply text-sm text-gray-500 dark:text-gray-400; }
.loading-state { @apply flex items-center justify-center space-x-3 py-12 text-gray-500 dark:text-gray-400; }
.loading-spinner { @apply w-6 h-6 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin; }
.logs-table-container { @apply bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden; }
.logs-table { @apply w-full; }
.logs-table th { @apply px-6 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase; }
.logs-table th.sortable { @apply cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800; }
.logs-table td { @apply px-6 py-4 whitespace-nowrap border-b border-gray-200 dark:border-gray-700; }
.log-row { @apply hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer; }
.log-row.log-failed { @apply bg-red-50 dark:bg-red-900/20; }
.timestamp { @apply text-sm font-medium text-gray-900 dark:text-white; }
.relative-time { @apply text-xs text-gray-500 dark:text-gray-400; }
.action-badge { @apply inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium; }
.action-auth { @apply bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300; }
.action-create { @apply bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300; }
.action-update { @apply bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300; }
.action-delete { @apply bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300; }
.user-name { @apply text-sm font-medium text-gray-900 dark:text-white; }
.user-email { @apply text-xs text-gray-500 dark:text-gray-400; }
.status-badge { @apply inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium; }
.status-success { @apply bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300; }
.status-danger { @apply bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300; }
.pagination { @apply flex items-center justify-between px-6 py-4 bg-gray-50 dark:bg-gray-900; }
.pagination-info { @apply text-sm text-gray-700 dark:text-gray-300; }
.pagination-controls { @apply flex items-center space-x-4; }
.empty-state { @apply text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700; }
.empty-state i { @apply text-6xl text-gray-400 mb-4; }
.empty-state h3 { @apply text-xl font-semibold text-gray-900 dark:text-white mb-2; }
.empty-state p { @apply text-gray-600 dark:text-gray-400; }
.btn { @apply px-4 py-2 rounded-lg font-medium transition-colors duration-200 focus:outline-none focus:ring-2; }
.btn-outline-primary { @apply border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white; }
.btn-outline-secondary { @apply border border-gray-300 text-gray-700 hover:bg-gray-50; }
.btn-sm { @apply px-3 py-1 text-sm; }
.btn:disabled { @apply opacity-50 cursor-not-allowed; }
</style>



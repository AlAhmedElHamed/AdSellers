<template>
  <div class="audit-log-viewer">
    <div class="viewer-header">
      <div class="header-content">
        <h3 class="viewer-title">
          <i class="fas fa-clipboard-list"></i>
          Audit Log Viewer
        </h3>
        <p class="viewer-subtitle">Monitor system activities and user actions</p>
      </div>
      <div class="header-actions">
        <div class="log-stats">
          <div class="stat-item">
            <span class="stat-value">{{ totalLogs }}</span>
            <span class="stat-label">Total Logs</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ todayLogs }}</span>
            <span class="stat-label">Today</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ criticalLogs }}</span>
            <span class="stat-label">Critical</span>
          </div>
        </div>
        <div class="action-buttons">
          <button @click="exportLogs" class="export-btn">
            <i class="fas fa-download"></i>
            Export
          </button>
          <button @click="refreshLogs" class="refresh-btn">
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': isRefreshing }"></i>
            Refresh
          </button>
        </div>
      </div>
    </div>

    <div class="viewer-filters">
      <div class="filter-row">
        <div class="search-group">
          <div class="search-input-wrapper">
            <i class="fas fa-search search-icon"></i>
            <input 
              v-model="searchQuery" 
              @input="handleSearch"
              type="text" 
              placeholder="Search logs by user, action, or resource..."
              class="search-input"
            >
            <button v-if="searchQuery" @click="clearSearch" class="clear-search">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
        <div class="filter-controls">
          <select v-model="selectedLevel" @change="applyFilters" class="filter-select">
            <option value="all">All Levels</option>
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
            <option value="critical">Critical</option>
          </select>
          <select v-model="selectedCategory" @change="applyFilters" class="filter-select">
            <option value="all">All Categories</option>
            <option value="authentication">Authentication</option>
            <option value="user-management">User Management</option>
            <option value="campaign">Campaign</option>
            <option value="financial">Financial</option>
            <option value="system">System</option>
            <option value="security">Security</option>
          </select>
          <select v-model="selectedUser" @change="applyFilters" class="filter-select">
            <option value="all">All Users</option>
            <option v-for="user in uniqueUsers" :key="user" :value="user">
              {{ user }}
            </option>
          </select>
        </div>
      </div>
      <div class="advanced-filters" v-if="showAdvancedFilters">
        <div class="filter-group">
          <label class="filter-label">Date Range:</label>
          <div class="date-range">
            <input v-model="dateRange.start" type="datetime-local" class="date-input">
            <span class="date-separator">to</span>
            <input v-model="dateRange.end" type="datetime-local" class="date-input">
          </div>
        </div>
        <div class="filter-group">
          <label class="filter-label">IP Address:</label>
          <input v-model="ipFilter" type="text" placeholder="Filter by IP address" class="ip-input">
        </div>
        <div class="filter-group">
          <label class="filter-label">Resource:</label>
          <input v-model="resourceFilter" type="text" placeholder="Filter by resource" class="resource-input">
        </div>
      </div>
      <div class="filter-actions">
        <button @click="toggleAdvancedFilters" class="advanced-toggle">
          <i class="fas fa-sliders-h"></i>
          {{ showAdvancedFilters ? 'Hide' : 'Show' }} Advanced Filters
        </button>
        <button @click="resetFilters" class="reset-filters">
          <i class="fas fa-undo"></i>
          Reset
        </button>
      </div>
    </div>

    <div class="viewer-content">
      <div class="logs-container">
        <div class="logs-header">
          <div class="view-options">
            <button 
              @click="viewMode = 'table'"
              class="view-btn"
              :class="{ active: viewMode === 'table' }"
            >
              <i class="fas fa-table"></i>
              Table
            </button>
            <button 
              @click="viewMode = 'timeline'"
              class="view-btn"
              :class="{ active: viewMode === 'timeline' }"
            >
              <i class="fas fa-stream"></i>
              Timeline
            </button>
          </div>
          <div class="sort-options">
            <label class="sort-label">Sort by:</label>
            <select v-model="sortField" @change="applySorting" class="sort-select">
              <option value="timestamp">Timestamp</option>
              <option value="level">Level</option>
              <option value="user">User</option>
              <option value="category">Category</option>
            </select>
            <button @click="toggleSortDirection" class="sort-direction-btn">
              <i class="fas" :class="sortDirection === 'desc' ? 'fa-sort-down' : 'fa-sort-up'"></i>
            </button>
          </div>
        </div>

        <!-- Table View -->
        <div v-if="viewMode === 'table'" class="table-view">
          <div class="logs-table-container">
            <table class="logs-table">
              <thead>
                <tr>
                  <th class="timestamp-col">Timestamp</th>
                  <th class="level-col">Level</th>
                  <th class="user-col">User</th>
                  <th class="category-col">Category</th>
                  <th class="action-col">Action</th>
                  <th class="resource-col">Resource</th>
                  <th class="ip-col">IP Address</th>
                  <th class="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="log in paginatedLogs" :key="log.id" class="log-row">
                  <td class="timestamp-cell">
                    <div class="timestamp-wrapper">
                      <div class="timestamp-date">{{ formatDate(log.timestamp) }}</div>
                      <div class="timestamp-time">{{ formatTime(log.timestamp) }}</div>
                    </div>
                  </td>
                  <td class="level-cell">
                    <span class="level-badge" :class="log.level">
                      <i class="level-icon" :class="getLevelIcon(log.level)"></i>
                      {{ formatLevel(log.level) }}
                    </span>
                  </td>
                  <td class="user-cell">
                    <div class="user-info">
                      <div class="user-name">{{ log.user || 'System' }}</div>
                      <div class="user-role" v-if="log.userRole">{{ log.userRole }}</div>
                    </div>
                  </td>
                  <td class="category-cell">
                    <span class="category-badge" :class="log.category">
                      <i class="category-icon" :class="getCategoryIcon(log.category)"></i>
                      {{ formatCategory(log.category) }}
                    </span>
                  </td>
                  <td class="action-cell">
                    <span class="action-text">{{ log.action }}</span>
                  </td>
                  <td class="resource-cell">
                    <span class="resource-text" v-if="log.resource">{{ log.resource }}</span>
                    <span v-else class="no-resource">-</span>
                  </td>
                  <td class="ip-cell">
                    <span class="ip-address">{{ log.ipAddress }}</span>
                  </td>
                  <td class="actions-cell">
                    <button @click="viewLogDetails(log)" class="action-btn view">
                      <i class="fas fa-eye"></i>
                    </button>
                    <button @click="copyLogId(log.id)" class="action-btn copy">
                      <i class="fas fa-copy"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Timeline View -->
        <div v-if="viewMode === 'timeline'" class="timeline-view">
          <div class="timeline-container">
            <div v-for="log in paginatedLogs" :key="log.id" class="timeline-item">
              <div class="timeline-marker" :class="log.level">
                <i class="marker-icon" :class="getLevelIcon(log.level)"></i>
              </div>
              <div class="timeline-content">
                <div class="timeline-header">
                  <div class="timeline-info">
                    <span class="timeline-time">{{ formatDateTime(log.timestamp) }}</span>
                    <span class="timeline-user" v-if="log.user">by {{ log.user }}</span>
                  </div>
                  <div class="timeline-badges">
                    <span class="level-badge" :class="log.level">
                      {{ formatLevel(log.level) }}
                    </span>
                    <span class="category-badge" :class="log.category">
                      {{ formatCategory(log.category) }}
                    </span>
                  </div>
                </div>
                <div class="timeline-body">
                  <div class="timeline-action">{{ log.action }}</div>
                  <div class="timeline-description" v-if="log.description">
                    {{ log.description }}
                  </div>
                  <div class="timeline-metadata">
                    <span v-if="log.resource" class="metadata-item">
                      <i class="fas fa-cube"></i>
                      Resource: {{ log.resource }}
                    </span>
                    <span class="metadata-item">
                      <i class="fas fa-globe"></i>
                      IP: {{ log.ipAddress }}
                    </span>
                    <span v-if="log.userAgent" class="metadata-item">
                      <i class="fas fa-desktop"></i>
                      {{ getBrowserInfo(log.userAgent) }}
                    </span>
                  </div>
                </div>
                <div class="timeline-actions">
                  <button @click="viewLogDetails(log)" class="timeline-btn">
                    <i class="fas fa-eye"></i>
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="filteredLogs.length === 0" class="empty-state">
          <div class="empty-icon">
            <i class="fas fa-clipboard-list"></i>
          </div>
          <div class="empty-title">No Logs Found</div>
          <div class="empty-description">
            {{ searchQuery ? 'No logs match your search criteria.' : 'No audit logs available.' }}
          </div>
        </div>

        <div v-if="filteredLogs.length > 0" class="pagination">
          <div class="pagination-info">
            Showing {{ startIndex + 1 }}-{{ endIndex }} of {{ filteredLogs.length }} logs
          </div>
          <div class="pagination-controls">
            <button 
              @click="previousPage" 
              :disabled="currentPage === 1"
              class="pagination-btn"
            >
              <i class="fas fa-chevron-left"></i>
            </button>
            <span class="page-numbers">
              <button 
                v-for="page in visiblePages" 
                :key="page"
                @click="goToPage(page)"
                class="page-btn"
                :class="{ active: page === currentPage }"
              >
                {{ page }}
              </button>
            </span>
            <button 
              @click="nextPage" 
              :disabled="currentPage === totalPages"
              class="pagination-btn"
            >
              <i class="fas fa-chevron-right"></i>
            </button>
          </div>
          <div class="page-size-selector">
            <label>Show:</label>
            <select v-model="pageSize" @change="updatePageSize" class="page-size-select">
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="200">200</option>
            </select>
            <span>per page</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Log Details Modal -->
    <div v-if="showDetailsModal" class="modal-overlay" @click="closeDetailsModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">Log Details</h3>
          <button @click="closeDetailsModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body" v-if="selectedLog">
          <div class="log-details">
            <div class="detail-section">
              <h4 class="detail-title">Basic Information</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label class="detail-label">Log ID:</label>
                  <span class="detail-value">{{ selectedLog.id }}</span>
                </div>
                <div class="detail-item">
                  <label class="detail-label">Timestamp:</label>
                  <span class="detail-value">{{ formatDateTime(selectedLog.timestamp) }}</span>
                </div>
                <div class="detail-item">
                  <label class="detail-label">Level:</label>
                  <span class="level-badge" :class="selectedLog.level">
                    {{ formatLevel(selectedLog.level) }}
                  </span>
                </div>
                <div class="detail-item">
                  <label class="detail-label">Category:</label>
                  <span class="category-badge" :class="selectedLog.category">
                    {{ formatCategory(selectedLog.category) }}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="detail-section">
              <h4 class="detail-title">User Information</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label class="detail-label">User:</label>
                  <span class="detail-value">{{ selectedLog.user || 'System' }}</span>
                </div>
                <div class="detail-item" v-if="selectedLog.userRole">
                  <label class="detail-label">Role:</label>
                  <span class="detail-value">{{ selectedLog.userRole }}</span>
                </div>
                <div class="detail-item">
                  <label class="detail-label">IP Address:</label>
                  <span class="detail-value">{{ selectedLog.ipAddress }}</span>
                </div>
                <div class="detail-item" v-if="selectedLog.userAgent">
                  <label class="detail-label">User Agent:</label>
                  <span class="detail-value user-agent">{{ selectedLog.userAgent }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-section">
              <h4 class="detail-title">Action Details</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label class="detail-label">Action:</label>
                  <span class="detail-value">{{ selectedLog.action }}</span>
                </div>
                <div class="detail-item" v-if="selectedLog.resource">
                  <label class="detail-label">Resource:</label>
                  <span class="detail-value">{{ selectedLog.resource }}</span>
                </div>
                <div class="detail-item" v-if="selectedLog.description">
                  <label class="detail-label">Description:</label>
                  <span class="detail-value">{{ selectedLog.description }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-section" v-if="selectedLog.metadata">
              <h4 class="detail-title">Additional Metadata</h4>
              <div class="metadata-content">
                <pre class="metadata-json">{{ JSON.stringify(selectedLog.metadata, null, 2) }}</pre>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="copyLogDetails" class="btn-secondary">
            <i class="fas fa-copy"></i>
            Copy Details
          </button>
          <button @click="closeDetailsModal" class="btn-primary">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

interface AuditLog {
  id: string
  timestamp: Date
  level: 'info' | 'warning' | 'error' | 'critical'
  category: 'authentication' | 'user-management' | 'campaign' | 'financial' | 'system' | 'security'
  action: string
  description?: string
  user?: string
  userRole?: string
  resource?: string
  ipAddress: string
  userAgent?: string
  metadata?: any
}

const notificationStore = useNotificationStore()

// Reactive data
const searchQuery = ref('')
const selectedLevel = ref('all')
const selectedCategory = ref('all')
const selectedUser = ref('all')
const showAdvancedFilters = ref(false)
const ipFilter = ref('')
const resourceFilter = ref('')
const dateRange = reactive({ start: '', end: '' })
const viewMode = ref<'table' | 'timeline'>('table')
const sortField = ref('timestamp')
const sortDirection = ref<'asc' | 'desc'>('desc')
const currentPage = ref(1)
const pageSize = ref(50)
const isRefreshing = ref(false)
const showDetailsModal = ref(false)
const selectedLog = ref<AuditLog | null>(null)

// Mock data
const logs = ref<AuditLog[]>([
  {
    id: 'log_001',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    level: 'info',
    category: 'authentication',
    action: 'User Login',
    description: 'Successful user authentication',
    user: 'john.doe@example.com',
    userRole: 'Admin',
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    metadata: { sessionId: 'sess_123', loginMethod: 'password' }
  },
  {
    id: 'log_002',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    level: 'warning',
    category: 'security',
    action: 'Failed Login Attempt',
    description: 'Multiple failed login attempts detected',
    user: 'unknown@example.com',
    ipAddress: '203.0.113.45',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    metadata: { attemptCount: 5, blocked: true }
  },
  {
    id: 'log_003',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    level: 'info',
    category: 'user-management',
    action: 'User Created',
    description: 'New user account created',
    user: 'admin@example.com',
    userRole: 'Super Admin',
    resource: 'user:new_user_123',
    ipAddress: '192.168.1.50',
    metadata: { newUserId: 'user_123', role: 'agency' }
  },
  {
    id: 'log_004',
    timestamp: new Date(Date.now() - 1000 * 60 * 60),
    level: 'error',
    category: 'system',
    action: 'Database Connection Failed',
    description: 'Failed to establish database connection',
    ipAddress: '127.0.0.1',
    metadata: { error: 'Connection timeout', retryCount: 3 }
  },
  {
    id: 'log_005',
    timestamp: new Date(Date.now() - 1000 * 60 * 90),
    level: 'info',
    category: 'campaign',
    action: 'Campaign Created',
    description: 'New advertising campaign created',
    user: 'agency@example.com',
    userRole: 'Agency',
    resource: 'campaign:camp_456',
    ipAddress: '192.168.1.75',
    metadata: { campaignId: 'camp_456', budget: 5000 }
  },
  {
    id: 'log_006',
    timestamp: new Date(Date.now() - 1000 * 60 * 120),
    level: 'critical',
    category: 'security',
    action: 'Unauthorized Access Attempt',
    description: 'Attempt to access restricted resource without proper permissions',
    user: 'suspicious@example.com',
    userRole: 'Media Buyer',
    resource: 'admin:system_config',
    ipAddress: '198.51.100.25',
    metadata: { blockedResource: '/admin/system', accessLevel: 'denied' }
  },
  {
    id: 'log_007',
    timestamp: new Date(Date.now() - 1000 * 60 * 180),
    level: 'info',
    category: 'financial',
    action: 'Payment Processed',
    description: 'Payment transaction completed successfully',
    user: 'billing@example.com',
    userRole: 'Admin',
    resource: 'payment:pay_789',
    ipAddress: '192.168.1.25',
    metadata: { amount: 1500, currency: 'USD', paymentMethod: 'credit_card' }
  }
])

// Computed properties
const filteredLogs = computed(() => {
  let filtered = logs.value

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(log => 
      log.action.toLowerCase().includes(query) ||
      log.description?.toLowerCase().includes(query) ||
      log.user?.toLowerCase().includes(query) ||
      log.resource?.toLowerCase().includes(query) ||
      log.ipAddress.includes(query)
    )
  }

  // Level filter
  if (selectedLevel.value !== 'all') {
    filtered = filtered.filter(log => log.level === selectedLevel.value)
  }

  // Category filter
  if (selectedCategory.value !== 'all') {
    filtered = filtered.filter(log => log.category === selectedCategory.value)
  }

  // User filter
  if (selectedUser.value !== 'all') {
    filtered = filtered.filter(log => log.user === selectedUser.value)
  }

  // IP filter
  if (ipFilter.value) {
    filtered = filtered.filter(log => log.ipAddress.includes(ipFilter.value))
  }

  // Resource filter
  if (resourceFilter.value) {
    filtered = filtered.filter(log => 
      log.resource?.toLowerCase().includes(resourceFilter.value.toLowerCase())
    )
  }

  // Date range filter
  if (dateRange.start && dateRange.end) {
    const startDate = new Date(dateRange.start)
    const endDate = new Date(dateRange.end)
    filtered = filtered.filter(log => {
      const logDate = new Date(log.timestamp)
      return logDate >= startDate && logDate <= endDate
    })
  }

  // Sort
  filtered.sort((a, b) => {
    let aValue = a[sortField.value as keyof AuditLog]
    let bValue = b[sortField.value as keyof AuditLog]
    
    if (aValue instanceof Date) aValue = aValue.getTime()
    if (bValue instanceof Date) bValue = bValue.getTime()
    
    if (typeof aValue === 'string') aValue = aValue.toLowerCase()
    if (typeof bValue === 'string') bValue = bValue.toLowerCase()
    
    if (aValue < bValue) return sortDirection.value === 'asc' ? -1 : 1
    if (aValue > bValue) return sortDirection.value === 'asc' ? 1 : -1
    return 0
  })

  return filtered
})

const totalLogs = computed(() => logs.value.length)
const todayLogs = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return logs.value.filter(log => log.timestamp >= today).length
})
const criticalLogs = computed(() => logs.value.filter(log => log.level === 'critical').length)

const uniqueUsers = computed(() => {
  const users = logs.value
    .map(log => log.user)
    .filter(user => user)
    .filter((user, index, array) => array.indexOf(user) === index)
  return users as string[]
})

const totalPages = computed(() => Math.ceil(filteredLogs.value.length / pageSize.value))
const startIndex = computed(() => (currentPage.value - 1) * pageSize.value)
const endIndex = computed(() => Math.min(startIndex.value + pageSize.value, filteredLogs.value.length))

const paginatedLogs = computed(() => {
  return filteredLogs.value.slice(startIndex.value, endIndex.value)
})

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// Methods
const handleSearch = () => {
  currentPage.value = 1
}

const clearSearch = () => {
  searchQuery.value = ''
  currentPage.value = 1
}

const applyFilters = () => {
  currentPage.value = 1
}

const toggleAdvancedFilters = () => {
  showAdvancedFilters.value = !showAdvancedFilters.value
}

const resetFilters = () => {
  searchQuery.value = ''
  selectedLevel.value = 'all'
  selectedCategory.value = 'all'
  selectedUser.value = 'all'
  ipFilter.value = ''
  resourceFilter.value = ''
  dateRange.start = ''
  dateRange.end = ''
  currentPage.value = 1
}

const applySorting = () => {
  currentPage.value = 1
}

const toggleSortDirection = () => {
  sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  currentPage.value = 1
}

const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

const goToPage = (page: number) => {
  currentPage.value = page
}

const updatePageSize = () => {
  currentPage.value = 1
}

const refreshLogs = async () => {
  isRefreshing.value = true
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000))
  isRefreshing.value = false
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Logs Refreshed',
    message: 'Audit logs have been updated'
  })
}

const exportLogs = () => {
  console.log('Exporting logs:', filteredLogs.value)
  notificationStore.addNotification({
    type: 'success',
    title: 'Export Started',
    message: 'Audit logs export has been initiated'
  })
}

const viewLogDetails = (log: AuditLog) => {
  selectedLog.value = log
  showDetailsModal.value = true
}

const closeDetailsModal = () => {
  showDetailsModal.value = false
  selectedLog.value = null
}

const copyLogId = (logId: string) => {
  navigator.clipboard.writeText(logId)
  notificationStore.addNotification({
    type: 'success',
    title: 'Copied',
    message: 'Log ID copied to clipboard'
  })
}

const copyLogDetails = () => {
  if (selectedLog.value) {
    const details = JSON.stringify(selectedLog.value, null, 2)
    navigator.clipboard.writeText(details)
    notificationStore.addNotification({
      type: 'success',
      title: 'Copied',
      message: 'Log details copied to clipboard'
    })
  }
}

// Utility functions
const formatDate = (date: Date) => {
  return date.toLocaleDateString()
}

const formatTime = (date: Date) => {
  return date.toLocaleTimeString()
}

const formatDateTime = (date: Date) => {
  return date.toLocaleString()
}

const formatLevel = (level: string) => {
  return level.charAt(0).toUpperCase() + level.slice(1)
}

const formatCategory = (category: string) => {
  return category.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const getLevelIcon = (level: string) => {
  const iconMap = {
    info: 'fas fa-info-circle',
    warning: 'fas fa-exclamation-triangle',
    error: 'fas fa-times-circle',
    critical: 'fas fa-exclamation-circle'
  }
  return iconMap[level as keyof typeof iconMap] || 'fas fa-circle'
}

const getCategoryIcon = (category: string) => {
  const iconMap = {
    authentication: 'fas fa-sign-in-alt',
    'user-management': 'fas fa-users',
    campaign: 'fas fa-bullhorn',
    financial: 'fas fa-dollar-sign',
    system: 'fas fa-cogs',
    security: 'fas fa-shield-alt'
  }
  return iconMap[category as keyof typeof iconMap] || 'fas fa-circle'
}

const getBrowserInfo = (userAgent: string) => {
  if (userAgent.includes('Chrome')) return 'Chrome'
  if (userAgent.includes('Firefox')) return 'Firefox'
  if (userAgent.includes('Safari')) return 'Safari'
  if (userAgent.includes('Edge')) return 'Edge'
  return 'Unknown Browser'
}

// Lifecycle
onMounted(() => {
  // Auto-refresh logs every 30 seconds
  setInterval(() => {
    if (!showDetailsModal.value) {
      refreshLogs()
    }
  }, 30000)
})
</script>

<style scoped>
.audit-log-viewer {
  @apply bg-white rounded-lg shadow-sm border border-gray-200;
}

.viewer-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.viewer-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2;
}

.viewer-subtitle {
  @apply text-sm text-gray-600 mt-1;
}

.header-actions {
  @apply flex items-center gap-6;
}

.log-stats {
  @apply flex items-center gap-6;
}

.stat-item {
  @apply text-center;
}

.stat-value {
  @apply block text-xl font-bold text-gray-900;
}

.stat-label {
  @apply text-xs text-gray-600;
}

.action-buttons {
  @apply flex items-center gap-3;
}

.export-btn,
.refresh-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.viewer-filters {
  @apply p-4 bg-gray-50 border-b border-gray-200 space-y-4;
}

.filter-row {
  @apply flex items-center gap-4;
}

.search-group {
  @apply flex-1;
}

.search-input-wrapper {
  @apply relative;
}

.search-icon {
  @apply absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400;
}

.search-input {
  @apply w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.clear-search {
  @apply absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600;
}

.filter-controls {
  @apply flex items-center gap-3;
}

.filter-select {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.advanced-filters {
  @apply flex items-center gap-6 pt-4 border-t border-gray-200;
}

.filter-group {
  @apply flex items-center gap-3;
}

.filter-label {
  @apply text-sm font-medium text-gray-700;
}

.date-range {
  @apply flex items-center gap-2;
}

.date-input {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.date-separator {
  @apply text-sm text-gray-500;
}

.ip-input,
.resource-input {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.filter-actions {
  @apply flex items-center gap-3;
}

.advanced-toggle,
.reset-filters {
  @apply flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-100 rounded-lg transition-colors;
}

.viewer-content {
  @apply p-6;
}

.logs-header {
  @apply flex items-center justify-between mb-4;
}

.view-options {
  @apply flex items-center gap-2;
}

.view-btn {
  @apply flex items-center gap-2 px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.view-btn.active {
  @apply bg-blue-500 text-white border-blue-500;
}

.sort-options {
  @apply flex items-center gap-3;
}

.sort-label {
  @apply text-sm font-medium text-gray-700;
}

.sort-select {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.sort-direction-btn {
  @apply p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}

/* Table View Styles */
.logs-table-container {
  @apply overflow-x-auto;
}

.logs-table {
  @apply w-full;
}

.logs-table th {
  @apply px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200;
}

.logs-table td {
  @apply px-4 py-4 border-b border-gray-200;
}

.log-row {
  @apply hover:bg-gray-50 transition-colors;
}

.timestamp-wrapper {
  @apply space-y-1;
}

.timestamp-date {
  @apply text-sm font-medium text-gray-900;
}

.timestamp-time {
  @apply text-xs text-gray-600;
}

.level-badge {
  @apply flex items-center gap-2 px-2 py-1 rounded-full text-xs font-medium;
}

.level-badge.info {
  @apply bg-blue-100 text-blue-800;
}

.level-badge.warning {
  @apply bg-yellow-100 text-yellow-800;
}

.level-badge.error {
  @apply bg-red-100 text-red-800;
}

.level-badge.critical {
  @apply bg-red-200 text-red-900;
}

.user-info {
  @apply space-y-1;
}

.user-name {
  @apply text-sm font-medium text-gray-900;
}

.user-role {
  @apply text-xs text-gray-600;
}

.category-badge {
  @apply flex items-center gap-2 px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium;
}

.action-text {
  @apply text-sm text-gray-900;
}

.resource-text {
  @apply text-sm text-gray-700;
}

.no-resource {
  @apply text-sm text-gray-400;
}

.ip-address {
  @apply text-sm font-mono text-gray-700;
}

.action-btn {
  @apply p-2 rounded-lg transition-colors;
}

.action-btn.view {
  @apply text-blue-600 hover:bg-blue-100;
}

.action-btn.copy {
  @apply text-gray-600 hover:bg-gray-100;
}

/* Timeline View Styles */
.timeline-container {
  @apply space-y-6;
}

.timeline-item {
  @apply flex gap-4;
}

.timeline-marker {
  @apply flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center;
}

.timeline-marker.info {
  @apply bg-blue-100 text-blue-600;
}

.timeline-marker.warning {
  @apply bg-yellow-100 text-yellow-600;
}

.timeline-marker.error {
  @apply bg-red-100 text-red-600;
}

.timeline-marker.critical {
  @apply bg-red-200 text-red-700;
}

.timeline-content {
  @apply flex-1 bg-gray-50 rounded-lg p-4;
}

.timeline-header {
  @apply flex items-center justify-between mb-3;
}

.timeline-info {
  @apply flex items-center gap-3;
}

.timeline-time {
  @apply text-sm font-medium text-gray-900;
}

.timeline-user {
  @apply text-sm text-gray-600;
}

.timeline-badges {
  @apply flex items-center gap-2;
}

.timeline-body {
  @apply space-y-2 mb-3;
}

.timeline-action {
  @apply font-medium text-gray-900;
}

.timeline-description {
  @apply text-sm text-gray-700;
}

.timeline-metadata {
  @apply flex flex-wrap items-center gap-4 text-xs text-gray-600;
}

.metadata-item {
  @apply flex items-center gap-1;
}

.timeline-actions {
  @apply flex items-center gap-2;
}

.timeline-btn {
  @apply flex items-center gap-2 px-3 py-1 text-sm text-blue-600 hover:bg-blue-100 rounded transition-colors;
}

.empty-state {
  @apply text-center py-12;
}

.empty-icon {
  @apply text-4xl text-gray-400 mb-4;
}

.empty-title {
  @apply text-lg font-medium text-gray-900 mb-2;
}

.empty-description {
  @apply text-gray-600;
}

.pagination {
  @apply flex items-center justify-between mt-6 pt-4 border-t border-gray-200;
}

.pagination-info {
  @apply text-sm text-gray-600;
}

.pagination-controls {
  @apply flex items-center gap-2;
}

.pagination-btn {
  @apply p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
}

.page-numbers {
  @apply flex items-center gap-1;
}

.page-btn {
  @apply px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}

.page-btn.active {
  @apply bg-blue-500 text-white;
}

.page-size-selector {
  @apply flex items-center gap-2 text-sm text-gray-600;
}

.page-size-select {
  @apply px-2 py-1 border border-gray-300 rounded text-sm;
}

/* Modal Styles */
.modal-overlay {
  @apply fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50;
}

.modal-content {
  @apply bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden;
}

.modal-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.modal-title {
  @apply text-lg font-semibold text-gray-900;
}

.modal-close {
  @apply p-2 text-gray-400 hover:text-gray-600 rounded-lg transition-colors;
}

.modal-body {
  @apply p-6 max-h-[70vh] overflow-y-auto;
}

.log-details {
  @apply space-y-6;
}

.detail-section {
  @apply space-y-3;
}

.detail-title {
  @apply text-base font-semibold text-gray-900 border-b border-gray-200 pb-2;
}

.detail-grid {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4;
}

.detail-item {
  @apply space-y-1;
}

.detail-label {
  @apply text-sm font-medium text-gray-700;
}

.detail-value {
  @apply text-sm text-gray-900;
}

.detail-value.user-agent {
  @apply font-mono text-xs break-all;
}

.metadata-content {
  @apply bg-gray-50 rounded-lg p-4;
}

.metadata-json {
  @apply text-xs font-mono text-gray-700 whitespace-pre-wrap;
}

.modal-footer {
  @apply flex items-center justify-end gap-3 p-6 border-t border-gray-200;
}

.btn-secondary {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.btn-primary {
  @apply px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors;
}
</style>



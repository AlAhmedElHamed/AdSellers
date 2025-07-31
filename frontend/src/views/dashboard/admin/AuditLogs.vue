<template>
  <div class="audit-logs">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Audit Logs</h1>
        <p class="page-subtitle">Monitor system activities, user actions, and security events</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="exportLogs">
          <i class="fas fa-download"></i>
          Export Logs
        </button>
        <button class="btn btn-secondary" @click="archiveLogs">
          <i class="fas fa-archive"></i>
          Archive
        </button>
        <button class="btn btn-primary" @click="refreshLogs">
          <i class="fas fa-sync-alt"></i>
          Refresh
        </button>
      </div>
    </div>

    <!-- Audit Overview -->
    <div class="audit-overview">
      <div class="overview-cards">
        <div class="audit-card">
          <div class="card-icon">
            <i class="fas fa-list-alt"></i>
          </div>
          <div class="card-content">
            <h3>Total Events</h3>
            <p class="metric-value">{{ auditStats.totalEvents.toLocaleString() }}</p>
            <p class="metric-label">Last 30 days</p>
          </div>
        </div>
        
        <div class="audit-card warning">
          <div class="card-icon">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <div class="card-content">
            <h3>Security Events</h3>
            <p class="metric-value">{{ auditStats.securityEvents }}</p>
            <p class="metric-label">Requires attention</p>
          </div>
        </div>
        
        <div class="audit-card">
          <div class="card-icon">
            <i class="fas fa-users"></i>
          </div>
          <div class="card-content">
            <h3>Active Users</h3>
            <p class="metric-value">{{ auditStats.activeUsers }}</p>
            <p class="metric-label">Last 24 hours</p>
          </div>
        </div>
        
        <div class="audit-card">
          <div class="card-icon">
            <i class="fas fa-database"></i>
          </div>
          <div class="card-content">
            <h3>Data Changes</h3>
            <p class="metric-value">{{ auditStats.dataChanges }}</p>
            <p class="metric-label">Today</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="audit-filters">
      <div class="filter-section">
        <div class="search-box">
          <i class="fas fa-search"></i>
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Search logs by user, action, or resource..."
            class="search-input"
            @input="debouncedSearch"
          >
        </div>
        
        <div class="filter-controls">
          <select v-model="selectedCategory" class="form-control" @change="applyFilters">
            <option value="all">All Categories</option>
            <option value="authentication">Authentication</option>
            <option value="authorization">Authorization</option>
            <option value="user_management">User Management</option>
            <option value="campaign_management">Campaign Management</option>
            <option value="system_configuration">System Configuration</option>
            <option value="data_access">Data Access</option>
            <option value="security">Security</option>
            <option value="api_access">API Access</option>
          </select>
          
          <select v-model="selectedSeverity" class="form-control" @change="applyFilters">
            <option value="all">All Severities</option>
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
            <option value="critical">Critical</option>
          </select>
          
          <select v-model="selectedUser" class="form-control" @change="applyFilters">
            <option value="all">All Users</option>
            <option v-for="user in uniqueUsers" :key="user" :value="user">{{ user }}</option>
          </select>
          
          <div class="date-range">
            <input type="date" v-model="dateRange.start" class="form-control" @change="applyFilters">
            <span class="date-separator">to</span>
            <input type="date" v-model="dateRange.end" class="form-control" @change="applyFilters">
          </div>
          
          <button class="btn btn-secondary" @click="clearFilters">
            <i class="fas fa-times"></i>
            Clear
          </button>
        </div>
      </div>
    </div>

    <!-- Audit Logs Table -->
    <div class="audit-table-container">
      <div class="table-header">
        <h2>Audit Events</h2>
        <div class="table-controls">
          <div class="view-options">
            <button 
              class="view-btn" 
              :class="{ active: viewMode === 'table' }"
              @click="viewMode = 'table'"
            >
              <i class="fas fa-table"></i>
              Table
            </button>
            <button 
              class="view-btn" 
              :class="{ active: viewMode === 'timeline' }"
              @click="viewMode = 'timeline'"
            >
              <i class="fas fa-stream"></i>
              Timeline
            </button>
          </div>
          
          <div class="pagination-info">
            Showing {{ (currentPage - 1) * pageSize + 1 }}-{{ Math.min(currentPage * pageSize, filteredLogs.length) }} 
            of {{ filteredLogs.length }} events
          </div>
        </div>
      </div>

      <!-- Table View -->
      <div v-if="viewMode === 'table'" class="audit-table">
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th @click="sortBy('timestamp')" class="sortable">
                  Timestamp
                  <i :class="getSortIcon('timestamp')"></i>
                </th>
                <th @click="sortBy('user')" class="sortable">
                  User
                  <i :class="getSortIcon('user')"></i>
                </th>
                <th @click="sortBy('action')" class="sortable">
                  Action
                  <i :class="getSortIcon('action')"></i>
                </th>
                <th @click="sortBy('category')" class="sortable">
                  Category
                  <i :class="getSortIcon('category')"></i>
                </th>
                <th>Resource</th>
                <th @click="sortBy('severity')" class="sortable">
                  Severity
                  <i :class="getSortIcon('severity')"></i>
                </th>
                <th>IP Address</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in paginatedLogs" :key="log.id" class="audit-row" :class="log.severity">
                <td class="timestamp-cell">
                  <div class="timestamp">
                    <span class="date">{{ formatDate(log.timestamp) }}</span>
                    <span class="time">{{ formatTime(log.timestamp) }}</span>
                  </div>
                </td>
                <td class="user-cell">
                  <div class="user-info">
                    <div class="user-avatar">
                      <img :src="log.user.avatar" :alt="log.user.name" v-if="log.user.avatar">
                      <div v-else class="avatar-placeholder">
                        {{ log.user.name.charAt(0).toUpperCase() }}
                      </div>
                    </div>
                    <div class="user-details">
                      <span class="user-name">{{ log.user.name }}</span>
                      <span class="user-role">{{ log.user.role }}</span>
                    </div>
                  </div>
                </td>
                <td class="action-cell">
                  <span class="action-text">{{ log.action }}</span>
                </td>
                <td class="category-cell">
                  <span class="category-badge" :class="log.category">
                    {{ formatCategory(log.category) }}
                  </span>
                </td>
                <td class="resource-cell">
                  <span class="resource-text">{{ log.resource }}</span>
                </td>
                <td class="severity-cell">
                  <span class="severity-badge" :class="log.severity">
                    {{ log.severity.toUpperCase() }}
                  </span>
                </td>
                <td class="ip-cell">
                  <span class="ip-address">{{ log.ipAddress }}</span>
                  <span class="location" v-if="log.location">{{ log.location }}</span>
                </td>
                <td class="details-cell">
                  <button class="btn btn-sm btn-secondary" @click="viewLogDetails(log)">
                    <i class="fas fa-eye"></i>
                    View
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Timeline View -->
      <div v-if="viewMode === 'timeline'" class="audit-timeline">
        <div class="timeline-container">
          <div v-for="log in paginatedLogs" :key="log.id" class="timeline-item" :class="log.severity">
            <div class="timeline-marker">
              <i :class="getActionIcon(log.action)"></i>
            </div>
            <div class="timeline-content">
              <div class="timeline-header">
                <div class="timeline-user">
                  <div class="user-avatar">
                    <img :src="log.user.avatar" :alt="log.user.name" v-if="log.user.avatar">
                    <div v-else class="avatar-placeholder">
                      {{ log.user.name.charAt(0).toUpperCase() }}
                    </div>
                  </div>
                  <span class="user-name">{{ log.user.name }}</span>
                </div>
                <div class="timeline-meta">
                  <span class="timestamp">{{ formatDateTime(log.timestamp) }}</span>
                  <span class="severity-badge" :class="log.severity">{{ log.severity }}</span>
                </div>
              </div>
              <div class="timeline-body">
                <h4 class="action-title">{{ log.action }}</h4>
                <p class="action-description">{{ log.description }}</p>
                <div class="action-details">
                  <span class="detail-item">
                    <i class="fas fa-tag"></i>
                    {{ formatCategory(log.category) }}
                  </span>
                  <span class="detail-item">
                    <i class="fas fa-cube"></i>
                    {{ log.resource }}
                  </span>
                  <span class="detail-item">
                    <i class="fas fa-map-marker-alt"></i>
                    {{ log.ipAddress }}
                  </span>
                </div>
              </div>
              <div class="timeline-actions">
                <button class="btn btn-sm btn-secondary" @click="viewLogDetails(log)">
                  <i class="fas fa-info-circle"></i>
                  Details
                </button>
                <button class="btn btn-sm btn-secondary" @click="viewRelatedLogs(log)">
                  <i class="fas fa-link"></i>
                  Related
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="pagination-container">
        <div class="pagination">
          <button 
            class="pagination-btn" 
            :disabled="currentPage === 1"
            @click="currentPage = 1"
          >
            <i class="fas fa-angle-double-left"></i>
          </button>
          <button 
            class="pagination-btn" 
            :disabled="currentPage === 1"
            @click="currentPage--"
          >
            <i class="fas fa-angle-left"></i>
          </button>
          
          <span class="pagination-info">
            Page {{ currentPage }} of {{ totalPages }}
          </span>
          
          <button 
            class="pagination-btn" 
            :disabled="currentPage === totalPages"
            @click="currentPage++"
          >
            <i class="fas fa-angle-right"></i>
          </button>
          <button 
            class="pagination-btn" 
            :disabled="currentPage === totalPages"
            @click="currentPage = totalPages"
          >
            <i class="fas fa-angle-double-right"></i>
          </button>
        </div>
        
        <div class="page-size-selector">
          <label>Show:</label>
          <select v-model="pageSize" @change="currentPage = 1">
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
            <option value="200">200</option>
          </select>
          <span>per page</span>
        </div>
      </div>
    </div>

    <!-- Log Details Modal -->
    <div v-if="selectedLog" class="modal-overlay" @click="closeLogDetails">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Audit Log Details</h3>
          <button class="modal-close" @click="closeLogDetails">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="log-details">
            <div class="detail-section">
              <h4>Event Information</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>Timestamp:</label>
                  <span>{{ formatDateTime(selectedLog.timestamp) }}</span>
                </div>
                <div class="detail-item">
                  <label>Event ID:</label>
                  <span class="monospace">{{ selectedLog.id }}</span>
                </div>
                <div class="detail-item">
                  <label>Action:</label>
                  <span>{{ selectedLog.action }}</span>
                </div>
                <div class="detail-item">
                  <label>Category:</label>
                  <span class="category-badge" :class="selectedLog.category">
                    {{ formatCategory(selectedLog.category) }}
                  </span>
                </div>
                <div class="detail-item">
                  <label>Severity:</label>
                  <span class="severity-badge" :class="selectedLog.severity">
                    {{ selectedLog.severity.toUpperCase() }}
                  </span>
                </div>
                <div class="detail-item">
                  <label>Resource:</label>
                  <span>{{ selectedLog.resource }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-section">
              <h4>User Information</h4>
              <div class="user-detail">
                <div class="user-avatar large">
                  <img :src="selectedLog.user.avatar" :alt="selectedLog.user.name" v-if="selectedLog.user.avatar">
                  <div v-else class="avatar-placeholder">
                    {{ selectedLog.user.name.charAt(0).toUpperCase() }}
                  </div>
                </div>
                <div class="user-info">
                  <h5>{{ selectedLog.user.name }}</h5>
                  <p>{{ selectedLog.user.email }}</p>
                  <span class="user-role">{{ selectedLog.user.role }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-section">
              <h4>Session Information</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>IP Address:</label>
                  <span class="monospace">{{ selectedLog.ipAddress }}</span>
                </div>
                <div class="detail-item">
                  <label>Location:</label>
                  <span>{{ selectedLog.location || 'Unknown' }}</span>
                </div>
                <div class="detail-item">
                  <label>User Agent:</label>
                  <span class="monospace">{{ selectedLog.userAgent || 'Not available' }}</span>
                </div>
                <div class="detail-item">
                  <label>Session ID:</label>
                  <span class="monospace">{{ selectedLog.sessionId || 'Not available' }}</span>
                </div>
              </div>
            </div>
            
            <div class="detail-section" v-if="selectedLog.changes">
              <h4>Changes Made</h4>
              <div class="changes-container">
                <pre class="changes-diff">{{ JSON.stringify(selectedLog.changes, null, 2) }}</pre>
              </div>
            </div>
            
            <div class="detail-section">
              <h4>Additional Context</h4>
              <div class="context-container">
                <p>{{ selectedLog.description }}</p>
                <div v-if="selectedLog.metadata" class="metadata">
                  <h5>Metadata:</h5>
                  <pre class="metadata-json">{{ JSON.stringify(selectedLog.metadata, null, 2) }}</pre>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="exportSingleLog(selectedLog)">
            <i class="fas fa-download"></i>
            Export
          </button>
          <button class="btn btn-secondary" @click="viewRelatedLogs(selectedLog)">
            <i class="fas fa-link"></i>
            View Related
          </button>
          <button class="btn btn-primary" @click="closeLogDetails">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import { debounce } from 'lodash-es'

const notificationStore = useNotificationStore()

// Reactive data
const searchQuery = ref('')
const selectedCategory = ref('all')
const selectedSeverity = ref('all')
const selectedUser = ref('all')
const dateRange = reactive({
  start: '',
  end: ''
})
const viewMode = ref('table')
const currentPage = ref(1)
const pageSize = ref(50)
const sortField = ref('timestamp')
const sortDirection = ref('desc')
const selectedLog = ref(null)

// Audit statistics
const auditStats = reactive({
  totalEvents: 15847,
  securityEvents: 23,
  activeUsers: 156,
  dataChanges: 89
})

// Mock audit logs data
const auditLogs = ref([
  {
    id: 'audit_001',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    user: {
      name: 'John Smith',
      email: 'john.smith@company.com',
      role: 'Admin',
      avatar: '/images/avatars/john.jpg'
    },
    action: 'User Created',
    category: 'user_management',
    resource: 'User: sarah.johnson@company.com',
    severity: 'info',
    ipAddress: '192.168.1.10',
    location: 'New York, US',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    sessionId: 'sess_abc123',
    description: 'Created new user account for Sarah Johnson with Media Buyer role',
    changes: {
      action: 'create',
      entity: 'user',
      data: {
        name: 'Sarah Johnson',
        email: 'sarah.johnson@company.com',
        role: 'media_buyer'
      }
    },
    metadata: {
      requestId: 'req_xyz789',
      duration: 245
    }
  },
  {
    id: 'audit_002',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    user: {
      name: 'Sarah Johnson',
      email: 'sarah.johnson@company.com',
      role: 'Media Buyer',
      avatar: '/images/avatars/sarah.jpg'
    },
    action: 'Campaign Modified',
    category: 'campaign_management',
    resource: 'Campaign: Summer Sale 2024',
    severity: 'info',
    ipAddress: '10.0.0.25',
    location: 'London, UK',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    sessionId: 'sess_def456',
    description: 'Updated campaign budget from $5,000 to $7,500',
    changes: {
      action: 'update',
      entity: 'campaign',
      field: 'budget',
      oldValue: 5000,
      newValue: 7500
    },
    metadata: {
      requestId: 'req_abc123',
      duration: 156
    }
  },
  {
    id: 'audit_003',
    timestamp: new Date(Date.now() - 45 * 60 * 1000),
    user: {
      name: 'System',
      email: 'system@adsellers.com',
      role: 'System',
      avatar: null
    },
    action: 'Failed Login Attempt',
    category: 'security',
    resource: 'Authentication System',
    severity: 'warning',
    ipAddress: '203.0.113.15',
    location: 'Unknown',
    userAgent: 'curl/7.68.0',
    sessionId: null,
    description: 'Multiple failed login attempts detected from suspicious IP',
    changes: null,
    metadata: {
      attemptCount: 5,
      targetUser: 'admin@company.com',
      blocked: true
    }
  },
  {
    id: 'audit_004',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    user: {
      name: 'Mike Wilson',
      email: 'mike.wilson@company.com',
      role: 'Tech Support',
      avatar: '/images/avatars/mike.jpg'
    },
    action: 'System Configuration Changed',
    category: 'system_configuration',
    resource: 'API Rate Limits',
    severity: 'warning',
    ipAddress: '192.168.1.45',
    location: 'San Francisco, US',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    sessionId: 'sess_ghi789',
    description: 'Updated API rate limits for premium users',
    changes: {
      action: 'update',
      entity: 'system_config',
      field: 'api_rate_limit_premium',
      oldValue: 1000,
      newValue: 2000
    },
    metadata: {
      requestId: 'req_def456',
      duration: 89,
      approvedBy: 'john.smith@company.com'
    }
  },
  {
    id: 'audit_005',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
    user: {
      name: 'Emma Davis',
      email: 'emma.davis@company.com',
      role: 'Agency Manager',
      avatar: '/images/avatars/emma.jpg'
    },
    action: 'Data Export',
    category: 'data_access',
    resource: 'Campaign Performance Report',
    severity: 'info',
    ipAddress: '172.16.0.10',
    location: 'Toronto, CA',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    sessionId: 'sess_jkl012',
    description: 'Exported campaign performance data for Q4 2024',
    changes: null,
    metadata: {
      requestId: 'req_ghi789',
      fileSize: '2.4MB',
      recordCount: 1250,
      format: 'CSV'
    }
  }
])

// Computed properties
const uniqueUsers = computed(() => {
  const users = [...new Set(auditLogs.value.map(log => log.user.name))]
  return users.sort()
})

const filteredLogs = computed(() => {
  let filtered = auditLogs.value
  
  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(log => 
      log.user.name.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      log.resource.toLowerCase().includes(query) ||
      log.description.toLowerCase().includes(query)
    )
  }
  
  // Category filter
  if (selectedCategory.value !== 'all') {
    filtered = filtered.filter(log => log.category === selectedCategory.value)
  }
  
  // Severity filter
  if (selectedSeverity.value !== 'all') {
    filtered = filtered.filter(log => log.severity === selectedSeverity.value)
  }
  
  // User filter
  if (selectedUser.value !== 'all') {
    filtered = filtered.filter(log => log.user.name === selectedUser.value)
  }
  
  // Date range filter
  if (dateRange.start) {
    const startDate = new Date(dateRange.start)
    filtered = filtered.filter(log => new Date(log.timestamp) >= startDate)
  }
  
  if (dateRange.end) {
    const endDate = new Date(dateRange.end)
    endDate.setHours(23, 59, 59, 999)
    filtered = filtered.filter(log => new Date(log.timestamp) <= endDate)
  }
  
  // Sort
  filtered.sort((a, b) => {
    let aVal = a[sortField.value]
    let bVal = b[sortField.value]
    
    if (sortField.value === 'user') {
      aVal = a.user.name
      bVal = b.user.name
    }
    
    if (sortField.value === 'timestamp') {
      aVal = new Date(aVal)
      bVal = new Date(bVal)
    }
    
    if (aVal < bVal) return sortDirection.value === 'asc' ? -1 : 1
    if (aVal > bVal) return sortDirection.value === 'asc' ? 1 : -1
    return 0
  })
  
  return filtered
})

const totalPages = computed(() => {
  return Math.ceil(filteredLogs.value.length / pageSize.value)
})

const paginatedLogs = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredLogs.value.slice(start, end)
})

// Methods
const debouncedSearch = debounce(() => {
  currentPage.value = 1
}, 300)

const applyFilters = () => {
  currentPage.value = 1
}

const clearFilters = () => {
  searchQuery.value = ''
  selectedCategory.value = 'all'
  selectedSeverity.value = 'all'
  selectedUser.value = 'all'
  dateRange.start = ''
  dateRange.end = ''
  currentPage.value = 1
}

const sortBy = (field) => {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'desc'
  }
}

const getSortIcon = (field) => {
  if (sortField.value !== field) return 'fas fa-sort'
  return sortDirection.value === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down'
}

const getActionIcon = (action) => {
  const iconMap = {
    'User Created': 'fas fa-user-plus',
    'User Modified': 'fas fa-user-edit',
    'User Deleted': 'fas fa-user-minus',
    'Campaign Created': 'fas fa-plus-circle',
    'Campaign Modified': 'fas fa-edit',
    'Campaign Deleted': 'fas fa-trash',
    'Login': 'fas fa-sign-in-alt',
    'Logout': 'fas fa-sign-out-alt',
    'Failed Login Attempt': 'fas fa-exclamation-triangle',
    'Password Changed': 'fas fa-key',
    'System Configuration Changed': 'fas fa-cogs',
    'Data Export': 'fas fa-download',
    'Data Import': 'fas fa-upload',
    'API Access': 'fas fa-code'
  }
  return iconMap[action] || 'fas fa-info-circle'
}

const formatCategory = (category) => {
  return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit'
  })
}

const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const viewLogDetails = (log) => {
  selectedLog.value = log
}

const closeLogDetails = () => {
  selectedLog.value = null
}

const viewRelatedLogs = (log) => {
  // Filter logs by same user or resource
  selectedUser.value = log.user.name
  closeLogDetails()
  notificationStore.addNotification({
    type: 'info',
    title: 'Related Logs',
    message: `Showing logs for user: ${log.user.name}`
  })
}

const exportLogs = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Export Started',
    message: 'Audit logs are being exported...'
  })
}

const exportSingleLog = (log) => {
  notificationStore.addNotification({
    type: 'success',
    title: 'Log Exported',
    message: `Audit log ${log.id} has been exported.`
  })
}

const archiveLogs = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Archive Started',
    message: 'Old audit logs are being archived...'
  })
}

const refreshLogs = () => {
  notificationStore.addNotification({
    type: 'success',
    title: 'Logs Refreshed',
    message: 'Audit logs have been refreshed.'
  })
}

// Initialize date range to last 7 days
onMounted(() => {
  const today = new Date()
  const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
  
  dateRange.end = today.toISOString().split('T')[0]
  dateRange.start = lastWeek.toISOString().split('T')[0]
})
</script>

<style scoped>
.audit-logs {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.header-content h1 {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.header-content p {
  color: #6b7280;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* Audit Overview */
.audit-overview {
  margin-bottom: 32px;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.audit-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.2s;
}

.audit-card.warning {
  border-left: 4px solid #f59e0b;
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  background: #f3f4f6;
  color: #374151;
}

.audit-card.warning .card-icon {
  background: #fef3c7;
  color: #92400e;
}

.card-content h3 {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  margin: 0 0 4px 0;
}

.metric-value {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.metric-label {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

/* Filters */
.audit-filters {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
}

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-box {
  position: relative;
  max-width: 400px;
}

.search-box i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.search-input {
  width: 100%;
  padding: 12px 12px 12px 40px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background-color: white;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.filter-controls {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-separator {
  color: #6b7280;
  font-size: 14px;
}

/* Table Container */
.audit-table-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.table-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.table-controls {
  display: flex;
  align-items: center;
  gap: 16px;
}

.view-options {
  display: flex;
  gap: 4px;
}

.view-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  background: white;
  color: #6b7280;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
}

.view-btn:hover {
  background: #f3f4f6;
}

.view-btn.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.pagination-info {
  font-size: 14px;
  color: #6b7280;
}

/* Table View */
.audit-table {
  overflow: hidden;
}

.table-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  background: #f9fafb;
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
  white-space: nowrap;
}

th.sortable {
  cursor: pointer;
  user-select: none;
  position: relative;
}

th.sortable:hover {
  background: #f3f4f6;
}

th.sortable i {
  margin-left: 8px;
  color: #9ca3af;
}

td {
  padding: 16px;
  border-bottom: 1px solid #f3f4f6;
  vertical-align: top;
}

.audit-row.warning {
  background: #fffbeb;
}

.audit-row.error {
  background: #fef2f2;
}

.audit-row.critical {
  background: #fef2f2;
  border-left: 4px solid #ef4444;
}

.timestamp-cell .timestamp {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.timestamp .date {
  font-weight: 500;
  color: #111827;
}

.timestamp .time {
  font-size: 12px;
  color: #6b7280;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: #374151;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 500;
  color: #111827;
}

.user-role {
  font-size: 12px;
  color: #6b7280;
}

.action-text {
  font-weight: 500;
  color: #111827;
}

.category-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  background: #f3f4f6;
  color: #374151;
}

.category-badge.authentication {
  background: #dbeafe;
  color: #1e40af;
}

.category-badge.user_management {
  background: #d1fae5;
  color: #065f46;
}

.category-badge.campaign_management {
  background: #fef3c7;
  color: #92400e;
}

.category-badge.security {
  background: #fee2e2;
  color: #991b1b;
}

.category-badge.system_configuration {
  background: #e0e7ff;
  color: #3730a3;
}

.category-badge.data_access {
  background: #f3e8ff;
  color: #6b21a8;
}

.resource-text {
  color: #374151;
  font-size: 14px;
}

.severity-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
}

.severity-badge.info {
  background: #dbeafe;
  color: #1e40af;
}

.severity-badge.warning {
  background: #fef3c7;
  color: #92400e;
}

.severity-badge.error {
  background: #fee2e2;
  color: #991b1b;
}

.severity-badge.critical {
  background: #991b1b;
  color: white;
}

.ip-address {
  font-family: monospace;
  color: #374151;
  display: block;
}

.location {
  font-size: 12px;
  color: #6b7280;
}

/* Timeline View */
.audit-timeline {
  padding: 24px;
}

.timeline-container {
  position: relative;
}

.timeline-container::before {
  content: '';
  position: absolute;
  left: 24px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #e5e7eb;
}

.timeline-item {
  position: relative;
  margin-bottom: 24px;
  padding-left: 60px;
}

.timeline-marker {
  position: absolute;
  left: 12px;
  top: 8px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #f3f4f6;
  border: 2px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: #6b7280;
}

.timeline-item.warning .timeline-marker {
  background: #fef3c7;
  border-color: #f59e0b;
  color: #92400e;
}

.timeline-item.error .timeline-marker,
.timeline-item.critical .timeline-marker {
  background: #fee2e2;
  border-color: #ef4444;
  color: #991b1b;
}

.timeline-content {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.timeline-user {
  display: flex;
  align-items: center;
  gap: 12px;
}

.timeline-user .user-avatar {
  width: 24px;
  height: 24px;
}

.timeline-user .user-name {
  font-weight: 500;
  color: #111827;
}

.timeline-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.timeline-meta .timestamp {
  font-size: 12px;
  color: #6b7280;
}

.timeline-body {
  margin-bottom: 16px;
}

.action-title {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 8px 0;
}

.action-description {
  color: #6b7280;
  margin: 0 0 12px 0;
  line-height: 1.5;
}

.action-details {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #6b7280;
}

.detail-item i {
  color: #9ca3af;
}

.timeline-actions {
  display: flex;
  gap: 8px;
}

/* Pagination */
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}

.pagination {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #d1d5db;
  background: white;
  color: #6b7280;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  background: #f3f4f6;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-size-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #6b7280;
}

.page-size-selector select {
  padding: 4px 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  background: white;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 12px;
  max-width: 800px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  background: none;
  color: #6b7280;
  cursor: pointer;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.modal-close:hover {
  background: #f3f4f6;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.log-details {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 12px 0;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;
}

.detail-item label {
  font-weight: 500;
  color: #6b7280;
}

.detail-item span {
  color: #111827;
}

.monospace {
  font-family: monospace;
  background: #f3f4f6;
  padding: 2px 4px;
  border-radius: 4px;
  font-size: 12px;
}

.user-detail {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-avatar.large {
  width: 48px;
  height: 48px;
}

.user-detail .user-info h5 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.user-detail .user-info p {
  color: #6b7280;
  margin: 0 0 4px 0;
}

.changes-container,
.context-container {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
}

.changes-diff,
.metadata-json {
  background: #1f2937;
  color: #f9fafb;
  padding: 12px;
  border-radius: 6px;
  font-family: monospace;
  font-size: 12px;
  overflow-x: auto;
  margin: 0;
}

.metadata h5 {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 8px 0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}

/* Common Styles */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background-color: #2563eb;
}

.btn-secondary {
  background-color: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover {
  background-color: #e5e7eb;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

.form-control {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background-color: white;
}

.form-control:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Responsive Design */
@media (max-width: 768px) {
  .audit-logs {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .overview-cards {
    grid-template-columns: 1fr;
  }
  
  .filter-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .date-range {
    flex-direction: column;
    align-items: stretch;
  }
  
  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .table-controls {
    width: 100%;
    justify-content: space-between;
  }
  
  .audit-table {
    font-size: 12px;
  }
  
  th, td {
    padding: 8px;
  }
  
  .timeline-item {
    padding-left: 40px;
  }
  
  .timeline-marker {
    left: 8px;
    width: 20px;
    height: 20px;
  }
  
  .timeline-container::before {
    left: 18px;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 16px;
  }
  
  .modal-content {
    margin: 10px;
    max-height: calc(100vh - 20px);
  }
  
  .detail-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-footer {
    flex-direction: column;
  }
}
</style>



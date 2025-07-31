<template>
  <div class="advanced-tools-panel">
    <div class="widget-header">
      <h3 class="widget-title">
        <i class="fas fa-tools"></i>
        Advanced Tools Panel
      </h3>
      <div class="header-actions">
        <button @click="refreshTools" class="btn btn-sm btn-outline-light" :disabled="isLoading">
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading }"></i>
          Refresh
        </button>
      </div>
    </div>

    <div class="widget-content">
      <!-- Tool Categories -->
      <div class="tool-categories">
        <div class="category-tabs">
          <button 
            v-for="category in toolCategories" 
            :key="category.id"
            @click="activeCategory = category.id"
            class="category-tab"
            :class="{ active: activeCategory === category.id }"
          >
            <i :class="category.icon"></i>
            {{ category.name }}
            <span v-if="category.badge" class="category-badge">{{ category.badge }}</span>
          </button>
        </div>
      </div>

      <!-- Tool Content -->
      <div class="tool-content">
        <!-- System Maintenance Tools -->
        <div v-if="activeCategory === 'maintenance'" class="tool-section">
          <div class="tools-grid">
            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-database"></i>
                <h5>Database Maintenance</h5>
              </div>
              <div class="tool-body">
                <p>Optimize database performance and clean up unused data.</p>
                <div class="tool-actions">
                  <button @click="optimizeDatabase" class="btn btn-primary btn-sm" :disabled="isProcessing.database">
                    <span v-if="isProcessing.database" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="fas fa-rocket me-2"></i>
                    Optimize Database
                  </button>
                  <button @click="cleanupDatabase" class="btn btn-outline-warning btn-sm" :disabled="isProcessing.database">
                    <i class="fas fa-broom me-2"></i>
                    Cleanup
                  </button>
                </div>
              </div>
            </div>

            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-hdd"></i>
                <h5>Cache Management</h5>
              </div>
              <div class="tool-body">
                <p>Clear application cache and temporary files.</p>
                <div class="cache-stats">
                  <div class="stat">
                    <span class="stat-value">{{ formatBytes(cacheStats.size) }}</span>
                    <span class="stat-label">Cache Size</span>
                  </div>
                  <div class="stat">
                    <span class="stat-value">{{ cacheStats.files }}</span>
                    <span class="stat-label">Files</span>
                  </div>
                </div>
                <div class="tool-actions">
                  <button @click="clearCache" class="btn btn-danger btn-sm" :disabled="isProcessing.cache">
                    <span v-if="isProcessing.cache" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="fas fa-trash me-2"></i>
                    Clear Cache
                  </button>
                </div>
              </div>
            </div>

            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-file-alt"></i>
                <h5>Log Management</h5>
              </div>
              <div class="tool-body">
                <p>View, download, and manage system logs.</p>
                <div class="log-stats">
                  <div class="stat">
                    <span class="stat-value">{{ logStats.totalSize }}</span>
                    <span class="stat-label">Total Size</span>
                  </div>
                  <div class="stat">
                    <span class="stat-value">{{ logStats.errorCount }}</span>
                    <span class="stat-label">Errors Today</span>
                  </div>
                </div>
                <div class="tool-actions">
                  <button @click="viewLogs" class="btn btn-info btn-sm">
                    <i class="fas fa-eye me-2"></i>
                    View Logs
                  </button>
                  <button @click="downloadLogs" class="btn btn-outline-info btn-sm">
                    <i class="fas fa-download me-2"></i>
                    Download
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Security Tools -->
        <div v-if="activeCategory === 'security'" class="tool-section">
          <div class="tools-grid">
            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-shield-alt"></i>
                <h5>Security Scan</h5>
              </div>
              <div class="tool-body">
                <p>Run comprehensive security scans and vulnerability checks.</p>
                <div class="scan-status">
                  <div class="status-item">
                    <span class="status-label">Last Scan:</span>
                    <span class="status-value">{{ formatDate(securityStatus.lastScan) }}</span>
                  </div>
                  <div class="status-item">
                    <span class="status-label">Threats Found:</span>
                    <span class="status-value" :class="{ 'text-danger': securityStatus.threats > 0 }">
                      {{ securityStatus.threats }}
                    </span>
                  </div>
                </div>
                <div class="tool-actions">
                  <button @click="runSecurityScan" class="btn btn-warning btn-sm" :disabled="isProcessing.security">
                    <span v-if="isProcessing.security" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="fas fa-search me-2"></i>
                    Run Scan
                  </button>
                  <button @click="viewSecurityReport" class="btn btn-outline-warning btn-sm">
                    <i class="fas fa-file-alt me-2"></i>
                    View Report
                  </button>
                </div>
              </div>
            </div>

            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-key"></i>
                <h5>API Key Management</h5>
              </div>
              <div class="tool-body">
                <p>Generate, revoke, and manage API keys.</p>
                <div class="api-key-summary">
                  <div class="summary-item">
                    <span class="summary-value">{{ apiKeyStats.active }}</span>
                    <span class="summary-label">Active Keys</span>
                  </div>
                  <div class="summary-item">
                    <span class="summary-value">{{ apiKeyStats.expired }}</span>
                    <span class="summary-label">Expired</span>
                  </div>
                </div>
                <div class="tool-actions">
                  <button @click="generateApiKey" class="btn btn-success btn-sm">
                    <i class="fas fa-plus me-2"></i>
                    Generate Key
                  </button>
                  <button @click="manageApiKeys" class="btn btn-outline-success btn-sm">
                    <i class="fas fa-cogs me-2"></i>
                    Manage Keys
                  </button>
                </div>
              </div>
            </div>

            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-user-lock"></i>
                <h5>Access Control</h5>
              </div>
              <div class="tool-body">
                <p>Manage user permissions and access controls.</p>
                <div class="access-stats">
                  <div class="stat">
                    <span class="stat-value">{{ accessStats.activeUsers }}</span>
                    <span class="stat-label">Active Users</span>
                  </div>
                  <div class="stat">
                    <span class="stat-value">{{ accessStats.blockedIPs }}</span>
                    <span class="stat-label">Blocked IPs</span>
                  </div>
                </div>
                <div class="tool-actions">
                  <button @click="reviewPermissions" class="btn btn-info btn-sm">
                    <i class="fas fa-list me-2"></i>
                    Review Permissions
                  </button>
                  <button @click="manageBlacklist" class="btn btn-outline-danger btn-sm">
                    <i class="fas fa-ban me-2"></i>
                    Manage Blacklist
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Data Management Tools -->
        <div v-if="activeCategory === 'data'" class="tool-section">
          <div class="tools-grid">
            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-download"></i>
                <h5>Data Export</h5>
              </div>
              <div class="tool-body">
                <p>Export system data in various formats.</p>
                <div class="export-options">
                  <select v-model="exportOptions.dataType" class="form-select form-select-sm">
                    <option value="users">User Data</option>
                    <option value="campaigns">Campaign Data</option>
                    <option value="analytics">Analytics Data</option>
                    <option value="logs">System Logs</option>
                    <option value="all">All Data</option>
                  </select>
                  <select v-model="exportOptions.format" class="form-select form-select-sm">
                    <option value="csv">CSV</option>
                    <option value="json">JSON</option>
                    <option value="xlsx">Excel</option>
                    <option value="pdf">PDF</option>
                  </select>
                </div>
                <div class="tool-actions">
                  <button @click="exportData" class="btn btn-primary btn-sm" :disabled="isProcessing.export">
                    <span v-if="isProcessing.export" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="fas fa-download me-2"></i>
                    Export Data
                  </button>
                </div>
              </div>
            </div>

            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-upload"></i>
                <h5>Data Import</h5>
              </div>
              <div class="tool-body">
                <p>Import data from external sources.</p>
                <div class="import-status">
                  <div class="status-item">
                    <span class="status-label">Last Import:</span>
                    <span class="status-value">{{ formatDate(importStatus.lastImport) }}</span>
                  </div>
                  <div class="status-item">
                    <span class="status-label">Records Imported:</span>
                    <span class="status-value">{{ importStatus.recordsImported }}</span>
                  </div>
                </div>
                <div class="tool-actions">
                  <button @click="importData" class="btn btn-success btn-sm">
                    <i class="fas fa-upload me-2"></i>
                    Import Data
                  </button>
                  <button @click="viewImportHistory" class="btn btn-outline-success btn-sm">
                    <i class="fas fa-history me-2"></i>
                    Import History
                  </button>
                </div>
              </div>
            </div>

            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-archive"></i>
                <h5>Backup & Restore</h5>
              </div>
              <div class="tool-body">
                <p>Create backups and restore system data.</p>
                <div class="backup-info">
                  <div class="info-item">
                    <span class="info-label">Last Backup:</span>
                    <span class="info-value">{{ formatDate(backupInfo.lastBackup) }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Backup Size:</span>
                    <span class="info-value">{{ formatBytes(backupInfo.size) }}</span>
                  </div>
                </div>
                <div class="tool-actions">
                  <button @click="createBackup" class="btn btn-info btn-sm" :disabled="isProcessing.backup">
                    <span v-if="isProcessing.backup" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="fas fa-save me-2"></i>
                    Create Backup
                  </button>
                  <button @click="restoreBackup" class="btn btn-outline-warning btn-sm">
                    <i class="fas fa-undo me-2"></i>
                    Restore
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Performance Tools -->
        <div v-if="activeCategory === 'performance'" class="tool-section">
          <div class="tools-grid">
            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-tachometer-alt"></i>
                <h5>Performance Monitor</h5>
              </div>
              <div class="tool-body">
                <p>Monitor system performance and resource usage.</p>
                <div class="performance-metrics">
                  <div class="metric">
                    <div class="metric-label">CPU Usage</div>
                    <div class="metric-bar">
                      <div class="metric-fill" :style="{ width: performanceMetrics.cpu + '%' }"></div>
                    </div>
                    <div class="metric-value">{{ performanceMetrics.cpu }}%</div>
                  </div>
                  <div class="metric">
                    <div class="metric-label">Memory Usage</div>
                    <div class="metric-bar">
                      <div class="metric-fill" :style="{ width: performanceMetrics.memory + '%' }"></div>
                    </div>
                    <div class="metric-value">{{ performanceMetrics.memory }}%</div>
                  </div>
                </div>
                <div class="tool-actions">
                  <button @click="runPerformanceTest" class="btn btn-primary btn-sm" :disabled="isProcessing.performance">
                    <span v-if="isProcessing.performance" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="fas fa-play me-2"></i>
                    Run Test
                  </button>
                  <button @click="viewPerformanceReport" class="btn btn-outline-primary btn-sm">
                    <i class="fas fa-chart-line me-2"></i>
                    View Report
                  </button>
                </div>
              </div>
            </div>

            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-server"></i>
                <h5>System Health</h5>
              </div>
              <div class="tool-body">
                <p>Check overall system health and status.</p>
                <div class="health-indicators">
                  <div class="health-item">
                    <div class="health-status" :class="systemHealth.database"></div>
                    <span>Database</span>
                  </div>
                  <div class="health-item">
                    <div class="health-status" :class="systemHealth.cache"></div>
                    <span>Cache</span>
                  </div>
                  <div class="health-item">
                    <div class="health-status" :class="systemHealth.storage"></div>
                    <span>Storage</span>
                  </div>
                  <div class="health-item">
                    <div class="health-status" :class="systemHealth.api"></div>
                    <span>API</span>
                  </div>
                </div>
                <div class="tool-actions">
                  <button @click="runHealthCheck" class="btn btn-success btn-sm" :disabled="isProcessing.health">
                    <span v-if="isProcessing.health" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="fas fa-heartbeat me-2"></i>
                    Health Check
                  </button>
                </div>
              </div>
            </div>

            <div class="tool-card">
              <div class="tool-header">
                <i class="fas fa-chart-bar"></i>
                <h5>Analytics Tools</h5>
              </div>
              <div class="tool-body">
                <p>Generate reports and analyze system usage.</p>
                <div class="analytics-options">
                  <select v-model="analyticsOptions.reportType" class="form-select form-select-sm">
                    <option value="usage">Usage Report</option>
                    <option value="performance">Performance Report</option>
                    <option value="security">Security Report</option>
                    <option value="revenue">Revenue Report</option>
                  </select>
                  <select v-model="analyticsOptions.period" class="form-select form-select-sm">
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                    <option value="90d">Last 90 Days</option>
                    <option value="1y">Last Year</option>
                  </select>
                </div>
                <div class="tool-actions">
                  <button @click="generateReport" class="btn btn-info btn-sm" :disabled="isProcessing.analytics">
                    <span v-if="isProcessing.analytics" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="fas fa-chart-bar me-2"></i>
                    Generate Report
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tool Execution Log -->
      <div class="execution-log">
        <h5>Recent Tool Executions</h5>
        <div class="log-container">
          <div v-for="log in executionLog" :key="log.id" class="log-entry">
            <div class="log-icon">
              <i :class="log.icon" :style="{ color: log.color }"></i>
            </div>
            <div class="log-content">
              <div class="log-message">{{ log.message }}</div>
              <div class="log-meta">
                <span class="log-time">{{ formatTime(log.timestamp) }}</span>
                <span class="log-user">{{ log.user }}</span>
              </div>
            </div>
            <div class="log-status">
              <span class="status-badge" :class="log.status">{{ log.status }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// State
const activeCategory = ref('maintenance')
const isLoading = ref(false)
const isProcessing = ref({
  database: false,
  cache: false,
  security: false,
  export: false,
  backup: false,
  performance: false,
  health: false,
  analytics: false
})

// Tool categories
const toolCategories = ref([
  { id: 'maintenance', name: 'Maintenance', icon: 'fas fa-wrench', badge: null },
  { id: 'security', name: 'Security', icon: 'fas fa-shield-alt', badge: '3' },
  { id: 'data', name: 'Data Management', icon: 'fas fa-database', badge: null },
  { id: 'performance', name: 'Performance', icon: 'fas fa-tachometer-alt', badge: null }
])

// Mock data
const cacheStats = ref({
  size: 524288000, // 500MB
  files: 1247
})

const logStats = ref({
  totalSize: '2.3 GB',
  errorCount: 12
})

const securityStatus = ref({
  lastScan: new Date('2024-01-10T08:30:00'),
  threats: 0
})

const apiKeyStats = ref({
  active: 8,
  expired: 2
})

const accessStats = ref({
  activeUsers: 156,
  blockedIPs: 23
})

const exportOptions = ref({
  dataType: 'users',
  format: 'csv'
})

const importStatus = ref({
  lastImport: new Date('2024-01-09T14:20:00'),
  recordsImported: 1250
})

const backupInfo = ref({
  lastBackup: new Date('2024-01-10T02:00:00'),
  size: 1073741824 // 1GB
})

const performanceMetrics = ref({
  cpu: 45,
  memory: 62
})

const systemHealth = ref({
  database: 'healthy',
  cache: 'healthy',
  storage: 'warning',
  api: 'healthy'
})

const analyticsOptions = ref({
  reportType: 'usage',
  period: '30d'
})

const executionLog = ref([
  {
    id: 1,
    message: 'Database optimization completed',
    timestamp: new Date('2024-01-10T10:30:00'),
    user: 'John Doe',
    status: 'success',
    icon: 'fas fa-database',
    color: '#28a745'
  },
  {
    id: 2,
    message: 'Cache cleared successfully',
    timestamp: new Date('2024-01-10T10:15:00'),
    user: 'Jane Smith',
    status: 'success',
    icon: 'fas fa-broom',
    color: '#28a745'
  },
  {
    id: 3,
    message: 'Security scan detected 0 threats',
    timestamp: new Date('2024-01-10T09:45:00'),
    user: 'Mike Johnson',
    status: 'success',
    icon: 'fas fa-shield-alt',
    color: '#28a745'
  },
  {
    id: 4,
    message: 'Backup creation failed',
    timestamp: new Date('2024-01-10T02:00:00'),
    user: 'System',
    status: 'error',
    icon: 'fas fa-archive',
    color: '#dc3545'
  }
])

// Methods
const refreshTools = async () => {
  isLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    notificationStore.addNotification({
      type: 'success',
      message: 'Tools refreshed successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to refresh tools'
    })
  } finally {
    isLoading.value = false
  }
}

const optimizeDatabase = async () => {
  isProcessing.value.database = true
  try {
    await new Promise(resolve => setTimeout(resolve, 3000))
    addExecutionLog('Database optimization completed', 'success', 'fas fa-database')
    notificationStore.addNotification({
      type: 'success',
      message: 'Database optimization completed successfully'
    })
  } catch (error) {
    addExecutionLog('Database optimization failed', 'error', 'fas fa-database')
    notificationStore.addNotification({
      type: 'error',
      message: 'Database optimization failed'
    })
  } finally {
    isProcessing.value.database = false
  }
}

const cleanupDatabase = async () => {
  if (confirm('This will remove unused data. Continue?')) {
    isProcessing.value.database = true
    try {
      await new Promise(resolve => setTimeout(resolve, 2000))
      addExecutionLog('Database cleanup completed', 'success', 'fas fa-broom')
      notificationStore.addNotification({
        type: 'success',
        message: 'Database cleanup completed'
      })
    } catch (error) {
      addExecutionLog('Database cleanup failed', 'error', 'fas fa-broom')
      notificationStore.addNotification({
        type: 'error',
        message: 'Database cleanup failed'
      })
    } finally {
      isProcessing.value.database = false
    }
  }
}

const clearCache = async () => {
  isProcessing.value.cache = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1500))
    cacheStats.value.size = 0
    cacheStats.value.files = 0
    addExecutionLog('Cache cleared successfully', 'success', 'fas fa-trash')
    notificationStore.addNotification({
      type: 'success',
      message: 'Cache cleared successfully'
    })
  } catch (error) {
    addExecutionLog('Cache clear failed', 'error', 'fas fa-trash')
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to clear cache'
    })
  } finally {
    isProcessing.value.cache = false
  }
}

const runSecurityScan = async () => {
  isProcessing.value.security = true
  try {
    await new Promise(resolve => setTimeout(resolve, 4000))
    securityStatus.value.lastScan = new Date()
    securityStatus.value.threats = Math.floor(Math.random() * 3)
    addExecutionLog(`Security scan completed - ${securityStatus.value.threats} threats found`, 'success', 'fas fa-shield-alt')
    notificationStore.addNotification({
      type: 'success',
      message: `Security scan completed - ${securityStatus.value.threats} threats found`
    })
  } catch (error) {
    addExecutionLog('Security scan failed', 'error', 'fas fa-shield-alt')
    notificationStore.addNotification({
      type: 'error',
      message: 'Security scan failed'
    })
  } finally {
    isProcessing.value.security = false
  }
}

const exportData = async () => {
  isProcessing.value.export = true
  try {
    await new Promise(resolve => setTimeout(resolve, 2500))
    addExecutionLog(`${exportOptions.value.dataType} data exported as ${exportOptions.value.format}`, 'success', 'fas fa-download')
    notificationStore.addNotification({
      type: 'success',
      message: 'Data export completed successfully'
    })
  } catch (error) {
    addExecutionLog('Data export failed', 'error', 'fas fa-download')
    notificationStore.addNotification({
      type: 'error',
      message: 'Data export failed'
    })
  } finally {
    isProcessing.value.export = false
  }
}

const createBackup = async () => {
  isProcessing.value.backup = true
  try {
    await new Promise(resolve => setTimeout(resolve, 5000))
    backupInfo.value.lastBackup = new Date()
    addExecutionLog('System backup created successfully', 'success', 'fas fa-archive')
    notificationStore.addNotification({
      type: 'success',
      message: 'System backup created successfully'
    })
  } catch (error) {
    addExecutionLog('Backup creation failed', 'error', 'fas fa-archive')
    notificationStore.addNotification({
      type: 'error',
      message: 'Backup creation failed'
    })
  } finally {
    isProcessing.value.backup = false
  }
}

const runPerformanceTest = async () => {
  isProcessing.value.performance = true
  try {
    await new Promise(resolve => setTimeout(resolve, 3000))
    performanceMetrics.value.cpu = Math.floor(Math.random() * 100)
    performanceMetrics.value.memory = Math.floor(Math.random() * 100)
    addExecutionLog('Performance test completed', 'success', 'fas fa-tachometer-alt')
    notificationStore.addNotification({
      type: 'success',
      message: 'Performance test completed'
    })
  } catch (error) {
    addExecutionLog('Performance test failed', 'error', 'fas fa-tachometer-alt')
    notificationStore.addNotification({
      type: 'error',
      message: 'Performance test failed'
    })
  } finally {
    isProcessing.value.performance = false
  }
}

const runHealthCheck = async () => {
  isProcessing.value.health = true
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    const statuses = ['healthy', 'warning', 'error']
    systemHealth.value.database = statuses[Math.floor(Math.random() * 2)] // Mostly healthy
    systemHealth.value.cache = statuses[Math.floor(Math.random() * 2)]
    systemHealth.value.storage = statuses[Math.floor(Math.random() * 3)]
    systemHealth.value.api = statuses[Math.floor(Math.random() * 2)]
    addExecutionLog('System health check completed', 'success', 'fas fa-heartbeat')
    notificationStore.addNotification({
      type: 'success',
      message: 'System health check completed'
    })
  } catch (error) {
    addExecutionLog('Health check failed', 'error', 'fas fa-heartbeat')
    notificationStore.addNotification({
      type: 'error',
      message: 'Health check failed'
    })
  } finally {
    isProcessing.value.health = false
  }
}

const generateReport = async () => {
  isProcessing.value.analytics = true
  try {
    await new Promise(resolve => setTimeout(resolve, 2500))
    addExecutionLog(`${analyticsOptions.value.reportType} report generated for ${analyticsOptions.value.period}`, 'success', 'fas fa-chart-bar')
    notificationStore.addNotification({
      type: 'success',
      message: 'Report generated successfully'
    })
  } catch (error) {
    addExecutionLog('Report generation failed', 'error', 'fas fa-chart-bar')
    notificationStore.addNotification({
      type: 'error',
      message: 'Report generation failed'
    })
  } finally {
    isProcessing.value.analytics = false
  }
}

const addExecutionLog = (message, status, icon) => {
  const colors = {
    success: '#28a745',
    error: '#dc3545',
    warning: '#ffc107',
    info: '#17a2b8'
  }
  
  executionLog.value.unshift({
    id: Date.now(),
    message,
    timestamp: new Date(),
    user: 'Current User',
    status,
    icon,
    color: colors[status]
  })
  
  // Keep only last 10 entries
  if (executionLog.value.length > 10) {
    executionLog.value = executionLog.value.slice(0, 10)
  }
}

// Placeholder methods for other actions
const viewLogs = () => console.log('View logs')
const downloadLogs = () => console.log('Download logs')
const viewSecurityReport = () => console.log('View security report')
const generateApiKey = () => console.log('Generate API key')
const manageApiKeys = () => console.log('Manage API keys')
const reviewPermissions = () => console.log('Review permissions')
const manageBlacklist = () => console.log('Manage blacklist')
const importData = () => console.log('Import data')
const viewImportHistory = () => console.log('View import history')
const restoreBackup = () => console.log('Restore backup')
const viewPerformanceReport = () => console.log('View performance report')

// Utility methods
const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

const formatTime = (date) => {
  return new Date(date).toLocaleTimeString()
}

onMounted(() => {
  // Initialize tools
})
</script>

<style scoped>
.advanced-tools-panel {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.widget-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.widget-title i {
  margin-right: 0.5rem;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.widget-content {
  padding: 0;
}

.tool-categories {
  border-bottom: 1px solid #e9ecef;
}

.category-tabs {
  display: flex;
  padding: 0 1.5rem;
  overflow-x: auto;
}

.category-tab {
  padding: 1rem 1.5rem;
  border: none;
  background: none;
  color: #6c757d;
  border-bottom: 3px solid transparent;
  transition: all 0.3s ease;
  white-space: nowrap;
  position: relative;
}

.category-tab:hover {
  color: #495057;
  background: #f8f9fa;
}

.category-tab.active {
  color: #667eea;
  border-bottom-color: #667eea;
}

.category-badge {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: #dc3545;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tool-content {
  padding: 2rem 1.5rem;
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.tool-card {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
  transition: box-shadow 0.3s ease;
}

.tool-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.tool-header {
  padding: 1rem 1.5rem;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.tool-header i {
  font-size: 1.25rem;
  color: #667eea;
}

.tool-header h5 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.tool-body {
  padding: 1.5rem;
}

.tool-body p {
  color: #6c757d;
  margin-bottom: 1rem;
}

.tool-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.cache-stats,
.log-stats,
.api-key-summary,
.access-stats {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.stat,
.summary-item {
  text-align: center;
}

.stat-value,
.summary-value {
  display: block;
  font-size: 1.25rem;
  font-weight: 600;
  color: #495057;
}

.stat-label,
.summary-label {
  display: block;
  font-size: 0.875rem;
  color: #6c757d;
}

.scan-status,
.import-status,
.backup-info {
  margin-bottom: 1rem;
}

.status-item,
.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.status-label,
.info-label {
  font-weight: 500;
  color: #6c757d;
}

.status-value,
.info-value {
  color: #495057;
}

.export-options,
.analytics-options {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.performance-metrics {
  margin-bottom: 1rem;
}

.metric {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.metric-label {
  min-width: 100px;
  font-size: 0.875rem;
  color: #6c757d;
}

.metric-bar {
  flex: 1;
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.metric-fill {
  height: 100%;
  background: linear-gradient(90deg, #28a745, #ffc107, #dc3545);
  transition: width 0.3s ease;
}

.metric-value {
  min-width: 40px;
  text-align: right;
  font-weight: 600;
  color: #495057;
}

.health-indicators {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.health-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.health-status {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.health-status.healthy {
  background: #28a745;
}

.health-status.warning {
  background: #ffc107;
}

.health-status.error {
  background: #dc3545;
}

.execution-log {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e9ecef;
}

.execution-log h5 {
  margin-bottom: 1rem;
  color: #495057;
  font-weight: 600;
}

.log-container {
  max-height: 300px;
  overflow-y: auto;
}

.log-entry {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  margin-bottom: 0.5rem;
}

.log-icon {
  font-size: 1.25rem;
}

.log-content {
  flex: 1;
}

.log-message {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.log-meta {
  font-size: 0.875rem;
  color: #6c757d;
}

.log-time {
  margin-right: 1rem;
}

.status-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.success {
  background: #d1edff;
  color: #0c63e4;
}

.status-badge.error {
  background: #f8d7da;
  color: #721c24;
}

.status-badge.warning {
  background: #fff3cd;
  color: #856404;
}

@media (max-width: 768px) {
  .tools-grid {
    grid-template-columns: 1fr;
  }
  
  .category-tabs {
    padding: 0 1rem;
  }
  
  .category-tab {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
  }
  
  .tool-content {
    padding: 1.5rem 1rem;
  }
  
  .cache-stats,
  .log-stats,
  .api-key-summary,
  .access-stats,
  .health-indicators {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .export-options,
  .analytics-options {
    flex-direction: column;
  }
  
  .metric {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .metric-bar {
    width: 100%;
  }
}
</style>



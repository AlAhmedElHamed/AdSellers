<template>
  <div class="tech-support-layout">
    <!-- Header -->
    <header class="layout-header">
      <div class="header-left">
        <div class="logo-section">
          <img src="/logo.svg" alt="AdSellers" class="logo" />
          <span class="platform-name">AdSellers</span>
          <span class="role-badge">Tech Support</span>
        </div>
      </div>

      <div class="header-center">
        <!-- Support Queue Counter -->
        <div class="support-queue-counter">
          <div class="queue-item urgent">
            <i class="fas fa-exclamation-triangle"></i>
            <span class="count">{{ urgentTickets }}</span>
            <span class="label">Urgent</span>
          </div>
          <div class="queue-item high">
            <i class="fas fa-arrow-up"></i>
            <span class="count">{{ highPriorityTickets }}</span>
            <span class="label">High</span>
          </div>
          <div class="queue-item normal">
            <i class="fas fa-minus"></i>
            <span class="count">{{ normalTickets }}</span>
            <span class="label">Normal</span>
          </div>
        </div>

        <!-- System Status Indicators -->
        <div class="system-status">
          <div class="status-item" :class="systemHealth.overall">
            <i class="fas fa-heartbeat"></i>
            <span>System Health</span>
            <div class="status-indicator"></div>
          </div>
          <div class="status-item" :class="systemHealth.api">
            <i class="fas fa-plug"></i>
            <span>API Status</span>
            <div class="status-indicator"></div>
          </div>
          <div class="status-item" :class="systemHealth.database">
            <i class="fas fa-database"></i>
            <span>Database</span>
            <div class="status-indicator"></div>
          </div>
        </div>
      </div>

      <div class="header-right">
        <!-- Quick Diagnostic Tools -->
        <div class="quick-tools">
          <button class="tool-btn" @click="openDiagnosticTool('user-lookup')" title="User Lookup">
            <i class="fas fa-search"></i>
          </button>
          <button class="tool-btn" @click="openDiagnosticTool('system-check')" title="System Check">
            <i class="fas fa-stethoscope"></i>
          </button>
          <button class="tool-btn" @click="openDiagnosticTool('log-viewer')" title="Log Viewer">
            <i class="fas fa-file-alt"></i>
          </button>
        </div>

        <!-- Escalation Alerts -->
        <div class="escalation-alerts" v-if="escalationAlerts.length > 0">
          <button class="alert-btn" @click="showEscalationAlerts = !showEscalationAlerts">
            <i class="fas fa-bell"></i>
            <span class="alert-count">{{ escalationAlerts.length }}</span>
          </button>
          
          <div v-if="showEscalationAlerts" class="alerts-dropdown">
            <div class="alerts-header">
              <h4>Escalation Alerts</h4>
              <button @click="showEscalationAlerts = false">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="alerts-list">
              <div v-for="alert in escalationAlerts" :key="alert.id" class="alert-item" :class="alert.severity">
                <div class="alert-content">
                  <div class="alert-title">{{ alert.title }}</div>
                  <div class="alert-description">{{ alert.description }}</div>
                  <div class="alert-time">{{ formatTime(alert.timestamp) }}</div>
                </div>
                <button class="alert-action" @click="handleEscalation(alert)">
                  <i class="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- User Menu -->
        <div class="user-menu">
          <div class="user-info">
            <div class="user-avatar">
              <img v-if="user.avatar" :src="user.avatar" :alt="user.name" />
              <div v-else class="avatar-placeholder">{{ user.initials }}</div>
            </div>
            <div class="user-details">
              <div class="user-name">{{ user.name }}</div>
              <div class="user-role">Tech Support</div>
            </div>
          </div>
          <button class="user-menu-btn" @click="showUserMenu = !showUserMenu">
            <i class="fas fa-chevron-down"></i>
          </button>
          
          <div v-if="showUserMenu" class="user-dropdown">
            <a href="#" class="dropdown-item">
              <i class="fas fa-user"></i>
              Profile
            </a>
            <a href="#" class="dropdown-item">
              <i class="fas fa-cog"></i>
              Settings
            </a>
            <div class="dropdown-divider"></div>
            <a href="#" class="dropdown-item" @click="logout">
              <i class="fas fa-sign-out-alt"></i>
              Logout
            </a>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content Area -->
    <div class="layout-content">
      <!-- Sidebar -->
      <aside class="layout-sidebar">
        <TechSupportSidebar />
      </aside>

      <!-- Main Content -->
      <main class="main-content">
        <router-view />
      </main>
    </div>

    <!-- Diagnostic Tool Modal -->
    <div v-if="showDiagnosticModal" class="modal-overlay" @click="closeDiagnosticModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ diagnosticTool.title }}</h3>
          <button class="modal-close" @click="closeDiagnosticModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <!-- User Lookup Tool -->
          <div v-if="diagnosticTool.type === 'user-lookup'" class="diagnostic-tool">
            <div class="form-group">
              <label>Search User</label>
              <input 
                v-model="userLookup.query" 
                type="text" 
                class="form-control" 
                placeholder="Enter email, user ID, or name"
                @keyup.enter="searchUser"
              />
            </div>
            <button class="btn btn-primary" @click="searchUser">
              <i class="fas fa-search"></i>
              Search
            </button>
            
            <div v-if="userLookup.result" class="search-result">
              <div class="user-card">
                <div class="user-header">
                  <div class="user-avatar">
                    <img v-if="userLookup.result.avatar" :src="userLookup.result.avatar" :alt="userLookup.result.name" />
                    <div v-else class="avatar-placeholder">{{ userLookup.result.initials }}</div>
                  </div>
                  <div class="user-info">
                    <h4>{{ userLookup.result.name }}</h4>
                    <p>{{ userLookup.result.email }}</p>
                    <span class="status-badge" :class="userLookup.result.status">{{ userLookup.result.status }}</span>
                  </div>
                </div>
                <div class="user-details">
                  <div class="detail-item">
                    <span class="label">User ID:</span>
                    <span class="value">{{ userLookup.result.id }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Role:</span>
                    <span class="value">{{ userLookup.result.role }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Last Login:</span>
                    <span class="value">{{ formatTime(userLookup.result.lastLogin) }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Account Created:</span>
                    <span class="value">{{ formatDate(userLookup.result.createdAt) }}</span>
                  </div>
                </div>
                <div class="user-actions">
                  <button class="btn btn-sm btn-secondary">
                    <i class="fas fa-eye"></i>
                    View Profile
                  </button>
                  <button class="btn btn-sm btn-secondary">
                    <i class="fas fa-ticket-alt"></i>
                    View Tickets
                  </button>
                  <button class="btn btn-sm btn-secondary">
                    <i class="fas fa-history"></i>
                    Activity Log
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- System Check Tool -->
          <div v-if="diagnosticTool.type === 'system-check'" class="diagnostic-tool">
            <div class="system-checks">
              <div v-for="check in systemChecks" :key="check.name" class="check-item" :class="check.status">
                <div class="check-info">
                  <i :class="getCheckIcon(check.status)"></i>
                  <span class="check-name">{{ check.name }}</span>
                </div>
                <div class="check-status">
                  <span class="status-text">{{ check.statusText }}</span>
                  <span class="check-time">{{ check.responseTime }}ms</span>
                </div>
              </div>
            </div>
            <button class="btn btn-primary" @click="runSystemCheck">
              <i class="fas fa-sync-alt"></i>
              Run Check
            </button>
          </div>

          <!-- Log Viewer Tool -->
          <div v-if="diagnosticTool.type === 'log-viewer'" class="diagnostic-tool">
            <div class="log-filters">
              <select v-model="logViewer.level" class="form-control">
                <option value="all">All Levels</option>
                <option value="error">Error</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
                <option value="debug">Debug</option>
              </select>
              <input 
                v-model="logViewer.search" 
                type="text" 
                class="form-control" 
                placeholder="Search logs..."
              />
              <button class="btn btn-secondary" @click="refreshLogs">
                <i class="fas fa-sync-alt"></i>
              </button>
            </div>
            <div class="log-entries">
              <div v-for="log in filteredLogs" :key="log.id" class="log-entry" :class="log.level">
                <div class="log-timestamp">{{ formatTime(log.timestamp) }}</div>
                <div class="log-level">{{ log.level.toUpperCase() }}</div>
                <div class="log-message">{{ log.message }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import TechSupportSidebar from '@/components/navigation/TechSupportSidebar.vue'
import { useNotificationStore } from '@/stores/notifications'

const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive data
const showEscalationAlerts = ref(false)
const showUserMenu = ref(false)
const showDiagnosticModal = ref(false)

// Support queue data
const urgentTickets = ref(3)
const highPriorityTickets = ref(12)
const normalTickets = ref(45)

// System health status
const systemHealth = ref({
  overall: 'healthy',
  api: 'healthy',
  database: 'warning'
})

// User data
const user = ref({
  name: 'Sarah Johnson',
  initials: 'SJ',
  avatar: null,
  role: 'Tech Support'
})

// Escalation alerts
const escalationAlerts = ref([
  {
    id: 1,
    title: 'Critical System Issue',
    description: 'Database connection timeout affecting multiple users',
    severity: 'critical',
    timestamp: new Date(Date.now() - 300000) // 5 minutes ago
  },
  {
    id: 2,
    title: 'High Priority Ticket',
    description: 'VIP client experiencing campaign delivery issues',
    severity: 'high',
    timestamp: new Date(Date.now() - 600000) // 10 minutes ago
  }
])

// Diagnostic tools
const diagnosticTool = ref({
  type: null,
  title: ''
})

const userLookup = ref({
  query: '',
  result: null
})

const systemChecks = ref([
  { name: 'API Gateway', status: 'healthy', statusText: 'Operational', responseTime: 45 },
  { name: 'Database', status: 'warning', statusText: 'Slow Response', responseTime: 1200 },
  { name: 'Cache Server', status: 'healthy', statusText: 'Operational', responseTime: 12 },
  { name: 'File Storage', status: 'healthy', statusText: 'Operational', responseTime: 89 },
  { name: 'Email Service', status: 'error', statusText: 'Connection Failed', responseTime: 0 }
])

const logViewer = ref({
  level: 'all',
  search: '',
  logs: [
    { id: 1, timestamp: new Date(), level: 'error', message: 'Database connection timeout in user authentication' },
    { id: 2, timestamp: new Date(Date.now() - 60000), level: 'warning', message: 'High memory usage detected on server node-02' },
    { id: 3, timestamp: new Date(Date.now() - 120000), level: 'info', message: 'User login successful for user@example.com' },
    { id: 4, timestamp: new Date(Date.now() - 180000), level: 'debug', message: 'Cache invalidation completed for campaign data' }
  ]
})

// Computed properties
const filteredLogs = computed(() => {
  let logs = logViewer.value.logs
  
  if (logViewer.value.level !== 'all') {
    logs = logs.filter(log => log.level === logViewer.value.level)
  }
  
  if (logViewer.value.search) {
    logs = logs.filter(log => 
      log.message.toLowerCase().includes(logViewer.value.search.toLowerCase())
    )
  }
  
  return logs
})

// Methods
const openDiagnosticTool = (type) => {
  const tools = {
    'user-lookup': 'User Lookup',
    'system-check': 'System Health Check',
    'log-viewer': 'System Log Viewer'
  }
  
  diagnosticTool.value = {
    type,
    title: tools[type]
  }
  showDiagnosticModal.value = true
}

const closeDiagnosticModal = () => {
  showDiagnosticModal.value = false
  diagnosticTool.value = { type: null, title: '' }
  userLookup.value = { query: '', result: null }
}

const searchUser = async () => {
  if (!userLookup.value.query.trim()) return
  
  // Mock user search result
  userLookup.value.result = {
    id: 'USR-12345',
    name: 'John Doe',
    email: 'john.doe@example.com',
    initials: 'JD',
    avatar: null,
    status: 'active',
    role: 'Media Buyer',
    lastLogin: new Date(Date.now() - 3600000), // 1 hour ago
    createdAt: new Date(Date.now() - 86400000 * 30) // 30 days ago
  }
}

const runSystemCheck = async () => {
  // Mock system check
  systemChecks.value.forEach(check => {
    check.status = Math.random() > 0.3 ? 'healthy' : (Math.random() > 0.5 ? 'warning' : 'error')
    check.responseTime = Math.floor(Math.random() * 1000) + 10
    check.statusText = check.status === 'healthy' ? 'Operational' : 
                      check.status === 'warning' ? 'Slow Response' : 'Connection Failed'
  })
}

const refreshLogs = () => {
  // Mock log refresh
  const newLog = {
    id: Date.now(),
    timestamp: new Date(),
    level: ['info', 'warning', 'error', 'debug'][Math.floor(Math.random() * 4)],
    message: 'New log entry generated at ' + new Date().toLocaleTimeString()
  }
  logViewer.value.logs.unshift(newLog)
}

const getCheckIcon = (status) => {
  return {
    'fas fa-check-circle': status === 'healthy',
    'fas fa-exclamation-triangle': status === 'warning',
    'fas fa-times-circle': status === 'error'
  }
}

const handleEscalation = (alert) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Escalation Handled',
    message: `Alert "${alert.title}" has been escalated to senior support.`
  })
  
  // Remove alert from list
  const index = escalationAlerts.value.findIndex(a => a.id === alert.id)
  if (index > -1) {
    escalationAlerts.value.splice(index, 1)
  }
}

const formatTime = (date) => {
  return new Date(date).toLocaleTimeString()
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

const logout = () => {
  router.push('/auth/login')
}

// Lifecycle
onMounted(() => {
  // Initialize any required data
})
</script>

<style scoped>
.tech-support-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8fafc;
}

/* Header Styles */
.layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 70px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  width: 32px;
  height: 32px;
}

.platform-name {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
}

.role-badge {
  padding: 4px 12px;
  background: #dbeafe;
  color: #1e40af;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.header-center {
  display: flex;
  align-items: center;
  gap: 32px;
}

/* Support Queue Counter */
.support-queue-counter {
  display: flex;
  gap: 20px;
  padding: 8px 16px;
  background: #f9fafb;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.queue-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 60px;
}

.queue-item i {
  font-size: 16px;
}

.queue-item.urgent {
  color: #dc2626;
}

.queue-item.high {
  color: #f59e0b;
}

.queue-item.normal {
  color: #10b981;
}

.queue-item .count {
  font-size: 18px;
  font-weight: 700;
}

.queue-item .label {
  font-size: 11px;
  text-transform: uppercase;
  font-weight: 500;
  color: #6b7280;
}

/* System Status */
.system-status {
  display: flex;
  gap: 16px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  background: white;
  border: 1px solid #e5e7eb;
  position: relative;
}

.status-item i {
  font-size: 14px;
  color: #6b7280;
}

.status-item span {
  font-size: 12px;
  font-weight: 500;
  color: #374151;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  position: absolute;
  top: 6px;
  right: 6px;
}

.status-item.healthy .status-indicator {
  background: #10b981;
}

.status-item.warning .status-indicator {
  background: #f59e0b;
}

.status-item.error .status-indicator {
  background: #dc2626;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* Quick Tools */
.quick-tools {
  display: flex;
  gap: 8px;
}

.tool-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tool-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

/* Escalation Alerts */
.escalation-alerts {
  position: relative;
}

.alert-btn {
  position: relative;
  width: 36px;
  height: 36px;
  border: none;
  background: #fef3c7;
  color: #f59e0b;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.alert-btn:hover {
  background: #fde68a;
}

.alert-count {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #dc2626;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 10px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.alerts-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  width: 350px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  border: 1px solid #e5e7eb;
  z-index: 1000;
}

.alerts-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
}

.alerts-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
}

.alerts-header button {
  border: none;
  background: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
}

.alerts-header button:hover {
  background: #f3f4f6;
}

.alerts-list {
  max-height: 300px;
  overflow-y: auto;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #f3f4f6;
  transition: background 0.2s;
}

.alert-item:hover {
  background: #f9fafb;
}

.alert-item:last-child {
  border-bottom: none;
}

.alert-content {
  flex: 1;
}

.alert-title {
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
}

.alert-description {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 4px;
}

.alert-time {
  font-size: 12px;
  color: #9ca3af;
}

.alert-action {
  width: 32px;
  height: 32px;
  border: none;
  background: #3b82f6;
  color: white;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.alert-action:hover {
  background: #2563eb;
}

.alert-item.critical {
  border-left: 4px solid #dc2626;
}

.alert-item.high {
  border-left: 4px solid #f59e0b;
}

/* User Menu */
.user-menu {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s;
}

.user-menu:hover {
  background: #f3f4f6;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 36px;
  height: 36px;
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
  font-weight: 600;
  color: #111827;
  font-size: 14px;
}

.user-role {
  font-size: 12px;
  color: #6b7280;
}

.user-menu-btn {
  border: none;
  background: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.user-menu-btn:hover {
  background: #e5e7eb;
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  width: 200px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  border: 1px solid #e5e7eb;
  z-index: 1000;
  overflow: hidden;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #374151;
  text-decoration: none;
  transition: background 0.2s;
}

.dropdown-item:hover {
  background: #f3f4f6;
}

.dropdown-item i {
  width: 16px;
  color: #6b7280;
}

.dropdown-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 4px 0;
}

/* Layout Content */
.layout-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.layout-sidebar {
  width: 280px;
  background: white;
  border-right: 1px solid #e5e7eb;
  overflow-y: auto;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  background: #f8fafc;
}

/* Modal Styles */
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
  z-index: 2000;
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

/* Diagnostic Tools */
.diagnostic-tool {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 500;
  color: #374151;
}

.form-control {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.form-control:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background: #2563eb;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

/* User Search Result */
.search-result {
  margin-top: 20px;
}

.user-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.user-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.user-header .user-avatar {
  width: 48px;
  height: 48px;
}

.user-header .user-info h4 {
  margin: 0 0 4px 0;
  font-size: 18px;
  color: #111827;
}

.user-header .user-info p {
  margin: 0 0 8px 0;
  color: #6b7280;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.active {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.inactive {
  background: #fee2e2;
  color: #991b1b;
}

.user-details {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
}

.detail-item .label {
  font-weight: 500;
  color: #6b7280;
}

.detail-item .value {
  color: #111827;
}

.user-actions {
  display: flex;
  gap: 8px;
  padding: 20px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}

/* System Checks */
.system-checks {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.check-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
}

.check-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.check-info i {
  font-size: 16px;
}

.check-item.healthy .check-info i {
  color: #10b981;
}

.check-item.warning .check-info i {
  color: #f59e0b;
}

.check-item.error .check-info i {
  color: #dc2626;
}

.check-name {
  font-weight: 500;
  color: #111827;
}

.check-status {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.status-text {
  font-size: 14px;
  font-weight: 500;
}

.check-item.healthy .status-text {
  color: #10b981;
}

.check-item.warning .status-text {
  color: #f59e0b;
}

.check-item.error .status-text {
  color: #dc2626;
}

.check-time {
  font-size: 12px;
  color: #6b7280;
}

/* Log Viewer */
.log-filters {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.log-filters .form-control {
  flex: 1;
}

.log-entries {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #1f2937;
  color: #f9fafb;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 12px;
}

.log-entry {
  display: flex;
  gap: 12px;
  padding: 8px 12px;
  border-bottom: 1px solid #374151;
}

.log-entry:last-child {
  border-bottom: none;
}

.log-timestamp {
  color: #9ca3af;
  white-space: nowrap;
  min-width: 80px;
}

.log-level {
  font-weight: 600;
  min-width: 60px;
}

.log-entry.error .log-level {
  color: #fca5a5;
}

.log-entry.warning .log-level {
  color: #fcd34d;
}

.log-entry.info .log-level {
  color: #93c5fd;
}

.log-entry.debug .log-level {
  color: #a7f3d0;
}

.log-message {
  flex: 1;
  word-break: break-word;
}

/* Responsive Design */
@media (max-width: 768px) {
  .layout-header {
    padding: 0 16px;
    height: 60px;
  }
  
  .header-center {
    display: none;
  }
  
  .layout-sidebar {
    width: 100%;
    position: absolute;
    top: 60px;
    left: 0;
    height: calc(100vh - 60px);
    z-index: 50;
    transform: translateX(-100%);
    transition: transform 0.3s;
  }
  
  .layout-sidebar.open {
    transform: translateX(0);
  }
  
  .main-content {
    width: 100%;
  }
  
  .modal-content {
    margin: 10px;
    max-height: calc(100vh - 20px);
  }
  
  .alerts-dropdown {
    width: 300px;
    right: -50px;
  }
  
  .user-dropdown {
    right: -50px;
  }
}
</style>



<template>
  <div class="super-admin-layout" data-testid="super-admin-layout">
    <!-- Header -->
    <header class="super-admin-header" data-testid="layout-header">
      <div class="header-left">
        <button @click="toggleSidebar" class="sidebar-toggle" data-testid="sidebar-toggle">
          <Icon name="menu" />
        </button>
        <div class="logo">
          <Icon name="shield-check" class="logo-icon" />
          <span class="logo-text">AdSellers Super Admin</span>
        </div>
      </div>

      <div class="header-center">
        <!-- Global Search -->
        <div class="global-search">
          <Icon name="search" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Global search..."
            class="search-input"
            @keyup.enter="performGlobalSearch"
          />
          <div v-if="searchResults.length > 0" class="search-results">
            <div
              v-for="result in searchResults"
              :key="result.id"
              class="search-result-item"
              @click="navigateToResult(result)"
            >
              <Icon :name="result.icon" class="result-icon" />
              <div class="result-content">
                <span class="result-title">{{ result.title }}</span>
                <span class="result-type">{{ result.type }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="header-right">
        <!-- System Health Indicator -->
        <div class="system-health" :class="systemHealth.status">
          <Icon :name="systemHealth.icon" class="health-icon" />
          <span class="health-text">{{ systemHealth.text }}</span>
          <div class="health-tooltip">
            <div class="health-details">
              <div class="health-metric">
                <span>CPU:</span>
                <span>{{ systemHealth.cpu }}%</span>
              </div>
              <div class="health-metric">
                <span>Memory:</span>
                <span>{{ systemHealth.memory }}%</span>
              </div>
              <div class="health-metric">
                <span>Database:</span>
                <span class="status-indicator" :class="systemHealth.database"></span>
              </div>
            </div>
          </div>
        </div>

        <!-- Notification Center -->
        <div class="notification-center">
          <button @click="toggleNotifications" class="notification-btn">
            <Icon name="bell" />
            <span v-if="unreadNotifications > 0" class="notification-badge">
              {{ unreadNotifications }}
            </span>
          </button>
          <div v-if="showNotifications" class="notification-panel">
            <div class="notification-header">
              <h3>System Alerts</h3>
              <button @click="markAllAsRead" class="mark-all-read">
                Mark all as read
              </button>
            </div>
            <div class="notification-list">
              <div
                v-for="notification in notifications"
                :key="notification.id"
                class="notification-item"
                :class="{ unread: !notification.read }"
              >
                <Icon :name="notification.icon" class="notification-icon" :class="notification.type" />
                <div class="notification-content">
                  <p class="notification-title">{{ notification.title }}</p>
                  <p class="notification-message">{{ notification.message }}</p>
                  <span class="notification-time">{{ formatTime(notification.timestamp) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Emergency Controls -->
        <div class="emergency-controls">
          <button @click="showEmergencyPanel = true" class="emergency-btn">
            <Icon name="alert-triangle" />
            Emergency
          </button>
        </div>

        <!-- User Menu -->
        <div class="user-menu">
          <button @click="toggleUserMenu" class="user-btn">
            <img :src="user.avatar" :alt="user.name" class="user-avatar" />
            <span class="user-name">{{ user.name }}</span>
            <Icon name="chevron-down" class="dropdown-icon" />
          </button>
          <div v-if="showUserMenu" class="user-dropdown">
            <a href="#" class="dropdown-item">
              <Icon name="user" />
              Profile
            </a>
            <a href="#" class="dropdown-item">
              <Icon name="settings" />
              Settings
            </a>
            <hr class="dropdown-divider" />
            <a href="#" class="dropdown-item" @click="logout">
              <Icon name="log-out" />
              Logout
            </a>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content Area -->
    <div class="main-content">
      <!-- Sidebar -->
      <SuperAdminSidebar
        :is-collapsed="sidebarCollapsed"
        @toggle="toggleSidebar"
        data-testid="layout-sidebar"
      />

      <!-- Page Content -->
      <main class="page-content" :class="{ 'sidebar-collapsed': sidebarCollapsed }" data-testid="layout-content">
        <router-view />
      </main>
    </div>

    <!-- Emergency Panel Modal -->
    <div v-if="showEmergencyPanel" class="emergency-modal-overlay" @click="showEmergencyPanel = false">
      <div class="emergency-modal" @click.stop>
        <div class="emergency-header">
          <h2>Emergency Controls</h2>
          <button @click="showEmergencyPanel = false" class="close-btn">
            <Icon name="x" />
          </button>
        </div>
        <div class="emergency-actions">
          <button @click="enableMaintenanceMode" class="emergency-action maintenance">
            <Icon name="wrench" />
            Enable Maintenance Mode
          </button>
          <button @click="emergencyShutdown" class="emergency-action shutdown">
            <Icon name="power" />
            Emergency Shutdown
          </button>
          <button @click="resetAllSessions" class="emergency-action reset">
            <Icon name="refresh-cw" />
            Reset All Sessions
          </button>
          <button @click="lockAllAccounts" class="emergency-action lock">
            <Icon name="lock" />
            Lock All Accounts
          </button>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <footer class="layout-footer" data-testid="layout-footer">
      <div class="footer-content">
        <div class="footer-left">
          <span>&copy; 2024 AdSellers. All rights reserved.</span>
        </div>
        <div class="footer-center">
          <span class="system-status">
            System Status: 
            <span :class="systemHealth.status">{{ systemHealth.text }}</span>
          </span>
        </div>
        <div class="footer-right">
          <span>Version 1.0.0</span>
          <span class="separator">|</span>
          <a href="/docs" target="_blank">Documentation</a>
          <span class="separator">|</span>
          <a href="/support" target="_blank">Support</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from "@/stores/notifications";
import SuperAdminSidebar from '@/components/navigation/SuperAdminSidebar.vue'
import Icon from '@/components/ui/Icon.vue'

const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive data
const sidebarCollapsed = ref(false)
const searchQuery = ref('')
const searchResults = ref([])
const showNotifications = ref(false)
const showUserMenu = ref(false)
const showEmergencyPanel = ref(false)

// System health data
const systemHealth = ref({
  status: 'healthy',
  icon: 'check-circle',
  text: 'All Systems Operational',
  cpu: 45,
  memory: 62,
  database: 'healthy'
})

// User data
const user = ref({
  name: 'Super Admin',
  avatar: '/avatars/super-admin.jpg'
})

// Notifications
const notifications = ref([
  {
    id: 1,
    type: 'warning',
    icon: 'alert-triangle',
    title: 'High CPU Usage',
    message: 'Server CPU usage is above 80%',
    timestamp: new Date(Date.now() - 300000),
    read: false
  },
  {
    id: 2,
    type: 'info',
    icon: 'info',
    title: 'System Update Available',
    message: 'New security patches are ready for installation',
    timestamp: new Date(Date.now() - 600000),
    read: false
  },
  {
    id: 3,
    type: 'success',
    icon: 'check-circle',
    title: 'Backup Completed',
    message: 'Daily system backup completed successfully',
    timestamp: new Date(Date.now() - 3600000),
    read: true
  }
])

// Computed properties
const unreadNotifications = computed(() => {
  return notifications.value.filter(n => !n.read).length
})

// Methods
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  showUserMenu.value = false
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
  showNotifications.value = false
}

const performGlobalSearch = () => {
  if (!searchQuery.value.trim()) return
  
  // Mock search results
  searchResults.value = [
    {
      id: 1,
      title: `User: ${searchQuery.value}`,
      type: 'User',
      icon: 'user',
      route: '/super-admin/users'
    },
    {
      id: 2,
      title: `System: ${searchQuery.value}`,
      type: 'System',
      icon: 'server',
      route: '/super-admin/system'
    }
  ]
}

const navigateToResult = (result: any) => {
  router.push(result.route)
  searchResults.value = []
  searchQuery.value = ''
}

const markAllAsRead = () => {
  notifications.value.forEach(n => n.read = true)
}

const formatTime = (timestamp: Date) => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  const minutes = Math.floor(diff / 60000)
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`
  return `${Math.floor(minutes / 1440)}d ago`
}

const enableMaintenanceMode = () => {
  notificationStore.addNotification({
    type: 'warning',
    title: 'Maintenance Mode Enabled',
    message: 'System is now in maintenance mode'
  })
  showEmergencyPanel.value = false
}

const emergencyShutdown = () => {
  if (confirm('Are you sure you want to perform an emergency shutdown?')) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Emergency Shutdown Initiated',
      message: 'System shutdown in progress'
    })
    showEmergencyPanel.value = false
  }
}

const resetAllSessions = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Sessions Reset',
    message: 'All user sessions have been reset'
  })
  showEmergencyPanel.value = false
}

const lockAllAccounts = () => {
  if (confirm('Are you sure you want to lock all user accounts?')) {
    notificationStore.addNotification({
      type: 'warning',
      title: 'Accounts Locked',
      message: 'All user accounts have been locked'
    })
    showEmergencyPanel.value = false
  }
}

const logout = () => {
  router.push('/auth/login')
}

// Lifecycle
const updateSystemHealth = () => {
  // Mock system health updates
  const statuses = ['healthy', 'warning', 'critical']
  const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]
  
  systemHealth.value = {
    status: randomStatus,
    icon: randomStatus === 'healthy' ? 'check-circle' : randomStatus === 'warning' ? 'alert-triangle' : 'alert-circle',
    text: randomStatus === 'healthy' ? 'All Systems Operational' : randomStatus === 'warning' ? 'System Warning' : 'Critical Issues',
    cpu: Math.floor(Math.random() * 100),
    memory: Math.floor(Math.random() * 100),
    database: statuses[Math.floor(Math.random() * statuses.length)]
  }
}

let healthInterval: NodeJS.Timeout

onMounted(() => {
  // Update system health every 30 seconds
  healthInterval = setInterval(updateSystemHealth, 30000)
  
  // Close dropdowns when clicking outside
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement
    if (!target.closest('.notification-center')) {
      showNotifications.value = false
    }
    if (!target.closest('.user-menu')) {
      showUserMenu.value = false
    }
  })
})

onUnmounted(() => {
  if (healthInterval) {
    clearInterval(healthInterval)
  }
})
</script>

<style scoped>
.super-admin-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f8fafc;
}

/* Header Styles */
.super-admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
  border-bottom: 1px solid #334155;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 1000;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sidebar-toggle {
  background: none;
  border: none;
  color: #e2e8f0;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s;
}

.sidebar-toggle:hover {
  background: rgba(255, 255, 255, 0.1);
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #e2e8f0;
}

.logo-icon {
  width: 24px;
  height: 24px;
  color: #f59e0b;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
}

.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
  max-width: 600px;
  margin: 0 auto;
}

.global-search {
  position: relative;
  width: 100%;
  max-width: 400px;
}

.search-input {
  width: 100%;
  padding: 8px 12px 8px 40px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: #e2e8f0;
  font-size: 14px;
  transition: all 0.2s;
}

.search-input::placeholder {
  color: #94a3b8;
}

.search-input:focus {
  outline: none;
  background: rgba(255, 255, 255, 0.15);
  border-color: #3b82f6;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: #94a3b8;
}

.search-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  margin-top: 4px;
}

.search-result-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  cursor: pointer;
  transition: background 0.2s;
}

.search-result-item:hover {
  background: #f8fafc;
}

.result-icon {
  width: 16px;
  height: 16px;
  color: #64748b;
}

.result-content {
  flex: 1;
}

.result-title {
  display: block;
  font-weight: 500;
  color: #1e293b;
}

.result-type {
  display: block;
  font-size: 12px;
  color: #64748b;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* System Health */
.system-health {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.system-health.healthy {
  background: rgba(34, 197, 94, 0.1);
  color: #22c55e;
}

.system-health.warning {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.system-health.critical {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.health-icon {
  width: 16px;
  height: 16px;
}

.health-tooltip {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  opacity: 0;
  visibility: hidden;
  transition: all 0.2s;
  z-index: 1000;
  margin-top: 4px;
  min-width: 200px;
}

.system-health:hover .health-tooltip {
  opacity: 1;
  visibility: visible;
}

.health-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.health-metric {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #1e293b;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-indicator.healthy {
  background: #22c55e;
}

.status-indicator.warning {
  background: #f59e0b;
}

.status-indicator.critical {
  background: #ef4444;
}

/* Notification Center */
.notification-center {
  position: relative;
}

.notification-btn {
  position: relative;
  background: none;
  border: none;
  color: #e2e8f0;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s;
}

.notification-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.notification-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background: #ef4444;
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
}

.notification-panel {
  position: absolute;
  top: 100%;
  right: 0;
  width: 320px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  margin-top: 4px;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e2e8f0;
}

.notification-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.mark-all-read {
  background: none;
  border: none;
  color: #3b82f6;
  cursor: pointer;
  font-size: 14px;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s;
}

.mark-all-read:hover {
  background: #eff6ff;
}

.notification-list {
  max-height: 300px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.2s;
}

.notification-item:hover {
  background: #f8fafc;
}

.notification-item.unread {
  background: #eff6ff;
}

.notification-icon {
  width: 20px;
  height: 20px;
  margin-top: 2px;
}

.notification-icon.warning {
  color: #f59e0b;
}

.notification-icon.info {
  color: #3b82f6;
}

.notification-icon.success {
  color: #22c55e;
}

.notification-content {
  flex: 1;
}

.notification-title {
  margin: 0 0 4px 0;
  font-weight: 500;
  color: #1e293b;
  font-size: 14px;
}

.notification-message {
  margin: 0 0 4px 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.4;
}

.notification-time {
  font-size: 12px;
  color: #94a3b8;
}

/* Emergency Controls */
.emergency-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #ef4444;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}

.emergency-btn:hover {
  background: rgba(239, 68, 68, 0.2);
}

/* User Menu */
.user-menu {
  position: relative;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: #e2e8f0;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 6px;
  transition: all 0.2s;
}

.user-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
}

.dropdown-icon {
  width: 16px;
  height: 16px;
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  margin-top: 4px;
  min-width: 160px;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  color: #1e293b;
  text-decoration: none;
  font-size: 14px;
  transition: background 0.2s;
}

.dropdown-item:hover {
  background: #f8fafc;
}

.dropdown-divider {
  margin: 0;
  border: none;
  border-top: 1px solid #e2e8f0;
}

/* Main Content */
.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.page-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  transition: margin-left 0.3s ease;
}

.page-content.sidebar-collapsed {
  margin-left: 0;
}

/* Emergency Modal */
.emergency-modal-overlay {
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
}

.emergency-modal {
  background: white;
  border-radius: 12px;
  padding: 24px;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.emergency-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.emergency-header h2 {
  margin: 0;
  color: #1e293b;
  font-size: 20px;
}

.close-btn {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f1f5f9;
}

.emergency-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.emergency-action {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border: 1px solid;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
}

.emergency-action.maintenance {
  background: rgba(245, 158, 11, 0.1);
  border-color: #f59e0b;
  color: #f59e0b;
}

.emergency-action.maintenance:hover {
  background: rgba(245, 158, 11, 0.2);
}

.emergency-action.shutdown {
  background: rgba(239, 68, 68, 0.1);
  border-color: #ef4444;
  color: #ef4444;
}

.emergency-action.shutdown:hover {
  background: rgba(239, 68, 68, 0.2);
}

.emergency-action.reset {
  background: rgba(59, 130, 246, 0.1);
  border-color: #3b82f6;
  color: #3b82f6;
}

.emergency-action.reset:hover {
  background: rgba(59, 130, 246, 0.2);
}

.emergency-action.lock {
  background: rgba(168, 85, 247, 0.1);
  border-color: #a855f7;
  color: #a855f7;
}

.emergency-action.lock:hover {
  background: rgba(168, 85, 247, 0.2);
}

/* Responsive Design */
@media (max-width: 768px) {
  .super-admin-header {
    padding: 0 16px;
  }
  
  .header-center {
    display: none;
  }
  
  .user-name {
    display: none;
  }
  
  .emergency-actions {
    grid-template-columns: 1fr;
  }
  
  .page-content {
    padding: 16px;
  }
}
</style>



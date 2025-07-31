<template>
  <div class="admin-layout">
    <!-- Admin Sidebar -->
    <AdminSidebar 
      :collapsed="sidebarCollapsed" 
      @toggle="toggleSidebar"
      @navigate="handleNavigation"
    />
    
    <!-- Main Content Area -->
    <div class="main-content" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <!-- Admin Header -->
      <header class="admin-header">
        <div class="header-left">
          <button @click="toggleSidebar" class="sidebar-toggle">
            <i class="fas fa-bars"></i>
          </button>
          
          <!-- Platform Health Indicators -->
          <div class="health-indicators">
            <div class="health-item" :class="platformHealth.system.status">
              <i class="fas fa-server"></i>
              <span class="health-label">System</span>
              <span class="health-value">{{ platformHealth.system.value }}%</span>
            </div>
            <div class="health-item" :class="platformHealth.database.status">
              <i class="fas fa-database"></i>
              <span class="health-label">Database</span>
              <span class="health-value">{{ platformHealth.database.value }}ms</span>
            </div>
            <div class="health-item" :class="platformHealth.api.status">
              <i class="fas fa-cloud"></i>
              <span class="health-label">API</span>
              <span class="health-value">{{ platformHealth.api.value }}%</span>
            </div>
          </div>
        </div>
        
        <div class="header-center">
          <!-- User Management Quick Actions -->
          <div class="quick-actions">
            <button @click="showUserCreationModal = true" class="quick-action-btn" title="Create User">
              <i class="fas fa-user-plus"></i>
              <span>Add User</span>
            </button>
            <button @click="showBulkActionsModal = true" class="quick-action-btn" title="Bulk Actions">
              <i class="fas fa-users-cog"></i>
              <span>Bulk Actions</span>
            </button>
            <button @click="showReportsModal = true" class="quick-action-btn" title="Generate Report">
              <i class="fas fa-chart-bar"></i>
              <span>Reports</span>
            </button>
          </div>
        </div>
        
        <div class="header-right">
          <!-- Admin Notifications -->
          <div class="admin-notifications">
            <div class="notification-item" @click="showNotifications = !showNotifications">
              <i class="fas fa-bell"></i>
              <span v-if="unreadNotifications > 0" class="notification-badge">{{ unreadNotifications }}</span>
            </div>
            
            <!-- Notifications Dropdown -->
            <div v-if="showNotifications" class="notifications-dropdown">
              <div class="notifications-header">
                <h4>Admin Notifications</h4>
                <button @click="markAllAsRead" class="mark-all-read">
                  Mark all as read
                </button>
              </div>
              <div class="notifications-list">
                <div v-for="notification in adminNotifications" :key="notification.id" 
                     class="notification-item" :class="{ 'unread': !notification.read }">
                  <div class="notification-icon" :class="notification.type">
                    <i :class="getNotificationIcon(notification.type)"></i>
                  </div>
                  <div class="notification-content">
                    <div class="notification-title">{{ notification.title }}</div>
                    <div class="notification-message">{{ notification.message }}</div>
                    <div class="notification-time">{{ formatTime(notification.timestamp) }}</div>
                  </div>
                  <button @click="dismissNotification(notification.id)" class="dismiss-btn">
                    <i class="fas fa-times"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- User Profile -->
          <div class="user-profile" @click="showUserMenu = !showUserMenu">
            <img :src="currentUser.avatar" :alt="currentUser.name" class="user-avatar">
            <div class="user-info">
              <div class="user-name">{{ currentUser.name }}</div>
              <div class="user-role">{{ currentUser.role }}</div>
            </div>
            <i class="fas fa-chevron-down"></i>
            
            <!-- User Menu Dropdown -->
            <div v-if="showUserMenu" class="user-menu-dropdown">
              <a href="#" @click="viewProfile" class="menu-item">
                <i class="fas fa-user"></i>
                Profile
              </a>
              <a href="#" @click="openSettings" class="menu-item">
                <i class="fas fa-cog"></i>
                Settings
              </a>
              <a href="#" @click="viewActivity" class="menu-item">
                <i class="fas fa-history"></i>
                Activity Log
              </a>
              <div class="menu-divider"></div>
              <a href="#" @click="logout" class="menu-item logout">
                <i class="fas fa-sign-out-alt"></i>
                Logout
              </a>
            </div>
          </div>
        </div>
      </header>
      
      <!-- Page Content -->
      <main class="page-content">
        <router-view />
      </main>
      
      <!-- Admin Footer -->
      <footer class="admin-footer">
        <div class="footer-left">
          <span class="platform-info">AdSellers Admin Panel v2.1.0</span>
          <span class="last-updated">Last updated: {{ lastSystemUpdate }}</span>
        </div>
        <div class="footer-right">
          <span class="active-users">{{ activeUsers }} active users</span>
          <span class="system-load">Load: {{ systemLoad }}%</span>
        </div>
      </footer>
    </div>
    
    <!-- Quick Action Modals -->
    
    <!-- User Creation Modal -->
    <div v-if="showUserCreationModal" class="modal-overlay" @click="showUserCreationModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Create New User</h3>
          <button @click="showUserCreationModal = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createUser">
            <div class="form-row">
              <div class="form-group">
                <label>First Name</label>
                <input v-model="newUser.firstName" type="text" class="form-control" required>
              </div>
              <div class="form-group">
                <label>Last Name</label>
                <input v-model="newUser.lastName" type="text" class="form-control" required>
              </div>
            </div>
            <div class="form-group">
              <label>Email Address</label>
              <input v-model="newUser.email" type="email" class="form-control" required>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Role</label>
                <select v-model="newUser.role" class="form-control" required>
                  <option value="">Select Role</option>
                  <option value="agency">Agency</option>
                  <option value="media_buyer">Media Buyer</option>
                  <option value="tech_support">Tech Support</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div class="form-group">
                <label>Department</label>
                <select v-model="newUser.department" class="form-control">
                  <option value="">Select Department</option>
                  <option value="marketing">Marketing</option>
                  <option value="sales">Sales</option>
                  <option value="support">Support</option>
                  <option value="operations">Operations</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>
                <input v-model="newUser.sendWelcomeEmail" type="checkbox">
                Send welcome email with login instructions
              </label>
            </div>
            <div class="modal-actions">
              <button type="button" @click="showUserCreationModal = false" class="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" class="btn btn-primary">
                Create User
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    
    <!-- Bulk Actions Modal -->
    <div v-if="showBulkActionsModal" class="modal-overlay" @click="showBulkActionsModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Bulk User Actions</h3>
          <button @click="showBulkActionsModal = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="bulk-actions-grid">
            <button @click="performBulkAction('activate')" class="bulk-action-item">
              <i class="fas fa-user-check"></i>
              <span>Activate Users</span>
              <small>Enable selected user accounts</small>
            </button>
            <button @click="performBulkAction('deactivate')" class="bulk-action-item">
              <i class="fas fa-user-times"></i>
              <span>Deactivate Users</span>
              <small>Disable selected user accounts</small>
            </button>
            <button @click="performBulkAction('reset_password')" class="bulk-action-item">
              <i class="fas fa-key"></i>
              <span>Reset Passwords</span>
              <small>Send password reset emails</small>
            </button>
            <button @click="performBulkAction('change_role')" class="bulk-action-item">
              <i class="fas fa-user-cog"></i>
              <span>Change Roles</span>
              <small>Update user permissions</small>
            </button>
            <button @click="performBulkAction('export')" class="bulk-action-item">
              <i class="fas fa-download"></i>
              <span>Export Data</span>
              <small>Download user information</small>
            </button>
            <button @click="performBulkAction('send_email')" class="bulk-action-item">
              <i class="fas fa-envelope"></i>
              <span>Send Email</span>
              <small>Compose message to users</small>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Reports Modal -->
    <div v-if="showReportsModal" class="modal-overlay" @click="showReportsModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Generate Reports</h3>
          <button @click="showReportsModal = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="reports-grid">
            <button @click="generateReport('user_activity')" class="report-item">
              <i class="fas fa-users"></i>
              <span>User Activity Report</span>
              <small>Login patterns and usage statistics</small>
            </button>
            <button @click="generateReport('system_performance')" class="report-item">
              <i class="fas fa-chart-line"></i>
              <span>System Performance</span>
              <small>Platform health and metrics</small>
            </button>
            <button @click="generateReport('security_audit')" class="report-item">
              <i class="fas fa-shield-alt"></i>
              <span>Security Audit</span>
              <small>Access logs and security events</small>
            </button>
            <button @click="generateReport('billing_summary')" class="report-item">
              <i class="fas fa-dollar-sign"></i>
              <span>Billing Summary</span>
              <small>Revenue and subscription data</small>
            </button>
            <button @click="generateReport('campaign_overview')" class="report-item">
              <i class="fas fa-bullhorn"></i>
              <span>Campaign Overview</span>
              <small>Campaign performance metrics</small>
            </button>
            <button @click="generateReport('custom')" class="report-item">
              <i class="fas fa-cog"></i>
              <span>Custom Report</span>
              <small>Build your own report</small>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'
import { useAuthStore } from '@/stores/auth'
import AdminSidebar from '@/components/navigation/AdminSidebar.vue'

const router = useRouter()
const notificationStore = useNotificationStore()
const authStore = useAuthStore()

// State
const sidebarCollapsed = ref(false)
const showNotifications = ref(false)
const showUserMenu = ref(false)
const showUserCreationModal = ref(false)
const showBulkActionsModal = ref(false)
const showReportsModal = ref(false)

// Platform Health
const platformHealth = ref({
  system: {
    status: 'healthy',
    value: 98
  },
  database: {
    status: 'healthy',
    value: 45
  },
  api: {
    status: 'warning',
    value: 87
  }
})

// Current User
const currentUser = ref({
  id: 1,
  name: 'John Administrator',
  role: 'Platform Admin',
  avatar: 'https://ui-avatars.com/api/?name=John+Administrator&background=667eea&color=fff'
})

// Admin Notifications
const adminNotifications = ref([
  {
    id: 1,
    type: 'warning',
    title: 'High API Usage',
    message: 'API usage has exceeded 85% of the daily limit',
    timestamp: new Date('2024-01-10T10:30:00'),
    read: false
  },
  {
    id: 2,
    type: 'info',
    title: 'New User Registration',
    message: '15 new users registered in the last hour',
    timestamp: new Date('2024-01-10T09:45:00'),
    read: false
  },
  {
    id: 3,
    type: 'success',
    title: 'System Update Complete',
    message: 'Platform update v2.1.0 deployed successfully',
    timestamp: new Date('2024-01-10T08:20:00'),
    read: true
  },
  {
    id: 4,
    type: 'error',
    title: 'Payment Gateway Issue',
    message: 'Stripe integration experiencing connectivity issues',
    timestamp: new Date('2024-01-10T07:15:00'),
    read: false
  }
])

// New User Form
const newUser = ref({
  firstName: '',
  lastName: '',
  email: '',
  role: '',
  department: '',
  sendWelcomeEmail: true
})

// System Stats
const lastSystemUpdate = ref('2024-01-10 08:20:00')
const activeUsers = ref(1247)
const systemLoad = ref(23)

// Computed
const unreadNotifications = computed(() => {
  return adminNotifications.value.filter(n => !n.read).length
})

// Methods
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const handleNavigation = (route) => {
  router.push(route)
}

const markAllAsRead = () => {
  adminNotifications.value.forEach(notification => {
    notification.read = true
  })
  
  notificationStore.addNotification({
    type: 'success',
    message: 'All notifications marked as read'
  })
}

const dismissNotification = (id) => {
  const index = adminNotifications.value.findIndex(n => n.id === id)
  if (index > -1) {
    adminNotifications.value.splice(index, 1)
  }
}

const createUser = () => {
  // Validate form
  if (!newUser.value.firstName || !newUser.value.lastName || !newUser.value.email || !newUser.value.role) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Please fill in all required fields'
    })
    return
  }
  
  // Simulate user creation
  notificationStore.addNotification({
    type: 'success',
    message: `User ${newUser.value.firstName} ${newUser.value.lastName} created successfully`
  })
  
  // Reset form
  newUser.value = {
    firstName: '',
    lastName: '',
    email: '',
    role: '',
    department: '',
    sendWelcomeEmail: true
  }
  
  showUserCreationModal.value = false
}

const performBulkAction = (action) => {
  const actions = {
    activate: 'Users activated successfully',
    deactivate: 'Users deactivated successfully',
    reset_password: 'Password reset emails sent',
    change_role: 'User roles updated',
    export: 'User data exported',
    send_email: 'Emails sent to selected users'
  }
  
  notificationStore.addNotification({
    type: 'success',
    message: actions[action] || 'Action completed successfully'
  })
  
  showBulkActionsModal.value = false
}

const generateReport = (reportType) => {
  const reports = {
    user_activity: 'User Activity Report',
    system_performance: 'System Performance Report',
    security_audit: 'Security Audit Report',
    billing_summary: 'Billing Summary Report',
    campaign_overview: 'Campaign Overview Report',
    custom: 'Custom Report Builder'
  }
  
  notificationStore.addNotification({
    type: 'info',
    message: `Generating ${reports[reportType]}...`
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: `${reports[reportType]} generated and downloaded`
    })
  }, 2000)
  
  showReportsModal.value = false
}

const viewProfile = () => {
  showUserMenu.value = false
  router.push('/admin/profile')
}

const openSettings = () => {
  showUserMenu.value = false
  router.push('/admin/settings')
}

const viewActivity = () => {
  showUserMenu.value = false
  router.push('/admin/activity')
}

const logout = async () => {
  showUserMenu.value = false
  notificationStore.addNotification({
    type: 'info',
    message: 'Logging out...'
  })
  
  try {
    await authStore.logout()
    router.push('/auth/login')
  } catch (error) {
    console.error('Logout failed:', error)
    notificationStore.addNotification({
      type: 'error',
      message: 'Logout failed. Please try again.'
    })
  }
}

const getNotificationIcon = (type) => {
  const icons = {
    info: 'fas fa-info-circle',
    success: 'fas fa-check-circle',
    warning: 'fas fa-exclamation-triangle',
    error: 'fas fa-exclamation-circle'
  }
  return icons[type] || 'fas fa-bell'
}

const formatTime = (timestamp) => {
  const now = new Date()
  const time = new Date(timestamp)
  const diff = now - time
  
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return time.toLocaleDateString()
}

// Auto-refresh platform health
let healthInterval

const updatePlatformHealth = () => {
  // Simulate health updates
  platformHealth.value.system.value = Math.floor(Math.random() * 10) + 90
  platformHealth.value.database.value = Math.floor(Math.random() * 50) + 30
  platformHealth.value.api.value = Math.floor(Math.random() * 20) + 80
  
  // Update status based on values
  platformHealth.value.system.status = platformHealth.value.system.value > 95 ? 'healthy' : platformHealth.value.system.value > 85 ? 'warning' : 'critical'
  platformHealth.value.database.status = platformHealth.value.database.value < 100 ? 'healthy' : platformHealth.value.database.value < 200 ? 'warning' : 'critical'
  platformHealth.value.api.status = platformHealth.value.api.value > 90 ? 'healthy' : platformHealth.value.api.value > 75 ? 'warning' : 'critical'
}

// Click outside handlers
const handleClickOutside = (event) => {
  if (!event.target.closest('.admin-notifications')) {
    showNotifications.value = false
  }
  if (!event.target.closest('.user-profile')) {
    showUserMenu.value = false
  }
}

onMounted(() => {
  // Start health monitoring
  healthInterval = setInterval(updatePlatformHealth, 30000)
  
  // Add click outside listener
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  // Clean up intervals and listeners
  if (healthInterval) {
    clearInterval(healthInterval)
  }
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: #f8f9fa;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 280px;
  transition: margin-left 0.3s ease;
}

.main-content.sidebar-collapsed {
  margin-left: 80px;
}

.admin-header {
  background: white;
  border-bottom: 1px solid #e9ecef;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.sidebar-toggle {
  background: none;
  border: none;
  font-size: 1.25rem;
  color: #6c757d;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.sidebar-toggle:hover {
  background: #f8f9fa;
  color: #495057;
}

.health-indicators {
  display: flex;
  gap: 1.5rem;
}

.health-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.health-item.healthy {
  background: #d1edff;
  color: #0c63e4;
}

.health-item.warning {
  background: #fff3cd;
  color: #856404;
}

.health-item.critical {
  background: #f8d7da;
  color: #721c24;
}

.health-item i {
  font-size: 1rem;
}

.health-label {
  font-weight: 600;
}

.health-value {
  font-weight: 700;
}

.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.quick-actions {
  display: flex;
  gap: 1rem;
}

.quick-action-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
}

.quick-action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.quick-action-btn i {
  font-size: 1rem;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.admin-notifications {
  position: relative;
}

.notification-item {
  position: relative;
  cursor: pointer;
  padding: 0.75rem;
  border-radius: 8px;
  transition: background-color 0.2s ease;
}

.notification-item:hover {
  background: #f8f9fa;
}

.notification-item i {
  font-size: 1.25rem;
  color: #6c757d;
}

.notification-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background: #dc3545;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
}

.notifications-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 400px;
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  max-height: 500px;
  overflow-y: auto;
}

.notifications-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e9ecef;
}

.notifications-header h4 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.mark-all-read {
  background: none;
  border: none;
  color: #667eea;
  font-size: 0.875rem;
  cursor: pointer;
  font-weight: 500;
}

.mark-all-read:hover {
  text-decoration: underline;
}

.notifications-list {
  max-height: 400px;
  overflow-y: auto;
}

.notifications-list .notification-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #f8f9fa;
  cursor: default;
}

.notifications-list .notification-item:hover {
  background: #f8f9fa;
}

.notifications-list .notification-item.unread {
  background: #f0f8ff;
  border-left: 3px solid #667eea;
}

.notification-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.notification-icon.info {
  background: #d1edff;
  color: #0c63e4;
}

.notification-icon.success {
  background: #d1f2eb;
  color: #00875a;
}

.notification-icon.warning {
  background: #fff3cd;
  color: #856404;
}

.notification-icon.error {
  background: #f8d7da;
  color: #721c24;
}

.notification-content {
  flex: 1;
}

.notification-title {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.notification-message {
  color: #6c757d;
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
}

.notification-time {
  color: #adb5bd;
  font-size: 0.75rem;
}

.dismiss-btn {
  background: none;
  border: none;
  color: #adb5bd;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: color 0.2s ease;
}

.dismiss-btn:hover {
  color: #6c757d;
}

.user-profile {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.user-profile:hover {
  background: #f8f9fa;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 600;
  color: #2c3e50;
  font-size: 0.875rem;
}

.user-role {
  color: #6c757d;
  font-size: 0.75rem;
}

.user-menu-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 200px;
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #495057;
  text-decoration: none;
  font-size: 0.875rem;
  transition: background-color 0.2s ease;
}

.menu-item:hover {
  background: #f8f9fa;
  color: #2c3e50;
}

.menu-item.logout {
  color: #dc3545;
}

.menu-item.logout:hover {
  background: #f8d7da;
}

.menu-divider {
  height: 1px;
  background: #e9ecef;
  margin: 0.5rem 0;
}

.page-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

.admin-footer {
  background: white;
  border-top: 1px solid #e9ecef;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
  color: #6c757d;
}

.footer-left,
.footer-right {
  display: flex;
  gap: 2rem;
}

.platform-info {
  font-weight: 600;
  color: #495057;
}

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
  z-index: 1050;
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  color: #6c757d;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.close-btn:hover {
  background: #f8f9fa;
  color: #495057;
}

.modal-body {
  padding: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #495057;
}

.form-control {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ced4da;
  border-radius: 6px;
  font-size: 0.875rem;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background: #5a6268;
}

.bulk-actions-grid,
.reports-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.bulk-action-item,
.report-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 1.5rem;
  border: 2px solid #e9ecef;
  border-radius: 12px;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
}

.bulk-action-item:hover,
.report-item:hover {
  border-color: #667eea;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.bulk-action-item i,
.report-item i {
  font-size: 2rem;
  color: #667eea;
}

.bulk-action-item span,
.report-item span {
  font-weight: 600;
  color: #2c3e50;
}

.bulk-action-item small,
.report-item small {
  color: #6c757d;
  font-size: 0.75rem;
}

@media (max-width: 1200px) {
  .health-indicators {
    display: none;
  }
  
  .quick-actions {
    gap: 0.5rem;
  }
  
  .quick-action-btn span {
    display: none;
  }
}

@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
  }
  
  .main-content.sidebar-collapsed {
    margin-left: 0;
  }
  
  .admin-header {
    padding: 1rem;
    flex-direction: column;
    gap: 1rem;
  }
  
  .header-left,
  .header-center,
  .header-right {
    width: 100%;
    justify-content: center;
  }
  
  .quick-actions {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .page-content {
    padding: 1rem;
  }
  
  .admin-footer {
    padding: 1rem;
    flex-direction: column;
    gap: 0.5rem;
    text-align: center;
  }
  
  .footer-left,
  .footer-right {
    justify-content: center;
    gap: 1rem;
  }
  
  .notifications-dropdown {
    width: 300px;
    right: -50px;
  }
  
  .modal-content {
    width: 95%;
    margin: 1rem;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .bulk-actions-grid,
  .reports-grid {
    grid-template-columns: 1fr;
  }
}
</style>



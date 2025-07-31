<template>
  <header class="super-admin-header" data-testid="super-admin-header">
    <!-- Branding -->
    <div class="header-brand" data-testid="header-brand">
      <img src="/logo.svg" alt="AdSellers" class="brand-logo" data-testid="super-admin-logo" />
      <h1 class="brand-text" data-testid="super-admin-title">Super Admin</h1>
    </div>

    <!-- System Health Indicator -->
    <div class="system-health" data-testid="system-health-indicator">
      <div 
        class="health-indicator"
        :class="systemHealthClass"
        data-testid="health-indicator"
      >
        <i class="fas fa-circle"></i>
        <span data-testid="health-status">{{ systemHealth.status }}</span>
      </div>
    </div>

    <!-- Real-time System Status -->
    <div class="system-status" data-testid="system-status">
      <div class="status-item" data-testid="server-status">
        <i class="fas fa-server"></i>
        <span>Server: Online</span>
      </div>
      <div class="status-item" data-testid="database-status">
        <i class="fas fa-database"></i>
        <span>DB: Connected</span>
      </div>
      <div class="status-item" data-testid="api-status">
        <i class="fas fa-plug"></i>
        <span>API: Active</span>
      </div>
    </div>

    <!-- Breadcrumb Navigation -->
    <nav class="breadcrumb-navigation" data-testid="breadcrumb-navigation">
      <span class="breadcrumb-item">Dashboard</span>
      <i class="fas fa-chevron-right"></i>
      <span class="breadcrumb-item">Super Admin</span>
    </nav>

    <!-- Desktop Navigation -->
    <nav class="desktop-navigation hidden-mobile" data-testid="desktop-navigation">
      <ul class="nav-items">
        <li>
          <a href="#" data-testid="nav-system-monitoring" @click="navigateToSystemMonitoring">
            <i class="fas fa-chart-line"></i>
            System Monitoring
          </a>
        </li>
        <li>
          <a href="#" data-testid="nav-global-settings" @click="navigateToGlobalSettings">
            <i class="fas fa-cog"></i>
            Global Settings
          </a>
        </li>
        <li>
          <a href="#" data-testid="nav-user-management" @click="navigateToUserManagement">
            <i class="fas fa-users"></i>
            User Management
          </a>
        </li>
      </ul>
    </nav>

    <!-- Global Search -->
    <div class="global-search" data-testid="global-search">
      <input 
        type="text" 
        placeholder="Global search..."
        v-model="searchQuery"
        data-testid="search-input"
        @keyup.enter="performSearch"
      />
      <button @click="performSearch" data-testid="search-button">
        <i class="fas fa-search"></i>
      </button>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions" data-testid="quick-actions">
      <button 
        class="quick-action-btn"
        data-testid="quick-action-create-user"
        @click="createUser"
      >
        <i class="fas fa-user-plus"></i>
        <span>Add User</span>
      </button>
      <button 
        class="quick-action-btn"
        data-testid="quick-action-system-backup"
        @click="performSystemBackup"
      >
        <i class="fas fa-database"></i>
        <span>Backup</span>
      </button>
      <button 
        class="quick-action-btn"
        data-testid="quick-action-maintenance-mode"
        @click="toggleMaintenanceMode"
      >
        <i class="fas fa-tools"></i>
        <span>Maintenance</span>
      </button>
    </div>

    <!-- System Alerts -->
    <div class="system-alerts" data-testid="system-alerts">
      <button class="alerts-btn" data-testid="alerts-button">
        <i class="fas fa-exclamation-triangle"></i>
        <span class="critical-alerts-badge" data-testid="critical-alerts-badge">2</span>
      </button>
    </div>

    <!-- Notifications -->
    <div class="notifications" data-testid="notification-center">
      <button 
        class="notification-btn"
        data-testid="notification-bell"
        @click="toggleNotifications"
      >
        <i class="fas fa-bell"></i>
        <span v-if="unreadCount > 0" class="notification-badge" data-testid="notification-badge">
          {{ unreadCount }}
        </span>
      </button>
      
      <div v-if="showNotifications" class="notification-dropdown" data-testid="notification-dropdown">
        <div class="notification-header">
          <h4>System Notifications</h4>
          <button @click="markAllAsRead" data-testid="mark-all-read">Mark all as read</button>
        </div>
        <div class="notification-list">
          <div 
            v-for="notification in notifications" 
            :key="notification.id"
            class="notification-item"
            :class="{ unread: !notification.read }"
            data-testid="notification-item"
          >
            <div class="notification-content">
              <h5>{{ notification.title }}</h5>
              <p>{{ notification.message }}</p>
              <small>{{ formatTime(notification.timestamp) }}</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Active Users Count -->
    <div class="active-users" data-testid="active-users">
      <i class="fas fa-users"></i>
      <span data-testid="active-users-count">{{ activeUsersCount }}</span>
      <small>Active Users</small>
    </div>

    <!-- Theme Switcher -->
    <div class="theme-switcher" data-testid="theme-switcher">
      <button 
        @click="toggleTheme"
        data-testid="theme-toggle"
        :title="currentTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
      >
        <i :class="currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon'"></i>
      </button>
    </div>

    <!-- User Menu -->
    <div class="user-menu" data-testid="user-menu">
      <div class="user-info" data-testid="user-info">
        <span class="user-name" data-testid="user-name">
          {{ user?.firstName }} {{ user?.lastName }}
        </span>
        <span class="user-role" data-testid="user-role">{{ formatRole(user?.role) }}</span>
      </div>
      <button 
        class="user-menu-btn"
        data-testid="user-menu-dropdown"
        @click="toggleUserMenu"
      >
        <img 
          :src="user?.avatar || '/default-avatar.png'" 
          :alt="user?.firstName + ' ' + user?.lastName"
          class="user-avatar"
          data-testid="user-avatar"
        />
        <i class="fas fa-chevron-down"></i>
      </button>
      
      <div v-if="showUserMenu" class="user-dropdown" data-testid="user-dropdown-menu">
        <div class="user-info" data-testid="user-info">
          <h4 data-testid="user-full-name">{{ user?.firstName }} {{ user?.lastName }}</h4>
          <p data-testid="user-email">{{ user?.email }}</p>
          <span class="user-role" data-testid="user-role">{{ user?.role }}</span>
        </div>
        <hr>
        <ul class="user-menu-items">
          <li>
            <button @click="viewProfile" data-testid="profile-link">
              <i class="fas fa-user"></i>
              View Profile
            </button>
          </li>
          <li>
            <button @click="editProfile" data-testid="settings-link">
              <i class="fas fa-edit"></i>
              Edit Profile
            </button>
          </li>
          <li>
            <button @click="changePassword" data-testid="change-password-btn">
              <i class="fas fa-key"></i>
              Change Password
            </button>
          </li>
          <li>
            <button @click="viewActivityLog" data-testid="view-activity-log-btn">
              <i class="fas fa-history"></i>
              Activity Log
            </button>
          </li>
          <hr>
          <li>
            <button @click="logout" class="logout-btn" data-testid="logout-link">
              <i class="fas fa-sign-out-alt"></i>
              Logout
            </button>
          </li>
        </ul>
      </div>
    </div>

    <!-- Mobile Menu Button -->
    <button 
      class="mobile-menu-button"
      data-testid="mobile-menu-button"
      @click="toggleMobileMenu"
    >
      <i class="fas fa-bars"></i>
    </button>

    <!-- Sidebar Toggle -->
    <button 
      class="sidebar-toggle"
      data-testid="sidebar-toggle"
      @click="toggleSidebar"
    >
      <i class="fas fa-bars"></i>
    </button>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDashboardStore } from '@/stores/dashboard'
import { useRouter } from 'vue-router'
import moment from 'moment'

// Stores
const authStore = useAuthStore()
const dashboardStore = useDashboardStore()
const router = useRouter()

// Reactive data
const searchQuery = ref('')
const showNotifications = ref(false)
const showUserMenu = ref(false)
const currentTheme = ref('light')
const activeUsersCount = ref(1250)

// Computed properties
const user = computed(() => authStore.user)
const systemHealth = computed(() => dashboardStore.systemHealth || { status: 'unknown' })
const notifications = computed(() => [
  {
    id: 1,
    title: 'System Update',
    message: 'System maintenance scheduled for tonight',
    timestamp: new Date(),
    read: false
  },
  {
    id: 2,
    title: 'New User Registration',
    message: '5 new users registered today',
    timestamp: new Date(Date.now() - 3600000),
    read: true
  }
])

const unreadCount = computed(() => 
  notifications.value.filter(n => !n.read).length
)

const systemHealthClass = computed(() => {
  const status = systemHealth.value.status
  return {
    'health-excellent': status === 'excellent',
    'health-good': status === 'good',
    'health-warning': status === 'warning',
    'health-critical': status === 'critical'
  }
})

// Emits
const emit = defineEmits(['global-search', 'theme-change', 'toggle-sidebar'])

// Methods
const performSearch = () => {
  if (searchQuery.value.trim()) {
    emit('global-search', searchQuery.value)
    router.push({ name: 'search', query: { q: searchQuery.value } })
  }
}

const createUser = () => {
  router.push({ name: 'create-user' })
}

const openSystemSettings = () => {
  router.push({ name: 'system-settings' })
}

const performSystemBackup = () => {
  // Trigger system backup
  console.log('Performing system backup...')
}

const toggleMaintenanceMode = () => {
  // Toggle maintenance mode
  console.log('Toggling maintenance mode...')
}

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  showUserMenu.value = false
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
  showNotifications.value = false
}

const toggleTheme = () => {
  currentTheme.value = currentTheme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.setAttribute('data-theme', currentTheme.value)
  emit('theme-change', currentTheme.value)
}

const toggleSidebar = () => {
  // Emit event to parent layout
  emit('toggle-sidebar')
}

const toggleMobileMenu = () => {
  // Toggle mobile menu visibility
  console.log('Toggling mobile menu...')
}

const navigateToSystemMonitoring = () => {
  router.push({ name: 'system-monitoring' })
}

const navigateToGlobalSettings = () => {
  router.push({ name: 'global-settings' })
}

const navigateToUserManagement = () => {
  router.push({ name: 'user-management' })
}

const markAllAsRead = () => {
  // Mark all notifications as read
}

const viewProfile = () => {
  router.push({ name: 'profile' })
  showUserMenu.value = false
}

const editProfile = () => {
  router.push({ name: 'edit-profile' })
  showUserMenu.value = false
}

const changePassword = () => {
  router.push({ name: 'change-password' })
  showUserMenu.value = false
}

const viewActivityLog = () => {
  router.push({ name: 'activity-log' })
  showUserMenu.value = false
}

const logout = async () => {
  await authStore.logout()
  router.push({ name: 'Login' })
}

const formatTime = (timestamp: Date) => {
  return moment(timestamp).fromNow()
}

const formatRole = (role: string) => {
  if (!role) return ''
  return role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

// Click outside handler
const handleClickOutside = (event: Event) => {
  const target = event.target as Element
  if (!target.closest('.notifications')) {
    showNotifications.value = false
  }
  if (!target.closest('.user-menu')) {
    showUserMenu.value = false
  }
}

// Lifecycle
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  // Load initial theme
  const savedTheme = localStorage.getItem('theme') || 'light'
  currentTheme.value = savedTheme
  document.documentElement.setAttribute('data-theme', savedTheme)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.super-admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1rem;
  height: 60px;
  background: var(--header-bg, #ffffff);
  border-bottom: 1px solid var(--border-color, #e0e0e0);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.brand-logo {
  height: 32px;
  width: 32px;
}

.brand-text {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--primary-color, #007bff);
}

.system-health {
  display: flex;
  align-items: center;
}

.health-indicator {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.875rem;
}

.health-excellent { color: #28a745; background: #d4edda; }
.health-good { color: #17a2b8; background: #d1ecf1; }
.health-warning { color: #ffc107; background: #fff3cd; }
.health-critical { color: #dc3545; background: #f8d7da; }

.global-search {
  display: flex;
  align-items: center;
  background: var(--input-bg, #f8f9fa);
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 4px;
  padding: 0.25rem;
}

.global-search input {
  border: none;
  background: transparent;
  padding: 0.25rem 0.5rem;
  width: 200px;
  outline: none;
}

.global-search button {
  border: none;
  background: transparent;
  padding: 0.25rem 0.5rem;
  cursor: pointer;
  color: var(--text-muted, #6c757d);
}

.quick-actions {
  display: flex;
  gap: 0.5rem;
}

.quick-action-btn {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--primary-color, #007bff);
  background: transparent;
  color: var(--primary-color, #007bff);
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.quick-action-btn:hover {
  background: var(--primary-color, #007bff);
  color: white;
}

.notifications {
  position: relative;
}

.notification-btn {
  position: relative;
  border: none;
  background: transparent;
  padding: 0.5rem;
  cursor: pointer;
  font-size: 1.125rem;
  color: var(--text-color, #333);
}

.notification-badge {
  position: absolute;
  top: 0;
  right: 0;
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

.notification-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 320px;
  background: white;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid var(--border-color, #e0e0e0);
}

.notification-list {
  max-height: 300px;
  overflow-y: auto;
}

.notification-item {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border-color, #e0e0e0);
}

.notification-item.unread {
  background: #f8f9fa;
}

.active-users {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: var(--success-bg, #d4edda);
  color: var(--success-color, #155724);
  border-radius: 4px;
  font-size: 0.875rem;
}

.theme-switcher button {
  border: none;
  background: transparent;
  padding: 0.5rem;
  cursor: pointer;
  font-size: 1.125rem;
  color: var(--text-color, #333);
  border-radius: 4px;
  transition: background 0.2s;
}

.theme-switcher button:hover {
  background: var(--hover-bg, #f8f9fa);
}

.user-menu {
  position: relative;
}

.user-menu-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  background: transparent;
  padding: 0.5rem;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.2s;
}

.user-menu-btn:hover {
  background: var(--hover-bg, #f8f9fa);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name {
  font-weight: 500;
  color: var(--text-color, #333);
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 250px;
  background: white;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
}

.user-info {
  padding: 1rem;
  text-align: center;
}

.user-role {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  background: var(--primary-color, #007bff);
  color: white;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

.user-menu-items {
  list-style: none;
  padding: 0;
  margin: 0;
}

.user-menu-items li button {
  width: 100%;
  text-align: left;
  border: none;
  background: transparent;
  padding: 0.75rem 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: background 0.2s;
}

.user-menu-items li button:hover {
  background: var(--hover-bg, #f8f9fa);
}

.logout-btn {
  color: #dc3545 !important;
}

.logout-btn:hover {
  background: #f8d7da !important;
}

.sidebar-toggle {
  border: none;
  background: transparent;
  padding: 0.5rem;
  cursor: pointer;
  font-size: 1.125rem;
  color: var(--text-color, #333);
  border-radius: 4px;
  transition: background 0.2s;
}

.sidebar-toggle:hover {
  background: var(--hover-bg, #f8f9fa);
}

@media (max-width: 768px) {
  .super-admin-header {
    padding: 0 0.5rem;
  }
  
  .global-search {
    display: none;
  }
  
  .quick-actions {
    display: none;
  }
  
  .user-name {
    display: none;
  }
}
</style>



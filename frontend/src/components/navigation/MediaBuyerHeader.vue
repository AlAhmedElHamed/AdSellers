<template>
  <header class="media-buyer-header">
    <div class="header-container">
      <!-- Logo and Brand -->
      <div class="header-brand">
        <router-link to="/media-buyer/dashboard" class="brand-link">
          <img src="@/assets/logo.svg" alt="AdSellers" class="brand-logo" />
          <span class="brand-text">AdSellers</span>
        </router-link>
        <span class="environment-badge" v-if="isDevelopment">DEV</span>
      </div>

      <!-- Search Bar -->
      <div class="header-search">
        <div class="search-container">
          <CIcon icon="cilSearch" class="search-icon" />
          <input
            type="text"
            placeholder="Search campaigns, ads, keywords..."
            class="search-input"
            v-model="searchQuery"
            @keyup.enter="handleSearch"
          />
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="header-actions">
        <button
          class="action-btn"
          @click="$router.push('/media-buyer/campaigns/create')"
          title="Create Campaign"
        >
          <CIcon icon="cilPlus" />
          <span class="action-text">Create Campaign</span>
        </button>
        <button
          class="action-btn"
          @click="$router.push('/media-buyer/ads/create')"
          title="Create Ad"
        >
          <CIcon icon="cilImage" />
          <span class="action-text">Create Ad</span>
        </button>
        <button
          class="action-btn"
          @click="$router.push('/media-buyer/performance')"
          title="View Performance"
        >
          <CIcon icon="cilChartPie" />
          <span class="action-text">Performance</span>
        </button>
        <button
          class="action-btn"
          @click="$router.push('/media-buyer/optimization')"
          title="Optimization Tools"
        >
          <CIcon icon="cilSettings" />
          <span class="action-text">Optimize</span>
        </button>
      </div>

      <!-- Notifications -->
      <div class="header-notifications">
        <div class="notification-item" @click="toggleNotifications">
          <CIcon icon="cilBell" class="notification-icon" />
          <span class="notification-badge" v-if="unreadCount > 0">{{ unreadCount }}</span>
        </div>
        
        <!-- Notifications Dropdown -->
        <div class="notifications-dropdown" v-if="showNotifications">
          <div class="notifications-header">
            <h4>Notifications</h4>
            <button @click="markAllAsRead" class="mark-read-btn">Mark all read</button>
          </div>
          <div class="notifications-list">
            <div
              v-for="notification in notifications"
              :key="notification.id"
              class="notification-item"
              :class="{ 'unread': !notification.read }"
              @click="handleNotificationClick(notification)"
            >
              <div class="notification-content">
                <div class="notification-title">{{ notification.title }}</div>
                <div class="notification-message">{{ notification.message }}</div>
                <div class="notification-time">{{ formatTime(notification.timestamp) }}</div>
              </div>
            </div>
          </div>
          <div class="notifications-footer">
            <router-link to="/media-buyer/notifications" @click="showNotifications = false">
              View all notifications
            </router-link>
          </div>
        </div>
      </div>

      <!-- Performance Alert -->
      <div class="header-alert" v-if="performanceAlert">
        <CIcon icon="cilWarning" class="alert-icon" />
        <span class="alert-text">{{ performanceAlert }}</span>
      </div>

      <!-- User Menu -->
      <div class="header-user">
        <div class="user-info" @click="toggleUserMenu">
          <div class="user-avatar">
            <img :src="authStore.user?.avatar || '/default-avatar.png'" :alt="authStore.user?.name" />
          </div>
          <div class="user-details">
            <div class="user-name">{{ authStore.user?.name }}</div>
            <div class="user-role">Media Buyer</div>
          </div>
          <CIcon icon="cilChevronBottom" class="dropdown-icon" />
        </div>
        
        <!-- User Dropdown -->
        <div class="user-dropdown" v-if="showUserMenu">
          <router-link to="/media-buyer/profile" class="dropdown-item" @click="showUserMenu = false">
            <CIcon icon="cilUser" />
            Profile
          </router-link>
          <router-link to="/media-buyer/settings" class="dropdown-item" @click="showUserMenu = false">
            <CIcon icon="cilSettings" />
            Settings
          </router-link>
          <router-link to="/media-buyer/performance/personal" class="dropdown-item" @click="showUserMenu = false">
            <CIcon icon="cilChart" />
            My Performance
          </router-link>
          <router-link to="/media-buyer/activity" class="dropdown-item" @click="showUserMenu = false">
            <CIcon icon="cilHistory" />
            Activity Log
          </router-link>
          <div class="dropdown-divider"></div>
          <button @click="handleLogout" class="dropdown-item logout-btn">
            <CIcon icon="cilAccountLogout" />
            Logout
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { CIcon } from '@coreui/icons-vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// Reactive state
const searchQuery = ref('')
const showNotifications = ref(false)
const showUserMenu = ref(false)
const notifications = ref([
  {
    id: 1,
    title: 'Campaign Performance Alert',
    message: 'Campaign "Summer Sale" CTR dropped below 2%',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    read: false,
    type: 'warning'
  },
  {
    id: 2,
    title: 'Budget Alert',
    message: 'Campaign "Product Launch" has spent 90% of budget',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: false,
    type: 'alert'
  },
  {
    id: 3,
    title: 'Optimization Suggestion',
    message: 'New keyword opportunities found for "Tech Gadgets"',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
    read: true,
    type: 'info'
  }
])

// Computed properties
const isDevelopment = computed(() => import.meta.env.DEV)
const unreadCount = computed(() => notifications.value.filter(n => !n.read).length)
const performanceAlert = computed(() => {
  const criticalNotifications = notifications.value.filter(n => !n.read && n.type === 'warning')
  return criticalNotifications.length > 0 ? criticalNotifications[0].message : null
})

// Methods
const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({
      path: '/media-buyer/search',
      query: { q: searchQuery.value }
    })
  }
}

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  showUserMenu.value = false
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
  showNotifications.value = false
}

const markAllAsRead = () => {
  notifications.value.forEach(notification => {
    notification.read = true
  })
}

const handleNotificationClick = (notification: any) => {
  notification.read = true
  // Navigate based on notification type
  if (notification.type === 'warning') {
    router.push('/media-buyer/performance')
  } else if (notification.type === 'alert') {
    router.push('/media-buyer/budget')
  }
  showNotifications.value = false
}

const formatTime = (timestamp: Date) => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  
  if (minutes < 60) {
    return `${minutes}m ago`
  } else if (hours < 24) {
    return `${hours}h ago`
  } else {
    return timestamp.toLocaleDateString()
  }
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/auth/login')
}

const handleClickOutside = (event: Event) => {
  const target = event.target as HTMLElement
  if (!target.closest('.header-notifications') && !target.closest('.header-user')) {
    showNotifications.value = false
    showUserMenu.value = false
  }
}

// Lifecycle
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.media-buyer-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1.5rem;
  max-width: 1400px;
  margin: 0 auto;
}

.header-brand {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  color: white;
}

.brand-logo {
  height: 32px;
  width: auto;
}

.brand-text {
  font-size: 1.25rem;
  font-weight: 600;
}

.environment-badge {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
}

.header-search {
  flex: 1;
  max-width: 400px;
  margin: 0 2rem;
}

.search-container {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(255, 255, 255, 0.7);
  width: 16px;
  height: 16px;
}

.search-input {
  width: 100%;
  padding: 0.5rem 0.75rem 0.5rem 2.5rem;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 0.875rem;
  backdrop-filter: blur(10px);
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

.search-input:focus {
  outline: none;
  border-color: rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.15);
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0.5rem;
  color: white;
  text-decoration: none;
  font-size: 0.875rem;
  transition: all 0.2s ease;
  cursor: pointer;
  backdrop-filter: blur(10px);
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
}

.action-text {
  display: none;
}

@media (min-width: 1024px) {
  .action-text {
    display: inline;
  }
}

.header-notifications {
  position: relative;
  margin: 0 1rem;
}

.notification-item {
  position: relative;
  padding: 0.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.notification-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.notification-icon {
  width: 20px;
  height: 20px;
}

.notification-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background: #ff4757;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 500;
}

.notifications-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 320px;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  color: #333;
  z-index: 1000;
  margin-top: 0.5rem;
}

.notifications-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.notifications-header h4 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.mark-read-btn {
  background: none;
  border: none;
  color: #6c757d;
  font-size: 0.875rem;
  cursor: pointer;
}

.mark-read-btn:hover {
  color: #495057;
}

.notifications-list {
  max-height: 300px;
  overflow-y: auto;
}

.notifications-list .notification-item {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #f8f9fa;
  color: #333;
}

.notifications-list .notification-item:last-child {
  border-bottom: none;
}

.notifications-list .notification-item.unread {
  background: #f8f9fa;
  border-left: 3px solid #007bff;
}

.notification-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.notification-title {
  font-weight: 600;
  font-size: 0.875rem;
}

.notification-message {
  font-size: 0.8rem;
  color: #6c757d;
}

.notification-time {
  font-size: 0.75rem;
  color: #adb5bd;
}

.notifications-footer {
  padding: 0.75rem 1rem;
  text-align: center;
  border-top: 1px solid #e9ecef;
}

.notifications-footer a {
  color: #007bff;
  text-decoration: none;
  font-size: 0.875rem;
}

.header-alert {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 193, 7, 0.2);
  border: 1px solid rgba(255, 193, 7, 0.3);
  border-radius: 0.5rem;
  margin: 0 1rem;
}

.alert-icon {
  color: #ffc107;
  width: 16px;
  height: 16px;
}

.alert-text {
  font-size: 0.875rem;
  color: white;
}

.header-user {
  position: relative;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.1);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details {
  display: none;
  flex-direction: column;
}

@media (min-width: 768px) {
  .user-details {
    display: flex;
  }
}

.user-name {
  font-size: 0.875rem;
  font-weight: 500;
}

.user-role {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.8);
}

.dropdown-icon {
  width: 16px;
  height: 16px;
  transition: transform 0.2s ease;
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 200px;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  color: #333;
  z-index: 1000;
  margin-top: 0.5rem;
  padding: 0.5rem 0;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #333;
  text-decoration: none;
  font-size: 0.875rem;
  transition: background-color 0.2s ease;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.dropdown-item:hover {
  background: #f8f9fa;
}

.dropdown-divider {
  height: 1px;
  background: #e9ecef;
  margin: 0.5rem 0;
}

.logout-btn {
  color: #dc3545;
}

.logout-btn:hover {
  background: #f8f9fa;
  color: #dc3545;
}

@media (max-width: 768px) {
  .header-container {
    padding: 0.5rem 1rem;
  }
  
  .header-search {
    margin: 0 1rem;
    max-width: 200px;
  }
  
  .header-actions {
    gap: 0.25rem;
  }
  
  .action-btn {
    padding: 0.5rem;
  }
  
  .header-alert {
    display: none;
  }
}
</style>



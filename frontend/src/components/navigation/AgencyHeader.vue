<template>
  <header class="app-header navbar navbar-expand-lg navbar-light bg-white border-bottom">
    <div class="container-fluid">
      <!-- Mobile menu toggle -->
      <button
        class="navbar-toggler d-lg-none"
        type="button"
        @click="$emit('toggle-sidebar')"
      >
        <CIcon :icon="cilMenu" size="lg" />
      </button>

      <!-- Logo -->
      <div class="navbar-brand d-flex align-items-center">
        <img src="/logo.svg" alt="AdSellers" class="logo me-2" />
        <span class="fw-bold">AdSellers</span>
        <span class="badge bg-success ms-2 text-uppercase">Agency</span>
      </div>

      <!-- Search Bar -->
      <div class="search-container d-none d-md-flex flex-grow-1 mx-4">
        <div class="input-group">
          <span class="input-group-text bg-light border-end-0">
            <CIcon :icon="cilMagnifyingGlass" />
          </span>
          <input
            v-model="searchQuery"
            type="text"
            class="form-control border-start-0 bg-light"
            placeholder="Search campaigns, clients, or reports..."
            @keyup.enter="performSearch"
          />
        </div>
      </div>

      <!-- Header Actions -->
      <div class="navbar-nav flex-row align-items-center ms-auto">
        <!-- Quick Actions -->
        <div class="nav-item dropdown me-3">
          <button
            class="btn btn-outline-primary btn-sm dropdown-toggle"
            type="button"
            data-bs-toggle="dropdown"
          >
            <CIcon :icon="cilPlus" class="me-1" />
            Quick Actions
          </button>
          <ul class="dropdown-menu dropdown-menu-end">
            <li>
              <a class="dropdown-item" href="#" @click="createCampaign">
                <CIcon :icon="cilTask" class="me-2" />
                Create Campaign
              </a>
            </li>
            <li>
              <a class="dropdown-item" href="#" @click="addClient">
                <CIcon :icon="cilUser" class="me-2" />
                Add Client
              </a>
            </li>
            <li>
              <a class="dropdown-item" href="#" @click="viewReports">
                <CIcon :icon="cilChartPie" class="me-2" />
                View Reports
              </a>
            </li>
            <li><hr class="dropdown-divider" /></li>
            <li>
              <a class="dropdown-item" href="#" @click="requestSupport">
                <CIcon :icon="cilCommentSquare" class="me-2" />
                Request Support
              </a>
            </li>
          </ul>
        </div>

        <!-- Budget Alert -->
        <div v-if="budgetAlert" class="nav-item me-3">
          <div class="alert alert-warning alert-sm mb-0 py-1 px-2 d-flex align-items-center">
            <CIcon :icon="cilWarning" class="me-1" size="sm" />
            <small>Budget: {{ budgetAlert.percentage }}% used</small>
          </div>
        </div>

        <!-- Notifications -->
        <div class="nav-item dropdown me-3">
          <button
            class="btn btn-link position-relative p-2"
            type="button"
            data-bs-toggle="dropdown"
          >
            <CIcon :icon="cilBell" size="lg" />
            <span
              v-if="unreadNotifications > 0"
              class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
            >
              {{ unreadNotifications > 99 ? '99+' : unreadNotifications }}
            </span>
          </button>
          <div class="dropdown-menu dropdown-menu-end notification-dropdown">
            <div class="dropdown-header d-flex justify-content-between align-items-center">
              <span>Notifications</span>
              <button class="btn btn-sm btn-link p-0" @click="markAllAsRead">
                Mark all read
              </button>
            </div>
            <div class="notification-list">
              <div
                v-for="notification in notifications"
                :key="notification.id"
                class="dropdown-item notification-item"
                :class="{ 'unread': !notification.read }"
                @click="markAsRead(notification.id)"
              >
                <div class="d-flex">
                  <div class="notification-icon me-3">
                    <CIcon
                      :icon="getNotificationIcon(notification.type)"
                      :class="getNotificationIconClass(notification.type)"
                    />
                  </div>
                  <div class="notification-content flex-grow-1">
                    <div class="notification-title">{{ notification.title }}</div>
                    <div class="notification-message text-muted small">
                      {{ notification.message }}
                    </div>
                    <div class="notification-time text-muted small">
                      {{ formatTime(notification.createdAt) }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="dropdown-footer">
              <router-link to="/agency/notifications" class="btn btn-sm btn-link w-100">
                View All Notifications
              </router-link>
            </div>
          </div>
        </div>

        <!-- User Menu -->
        <div class="nav-item dropdown">
          <button
            class="btn btn-link d-flex align-items-center p-2"
            type="button"
            data-bs-toggle="dropdown"
          >
            <img
              :src="user?.avatar || '/default-avatar.png'"
              alt="User Avatar"
              class="rounded-circle me-2"
              width="32"
              height="32"
            />
            <div class="d-none d-md-block text-start">
              <div class="fw-semibold">{{ user?.name }}</div>
              <div class="text-muted small">{{ agencyInfo?.name || 'Agency' }}</div>
            </div>
            <CIcon :icon="cilChevronBottom" class="ms-2" />
          </button>
          <ul class="dropdown-menu dropdown-menu-end">
            <li>
              <router-link to="/agency/profile" class="dropdown-item">
                <CIcon :icon="cilUser" class="me-2" />
                Profile
              </router-link>
            </li>
            <li>
              <router-link to="/agency/settings" class="dropdown-item">
                <CIcon :icon="cilSettings" class="me-2" />
                Agency Settings
              </router-link>
            </li>
            <li>
              <router-link to="/agency/billing" class="dropdown-item">
                <CIcon :icon="cilWallet" class="me-2" />
                Billing & Plans
              </router-link>
            </li>
            <li>
              <router-link to="/agency/activity" class="dropdown-item">
                <CIcon :icon="cilTask" class="me-2" />
                Activity Log
              </router-link>
            </li>
            <li><hr class="dropdown-divider" /></li>
            <li>
              <a class="dropdown-item text-danger" href="#" @click="logout">
                <CIcon :icon="cilAccountLogout" class="me-2" />
                Logout
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { CIcon } from '@coreui/icons-vue'
import {
  cilMenu,
  cilMagnifyingGlass,
  cilPlus,
  cilTask,
  cilUser,
  cilChartPie,
  cilCommentSquare,
  cilWarning,
  cilBell,
  cilSettings,
  cilWallet,
  cilAccountLogout,
  cilChevronBottom,
  cilInfo,
  cilCheck
} from '@coreui/icons'
import { useAuthStore } from '@/stores/auth'

interface Notification {
  id: string
  type: 'campaign' | 'budget' | 'client' | 'system' | 'billing'
  title: string
  message: string
  read: boolean
  createdAt: Date
}

interface BudgetAlert {
  percentage: number
  threshold: 'warning' | 'critical'
}

interface AgencyInfo {
  name: string
  id: string
}

const router = useRouter()
const authStore = useAuthStore()

const searchQuery = ref('')
const notifications = ref<Notification[]>([
  {
    id: '1',
    type: 'campaign',
    title: 'Campaign Performance Alert',
    message: 'Summer Sale campaign is performing 25% above target',
    read: false,
    createdAt: new Date(Date.now() - 10 * 60 * 1000)
  },
  {
    id: '2',
    type: 'budget',
    title: 'Budget Warning',
    message: 'Client ABC monthly budget is 85% consumed',
    read: false,
    createdAt: new Date(Date.now() - 30 * 60 * 1000)
  },
  {
    id: '3',
    type: 'client',
    title: 'New Client Onboarded',
    message: 'XYZ Corp has been successfully onboarded',
    read: true,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
  }
])

const budgetAlert = ref<BudgetAlert | null>({
  percentage: 85,
  threshold: 'warning'
})

const agencyInfo = ref<AgencyInfo>({
  name: 'Digital Marketing Pro',
  id: 'agency-123'
})

const user = computed(() => authStore.user)
const unreadNotifications = computed(() => 
  notifications.value.filter(n => !n.read).length
)

const performSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({
      name: 'AgencySearch',
      query: { q: searchQuery.value }
    })
  }
}

const createCampaign = () => {
  router.push('/agency/campaigns/create')
}

const addClient = () => {
  router.push('/agency/clients/create')
}

const viewReports = () => {
  router.push('/agency/reports')
}

const requestSupport = () => {
  router.push('/agency/support/create')
}

const markAsRead = (notificationId: string) => {
  const notification = notifications.value.find(n => n.id === notificationId)
  if (notification) {
    notification.read = true
  }
}

const markAllAsRead = () => {
  notifications.value.forEach(n => n.read = true)
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'campaign': return cilTask
    case 'budget': return cilWarning
    case 'client': return cilUser
    case 'billing': return cilWallet
    default: return cilInfo
  }
}

const getNotificationIconClass = (type: string) => {
  switch (type) {
    case 'campaign': return 'text-primary'
    case 'budget': return 'text-warning'
    case 'client': return 'text-success'
    case 'billing': return 'text-info'
    default: return 'text-secondary'
  }
}

const formatTime = (date: Date) => {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

const logout = async () => {
  await authStore.logout()
  router.push('/auth/login')
}

onMounted(() => {
  // Load agency-specific data
  // This would typically come from an API
})
</script>

<style scoped>
.logo {
  height: 32px;
  width: auto;
}

.search-container {
  max-width: 400px;
}

.notification-dropdown {
  width: 350px;
  max-height: 400px;
  overflow-y: auto;
}

.notification-item {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.notification-item:hover {
  background-color: #f8f9fa;
}

.notification-item.unread {
  background-color: #f0f8ff;
  border-left: 3px solid #007bff;
}

.notification-icon {
  width: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notification-title {
  font-weight: 600;
  margin-bottom: 4px;
}

.notification-message {
  line-height: 1.4;
  margin-bottom: 4px;
}

.notification-time {
  font-size: 0.75rem;
}

.dropdown-header {
  padding: 12px 16px;
  border-bottom: 1px solid #dee2e6;
  font-weight: 600;
}

.dropdown-footer {
  padding: 8px;
  border-top: 1px solid #dee2e6;
}

.alert-sm {
  font-size: 0.75rem;
  line-height: 1.2;
}

@media (max-width: 768px) {
  .search-container {
    display: none !important;
  }
  
  .alert-sm {
    display: none !important;
  }
}
</style>



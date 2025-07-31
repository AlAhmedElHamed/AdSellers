<template>
  <header class="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-50">
    <div class="flex items-center justify-between h-full px-6">
      <!-- Left Section -->
      <div class="flex items-center space-x-4">
        <!-- Logo -->
        <router-link to="/dashboard/super-admin" class="flex items-center space-x-2">
          <img 
            src="/logo.svg" 
            alt="AdSellers" 
            class="h-8 w-8"
          />
          <span class="text-xl font-bold text-gray-800">AdSellers</span>
        </router-link>
        
        <!-- Environment Badge -->
        <div class="hidden md:block">
          <span 
            class="px-2 py-1 text-xs font-medium rounded-full"
            :class="environmentBadgeClass"
          >
            {{ environment.toUpperCase() }}
          </span>
        </div>
      </div>

      <!-- Center Section - Global Search -->
      <div class="hidden lg:block flex-1 max-w-md mx-8">
        <div class="relative">
          <Icon 
            name="search" 
            class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
          />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search users, logs, settings..."
            class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            @keydown.enter="performSearch"
          />
        </div>
      </div>

      <!-- Right Section -->
      <div class="flex items-center space-x-4">
        <!-- System Status -->
        <div class="hidden md:flex items-center space-x-2">
          <div 
            class="w-2 h-2 rounded-full"
            :class="systemStatusClass"
          ></div>
          <span class="text-sm text-gray-600">{{ systemStatus }}</span>
        </div>

        <!-- Notifications -->
        <div class="relative">
          <button
            @click="toggleNotifications"
            class="p-2 rounded-lg hover:bg-gray-100 transition-colors relative"
          >
            <Icon name="bell" class="w-5 h-5 text-gray-600" />
            <span 
              v-if="unreadNotifications > 0"
              class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
            >
              {{ unreadNotifications > 99 ? '99+' : unreadNotifications }}
            </span>
          </button>
          
          <!-- Notifications Dropdown -->
          <div 
            v-if="showNotifications"
            class="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
          >
            <div class="p-4 border-b border-gray-200">
              <h3 class="text-lg font-semibold text-gray-800">Notifications</h3>
            </div>
            <div class="max-h-96 overflow-y-auto">
              <div 
                v-for="notification in notifications" 
                :key="notification.id"
                class="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                @click="markAsRead(notification.id)"
              >
                <div class="flex items-start space-x-3">
                  <div 
                    class="w-2 h-2 rounded-full mt-2"
                    :class="notification.read ? 'bg-gray-300' : 'bg-blue-500'"
                  ></div>
                  <div class="flex-1">
                    <p class="text-sm font-medium text-gray-800">{{ notification.title }}</p>
                    <p class="text-sm text-gray-600 mt-1">{{ notification.message }}</p>
                    <p class="text-xs text-gray-400 mt-2">{{ formatTime(notification.timestamp) }}</p>
                  </div>
                </div>
              </div>
            </div>
            <div class="p-4 border-t border-gray-200">
              <button 
                @click="markAllAsRead"
                class="text-sm text-blue-600 hover:text-blue-800"
              >
                Mark all as read
              </button>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="relative">
          <button
            @click="toggleQuickActions"
            class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Icon name="lightning-bolt" class="w-5 h-5 text-gray-600" />
          </button>
          
          <!-- Quick Actions Dropdown -->
          <div 
            v-if="showQuickActions"
            class="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
          >
            <div class="p-2">
              <button 
                v-for="action in quickActions" 
                :key="action.id"
                @click="executeQuickAction(action)"
                class="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Icon :name="action.icon" class="w-4 h-4 text-gray-600" />
                <span class="text-sm text-gray-700">{{ action.label }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- User Menu -->
        <div class="relative">
          <button
            @click="toggleUserMenu"
            class="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <img 
              :src="user.avatar || '/default-avatar.png'" 
              :alt="user.name"
              class="w-8 h-8 rounded-full"
            />
            <div class="hidden md:block text-left">
              <p class="text-sm font-medium text-gray-800">{{ user.name }}</p>
              <p class="text-xs text-gray-600">Super Admin</p>
            </div>
            <Icon name="chevron-down" class="w-4 h-4 text-gray-600" />
          </button>
          
          <!-- User Menu Dropdown -->
          <div 
            v-if="showUserMenu"
            class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
          >
            <div class="p-2">
              <router-link 
                to="/profile" 
                class="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Icon name="user" class="w-4 h-4 text-gray-600" />
                <span class="text-sm text-gray-700">Profile</span>
              </router-link>
              <router-link 
                to="/settings" 
                class="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Icon name="cog" class="w-4 h-4 text-gray-600" />
                <span class="text-sm text-gray-700">Settings</span>
              </router-link>
              <hr class="my-2 border-gray-200" />
              <button 
                @click="logout"
                class="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors text-red-600"
              >
                <Icon name="logout" class="w-4 h-4" />
                <span class="text-sm">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Icon from '@/components/ui/Icon.vue'

const router = useRouter()
const authStore = useAuthStore()

// Reactive state
const searchQuery = ref('')
const showNotifications = ref(false)
const showQuickActions = ref(false)
const showUserMenu = ref(false)
const unreadNotifications = ref(5)
const systemStatus = ref('Operational')

// Environment detection
const environment = computed(() => {
  return import.meta.env.MODE || 'development'
})

const environmentBadgeClass = computed(() => {
  switch (environment.value) {
    case 'production':
      return 'bg-green-100 text-green-800'
    case 'staging':
      return 'bg-yellow-100 text-yellow-800'
    default:
      return 'bg-blue-100 text-blue-800'
  }
})

const systemStatusClass = computed(() => {
  switch (systemStatus.value) {
    case 'Operational':
      return 'bg-green-500'
    case 'Degraded':
      return 'bg-yellow-500'
    case 'Down':
      return 'bg-red-500'
    default:
      return 'bg-gray-500'
  }
})

// User data
const user = computed(() => authStore.user || {
  name: 'Super Admin',
  avatar: null
})

// Mock notifications
const notifications = ref([
  {
    id: 1,
    title: 'System Alert',
    message: 'High CPU usage detected on server cluster',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    read: false
  },
  {
    id: 2,
    title: 'New User Registration',
    message: '15 new users registered in the last hour',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    read: false
  }
])

// Quick actions
const quickActions = ref([
  { id: 1, label: 'Create User', icon: 'user-plus', action: 'create-user' },
  { id: 2, label: 'System Backup', icon: 'database', action: 'backup' },
  { id: 3, label: 'Clear Cache', icon: 'refresh', action: 'clear-cache' },
  { id: 4, label: 'View Logs', icon: 'document-text', action: 'view-logs' }
])

// Methods
const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  showQuickActions.value = false
  showUserMenu.value = false
}

const toggleQuickActions = () => {
  showQuickActions.value = !showQuickActions.value
  showNotifications.value = false
  showUserMenu.value = false
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
  showNotifications.value = false
  showQuickActions.value = false
}

const performSearch = () => {
  if (searchQuery.value.trim()) {
    router.push(`/search?q=${encodeURIComponent(searchQuery.value)}`)
  }
}

const markAsRead = (notificationId: number) => {
  const notification = notifications.value.find(n => n.id === notificationId)
  if (notification) {
    notification.read = true
    unreadNotifications.value = Math.max(0, unreadNotifications.value - 1)
  }
}

const markAllAsRead = () => {
  notifications.value.forEach(n => n.read = true)
  unreadNotifications.value = 0
}

const executeQuickAction = (action: any) => {
  // Handle quick actions
  console.log('Executing quick action:', action.action)
  showQuickActions.value = false
}

const formatTime = (timestamp: Date) => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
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

// Close dropdowns when clicking outside
const handleClickOutside = (event: Event) => {
  const target = event.target as HTMLElement
  if (!target.closest('.relative')) {
    showNotifications.value = false
    showQuickActions.value = false
    showUserMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
/* Custom styles for header */
</style>



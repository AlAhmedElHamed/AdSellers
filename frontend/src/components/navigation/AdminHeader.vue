<template>
  <header class="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-50">
    <div class="flex items-center justify-between h-full px-4">
      <!-- Left Section: Logo & Sidebar Toggle -->
      <div class="flex items-center space-x-4">
        <!-- Sidebar Toggle -->
        <button
          @click="$emit('toggle-sidebar')"
          class="p-2 rounded-lg hover:bg-gray-100 transition-colors lg:hidden"
        >
          <Icon name="menu" class="w-5 h-5 text-gray-600" />
        </button>

        <!-- Logo -->
        <router-link to="/admin/dashboard" class="flex items-center space-x-2">
          <Icon name="shield" class="w-8 h-8 text-blue-600" />
          <span class="text-xl font-bold text-gray-800 hidden sm:block">
            AdSellers Admin
          </span>
        </router-link>

        <!-- Environment Badge -->
        <span 
          v-if="environment !== 'production'"
          class="px-2 py-1 text-xs font-medium rounded-full"
          :class="{
            'bg-yellow-100 text-yellow-800': environment === 'staging',
            'bg-red-100 text-red-800': environment === 'development'
          }"
        >
          {{ environment.toUpperCase() }}
        </span>
      </div>

      <!-- Center Section: Search -->
      <div class="hidden md:flex flex-1 max-w-md mx-8">
        <div class="relative w-full">
          <Icon 
            name="search" 
            class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" 
          />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search users, agencies, campaigns..."
            class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            @keydown.enter="handleSearch"
          />
        </div>
      </div>

      <!-- Right Section: Actions & User Menu -->
      <div class="flex items-center space-x-4">
        <!-- Quick Actions -->
        <div class="hidden lg:flex items-center space-x-2">
          <!-- Create User -->
          <button
            @click="navigateTo('/admin/users/create')"
            class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            title="Create User"
          >
            <Icon name="user-plus" class="w-5 h-5 text-gray-600" />
          </button>

          <!-- Create Agency -->
          <button
            @click="navigateTo('/admin/agencies/create')"
            class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            title="Create Agency"
          >
            <Icon name="building" class="w-5 h-5 text-gray-600" />
          </button>

          <!-- Reports -->
          <button
            @click="navigateTo('/admin/reports')"
            class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            title="View Reports"
          >
            <Icon name="chart-bar" class="w-5 h-5 text-gray-600" />
          </button>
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
              class="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center"
            >
              {{ unreadNotifications > 9 ? '9+' : unreadNotifications }}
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
                @click="handleNotificationClick(notification)"
              >
                <div class="flex items-start space-x-3">
                  <Icon 
                    :name="notification.icon" 
                    class="w-5 h-5 mt-0.5"
                    :class="notification.iconColor"
                  />
                  <div class="flex-1">
                    <p class="text-sm font-medium text-gray-800">
                      {{ notification.title }}
                    </p>
                    <p class="text-sm text-gray-600 mt-1">
                      {{ notification.message }}
                    </p>
                    <p class="text-xs text-gray-400 mt-2">
                      {{ formatTime(notification.timestamp) }}
                    </p>
                  </div>
                  <div 
                    v-if="!notification.read"
                    class="w-2 h-2 bg-blue-500 rounded-full"
                  />
                </div>
              </div>
            </div>
            <div class="p-4 border-t border-gray-200">
              <button 
                @click="navigateTo('/admin/notifications')"
                class="w-full text-center text-sm text-blue-600 hover:text-blue-800"
              >
                View All Notifications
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
              :src="user?.avatar || '/default-avatar.png'"
              :alt="user?.name"
              class="w-8 h-8 rounded-full"
            />
            <span class="hidden md:block text-sm font-medium text-gray-700">
              {{ user?.name }}
            </span>
            <Icon name="chevron-down" class="w-4 h-4 text-gray-500" />
          </button>

          <!-- User Dropdown -->
          <div 
            v-if="showUserMenu"
            class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
          >
            <div class="p-4 border-b border-gray-200">
              <p class="text-sm font-medium text-gray-800">{{ user?.name }}</p>
              <p class="text-sm text-gray-600">{{ user?.email }}</p>
              <p class="text-xs text-blue-600 mt-1">Administrator</p>
            </div>
            <nav class="py-2">
              <router-link
                to="/admin/profile"
                class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                @click="closeUserMenu"
              >
                <Icon name="user" class="w-4 h-4 mr-3" />
                Profile Settings
              </router-link>
              <router-link
                to="/admin/preferences"
                class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                @click="closeUserMenu"
              >
                <Icon name="cog" class="w-4 h-4 mr-3" />
                Preferences
              </router-link>
              <router-link
                to="/admin/activity"
                class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                @click="closeUserMenu"
              >
                <Icon name="clock" class="w-4 h-4 mr-3" />
                Activity Log
              </router-link>
              <hr class="my-2" />
              <button
                @click="handleLogout"
                class="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <Icon name="logout" class="w-4 h-4 mr-3" />
                Sign Out
              </button>
            </nav>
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

interface Props {
  sidebarCollapsed: boolean
}

interface Emits {
  'toggle-sidebar': []
}

defineProps<Props>()
defineEmits<Emits>()

const router = useRouter()
const authStore = useAuthStore()

// Reactive state
const searchQuery = ref('')
const showNotifications = ref(false)
const showUserMenu = ref(false)

// Computed properties
const user = computed(() => authStore.user)
const environment = computed(() => import.meta.env.VITE_APP_ENV || 'development')

// Mock notifications data
const notifications = ref([
  {
    id: 1,
    title: 'New Agency Registration',
    message: 'Digital Marketing Pro has submitted registration',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    read: false,
    icon: 'building',
    iconColor: 'text-green-500'
  },
  {
    id: 2,
    title: 'System Alert',
    message: 'High API usage detected for user john@example.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    read: false,
    icon: 'exclamation-triangle',
    iconColor: 'text-yellow-500'
  },
  {
    id: 3,
    title: 'Payment Issue',
    message: 'Failed payment for Agency ABC - requires attention',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
    read: true,
    icon: 'credit-card',
    iconColor: 'text-red-500'
  }
])

const unreadNotifications = computed(() => 
  notifications.value.filter(n => !n.read).length
)

// Methods
const navigateTo = (path: string) => {
  router.push(path)
  closeAllDropdowns()
}

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({
      path: '/admin/search',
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

const closeUserMenu = () => {
  showUserMenu.value = false
}

const closeAllDropdowns = () => {
  showNotifications.value = false
  showUserMenu.value = false
}

const handleNotificationClick = (notification: any) => {
  // Mark as read
  notification.read = true
  
  // Navigate based on notification type
  switch (notification.icon) {
    case 'building':
      navigateTo('/admin/agencies')
      break
    case 'exclamation-triangle':
      navigateTo('/admin/system/alerts')
      break
    case 'credit-card':
      navigateTo('/admin/billing')
      break
    default:
      navigateTo('/admin/notifications')
  }
}

const formatTime = (timestamp: Date) => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (minutes < 60) {
    return `${minutes}m ago`
  } else if (hours < 24) {
    return `${hours}h ago`
  } else {
    return `${days}d ago`
  }
}

const handleLogout = async () => {
  try {
    await authStore.logout()
    router.push('/auth/login')
  } catch (error) {
    console.error('Logout failed:', error)
  }
}

// Click outside handler
const handleClickOutside = (event: Event) => {
  const target = event.target as Element
  if (!target.closest('.relative')) {
    closeAllDropdowns()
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
/* Header specific styles */
</style>



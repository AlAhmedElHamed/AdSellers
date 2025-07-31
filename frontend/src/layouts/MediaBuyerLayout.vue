<template>
  <div class="media-buyer-layout min-h-screen bg-gray-50 dark:bg-gray-900">
    <!-- Sidebar -->
    <MediaBuyerSidebar 
      :is-collapsed="isSidebarCollapsed"
      @toggle-sidebar="toggleSidebar"
    />
    
    <!-- Main Content Area -->
    <div 
      class="main-content transition-all duration-300 ease-in-out"
      :class="{
        'ml-64': !isSidebarCollapsed,
        'ml-16': isSidebarCollapsed
      }"
    >
      <!-- Top Navigation Bar -->
      <header class="top-nav bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div class="flex items-center justify-between px-6 py-4">
          <!-- Left Section -->
          <div class="flex items-center space-x-4">
            <!-- Sidebar Toggle (Mobile) -->
            <button
              @click="toggleSidebar"
              class="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              <i class="fas fa-bars text-lg"></i>
            </button>
            
            <!-- Breadcrumb -->
            <nav class="hidden md:flex items-center space-x-2 text-sm">
              <router-link 
                to="/dashboard/media-buyer" 
                class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
              >
                Dashboard
              </router-link>
              <i class="fas fa-chevron-right text-gray-400 text-xs"></i>
              <span class="text-gray-900 dark:text-white font-medium">{{ currentPageTitle }}</span>
            </nav>
          </div>
          
          <!-- Right Section -->
          <div class="flex items-center space-x-4">
            <!-- Quick Actions -->
            <div class="hidden lg:flex items-center space-x-2">
              <button
                @click="createCampaign"
                class="px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
              >
                <i class="fas fa-plus mr-2"></i>
                New Campaign
              </button>
              
              <button
                @click="openOptimizationCenter"
                class="px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <i class="fas fa-chart-line mr-2"></i>
                Optimize
              </button>
            </div>
            
            <!-- Notifications -->
            <div class="relative">
              <button
                @click="toggleNotifications"
                class="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-700 transition-colors relative"
              >
                <i class="fas fa-bell text-lg"></i>
                <span 
                  v-if="unreadNotifications > 0"
                  class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center"
                >
                  {{ unreadNotifications > 9 ? '9+' : unreadNotifications }}
                </span>
              </button>
              
              <!-- Notifications Dropdown -->
              <div
                v-if="showNotifications"
                class="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50"
              >
                <div class="p-4 border-b border-gray-200 dark:border-gray-700">
                  <div class="flex items-center justify-between">
                    <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h3>
                    <button
                      @click="markAllAsRead"
                      class="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      Mark all read
                    </button>
                  </div>
                </div>
                
                <div class="max-h-96 overflow-y-auto">
                  <div
                    v-for="notification in notifications"
                    :key="notification.id"
                    class="p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    :class="{ 'bg-blue-50 dark:bg-blue-900/20': !notification.read }"
                  >
                    <div class="flex items-start space-x-3">
                      <div class="flex-shrink-0">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center" :class="getNotificationIconClass(notification.type)">
                          <i :class="getNotificationIcon(notification.type)" class="text-sm"></i>
                        </div>
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-gray-900 dark:text-white">{{ notification.title }}</p>
                        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ notification.message }}</p>
                        <p class="text-xs text-gray-400 dark:text-gray-500 mt-2">{{ notification.time }}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="p-4 text-center border-t border-gray-200 dark:border-gray-700">
                  <router-link 
                    to="/dashboard/media-buyer/notifications" 
                    class="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    View all notifications
                  </router-link>
                </div>
              </div>
            </div>
            
            <!-- Account Menu -->
            <div class="relative">
              <button
                @click="toggleAccountMenu"
                class="flex items-center space-x-2 p-2 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <img 
                  src="/images/default-avatar.png" 
                  alt="User Avatar" 
                  class="w-8 h-8 rounded-full"
                />
                <span class="hidden md:block text-sm font-medium">{{ userInfo.name }}</span>
                <i class="fas fa-chevron-down text-xs"></i>
              </button>
              
              <!-- Account Dropdown -->
              <div
                v-if="showAccountMenu"
                class="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50"
              >
                <div class="p-4 border-b border-gray-200 dark:border-gray-700">
                  <p class="text-sm font-medium text-gray-900 dark:text-white">{{ userInfo.name }}</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400">{{ userInfo.email }}</p>
                  <p class="text-xs text-blue-600 dark:text-blue-400 mt-1">Media Buyer</p>
                </div>
                
                <div class="py-2">
                  <router-link 
                    to="/profile" 
                    class="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <i class="fas fa-user mr-3"></i>
                    Profile Settings
                  </router-link>
                  
                  <router-link 
                    to="/dashboard/media-buyer/preferences" 
                    class="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <i class="fas fa-cog mr-3"></i>
                    Preferences
                  </router-link>
                  
                  <button
                    @click="toggleTheme"
                    class="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <i :class="isDarkMode ? 'fas fa-sun' : 'fas fa-moon'" class="mr-3"></i>
                    {{ isDarkMode ? 'Light Mode' : 'Dark Mode' }}
                  </button>
                  
                  <div class="border-t border-gray-200 dark:border-gray-700 mt-2 pt-2">
                    <button
                      @click="logout"
                      class="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <i class="fas fa-sign-out-alt mr-3"></i>
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      <!-- Page Content -->
      <main class="page-content">
        <router-view />
      </main>
    </div>
    
    <!-- Mobile Sidebar Overlay -->
    <div
      v-if="isSidebarCollapsed && showMobileOverlay"
      @click="closeMobileSidebar"
      class="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MediaBuyerSidebar from '@/components/media-buyer/MediaBuyerSidebar.vue'

// Router
const route = useRoute()
const router = useRouter()

// Reactive data
const isSidebarCollapsed = ref(false)
const showNotifications = ref(false)
const showAccountMenu = ref(false)
const showMobileOverlay = ref(false)
const isDarkMode = ref(false)
const unreadNotifications = ref(3)

// User info
const userInfo = ref({
  name: 'John Smith',
  email: 'john.smith@company.com',
  avatar: '/images/default-avatar.png'
})

// Notifications
const notifications = ref([
  {
    id: 1,
    type: 'campaign',
    title: 'Campaign Performance Alert',
    message: 'Summer Sale Campaign CTR dropped below 2%',
    time: '5 minutes ago',
    read: false
  },
  {
    id: 2,
    type: 'budget',
    title: 'Budget Alert',
    message: 'Brand Awareness Drive has spent 80% of budget',
    time: '1 hour ago',
    read: false
  },
  {
    id: 3,
    type: 'optimization',
    title: 'Optimization Suggestion',
    message: 'New optimization opportunities available',
    time: '2 hours ago',
    read: true
  },
  {
    id: 4,
    type: 'system',
    title: 'System Update',
    message: 'New features available in Creative Studio',
    time: '1 day ago',
    read: true
  }
])

// Computed properties
const currentPageTitle = computed(() => {
  const routeNames = {
    'media-buyer-dashboard': 'Overview',
    'media-buyer-campaigns': 'Campaign Overview',
    'media-buyer-campaign-creation': 'Campaign Creation',
    'media-buyer-optimization': 'Optimization Center',
    'media-buyer-creative-studio': 'Creative Studio',
    'media-buyer-analytics': 'Performance Analytics'
  }
  return routeNames[route.name as string] || 'Dashboard'
})

// Methods
const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
  if (window.innerWidth < 1024) {
    showMobileOverlay.value = !isSidebarCollapsed.value
  }
}

const closeMobileSidebar = () => {
  isSidebarCollapsed.value = true
  showMobileOverlay.value = false
}

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  showAccountMenu.value = false
}

const toggleAccountMenu = () => {
  showAccountMenu.value = !showAccountMenu.value
  showNotifications.value = false
}

const toggleTheme = () => {
  isDarkMode.value = !isDarkMode.value
  document.documentElement.classList.toggle('dark', isDarkMode.value)
  localStorage.setItem('theme', isDarkMode.value ? 'dark' : 'light')
}

const createCampaign = () => {
  router.push('/dashboard/media-buyer/campaign-creation')
}

const openOptimizationCenter = () => {
  router.push('/dashboard/media-buyer/optimization')
}

const markAllAsRead = () => {
  notifications.value.forEach(notification => {
    notification.read = true
  })
  unreadNotifications.value = 0
}

const getNotificationIconClass = (type: string) => {
  switch (type) {
    case 'campaign':
      return 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
    case 'budget':
      return 'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'
    case 'optimization':
      return 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'
    case 'system':
      return 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400'
    default:
      return 'bg-gray-100 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400'
  }
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'campaign': return 'fas fa-bullhorn'
    case 'budget': return 'fas fa-dollar-sign'
    case 'optimization': return 'fas fa-chart-line'
    case 'system': return 'fas fa-cog'
    default: return 'fas fa-bell'
  }
}

const logout = () => {
  // Handle logout logic
  router.push('/auth/login')
}

// Click outside handler
const handleClickOutside = (event: Event) => {
  const target = event.target as HTMLElement
  
  // Close notifications dropdown
  if (showNotifications.value && !target.closest('.relative')) {
    showNotifications.value = false
  }
  
  // Close account menu
  if (showAccountMenu.value && !target.closest('.relative')) {
    showAccountMenu.value = false
  }
}

// Responsive handler
const handleResize = () => {
  if (window.innerWidth >= 1024) {
    showMobileOverlay.value = false
    if (isSidebarCollapsed.value) {
      isSidebarCollapsed.value = false
    }
  }
}

// Lifecycle
onMounted(() => {
  // Initialize theme
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    isDarkMode.value = true
    document.documentElement.classList.add('dark')
  }
  
  // Add event listeners
  document.addEventListener('click', handleClickOutside)
  window.addEventListener('resize', handleResize)
  
  // Set initial sidebar state for mobile
  if (window.innerWidth < 1024) {
    isSidebarCollapsed.value = true
  }
})

onUnmounted(() => {
  // Remove event listeners
  document.removeEventListener('click', handleClickOutside)
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.media-buyer-layout {
  min-height: 100vh;
}

.main-content {
  min-height: 100vh;
}

.top-nav {
  backdrop-filter: blur(8px);
}

.page-content {
  min-height: calc(100vh - 73px);
}

/* Smooth transitions */
.main-content {
  transition: margin-left 0.3s ease-in-out;
}

/* Mobile responsive */
@media (max-width: 1023px) {
  .main-content {
    margin-left: 0 !important;
  }
}

/* Dropdown animations */
.absolute {
  animation: fadeInDown 0.2s ease-out;
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Notification badge pulse */
.absolute.-top-1.-right-1 {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}
</style>



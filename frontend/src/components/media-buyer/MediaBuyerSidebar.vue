<template>
  <aside 
    class="media-buyer-sidebar fixed left-0 top-0 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ease-in-out z-50"
    :class="{
      'w-64': !isCollapsed,
      'w-16': isCollapsed,
      '-translate-x-full lg:translate-x-0': isCollapsed && isMobile
    }"
  >
    <!-- Sidebar Header -->
    <div class="sidebar-header flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
      <div class="flex items-center space-x-3" :class="{ 'justify-center': isCollapsed }">
        <div class="flex-shrink-0">
          <img src="/images/adsellers-logo.png" alt="AdSellers" class="w-8 h-8" />
        </div>
        <div v-if="!isCollapsed" class="flex flex-col">
          <h1 class="text-lg font-bold text-gray-900 dark:text-white">AdSellers</h1>
          <span class="text-xs text-blue-600 dark:text-blue-400 font-medium">Media Buyer</span>
        </div>
      </div>
      
      <button
        v-if="!isCollapsed"
        @click="$emit('toggle-sidebar')"
        class="p-1 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-700 transition-colors"
      >
        <i class="fas fa-chevron-left text-sm"></i>
      </button>
    </div>
    
    <!-- Navigation Menu -->
    <nav class="sidebar-nav flex-1 overflow-y-auto py-4">
      <div class="px-3 space-y-1">
        <!-- Main Navigation -->
        <div class="mb-6">
          <h3 v-if="!isCollapsed" class="px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Dashboard
          </h3>
          
          <router-link
            v-for="item in mainNavItems"
            :key="item.name"
            :to="item.path"
            class="nav-item flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors group"
            :class="getNavItemClass(item.path)"
            :title="isCollapsed ? item.name : ''"
          >
            <i :class="item.icon" class="flex-shrink-0 text-lg" :class="{ 'mr-3': !isCollapsed }"></i>
            <span v-if="!isCollapsed" class="truncate">{{ item.name }}</span>
            <span v-if="!isCollapsed && item.badge" class="ml-auto">
              <span class="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200 text-xs font-medium px-2 py-1 rounded-full">
                {{ item.badge }}
              </span>
            </span>
          </router-link>
        </div>
        
        <!-- Campaign Management -->
        <div class="mb-6">
          <h3 v-if="!isCollapsed" class="px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Campaigns
          </h3>
          
          <router-link
            v-for="item in campaignNavItems"
            :key="item.name"
            :to="item.path"
            class="nav-item flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors group"
            :class="getNavItemClass(item.path)"
            :title="isCollapsed ? item.name : ''"
          >
            <i :class="item.icon" class="flex-shrink-0 text-lg" :class="{ 'mr-3': !isCollapsed }"></i>
            <span v-if="!isCollapsed" class="truncate">{{ item.name }}</span>
            <span v-if="!isCollapsed && item.badge" class="ml-auto">
              <span class="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200 text-xs font-medium px-2 py-1 rounded-full">
                {{ item.badge }}
              </span>
            </span>
          </router-link>
        </div>
        
        <!-- Tools & Analytics -->
        <div class="mb-6">
          <h3 v-if="!isCollapsed" class="px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Tools & Analytics
          </h3>
          
          <router-link
            v-for="item in toolsNavItems"
            :key="item.name"
            :to="item.path"
            class="nav-item flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors group"
            :class="getNavItemClass(item.path)"
            :title="isCollapsed ? item.name : ''"
          >
            <i :class="item.icon" class="flex-shrink-0 text-lg" :class="{ 'mr-3': !isCollapsed }"></i>
            <span v-if="!isCollapsed" class="truncate">{{ item.name }}</span>
            <span v-if="!isCollapsed && item.isNew" class="ml-auto">
              <span class="bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-200 text-xs font-medium px-2 py-1 rounded-full">
                New
              </span>
            </span>
          </router-link>
        </div>
        
        <!-- Quick Actions -->
        <div v-if="!isCollapsed" class="mb-6">
          <h3 class="px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Quick Actions
          </h3>
          
          <div class="space-y-2">
            <button
              @click="createCampaign"
              class="w-full flex items-center px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
            >
              <i class="fas fa-plus mr-3"></i>
              New Campaign
            </button>
            
            <button
              @click="openOptimizer"
              class="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <i class="fas fa-magic mr-3"></i>
              AI Optimizer
            </button>
          </div>
        </div>
        
        <!-- Performance Summary -->
        <div v-if="!isCollapsed" class="mb-6">
          <h3 class="px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Today's Performance
          </h3>
          
          <div class="px-3 space-y-3">
            <div class="performance-card bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg p-3">
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-medium text-blue-700 dark:text-blue-300">Active Campaigns</span>
                <i class="fas fa-bullhorn text-blue-600 dark:text-blue-400"></i>
              </div>
              <div class="text-lg font-bold text-blue-900 dark:text-blue-100">{{ performanceData.activeCampaigns }}</div>
              <div class="text-xs text-blue-600 dark:text-blue-400">{{ performanceData.campaignChange }}% vs yesterday</div>
            </div>
            
            <div class="performance-card bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg p-3">
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-medium text-green-700 dark:text-green-300">Total Spend</span>
                <i class="fas fa-dollar-sign text-green-600 dark:text-green-400"></i>
              </div>
              <div class="text-lg font-bold text-green-900 dark:text-green-100">${{ performanceData.totalSpend.toLocaleString() }}</div>
              <div class="text-xs text-green-600 dark:text-green-400">{{ performanceData.spendChange }}% vs yesterday</div>
            </div>
            
            <div class="performance-card bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg p-3">
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-medium text-purple-700 dark:text-purple-300">Avg. ROAS</span>
                <i class="fas fa-chart-line text-purple-600 dark:text-purple-400"></i>
              </div>
              <div class="text-lg font-bold text-purple-900 dark:text-purple-100">{{ performanceData.avgROAS }}x</div>
              <div class="text-xs text-purple-600 dark:text-purple-400">{{ performanceData.roasChange }}% vs yesterday</div>
            </div>
          </div>
        </div>
      </div>
    </nav>
    
    <!-- Sidebar Footer -->
    <div class="sidebar-footer border-t border-gray-200 dark:border-gray-700 p-4">
      <!-- Collapse Toggle -->
      <div class="flex items-center justify-center">
        <button
          @click="$emit('toggle-sidebar')"
          class="p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-700 transition-colors"
          :title="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        >
          <i :class="isCollapsed ? 'fas fa-chevron-right' : 'fas fa-chevron-left'" class="text-sm"></i>
        </button>
      </div>
      
      <!-- User Info (when expanded) -->
      <div v-if="!isCollapsed" class="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div class="flex items-center space-x-3">
          <img src="/images/default-avatar.png" alt="User" class="w-8 h-8 rounded-full" />
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900 dark:text-white truncate">John Smith</p>
            <p class="text-xs text-gray-500 dark:text-gray-400 truncate">Media Buyer</p>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// Props
interface Props {
  isCollapsed: boolean
}

const props = defineProps<Props>()

// Emits
defineEmits<{
  'toggle-sidebar': []
}>()

// Router
const route = useRoute()
const router = useRouter()

// Reactive data
const isMobile = ref(false)

// Performance data
const performanceData = ref({
  activeCampaigns: 12,
  campaignChange: 8.5,
  totalSpend: 15420,
  spendChange: 12.3,
  avgROAS: 4.2,
  roasChange: 5.7
})

// Navigation items
const mainNavItems = ref([
  {
    name: 'Overview',
    path: '/dashboard/media-buyer',
    icon: 'fas fa-tachometer-alt'
  },
  {
    name: 'Campaign Overview',
    path: '/dashboard/media-buyer/campaigns',
    icon: 'fas fa-bullhorn',
    badge: '12'
  }
])

const campaignNavItems = ref([
  {
    name: 'Campaign Creation',
    path: '/dashboard/media-buyer/campaign-creation',
    icon: 'fas fa-plus-circle'
  },
  {
    name: 'Optimization Center',
    path: '/dashboard/media-buyer/optimization',
    icon: 'fas fa-chart-line',
    badge: '3'
  }
])

const toolsNavItems = ref([
  {
    name: 'Creative Studio',
    path: '/dashboard/media-buyer/creative-studio',
    icon: 'fas fa-palette',
    isNew: true
  },
  {
    name: 'Performance Analytics',
    path: '/dashboard/media-buyer/analytics',
    icon: 'fas fa-chart-bar'
  },
  {
    name: 'A/B Testing',
    path: '/dashboard/media-buyer/ab-testing',
    icon: 'fas fa-flask'
  },
  {
    name: 'Audience Insights',
    path: '/dashboard/media-buyer/audience-insights',
    icon: 'fas fa-users'
  },
  {
    name: 'Competitor Analysis',
    path: '/dashboard/media-buyer/competitor-analysis',
    icon: 'fas fa-search'
  }
])

// Computed properties
const isCollapsed = computed(() => props.isCollapsed)

// Methods
const getNavItemClass = (path: string) => {
  const isActive = route.path === path || route.path.startsWith(path + '/')
  
  if (isActive) {
    return 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-200'
  }
  
  return 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200'
}

const createCampaign = () => {
  router.push('/dashboard/media-buyer/campaign-creation')
}

const openOptimizer = () => {
  router.push('/dashboard/media-buyer/optimization')
}

const checkMobile = () => {
  isMobile.value = window.innerWidth < 1024
}

// Lifecycle
onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})
</script>

<style scoped>
.media-buyer-sidebar {
  box-shadow: 0 0 15px rgba(0, 0, 0, 0.1);
}

.nav-item {
  position: relative;
  transition: all 0.2s ease;
}

.nav-item:hover {
  transform: translateX(2px);
}

.nav-item.router-link-active {
  transform: translateX(4px);
}

.nav-item.router-link-active::before {
  content: '';
  position: absolute;
  left: -12px;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 20px;
  background-color: #3B82F6;
  border-radius: 0 2px 2px 0;
}

.performance-card {
  transition: all 0.2s ease;
}

.performance-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.sidebar-nav {
  scrollbar-width: thin;
  scrollbar-color: #CBD5E0 transparent;
}

.sidebar-nav::-webkit-scrollbar {
  width: 4px;
}

.sidebar-nav::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background-color: #CBD5E0;
  border-radius: 2px;
}

.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background-color: #A0AEC0;
}

/* Mobile responsive */
@media (max-width: 1023px) {
  .media-buyer-sidebar {
    transform: translateX(-100%);
  }
  
  .media-buyer-sidebar:not(.w-16) {
    transform: translateX(0);
  }
}

/* Dark mode scrollbar */
.dark .sidebar-nav {
  scrollbar-color: #4A5568 transparent;
}

.dark .sidebar-nav::-webkit-scrollbar-thumb {
  background-color: #4A5568;
}

.dark .sidebar-nav::-webkit-scrollbar-thumb:hover {
  background-color: #2D3748;
}
</style>
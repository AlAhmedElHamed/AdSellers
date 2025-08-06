<template>
  <div class="recent-activities-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-blue-500">
          <Icon name="activity" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Recent Activities</h3>
          <p class="text-sm text-gray-500">System and user activities</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="refreshActivities" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
        <select 
          v-model="selectedFilter" 
          @change="applyFilter"
          class="text-xs border border-gray-300 rounded px-2 py-1"
        >
          <option value="all">All Activities</option>
          <option value="user">User Actions</option>
          <option value="system">System Events</option>
          <option value="security">Security Events</option>
          <option value="admin">Admin Actions</option>
        </select>
      </div>
    </div>

    <!-- Activity Stats -->
    <div class="grid grid-cols-4 gap-4 mb-6">
      <div class="text-center p-3 bg-blue-50 rounded-lg">
        <div class="text-xl font-bold text-blue-600">{{ todayActivities }}</div>
        <div class="text-xs text-blue-600 font-medium">Today</div>
      </div>
      <div class="text-center p-3 bg-green-50 rounded-lg">
        <div class="text-xl font-bold text-green-600">{{ userActivities }}</div>
        <div class="text-xs text-green-600 font-medium">User Actions</div>
      </div>
      <div class="text-center p-3 bg-purple-50 rounded-lg">
        <div class="text-xl font-bold text-purple-600">{{ systemActivities }}</div>
        <div class="text-xs text-purple-600 font-medium">System Events</div>
      </div>
      <div class="text-center p-3 bg-orange-50 rounded-lg">
        <div class="text-xl font-bold text-orange-600">{{ securityActivities }}</div>
        <div class="text-xs text-orange-600 font-medium">Security</div>
      </div>
    </div>

    <!-- Activities Timeline -->
    <div class="space-y-4 max-h-96 overflow-y-auto">
      <div v-for="activity in filteredActivities" :key="activity.id" 
           class="flex items-start space-x-4 p-4 hover:bg-gray-50 rounded-lg transition-colors">
        <!-- Activity Icon -->
        <div class="flex-shrink-0">
          <div class="p-2 rounded-full" :class="getActivityIconColor(activity.type)">
            <Icon :name="getActivityIcon(activity.type)" class="w-4 h-4" />
          </div>
        </div>
        
        <!-- Activity Content -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between mb-1">
            <h4 class="text-sm font-semibold text-gray-900">{{ activity.title }}</h4>
            <span class="text-xs text-gray-500">{{ formatTime(activity.timestamp) }}</span>
          </div>
          
          <p class="text-sm text-gray-600 mb-2">{{ activity.description }}</p>
          
          <div class="flex items-center space-x-4 text-xs text-gray-500">
            <span class="inline-flex items-center">
              <Icon name="user" class="w-3 h-3 mr-1" />
              {{ activity.user || 'System' }}
            </span>
            <span class="inline-flex items-center">
              <Icon name="map-pin" class="w-3 h-3 mr-1" />
              {{ activity.location || 'N/A' }}
            </span>
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                  :class="getActivityTypeColor(activity.type)">
              {{ activity.type.replace('-', ' ').toUpperCase() }}
            </span>
          </div>
          
          <!-- Activity Details -->
          <div v-if="activity.details" class="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600">
            <div v-for="(value, key) in activity.details" :key="key" class="flex justify-between">
              <span class="font-medium">{{ formatDetailKey(key) }}:</span>
              <span>{{ value }}</span>
            </div>
          </div>
        </div>
        
        <!-- Activity Status -->
        <div class="flex-shrink-0">
          <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                :class="getActivityStatusColor(activity.status)">
            {{ activity.status.toUpperCase() }}
          </span>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="filteredActivities.length === 0" class="text-center py-8">
      <Icon name="activity" class="w-12 h-12 text-gray-300 mx-auto mb-3" />
      <p class="text-gray-500">No activities found for the selected filter</p>
    </div>

    <!-- Load More -->
    <div v-if="hasMoreActivities" class="text-center mt-4">
      <button 
        @click="loadMoreActivities"
        :disabled="isLoadingMore"
        class="text-sm text-blue-600 hover:text-blue-800 font-medium"
      >
        {{ isLoadingMore ? 'Loading...' : 'Load More Activities' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useSuperAdminStore } from '@/stores/roleStores/superAdminStore'
import Icon from '@/components/ui/Icon.vue'

interface ActivityDetails {
  [key: string]: string | number
}

interface Activity {
  id: string
  title: string
  description: string
  type: 'user-action' | 'system-event' | 'security-event' | 'admin-action'
  status: 'success' | 'warning' | 'error' | 'info'
  user?: string
  location?: string
  timestamp: string
  details?: ActivityDetails
}

// Props
interface Props {
  refreshInterval?: number
  maxActivities?: number
}

const props = withDefaults(defineProps<Props>(), {
  refreshInterval: 60000, // 1 minute
  maxActivities: 20
})

// Store
const superAdminStore = useSuperAdminStore()

// Reactive data
const isRefreshing = ref(false)
const isLoadingMore = ref(false)
const selectedFilter = ref('all')
const hasMoreActivities = ref(true)
const activities = ref<Activity[]>([
  {
    id: '1',
    title: 'New User Registration',
    description: 'User john.doe@example.com completed registration',
    type: 'user-action',
    status: 'success',
    user: 'john.doe@example.com',
    location: 'New York, US',
    timestamp: '2024-01-15T10:30:00Z',
    details: {
      'Registration Method': 'Email',
      'Account Type': 'Agency',
      'Referral Source': 'Google Ads'
    }
  },
  {
    id: '2',
    title: 'System Backup Completed',
    description: 'Daily database backup completed successfully',
    type: 'system-event',
    status: 'success',
    timestamp: '2024-01-15T09:00:00Z',
    details: {
      'Backup Size': '2.4 GB',
      'Duration': '12 minutes',
      'Compression': '85%'
    }
  },
  {
    id: '3',
    title: 'Failed Login Attempt',
    description: 'Multiple failed login attempts detected',
    type: 'security-event',
    status: 'warning',
    location: 'Unknown',
    timestamp: '2024-01-15T08:45:00Z',
    details: {
      'IP Address': '192.168.1.100',
      'Attempts': '5',
      'Account': 'admin@adsellers.com'
    }
  },
  {
    id: '4',
    title: 'User Role Updated',
    description: 'Admin updated user permissions',
    type: 'admin-action',
    status: 'info',
    user: 'admin@adsellers.com',
    location: 'San Francisco, US',
    timestamp: '2024-01-15T08:15:00Z',
    details: {
      'Target User': 'jane.smith@agency.com',
      'Previous Role': 'Media Buyer',
      'New Role': 'Agency Admin'
    }
  },
  {
    id: '5',
    title: 'API Rate Limit Exceeded',
    description: 'Client exceeded API rate limits',
    type: 'system-event',
    status: 'error',
    timestamp: '2024-01-15T07:30:00Z',
    details: {
      'Client ID': 'client_12345',
      'Endpoint': '/api/campaigns',
      'Requests': '1000/hour'
    }
  }
])

// Computed properties
const todayActivities = computed(() => {
  const today = new Date().toDateString()
  return activities.value.filter(activity => 
    new Date(activity.timestamp).toDateString() === today
  ).length
})

const userActivities = computed(() => 
  activities.value.filter(activity => activity.type === 'user-action').length
)

const systemActivities = computed(() => 
  activities.value.filter(activity => activity.type === 'system-event').length
)

const securityActivities = computed(() => 
  activities.value.filter(activity => activity.type === 'security-event').length
)

const filteredActivities = computed(() => {
  let filtered = activities.value
  
  if (selectedFilter.value !== 'all') {
    if (selectedFilter.value === 'user') {
      filtered = filtered.filter(activity => activity.type === 'user-action')
    } else if (selectedFilter.value === 'system') {
      filtered = filtered.filter(activity => activity.type === 'system-event')
    } else if (selectedFilter.value === 'security') {
      filtered = filtered.filter(activity => activity.type === 'security-event')
    } else if (selectedFilter.value === 'admin') {
      filtered = filtered.filter(activity => activity.type === 'admin-action')
    }
  }
  
  return filtered.slice(0, props.maxActivities)
})

// Methods
const refreshActivities = async () => {
  isRefreshing.value = true
  try {
    // await superAdminStore.fetchRecentActivities()
    // Update local data with store data
  } catch (error) {
    console.error('Failed to refresh activities:', error)
  } finally {
    isRefreshing.value = false
  }
}

const applyFilter = () => {
  // Filter is applied via computed property
}

const loadMoreActivities = async () => {
  isLoadingMore.value = true
  try {
    // Load more activities from API
    // For now, just simulate loading
    await new Promise(resolve => setTimeout(resolve, 1000))
    hasMoreActivities.value = false
  } catch (error) {
    console.error('Failed to load more activities:', error)
  } finally {
    isLoadingMore.value = false
  }
}

const getActivityIcon = (type: string): string => {
  const icons = {
    'user-action': 'user',
    'system-event': 'server',
    'security-event': 'shield',
    'admin-action': 'settings'
  }
  return icons[type as keyof typeof icons] || 'activity'
}

const getActivityIconColor = (type: string): string => {
  const colors = {
    'user-action': 'bg-blue-100 text-blue-600',
    'system-event': 'bg-green-100 text-green-600',
    'security-event': 'bg-red-100 text-red-600',
    'admin-action': 'bg-purple-100 text-purple-600'
  }
  return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-600'
}

const getActivityTypeColor = (type: string): string => {
  const colors = {
    'user-action': 'bg-blue-100 text-blue-800',
    'system-event': 'bg-green-100 text-green-800',
    'security-event': 'bg-red-100 text-red-800',
    'admin-action': 'bg-purple-100 text-purple-800'
  }
  return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getActivityStatusColor = (status: string): string => {
  const colors = {
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const formatTime = (timestamp: string): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
}

const formatDetailKey = (key: string): string => {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
}

// Lifecycle
let refreshInterval: NodeJS.Timeout | null = null

onMounted(() => {
  refreshActivities()
  
  if (props.refreshInterval > 0) {
    refreshInterval = setInterval(refreshActivities, props.refreshInterval)
  }
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.recent-activities-card {
  min-height: 500px;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>



<template>
  <div class="user-activity-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-green-500">
          <Icon name="users" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">User Activity</h3>
          <p class="text-sm text-gray-500">Real-time user engagement metrics</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="refreshData" 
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
          v-model="selectedTimeframe" 
          @change="updateTimeframe"
          class="text-xs border border-gray-300 rounded px-2 py-1"
        >
          <option value="1h">Last Hour</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>
      </div>
    </div>

    <!-- Activity Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-blue-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">{{ activityStats.activeUsers }}</div>
        <div class="text-xs text-blue-600 font-medium">Active Users</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(activityStats.activeUsersChange)">{{ formatChange(activityStats.activeUsersChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ activityStats.newRegistrations }}</div>
        <div class="text-xs text-green-600 font-medium">New Users</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(activityStats.newRegistrationsChange)">{{ formatChange(activityStats.newRegistrationsChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-purple-50 rounded-lg">
        <div class="text-2xl font-bold text-purple-600">{{ activityStats.sessionsCount }}</div>
        <div class="text-xs text-purple-600 font-medium">Sessions</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(activityStats.sessionsChange)">{{ formatChange(activityStats.sessionsChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-orange-50 rounded-lg">
        <div class="text-2xl font-bold text-orange-600">{{ activityStats.avgSessionDuration }}</div>
        <div class="text-xs text-orange-600 font-medium">Avg Session</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(activityStats.sessionDurationChange)">{{ formatChange(activityStats.sessionDurationChange) }}</span>
        </div>
      </div>
    </div>

    <!-- Activity Chart -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-3">
        <h4 class="text-sm font-medium text-gray-700">Activity Timeline</h4>
        <div class="flex items-center space-x-4 text-xs">
          <div class="flex items-center space-x-1">
            <div class="w-3 h-3 bg-blue-500 rounded"></div>
            <span class="text-gray-600">Active Users</span>
          </div>
          <div class="flex items-center space-x-1">
            <div class="w-3 h-3 bg-green-500 rounded"></div>
            <span class="text-gray-600">New Users</span>
          </div>
        </div>
      </div>
      <div class="h-48 bg-gray-50 rounded-lg p-4">
        <!-- Chart placeholder - would integrate with actual charting library -->
        <div class="w-full h-full flex items-center justify-center text-gray-400">
          <div class="text-center">
            <Icon name="bar-chart" class="w-8 h-8 mx-auto mb-2" />
            <p class="text-sm">Activity Chart</p>
            <p class="text-xs">{{ selectedTimeframe }} timeframe</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent User Actions -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-3">
        <h4 class="text-sm font-medium text-gray-700">Recent User Actions</h4>
        <button class="text-xs text-blue-600 hover:text-blue-800 font-medium">
          View All
        </button>
      </div>
      <div class="space-y-3 max-h-64 overflow-y-auto">
        <div v-for="action in recentActions" :key="action.id" 
             class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
          <div class="flex items-center space-x-3">
            <div class="p-2 rounded-full" :class="getActionIconColor(action.type)">
              <Icon :name="getActionIcon(action.type)" class="w-4 h-4" />
            </div>
            <div>
              <div class="text-sm font-medium text-gray-900">{{ action.description }}</div>
              <div class="text-xs text-gray-500">{{ action.user }} • {{ formatTime(action.timestamp) }}</div>
            </div>
          </div>
          <div class="text-right">
            <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                  :class="getActionTypeColor(action.type)">
              {{ action.type.replace('-', ' ').toUpperCase() }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- User Engagement Metrics -->
    <div>
      <h4 class="text-sm font-medium text-gray-700 mb-3">Engagement Metrics</h4>
      <div class="grid grid-cols-2 gap-4">
        <div class="p-3 border border-gray-200 rounded-lg">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm text-gray-600">Bounce Rate</span>
            <span class="text-sm font-semibold text-gray-900">{{ engagementMetrics.bounceRate }}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div class="bg-red-500 h-2 rounded-full transition-all duration-500" 
                 :style="{ width: `${engagementMetrics.bounceRate}%` }"></div>
          </div>
        </div>
        <div class="p-3 border border-gray-200 rounded-lg">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm text-gray-600">Page Views/Session</span>
            <span class="text-sm font-semibold text-gray-900">{{ engagementMetrics.pageViewsPerSession }}</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div class="bg-blue-500 h-2 rounded-full transition-all duration-500" 
                 :style="{ width: `${(engagementMetrics.pageViewsPerSession / 10) * 100}%` }"></div>
          </div>
        </div>
        <div class="p-3 border border-gray-200 rounded-lg">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm text-gray-600">Return Rate</span>
            <span class="text-sm font-semibold text-gray-900">{{ engagementMetrics.returnRate }}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div class="bg-green-500 h-2 rounded-full transition-all duration-500" 
                 :style="{ width: `${engagementMetrics.returnRate}%` }"></div>
          </div>
        </div>
        <div class="p-3 border border-gray-200 rounded-lg">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm text-gray-600">Conversion Rate</span>
            <span class="text-sm font-semibold text-gray-900">{{ engagementMetrics.conversionRate }}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div class="bg-purple-500 h-2 rounded-full transition-all duration-500" 
                 :style="{ width: `${engagementMetrics.conversionRate * 10}%` }"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icon from '@/components/ui/Icon.vue'

interface UserAction {
  id: string
  description: string
  user: string
  type: 'login' | 'registration' | 'campaign-create' | 'payment' | 'logout'
  timestamp: string
}

interface ActivityStats {
  activeUsers: number
  activeUsersChange: number
  newRegistrations: number
  newRegistrationsChange: number
  sessionsCount: number
  sessionsChange: number
  avgSessionDuration: string
  sessionDurationChange: number
}

interface EngagementMetrics {
  bounceRate: number
  pageViewsPerSession: number
  returnRate: number
  conversionRate: number
}

// Props
interface Props {
  refreshInterval?: number
}

const props = withDefaults(defineProps<Props>(), {
  refreshInterval: 30000 // 30 seconds
})

// Reactive data
const isRefreshing = ref(false)
const selectedTimeframe = ref('24h')
const activityStats = ref<ActivityStats>({
  activeUsers: 1247,
  activeUsersChange: 12.5,
  newRegistrations: 89,
  newRegistrationsChange: -3.2,
  sessionsCount: 3456,
  sessionsChange: 8.7,
  avgSessionDuration: '12m 34s',
  sessionDurationChange: 5.1
})

const engagementMetrics = ref<EngagementMetrics>({
  bounceRate: 32,
  pageViewsPerSession: 4.2,
  returnRate: 68,
  conversionRate: 3.4
})

const recentActions = ref<UserAction[]>([
  {
    id: '1',
    description: 'Created new Facebook campaign',
    user: 'john.doe@agency.com',
    type: 'campaign-create',
    timestamp: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    description: 'Completed payment for Pro plan',
    user: 'jane.smith@company.com',
    type: 'payment',
    timestamp: '2024-01-15T10:25:00Z'
  },
  {
    id: '3',
    description: 'New user registration',
    user: 'mike.wilson@startup.com',
    type: 'registration',
    timestamp: '2024-01-15T10:20:00Z'
  },
  {
    id: '4',
    description: 'User login from mobile app',
    user: 'sarah.jones@media.com',
    type: 'login',
    timestamp: '2024-01-15T10:15:00Z'
  },
  {
    id: '5',
    description: 'User session ended',
    user: 'alex.brown@digital.com',
    type: 'logout',
    timestamp: '2024-01-15T10:10:00Z'
  }
])

// Methods
const refreshData = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    // Update data from API
  } catch (error) {
    console.error('Failed to refresh user activity data:', error)
  } finally {
    isRefreshing.value = false
  }
}

const updateTimeframe = () => {
  // Update data based on selected timeframe
  refreshData()
}

const getChangeColor = (change: number): string => {
  if (change > 0) return 'text-green-600'
  if (change < 0) return 'text-red-600'
  return 'text-gray-600'
}

const formatChange = (change: number): string => {
  const sign = change > 0 ? '+' : ''
  return `${sign}${change.toFixed(1)}%`
}

const getActionIcon = (type: string): string => {
  const icons = {
    'login': 'log-in',
    'registration': 'user-plus',
    'campaign-create': 'plus-circle',
    'payment': 'credit-card',
    'logout': 'log-out'
  }
  return icons[type as keyof typeof icons] || 'activity'
}

const getActionIconColor = (type: string): string => {
  const colors = {
    'login': 'bg-blue-100 text-blue-600',
    'registration': 'bg-green-100 text-green-600',
    'campaign-create': 'bg-purple-100 text-purple-600',
    'payment': 'bg-yellow-100 text-yellow-600',
    'logout': 'bg-gray-100 text-gray-600'
  }
  return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-600'
}

const getActionTypeColor = (type: string): string => {
  const colors = {
    'login': 'bg-blue-100 text-blue-800',
    'registration': 'bg-green-100 text-green-800',
    'campaign-create': 'bg-purple-100 text-purple-800',
    'payment': 'bg-yellow-100 text-yellow-800',
    'logout': 'bg-gray-100 text-gray-800'
  }
  return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800'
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

// Lifecycle
let refreshInterval: NodeJS.Timeout | null = null

onMounted(() => {
  refreshData()
  
  if (props.refreshInterval > 0) {
    refreshInterval = setInterval(refreshData, props.refreshInterval)
  }
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.user-activity-card {
  min-height: 600px;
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



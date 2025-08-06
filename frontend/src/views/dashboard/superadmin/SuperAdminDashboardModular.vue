<template>
  <div class="super-admin-dashboard p-6">
    <!-- Page Header -->
    <div class="flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          <i class="fas fa-tachometer-alt mr-2 text-indigo-600"></i>
          Super Admin Dashboard
        </h1>
        <p class="text-gray-600 dark:text-gray-400 mt-1">
          Complete system overview and management for AdSellers platform
        </p>
      </div>
      <div class="flex space-x-3">
        <button 
          @click="refreshData" 
          class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center"
          :disabled="isRefreshing"
        >
          <i class="fas fa-sync-alt mr-2" :class="{ 'animate-spin': isRefreshing }"></i>
          Refresh Dashboard
        </button>
        <button 
          @click="exportDashboard('pdf', { start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), end: new Date() })" 
          class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center"
        >
          <i class="fas fa-download mr-2"></i>
          Export Report
        </button>
      </div>
    </div>

    <!-- System Status Banner -->
    <div 
      class="p-4 mb-6 rounded-lg border flex items-center"
      :class="{
        'bg-green-50 dark:bg-green-900/20 border-green-500': systemHealthData?.status === 'healthy',
        'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500': systemHealthData?.status === 'warning',
        'bg-red-50 dark:bg-red-900/20 border-red-500': systemHealthData?.status === 'critical'
      }"
    >
      <div class="mr-4 text-2xl"
        :class="{
          'text-green-500': systemHealthData?.status === 'healthy',
          'text-yellow-500': systemHealthData?.status === 'warning',
          'text-red-500': systemHealthData?.status === 'critical'
        }"
      >
        <i 
          :class="{
            'fas fa-check-circle': systemHealthData?.status === 'healthy',
            'fas fa-exclamation-triangle': systemHealthData?.status === 'warning',
            'fas fa-times-circle': systemHealthData?.status === 'critical'
          }"
        ></i>
      </div>
      <div class="flex-1">
        <h3 class="font-semibold text-gray-900 dark:text-white">
          {{ systemStatusTitle }}
        </h3>
        <p class="text-gray-600 dark:text-gray-400">
          {{ systemStatusMessage }}
        </p>
      </div>
      <div v-if="systemHealthData?.status !== 'healthy'">
        <button class="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors text-sm">
          View Details
        </button>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <MetricCard
        title="Total Users"
        :value="metrics?.totalUsers || 0"
        icon="fas fa-users"
        color="bg-blue-500"
        :change="metrics?.userGrowth || 0"
        change-label="vs last month"
      />
      
      <MetricCard
        title="Active Teams"
        :value="metrics?.activeTeams || 0"
        icon="fas fa-user-friends"
        color="bg-green-500"
        :change="metrics?.teamGrowth || 0"
        change-label="vs last month"
      />
      
      <MetricCard
        title="System Health"
        :value="formatUptime(systemHealthData?.uptime || 0)"
        icon="fas fa-heartbeat"
        color="bg-purple-500"
        :status="systemHealthData?.status || 'healthy'"
      />
      
      <MetricCard
        title="Total Revenue"
        :value="formatCurrency(metrics?.totalRevenue || 0)"
        icon="fas fa-chart-line"
        color="bg-indigo-500"
        :change="metrics?.revenueGrowth || 0"
        change-label="vs last month"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- System Health Monitor -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6 lg:col-span-3">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-server mr-2 text-indigo-500"></i>
          System Health Monitor
        </h3>
        <div v-if="isLoading" class="animate-pulse space-y-4">
          <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
          <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          <div class="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
        <div v-else-if="systemHealthData" class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <div class="text-sm text-gray-500 dark:text-gray-400">Response Time</div>
            <div class="text-xl font-semibold text-gray-900 dark:text-white">{{ systemHealthData.responseTime }}ms</div>
          </div>
          <div class="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <div class="text-sm text-gray-500 dark:text-gray-400">Error Rate</div>
            <div class="text-xl font-semibold text-gray-900 dark:text-white">{{ systemHealthData.errorRate }}%</div>
          </div>
          <div class="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <div class="text-sm text-gray-500 dark:text-gray-400">Active Users</div>
            <div class="text-xl font-semibold text-gray-900 dark:text-white">{{ systemHealthData.activeUsers }}</div>
          </div>
          <div class="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <div class="text-sm text-gray-500 dark:text-gray-400">System Load</div>
            <div class="text-xl font-semibold text-gray-900 dark:text-white">{{ systemHealthData.systemLoad }}%</div>
          </div>
          <div class="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <div class="text-sm text-gray-500 dark:text-gray-400">Memory Usage</div>
            <div class="text-xl font-semibold text-gray-900 dark:text-white">{{ systemHealthData.memoryUsage }}%</div>
          </div>
          <div class="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <div class="text-sm text-gray-500 dark:text-gray-400">Disk Usage</div>
            <div class="text-xl font-semibold text-gray-900 dark:text-white">{{ systemHealthData.diskUsage }}%</div>
          </div>
        </div>
        <div v-else class="text-gray-600 dark:text-gray-400 text-center py-4">
          No system health data available
        </div>
      </div>

      <!-- Recent User Activity -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6 lg:col-span-2">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-user-clock mr-2 text-indigo-500"></i>
          Recent User Activity
        </h3>
        <div v-if="isLoading" class="animate-pulse space-y-4">
          <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
        <div v-else-if="userActivityData && userActivityData.length > 0" class="space-y-3 max-h-64 overflow-y-auto">
          <div v-for="activity in userActivityData" :key="activity.userId" class="p-3 border-l-4 border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 rounded">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <div class="text-sm font-medium text-gray-900 dark:text-white">{{ activity.userName }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400">{{ activity.email }}</div>
                <div class="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  Last login: {{ formatRelativeTime(activity.lastLogin) }}
                </div>
              </div>
              <span :class="{
                'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300': activity.status === 'active',
                'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300': activity.status === 'inactive',
                'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300': activity.status === 'suspended'
              }" class="px-2 py-1 rounded-full text-xs font-medium capitalize">
                {{ activity.status }}
              </span>
            </div>
          </div>
        </div>
        <div v-else class="text-gray-600 dark:text-gray-400 text-center py-4">
          No recent user activity
        </div>
      </div>

      <!-- Team Performance -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-users-cog mr-2 text-indigo-500"></i>
          Team Performance
        </h3>
        <div v-if="isLoading" class="animate-pulse space-y-4">
          <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
        <div v-else-if="teamPerformanceData && teamPerformanceData.length > 0" class="space-y-3 max-h-64 overflow-y-auto">
          <div v-for="team in teamPerformanceData" :key="team.teamId" class="p-3 border border-gray-200 dark:border-gray-700 rounded">
            <div class="font-medium text-gray-900 dark:text-white">{{ team.teamName }}</div>
            <div class="grid grid-cols-2 gap-2 mt-2 text-sm">
              <div>
                <span class="text-gray-500 dark:text-gray-400">Revenue:</span>
                <span class="font-medium text-gray-900 dark:text-white">{{ formatCurrency(team.totalRevenue) }}</span>
              </div>
              <div>
                <span class="text-gray-500 dark:text-gray-400">ROAS:</span>
                <span class="font-medium text-gray-900 dark:text-white">{{ team.averageROAS.toFixed(2) }}x</span>
              </div>
              <div>
                <span class="text-gray-500 dark:text-gray-400">Campaigns:</span>
                <span class="font-medium text-gray-900 dark:text-white">{{ team.campaignCount }}</span>
              </div>
              <div>
                <span class="text-gray-500 dark:text-gray-400">Growth:</span>
                <span :class="{
                  'text-green-600 dark:text-green-400': team.growth > 0,
                  'text-red-600 dark:text-red-400': team.growth < 0,
                  'text-gray-600 dark:text-gray-400': team.growth === 0
                }">{{ team.growth > 0 ? '+' : '' }}{{ team.growth }}%</span>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="text-gray-600 dark:text-gray-400 text-center py-4">
          No team performance data available
        </div>
      </div>

      <!-- System Alerts -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6 lg:col-span-3">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-bell mr-2 text-indigo-500"></i>
          System Alerts
        </h3>
        <div v-if="isLoading" class="animate-pulse space-y-4">
          <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
        <div v-else-if="alertsData && alertsData.length > 0" class="space-y-3 max-h-64 overflow-y-auto">
          <div v-for="alert in alertsData.slice(0, 4)" :key="alert.id" class="p-3 border-l-4 rounded" :class="{
            'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20': alert.type === 'warning',
            'border-blue-500 bg-blue-50 dark:bg-blue-900/20': alert.type === 'info',
            'border-red-500 bg-red-50 dark:bg-red-900/20': alert.type === 'error',
            'border-green-500 bg-green-50 dark:bg-green-900/20': alert.type === 'success'
          }">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <div class="text-sm font-medium text-gray-900 dark:text-white">{{ alert.title }}</div>
                <div class="text-sm text-gray-600 dark:text-gray-300 mt-1">{{ alert.message }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ formatRelativeTime(alert.timestamp) }}</div>
              </div>
              <span :class="{
                'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300': alert.priority === 'medium',
                'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300': alert.priority === 'high' || alert.priority === 'critical',
                'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300': alert.priority === 'low'
              }" class="px-2 py-1 rounded-full text-xs font-medium capitalize">
                {{ alert.priority }}
              </span>
            </div>
          </div>
        </div>
        <div v-else class="text-gray-600 dark:text-gray-400 text-center py-4">
          No active alerts
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-bolt mr-2 text-indigo-500"></i>
          Quick Actions
        </h3>
        <div v-if="isLoading" class="space-y-2">
          <div class="h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div class="h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div class="h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
        <div v-else-if="quickActions && quickActions.length > 0" class="space-y-2">
          <button 
            v-for="action in quickActions" 
            :key="action.id"
            @click="handleQuickAction(action)"
            class="w-full flex items-center justify-between p-3 text-left border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div class="flex items-center">
              <i :class="[action.icon, 'mr-3 text-indigo-500']"></i>
              <div>
                <div class="font-medium text-gray-900 dark:text-white">{{ action.title }}</div>
                <div class="text-sm text-gray-500 dark:text-gray-400">{{ action.description }}</div>
              </div>
            </div>
            <i class="fas fa-chevron-right text-gray-400"></i>
          </button>
        </div>
        <div v-else class="text-gray-600 dark:text-gray-400 text-center py-4">
          No quick actions available
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDashboardData } from '@/composables/useDashboardData'
import MetricCard from '@/components/dashboard/MetricCard.vue'
import { useRouter } from 'vue-router'

// Initialize router for navigation
const router = useRouter()

// Initialize dashboard data with role-specific options
const {
  isLoading,
  isRefreshing,
  metrics,
  roleSpecificData,
  notifications,
  quickActions,
  refreshData,
  exportDashboard
} = useDashboardData({
  role: 'super_admin',
  autoRefresh: true,
  enableRealtime: true
})

// Computed properties for dashboard widgets
const systemHealthData = computed(() => {
  return roleSpecificData.value?.systemHealth || null
})

const userActivityData = computed(() => {
  return roleSpecificData.value?.userActivity || []
})

const teamPerformanceData = computed(() => {
  return roleSpecificData.value?.teamPerformance || []
})

const alertsData = computed(() => {
  return roleSpecificData.value?.alerts || notifications.value || []
})

// System status computed properties
const systemStatusTitle = computed(() => {
  if (!systemHealthData.value) return 'System Status Unknown'
  
  switch (systemHealthData.value.status) {
    case 'healthy':
      return 'All Systems Operational'
    case 'warning':
      return 'System Performance Degraded'
    case 'critical':
      return 'Critical System Issues'
    default:
      return 'System Status Unknown'
  }
})

const systemStatusMessage = computed(() => {
  if (!systemHealthData.value) return 'Unable to retrieve system status'
  
  switch (systemHealthData.value.status) {
    case 'healthy':
      return 'All platform services are running normally with no detected issues.'
    case 'warning':
      return 'Some services are experiencing degraded performance. Technical team has been notified.'
    case 'critical':
      return 'Critical system issues detected. Immediate attention required.'
    default:
      return 'Unable to retrieve detailed system status'
  }
})

// Utility functions
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

function formatUptime(uptimeDays: number): string {
  if (uptimeDays < 1) {
    const hours = Math.floor(uptimeDays * 24)
    return `${hours} hours`
  } else if (uptimeDays < 30) {
    return `${Math.floor(uptimeDays)} days`
  } else {
    const months = Math.floor(uptimeDays / 30)
    const days = Math.floor(uptimeDays % 30)
    return `${months} month${months > 1 ? 's' : ''}${days > 0 ? `, ${days} day${days > 1 ? 's' : ''}` : ''}`
  }
}

function formatRelativeTime(date: Date): string {
  if (!date) return 'Unknown'
  
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - new Date(date).getTime()) / 1000)
  
  if (diffInSeconds < 60) return 'Just now'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`
  
  return new Date(date).toLocaleDateString()
}

// Event handlers
function handleQuickAction(action: any) {
  if (action.url) {
    router.push(action.url)
  }
}
</script>

<style scoped>
.super-admin-dashboard {
  @apply p-6;
}
</style>

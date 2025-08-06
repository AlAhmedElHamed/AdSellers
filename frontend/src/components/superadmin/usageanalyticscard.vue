<template>
  <div class="usage-analytics-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 bg-blue-500 rounded-lg">
          <Icon name="bar-chart" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Usage Analytics</h3>
          <p class="text-sm text-gray-500">Platform usage and performance metrics</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <select 
          v-model="selectedTimeRange" 
          @change="updateAnalytics"
          class="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
        <button 
          @click="refreshAnalytics" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
      </div>
    </div>

    <!-- Key Metrics Grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div 
        v-for="metric in keyMetrics" 
        :key="metric.label"
        class="bg-gray-50 rounded-lg p-4"
      >
        <div class="flex items-center justify-between mb-2">
          <Icon :name="metric.icon" class="w-5 h-5 text-gray-600" />
          <span 
            class="text-xs px-2 py-1 rounded-full" 
            :class="metric.trend === 'up' ? 'bg-green-100 text-green-800' : 
                   metric.trend === 'down' ? 'bg-red-100 text-red-800' : 
                   'bg-gray-100 text-gray-800'"
          >
            <Icon 
              :name="metric.trend === 'up' ? 'trending-up' : 
                     metric.trend === 'down' ? 'trending-down' : 'minus'"
              class="w-3 h-3 inline mr-1"
            />
            {{ metric.change }}
          </span>
        </div>
        <div class="text-2xl font-bold text-gray-900 mb-1">{{ metric.value }}</div>
        <div class="text-sm text-gray-600">{{ metric.label }}</div>
      </div>
    </div>

    <!-- Usage Chart -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Usage Trends</h4>
      <div class="h-48 bg-gray-50 rounded-lg p-4 flex items-end justify-between space-x-1">
        <div 
          v-for="(point, index) in chartData" 
          :key="index"
          class="bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600 cursor-pointer"
          :style="{ height: `${(point.value / maxChartValue) * 100}%`, width: '100%' }"
          :title="`${point.label}: ${point.value} users`"
        ></div>
      </div>
      <div class="flex justify-between text-xs text-gray-500 mt-2">
        <span>{{ chartData[0]?.label }}</span>
        <span>{{ chartData[Math.floor(chartData.length / 2)]?.label }}</span>
        <span>{{ chartData[chartData.length - 1]?.label }}</span>
      </div>
    </div>

    <!-- User Activity Breakdown -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">User Activity Breakdown</h4>
      <div class="space-y-3">
        <div 
          v-for="activity in userActivities" 
          :key="activity.type"
          class="flex items-center justify-between"
        >
          <div class="flex items-center space-x-3">
            <div 
              class="w-3 h-3 rounded-full" 
              :style="{ backgroundColor: activity.color }"
            ></div>
            <span class="text-sm text-gray-700">{{ activity.type }}</span>
          </div>
          <div class="flex items-center space-x-2">
            <span class="text-sm font-medium text-gray-900">{{ activity.count }}</span>
            <span class="text-xs text-gray-500">({{ activity.percentage }}%)</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Metrics -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Performance Metrics</h4>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div 
          v-for="perf in performanceMetrics" 
          :key="perf.metric"
          class="bg-gray-50 rounded-lg p-3"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm text-gray-700">{{ perf.metric }}</span>
            <span class="text-sm font-medium" :class="perf.status === 'good' ? 'text-green-600' : 
                                                     perf.status === 'warning' ? 'text-yellow-600' : 
                                                     'text-red-600'">
              {{ perf.value }}
            </span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-1.5">
            <div 
              class="h-1.5 rounded-full transition-all duration-500" 
              :class="perf.status === 'good' ? 'bg-green-500' : 
                      perf.status === 'warning' ? 'bg-yellow-500' : 
                      'bg-red-500'"
              :style="{ width: `${perf.percentage}%` }"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Resource Usage -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Resource Usage</h4>
      <div class="space-y-3">
        <div 
          v-for="resource in resourceUsage" 
          :key="resource.name"
          class="flex items-center justify-between"
        >
          <div class="flex items-center space-x-3">
            <Icon :name="resource.icon" class="w-4 h-4 text-gray-600" />
            <span class="text-sm text-gray-700">{{ resource.name }}</span>
          </div>
          <div class="flex items-center space-x-3">
            <div class="w-24 bg-gray-200 rounded-full h-2">
              <div 
                class="h-2 rounded-full transition-all duration-500" 
                :class="resource.usage > 80 ? 'bg-red-500' : 
                        resource.usage > 60 ? 'bg-yellow-500' : 
                        'bg-green-500'"
                :style="{ width: `${resource.usage}%` }"
              ></div>
            </div>
            <span class="text-sm font-medium text-gray-900 w-12 text-right">
              {{ resource.usage }}%
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="text-sm text-gray-600">
          <Icon name="clock" class="w-4 h-4 inline mr-1" />
          Last updated: {{ lastUpdated }}
        </div>
        <div class="flex space-x-2">
          <button 
            @click="exportAnalytics"
            class="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Export Data
          </button>
          <button 
            @click="viewDetailedReport"
            class="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
          >
            Detailed Report
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import Icon from '@/components/ui/Icon.vue'

interface KeyMetric {
  label: string
  value: string
  icon: string
  trend: 'up' | 'down' | 'stable'
  change: string
}

interface ChartDataPoint {
  label: string
  value: number
}

interface UserActivity {
  type: string
  count: number
  percentage: number
  color: string
}

interface PerformanceMetric {
  metric: string
  value: string
  percentage: number
  status: 'good' | 'warning' | 'critical'
}

interface ResourceUsage {
  name: string
  icon: string
  usage: number
}

// Reactive data
const selectedTimeRange = ref('24h')
const isRefreshing = ref(false)
const lastUpdated = ref(new Date().toLocaleTimeString())

const keyMetrics = ref<KeyMetric[]>([
  {
    label: 'Active Users',
    value: '2,847',
    icon: 'users',
    trend: 'up',
    change: '+12.5%'
  },
  {
    label: 'API Requests',
    value: '1.2M',
    icon: 'activity',
    trend: 'up',
    change: '+8.3%'
  },
  {
    label: 'Response Time',
    value: '245ms',
    icon: 'zap',
    trend: 'down',
    change: '-5.2%'
  },
  {
    label: 'Error Rate',
    value: '0.12%',
    icon: 'alert-triangle',
    trend: 'down',
    change: '-2.1%'
  }
])

const chartData = ref<ChartDataPoint[]>([
  { label: '00:00', value: 1200 },
  { label: '04:00', value: 800 },
  { label: '08:00', value: 2400 },
  { label: '12:00', value: 3200 },
  { label: '16:00', value: 2800 },
  { label: '20:00', value: 2200 },
  { label: '24:00', value: 1600 }
])

const userActivities = ref<UserActivity[]>([
  { type: 'Campaign Creation', count: 1247, percentage: 35, color: '#3B82F6' },
  { type: 'Dashboard Views', count: 892, percentage: 25, color: '#10B981' },
  { type: 'Report Generation', count: 623, percentage: 18, color: '#F59E0B' },
  { type: 'Settings Updates', count: 445, percentage: 12, color: '#EF4444' },
  { type: 'API Calls', count: 356, percentage: 10, color: '#8B5CF6' }
])

const performanceMetrics = ref<PerformanceMetric[]>([
  { metric: 'CPU Usage', value: '45%', percentage: 45, status: 'good' },
  { metric: 'Memory Usage', value: '67%', percentage: 67, status: 'warning' },
  { metric: 'Disk I/O', value: '23%', percentage: 23, status: 'good' },
  { metric: 'Network Latency', value: '12ms', percentage: 12, status: 'good' }
])

const resourceUsage = ref<ResourceUsage[]>([
  { name: 'Database Connections', icon: 'database', usage: 45 },
  { name: 'Redis Memory', icon: 'server', usage: 67 },
  { name: 'Storage Space', icon: 'hard-drive', usage: 34 },
  { name: 'Bandwidth', icon: 'wifi', usage: 23 }
])

const notificationStore = useNotificationStore()

// Computed properties
const maxChartValue = computed(() => {
  return Math.max(...chartData.value.map(point => point.value))
})

// Methods
const updateAnalytics = () => {
  // Update analytics based on selected time range
  console.log('Updating analytics for:', selectedTimeRange.value)
  // In real app, this would fetch new data from API
}

const refreshAnalytics = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    lastUpdated.value = new Date().toLocaleTimeString()
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Analytics Refreshed',
      message: 'Usage analytics data has been updated'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Refresh Failed',
      message: 'Unable to refresh analytics data'
    })
  } finally {
    isRefreshing.value = false
  }
}

const exportAnalytics = () => {
  // Export analytics data
  console.log('Exporting analytics data...')
  notificationStore.addNotification({
    type: 'info',
    title: 'Export Started',
    message: 'Analytics data export is being prepared'
  })
}

const viewDetailedReport = () => {
  // Navigate to detailed analytics report
  console.log('Navigating to detailed report...')
}

// Lifecycle
onMounted(() => {
  // Initialize analytics data
  updateAnalytics()
})
</script>

<style scoped>
.usage-analytics-card {
  /* Custom styles for usage analytics card */
}

/* Chart hover effects */
.bg-blue-500:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(59, 130, 246, 0.3);
}
</style>



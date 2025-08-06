<template>
  <div class="team-metrics-card">
    <div class="card-header">
      <div class="header-content">
        <h3 class="card-title">
          <i class="fas fa-users"></i>
          Team Metrics
        </h3>
        <p class="card-subtitle">Team performance and activity overview</p>
      </div>
      <div class="header-actions">
        <button @click="refreshMetrics" class="refresh-btn" :disabled="loading">
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
        </button>
        <div class="time-filter">
          <select v-model="selectedPeriod" @change="loadMetrics" class="period-select">
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
        </div>
      </div>
    </div>

    <div class="card-content">
      <!-- Team Overview Stats -->
      <div class="metrics-overview">
        <div class="metric-item">
          <div class="metric-icon active-users">
            <i class="fas fa-user-check"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ teamMetrics?.activeUsers || 0 }}</div>
            <div class="metric-label">Active Users</div>
            <div class="metric-change" :class="getChangeClass(teamMetrics?.activeUsersChange || 0)">
              <i :class="getChangeIcon(teamMetrics?.activeUsersChange || 0)"></i>
              {{ Math.abs(teamMetrics?.activeUsersChange || 0) }}%
            </div>
          </div>
        </div>

        <div class="metric-item">
          <div class="metric-icon total-teams">
            <i class="fas fa-users-cog"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ teamMetrics?.totalTeams || 0 }}</div>
            <div class="metric-label">Total Teams</div>
            <div class="metric-change" :class="getChangeClass(teamMetrics?.totalTeamsChange || 0)">
              <i :class="getChangeIcon(teamMetrics?.totalTeamsChange || 0)"></i>
              {{ Math.abs(teamMetrics?.totalTeamsChange || 0) }}%
            </div>
          </div>
        </div>

        <div class="metric-item">
          <div class="metric-icon avg-performance">
            <i class="fas fa-chart-line"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ teamMetrics?.avgPerformance || 0 }}%</div>
            <div class="metric-label">Avg Performance</div>
            <div class="metric-change" :class="getChangeClass(teamMetrics?.avgPerformanceChange || 0)">
              <i :class="getChangeIcon(teamMetrics?.avgPerformanceChange || 0)"></i>
              {{ Math.abs(teamMetrics?.avgPerformanceChange || 0) }}%
            </div>
          </div>
        </div>

        <div class="metric-item">
          <div class="metric-icon collaboration">
            <i class="fas fa-handshake"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ teamMetrics?.collaborationScore || 0 }}</div>
            <div class="metric-label">Collaboration Score</div>
            <div class="metric-change" :class="getChangeClass(teamMetrics?.collaborationChange || 0)">
              <i :class="getChangeIcon(teamMetrics?.collaborationChange || 0)"></i>
              {{ Math.abs(teamMetrics?.collaborationChange || 0) }}%
            </div>
          </div>
        </div>
      </div>

      <!-- Team Performance Chart -->
      <div class="performance-chart">
        <h4 class="chart-title">Team Performance Trends</h4>
        <div class="chart-container">
          <canvas ref="performanceChart" class="chart-canvas"></canvas>
        </div>
      </div>

      <!-- Top Performing Teams -->
      <div class="top-teams">
        <h4 class="section-title">Top Performing Teams</h4>
        <div class="teams-list">
          <div v-for="team in topTeams" :key="team.id" class="team-item">
            <div class="team-info">
              <div class="team-avatar">
                <img :src="team.avatar" :alt="team.name" class="avatar-img">
              </div>
              <div class="team-details">
                <div class="team-name">{{ team.name }}</div>
                <div class="team-members">{{ team.memberCount }} members</div>
              </div>
            </div>
            <div class="team-metrics">
              <div class="performance-score" :class="getPerformanceClass(team.performance)">
                {{ team.performance }}%
              </div>
              <div class="team-trend">
                <i :class="getChangeIcon(team.trend)"></i>
                {{ Math.abs(team.trend) }}%
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Activity Summary -->
      <div class="activity-summary">
        <h4 class="section-title">Recent Activity</h4>
        <div class="activity-items">
          <div v-for="activity in recentActivities" :key="activity.id" class="activity-item">
            <div class="activity-icon" :class="activity.type">
              <i :class="getActivityIcon(activity.type)"></i>
            </div>
            <div class="activity-content">
              <div class="activity-text">{{ activity.description }}</div>
              <div class="activity-time">{{ formatTime(activity.timestamp) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import { 
  useDashboardApi,
  AdminTeamMetrics,
  TopTeam,
  TeamActivity
} from '@/services/dashboardApiService'

const notificationStore = useNotificationStore()
const dashboardApi = useDashboardApi()

// Reactive data
const loading = ref(false)
const selectedPeriod = ref('7d')
const performanceChart = ref<HTMLCanvasElement>()

// Replace mock data with reactive refs for API responses
const teamMetrics = ref<AdminTeamMetrics | null>(null)
const topTeams = ref<TopTeam[]>([])
const recentActivities = ref<TeamActivity[]>([])


// Methods
const refreshMetrics = async () => {
  loading.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    await loadMetrics()
    notificationStore.addNotification({
      type: 'success',
      title: 'Metrics Updated',
      message: 'Team metrics have been refreshed successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Update Failed',
      message: 'Failed to refresh team metrics'
    })
  } finally {
    loading.value = false
  }
}

const loadMetrics = async () => {
  loading.value = true
  try {
    // Fetch all admin dashboard data in parallel
    const [metricsData, topTeamsData, activitiesData] = await Promise.all([
      dashboardApi.getAdminTeamMetrics(selectedPeriod.value),
      dashboardApi.getTopPerformingTeams(selectedPeriod.value),
      dashboardApi.getTeamActivities(selectedPeriod.value)
    ])

    teamMetrics.value = metricsData
    topTeams.value = topTeamsData
    recentActivities.value = activitiesData
  } catch (error) {
    console.error('Failed to load admin metrics:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Load Failed',
      message: 'Failed to load team metrics'
    })
  } finally {
    loading.value = false
  }
}

const getChangeClass = (change: number) => {
  if (change > 0) return 'positive'
  if (change < 0) return 'negative'
  return 'neutral'
}

const getChangeIcon = (change: number) => {
  if (change > 0) return 'fas fa-arrow-up'
  if (change < 0) return 'fas fa-arrow-down'
  return 'fas fa-minus'
}

const getPerformanceClass = (performance: number) => {
  if (performance >= 90) return 'excellent'
  if (performance >= 80) return 'good'
  if (performance >= 70) return 'average'
  return 'poor'
}

const getActivityIcon = (type: string) => {
  const icons = {
    user_joined: 'fas fa-user-plus',
    team_created: 'fas fa-users',
    performance_milestone: 'fas fa-trophy',
    collaboration: 'fas fa-handshake'
  }
  return icons[type as keyof typeof icons] || 'fas fa-info-circle'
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

const initializeChart = () => {
  // Chart initialization would go here
  // Using Chart.js or similar library
  console.log('Initializing performance chart')
}

// Watchers
watch(selectedPeriod, () => {
  loadMetrics()
})

// Lifecycle
onMounted(async () => {
  await loadMetrics()
  await nextTick()
  initializeChart()
})
</script>

<style scoped>
.team-metrics-card {
  @apply bg-white rounded-lg shadow-sm border border-gray-200;
}

.card-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.card-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2;
}

.card-subtitle {
  @apply text-sm text-gray-600 mt-1;
}

.header-actions {
  @apply flex items-center gap-3;
}

.refresh-btn {
  @apply p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors;
}

.refresh-btn:disabled {
  @apply opacity-50 cursor-not-allowed;
}

.period-select {
  @apply px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.card-content {
  @apply p-6 space-y-6;
}

.metrics-overview {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4;
}

.metric-item {
  @apply bg-gray-50 rounded-lg p-4 flex items-center gap-3;
}

.metric-icon {
  @apply w-12 h-12 rounded-lg flex items-center justify-center text-white;
}

.metric-icon.active-users {
  @apply bg-blue-500;
}

.metric-icon.total-teams {
  @apply bg-green-500;
}

.metric-icon.avg-performance {
  @apply bg-purple-500;
}

.metric-icon.collaboration {
  @apply bg-orange-500;
}

.metric-content {
  @apply flex-1;
}

.metric-value {
  @apply text-2xl font-bold text-gray-900;
}

.metric-label {
  @apply text-sm text-gray-600;
}

.metric-change {
  @apply text-xs font-medium flex items-center gap-1 mt-1;
}

.metric-change.positive {
  @apply text-green-600;
}

.metric-change.negative {
  @apply text-red-600;
}

.metric-change.neutral {
  @apply text-gray-600;
}

.performance-chart {
  @apply bg-gray-50 rounded-lg p-4;
}

.chart-title {
  @apply text-lg font-semibold text-gray-900 mb-4;
}

.chart-container {
  @apply h-64;
}

.chart-canvas {
  @apply w-full h-full;
}

.section-title {
  @apply text-lg font-semibold text-gray-900 mb-4;
}

.teams-list {
  @apply space-y-3;
}

.team-item {
  @apply flex items-center justify-between p-4 bg-gray-50 rounded-lg;
}

.team-info {
  @apply flex items-center gap-3;
}

.team-avatar {
  @apply w-10 h-10 rounded-full overflow-hidden;
}

.avatar-img {
  @apply w-full h-full object-cover;
}

.team-details {
  @apply flex flex-col;
}

.team-name {
  @apply font-medium text-gray-900;
}

.team-members {
  @apply text-sm text-gray-600;
}

.team-metrics {
  @apply flex items-center gap-4;
}

.performance-score {
  @apply px-3 py-1 rounded-full text-sm font-medium;
}

.performance-score.excellent {
  @apply bg-green-100 text-green-800;
}

.performance-score.good {
  @apply bg-blue-100 text-blue-800;
}

.performance-score.average {
  @apply bg-yellow-100 text-yellow-800;
}

.performance-score.poor {
  @apply bg-red-100 text-red-800;
}

.team-trend {
  @apply text-sm font-medium flex items-center gap-1;
}

.activity-items {
  @apply space-y-3;
}

.activity-item {
  @apply flex items-start gap-3 p-3 bg-gray-50 rounded-lg;
}

.activity-icon {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-white text-sm;
}

.activity-icon.user_joined {
  @apply bg-blue-500;
}

.activity-icon.team_created {
  @apply bg-green-500;
}

.activity-icon.performance_milestone {
  @apply bg-yellow-500;
}

.activity-icon.collaboration {
  @apply bg-purple-500;
}

.activity-content {
  @apply flex-1;
}

.activity-text {
  @apply text-sm text-gray-900;
}

.activity-time {
  @apply text-xs text-gray-600 mt-1;
}
</style>



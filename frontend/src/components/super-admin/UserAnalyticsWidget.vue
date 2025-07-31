<template>
  <div class="user-analytics-widget">
    <div class="widget-header">
      <h3 class="widget-title">
        <i class="fas fa-chart-bar"></i>
        User Analytics
      </h3>
      <div class="header-controls">
        <select v-model="selectedTimeRange" @change="updateAnalytics" class="form-select form-select-sm">
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="1y">Last year</option>
        </select>
        <button @click="refreshAnalytics" class="btn btn-sm btn-outline-light" :disabled="isLoading">
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading }"></i>
        </button>
      </div>
    </div>

    <div class="widget-content">
      <!-- Key Metrics -->
      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-icon">
            <i class="fas fa-users"></i>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(analytics.totalUsers) }}</div>
            <div class="metric-label">Total Users</div>
            <div class="metric-change" :class="analytics.userGrowth >= 0 ? 'positive' : 'negative'">
              <i :class="analytics.userGrowth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
              {{ Math.abs(analytics.userGrowth) }}%
            </div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon">
            <i class="fas fa-user-plus"></i>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ formatNumber(analytics.newUsers) }}</div>
            <div class="metric-label">New Users</div>
            <div class="metric-change" :class="analytics.newUserGrowth >= 0 ? 'positive' : 'negative'">
              <i :class="analytics.newUserGrowth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
              {{ Math.abs(analytics.newUserGrowth) }}%
            </div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon">
            <i class="fas fa-chart-line"></i>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ analytics.activeUsers }}%</div>
            <div class="metric-label">Active Users</div>
            <div class="metric-change" :class="analytics.activityGrowth >= 0 ? 'positive' : 'negative'">
              <i :class="analytics.activityGrowth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
              {{ Math.abs(analytics.activityGrowth) }}%
            </div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon">
            <i class="fas fa-clock"></i>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ analytics.avgSessionTime }}m</div>
            <div class="metric-label">Avg Session</div>
            <div class="metric-change" :class="analytics.sessionGrowth >= 0 ? 'positive' : 'negative'">
              <i :class="analytics.sessionGrowth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
              {{ Math.abs(analytics.sessionGrowth) }}%
            </div>
          </div>
        </div>
      </div>

      <!-- Charts Section -->
      <div class="charts-section">
        <div class="row">
          <!-- User Growth Chart -->
          <div class="col-lg-8">
            <div class="chart-container">
              <h5 class="chart-title">User Growth Trend</h5>
              <div class="chart-placeholder">
                <canvas ref="userGrowthChart" width="400" height="200"></canvas>
              </div>
            </div>
          </div>

          <!-- User Distribution -->
          <div class="col-lg-4">
            <div class="chart-container">
              <h5 class="chart-title">User Distribution by Role</h5>
              <div class="role-distribution">
                <div v-for="role in analytics.roleDistribution" :key="role.name" class="role-item">
                  <div class="role-info">
                    <span class="role-name">{{ role.name }}</span>
                    <span class="role-count">{{ role.count }}</span>
                  </div>
                  <div class="role-bar">
                    <div 
                      class="role-progress" 
                      :style="{ width: role.percentage + '%', backgroundColor: role.color }"
                    ></div>
                  </div>
                  <span class="role-percentage">{{ role.percentage }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Activity Heatmap -->
      <div class="activity-section">
        <h5 class="section-title">User Activity Heatmap</h5>
        <div class="heatmap-container">
          <div class="heatmap-labels">
            <div class="time-labels">
              <span v-for="hour in 24" :key="hour" class="time-label">{{ hour - 1 }}:00</span>
            </div>
          </div>
          <div class="heatmap-grid">
            <div v-for="day in analytics.activityHeatmap" :key="day.name" class="heatmap-row">
              <div class="day-label">{{ day.name }}</div>
              <div class="activity-cells">
                <div 
                  v-for="(activity, index) in day.hours" 
                  :key="index"
                  class="activity-cell"
                  :style="{ backgroundColor: getActivityColor(activity) }"
                  :title="`${day.name} ${index}:00 - ${activity} users`"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Insights -->
      <div class="insights-section">
        <h5 class="section-title">Key Insights</h5>
        <div class="insights-grid">
          <div v-for="insight in analytics.insights" :key="insight.id" class="insight-card">
            <div class="insight-icon" :class="insight.type">
              <i :class="insight.icon"></i>
            </div>
            <div class="insight-content">
              <h6 class="insight-title">{{ insight.title }}</h6>
              <p class="insight-description">{{ insight.description }}</p>
              <div class="insight-action">
                <button @click="handleInsightAction(insight)" class="btn btn-sm btn-outline-primary">
                  {{ insight.actionText }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent User Actions -->
      <div class="recent-actions-section">
        <div class="section-header">
          <h5 class="section-title">Recent User Actions</h5>
          <button @click="viewAllActions" class="btn btn-sm btn-outline-primary">
            View All
          </button>
        </div>
        <div class="actions-list">
          <div v-for="action in analytics.recentActions" :key="action.id" class="action-item">
            <div class="action-avatar">
              <img :src="action.user.avatar || '/default-avatar.png'" :alt="action.user.name">
            </div>
            <div class="action-details">
              <div class="action-text">
                <strong>{{ action.user.name }}</strong> {{ action.description }}
              </div>
              <div class="action-time">{{ formatRelativeTime(action.timestamp) }}</div>
            </div>
            <div class="action-type">
              <span class="badge" :class="getActionBadgeClass(action.type)">{{ action.type }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Overlay -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="spinner-border" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// State
const isLoading = ref(false)
const selectedTimeRange = ref('30d')
const userGrowthChart = ref(null)

// Analytics data
const analytics = ref({
  totalUsers: 12847,
  userGrowth: 12.5,
  newUsers: 1247,
  newUserGrowth: 8.3,
  activeUsers: 78.5,
  activityGrowth: -2.1,
  avgSessionTime: 24,
  sessionGrowth: 5.7,
  roleDistribution: [
    { name: 'Media Buyer', count: 6423, percentage: 50, color: '#20c997' },
    { name: 'Agency', count: 3211, percentage: 25, color: '#6f42c1' },
    { name: 'Admin', count: 1926, percentage: 15, color: '#fd7e14' },
    { name: 'Tech Support', count: 963, percentage: 7.5, color: '#0dcaf0' },
    { name: 'Super Admin', count: 324, percentage: 2.5, color: '#dc3545' }
  ],
  activityHeatmap: [
    { name: 'Mon', hours: generateHourlyData() },
    { name: 'Tue', hours: generateHourlyData() },
    { name: 'Wed', hours: generateHourlyData() },
    { name: 'Thu', hours: generateHourlyData() },
    { name: 'Fri', hours: generateHourlyData() },
    { name: 'Sat', hours: generateHourlyData() },
    { name: 'Sun', hours: generateHourlyData() }
  ],
  insights: [
    {
      id: 1,
      type: 'warning',
      icon: 'fas fa-exclamation-triangle',
      title: 'Declining User Engagement',
      description: 'Active user percentage has dropped by 2.1% this month. Consider implementing engagement campaigns.',
      actionText: 'View Details'
    },
    {
      id: 2,
      type: 'success',
      icon: 'fas fa-chart-line',
      title: 'Strong User Growth',
      description: 'New user registrations are up 8.3% compared to last period. Marketing efforts are paying off.',
      actionText: 'Analyze Sources'
    },
    {
      id: 3,
      type: 'info',
      icon: 'fas fa-clock',
      title: 'Peak Usage Hours',
      description: 'Most users are active between 9 AM - 11 AM and 2 PM - 4 PM. Optimize support coverage.',
      actionText: 'Adjust Schedule'
    }
  ],
  recentActions: [
    {
      id: 1,
      user: { name: 'John Doe', avatar: null },
      description: 'created a new campaign',
      type: 'campaign',
      timestamp: new Date(Date.now() - 5 * 60 * 1000)
    },
    {
      id: 2,
      user: { name: 'Jane Smith', avatar: null },
      description: 'updated profile settings',
      type: 'profile',
      timestamp: new Date(Date.now() - 12 * 60 * 1000)
    },
    {
      id: 3,
      user: { name: 'Mike Johnson', avatar: null },
      description: 'logged in from new device',
      type: 'security',
      timestamp: new Date(Date.now() - 18 * 60 * 1000)
    },
    {
      id: 4,
      user: { name: 'Sarah Wilson', avatar: null },
      description: 'upgraded subscription plan',
      type: 'billing',
      timestamp: new Date(Date.now() - 25 * 60 * 1000)
    },
    {
      id: 5,
      user: { name: 'Tom Brown', avatar: null },
      description: 'submitted support ticket',
      type: 'support',
      timestamp: new Date(Date.now() - 32 * 60 * 1000)
    }
  ]
})

// Methods
function generateHourlyData() {
  return Array.from({ length: 24 }, () => Math.floor(Math.random() * 100))
}

const updateAnalytics = async () => {
  isLoading.value = true
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update analytics data based on time range
    // This would normally fetch from API
    
    notificationStore.addNotification({
      type: 'success',
      message: 'Analytics updated successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to update analytics'
    })
  } finally {
    isLoading.value = false
  }
}

const refreshAnalytics = () => {
  updateAnalytics()
}

const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

const getActivityColor = (activity) => {
  const intensity = activity / 100
  const opacity = Math.max(0.1, intensity)
  return `rgba(13, 110, 253, ${opacity})`
}

const handleInsightAction = (insight) => {
  notificationStore.addNotification({
    type: 'info',
    message: `Opening ${insight.title} details...`
  })
}

const viewAllActions = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Opening detailed activity log...'
  })
}

const formatRelativeTime = (date) => {
  const now = new Date()
  const diff = now - date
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

const getActionBadgeClass = (type) => {
  const classes = {
    campaign: 'bg-primary',
    profile: 'bg-info',
    security: 'bg-warning',
    billing: 'bg-success',
    support: 'bg-secondary'
  }
  return classes[type] || 'bg-secondary'
}

const initializeChart = () => {
  // This would initialize a real chart library like Chart.js
  // For now, we'll just show a placeholder
  if (userGrowthChart.value) {
    const ctx = userGrowthChart.value.getContext('2d')
    ctx.fillStyle = '#f8f9fa'
    ctx.fillRect(0, 0, 400, 200)
    ctx.fillStyle = '#6c757d'
    ctx.font = '16px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('User Growth Chart', 200, 100)
    ctx.font = '12px Arial'
    ctx.fillText('(Chart.js integration required)', 200, 120)
  }
}

onMounted(() => {
  nextTick(() => {
    initializeChart()
  })
})
</script>

<style scoped>
.user-analytics-widget {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  position: relative;
}

.widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.widget-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.widget-title i {
  margin-right: 0.5rem;
}

.header-controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.widget-content {
  padding: 1.5rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.metric-card {
  display: flex;
  align-items: center;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  gap: 1rem;
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e9ecef;
  color: #495057;
  font-size: 1.25rem;
}

.metric-value {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.metric-label {
  font-size: 0.875rem;
  color: #6c757d;
  margin-bottom: 0.25rem;
}

.metric-change {
  font-size: 0.75rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.metric-change.positive {
  color: #28a745;
}

.metric-change.negative {
  color: #dc3545;
}

.charts-section {
  margin-bottom: 2rem;
}

.chart-container {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
  height: 100%;
}

.chart-title {
  margin: 0 0 1rem 0;
  font-size: 1rem;
  font-weight: 600;
  color: #495057;
}

.chart-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.role-distribution {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.role-item {
  display: grid;
  grid-template-columns: 1fr 100px 40px;
  gap: 1rem;
  align-items: center;
}

.role-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.role-name {
  font-weight: 500;
}

.role-count {
  font-size: 0.875rem;
  color: #6c757d;
}

.role-bar {
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.role-progress {
  height: 100%;
  transition: width 0.3s ease;
}

.role-percentage {
  font-size: 0.875rem;
  font-weight: 600;
  text-align: right;
}

.activity-section {
  margin-bottom: 2rem;
}

.section-title {
  margin: 0 0 1rem 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #495057;
}

.heatmap-container {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
  overflow-x: auto;
}

.heatmap-labels {
  margin-bottom: 0.5rem;
}

.time-labels {
  display: grid;
  grid-template-columns: 60px repeat(24, 1fr);
  gap: 2px;
}

.time-label {
  font-size: 0.75rem;
  color: #6c757d;
  text-align: center;
}

.heatmap-grid {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.heatmap-row {
  display: grid;
  grid-template-columns: 60px 1fr;
  gap: 8px;
  align-items: center;
}

.day-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #495057;
}

.activity-cells {
  display: grid;
  grid-template-columns: repeat(24, 1fr);
  gap: 2px;
}

.activity-cell {
  width: 12px;
  height: 12px;
  border-radius: 2px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.activity-cell:hover {
  transform: scale(1.2);
}

.insights-section {
  margin-bottom: 2rem;
}

.insights-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}

.insight-card {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  background: white;
}

.insight-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.insight-icon.warning {
  background: #ffc107;
}

.insight-icon.success {
  background: #28a745;
}

.insight-icon.info {
  background: #17a2b8;
}

.insight-title {
  margin: 0 0 0.5rem 0;
  font-size: 1rem;
  font-weight: 600;
}

.insight-description {
  margin: 0 0 1rem 0;
  font-size: 0.875rem;
  color: #6c757d;
  line-height: 1.4;
}

.recent-actions-section {
  margin-bottom: 1rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.actions-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.action-avatar img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.action-details {
  flex: 1;
}

.action-text {
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}

.action-time {
  font-size: 0.75rem;
  color: #6c757d;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .insights-grid {
    grid-template-columns: 1fr;
  }
  
  .heatmap-container {
    overflow-x: scroll;
  }
  
  .section-header {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>



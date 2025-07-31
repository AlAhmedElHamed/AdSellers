<template>
  <div class="administration-overview">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Administration Overview</h1>
        <p class="page-subtitle">Comprehensive system management and monitoring</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="refreshData">
          <i class="fas fa-sync-alt"></i>
          Refresh
        </button>
        <button class="btn btn-primary" @click="openSystemSettings">
          <i class="fas fa-cog"></i>
          System Settings
        </button>
      </div>
    </div>

    <!-- System Health Alert -->
    <div v-if="systemAlert" class="system-alert" :class="systemAlert.type">
      <div class="alert-content">
        <i :class="systemAlert.icon"></i>
        <div class="alert-text">
          <h4>{{ systemAlert.title }}</h4>
          <p>{{ systemAlert.message }}</p>
        </div>
      </div>
      <button class="alert-close" @click="dismissAlert">
        <i class="fas fa-times"></i>
      </button>
    </div>

    <!-- Quick Stats Grid -->
    <div class="stats-grid">
      <div class="stat-card" v-for="stat in quickStats" :key="stat.id">
        <div class="stat-icon" :class="stat.color">
          <i :class="stat.icon"></i>
        </div>
        <div class="stat-content">
          <h3 class="stat-value">{{ stat.value }}</h3>
          <p class="stat-label">{{ stat.label }}</p>
          <div class="stat-change" :class="stat.trend">
            <i :class="stat.trendIcon"></i>
            <span>{{ stat.change }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="content-grid">
      <!-- System Health Monitor -->
      <div class="content-card system-health">
        <div class="card-header">
          <h3>System Health</h3>
          <div class="health-status" :class="systemHealth.status">
            <i :class="systemHealth.icon"></i>
            <span>{{ systemHealth.label }}</span>
          </div>
        </div>
        <div class="card-content">
          <div class="health-metrics">
            <div class="metric" v-for="metric in systemHealth.metrics" :key="metric.name">
              <div class="metric-header">
                <span class="metric-name">{{ metric.name }}</span>
                <span class="metric-value" :class="metric.status">{{ metric.value }}</span>
              </div>
              <div class="metric-bar">
                <div class="metric-progress" :style="{ width: metric.percentage + '%' }" :class="metric.status"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activities -->
      <div class="content-card activities">
        <div class="card-header">
          <h3>Recent Activities</h3>
          <button class="btn btn-text" @click="viewAllActivities">
            View All
          </button>
        </div>
        <div class="card-content">
          <div class="activity-list">
            <div class="activity-item" v-for="activity in recentActivities" :key="activity.id">
              <div class="activity-icon" :class="activity.type">
                <i :class="activity.icon"></i>
              </div>
              <div class="activity-content">
                <p class="activity-text">{{ activity.description }}</p>
                <div class="activity-meta">
                  <span class="activity-user">{{ activity.user }}</span>
                  <span class="activity-time">{{ activity.time }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- User Management Summary -->
      <div class="content-card user-summary">
        <div class="card-header">
          <h3>User Management</h3>
          <router-link to="/admin/users" class="btn btn-text">
            Manage Users
          </router-link>
        </div>
        <div class="card-content">
          <div class="user-stats">
            <div class="user-stat" v-for="userStat in userStats" :key="userStat.type">
              <div class="stat-number">{{ userStat.count }}</div>
              <div class="stat-type">{{ userStat.type }}</div>
              <div class="stat-trend" :class="userStat.trend">
                <i :class="userStat.trendIcon"></i>
                <span>{{ userStat.change }}</span>
              </div>
            </div>
          </div>
          <div class="user-actions">
            <button class="action-btn" @click="openUserWizard">
              <i class="fas fa-user-plus"></i>
              Add User
            </button>
            <button class="action-btn" @click="openRoleManager">
              <i class="fas fa-users-cog"></i>
              Manage Roles
            </button>
          </div>
        </div>
      </div>

      <!-- Platform Analytics -->
      <div class="content-card analytics">
        <div class="card-header">
          <h3>Platform Analytics</h3>
          <div class="time-selector">
            <select v-model="selectedTimeframe" @change="updateAnalytics">
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
        </div>
        <div class="card-content">
          <div class="analytics-grid">
            <div class="analytics-item" v-for="analytic in platformAnalytics" :key="analytic.metric">
              <div class="analytic-value">{{ analytic.value }}</div>
              <div class="analytic-label">{{ analytic.metric }}</div>
              <div class="analytic-chart">
                <!-- Placeholder for mini chart -->
                <div class="mini-chart" :class="analytic.trend"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Security Overview -->
      <div class="content-card security">
        <div class="card-header">
          <h3>Security Overview</h3>
          <div class="security-status" :class="securityStatus.level">
            <i :class="securityStatus.icon"></i>
            <span>{{ securityStatus.label }}</span>
          </div>
        </div>
        <div class="card-content">
          <div class="security-items">
            <div class="security-item" v-for="item in securityItems" :key="item.id">
              <div class="security-icon" :class="item.status">
                <i :class="item.icon"></i>
              </div>
              <div class="security-details">
                <h4>{{ item.title }}</h4>
                <p>{{ item.description }}</p>
                <span class="security-timestamp">{{ item.lastCheck }}</span>
              </div>
              <div class="security-action">
                <button v-if="item.actionRequired" class="btn btn-warning btn-sm">
                  {{ item.actionText }}
                </button>
                <span v-else class="status-ok">✓</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="content-card quick-actions">
        <div class="card-header">
          <h3>Quick Actions</h3>
        </div>
        <div class="card-content">
          <div class="actions-grid">
            <button class="action-card" v-for="action in quickActions" :key="action.id" @click="executeAction(action.id)">
              <div class="action-icon" :class="action.color">
                <i :class="action.icon"></i>
              </div>
              <div class="action-text">
                <h4>{{ action.title }}</h4>
                <p>{{ action.description }}</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'

const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive data
const selectedTimeframe = ref('7d')
const systemAlert = ref({
  type: 'warning',
  icon: 'fas fa-exclamation-triangle',
  title: 'Scheduled Maintenance',
  message: 'System maintenance is scheduled for tonight at 2:00 AM EST. Expected downtime: 30 minutes.'
})

// Quick stats data
const quickStats = ref([
  {
    id: 1,
    icon: 'fas fa-users',
    color: 'blue',
    value: '2,847',
    label: 'Total Users',
    change: '+12%',
    trend: 'positive',
    trendIcon: 'fas fa-arrow-up'
  },
  {
    id: 2,
    icon: 'fas fa-chart-line',
    color: 'green',
    value: '98.7%',
    label: 'System Uptime',
    change: '+0.2%',
    trend: 'positive',
    trendIcon: 'fas fa-arrow-up'
  },
  {
    id: 3,
    icon: 'fas fa-shield-alt',
    color: 'purple',
    value: '0',
    label: 'Security Incidents',
    change: '0',
    trend: 'neutral',
    trendIcon: 'fas fa-minus'
  },
  {
    id: 4,
    icon: 'fas fa-database',
    color: 'orange',
    value: '847 GB',
    label: 'Storage Used',
    change: '+5.2%',
    trend: 'neutral',
    trendIcon: 'fas fa-arrow-up'
  }
])

// System health data
const systemHealth = reactive({
  status: 'healthy',
  icon: 'fas fa-check-circle',
  label: 'All Systems Operational',
  metrics: [
    { name: 'CPU Usage', value: '45%', percentage: 45, status: 'good' },
    { name: 'Memory Usage', value: '67%', percentage: 67, status: 'warning' },
    { name: 'Disk Space', value: '23%', percentage: 23, status: 'good' },
    { name: 'Network I/O', value: '12%', percentage: 12, status: 'good' }
  ]
})

// Recent activities
const recentActivities = ref([
  {
    id: 1,
    type: 'user',
    icon: 'fas fa-user-plus',
    description: 'New user account created for John Smith',
    user: 'Admin',
    time: '2 minutes ago'
  },
  {
    id: 2,
    type: 'security',
    icon: 'fas fa-shield-alt',
    description: 'Security policy updated for password requirements',
    user: 'Security Team',
    time: '15 minutes ago'
  },
  {
    id: 3,
    type: 'system',
    icon: 'fas fa-cog',
    description: 'System backup completed successfully',
    user: 'System',
    time: '1 hour ago'
  },
  {
    id: 4,
    type: 'campaign',
    icon: 'fas fa-bullhorn',
    description: 'Campaign "Summer Sale" performance alert triggered',
    user: 'AI Monitor',
    time: '2 hours ago'
  }
])

// User statistics
const userStats = ref([
  {
    type: 'Active Users',
    count: '2,341',
    change: '+8%',
    trend: 'positive',
    trendIcon: 'fas fa-arrow-up'
  },
  {
    type: 'New This Week',
    count: '127',
    change: '+15%',
    trend: 'positive',
    trendIcon: 'fas fa-arrow-up'
  },
  {
    type: 'Pending Approval',
    count: '23',
    change: '-5%',
    trend: 'negative',
    trendIcon: 'fas fa-arrow-down'
  }
])

// Platform analytics
const platformAnalytics = ref([
  {
    metric: 'API Requests',
    value: '1.2M',
    trend: 'up'
  },
  {
    metric: 'Response Time',
    value: '145ms',
    trend: 'down'
  },
  {
    metric: 'Error Rate',
    value: '0.02%',
    trend: 'down'
  },
  {
    metric: 'Throughput',
    value: '2.4K/s',
    trend: 'up'
  }
])

// Security status
const securityStatus = reactive({
  level: 'secure',
  icon: 'fas fa-shield-alt',
  label: 'Secure'
})

// Security items
const securityItems = ref([
  {
    id: 1,
    icon: 'fas fa-lock',
    status: 'good',
    title: 'SSL Certificates',
    description: 'All certificates are valid and up to date',
    lastCheck: '5 minutes ago',
    actionRequired: false
  },
  {
    id: 2,
    icon: 'fas fa-user-shield',
    status: 'warning',
    title: 'Failed Login Attempts',
    description: '15 failed attempts detected in the last hour',
    lastCheck: '1 minute ago',
    actionRequired: true,
    actionText: 'Review'
  },
  {
    id: 3,
    icon: 'fas fa-database',
    status: 'good',
    title: 'Data Backup',
    description: 'Last backup completed successfully',
    lastCheck: '2 hours ago',
    actionRequired: false
  }
])

// Quick actions
const quickActions = ref([
  {
    id: 'create-user',
    icon: 'fas fa-user-plus',
    color: 'blue',
    title: 'Create User',
    description: 'Add a new user account'
  },
  {
    id: 'system-backup',
    icon: 'fas fa-download',
    color: 'green',
    title: 'System Backup',
    description: 'Create system backup'
  },
  {
    id: 'security-scan',
    icon: 'fas fa-search',
    color: 'purple',
    title: 'Security Scan',
    description: 'Run security audit'
  },
  {
    id: 'maintenance-mode',
    icon: 'fas fa-tools',
    color: 'orange',
    title: 'Maintenance Mode',
    description: 'Enable maintenance mode'
  }
])

// Methods
const refreshData = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Data Refreshed',
    message: 'Administration overview data has been updated.'
  })
}

const openSystemSettings = () => {
  router.push('/admin/settings')
}

const dismissAlert = () => {
  systemAlert.value = null
}

const viewAllActivities = () => {
  router.push('/admin/activities')
}

const openUserWizard = () => {
  router.push('/admin/users/create')
}

const openRoleManager = () => {
  router.push('/admin/roles')
}

const updateAnalytics = () => {
  // Simulate analytics update based on timeframe
  notificationStore.addNotification({
    type: 'success',
    title: 'Analytics Updated',
    message: `Analytics data updated for ${selectedTimeframe.value}`
  })
}

const executeAction = (actionId) => {
  switch (actionId) {
    case 'create-user':
      openUserWizard()
      break
    case 'system-backup':
      notificationStore.addNotification({
        type: 'info',
        title: 'Backup Started',
        message: 'System backup has been initiated.'
      })
      break
    case 'security-scan':
      notificationStore.addNotification({
        type: 'info',
        title: 'Security Scan Started',
        message: 'Security audit is now running.'
      })
      break
    case 'maintenance-mode':
      notificationStore.addNotification({
        type: 'warning',
        title: 'Maintenance Mode',
        message: 'Maintenance mode has been enabled.'
      })
      break
  }
}

onMounted(() => {
  // Initialize data on component mount
})
</script>

<style scoped>
.administration-overview {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.header-content h1 {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.header-content p {
  color: #6b7280;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* System Alert */
.system-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 24px;
  border-left: 4px solid;
}

.system-alert.warning {
  background-color: #fef3c7;
  border-left-color: #f59e0b;
  color: #92400e;
}

.alert-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.alert-content i {
  font-size: 20px;
}

.alert-text h4 {
  margin: 0 0 4px 0;
  font-weight: 600;
}

.alert-text p {
  margin: 0;
  font-size: 14px;
}

.alert-close {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 4px;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.stat-icon.blue { background-color: #3b82f6; }
.stat-icon.green { background-color: #10b981; }
.stat-icon.purple { background-color: #8b5cf6; }
.stat-icon.orange { background-color: #f59e0b; }

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.stat-label {
  color: #6b7280;
  margin: 0 0 8px 0;
  font-size: 14px;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
}

.stat-change.positive { color: #10b981; }
.stat-change.negative { color: #ef4444; }
.stat-change.neutral { color: #6b7280; }

/* Content Grid */
.content-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
}

.content-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.card-header {
  padding: 20px 24px 16px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.card-content {
  padding: 20px 24px 24px;
}

/* System Health */
.health-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.health-status.healthy {
  background-color: #d1fae5;
  color: #065f46;
}

.health-metrics {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metric-name {
  font-size: 14px;
  color: #374151;
}

.metric-value {
  font-size: 14px;
  font-weight: 600;
}

.metric-value.good { color: #10b981; }
.metric-value.warning { color: #f59e0b; }
.metric-value.critical { color: #ef4444; }

.metric-bar {
  height: 6px;
  background-color: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
}

.metric-progress {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.metric-progress.good { background-color: #10b981; }
.metric-progress.warning { background-color: #f59e0b; }
.metric-progress.critical { background-color: #ef4444; }

/* Activities */
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.activity-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.activity-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: white;
  flex-shrink: 0;
}

.activity-icon.user { background-color: #3b82f6; }
.activity-icon.security { background-color: #8b5cf6; }
.activity-icon.system { background-color: #6b7280; }
.activity-icon.campaign { background-color: #10b981; }

.activity-content {
  flex: 1;
}

.activity-text {
  margin: 0 0 4px 0;
  font-size: 14px;
  color: #374151;
}

.activity-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #6b7280;
}

/* User Summary */
.user-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.user-stat {
  text-align: center;
  padding: 16px;
  background-color: #f9fafb;
  border-radius: 8px;
}

.stat-number {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 4px;
}

.stat-type {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
}

.user-actions {
  display: flex;
  gap: 12px;
}

.action-btn {
  flex: 1;
  padding: 12px;
  background-color: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  color: #374151;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.action-btn:hover {
  background-color: #e5e7eb;
}

/* Analytics */
.time-selector select {
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background-color: white;
}

.analytics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.analytics-item {
  text-align: center;
  padding: 16px;
  background-color: #f9fafb;
  border-radius: 8px;
}

.analytic-value {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 4px;
}

.analytic-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
}

.mini-chart {
  height: 20px;
  background: linear-gradient(90deg, #e5e7eb 0%, #3b82f6 100%);
  border-radius: 4px;
}

.mini-chart.up {
  background: linear-gradient(90deg, #e5e7eb 0%, #10b981 100%);
}

.mini-chart.down {
  background: linear-gradient(90deg, #e5e7eb 0%, #ef4444 100%);
}

/* Security */
.security-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.security-status.secure {
  background-color: #d1fae5;
  color: #065f46;
}

.security-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.security-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: #f9fafb;
  border-radius: 8px;
}

.security-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: white;
  flex-shrink: 0;
}

.security-icon.good { background-color: #10b981; }
.security-icon.warning { background-color: #f59e0b; }
.security-icon.critical { background-color: #ef4444; }

.security-details {
  flex: 1;
}

.security-details h4 {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.security-details p {
  margin: 0 0 4px 0;
  font-size: 12px;
  color: #6b7280;
}

.security-timestamp {
  font-size: 11px;
  color: #9ca3af;
}

.security-action {
  flex-shrink: 0;
}

.status-ok {
  color: #10b981;
  font-size: 16px;
  font-weight: 600;
}

/* Quick Actions */
.actions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.action-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
}

.action-card:hover {
  background-color: #f3f4f6;
  border-color: #d1d5db;
}

.action-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: white;
  flex-shrink: 0;
}

.action-text h4 {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.action-text p {
  margin: 0;
  font-size: 12px;
  color: #6b7280;
}

/* Responsive Design */
@media (max-width: 768px) {
  .administration-overview {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .analytics-grid,
  .actions-grid {
    grid-template-columns: 1fr;
  }
  
  .user-stats {
    grid-template-columns: 1fr;
  }
}
</style>



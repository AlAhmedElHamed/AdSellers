<template>
  <div class="system-overview">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <i class="fas fa-tachometer-alt"></i>
          System Overview
        </h1>
        <p class="page-description">
          Monitor system health, performance, and key metrics across the entire platform
        </p>
      </div>
      <div class="header-actions">
        <button @click="refreshDashboard" class="btn btn-primary" :disabled="isRefreshing">
          <span v-if="isRefreshing" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="fas fa-sync-alt me-2"></i>
          Refresh Dashboard
        </button>
        <button @click="exportReport" class="btn btn-outline-primary">
          <i class="fas fa-download me-2"></i>
          Export Report
        </button>
      </div>
    </div>

    <!-- System Status Banner -->
    <div class="status-banner" :class="systemStatus.level">
      <div class="status-content">
        <div class="status-icon">
          <i :class="systemStatus.icon"></i>
        </div>
        <div class="status-info">
          <h4>{{ systemStatus.title }}</h4>
          <p>{{ systemStatus.message }}</p>
        </div>
        <div class="status-actions" v-if="systemStatus.actions.length > 0">
          <button 
            v-for="action in systemStatus.actions" 
            :key="action.id"
            @click="handleStatusAction(action)"
            class="btn btn-sm"
            :class="action.class"
          >
            <i :class="action.icon"></i>
            {{ action.label }}
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Stats Row -->
    <div class="quick-stats">
      <div class="stat-card" v-for="stat in quickStats" :key="stat.id">
        <div class="stat-icon" :style="{ backgroundColor: stat.color + '20', color: stat.color }">
          <i :class="stat.icon"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-change" :class="stat.trend">
            <i :class="stat.trendIcon"></i>
            {{ stat.change }}
          </div>
        </div>
      </div>
    </div>

    <!-- Main Dashboard Grid -->
    <div class="dashboard-grid">
      <!-- System Health Card -->
      <div class="grid-item full-width">
        <SystemHealthCard />
      </div>

      <!-- Usage Analytics -->
      <div class="grid-item half-width">
        <UsageAnalyticsCard />
      </div>

      <!-- Revenue Dashboard -->
      <div class="grid-item half-width">
        <RevenueDashboardCard />
      </div>

      <!-- User Management Overview -->
      <div class="grid-item half-width">
        <UserManagementCard />
      </div>

      <!-- Security Audit -->
      <div class="grid-item half-width">
        <SecurityAuditCard />
      </div>

      <!-- System Configuration -->
      <div class="grid-item full-width">
        <SystemConfigCard />
      </div>
    </div>

    <!-- Recent Activity Section -->
    <div class="recent-activity">
      <div class="section-header">
        <h3>Recent System Activity</h3>
        <div class="header-actions">
          <select v-model="activityFilter" class="form-select form-select-sm">
            <option value="all">All Activities</option>
            <option value="critical">Critical Events</option>
            <option value="security">Security Events</option>
            <option value="user">User Activities</option>
            <option value="system">System Events</option>
          </select>
          <button @click="viewAllActivity" class="btn btn-sm btn-outline-primary">
            View All
          </button>
        </div>
      </div>

      <div class="activity-timeline">
        <div 
          v-for="activity in filteredActivities" 
          :key="activity.id"
          class="activity-item"
          :class="activity.type"
        >
          <div class="activity-icon">
            <i :class="activity.icon"></i>
          </div>
          <div class="activity-content">
            <div class="activity-header">
              <h5>{{ activity.title }}</h5>
              <span class="activity-time">{{ formatTime(activity.timestamp) }}</span>
            </div>
            <p class="activity-description">{{ activity.description }}</p>
            <div class="activity-meta" v-if="activity.user || activity.ip">
              <span v-if="activity.user" class="meta-item">
                <i class="fas fa-user"></i>
                {{ activity.user }}
              </span>
              <span v-if="activity.ip" class="meta-item">
                <i class="fas fa-globe"></i>
                {{ activity.ip }}
              </span>
            </div>
          </div>
          <div class="activity-actions" v-if="activity.actions">
            <button 
              v-for="action in activity.actions" 
              :key="action.id"
              @click="handleActivityAction(action, activity)"
              class="btn btn-sm btn-outline-secondary"
            >
              <i :class="action.icon"></i>
              {{ action.label }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- System Alerts -->
    <div class="system-alerts" v-if="systemAlerts.length > 0">
      <div class="section-header">
        <h3>System Alerts</h3>
        <button @click="dismissAllAlerts" class="btn btn-sm btn-outline-danger">
          Dismiss All
        </button>
      </div>

      <div class="alerts-container">
        <div 
          v-for="alert in systemAlerts" 
          :key="alert.id"
          class="alert-item"
          :class="alert.severity"
        >
          <div class="alert-icon">
            <i :class="alert.icon"></i>
          </div>
          <div class="alert-content">
            <h5>{{ alert.title }}</h5>
            <p>{{ alert.message }}</p>
            <div class="alert-meta">
              <span class="alert-time">{{ formatTime(alert.timestamp) }}</span>
              <span class="alert-source">{{ alert.source }}</span>
            </div>
          </div>
          <div class="alert-actions">
            <button @click="resolveAlert(alert)" class="btn btn-sm btn-success">
              <i class="fas fa-check"></i>
              Resolve
            </button>
            <button @click="dismissAlert(alert)" class="btn btn-sm btn-outline-secondary">
              <i class="fas fa-times"></i>
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import SystemHealthCard from '@/components/super-admin/SystemHealthCard.vue'
import UsageAnalyticsCard from '@/components/super-admin/UsageAnalyticsCard.vue'
import RevenueDashboardCard from '@/components/super-admin/RevenueDashboardCard.vue'
import UserManagementCard from '@/components/super-admin/UserManagementCard.vue'
import SecurityAuditCard from '@/components/super-admin/SecurityAuditCard.vue'
import SystemConfigCard from '@/components/super-admin/SystemConfigCard.vue'

const notificationStore = useNotificationStore()

// State
const isRefreshing = ref(false)
const activityFilter = ref('all')
let refreshInterval = null

// System Status
const systemStatus = ref({
  level: 'healthy',
  icon: 'fas fa-check-circle',
  title: 'All Systems Operational',
  message: 'All platform services are running normally with no detected issues.',
  actions: []
})

// Quick Stats
const quickStats = ref([
  {
    id: 'users',
    icon: 'fas fa-users',
    label: 'Total Users',
    value: '12,847',
    change: '+5.2%',
    trend: 'positive',
    trendIcon: 'fas fa-arrow-up',
    color: '#28a745'
  },
  {
    id: 'revenue',
    icon: 'fas fa-dollar-sign',
    label: 'Monthly Revenue',
    value: '$284,592',
    change: '+12.8%',
    trend: 'positive',
    trendIcon: 'fas fa-arrow-up',
    color: '#17a2b8'
  },
  {
    id: 'campaigns',
    icon: 'fas fa-bullhorn',
    label: 'Active Campaigns',
    value: '3,421',
    change: '+8.4%',
    trend: 'positive',
    trendIcon: 'fas fa-arrow-up',
    color: '#ffc107'
  },
  {
    id: 'performance',
    icon: 'fas fa-tachometer-alt',
    label: 'System Performance',
    value: '98.7%',
    change: '-0.3%',
    trend: 'negative',
    trendIcon: 'fas fa-arrow-down',
    color: '#dc3545'
  }
])

// Recent Activities
const recentActivities = ref([
  {
    id: 1,
    type: 'security',
    icon: 'fas fa-shield-alt',
    title: 'Security Scan Completed',
    description: 'Automated security scan completed with no threats detected.',
    timestamp: new Date('2024-01-10T10:30:00'),
    user: 'System',
    ip: null,
    actions: [
      { id: 'view', label: 'View Report', icon: 'fas fa-eye' }
    ]
  },
  {
    id: 2,
    type: 'user',
    icon: 'fas fa-user-plus',
    title: 'New Super Admin Created',
    description: 'A new super admin account was created for John Smith.',
    timestamp: new Date('2024-01-10T09:45:00'),
    user: 'Jane Doe',
    ip: '192.168.1.100',
    actions: [
      { id: 'view', label: 'View User', icon: 'fas fa-eye' }
    ]
  },
  {
    id: 3,
    type: 'system',
    icon: 'fas fa-database',
    title: 'Database Backup Completed',
    description: 'Scheduled database backup completed successfully.',
    timestamp: new Date('2024-01-10T02:00:00'),
    user: 'System',
    ip: null,
    actions: [
      { id: 'download', label: 'Download', icon: 'fas fa-download' }
    ]
  },
  {
    id: 4,
    type: 'critical',
    icon: 'fas fa-exclamation-triangle',
    title: 'High Memory Usage Alert',
    description: 'Server memory usage exceeded 85% threshold.',
    timestamp: new Date('2024-01-09T23:15:00'),
    user: 'System',
    ip: null,
    actions: [
      { id: 'investigate', label: 'Investigate', icon: 'fas fa-search' }
    ]
  },
  {
    id: 5,
    type: 'user',
    icon: 'fas fa-sign-out-alt',
    title: 'Mass User Logout',
    description: 'Security policy triggered mass logout for inactive sessions.',
    timestamp: new Date('2024-01-09T20:00:00'),
    user: 'Security System',
    ip: null,
    actions: []
  }
])

// System Alerts
const systemAlerts = ref([
  {
    id: 1,
    severity: 'warning',
    icon: 'fas fa-exclamation-triangle',
    title: 'SSL Certificate Expiring',
    message: 'SSL certificate for api.adsellers.com will expire in 15 days.',
    timestamp: new Date('2024-01-10T08:00:00'),
    source: 'Certificate Monitor'
  },
  {
    id: 2,
    severity: 'info',
    icon: 'fas fa-info-circle',
    title: 'Scheduled Maintenance',
    message: 'System maintenance is scheduled for this weekend.',
    timestamp: new Date('2024-01-10T07:30:00'),
    source: 'Maintenance Scheduler'
  }
])

// Computed
const filteredActivities = computed(() => {
  if (activityFilter.value === 'all') {
    return recentActivities.value
  }
  return recentActivities.value.filter(activity => activity.type === activityFilter.value)
})

// Methods
const refreshDashboard = async () => {
  isRefreshing.value = true
  try {
    // Simulate API calls
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Update system status
    updateSystemStatus()
    
    // Update quick stats
    updateQuickStats()
    
    notificationStore.addNotification({
      type: 'success',
      message: 'Dashboard refreshed successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to refresh dashboard'
    })
  } finally {
    isRefreshing.value = false
  }
}

const updateSystemStatus = () => {
  // Simulate system health check
  const healthLevels = ['healthy', 'warning', 'critical']
  const currentLevel = healthLevels[Math.floor(Math.random() * 3)]
  
  const statusConfig = {
    healthy: {
      icon: 'fas fa-check-circle',
      title: 'All Systems Operational',
      message: 'All platform services are running normally with no detected issues.',
      actions: []
    },
    warning: {
      icon: 'fas fa-exclamation-triangle',
      title: 'Minor Issues Detected',
      message: 'Some non-critical issues have been detected. System performance may be affected.',
      actions: [
        { id: 'investigate', label: 'Investigate', icon: 'fas fa-search', class: 'btn-warning' }
      ]
    },
    critical: {
      icon: 'fas fa-times-circle',
      title: 'Critical Issues Detected',
      message: 'Critical system issues require immediate attention.',
      actions: [
        { id: 'emergency', label: 'Emergency Response', icon: 'fas fa-exclamation', class: 'btn-danger' },
        { id: 'contact', label: 'Contact Support', icon: 'fas fa-phone', class: 'btn-outline-danger' }
      ]
    }
  }
  
  systemStatus.value = {
    level: currentLevel,
    ...statusConfig[currentLevel]
  }
}

const updateQuickStats = () => {
  // Simulate stat updates
  quickStats.value.forEach(stat => {
    const changePercent = (Math.random() * 20 - 10).toFixed(1)
    stat.change = `${changePercent > 0 ? '+' : ''}${changePercent}%`
    stat.trend = changePercent > 0 ? 'positive' : 'negative'
    stat.trendIcon = changePercent > 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'
  })
}

const exportReport = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Generating system report...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'System report exported successfully'
    })
  }, 2000)
}

const handleStatusAction = (action) => {
  console.log('Status action:', action)
  notificationStore.addNotification({
    type: 'info',
    message: `Executing ${action.label}...`
  })
}

const viewAllActivity = () => {
  console.log('View all activity')
}

const handleActivityAction = (action, activity) => {
  console.log('Activity action:', action, activity)
  notificationStore.addNotification({
    type: 'info',
    message: `${action.label} for ${activity.title}`
  })
}

const resolveAlert = (alert) => {
  const index = systemAlerts.value.findIndex(a => a.id === alert.id)
  if (index > -1) {
    systemAlerts.value.splice(index, 1)
    notificationStore.addNotification({
      type: 'success',
      message: 'Alert resolved successfully'
    })
  }
}

const dismissAlert = (alert) => {
  const index = systemAlerts.value.findIndex(a => a.id === alert.id)
  if (index > -1) {
    systemAlerts.value.splice(index, 1)
    notificationStore.addNotification({
      type: 'info',
      message: 'Alert dismissed'
    })
  }
}

const dismissAllAlerts = () => {
  systemAlerts.value = []
  notificationStore.addNotification({
    type: 'info',
    message: 'All alerts dismissed'
  })
}

const formatTime = (date) => {
  return new Date(date).toLocaleString()
}

// Auto-refresh setup
const setupAutoRefresh = () => {
  refreshInterval = setInterval(() => {
    updateSystemStatus()
    updateQuickStats()
  }, 30000) // Refresh every 30 seconds
}

onMounted(() => {
  setupAutoRefresh()
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.system-overview {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.header-content h1 {
  margin: 0;
  color: #2c3e50;
  font-size: 2rem;
  font-weight: 600;
}

.header-content h1 i {
  margin-right: 0.75rem;
  color: #667eea;
}

.page-description {
  margin: 0.5rem 0 0 0;
  color: #6c757d;
  font-size: 1.1rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.status-banner {
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  border-left: 4px solid;
}

.status-banner.healthy {
  background: #d1edff;
  border-left-color: #28a745;
  color: #155724;
}

.status-banner.warning {
  background: #fff3cd;
  border-left-color: #ffc107;
  color: #856404;
}

.status-banner.critical {
  background: #f8d7da;
  border-left-color: #dc3545;
  color: #721c24;
}

.status-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.status-icon {
  font-size: 2rem;
}

.status-info {
  flex: 1;
}

.status-info h4 {
  margin: 0 0 0.25rem 0;
  font-weight: 600;
}

.status-info p {
  margin: 0;
  opacity: 0.8;
}

.status-actions {
  display: flex;
  gap: 0.5rem;
}

.quick-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #6c757d;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.stat-change {
  font-size: 0.875rem;
  font-weight: 600;
}

.stat-change.positive {
  color: #28a745;
}

.stat-change.negative {
  color: #dc3545;
}

.stat-change i {
  margin-right: 0.25rem;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.grid-item.full-width {
  grid-column: span 12;
}

.grid-item.half-width {
  grid-column: span 6;
}

.recent-activity,
.system-alerts {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 1.5rem 0 1.5rem;
  margin-bottom: 1rem;
}

.section-header h3 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.activity-timeline {
  padding: 0 1.5rem 1.5rem 1.5rem;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin-bottom: 1rem;
  transition: box-shadow 0.2s ease;
}

.activity-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.activity-item.critical {
  border-left: 4px solid #dc3545;
}

.activity-item.security {
  border-left: 4px solid #ffc107;
}

.activity-item.user {
  border-left: 4px solid #17a2b8;
}

.activity-item.system {
  border-left: 4px solid #28a745;
}

.activity-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #f8f9fa;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6c757d;
  flex-shrink: 0;
}

.activity-content {
  flex: 1;
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.activity-header h5 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #2c3e50;
}

.activity-time {
  color: #6c757d;
  font-size: 0.875rem;
}

.activity-description {
  margin: 0 0 0.5rem 0;
  color: #495057;
  line-height: 1.5;
}

.activity-meta {
  display: flex;
  gap: 1rem;
}

.meta-item {
  color: #6c757d;
  font-size: 0.875rem;
}

.meta-item i {
  margin-right: 0.25rem;
}

.activity-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.alerts-container {
  padding: 0 1.5rem 1.5rem 1.5rem;
}

.alert-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.alert-item.warning {
  background: #fff3cd;
  border: 1px solid #ffeaa7;
}

.alert-item.info {
  background: #d1ecf1;
  border: 1px solid #bee5eb;
}

.alert-item.critical {
  background: #f8d7da;
  border: 1px solid #f5c6cb;
}

.alert-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  flex-shrink: 0;
}

.alert-item.warning .alert-icon {
  background: #ffc107;
  color: white;
}

.alert-item.info .alert-icon {
  background: #17a2b8;
  color: white;
}

.alert-item.critical .alert-icon {
  background: #dc3545;
  color: white;
}

.alert-content {
  flex: 1;
}

.alert-content h5 {
  margin: 0 0 0.5rem 0;
  font-weight: 600;
}

.alert-content p {
  margin: 0 0 0.5rem 0;
  line-height: 1.5;
}

.alert-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #6c757d;
}

.alert-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

@media (max-width: 1200px) {
  .grid-item.half-width {
    grid-column: span 12;
  }
}

@media (max-width: 768px) {
  .system-overview {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .status-content {
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
  }
  
  .status-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .quick-stats {
    grid-template-columns: 1fr;
  }
  
  .activity-item,
  .alert-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .activity-actions,
  .alert-actions {
    flex-direction: row;
    width: 100%;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>



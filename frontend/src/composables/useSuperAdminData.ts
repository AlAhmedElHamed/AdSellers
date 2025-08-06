import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useDashboardData } from './useDashboardData'
import { useNotificationStore } from '@/stores/notifications'

/**
 * Composable for managing Super Admin dashboard data
 * Extends the base useDashboardData composable with Super Admin specific functionality
 */
export function useSuperAdminData() {
  // Initialize the base dashboard data composable
  const {
    isLoading,
    isRefreshing,
    metrics,
    roleSpecificData,
    notifications,
    quickActions,
    refreshData,
    exportDashboard,
    realTimeMetrics,
    isRealTimeConnected
  } = useDashboardData({
    role: 'super_admin',
    autoRefresh: true,
    enableRealtime: true
  })

  const notificationStore = useNotificationStore()

  // System health computed properties
  const systemHealthData = computed(() => {
    return roleSpecificData.value?.systemHealth || {
      status: 'unknown',
      uptime: 0,
      responseTime: 0,
      errorRate: 0,
      activeUsers: 0,
      systemLoad: 0,
      memoryUsage: 0,
      diskUsage: 0,
      services: []
    }
  })

  // System status computed properties
  const systemStatus = computed(() => {
    if (!systemHealthData.value) {
      return {
        level: 'unknown',
        icon: 'fas fa-question-circle',
        title: 'System Status Unknown',
        message: 'Unable to retrieve system status',
        actions: []
      }
    }
    
    switch (systemHealthData.value.status) {
      case 'healthy':
        return {
          level: 'healthy',
          icon: 'fas fa-check-circle',
          title: 'All Systems Operational',
          message: 'All platform services are running normally with no detected issues.',
          actions: []
        }
      case 'warning':
        return {
          level: 'warning',
          icon: 'fas fa-exclamation-triangle',
          title: 'System Performance Degraded',
          message: 'Some services are experiencing degraded performance. Technical team has been notified.',
          actions: [
            { 
              id: 'view-details', 
              label: 'View Details', 
              icon: 'fas fa-search', 
              class: 'btn-warning'
            }
          ]
        }
      case 'critical':
        return {
          level: 'critical',
          icon: 'fas fa-times-circle',
          title: 'Critical System Issues',
          message: 'Critical system issues detected. Immediate attention required.',
          actions: [
            { 
              id: 'view-details', 
              label: 'View Details', 
              icon: 'fas fa-search', 
              class: 'btn-danger'
            },
            { 
              id: 'emergency-contact', 
              label: 'Emergency Contact', 
              icon: 'fas fa-phone', 
              class: 'btn-outline-danger'
            }
          ]
        }
      default:
        return {
          level: 'unknown',
          icon: 'fas fa-question-circle',
          title: 'System Status Unknown',
          message: 'Unable to retrieve system status',
          actions: []
        }
    }
  })

  // Quick stats computed from metrics
  const quickStats = computed(() => {
    return [
      {
        id: 'users',
        icon: 'fas fa-users',
        label: 'Total Users',
        value: metrics.value?.totalUsers?.toLocaleString() || '0',
        change: metrics.value?.userGrowth > 0 ? `+${metrics.value?.userGrowth}%` : `${metrics.value?.userGrowth}%`,
        trend: metrics.value?.userGrowth >= 0 ? 'positive' : 'negative',
        trendIcon: metrics.value?.userGrowth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down',
        color: metrics.value?.userGrowth >= 0 ? '#28a745' : '#dc3545'
      },
      {
        id: 'teams',
        icon: 'fas fa-user-friends',
        label: 'Active Teams',
        value: metrics.value?.activeTeams?.toLocaleString() || '0',
        change: metrics.value?.teamGrowth > 0 ? `+${metrics.value?.teamGrowth}%` : `${metrics.value?.teamGrowth}%`,
        trend: metrics.value?.teamGrowth >= 0 ? 'positive' : 'negative',
        trendIcon: metrics.value?.teamGrowth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down',
        color: metrics.value?.teamGrowth >= 0 ? '#28a745' : '#dc3545'
      },
      {
        id: 'revenue',
        icon: 'fas fa-chart-line',
        label: 'Total Revenue',
        value: formatCurrency(metrics.value?.totalRevenue || 0),
        change: metrics.value?.revenueGrowth > 0 ? `+${metrics.value?.revenueGrowth}%` : `${metrics.value?.revenueGrowth}%`,
        trend: metrics.value?.revenueGrowth >= 0 ? 'positive' : 'negative',
        trendIcon: metrics.value?.revenueGrowth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down',
        color: metrics.value?.revenueGrowth >= 0 ? '#28a745' : '#dc3545'
      },
      {
        id: 'performance',
        icon: 'fas fa-tachometer-alt',
        label: 'System Performance',
        value: `${systemHealthData.value?.systemLoad ? (100 - systemHealthData.value.systemLoad).toFixed(1) : 0}%`,
        change: realTimeMetrics.value?.performanceTrend > 0 ? `+${realTimeMetrics.value?.performanceTrend}%` : `${realTimeMetrics.value?.performanceTrend || 0}%`,
        trend: realTimeMetrics.value?.performanceTrend >= 0 ? 'positive' : 'negative',
        trendIcon: realTimeMetrics.value?.performanceTrend >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down',
        color: realTimeMetrics.value?.performanceTrend >= 0 ? '#28a745' : '#dc3545'
      }
    ]
  })

  // User activity data
  const userActivityData = computed(() => {
    return roleSpecificData.value?.userActivity || []
  })

  // Team performance data
  const teamPerformanceData = computed(() => {
    return roleSpecificData.value?.teamPerformance || []
  })

  // System alerts data
  const systemAlerts = computed(() => {
    // Combine alerts from roleSpecificData and notifications
    const roleAlerts = roleSpecificData.value?.alerts || []
    const systemNotifications = notifications.value?.filter(n => 
      n.type === 'system' || n.type === 'security' || n.priority === 'high' || n.priority === 'critical'
    ) || []
    
    // Convert notifications to alert format if needed
    const formattedNotifications = systemNotifications.map(notification => ({
      id: notification.id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      timestamp: notification.timestamp,
      priority: notification.priority,
      icon: getAlertIcon(notification.type),
      actions: [
        { id: 'view', label: 'View Details', icon: 'fas fa-search' },
        { id: 'dismiss', label: 'Dismiss', icon: 'fas fa-times' }
      ]
    }))
    
    return [...roleAlerts, ...formattedNotifications]
  })

  // Recent activities
  const recentActivities = computed(() => {
    // Combine activities from roleSpecificData and transform to expected format
    const activities = roleSpecificData.value?.recentActivity || []
    
    return activities.map(activity => ({
      id: activity.id,
      type: activity.type || 'system',
      icon: getActivityIcon(activity.type || 'system'),
      title: activity.title,
      description: activity.description,
      timestamp: activity.timestamp,
      user: activity.userName || 'System',
      ip: activity.ipAddress || null,
      actions: [
        { id: 'view', label: 'View Details', icon: 'fas fa-search' }
      ]
    }))
  })

  // Activity filter
  const activityFilter = ref('all')
  
  // Filtered activities based on the selected filter
  const filteredActivities = computed(() => {
    if (activityFilter.value === 'all') {
      return recentActivities.value
    }
    
    return recentActivities.value.filter(activity => activity.type === activityFilter.value)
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

  function formatRelativeTime(date: Date | string): string {
    if (!date) return 'Unknown'
    
    const now = new Date()
    const parsedDate = typeof date === 'string' ? new Date(date) : date
    const diffInSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000)
    
    if (diffInSeconds < 60) return 'Just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`
    
    return parsedDate.toLocaleDateString()
  }

  function getActivityIcon(type: string): string {
    switch (type) {
      case 'security':
        return 'fas fa-shield-alt'
      case 'user':
        return 'fas fa-user'
      case 'system':
        return 'fas fa-server'
      case 'critical':
        return 'fas fa-exclamation-circle'
      default:
        return 'fas fa-info-circle'
    }
  }

  function getAlertIcon(type: string): string {
    switch (type) {
      case 'warning':
        return 'fas fa-exclamation-triangle'
      case 'error':
      case 'critical':
        return 'fas fa-exclamation-circle'
      case 'security':
        return 'fas fa-shield-alt'
      case 'info':
      default:
        return 'fas fa-info-circle'
    }
  }

  // Event handlers
  function handleStatusAction(action: any) {
    console.log('Status action clicked:', action)
    // Implement status action handling
  }

  function viewAllActivity() {
    console.log('View all activity clicked')
    // Implement navigation to activity log page
  }

  function dismissAlert(alert: any) {
    console.log('Dismiss alert clicked:', alert)
    // Implement alert dismissal
    notificationStore.dismissNotification(alert.id)
  }

  function dismissAllAlerts() {
    console.log('Dismiss all alerts clicked')
    // Implement dismissal of all alerts
    systemAlerts.value.forEach(alert => {
      notificationStore.dismissNotification(alert.id)
    })
  }

  function exportReport() {
    const dateRange = {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      end: new Date()
    }
    exportDashboard('pdf', dateRange)
  }

  function refreshDashboard() {
    refreshData()
  }

  return {
    // Base dashboard data
    isLoading,
    isRefreshing,
    metrics,
    refreshData: refreshDashboard,
    exportReport,
    
    // Super Admin specific data
    systemStatus,
    systemHealthData,
    quickStats,
    userActivityData,
    teamPerformanceData,
    systemAlerts,
    recentActivities,
    filteredActivities,
    activityFilter,
    
    // Utility functions
    formatCurrency,
    formatUptime,
    formatRelativeTime,
    
    // Event handlers
    handleStatusAction,
    viewAllActivity,
    dismissAlert,
    dismissAllAlerts,
    
    // Real-time status
    isRealTimeConnected
  }
}

<template>
  <div class="support-metrics-card">
    <div class="card-header">
      <div class="header-content">
        <div class="header-info">
          <h3 class="card-title">
            <i class="fas fa-chart-line"></i>
            Support Metrics
          </h3>
          <p class="card-subtitle">Performance overview for {{ selectedPeriod }}</p>
        </div>
        <div class="header-actions">
          <select v-model="selectedPeriod" class="period-select" @change="loadMetrics">
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
          </select>
          <button class="action-btn" @click="refreshMetrics" :disabled="loading">
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
          </button>
          <button class="action-btn" @click="exportMetrics">
            <i class="fas fa-download"></i>
          </button>
        </div>
      </div>
    </div>

    <div class="card-content">
      <!-- Key Performance Indicators -->
      <div class="kpi-grid">
        <div class="kpi-card" :class="getKpiStatus(metrics.responseTime)">
          <div class="kpi-icon">
            <i class="fas fa-clock"></i>
          </div>
          <div class="kpi-content">
            <div class="kpi-value">{{ metrics.responseTime.value }}</div>
            <div class="kpi-label">Avg Response Time</div>
            <div class="kpi-change" :class="metrics.responseTime.trend">
              <i :class="getTrendIcon(metrics.responseTime.trend)"></i>
              <span>{{ metrics.responseTime.change }}%</span>
            </div>
          </div>
        </div>

        <div class="kpi-card" :class="getKpiStatus(metrics.resolutionTime)">
          <div class="kpi-icon">
            <i class="fas fa-check-circle"></i>
          </div>
          <div class="kpi-content">
            <div class="kpi-value">{{ metrics.resolutionTime.value }}</div>
            <div class="kpi-label">Avg Resolution Time</div>
            <div class="kpi-change" :class="metrics.resolutionTime.trend">
              <i :class="getTrendIcon(metrics.resolutionTime.trend)"></i>
              <span>{{ metrics.resolutionTime.change }}%</span>
            </div>
          </div>
        </div>

        <div class="kpi-card" :class="getKpiStatus(metrics.satisfactionScore)">
          <div class="kpi-icon">
            <i class="fas fa-smile"></i>
          </div>
          <div class="kpi-content">
            <div class="kpi-value">{{ metrics.satisfactionScore.value }}/5</div>
            <div class="kpi-label">Customer Satisfaction</div>
            <div class="kpi-change" :class="metrics.satisfactionScore.trend">
              <i :class="getTrendIcon(metrics.satisfactionScore.trend)"></i>
              <span>{{ metrics.satisfactionScore.change }}%</span>
            </div>
          </div>
        </div>

        <div class="kpi-card" :class="getKpiStatus(metrics.firstContactResolution)">
          <div class="kpi-icon">
            <i class="fas fa-bullseye"></i>
          </div>
          <div class="kpi-content">
            <div class="kpi-value">{{ metrics.firstContactResolution.value }}%</div>
            <div class="kpi-label">First Contact Resolution</div>
            <div class="kpi-change" :class="metrics.firstContactResolution.trend">
              <i :class="getTrendIcon(metrics.firstContactResolution.trend)"></i>
              <span>{{ metrics.firstContactResolution.change }}%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Detailed Metrics -->
      <div class="metrics-sections">
        <!-- Ticket Volume -->
        <div class="metrics-section">
          <h4 class="section-title">
            <i class="fas fa-ticket-alt"></i>
            Ticket Volume
          </h4>
          
          <div class="metrics-grid">
            <div class="metric-item">
              <div class="metric-header">
                <span class="metric-label">Total Tickets</span>
                <span class="metric-value">{{ ticketMetrics.total }}</span>
              </div>
              <div class="metric-bar">
                <div class="bar-fill" :style="{ width: '100%' }"></div>
              </div>
            </div>
            
            <div class="metric-item">
              <div class="metric-header">
                <span class="metric-label">New Tickets</span>
                <span class="metric-value">{{ ticketMetrics.new }}</span>
              </div>
              <div class="metric-bar">
                <div class="bar-fill new" :style="{ width: getPercentage(ticketMetrics.new, ticketMetrics.total) + '%' }"></div>
              </div>
            </div>
            
            <div class="metric-item">
              <div class="metric-header">
                <span class="metric-label">In Progress</span>
                <span class="metric-value">{{ ticketMetrics.inProgress }}</span>
              </div>
              <div class="metric-bar">
                <div class="bar-fill progress" :style="{ width: getPercentage(ticketMetrics.inProgress, ticketMetrics.total) + '%' }"></div>
              </div>
            </div>
            
            <div class="metric-item">
              <div class="metric-header">
                <span class="metric-label">Resolved</span>
                <span class="metric-value">{{ ticketMetrics.resolved }}</span>
              </div>
              <div class="metric-bar">
                <div class="bar-fill resolved" :style="{ width: getPercentage(ticketMetrics.resolved, ticketMetrics.total) + '%' }"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Team Performance -->
        <div class="metrics-section">
          <h4 class="section-title">
            <i class="fas fa-users"></i>
            Team Performance
          </h4>
          
          <div class="team-metrics">
            <div 
              v-for="member in teamMetrics" 
              :key="member.id"
              class="team-member"
              @click="viewMemberDetails(member)"
            >
              <div class="member-avatar">
                <img :src="member.avatar" :alt="member.name" />
                <div class="status-indicator" :class="member.status"></div>
              </div>
              
              <div class="member-info">
                <div class="member-name">{{ member.name }}</div>
                <div class="member-role">{{ member.role }}</div>
              </div>
              
              <div class="member-stats">
                <div class="stat-item">
                  <span class="stat-label">Tickets</span>
                  <span class="stat-value">{{ member.ticketsHandled }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">Avg Time</span>
                  <span class="stat-value">{{ member.avgResolutionTime }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">Rating</span>
                  <span class="stat-value">{{ member.rating }}/5</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- SLA Compliance -->
        <div class="metrics-section">
          <h4 class="section-title">
            <i class="fas fa-shield-alt"></i>
            SLA Compliance
          </h4>
          
          <div class="sla-metrics">
            <div class="sla-item">
              <div class="sla-header">
                <span class="sla-label">Response Time SLA</span>
                <span class="sla-percentage" :class="getSlaStatus(slaMetrics.responseTime)">{{ slaMetrics.responseTime }}%</span>
              </div>
              <div class="sla-progress">
                <div class="progress-bar">
                  <div 
                    class="progress-fill" 
                    :class="getSlaStatus(slaMetrics.responseTime)"
                    :style="{ width: slaMetrics.responseTime + '%' }"
                  ></div>
                </div>
                <div class="sla-target">Target: 95%</div>
              </div>
            </div>
            
            <div class="sla-item">
              <div class="sla-header">
                <span class="sla-label">Resolution Time SLA</span>
                <span class="sla-percentage" :class="getSlaStatus(slaMetrics.resolutionTime)">{{ slaMetrics.resolutionTime }}%</span>
              </div>
              <div class="sla-progress">
                <div class="progress-bar">
                  <div 
                    class="progress-fill" 
                    :class="getSlaStatus(slaMetrics.resolutionTime)"
                    :style="{ width: slaMetrics.resolutionTime + '%' }"
                  ></div>
                </div>
                <div class="sla-target">Target: 90%</div>
              </div>
            </div>
            
            <div class="sla-item">
              <div class="sla-header">
                <span class="sla-label">Escalation Rate</span>
                <span class="sla-percentage" :class="getSlaStatus(100 - slaMetrics.escalationRate)">{{ slaMetrics.escalationRate }}%</span>
              </div>
              <div class="sla-progress">
                <div class="progress-bar">
                  <div 
                    class="progress-fill" 
                    :class="getSlaStatus(100 - slaMetrics.escalationRate)"
                    :style="{ width: (100 - slaMetrics.escalationRate) + '%' }"
                  ></div>
                </div>
                <div class="sla-target">Target: <5%</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Channel Performance -->
        <div class="metrics-section">
          <h4 class="section-title">
            <i class="fas fa-comments"></i>
            Channel Performance
          </h4>
          
          <div class="channel-metrics">
            <div 
              v-for="channel in channelMetrics" 
              :key="channel.name"
              class="channel-item"
            >
              <div class="channel-header">
                <div class="channel-icon">
                  <i :class="channel.icon"></i>
                </div>
                <div class="channel-info">
                  <span class="channel-name">{{ channel.name }}</span>
                  <span class="channel-volume">{{ channel.volume }} tickets</span>
                </div>
              </div>
              
              <div class="channel-stats">
                <div class="channel-stat">
                  <span class="stat-label">Avg Response</span>
                  <span class="stat-value">{{ channel.avgResponse }}</span>
                </div>
                <div class="channel-stat">
                  <span class="stat-label">Satisfaction</span>
                  <span class="stat-value">{{ channel.satisfaction }}/5</span>
                </div>
                <div class="channel-stat">
                  <span class="stat-label">Resolution Rate</span>
                  <span class="stat-value">{{ channel.resolutionRate }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Overlay -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <span>Loading metrics...</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'

const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const selectedPeriod = ref('week')

// Mock data
const metrics = ref({
  responseTime: {
    value: '2.5m',
    change: -12,
    trend: 'positive',
    target: '3m',
    status: 'good'
  },
  resolutionTime: {
    value: '4.2h',
    change: 8,
    trend: 'negative',
    target: '4h',
    status: 'warning'
  },
  satisfactionScore: {
    value: 4.3,
    change: 5,
    trend: 'positive',
    target: 4.0,
    status: 'good'
  },
  firstContactResolution: {
    value: 78,
    change: -3,
    trend: 'negative',
    target: 80,
    status: 'warning'
  }
})

const ticketMetrics = ref({
  total: 1247,
  new: 89,
  inProgress: 156,
  resolved: 1002
})

const teamMetrics = ref([
  {
    id: 'user-1',
    name: 'Alex Chen',
    role: 'Senior Support Agent',
    avatar: '/api/placeholder/32/32',
    status: 'online',
    ticketsHandled: 45,
    avgResolutionTime: '3.2h',
    rating: 4.8
  },
  {
    id: 'user-2',
    name: 'Sarah Wilson',
    role: 'Support Specialist',
    avatar: '/api/placeholder/32/32',
    status: 'online',
    ticketsHandled: 38,
    avgResolutionTime: '4.1h',
    rating: 4.6
  },
  {
    id: 'user-3',
    name: 'David Kim',
    role: 'Technical Support',
    avatar: '/api/placeholder/32/32',
    status: 'away',
    ticketsHandled: 32,
    avgResolutionTime: '5.8h',
    rating: 4.4
  },
  {
    id: 'user-4',
    name: 'Emma Rodriguez',
    role: 'Support Agent',
    avatar: '/api/placeholder/32/32',
    status: 'online',
    ticketsHandled: 41,
    avgResolutionTime: '3.9h',
    rating: 4.7
  }
])

const slaMetrics = ref({
  responseTime: 87,
  resolutionTime: 92,
  escalationRate: 8
})

const channelMetrics = ref([
  {
    name: 'Email',
    icon: 'fas fa-envelope',
    volume: 456,
    avgResponse: '2.1h',
    satisfaction: 4.2,
    resolutionRate: 94
  },
  {
    name: 'Live Chat',
    icon: 'fas fa-comments',
    volume: 234,
    avgResponse: '45s',
    satisfaction: 4.5,
    resolutionRate: 89
  },
  {
    name: 'Phone',
    icon: 'fas fa-phone',
    volume: 123,
    avgResponse: '12s',
    satisfaction: 4.1,
    resolutionRate: 91
  },
  {
    name: 'Ticket System',
    icon: 'fas fa-ticket-alt',
    volume: 434,
    avgResponse: '1.8h',
    satisfaction: 4.3,
    resolutionRate: 96
  }
])

// Methods
const loadMetrics = async () => {
  loading.value = true
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update metrics based on selected period
    // This would normally fetch from API
    
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to Load Metrics',
      message: 'Unable to load support metrics. Please try again.'
    })
  } finally {
    loading.value = false
  }
}

const refreshMetrics = async () => {
  await loadMetrics()
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Metrics Refreshed',
    message: 'Support metrics have been updated'
  })
}

const exportMetrics = () => {
  // Simulate export functionality
  notificationStore.addNotification({
    type: 'info',
    title: 'Export Started',
    message: 'Metrics report is being generated and will be downloaded shortly'
  })
}

const viewMemberDetails = (member) => {
  router.push(`/dashboard/tech-support/team/${member.id}`)
}

const getKpiStatus = (kpi) => {
  return kpi.status || 'neutral'
}

const getTrendIcon = (trend) => {
  switch (trend) {
    case 'positive': return 'fas fa-arrow-up'
    case 'negative': return 'fas fa-arrow-down'
    default: return 'fas fa-minus'
  }
}

const getSlaStatus = (percentage) => {
  if (percentage >= 95) return 'excellent'
  if (percentage >= 85) return 'good'
  if (percentage >= 70) return 'warning'
  return 'critical'
}

const getPercentage = (value, total) => {
  return total > 0 ? Math.round((value / total) * 100) : 0
}

// Lifecycle
onMounted(() => {
  loadMetrics()
})
</script>

<style scoped>
.support-metrics-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* Card Header */
.card-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-info {
  flex: 1;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.card-title i {
  color: #3b82f6;
}

.card-subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.period-select {
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
}

.period-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.action-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Card Content */
.card-content {
  flex: 1;
  padding: 20px 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* KPI Grid */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.kpi-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: white;
  transition: all 0.2s;
}

.kpi-card.good {
  border-left: 4px solid #10b981;
  background: #f0fdf4;
}

.kpi-card.warning {
  border-left: 4px solid #f59e0b;
  background: #fffbeb;
}

.kpi-card.critical {
  border-left: 4px solid #ef4444;
  background: #fef2f2;
}

.kpi-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
}

.kpi-card.good .kpi-icon {
  background: #dcfce7;
  color: #10b981;
}

.kpi-card.warning .kpi-icon {
  background: #fef3c7;
  color: #f59e0b;
}

.kpi-card.critical .kpi-icon {
  background: #fee2e2;
  color: #ef4444;
}

.kpi-content {
  flex: 1;
}

.kpi-value {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 4px;
}

.kpi-label {
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 500;
  margin-bottom: 4px;
}

.kpi-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
}

.kpi-change.positive {
  color: #10b981;
}

.kpi-change.negative {
  color: #ef4444;
}

.kpi-change.neutral {
  color: #6b7280;
}

/* Metrics Sections */
.metrics-sections {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.metrics-section {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0;
  padding: 16px 20px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.section-title i {
  color: #6b7280;
}

/* Ticket Volume Metrics */
.metrics-grid {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metric-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.metric-value {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
}

.metric-bar {
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.bar-fill:not(.new):not(.progress):not(.resolved) {
  background: #3b82f6;
}

.bar-fill.new {
  background: #f59e0b;
}

.bar-fill.progress {
  background: #3b82f6;
}

.bar-fill.resolved {
  background: #10b981;
}

/* Team Performance */
.team-metrics {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.team-member {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #f3f4f6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.team-member:hover {
  border-color: #e5e7eb;
  background: #f9fafb;
}

.member-avatar {
  position: relative;
  width: 40px;
  height: 40px;
}

.member-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.status-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid white;
}

.status-indicator.online {
  background: #10b981;
}

.status-indicator.away {
  background: #f59e0b;
}

.status-indicator.offline {
  background: #6b7280;
}

.member-info {
  flex: 1;
  min-width: 0;
}

.member-name {
  font-weight: 500;
  color: #111827;
  margin-bottom: 2px;
}

.member-role {
  font-size: 12px;
  color: #6b7280;
}

.member-stats {
  display: flex;
  gap: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-label {
  font-size: 10px;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 500;
}

.stat-value {
  font-size: 12px;
  font-weight: 600;
  color: #111827;
}

/* SLA Metrics */
.sla-metrics {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.sla-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sla-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sla-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.sla-percentage {
  font-size: 16px;
  font-weight: 600;
}

.sla-percentage.excellent {
  color: #10b981;
}

.sla-percentage.good {
  color: #3b82f6;
}

.sla-percentage.warning {
  color: #f59e0b;
}

.sla-percentage.critical {
  color: #ef4444;
}

.sla-progress {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.progress-bar {
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-fill.excellent {
  background: #10b981;
}

.progress-fill.good {
  background: #3b82f6;
}

.progress-fill.warning {
  background: #f59e0b;
}

.progress-fill.critical {
  background: #ef4444;
}

.sla-target {
  font-size: 11px;
  color: #9ca3af;
}

/* Channel Performance */
.channel-metrics {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.channel-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border: 1px solid #f3f4f6;
  border-radius: 8px;
}

.channel-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.channel-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
}

.channel-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.channel-name {
  font-weight: 500;
  color: #111827;
}

.channel-volume {
  font-size: 12px;
  color: #6b7280;
}

.channel-stats {
  display: flex;
  gap: 16px;
}

.channel-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.channel-stat .stat-label {
  font-size: 10px;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 500;
}

.channel-stat .stat-value {
  font-size: 12px;
  font-weight: 600;
  color: #111827;
}

/* Loading Overlay */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #6b7280;
  font-size: 14px;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f4f6;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Responsive Design */
@media (max-width: 1024px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .member-stats {
    gap: 12px;
  }
  
  .channel-stats {
    gap: 12px;
  }
}

@media (max-width: 768px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
  
  .header-actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .team-member {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .member-stats {
    align-self: stretch;
    justify-content: space-around;
  }
  
  .channel-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .channel-stats {
    align-self: stretch;
    justify-content: space-around;
  }
  
  .card-header {
    padding: 16px;
  }
  
  .card-content {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .kpi-card {
    flex-direction: column;
    text-align: center;
  }
  
  .metric-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .sla-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>



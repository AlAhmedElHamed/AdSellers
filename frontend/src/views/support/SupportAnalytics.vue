<template>
  <div class="support-analytics">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Support Analytics</h1>
        <p class="text-muted mb-0">Monitor support performance and team metrics</p>
      </div>
      <div class="d-flex gap-2">
        <div class="dropdown">
          <button class="btn btn-outline-primary dropdown-toggle" data-bs-toggle="dropdown">
            <i class="fas fa-calendar me-2"></i>{{ selectedPeriod.label }}
          </button>
          <ul class="dropdown-menu">
            <li v-for="period in timePeriods" :key="period.value">
              <a class="dropdown-item" @click="changePeriod(period)">{{ period.label }}</a>
            </li>
          </ul>
        </div>
        <button class="btn btn-outline-secondary" @click="exportReport">
          <i class="fas fa-download me-2"></i>Export
        </button>
        <button class="btn btn-outline-secondary" @click="refreshData">
          <i class="fas fa-sync-alt me-2" :class="{ 'fa-spin': loading }"></i>Refresh
        </button>
      </div>
    </div>

    <!-- Key Metrics -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="metric-icon text-primary mb-2">
              <i class="fas fa-ticket-alt fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ formatNumber(metrics.totalTickets) }}</h3>
            <small class="text-muted">Total Tickets</small>
            <div class="metric-change mt-1">
              <span :class="getChangeClass(metrics.ticketsChange)">
                <i :class="getChangeIcon(metrics.ticketsChange)" class="me-1"></i>
                {{ Math.abs(metrics.ticketsChange) }}%
              </span>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="metric-icon text-success mb-2">
              <i class="fas fa-check-circle fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ formatNumber(metrics.resolvedTickets) }}</h3>
            <small class="text-muted">Resolved Tickets</small>
            <div class="metric-change mt-1">
              <span :class="getChangeClass(metrics.resolvedChange)">
                <i :class="getChangeIcon(metrics.resolvedChange)" class="me-1"></i>
                {{ Math.abs(metrics.resolvedChange) }}%
              </span>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="metric-icon text-info mb-2">
              <i class="fas fa-clock fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ formatDuration(metrics.avgResponseTime) }}</h3>
            <small class="text-muted">Avg Response Time</small>
            <div class="metric-change mt-1">
              <span :class="getChangeClass(-metrics.responseTimeChange)">
                <i :class="getChangeIcon(-metrics.responseTimeChange)" class="me-1"></i>
                {{ Math.abs(metrics.responseTimeChange) }}%
              </span>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="metric-icon text-warning mb-2">
              <i class="fas fa-star fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ metrics.avgSatisfaction }}/5</h3>
            <small class="text-muted">Avg Satisfaction</small>
            <div class="metric-change mt-1">
              <span :class="getChangeClass(metrics.satisfactionChange)">
                <i :class="getChangeIcon(metrics.satisfactionChange)" class="me-1"></i>
                {{ Math.abs(metrics.satisfactionChange) }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="row mb-4">
      <!-- Ticket Volume Chart -->
      <div class="col-md-8">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-chart-line me-2"></i>Ticket Volume Trend
            </h6>
          </div>
          <div class="card-body">
            <canvas ref="ticketVolumeChart" height="300"></canvas>
          </div>
        </div>
      </div>

      <!-- Ticket Status Distribution -->
      <div class="col-md-4">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-chart-pie me-2"></i>Ticket Status
            </h6>
          </div>
          <div class="card-body">
            <canvas ref="statusChart" height="300"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Metrics -->
    <div class="row mb-4">
      <!-- Response Time Chart -->
      <div class="col-md-6">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-tachometer-alt me-2"></i>Response Time Trends
            </h6>
          </div>
          <div class="card-body">
            <canvas ref="responseTimeChart" height="250"></canvas>
          </div>
        </div>
      </div>

      <!-- Satisfaction Scores -->
      <div class="col-md-6">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-smile me-2"></i>Customer Satisfaction
            </h6>
          </div>
          <div class="card-body">
            <canvas ref="satisfactionChart" height="250"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- Agent Performance -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <div class="d-flex justify-content-between align-items-center">
              <h6 class="mb-0">
                <i class="fas fa-users me-2"></i>Agent Performance
              </h6>
              <div class="btn-group btn-group-sm">
                <button
                  class="btn"
                  :class="agentMetric === 'tickets' ? 'btn-primary' : 'btn-outline-secondary'"
                  @click="agentMetric = 'tickets'"
                >
                  Tickets
                </button>
                <button
                  class="btn"
                  :class="agentMetric === 'response' ? 'btn-primary' : 'btn-outline-secondary'"
                  @click="agentMetric = 'response'"
                >
                  Response Time
                </button>
                <button
                  class="btn"
                  :class="agentMetric === 'satisfaction' ? 'btn-primary' : 'btn-outline-secondary'"
                  @click="agentMetric = 'satisfaction'"
                >
                  Satisfaction
                </button>
              </div>
            </div>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Agent</th>
                    <th>Tickets Handled</th>
                    <th>Avg Response Time</th>
                    <th>Satisfaction Score</th>
                    <th>Resolution Rate</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="agent in agentPerformance" :key="agent.id">
                    <td>
                      <div class="d-flex align-items-center">
                        <div class="avatar-sm me-3">
                          <img
                            v-if="agent.avatar"
                            :src="agent.avatar"
                            :alt="agent.name"
                            class="rounded-circle"
                            width="32"
                            height="32"
                          >
                          <div v-else class="avatar-placeholder rounded-circle d-flex align-items-center justify-content-center">
                            {{ agent.name.charAt(0) }}
                          </div>
                        </div>
                        <div>
                          <div class="fw-medium">{{ agent.name }}</div>
                          <small class="text-muted">{{ agent.email }}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="fw-medium">{{ agent.ticketsHandled }}</span>
                      <div class="progress mt-1" style="height: 4px;">
                        <div
                          class="progress-bar bg-primary"
                          :style="{ width: `${(agent.ticketsHandled / maxTickets) * 100}%` }"
                        ></div>
                      </div>
                    </td>
                    <td>
                      <span class="fw-medium">{{ formatDuration(agent.avgResponseTime) }}</span>
                      <div class="progress mt-1" style="height: 4px;">
                        <div
                          class="progress-bar"
                          :class="getResponseTimeColor(agent.avgResponseTime)"
                          :style="{ width: `${Math.min((agent.avgResponseTime / maxResponseTime) * 100, 100)}%` }"
                        ></div>
                      </div>
                    </td>
                    <td>
                      <span class="fw-medium">{{ agent.satisfactionScore }}/5</span>
                      <div class="progress mt-1" style="height: 4px;">
                        <div
                          class="progress-bar bg-warning"
                          :style="{ width: `${(agent.satisfactionScore / 5) * 100}%` }"
                        ></div>
                      </div>
                    </td>
                    <td>
                      <span class="fw-medium">{{ agent.resolutionRate }}%</span>
                      <div class="progress mt-1" style="height: 4px;">
                        <div
                          class="progress-bar bg-success"
                          :style="{ width: `${agent.resolutionRate}%` }"
                        ></div>
                      </div>
                    </td>
                    <td>
                      <span class="badge" :class="`bg-${getAgentStatusColor(agent.status)}`">
                        {{ agent.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Channel Performance -->
    <div class="row mb-4">
      <div class="col-md-8">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-comments me-2"></i>Channel Performance
            </h6>
          </div>
          <div class="card-body">
            <canvas ref="channelChart" height="250"></canvas>
          </div>
        </div>
      </div>

      <!-- SLA Compliance -->
      <div class="col-md-4">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-clock me-2"></i>SLA Compliance
            </h6>
          </div>
          <div class="card-body">
            <div class="sla-metrics">
              <div class="sla-item mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="fw-medium">First Response</span>
                  <span class="text-success">{{ slaMetrics.firstResponse }}%</span>
                </div>
                <div class="progress" style="height: 8px;">
                  <div
                    class="progress-bar bg-success"
                    :style="{ width: `${slaMetrics.firstResponse}%` }"
                  ></div>
                </div>
              </div>
              
              <div class="sla-item mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="fw-medium">Resolution Time</span>
                  <span class="text-warning">{{ slaMetrics.resolution }}%</span>
                </div>
                <div class="progress" style="height: 8px;">
                  <div
                    class="progress-bar bg-warning"
                    :style="{ width: `${slaMetrics.resolution}%` }"
                  ></div>
                </div>
              </div>
              
              <div class="sla-item mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="fw-medium">Escalation Time</span>
                  <span class="text-info">{{ slaMetrics.escalation }}%</span>
                </div>
                <div class="progress" style="height: 8px;">
                  <div
                    class="progress-bar bg-info"
                    :style="{ width: `${slaMetrics.escalation}%` }"
                  ></div>
                </div>
              </div>
              
              <div class="sla-item">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="fw-medium">Overall SLA</span>
                  <span :class="getSLAColor(slaMetrics.overall)">{{ slaMetrics.overall }}%</span>
                </div>
                <div class="progress" style="height: 8px;">
                  <div
                    class="progress-bar"
                    :class="getSLAProgressColor(slaMetrics.overall)"
                    :style="{ width: `${slaMetrics.overall}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="row">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-history me-2"></i>Recent Activity
            </h6>
          </div>
          <div class="card-body">
            <div class="activity-timeline">
              <div v-for="activity in recentActivity" :key="activity.id" class="activity-item">
                <div class="activity-icon">
                  <i :class="getActivityIcon(activity.type)" :class="getActivityColor(activity.type)"></i>
                </div>
                <div class="activity-content">
                  <div class="activity-title">{{ activity.title }}</div>
                  <div class="activity-description text-muted">{{ activity.description }}</div>
                  <div class="activity-time text-muted small">{{ formatDate(activity.timestamp) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import Chart from 'chart.js/auto'

// Reactive data
const loading = ref(false)
const agentMetric = ref<'tickets' | 'response' | 'satisfaction'>('tickets')

const selectedPeriod = ref({ value: '7d', label: 'Last 7 days' })
const timePeriods = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' }
]

const metrics = ref({
  totalTickets: 1247,
  resolvedTickets: 1089,
  avgResponseTime: 3600, // seconds
  avgSatisfaction: 4.2,
  ticketsChange: 12.5,
  resolvedChange: 8.3,
  responseTimeChange: -15.2,
  satisfactionChange: 5.1
})

const agentPerformance = ref([
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah@company.com',
    avatar: null,
    ticketsHandled: 156,
    avgResponseTime: 2400,
    satisfactionScore: 4.8,
    resolutionRate: 94,
    status: 'online'
  },
  {
    id: '2',
    name: 'Mike Chen',
    email: 'mike@company.com',
    avatar: null,
    ticketsHandled: 142,
    avgResponseTime: 3200,
    satisfactionScore: 4.6,
    resolutionRate: 91,
    status: 'online'
  },
  {
    id: '3',
    name: 'Emily Davis',
    email: 'emily@company.com',
    avatar: null,
    ticketsHandled: 134,
    avgResponseTime: 2800,
    satisfactionScore: 4.7,
    resolutionRate: 93,
    status: 'away'
  }
])

const slaMetrics = ref({
  firstResponse: 87,
  resolution: 76,
  escalation: 92,
  overall: 85
})

const recentActivity = ref([
  {
    id: '1',
    type: 'ticket_created',
    title: 'New ticket created',
    description: 'High priority ticket #1247 created by John Doe',
    timestamp: new Date().toISOString()
  },
  {
    id: '2',
    type: 'ticket_resolved',
    title: 'Ticket resolved',
    description: 'Ticket #1246 resolved by Sarah Johnson',
    timestamp: new Date(Date.now() - 300000).toISOString()
  },
  {
    id: '3',
    type: 'agent_online',
    title: 'Agent came online',
    description: 'Mike Chen is now available',
    timestamp: new Date(Date.now() - 600000).toISOString()
  }
])

// Chart refs
const ticketVolumeChart = ref<HTMLCanvasElement>()
const statusChart = ref<HTMLCanvasElement>()
const responseTimeChart = ref<HTMLCanvasElement>()
const satisfactionChart = ref<HTMLCanvasElement>()
const channelChart = ref<HTMLCanvasElement>()

// Computed
const maxTickets = computed(() => Math.max(...agentPerformance.value.map(a => a.ticketsHandled)))
const maxResponseTime = computed(() => Math.max(...agentPerformance.value.map(a => a.avgResponseTime)))

// Methods
const refreshData = () => {
  loading.value = true
  // Simulate API call
  setTimeout(() => {
    loading.value = false
  }, 1000)
}

const changePeriod = (period: { value: string; label: string }) => {
  selectedPeriod.value = period
  refreshData()
}

const exportReport = () => {
  // Implement export functionality
  console.log('Exporting report...')
}

const initializeCharts = () => {
  nextTick(() => {
    // Ticket Volume Chart
    if (ticketVolumeChart.value) {
      new Chart(ticketVolumeChart.value, {
        type: 'line',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [{
            label: 'Tickets Created',
            data: [45, 52, 38, 67, 73, 28, 41],
            borderColor: '#007bff',
            backgroundColor: 'rgba(0, 123, 255, 0.1)',
            tension: 0.4
          }, {
            label: 'Tickets Resolved',
            data: [38, 48, 42, 61, 69, 35, 44],
            borderColor: '#28a745',
            backgroundColor: 'rgba(40, 167, 69, 0.1)',
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top'
            }
          }
        }
      })
    }

    // Status Chart
    if (statusChart.value) {
      new Chart(statusChart.value, {
        type: 'doughnut',
        data: {
          labels: ['Open', 'In Progress', 'Resolved', 'Closed'],
          datasets: [{
            data: [158, 89, 1089, 234],
            backgroundColor: ['#dc3545', '#ffc107', '#28a745', '#6c757d']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      })
    }

    // Response Time Chart
    if (responseTimeChart.value) {
      new Chart(responseTimeChart.value, {
        type: 'bar',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [{
            label: 'Avg Response Time (minutes)',
            data: [45, 38, 52, 41, 35, 48, 42],
            backgroundColor: '#17a2b8'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      })
    }

    // Satisfaction Chart
    if (satisfactionChart.value) {
      new Chart(satisfactionChart.value, {
        type: 'line',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [{
            label: 'Satisfaction Score',
            data: [4.2, 4.5, 4.1, 4.6, 4.8, 4.3, 4.4],
            borderColor: '#ffc107',
            backgroundColor: 'rgba(255, 193, 7, 0.1)',
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              min: 0,
              max: 5
            }
          }
        }
      })
    }

    // Channel Chart
    if (channelChart.value) {
      new Chart(channelChart.value, {
        type: 'bar',
        data: {
          labels: ['Email', 'Chat', 'Phone', 'Social', 'API'],
          datasets: [{
            label: 'Tickets',
            data: [456, 234, 178, 89, 67],
            backgroundColor: ['#007bff', '#28a745', '#ffc107', '#dc3545', '#6c757d']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: 'y'
        }
      })
    }
  })
}

// Utility methods
const formatNumber = (num: number) => {
  return new Intl.NumberFormat().format(num)
}

const formatDuration = (seconds: number) => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getChangeClass = (change: number) => {
  return change > 0 ? 'text-success' : change < 0 ? 'text-danger' : 'text-muted'
}

const getChangeIcon = (change: number) => {
  return change > 0 ? 'fas fa-arrow-up' : change < 0 ? 'fas fa-arrow-down' : 'fas fa-minus'
}

const getResponseTimeColor = (time: number) => {
  if (time < 1800) return 'bg-success' // < 30 minutes
  if (time < 3600) return 'bg-warning' // < 1 hour
  return 'bg-danger' // > 1 hour
}

const getAgentStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    online: 'success',
    away: 'warning',
    busy: 'danger',
    offline: 'secondary'
  }
  return colors[status] || 'secondary'
}

const getSLAColor = (percentage: number) => {
  if (percentage >= 90) return 'text-success'
  if (percentage >= 75) return 'text-warning'
  return 'text-danger'
}

const getSLAProgressColor = (percentage: number) => {
  if (percentage >= 90) return 'bg-success'
  if (percentage >= 75) return 'bg-warning'
  return 'bg-danger'
}

const getActivityIcon = (type: string) => {
  const icons: Record<string, string> = {
    ticket_created: 'fas fa-plus-circle',
    ticket_resolved: 'fas fa-check-circle',
    ticket_escalated: 'fas fa-exclamation-triangle',
    agent_online: 'fas fa-user-check',
    agent_offline: 'fas fa-user-times',
    integration_sync: 'fas fa-sync'
  }
  return icons[type] || 'fas fa-info-circle'
}

const getActivityColor = (type: string) => {
  const colors: Record<string, string> = {
    ticket_created: 'text-primary',
    ticket_resolved: 'text-success',
    ticket_escalated: 'text-warning',
    agent_online: 'text-success',
    agent_offline: 'text-danger',
    integration_sync: 'text-info'
  }
  return colors[type] || 'text-muted'
}

// Lifecycle
onMounted(() => {
  initializeCharts()
})
</script>

<style scoped>
.metric-change {
  font-size: 0.875rem;
}

.avatar-placeholder {
  width: 32px;
  height: 32px;
  background-color: #e9ecef;
  color: #6c757d;
  font-weight: 600;
}

.sla-metrics .sla-item {
  padding: 0.5rem 0;
}

.activity-timeline {
  position: relative;
}

.activity-item {
  display: flex;
  padding: 1rem 0;
  border-bottom: 1px solid #e9ecef;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
  border-radius: 50%;
  margin-right: 1rem;
}

.activity-content {
  flex-grow: 1;
}

.activity-title {
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.activity-description {
  margin-bottom: 0.25rem;
}
</style>

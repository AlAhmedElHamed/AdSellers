<template>
  <div class="agent-performance">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Agent Performance</h1>
        <p class="text-muted mb-0">Monitor and analyze support agent performance metrics</p>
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
          <i class="fas fa-download me-2"></i>Export Report
        </button>
        <button class="btn btn-outline-secondary" @click="refreshData">
          <i class="fas fa-sync-alt me-2" :class="{ 'fa-spin': loading }"></i>Refresh
        </button>
      </div>
    </div>

    <!-- Performance Overview -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-primary mb-2">
              <i class="fas fa-users fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.totalAgents }}</h3>
            <small class="text-muted">Total Agents</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-success mb-2">
              <i class="fas fa-user-check fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.onlineAgents }}</h3>
            <small class="text-muted">Online Now</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-info mb-2">
              <i class="fas fa-clock fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ formatDuration(overview.avgResponseTime) }}</h3>
            <small class="text-muted">Avg Response Time</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-warning mb-2">
              <i class="fas fa-star fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.avgSatisfaction }}/5</h3>
            <small class="text-muted">Avg Satisfaction</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row align-items-center">
          <div class="col-md-4">
            <div class="input-group">
              <input
                v-model="searchQuery"
                type="text"
                class="form-control"
                placeholder="Search agents..."
                @input="applyFilters"
              >
              <button class="btn btn-outline-secondary" @click="clearSearch">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>
          <div class="col-md-2">
            <select v-model="statusFilter" class="form-select" @change="applyFilters">
              <option value="">All Status</option>
              <option value="online">Online</option>
              <option value="away">Away</option>
              <option value="busy">Busy</option>
              <option value="offline">Offline</option>
            </select>
          </div>
          <div class="col-md-2">
            <select v-model="teamFilter" class="form-select" @change="applyFilters">
              <option value="">All Teams</option>
              <option value="tier1">Tier 1</option>
              <option value="tier2">Tier 2</option>
              <option value="escalation">Escalation</option>
            </select>
          </div>
          <div class="col-md-2">
            <select v-model="sortBy" class="form-select" @change="applyFilters">
              <option value="name">Name</option>
              <option value="tickets">Tickets Handled</option>
              <option value="response_time">Response Time</option>
              <option value="satisfaction">Satisfaction</option>
              <option value="resolution_rate">Resolution Rate</option>
            </select>
          </div>
          <div class="col-md-2">
            <div class="btn-group w-100">
              <button
                class="btn"
                :class="viewMode === 'cards' ? 'btn-primary' : 'btn-outline-secondary'"
                @click="viewMode = 'cards'"
              >
                <i class="fas fa-th"></i>
              </button>
              <button
                class="btn"
                :class="viewMode === 'table' ? 'btn-primary' : 'btn-outline-secondary'"
                @click="viewMode = 'table'"
              >
                <i class="fas fa-list"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Agent Performance Cards -->
    <div v-if="viewMode === 'cards'" class="row">
      <div v-for="agent in filteredAgents" :key="agent.id" class="col-md-6 col-lg-4 mb-4">
        <div class="card h-100 agent-card">
          <div class="card-body">
            <!-- Agent Header -->
            <div class="d-flex align-items-center mb-3">
              <div class="position-relative me-3">
                <img
                  v-if="agent.avatar"
                  :src="agent.avatar"
                  :alt="agent.name"
                  class="rounded-circle"
                  width="48"
                  height="48"
                >
                <div v-else class="avatar-placeholder rounded-circle d-flex align-items-center justify-content-center">
                  {{ agent.name.charAt(0) }}
                </div>
                <span
                  class="status-indicator position-absolute"
                  :class="`status-${agent.status}`"
                ></span>
              </div>
              <div class="flex-grow-1">
                <h6 class="mb-1">{{ agent.name }}</h6>
                <small class="text-muted">{{ agent.email }}</small>
                <div class="mt-1">
                  <span class="badge" :class="`bg-${getStatusColor(agent.status)}`">
                    {{ agent.status }}
                  </span>
                  <span class="badge bg-light text-dark ms-1">{{ agent.team }}</span>
                </div>
              </div>
            </div>

            <!-- Performance Metrics -->
            <div class="performance-metrics">
              <div class="metric-item mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="metric-label">Tickets Handled</span>
                  <span class="metric-value fw-bold">{{ agent.ticketsHandled }}</span>
                </div>
                <div class="progress" style="height: 6px;">
                  <div
                    class="progress-bar bg-primary"
                    :style="{ width: `${(agent.ticketsHandled / maxTickets) * 100}%` }"
                  ></div>
                </div>
              </div>

              <div class="metric-item mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="metric-label">Avg Response Time</span>
                  <span class="metric-value fw-bold">{{ formatDuration(agent.avgResponseTime) }}</span>
                </div>
                <div class="progress" style="height: 6px;">
                  <div
                    class="progress-bar"
                    :class="getResponseTimeColor(agent.avgResponseTime)"
                    :style="{ width: `${Math.min((agent.avgResponseTime / maxResponseTime) * 100, 100)}%` }"
                  ></div>
                </div>
              </div>

              <div class="metric-item mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="metric-label">Satisfaction Score</span>
                  <span class="metric-value fw-bold">{{ agent.satisfactionScore }}/5</span>
                </div>
                <div class="progress" style="height: 6px;">
                  <div
                    class="progress-bar bg-warning"
                    :style="{ width: `${(agent.satisfactionScore / 5) * 100}%` }"
                  ></div>
                </div>
              </div>

              <div class="metric-item">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="metric-label">Resolution Rate</span>
                  <span class="metric-value fw-bold">{{ agent.resolutionRate }}%</span>
                </div>
                <div class="progress" style="height: 6px;">
                  <div
                    class="progress-bar bg-success"
                    :style="{ width: `${agent.resolutionRate}%` }"
                  ></div>
                </div>
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="mt-3 pt-3 border-top">
              <div class="d-flex justify-content-between">
                <button class="btn btn-sm btn-outline-primary" @click="viewAgentDetails(agent)">
                  <i class="fas fa-eye me-1"></i>Details
                </button>
                <button class="btn btn-sm btn-outline-secondary" @click="sendMessage(agent)">
                  <i class="fas fa-comment me-1"></i>Message
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Agent Performance Table -->
    <div v-else class="card border-0 shadow-sm">
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Agent</th>
                <th>Status</th>
                <th>Team</th>
                <th>Tickets</th>
                <th>Response Time</th>
                <th>Satisfaction</th>
                <th>Resolution Rate</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="agent in filteredAgents" :key="agent.id">
                <td>
                  <div class="d-flex align-items-center">
                    <div class="position-relative me-3">
                      <img
                        v-if="agent.avatar"
                        :src="agent.avatar"
                        :alt="agent.name"
                        class="rounded-circle"
                        width="32"
                        height="32"
                      >
                      <div v-else class="avatar-placeholder-sm rounded-circle d-flex align-items-center justify-content-center">
                        {{ agent.name.charAt(0) }}
                      </div>
                      <span
                        class="status-indicator-sm position-absolute"
                        :class="`status-${agent.status}`"
                      ></span>
                    </div>
                    <div>
                      <div class="fw-medium">{{ agent.name }}</div>
                      <small class="text-muted">{{ agent.email }}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getStatusColor(agent.status)}`">
                    {{ agent.status }}
                  </span>
                </td>
                <td>{{ agent.team }}</td>
                <td>
                  <span class="fw-medium">{{ agent.ticketsHandled }}</span>
                </td>
                <td>
                  <span class="fw-medium">{{ formatDuration(agent.avgResponseTime) }}</span>
                </td>
                <td>
                  <span class="fw-medium">{{ agent.satisfactionScore }}/5</span>
                </td>
                <td>
                  <span class="fw-medium">{{ agent.resolutionRate }}%</span>
                </td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" @click="viewAgentDetails(agent)">
                      <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-outline-secondary" @click="sendMessage(agent)">
                      <i class="fas fa-comment"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="!loading && filteredAgents.length === 0" class="text-center py-5">
      <i class="fas fa-users fa-3x text-muted mb-3"></i>
      <h5>No agents found</h5>
      <p class="text-muted">Try adjusting your search criteria</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'

// Types
interface Agent {
  id: string
  name: string
  email: string
  avatar?: string
  status: 'online' | 'away' | 'busy' | 'offline'
  team: string
  ticketsHandled: number
  avgResponseTime: number
  satisfactionScore: number
  resolutionRate: number
  lastActive: string
}

// Composables
const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const viewMode = ref<'cards' | 'table'>('cards')
const searchQuery = ref('')
const statusFilter = ref('')
const teamFilter = ref('')
const sortBy = ref('name')

const selectedPeriod = ref({ value: '7d', label: 'Last 7 days' })
const timePeriods = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' }
]

const overview = ref({
  totalAgents: 12,
  onlineAgents: 8,
  avgResponseTime: 2400,
  avgSatisfaction: 4.3
})

const agents = ref<Agent[]>([
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah@company.com',
    avatar: '',
    status: 'online',
    team: 'Tier 1',
    ticketsHandled: 156,
    avgResponseTime: 2400,
    satisfactionScore: 4.8,
    resolutionRate: 94,
    lastActive: '2024-01-20T15:30:00Z'
  },
  {
    id: '2',
    name: 'Mike Chen',
    email: 'mike@company.com',
    avatar: '',
    status: 'online',
    team: 'Tier 2',
    ticketsHandled: 142,
    avgResponseTime: 3200,
    satisfactionScore: 4.6,
    resolutionRate: 91,
    lastActive: '2024-01-20T15:25:00Z'
  },
  {
    id: '3',
    name: 'Emily Davis',
    email: 'emily@company.com',
    avatar: '',
    status: 'away',
    team: 'Escalation',
    ticketsHandled: 134,
    avgResponseTime: 2800,
    satisfactionScore: 4.7,
    resolutionRate: 93,
    lastActive: '2024-01-20T14:45:00Z'
  }
])

// Computed
const filteredAgents = computed(() => {
  let filtered = agents.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(agent =>
      agent.name.toLowerCase().includes(query) ||
      agent.email.toLowerCase().includes(query)
    )
  }

  if (statusFilter.value) {
    filtered = filtered.filter(agent => agent.status === statusFilter.value)
  }

  if (teamFilter.value) {
    filtered = filtered.filter(agent => agent.team.toLowerCase().includes(teamFilter.value.toLowerCase()))
  }

  // Sort
  filtered.sort((a, b) => {
    switch (sortBy.value) {
      case 'tickets':
        return b.ticketsHandled - a.ticketsHandled
      case 'response_time':
        return a.avgResponseTime - b.avgResponseTime
      case 'satisfaction':
        return b.satisfactionScore - a.satisfactionScore
      case 'resolution_rate':
        return b.resolutionRate - a.resolutionRate
      default:
        return a.name.localeCompare(b.name)
    }
  })

  return filtered
})

const maxTickets = computed(() => Math.max(...agents.value.map(a => a.ticketsHandled)))
const maxResponseTime = computed(() => Math.max(...agents.value.map(a => a.avgResponseTime)))

// Methods
const refreshData = () => {
  loading.value = true
  setTimeout(() => loading.value = false, 1000)
}

const changePeriod = (period: { value: string; label: string }) => {
  selectedPeriod.value = period
  refreshData()
}

const applyFilters = () => {
  // Filters are applied automatically via computed property
}

const clearSearch = () => {
  searchQuery.value = ''
}

const viewAgentDetails = (agent: Agent) => {
  router.push(`/support/agents/${agent.id}`)
}

const sendMessage = (agent: Agent) => {
  notificationStore.info(`Opening chat with ${agent.name}`)
}

const exportReport = () => {
  notificationStore.info('Exporting agent performance report...')
}

// Utility methods
const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    online: 'success',
    away: 'warning',
    busy: 'danger',
    offline: 'secondary'
  }
  return colors[status] || 'secondary'
}

const getResponseTimeColor = (time: number): string => {
  if (time < 1800) return 'bg-success'
  if (time < 3600) return 'bg-warning'
  return 'bg-danger'
}

// Lifecycle
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
.agent-card {
  transition: transform 0.2s, box-shadow 0.2s;
}

.agent-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.avatar-placeholder {
  width: 48px;
  height: 48px;
  background-color: #e9ecef;
  color: #6c757d;
  font-weight: 600;
  font-size: 1.2rem;
}

.avatar-placeholder-sm {
  width: 32px;
  height: 32px;
  background-color: #e9ecef;
  color: #6c757d;
  font-weight: 600;
  font-size: 0.9rem;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid white;
  bottom: 2px;
  right: 2px;
}

.status-indicator-sm {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1px solid white;
  bottom: 1px;
  right: 1px;
}

.status-online {
  background-color: #28a745;
}

.status-away {
  background-color: #ffc107;
}

.status-busy {
  background-color: #dc3545;
}

.status-offline {
  background-color: #6c757d;
}

.metric-item {
  padding: 0.5rem 0;
}

.metric-label {
  font-size: 0.875rem;
  color: #6c757d;
}

.metric-value {
  font-size: 0.875rem;
}
</style>



<template>
  <div class="chat-management">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Chat Management</h1>
        <p class="text-muted mb-0">Manage live chat sessions and agent assignments</p>
      </div>
      <div class="d-flex gap-2">
        <div class="dropdown">
          <button class="btn btn-outline-primary dropdown-toggle" data-bs-toggle="dropdown">
            <i class="fas fa-filter me-2"></i>{{ selectedFilter.label }}
          </button>
          <ul class="dropdown-menu">
            <li v-for="filter in filterOptions" :key="filter.value">
              <a class="dropdown-item" @click="changeFilter(filter)">{{ filter.label }}</a>
            </li>
          </ul>
        </div>
        <button class="btn btn-outline-secondary" @click="refreshData">
          <i class="fas fa-sync-alt me-2" :class="{ 'fa-spin': loading }"></i>Refresh
        </button>
      </div>
    </div>

    <!-- Chat Overview -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-primary mb-2">
              <i class="fas fa-comments fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.activeSessions }}</h3>
            <small class="text-muted">Active Sessions</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-warning mb-2">
              <i class="fas fa-clock fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.waitingSessions }}</h3>
            <small class="text-muted">Waiting</small>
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
            <small class="text-muted">Agents Online</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-info mb-2">
              <i class="fas fa-tachometer-alt fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ formatDuration(overview.avgResponseTime) }}</h3>
            <small class="text-muted">Avg Response</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Active Chat Sessions -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-bottom">
        <div class="d-flex justify-content-between align-items-center">
          <h6 class="mb-0">
            <i class="fas fa-comments me-2"></i>Active Chat Sessions
          </h6>
          <div class="d-flex gap-2">
            <input
              v-model="searchQuery"
              type="text"
              class="form-control form-control-sm"
              placeholder="Search sessions..."
              style="width: 200px;"
            >
            <select v-model="statusFilter" class="form-select form-select-sm" style="width: 120px;">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="waiting">Waiting</option>
              <option value="ended">Ended</option>
            </select>
          </div>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Customer</th>
                <th>Agent</th>
                <th>Status</th>
                <th>Duration</th>
                <th>Messages</th>
                <th>Last Activity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="session in filteredSessions" :key="session.id">
                <td>
                  <div class="d-flex align-items-center">
                    <div class="avatar-sm me-3">
                      <img
                        v-if="session.customer.avatar"
                        :src="session.customer.avatar"
                        :alt="session.customer.name"
                        class="rounded-circle"
                        width="32"
                        height="32"
                      >
                      <div v-else class="avatar-placeholder rounded-circle d-flex align-items-center justify-content-center">
                        {{ session.customer.name.charAt(0) }}
                      </div>
                    </div>
                    <div>
                      <div class="fw-medium">{{ session.customer.name }}</div>
                      <small class="text-muted">{{ session.customer.email }}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <div v-if="session.agent" class="d-flex align-items-center">
                    <div class="avatar-sm me-3">
                      <img
                        v-if="session.agent.avatar"
                        :src="session.agent.avatar"
                        :alt="session.agent.name"
                        class="rounded-circle"
                        width="32"
                        height="32"
                      >
                      <div v-else class="avatar-placeholder rounded-circle d-flex align-items-center justify-content-center">
                        {{ session.agent.name.charAt(0) }}
                      </div>
                    </div>
                    <div>
                      <div class="fw-medium">{{ session.agent.name }}</div>
                      <small class="text-muted">{{ session.agent.department }}</small>
                    </div>
                  </div>
                  <span v-else class="text-muted">Unassigned</span>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getStatusColor(session.status)}`">
                    {{ session.status }}
                  </span>
                </td>
                <td>{{ formatDuration(session.duration) }}</td>
                <td>{{ session.messageCount }}</td>
                <td>{{ formatDate(session.lastActivity) }}</td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" @click="joinSession(session.id)">
                      <i class="fas fa-eye"></i>
                    </button>
                    <button 
                      v-if="!session.agent" 
                      class="btn btn-outline-success" 
                      @click="assignAgent(session.id)"
                    >
                      <i class="fas fa-user-plus"></i>
                    </button>
                    <button 
                      v-if="session.status === 'active'" 
                      class="btn btn-outline-warning" 
                      @click="transferSession(session.id)"
                    >
                      <i class="fas fa-exchange-alt"></i>
                    </button>
                    <button 
                      v-if="session.status === 'active'" 
                      class="btn btn-outline-danger" 
                      @click="endSession(session.id)"
                    >
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Agent Status -->
    <div class="row mb-4">
      <div class="col-md-8">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-users me-2"></i>Agent Status
            </h6>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Agent</th>
                    <th>Status</th>
                    <th>Active Chats</th>
                    <th>Queue Limit</th>
                    <th>Avg Response</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="agent in agents" :key="agent.id">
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
                          <div v-else class="avatar-placeholder rounded-circle d-flex align-items-center justify-content-center">
                            {{ agent.name.charAt(0) }}
                          </div>
                          <span
                            class="status-indicator position-absolute"
                            :class="`status-${agent.status}`"
                          ></span>
                        </div>
                        <div>
                          <div class="fw-medium">{{ agent.name }}</div>
                          <small class="text-muted">{{ agent.department }}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="badge" :class="`bg-${getAgentStatusColor(agent.status)}`">
                        {{ agent.status }}
                      </span>
                    </td>
                    <td>
                      <span class="fw-medium">{{ agent.activeChats }}</span>
                      <div class="progress mt-1" style="height: 4px;">
                        <div
                          class="progress-bar bg-primary"
                          :style="{ width: `${(agent.activeChats / agent.maxChats) * 100}%` }"
                        ></div>
                      </div>
                    </td>
                    <td>{{ agent.maxChats }}</td>
                    <td>{{ formatDuration(agent.avgResponseTime) }}</td>
                    <td>
                      <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" @click="viewAgentChats(agent.id)">
                          <i class="fas fa-comments"></i>
                        </button>
                        <button class="btn btn-outline-secondary" @click="sendMessage(agent.id)">
                          <i class="fas fa-envelope"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="col-md-4">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-bolt me-2"></i>Quick Actions
            </h6>
          </div>
          <div class="card-body">
            <div class="d-grid gap-2">
              <button class="btn btn-outline-primary" @click="broadcastMessage">
                <i class="fas fa-bullhorn me-2"></i>Broadcast Message
              </button>
              <button class="btn btn-outline-success" @click="assignWaitingSessions">
                <i class="fas fa-user-plus me-2"></i>Auto-Assign Waiting
              </button>
              <button class="btn btn-outline-warning" @click="showTransferModal = true">
                <i class="fas fa-exchange-alt me-2"></i>Bulk Transfer
              </button>
              <button class="btn btn-outline-info" @click="exportChatData">
                <i class="fas fa-download me-2"></i>Export Chat Data
              </button>
            </div>
          </div>
        </div>

        <!-- Chat Statistics -->
        <div class="card border-0 shadow-sm mt-4">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-chart-bar me-2"></i>Today's Statistics
            </h6>
          </div>
          <div class="card-body">
            <div class="stat-item mb-3">
              <div class="d-flex justify-content-between">
                <span>Total Sessions</span>
                <span class="fw-bold">{{ stats.totalSessions }}</span>
              </div>
            </div>
            <div class="stat-item mb-3">
              <div class="d-flex justify-content-between">
                <span>Completed</span>
                <span class="fw-bold text-success">{{ stats.completedSessions }}</span>
              </div>
            </div>
            <div class="stat-item mb-3">
              <div class="d-flex justify-content-between">
                <span>Avg Wait Time</span>
                <span class="fw-bold">{{ formatDuration(stats.avgWaitTime) }}</span>
              </div>
            </div>
            <div class="stat-item">
              <div class="d-flex justify-content-between">
                <span>Satisfaction</span>
                <span class="fw-bold text-warning">{{ stats.avgSatisfaction }}/5</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Transfer Modal -->
    <div class="modal fade" :class="{ show: showTransferModal }" :style="{ display: showTransferModal ? 'block' : 'none' }">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Transfer Sessions</h5>
            <button type="button" class="btn-close" @click="showTransferModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">From Agent</label>
              <select v-model="transferForm.fromAgent" class="form-select">
                <option value="">Select Agent</option>
                <option v-for="agent in agents" :key="agent.id" :value="agent.id">
                  {{ agent.name }} ({{ agent.activeChats }} chats)
                </option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label">To Agent</label>
              <select v-model="transferForm.toAgent" class="form-select">
                <option value="">Select Agent</option>
                <option v-for="agent in availableAgents" :key="agent.id" :value="agent.id">
                  {{ agent.name }} ({{ agent.activeChats }}/{{ agent.maxChats }} chats)
                </option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label">Transfer Note</label>
              <textarea
                v-model="transferForm.note"
                class="form-control"
                rows="3"
                placeholder="Optional note for the receiving agent..."
              ></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showTransferModal = false">Cancel</button>
            <button type="button" class="btn btn-primary" @click="executeTransfer" :disabled="!transferForm.fromAgent || !transferForm.toAgent">
              Transfer Sessions
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showTransferModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'

// Types
interface ChatSession {
  id: string
  customer: {
    name: string
    email: string
    avatar?: string
  }
  agent?: {
    id: string
    name: string
    avatar?: string
    department: string
  }
  status: 'active' | 'waiting' | 'ended'
  duration: number
  messageCount: number
  lastActivity: string
  createdAt: string
}

interface Agent {
  id: string
  name: string
  email: string
  avatar?: string
  status: 'online' | 'away' | 'busy' | 'offline'
  department: string
  activeChats: number
  maxChats: number
  avgResponseTime: number
}

// Composables
const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')
const showTransferModal = ref(false)

const selectedFilter = ref({ value: 'all', label: 'All Sessions' })
const filterOptions = [
  { value: 'all', label: 'All Sessions' },
  { value: 'active', label: 'Active Only' },
  { value: 'waiting', label: 'Waiting Only' },
  { value: 'unassigned', label: 'Unassigned' }
]

const overview = ref({
  activeSessions: 24,
  waitingSessions: 5,
  onlineAgents: 8,
  avgResponseTime: 180
})

const stats = ref({
  totalSessions: 156,
  completedSessions: 142,
  avgWaitTime: 120,
  avgSatisfaction: 4.2
})

const sessions = ref<ChatSession[]>([
  {
    id: '1',
    customer: {
      name: 'John Doe',
      email: 'john@example.com'
    },
    agent: {
      id: '1',
      name: 'Sarah Johnson',
      department: 'Support'
    },
    status: 'active',
    duration: 1200,
    messageCount: 15,
    lastActivity: '2024-01-20T15:30:00Z',
    createdAt: '2024-01-20T15:10:00Z'
  }
])

const agents = ref<Agent[]>([
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah@company.com',
    status: 'online',
    department: 'Support',
    activeChats: 3,
    maxChats: 5,
    avgResponseTime: 120
  }
])

const transferForm = ref({
  fromAgent: '',
  toAgent: '',
  note: ''
})

// Computed
const filteredSessions = computed(() => {
  let filtered = sessions.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(session =>
      session.customer.name.toLowerCase().includes(query) ||
      session.customer.email.toLowerCase().includes(query) ||
      session.agent?.name.toLowerCase().includes(query)
    )
  }

  if (statusFilter.value) {
    filtered = filtered.filter(session => session.status === statusFilter.value)
  }

  if (selectedFilter.value.value !== 'all') {
    switch (selectedFilter.value.value) {
      case 'active':
        filtered = filtered.filter(session => session.status === 'active')
        break
      case 'waiting':
        filtered = filtered.filter(session => session.status === 'waiting')
        break
      case 'unassigned':
        filtered = filtered.filter(session => !session.agent)
        break
    }
  }

  return filtered
})

const availableAgents = computed(() => {
  return agents.value.filter(agent => 
    agent.status === 'online' && 
    agent.activeChats < agent.maxChats &&
    agent.id !== transferForm.value.fromAgent
  )
})

// Methods
const refreshData = () => {
  loading.value = true
  setTimeout(() => loading.value = false, 1000)
}

const changeFilter = (filter: { value: string; label: string }) => {
  selectedFilter.value = filter
}

const joinSession = (sessionId: string) => {
  router.push(`/support/chat/${sessionId}`)
}

const assignAgent = (sessionId: string) => {
  notificationStore.info('Opening agent assignment dialog...')
}

const transferSession = (sessionId: string) => {
  notificationStore.info('Opening session transfer dialog...')
}

const endSession = (sessionId: string) => {
  if (confirm('Are you sure you want to end this chat session?')) {
    notificationStore.success('Chat session ended')
  }
}

const viewAgentChats = (agentId: string) => {
  router.push(`/support/agents/${agentId}/chats`)
}

const sendMessage = (agentId: string) => {
  notificationStore.info('Opening message dialog...')
}

const broadcastMessage = () => {
  notificationStore.info('Opening broadcast message dialog...')
}

const assignWaitingSessions = () => {
  notificationStore.success('Auto-assigning waiting sessions...')
}

const exportChatData = () => {
  notificationStore.info('Exporting chat data...')
}

const executeTransfer = () => {
  notificationStore.success('Sessions transferred successfully')
  showTransferModal.value = false
  transferForm.value = { fromAgent: '', toAgent: '', note: '' }
}

// Utility methods
const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`
  }
  return `${minutes}m`
}

const formatDate = (date: string): string => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    active: 'success',
    waiting: 'warning',
    ended: 'secondary'
  }
  return colors[status] || 'secondary'
}

const getAgentStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    online: 'success',
    away: 'warning',
    busy: 'danger',
    offline: 'secondary'
  }
  return colors[status] || 'secondary'
}

// Lifecycle
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
.avatar-placeholder {
  width: 32px;
  height: 32px;
  background-color: #e9ecef;
  color: #6c757d;
  font-weight: 600;
  font-size: 0.9rem;
}

.status-indicator {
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

.stat-item {
  padding: 0.5rem 0;
  border-bottom: 1px solid #f8f9fa;
}

.stat-item:last-child {
  border-bottom: none;
}

.modal.show {
  display: block !important;
}
</style>



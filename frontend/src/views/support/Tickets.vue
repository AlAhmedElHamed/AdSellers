<template>
  <div class="support-tickets-wrapper">
    <!-- Dashboard Header -->
    <div class="dashboard-header mb-4">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h1 class="h2 mb-2 text-heading fw-bold">Support Queue</h1>
          <p class="text-body mb-0">Manage customer support tickets and inquiries</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm" @click="refreshData">
            <i class="ti ti-refresh me-1"></i>
            Refresh
          </button>
          <button class="btn btn-primary btn-sm" @click="createTicket">
            <i class="ti ti-plus me-1"></i>
            New Ticket
          </button>
        </div>
      </div>
    </div>

    <!-- Support Metrics Cards -->
    <div class="row g-4 mb-4">
      <div class="col-xl-2 col-md-4 col-sm-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-primary-subtle">
                <i class="ti ti-ticket text-primary"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ ticketMetrics.total }}</div>
                <div class="stats-label">Total Tickets</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-2 col-md-4 col-sm-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-info-subtle">
                <i class="ti ti-clock text-info"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ ticketMetrics.new }}</div>
                <div class="stats-label">New</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-2 col-md-4 col-sm-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-warning-subtle">
                <i class="ti ti-progress text-warning"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ ticketMetrics.inProgress }}</div>
                <div class="stats-label">In Progress</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-2 col-md-4 col-sm-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-success-subtle">
                <i class="ti ti-check text-success"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ ticketMetrics.resolved }}</div>
                <div class="stats-label">Resolved</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-2 col-md-4 col-sm-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-danger-subtle">
                <i class="ti ti-alert-triangle text-danger"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ ticketMetrics.escalated }}</div>
                <div class="stats-label">Escalated</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-2 col-md-4 col-sm-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-secondary-subtle">
                <i class="ti ti-clock-exclamation text-secondary"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ ticketMetrics.overdue }}</div>
                <div class="stats-label">Overdue</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Support Performance Metrics -->
    <div class="row g-4 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-primary-subtle">
                <i class="ti ti-clock-hour-3 text-primary"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ supportMetrics.responseTime?.value || 'N/A' }}</div>
                <div class="stats-label">Avg Response Time</div>
                <div class="stats-change" :class="getChangeClass(supportMetrics.responseTime?.trend)">
                  <i :class="getChangeIcon(supportMetrics.responseTime?.trend)"></i>
                  {{ Math.abs(supportMetrics.responseTime?.change || 0) }}% from last week
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-success-subtle">
                <i class="ti ti-clock-check text-success"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ supportMetrics.resolutionTime?.value || 'N/A' }}</div>
                <div class="stats-label">Avg Resolution Time</div>
                <div class="stats-change" :class="getChangeClass(supportMetrics.resolutionTime?.trend)">
                  <i :class="getChangeIcon(supportMetrics.resolutionTime?.trend)"></i>
                  {{ Math.abs(supportMetrics.resolutionTime?.change || 0) }}% from last week
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-warning-subtle">
                <i class="ti ti-star text-warning"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ supportMetrics.satisfactionScore?.value || 'N/A' }}</div>
                <div class="stats-label">Satisfaction Score</div>
                <div class="stats-change" :class="getChangeClass(supportMetrics.satisfactionScore?.trend)">
                  <i :class="getChangeIcon(supportMetrics.satisfactionScore?.trend)"></i>
                  {{ Math.abs(supportMetrics.satisfactionScore?.change || 0) }}% from last week
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-info-subtle">
                <i class="ti ti-check-circle text-info"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ supportMetrics.firstContactResolution?.value || 'N/A' }}%</div>
                <div class="stats-label">First Contact Resolution</div>
                <div class="stats-change" :class="getChangeClass(supportMetrics.firstContactResolution?.trend)">
                  <i :class="getChangeIcon(supportMetrics.firstContactResolution?.trend)"></i>
                  {{ Math.abs(supportMetrics.firstContactResolution?.change || 0) }}% from last week
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tickets Management -->
    <div class="row g-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <div class="d-flex justify-content-between align-items-center">
              <h5 class="card-title mb-0">Support Tickets</h5>
              <div class="d-flex gap-2">
                <div class="input-group input-group-sm" style="width: 250px;">
                  <span class="input-group-text">
                    <i class="ti ti-search"></i>
                  </span>
                  <input 
                    type="text" 
                    class="form-control" 
                    placeholder="Search tickets..."
                    v-model="searchQuery"
                    @input="filterTickets"
                  >
                </div>
                <select class="form-select form-select-sm" style="width: auto;" v-model="selectedStatus" @change="filterTickets">
                  <option value="all">All Status</option>
                  <option value="new">New</option>
                  <option value="open">Open</option>
                  <option value="pending">Pending</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
                <select class="form-select form-select-sm" style="width: auto;" v-model="selectedPriority" @change="filterTickets">
                  <option value="all">All Priorities</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
          </div>

          <div class="card-body">
            <div class="table-responsive">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Subject</th>
                    <th>Customer</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Assigned To</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="loading">
                    <td colspan="8" class="text-center py-4">
                      <div class="spinner-border spinner-border-sm text-primary" role="status">
                        <span class="visually-hidden">Loading...</span>
                      </div>
                      <span class="ms-2">Loading tickets...</span>
                    </td>
                  </tr>
                  <tr v-else-if="filteredTickets.length === 0">
                    <td colspan="8" class="text-center py-4 text-muted">
                      <i class="ti ti-inbox display-6 mb-2"></i>
                      <p class="mb-0">No tickets found</p>
                    </td>
                  </tr>
                  <tr v-else v-for="ticket in paginatedTickets" :key="ticket.id">
                    <td>
                      <span class="fw-medium">#{{ ticket.id }}</span>
                    </td>
                    <td>
                      <div class="fw-medium">{{ ticket.subject }}</div>
                      <small class="text-muted">{{ ticket.description?.substring(0, 50) }}...</small>
                    </td>
                    <td>
                      <div class="d-flex align-items-center">
                        <div class="avatar avatar-sm me-2">
                          <img :src="ticket.customer?.avatar || '/api/placeholder/32/32'" :alt="ticket.customer?.name" class="rounded-circle">
                        </div>
                        <div>
                          <div class="fw-medium">{{ ticket.customer?.name }}</div>
                          <small class="text-muted">{{ ticket.customer?.email }}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="badge" :class="getPriorityClass(ticket.priority)">{{ ticket.priority }}</span>
                    </td>
                    <td>
                      <span class="badge" :class="getStatusClass(ticket.status)">{{ ticket.status }}</span>
                    </td>
                    <td>
                      <div v-if="ticket.assignedTo" class="d-flex align-items-center">
                        <div class="avatar avatar-sm me-2">
                          <img :src="ticket.assignedTo?.avatar || '/api/placeholder/32/32'" :alt="ticket.assignedTo?.name" class="rounded-circle">
                        </div>
                        <span class="fw-medium">{{ ticket.assignedTo?.name }}</span>
                      </div>
                      <span v-else class="text-muted">Unassigned</span>
                    </td>
                    <td>
                      <span class="text-muted">{{ formatDate(ticket.createdAt) }}</span>
                    </td>
                    <td>
                      <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" @click="viewTicket(ticket.id)" title="View">
                          <i class="ti ti-eye"></i>
                        </button>
                        <button class="btn btn-outline-secondary" @click="replyToTicket(ticket.id)" title="Reply">
                          <i class="ti ti-message"></i>
                        </button>
                        <button class="btn btn-outline-info" @click="assignTicket(ticket.id)" title="Assign">
                          <i class="ti ti-user-plus"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <!-- Pagination -->
            <div v-if="totalPages > 1" class="d-flex justify-content-between align-items-center mt-3">
              <div class="text-muted">
                Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredTickets.length) }} of {{ filteredTickets.length }} tickets
              </div>
              <nav>
                <ul class="pagination pagination-sm mb-0">
                  <li class="page-item" :class="{ disabled: currentPage === 1 }">
                    <button class="page-link" @click="currentPage = Math.max(1, currentPage - 1)" :disabled="currentPage === 1">
                      <i class="ti ti-chevron-left"></i>
                    </button>
                  </li>
                  <li v-for="page in visiblePages" :key="page" class="page-item" :class="{ active: page === currentPage }">
                    <button class="page-link" @click="currentPage = page">{{ page }}</button>
                  </li>
                  <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                    <button class="page-link" @click="currentPage = Math.min(totalPages, currentPage + 1)" :disabled="currentPage === totalPages">
                      <i class="ti ti-chevron-right"></i>
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import axios from 'axios'

// Types
interface TicketMetrics {
  total: number
  new: number
  inProgress: number
  resolved: number
  escalated: number
  overdue: number
}

interface SupportMetrics {
  responseTime?: {
    value: string
    change: number
    trend: 'up' | 'down'
  }
  resolutionTime?: {
    value: string
    change: number
    trend: 'up' | 'down'
  }
  satisfactionScore?: {
    value: string
    change: number
    trend: 'up' | 'down'
  }
  firstContactResolution?: {
    value: number
    change: number
    trend: 'up' | 'down'
  }
}

interface Ticket {
  id: number
  subject: string
  description?: string
  priority: 'urgent' | 'high' | 'medium' | 'low'
  status: 'new' | 'open' | 'pending' | 'resolved' | 'closed'
  customer?: {
    name: string
    email: string
    avatar?: string
  }
  assignedTo?: {
    name: string
    avatar?: string
  }
  createdAt: string
  updatedAt: string
}

// Component state
const loading = ref(false)
const ticketMetrics = ref<TicketMetrics>({
  total: 0,
  new: 0,
  inProgress: 0,
  resolved: 0,
  escalated: 0,
  overdue: 0
})
const supportMetrics = ref<SupportMetrics>({})
const tickets = ref<Ticket[]>([])
const searchQuery = ref('')
const selectedStatus = ref('all')
const selectedPriority = ref('all')
const currentPage = ref(1)
const itemsPerPage = ref(10)
let refreshInterval: NodeJS.Timeout | null = null

// Computed properties
const filteredTickets = computed(() => {
  let filtered = tickets.value

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(ticket => 
      ticket.subject.toLowerCase().includes(query) ||
      ticket.customer?.name.toLowerCase().includes(query) ||
      ticket.customer?.email.toLowerCase().includes(query)
    )
  }

  // Filter by status
  if (selectedStatus.value !== 'all') {
    filtered = filtered.filter(ticket => ticket.status === selectedStatus.value)
  }

  // Filter by priority
  if (selectedPriority.value !== 'all') {
    filtered = filtered.filter(ticket => ticket.priority === selectedPriority.value)
  }

  return filtered
})

const totalPages = computed(() => {
  return Math.ceil(filteredTickets.value.length / itemsPerPage.value)
})

const paginatedTickets = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredTickets.value.slice(start, end)
})

const visiblePages = computed(() => {
  const pages = []
  const maxVisible = 5
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2))
  let end = Math.min(totalPages.value, start + maxVisible - 1)
  
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// API functions
const fetchTicketMetrics = async () => {
  try {
    const response = await axios.get('/api/v1/support/tickets/metrics')
    ticketMetrics.value = response.data
  } catch (error) {
    console.error('Error fetching ticket metrics:', error)
    // Fallback to mock data
    ticketMetrics.value = {
      total: 156,
      new: 23,
      inProgress: 43,
      resolved: 78,
      escalated: 8,
      overdue: 4
    }
  }
}

const fetchSupportMetrics = async () => {
  try {
    const response = await axios.get('/api/v1/support/metrics')
    supportMetrics.value = response.data
  } catch (error) {
    console.error('Error fetching support metrics:', error)
    // Fallback to mock data
    supportMetrics.value = {
      responseTime: { value: '2.3h', change: -12, trend: 'down' },
      resolutionTime: { value: '18.5h', change: -8, trend: 'down' },
      satisfactionScore: { value: '4.2', change: 5, trend: 'up' },
      firstContactResolution: { value: 78, change: 3, trend: 'up' }
    }
  }
}

const fetchTickets = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/v1/support/tickets')
    tickets.value = response.data
  } catch (error) {
    console.error('Error fetching tickets:', error)
    // Fallback to mock data
    tickets.value = [
      {
        id: 1001,
        subject: 'Login issues with new account',
        description: 'User unable to login after creating new account',
        priority: 'urgent',
        status: 'open',
        customer: {
          name: 'John Doe',
          email: 'john.doe@example.com',
          avatar: '/api/placeholder/32/32'
        },
        assignedTo: {
          name: 'Sarah Wilson',
          avatar: '/api/placeholder/32/32'
        },
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 1002,
        subject: 'Payment processing error',
        description: 'Credit card payment failing during checkout',
        priority: 'high',
        status: 'pending',
        customer: {
          name: 'Jane Smith',
          email: 'jane.smith@example.com',
          avatar: '/api/placeholder/32/32'
        },
        assignedTo: {
          name: 'Mike Johnson',
          avatar: '/api/placeholder/32/32'
        },
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 1003,
        subject: 'Feature request: Dark mode',
        description: 'Request to add dark mode theme option',
        priority: 'medium',
        status: 'resolved',
        customer: {
          name: 'Bob Wilson',
          email: 'bob.wilson@example.com',
          avatar: '/api/placeholder/32/32'
        },
        assignedTo: {
          name: 'Lisa Chen',
          avatar: '/api/placeholder/32/32'
        },
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
  } finally {
    loading.value = false
  }
}

// Component methods
const refreshData = async () => {
  await Promise.all([
    fetchTicketMetrics(),
    fetchSupportMetrics(),
    fetchTickets()
  ])
}

const filterTickets = () => {
  currentPage.value = 1 // Reset to first page when filtering
}

const createTicket = () => {
  // TODO: Implement ticket creation modal/form
  console.log('Creating new ticket...')
}

const viewTicket = (ticketId: number) => {
  // TODO: Navigate to ticket detail view
  console.log('Viewing ticket:', ticketId)
}

const replyToTicket = (ticketId: number) => {
  // TODO: Open reply modal/form
  console.log('Replying to ticket:', ticketId)
}

const assignTicket = (ticketId: number) => {
  // TODO: Open assignment modal
  console.log('Assigning ticket:', ticketId)
}

// Utility functions
const getPriorityClass = (priority: string) => {
  const classes = {
    urgent: 'bg-danger text-white',
    high: 'bg-warning text-dark',
    medium: 'bg-info text-white',
    low: 'bg-secondary text-white'
  }
  return classes[priority as keyof typeof classes] || 'bg-secondary text-white'
}

const getStatusClass = (status: string) => {
  const classes = {
    new: 'bg-primary text-white',
    open: 'bg-info text-white',
    pending: 'bg-warning text-dark',
    resolved: 'bg-success text-white',
    closed: 'bg-secondary text-white'
  }
  return classes[status as keyof typeof classes] || 'bg-secondary text-white'
}

const getChangeClass = (trend?: 'up' | 'down') => {
  return trend === 'up' ? 'text-success' : trend === 'down' ? 'text-danger' : 'text-muted'
}

const getChangeIcon = (trend?: 'up' | 'down') => {
  return trend === 'up' ? 'ti ti-trending-up' : trend === 'down' ? 'ti ti-trending-down' : 'ti ti-minus'
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
  
  if (diffInHours < 1) {
    return 'Just now'
  } else if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`
  } else {
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`
  }
}

// Lifecycle hooks
onMounted(async () => {
  await refreshData()
  
  // Set up auto-refresh every 30 seconds
  refreshInterval = setInterval(refreshData, 30000)
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
/* Dashboard Layout */
.support-tickets-wrapper {
  padding: 1.5rem;
}

.dashboard-header {
  border-bottom: 1px solid var(--bs-border-color);
  padding-bottom: 1rem;
}

.text-heading {
  color: var(--bs-heading-color, #1e293b);
}

.text-body {
  color: var(--bs-body-color, #64748b);
}

/* Stats Cards */
.stats-card {
  border: 1px solid var(--bs-border-color);
  border-radius: 0.5rem;
  transition: all 0.2s ease;
}

.stats-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.stats-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.stats-number {
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1;
  color: var(--bs-heading-color, #1e293b);
}

.stats-label {
  font-size: 0.875rem;
  color: var(--bs-secondary, #64748b);
  font-weight: 500;
  margin-top: 0.25rem;
}

.stats-change {
  font-size: 0.75rem;
  font-weight: 500;
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

/* Table Styling */
.table {
  margin-bottom: 0;
}

.table th {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--bs-secondary, #64748b);
  text-transform: uppercase;
  letter-spacing: 0.025em;
  border-bottom: 2px solid var(--bs-border-color);
  padding: 1rem 0.75rem;
}

.table td {
  padding: 1rem 0.75rem;
  vertical-align: middle;
  border-bottom: 1px solid var(--bs-border-color-translucent);
}

.table-hover tbody tr:hover {
  background-color: var(--bs-tertiary-bg);
}

/* Avatar Styling */
.avatar {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  vertical-align: middle;
}

.avatar-sm {
  width: 2rem;
  height: 2rem;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Badge Styling */
.badge {
  font-size: 0.75rem;
  font-weight: 500;
  padding: 0.375rem 0.75rem;
  border-radius: 0.375rem;
  text-transform: capitalize;
}

/* Priority Classes */
.bg-danger {
  background-color: #dc3545 !important;
}

.bg-warning {
  background-color: #ffc107 !important;
}

.bg-info {
  background-color: #0dcaf0 !important;
}

.bg-secondary {
  background-color: #6c757d !important;
}

.bg-primary {
  background-color: #0d6efd !important;
}

.bg-success {
  background-color: #198754 !important;
}

/* Status Classes */
.text-white {
  color: #fff !important;
}

.text-dark {
  color: #212529 !important;
}

/* Button Group Styling */
.btn-group-sm > .btn {
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  border-radius: 0.25rem;
}

.btn-outline-primary {
  color: #0d6efd;
  border-color: #0d6efd;
}

.btn-outline-primary:hover {
  color: #fff;
  background-color: #0d6efd;
  border-color: #0d6efd;
}

.btn-outline-secondary {
  color: #6c757d;
  border-color: #6c757d;
}

.btn-outline-secondary:hover {
  color: #fff;
  background-color: #6c757d;
  border-color: #6c757d;
}

.btn-outline-info {
  color: #0dcaf0;
  border-color: #0dcaf0;
}

.btn-outline-info:hover {
  color: #000;
  background-color: #0dcaf0;
  border-color: #0dcaf0;
}

/* Pagination Styling */
.pagination-sm .page-link {
  padding: 0.25rem 0.5rem;
  font-size: 0.875rem;
}

.page-link {
  color: var(--bs-link-color);
  text-decoration: none;
  background-color: var(--bs-pagination-bg);
  border: 1px solid var(--bs-pagination-border-color);
  transition: color 0.15s ease-in-out, background-color 0.15s ease-in-out, border-color 0.15s ease-in-out;
}

.page-link:hover {
  color: var(--bs-link-hover-color);
  background-color: var(--bs-pagination-hover-bg);
  border-color: var(--bs-pagination-hover-border-color);
}

.page-item.active .page-link {
  color: var(--bs-pagination-active-color);
  background-color: var(--bs-pagination-active-bg);
  border-color: var(--bs-pagination-active-border-color);
}

.page-item.disabled .page-link {
  color: var(--bs-pagination-disabled-color);
  background-color: var(--bs-pagination-disabled-bg);
  border-color: var(--bs-pagination-disabled-border-color);
}

/* Loading and Empty States */
.spinner-border-sm {
  width: 1rem;
  height: 1rem;
}

.display-6 {
  font-size: 2.5rem;
  font-weight: 600;
  line-height: 1.2;
}

/* Responsive Design */
@media (max-width: 768px) {
  .support-tickets-wrapper {
    padding: 1rem;
  }
  
  .dashboard-header .d-flex {
    flex-direction: column;
    gap: 1rem;
  }
  
  .stats-number {
    font-size: 1.5rem;
  }
  
  .table-responsive {
    font-size: 0.875rem;
  }
  
  .btn-group-sm > .btn {
    padding: 0.125rem 0.25rem;
    font-size: 0.6875rem;
  }
}

@media (max-width: 576px) {
  .col-xl-2 {
    flex: 0 0 auto;
    width: 50%;
  }
  
  .col-xl-3 {
    flex: 0 0 auto;
    width: 100%;
  }
  
  .stats-icon {
    width: 2.5rem;
    height: 2.5rem;
    font-size: 1rem;
  }
  
  .stats-number {
    font-size: 1.25rem;
  }
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .stats-card {
    background-color: var(--bs-dark);
    border-color: var(--bs-border-color-translucent);
  }
  
  .table {
    --bs-table-bg: var(--bs-dark);
    --bs-table-color: var(--bs-body-color);
  }
}
</style>
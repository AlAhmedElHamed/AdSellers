<template>
  <div class="admin-tickets">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Admin Ticket Management</h1>
        <p class="text-muted mb-0">Manage and oversee all support tickets</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-primary" @click="showBulkActions = !showBulkActions">
          <i class="fas fa-tasks me-2"></i>Bulk Actions
        </button>
        <button class="btn btn-outline-secondary" @click="exportTickets">
          <i class="fas fa-download me-2"></i>Export
        </button>
        <button class="btn btn-primary" @click="showCreateModal = true">
          <i class="fas fa-plus me-2"></i>Create Ticket
        </button>
      </div>
    </div>

    <!-- Ticket Overview -->
    <div class="row mb-4">
      <div class="col-md-2">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-primary mb-2">
              <i class="fas fa-ticket-alt fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.total }}</h3>
            <small class="text-muted">Total Tickets</small>
          </div>
        </div>
      </div>
      <div class="col-md-2">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-warning mb-2">
              <i class="fas fa-clock fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.open }}</h3>
            <small class="text-muted">Open</small>
          </div>
        </div>
      </div>
      <div class="col-md-2">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-info mb-2">
              <i class="fas fa-user-clock fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.inProgress }}</h3>
            <small class="text-muted">In Progress</small>
          </div>
        </div>
      </div>
      <div class="col-md-2">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-success mb-2">
              <i class="fas fa-check-circle fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.resolved }}</h3>
            <small class="text-muted">Resolved</small>
          </div>
        </div>
      </div>
      <div class="col-md-2">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-danger mb-2">
              <i class="fas fa-exclamation-triangle fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.overdue }}</h3>
            <small class="text-muted">Overdue</small>
          </div>
        </div>
      </div>
      <div class="col-md-2">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-secondary mb-2">
              <i class="fas fa-archive fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.closed }}</h3>
            <small class="text-muted">Closed</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label">Search Tickets</label>
            <div class="input-group">
              <span class="input-group-text">
                <i class="fas fa-search"></i>
              </span>
              <input
                v-model="searchQuery"
                type="text"
                class="form-control"
                placeholder="Search by ID, subject, customer..."
                @input="debouncedSearch"
              >
            </div>
          </div>
          <div class="col-md-2">
            <label class="form-label">Status</label>
            <select v-model="filters.status" class="form-select" @change="applyFilters">
              <option value="">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Priority</label>
            <select v-model="filters.priority" class="form-select" @change="applyFilters">
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Agent</label>
            <select v-model="filters.agent" class="form-select" @change="applyFilters">
              <option value="">All Agents</option>
              <option value="unassigned">Unassigned</option>
              <option v-for="agent in agents" :key="agent.id" :value="agent.id">
                {{ agent.name }}
              </option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Category</label>
            <select v-model="filters.category" class="form-select" @change="applyFilters">
              <option value="">All Categories</option>
              <option v-for="category in categories" :key="category" :value="category">
                {{ category }}
              </option>
            </select>
          </div>
          <div class="col-md-1">
            <label class="form-label">Actions</label>
            <button class="btn btn-outline-secondary w-100" @click="clearFilters">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Bulk Actions Bar -->
    <div v-if="showBulkActions && selectedTickets.length > 0" class="alert alert-info">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <strong>{{ selectedTickets.length }}</strong> tickets selected
        </div>
        <div class="btn-group">
          <button class="btn btn-sm btn-outline-primary" @click="bulkAssign">
            <i class="fas fa-user-plus me-1"></i>Assign
          </button>
          <button class="btn btn-sm btn-outline-warning" @click="bulkUpdateStatus">
            <i class="fas fa-edit me-1"></i>Update Status
          </button>
          <button class="btn btn-sm btn-outline-info" @click="bulkUpdatePriority">
            <i class="fas fa-flag me-1"></i>Set Priority
          </button>
          <button class="btn btn-sm btn-outline-danger" @click="bulkClose">
            <i class="fas fa-times me-1"></i>Close
          </button>
        </div>
      </div>
    </div>

    <!-- Tickets Table -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-bottom">
        <div class="d-flex justify-content-between align-items-center">
          <h6 class="mb-0">
            <i class="fas fa-list me-2"></i>Support Tickets
          </h6>
          <div class="d-flex gap-2">
            <select v-model="sortBy" class="form-select form-select-sm" style="width: auto;" @change="applySorting">
              <option value="created_desc">Newest First</option>
              <option value="created_asc">Oldest First</option>
              <option value="updated_desc">Recently Updated</option>
              <option value="priority_desc">High Priority First</option>
              <option value="due_date_asc">Due Date</option>
            </select>
            <select v-model="pageSize" class="form-select form-select-sm" style="width: auto;" @change="updatePagination">
              <option value="25">25 per page</option>
              <option value="50">50 per page</option>
              <option value="100">100 per page</option>
            </select>
          </div>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>
                  <input
                    type="checkbox"
                    :checked="allSelected"
                    @change="toggleSelectAll"
                  >
                </th>
                <th>ID</th>
                <th>Subject</th>
                <th>Customer</th>
                <th>Agent</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Category</th>
                <th>Created</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="ticket in paginatedTickets" :key="ticket.id" :class="{ 'table-warning': ticket.isOverdue }">
                <td>
                  <input
                    type="checkbox"
                    :value="ticket.id"
                    v-model="selectedTickets"
                  >
                </td>
                <td>
                  <span class="fw-medium text-primary">#{{ ticket.id }}</span>
                </td>
                <td>
                  <div>
                    <div class="fw-medium">{{ ticket.subject }}</div>
                    <small class="text-muted">{{ truncateText(ticket.description, 50) }}</small>
                  </div>
                </td>
                <td>
                  <div class="d-flex align-items-center">
                    <div class="avatar-sm me-2">
                      <img
                        v-if="ticket.customer.avatar"
                        :src="ticket.customer.avatar"
                        :alt="ticket.customer.name"
                        class="rounded-circle"
                        width="32"
                        height="32"
                      >
                      <div v-else class="avatar-placeholder rounded-circle d-flex align-items-center justify-content-center">
                        {{ ticket.customer.name.charAt(0) }}
                      </div>
                    </div>
                    <div>
                      <div class="fw-medium">{{ ticket.customer.name }}</div>
                      <small class="text-muted">{{ ticket.customer.email }}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <div v-if="ticket.agent" class="d-flex align-items-center">
                    <div class="avatar-sm me-2">
                      <img
                        v-if="ticket.agent.avatar"
                        :src="ticket.agent.avatar"
                        :alt="ticket.agent.name"
                        class="rounded-circle"
                        width="24"
                        height="24"
                      >
                      <div v-else class="avatar-placeholder-sm rounded-circle d-flex align-items-center justify-content-center">
                        {{ ticket.agent.name.charAt(0) }}
                      </div>
                    </div>
                    <span class="fw-medium">{{ ticket.agent.name }}</span>
                  </div>
                  <span v-else class="text-muted">Unassigned</span>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getStatusColor(ticket.status)}`">
                    {{ ticket.status.replace('_', ' ') }}
                  </span>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getPriorityColor(ticket.priority)}`">
                    {{ ticket.priority }}
                  </span>
                </td>
                <td>{{ ticket.category }}</td>
                <td>{{ formatDate(ticket.createdAt) }}</td>
                <td>
                  <span v-if="ticket.dueDate" :class="{ 'text-danger': ticket.isOverdue }">
                    {{ formatDate(ticket.dueDate) }}
                  </span>
                  <span v-else class="text-muted">-</span>
                </td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" @click="viewTicket(ticket.id)">
                      <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-outline-secondary" @click="editTicket(ticket.id)">
                      <i class="fas fa-edit"></i>
                    </button>
                    <div class="dropdown">
                      <button class="btn btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">
                        <i class="fas fa-ellipsis-v"></i>
                      </button>
                      <ul class="dropdown-menu">
                        <li><a class="dropdown-item" @click="assignTicket(ticket.id)">Assign Agent</a></li>
                        <li><a class="dropdown-item" @click="updatePriority(ticket.id)">Update Priority</a></li>
                        <li><a class="dropdown-item" @click="addNote(ticket.id)">Add Note</a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item text-danger" @click="closeTicket(ticket.id)">Close Ticket</a></li>
                      </ul>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <nav v-if="totalPages > 1" class="mt-4">
      <ul class="pagination justify-content-center">
        <li class="page-item" :class="{ disabled: currentPage === 1 }">
          <button class="page-link" @click="changePage(currentPage - 1)">Previous</button>
        </li>
        <li
          v-for="page in visiblePages"
          :key="page"
          class="page-item"
          :class="{ active: page === currentPage }"
        >
          <button class="page-link" @click="changePage(page)">{{ page }}</button>
        </li>
        <li class="page-item" :class="{ disabled: currentPage === totalPages }">
          <button class="page-link" @click="changePage(currentPage + 1)">Next</button>
        </li>
      </ul>
    </nav>

    <!-- Create Ticket Modal -->
    <div class="modal fade" :class="{ show: showCreateModal }" :style="{ display: showCreateModal ? 'block' : 'none' }">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Create New Ticket</h5>
            <button type="button" class="btn-close" @click="showCreateModal = false"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="createTicket">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label">Customer Email</label>
                  <input
                    v-model="newTicket.customerEmail"
                    type="email"
                    class="form-control"
                    required
                  >
                </div>
                <div class="col-md-6">
                  <label class="form-label">Category</label>
                  <select v-model="newTicket.category" class="form-select" required>
                    <option value="">Select Category</option>
                    <option v-for="category in categories" :key="category" :value="category">
                      {{ category }}
                    </option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Priority</label>
                  <select v-model="newTicket.priority" class="form-select" required>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Assign to Agent</label>
                  <select v-model="newTicket.agentId" class="form-select">
                    <option value="">Unassigned</option>
                    <option v-for="agent in agents" :key="agent.id" :value="agent.id">
                      {{ agent.name }}
                    </option>
                  </select>
                </div>
                <div class="col-12">
                  <label class="form-label">Subject</label>
                  <input
                    v-model="newTicket.subject"
                    type="text"
                    class="form-control"
                    required
                  >
                </div>
                <div class="col-12">
                  <label class="form-label">Description</label>
                  <textarea
                    v-model="newTicket.description"
                    class="form-control"
                    rows="4"
                    required
                  ></textarea>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Due Date (Optional)</label>
                  <input
                    v-model="newTicket.dueDate"
                    type="datetime-local"
                    class="form-control"
                  >
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showCreateModal = false">Cancel</button>
            <button type="button" class="btn btn-primary" @click="createTicket">Create Ticket</button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showCreateModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'

// Types
interface Ticket {
  id: string
  subject: string
  description: string
  customer: {
    name: string
    email: string
    avatar?: string
  }
  agent?: {
    id: string
    name: string
    avatar?: string
  }
  status: 'open' | 'in_progress' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  category: string
  createdAt: string
  updatedAt: string
  dueDate?: string
  isOverdue: boolean
}

interface Agent {
  id: string
  name: string
}

// Composables
const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const searchQuery = ref('')
const showBulkActions = ref(false)
const showCreateModal = ref(false)
const selectedTickets = ref<string[]>([])
const sortBy = ref('created_desc')
const pageSize = ref(25)
const currentPage = ref(1)

const filters = ref({
  status: '',
  priority: '',
  agent: '',
  category: ''
})

const newTicket = ref({
  customerEmail: '',
  subject: '',
  description: '',
  category: '',
  priority: 'medium',
  agentId: '',
  dueDate: ''
})

const overview = ref({
  total: 1247,
  open: 156,
  inProgress: 89,
  resolved: 234,
  overdue: 23,
  closed: 745
})

const agents = ref<Agent[]>([
  { id: '1', name: 'Sarah Johnson' },
  { id: '2', name: 'Mike Chen' },
  { id: '3', name: 'Emily Davis' }
])

const categories = ref([
  'Technical Support',
  'Billing',
  'Account Issues',
  'Feature Request',
  'Bug Report',
  'General Inquiry'
])

const tickets = ref<Ticket[]>([
  {
    id: 'T-001',
    subject: 'Unable to access dashboard',
    description: 'Customer cannot log into their dashboard after password reset',
    customer: {
      name: 'John Doe',
      email: 'john@example.com'
    },
    agent: {
      id: '1',
      name: 'Sarah Johnson'
    },
    status: 'open',
    priority: 'high',
    category: 'Technical Support',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T15:30:00Z',
    dueDate: '2024-01-21T18:00:00Z',
    isOverdue: false
  }
])

// Computed
const filteredTickets = computed(() => {
  let filtered = tickets.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(ticket =>
      ticket.id.toLowerCase().includes(query) ||
      ticket.subject.toLowerCase().includes(query) ||
      ticket.customer.name.toLowerCase().includes(query) ||
      ticket.customer.email.toLowerCase().includes(query)
    )
  }

  if (filters.value.status) {
    filtered = filtered.filter(ticket => ticket.status === filters.value.status)
  }

  if (filters.value.priority) {
    filtered = filtered.filter(ticket => ticket.priority === filters.value.priority)
  }

  if (filters.value.agent) {
    if (filters.value.agent === 'unassigned') {
      filtered = filtered.filter(ticket => !ticket.agent)
    } else {
      filtered = filtered.filter(ticket => ticket.agent?.id === filters.value.agent)
    }
  }

  if (filters.value.category) {
    filtered = filtered.filter(ticket => ticket.category === filters.value.category)
  }

  return filtered
})

const paginatedTickets = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredTickets.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredTickets.value.length / pageSize.value)
})

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

const allSelected = computed(() => {
  return paginatedTickets.value.length > 0 && 
         selectedTickets.value.length === paginatedTickets.value.length
})

// Methods
const debouncedSearch = (() => {
  let timeout: NodeJS.Timeout
  return () => {
    clearTimeout(timeout)
    timeout = setTimeout(() => {
      applyFilters()
    }, 300)
  }
})()

const applyFilters = () => {
  currentPage.value = 1
}

const clearFilters = () => {
  searchQuery.value = ''
  filters.value = {
    status: '',
    priority: '',
    agent: '',
    category: ''
  }
  applyFilters()
}

const applySorting = () => {
  // Apply sorting logic
}

const updatePagination = () => {
  currentPage.value = 1
}

const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const toggleSelectAll = () => {
  if (allSelected.value) {
    selectedTickets.value = []
  } else {
    selectedTickets.value = paginatedTickets.value.map(ticket => ticket.id)
  }
}

const viewTicket = (ticketId: string) => {
  router.push(`/support/tickets/${ticketId}`)
}

const editTicket = (ticketId: string) => {
  router.push(`/support/tickets/${ticketId}/edit`)
}

const assignTicket = (ticketId: string) => {
  notificationStore.info('Opening agent assignment dialog...')
}

const updatePriority = (ticketId: string) => {
  notificationStore.info('Opening priority update dialog...')
}

const addNote = (ticketId: string) => {
  notificationStore.info('Opening note dialog...')
}

const closeTicket = (ticketId: string) => {
  if (confirm('Are you sure you want to close this ticket?')) {
    notificationStore.success('Ticket closed successfully')
  }
}

const createTicket = () => {
  notificationStore.success('Ticket created successfully')
  showCreateModal.value = false
  newTicket.value = {
    customerEmail: '',
    subject: '',
    description: '',
    category: '',
    priority: 'medium',
    agentId: '',
    dueDate: ''
  }
}

const bulkAssign = () => {
  notificationStore.info('Opening bulk assignment dialog...')
}

const bulkUpdateStatus = () => {
  notificationStore.info('Opening bulk status update dialog...')
}

const bulkUpdatePriority = () => {
  notificationStore.info('Opening bulk priority update dialog...')
}

const bulkClose = () => {
  if (confirm(`Are you sure you want to close ${selectedTickets.value.length} tickets?`)) {
    notificationStore.success(`${selectedTickets.value.length} tickets closed`)
    selectedTickets.value = []
  }
}

const exportTickets = () => {
  notificationStore.info('Exporting tickets...')
}

// Utility methods
const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const truncateText = (text: string, length: number): string => {
  return text.length > length ? text.substring(0, length) + '...' : text
}

const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    open: 'warning',
    in_progress: 'info',
    resolved: 'success',
    closed: 'secondary'
  }
  return colors[status] || 'secondary'
}

const getPriorityColor = (priority: string): string => {
  const colors: Record<string, string> = {
    low: 'success',
    medium: 'warning',
    high: 'danger',
    urgent: 'dark'
  }
  return colors[priority] || 'secondary'
}

// Lifecycle
onMounted(() => {
  applyFilters()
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

.avatar-placeholder-sm {
  width: 24px;
  height: 24px;
  background-color: #e9ecef;
  color: #6c757d;
  font-weight: 600;
  font-size: 0.8rem;
}

.table-warning {
  --bs-table-bg: #fff3cd;
}

.modal.show {
  display: block !important;
}
</style>



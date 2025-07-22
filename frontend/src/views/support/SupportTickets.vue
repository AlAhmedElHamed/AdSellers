<template>
  <div class="support-tickets">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Support Tickets</h1>
        <p class="text-muted mb-0">Manage and track your support requests</p>
      </div>
      <button class="btn btn-primary" @click="showCreateModal = true">
        <i class="fas fa-plus me-2"></i>New Ticket
      </button>
    </div>

    <!-- Stats Cards -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-primary mb-2">
              <i class="fas fa-ticket-alt fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ stats.total }}</h3>
            <small class="text-muted">Total Tickets</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-warning mb-2">
              <i class="fas fa-clock fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ stats.open }}</h3>
            <small class="text-muted">Open Tickets</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-info mb-2">
              <i class="fas fa-cog fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ stats.inProgress }}</h3>
            <small class="text-muted">In Progress</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-success mb-2">
              <i class="fas fa-check-circle fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ stats.resolved }}</h3>
            <small class="text-muted">Resolved</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row align-items-end">
          <div class="col-md-3">
            <label class="form-label">Status</label>
            <select v-model="filters.status" class="form-select" multiple>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Priority</label>
            <select v-model="filters.priority" class="form-select" multiple>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Category</label>
            <select v-model="filters.category" class="form-select" multiple>
              <option value="technical">Technical</option>
              <option value="billing">Billing</option>
              <option value="general">General</option>
              <option value="feature_request">Feature Request</option>
              <option value="bug_report">Bug Report</option>
            </select>
          </div>
          <div class="col-md-3">
            <button class="btn btn-primary w-100" @click="loadTickets" :disabled="loading">
              <i class="fas fa-filter me-2"></i>Apply Filters
            </button>
          </div>
        </div>
        <div class="row mt-3">
          <div class="col-md-6">
            <input
              v-model="filters.search"
              type="text"
              class="form-control"
              placeholder="Search tickets..."
              @keyup.enter="loadTickets"
            >
          </div>
          <div class="col-md-6">
            <div class="d-flex gap-2">
              <button class="btn btn-outline-secondary" @click="clearFilters">
                <i class="fas fa-times me-2"></i>Clear
              </button>
              <button class="btn btn-outline-primary" @click="exportTickets">
                <i class="fas fa-download me-2"></i>Export
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tickets List -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-bottom">
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="mb-0">Tickets</h5>
          <div class="d-flex align-items-center gap-2">
            <span class="text-muted">{{ pagination.total }} tickets</span>
            <div class="btn-group btn-group-sm">
              <button
                class="btn"
                :class="viewMode === 'list' ? 'btn-primary' : 'btn-outline-secondary'"
                @click="viewMode = 'list'"
              >
                <i class="fas fa-list"></i>
              </button>
              <button
                class="btn"
                :class="viewMode === 'grid' ? 'btn-primary' : 'btn-outline-secondary'"
                @click="viewMode = 'grid'"
              >
                <i class="fas fa-th"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="card-body p-0">
        <div v-if="loading" class="text-center py-4">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading tickets...</span>
          </div>
        </div>

        <!-- List View -->
        <div v-else-if="viewMode === 'list'" class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>
                  <input
                    type="checkbox"
                    class="form-check-input"
                    @change="toggleSelectAll"
                    :checked="selectedTickets.length === tickets.length && tickets.length > 0"
                  >
                </th>
                <th>Ticket ID</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Category</th>
                <th>Created</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="ticket in tickets" :key="ticket.id" class="cursor-pointer">
                <td>
                  <input
                    type="checkbox"
                    class="form-check-input"
                    :value="ticket.id"
                    v-model="selectedTickets"
                  >
                </td>
                <td>
                  <span class="fw-bold text-primary">{{ formatTicketId(ticket.id) }}</span>
                </td>
                <td @click="viewTicket(ticket.id)">
                  <div class="fw-bold">{{ ticket.subject }}</div>
                  <small class="text-muted">{{ truncateText(ticket.description, 60) }}</small>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getStatusColor(ticket.status)}`">
                    {{ formatStatus(ticket.status) }}
                  </span>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getPriorityColor(ticket.priority)}`">
                    {{ formatPriority(ticket.priority) }}
                  </span>
                </td>
                <td>
                  <span class="badge bg-light text-dark">
                    {{ formatCategory(ticket.category) }}
                  </span>
                </td>
                <td>{{ formatDate(ticket.createdAt) }}</td>
                <td>{{ formatDate(ticket.updatedAt) }}</td>
                <td>
                  <div class="dropdown">
                    <button
                      class="btn btn-sm btn-outline-secondary dropdown-toggle"
                      data-bs-toggle="dropdown"
                    >
                      <i class="fas fa-ellipsis-v"></i>
                    </button>
                    <ul class="dropdown-menu">
                      <li>
                        <a class="dropdown-item" @click="viewTicket(ticket.id)">
                          <i class="fas fa-eye me-2"></i>View Details
                        </a>
                      </li>
                      <li>
                        <a class="dropdown-item" @click="editTicket(ticket)">
                          <i class="fas fa-edit me-2"></i>Edit
                        </a>
                      </li>
                      <li><hr class="dropdown-divider"></li>
                      <li>
                        <a class="dropdown-item text-danger" @click="deleteTicket(ticket.id)">
                          <i class="fas fa-trash me-2"></i>Delete
                        </a>
                      </li>
                    </ul>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Grid View -->
        <div v-else class="row p-3">
          <div v-for="ticket in tickets" :key="ticket.id" class="col-md-6 col-lg-4 mb-3">
            <div class="card h-100 ticket-card" @click="viewTicket(ticket.id)">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <span class="fw-bold text-primary">{{ formatTicketId(ticket.id) }}</span>
                  <div class="d-flex gap-1">
                    <span class="badge" :class="`bg-${getStatusColor(ticket.status)}`">
                      {{ formatStatus(ticket.status) }}
                    </span>
                    <span class="badge" :class="`bg-${getPriorityColor(ticket.priority)}`">
                      {{ formatPriority(ticket.priority) }}
                    </span>
                  </div>
                </div>
                <h6 class="card-title">{{ ticket.subject }}</h6>
                <p class="card-text text-muted small">
                  {{ truncateText(ticket.description, 100) }}
                </p>
                <div class="d-flex justify-content-between align-items-center">
                  <span class="badge bg-light text-dark">
                    {{ formatCategory(ticket.category) }}
                  </span>
                  <small class="text-muted">{{ formatDate(ticket.createdAt) }}</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-if="!loading && tickets.length === 0" class="text-center py-5">
          <i class="fas fa-ticket-alt fa-3x text-muted mb-3"></i>
          <h5>No tickets found</h5>
          <p class="text-muted">Create your first support ticket to get started.</p>
          <button class="btn btn-primary" @click="showCreateModal = true">
            <i class="fas fa-plus me-2"></i>Create Ticket
          </button>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="pagination.totalPages > 1" class="card-footer bg-white">
        <nav>
          <ul class="pagination justify-content-center mb-0">
            <li class="page-item" :class="{ disabled: pagination.currentPage === 1 }">
              <button class="page-link" @click="changePage(pagination.currentPage - 1)">
                Previous
              </button>
            </li>
            <li
              v-for="page in visiblePages"
              :key="page"
              class="page-item"
              :class="{ active: page === pagination.currentPage }"
            >
              <button class="page-link" @click="changePage(page)">{{ page }}</button>
            </li>
            <li class="page-item" :class="{ disabled: pagination.currentPage === pagination.totalPages }">
              <button class="page-link" @click="changePage(pagination.currentPage + 1)">
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <!-- Bulk Actions -->
    <div v-if="selectedTickets.length > 0" class="bulk-actions-bar">
      <div class="d-flex justify-content-between align-items-center">
        <span>{{ selectedTickets.length }} ticket(s) selected</span>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-outline-primary" @click="bulkAssign">
            <i class="fas fa-user me-2"></i>Assign
          </button>
          <button class="btn btn-sm btn-outline-success" @click="bulkClose">
            <i class="fas fa-check me-2"></i>Close
          </button>
          <button class="btn btn-sm btn-outline-danger" @click="bulkDelete">
            <i class="fas fa-trash me-2"></i>Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Create/Edit Ticket Modal -->
    <div class="modal fade" :class="{ show: showCreateModal }" :style="{ display: showCreateModal ? 'block' : 'none' }">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingTicket ? 'Edit Ticket' : 'Create New Ticket' }}</h5>
            <button type="button" class="btn-close" @click="closeCreateModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveTicket">
              <div class="row">
                <div class="col-md-8">
                  <div class="mb-3">
                    <label class="form-label">Subject *</label>
                    <input
                      v-model="ticketForm.subject"
                      type="text"
                      class="form-control"
                      required
                      placeholder="Brief description of the issue"
                    >
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="mb-3">
                    <label class="form-label">Priority *</label>
                    <select v-model="ticketForm.priority" class="form-select" required>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Category *</label>
                <select v-model="ticketForm.category" class="form-select" required>
                  <option value="technical">Technical Support</option>
                  <option value="billing">Billing & Payment</option>
                  <option value="general">General Inquiry</option>
                  <option value="feature_request">Feature Request</option>
                  <option value="bug_report">Bug Report</option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label">Description *</label>
                <textarea
                  v-model="ticketForm.description"
                  class="form-control"
                  rows="5"
                  required
                  placeholder="Detailed description of your issue or request"
                ></textarea>
              </div>
              <div class="mb-3">
                <label class="form-label">Tags</label>
                <input
                  v-model="tagInput"
                  type="text"
                  class="form-control"
                  placeholder="Add tags (comma separated)"
                  @keyup.enter="addTag"
                >
                <div v-if="ticketForm.tags.length > 0" class="mt-2">
                  <span
                    v-for="tag in ticketForm.tags"
                    :key="tag"
                    class="badge bg-secondary me-1"
                  >
                    {{ tag }}
                    <button type="button" class="btn-close btn-close-white ms-1" @click="removeTag(tag)"></button>
                  </span>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Attachments</label>
                <input
                  ref="fileInput"
                  type="file"
                  class="form-control"
                  multiple
                  @change="handleFileUpload"
                >
                <div v-if="ticketForm.attachments.length > 0" class="mt-2">
                  <div v-for="(file, index) in ticketForm.attachments" :key="index" class="d-flex justify-content-between align-items-center border rounded p-2 mb-1">
                    <span>{{ file.name }}</span>
                    <button type="button" class="btn btn-sm btn-outline-danger" @click="removeFile(index)">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeCreateModal">Cancel</button>
            <button type="button" class="btn btn-primary" @click="saveTicket" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              {{ editingTicket ? 'Update' : 'Create' }} Ticket
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showCreateModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTickets } from '@/services/ticketService'
import type { Ticket, TicketFilter, CreateTicketRequest, UpdateTicketRequest } from '@/services/ticketService'
import { useNotificationStore } from '@/stores/notification'

// Composables
const router = useRouter()
const { ticketService, formatTicketId, getStatusColor, getPriorityColor } = useTickets()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const saving = ref(false)
const viewMode = ref<'list' | 'grid'>('list')
const showCreateModal = ref(false)
const editingTicket = ref<Ticket | null>(null)

const tickets = ref<Ticket[]>([])
const selectedTickets = ref<string[]>([])
const stats = ref({
  total: 0,
  open: 0,
  inProgress: 0,
  resolved: 0,
  closed: 0
})

const pagination = ref({
  currentPage: 1,
  totalPages: 1,
  total: 0,
  limit: 20
})

const filters = ref<TicketFilter>({
  status: [],
  priority: [],
  category: [],
  search: ''
})

const ticketForm = ref<CreateTicketRequest>({
  subject: '',
  description: '',
  priority: 'medium',
  category: 'general',
  tags: [],
  attachments: []
})

const tagInput = ref('')

// Computed
const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, pagination.value.currentPage - 2)
  const end = Math.min(pagination.value.totalPages, pagination.value.currentPage + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// Methods
const loadTickets = async () => {
  loading.value = true
  try {
    const response = await ticketService.getTickets(
      pagination.value.currentPage,
      pagination.value.limit,
      filters.value
    )
    tickets.value = response.data
    pagination.value = {
      currentPage: response.currentPage,
      totalPages: response.totalPages,
      total: response.total,
      limit: response.limit
    }
  } catch (error) {
    notificationStore.error('Failed to load tickets')
    console.error('Failed to load tickets:', error)
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    const response = await ticketService.getTicketStats()
    stats.value = response
  } catch (error) {
    console.error('Failed to load stats:', error)
  }
}

const viewTicket = (ticketId: string) => {
  router.push(`/support/tickets/${ticketId}`)
}

const editTicket = (ticket: Ticket) => {
  editingTicket.value = ticket
  ticketForm.value = {
    subject: ticket.subject,
    description: ticket.description,
    priority: ticket.priority,
    category: ticket.category,
    tags: [...ticket.tags],
    attachments: []
  }
  showCreateModal.value = true
}

const saveTicket = async () => {
  saving.value = true
  try {
    if (editingTicket.value) {
      await ticketService.updateTicket(editingTicket.value.id, ticketForm.value as UpdateTicketRequest)
      notificationStore.success('Ticket updated successfully')
    } else {
      await ticketService.createTicket(ticketForm.value)
      notificationStore.success('Ticket created successfully')
    }
    closeCreateModal()
    await loadTickets()
    await loadStats()
  } catch (error) {
    notificationStore.error('Failed to save ticket')
    console.error('Failed to save ticket:', error)
  } finally {
    saving.value = false
  }
}

const deleteTicket = async (ticketId: string) => {
  if (!confirm('Are you sure you want to delete this ticket?')) return
  
  try {
    await ticketService.deleteTicket(ticketId)
    notificationStore.success('Ticket deleted successfully')
    await loadTickets()
    await loadStats()
  } catch (error) {
    notificationStore.error('Failed to delete ticket')
    console.error('Failed to delete ticket:', error)
  }
}

const closeCreateModal = () => {
  showCreateModal.value = false
  editingTicket.value = null
  ticketForm.value = {
    subject: '',
    description: '',
    priority: 'medium',
    category: 'general',
    tags: [],
    attachments: []
  }
  tagInput.value = ''
}

const addTag = () => {
  if (tagInput.value.trim()) {
    const tags = tagInput.value.split(',').map(tag => tag.trim()).filter(tag => tag)
    ticketForm.value.tags.push(...tags.filter(tag => !ticketForm.value.tags.includes(tag)))
    tagInput.value = ''
  }
}

const removeTag = (tag: string) => {
  const index = ticketForm.value.tags.indexOf(tag)
  if (index > -1) {
    ticketForm.value.tags.splice(index, 1)
  }
}

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    ticketForm.value.attachments = Array.from(target.files)
  }
}

const removeFile = (index: number) => {
  ticketForm.value.attachments.splice(index, 1)
}

const changePage = (page: number) => {
  if (page >= 1 && page <= pagination.value.totalPages) {
    pagination.value.currentPage = page
    loadTickets()
  }
}

const clearFilters = () => {
  filters.value = {
    status: [],
    priority: [],
    category: [],
    search: ''
  }
  loadTickets()
}

const exportTickets = async () => {
  try {
    await ticketService.exportTickets(filters.value, 'csv')
    notificationStore.success('Tickets exported successfully')
  } catch (error) {
    notificationStore.error('Failed to export tickets')
    console.error('Failed to export tickets:', error)
  }
}

const toggleSelectAll = () => {
  if (selectedTickets.value.length === tickets.value.length) {
    selectedTickets.value = []
  } else {
    selectedTickets.value = tickets.value.map(ticket => ticket.id)
  }
}

const bulkAssign = () => {
  // Implementation for bulk assign
  console.log('Bulk assign tickets:', selectedTickets.value)
}

const bulkClose = async () => {
  if (!confirm(`Close ${selectedTickets.value.length} selected tickets?`)) return
  
  try {
    await ticketService.bulkCloseTickets(selectedTickets.value)
    notificationStore.success('Tickets closed successfully')
    selectedTickets.value = []
    await loadTickets()
    await loadStats()
  } catch (error) {
    notificationStore.error('Failed to close tickets')
    console.error('Failed to close tickets:', error)
  }
}

const bulkDelete = async () => {
  if (!confirm(`Delete ${selectedTickets.value.length} selected tickets?`)) return
  
  try {
    for (const ticketId of selectedTickets.value) {
      await ticketService.deleteTicket(ticketId)
    }
    notificationStore.success('Tickets deleted successfully')
    selectedTickets.value = []
    await loadTickets()
    await loadStats()
  } catch (error) {
    notificationStore.error('Failed to delete tickets')
    console.error('Failed to delete tickets:', error)
  }
}

// Utility methods
const formatStatus = (status: string) => {
  return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const formatPriority = (priority: string) => {
  return priority.charAt(0).toUpperCase() + priority.slice(1)
}

const formatCategory = (category: string) => {
  return category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString()
}

const truncateText = (text: string, length: number) => {
  return text.length > length ? text.substring(0, length) + '...' : text
}

// Lifecycle
onMounted(() => {
  loadTickets()
  loadStats()
})

// Watchers
watch(() => filters.value, () => {
  pagination.value.currentPage = 1
}, { deep: true })
</script>

<style scoped>
.ticket-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.ticket-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.bulk-actions-bar {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 12px 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
}

.cursor-pointer {
  cursor: pointer;
}

.modal.show {
  display: block !important;
}
</style>

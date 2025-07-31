<template>
  <div class="active-tickets-card">
    <div class="card-header">
      <div class="header-content">
        <div class="header-info">
          <h3 class="card-title">
            <i class="fas fa-ticket-alt"></i>
            Active Tickets
          </h3>
          <p class="card-subtitle">{{ totalTickets }} tickets requiring attention</p>
        </div>
        <div class="header-actions">
          <button class="action-btn" @click="refreshTickets" :disabled="loading">
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
          </button>
          <button class="action-btn" @click="createTicket">
            <i class="fas fa-plus"></i>
          </button>
        </div>
      </div>
    </div>

    <div class="card-content">
      <!-- Priority Overview -->
      <div class="priority-overview">
        <div class="priority-item urgent" @click="filterByPriority('urgent')">
          <div class="priority-icon">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <div class="priority-info">
            <div class="priority-count">{{ priorityCounts.urgent }}</div>
            <div class="priority-label">Urgent</div>
          </div>
        </div>
        <div class="priority-item high" @click="filterByPriority('high')">
          <div class="priority-icon">
            <i class="fas fa-arrow-up"></i>
          </div>
          <div class="priority-info">
            <div class="priority-count">{{ priorityCounts.high }}</div>
            <div class="priority-label">High</div>
          </div>
        </div>
        <div class="priority-item normal" @click="filterByPriority('normal')">
          <div class="priority-icon">
            <i class="fas fa-minus"></i>
          </div>
          <div class="priority-info">
            <div class="priority-count">{{ priorityCounts.normal }}</div>
            <div class="priority-label">Normal</div>
          </div>
        </div>
        <div class="priority-item low" @click="filterByPriority('low')">
          <div class="priority-icon">
            <i class="fas fa-arrow-down"></i>
          </div>
          <div class="priority-info">
            <div class="priority-count">{{ priorityCounts.low }}</div>
            <div class="priority-label">Low</div>
          </div>
        </div>
      </div>

      <!-- Filter and Search -->
      <div class="filter-section">
        <div class="search-box">
          <i class="fas fa-search"></i>
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Search tickets..."
            class="search-input"
          />
        </div>
        <div class="filter-controls">
          <select v-model="selectedStatus" class="filter-select">
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="in-progress">In Progress</option>
            <option value="pending">Pending</option>
            <option value="escalated">Escalated</option>
          </select>
          <select v-model="selectedAssignee" class="filter-select">
            <option value="all">All Assignees</option>
            <option value="me">Assigned to Me</option>
            <option value="unassigned">Unassigned</option>
          </select>
        </div>
      </div>

      <!-- Tickets List -->
      <div class="tickets-list">
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <span>Loading tickets...</span>
        </div>
        
        <div v-else-if="filteredTickets.length === 0" class="empty-state">
          <i class="fas fa-inbox"></i>
          <h4>No tickets found</h4>
          <p>{{ searchQuery ? 'Try adjusting your search criteria' : 'All tickets are resolved!' }}</p>
        </div>
        
        <div v-else class="ticket-items">
          <div 
            v-for="ticket in paginatedTickets" 
            :key="ticket.id" 
            class="ticket-item" 
            :class="[ticket.priority, ticket.status]"
            @click="openTicket(ticket)"
          >
            <div class="ticket-priority">
              <div class="priority-indicator" :class="ticket.priority"></div>
            </div>
            
            <div class="ticket-content">
              <div class="ticket-header">
                <div class="ticket-id">#{{ ticket.id }}</div>
                <div class="ticket-status" :class="ticket.status">{{ ticket.status }}</div>
              </div>
              
              <div class="ticket-title">{{ ticket.title }}</div>
              
              <div class="ticket-meta">
                <div class="meta-item">
                  <i class="fas fa-user"></i>
                  <span>{{ ticket.customer.name }}</span>
                </div>
                <div class="meta-item">
                  <i class="fas fa-clock"></i>
                  <span>{{ formatTime(ticket.createdAt) }}</span>
                </div>
                <div class="meta-item" v-if="ticket.assignee">
                  <i class="fas fa-user-check"></i>
                  <span>{{ ticket.assignee.name }}</span>
                </div>
              </div>
              
              <div class="ticket-tags" v-if="ticket.tags.length > 0">
                <span v-for="tag in ticket.tags" :key="tag" class="tag">{{ tag }}</span>
              </div>
            </div>
            
            <div class="ticket-actions">
              <button class="action-btn-sm" @click.stop="assignToMe(ticket)" v-if="!ticket.assignee">
                <i class="fas fa-hand-paper"></i>
              </button>
              <button class="action-btn-sm" @click.stop="escalateTicket(ticket)">
                <i class="fas fa-arrow-up"></i>
              </button>
              <button class="action-btn-sm" @click.stop="addNote(ticket)">
                <i class="fas fa-comment"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="pagination" v-if="totalPages > 1">
        <button 
          class="page-btn" 
          @click="currentPage--" 
          :disabled="currentPage === 1"
        >
          <i class="fas fa-chevron-left"></i>
        </button>
        
        <span class="page-info">
          Page {{ currentPage }} of {{ totalPages }}
        </span>
        
        <button 
          class="page-btn" 
          @click="currentPage++" 
          :disabled="currentPage === totalPages"
        >
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>

    <!-- Quick Stats Footer -->
    <div class="card-footer">
      <div class="stat-item">
        <span class="stat-label">Avg Response Time</span>
        <span class="stat-value">{{ avgResponseTime }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Resolution Rate</span>
        <span class="stat-value">{{ resolutionRate }}%</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">SLA Compliance</span>
        <span class="stat-value" :class="{ 'warning': slaCompliance < 90 }">{{ slaCompliance }}%</span>
      </div>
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
const searchQuery = ref('')
const selectedStatus = ref('all')
const selectedAssignee = ref('all')
const currentPage = ref(1)
const itemsPerPage = 10

// Mock data
const tickets = ref([
  {
    id: 'TKT-001',
    title: 'Campaign delivery issues affecting multiple accounts',
    priority: 'urgent',
    status: 'open',
    customer: { name: 'John Doe', email: 'john@example.com' },
    assignee: null,
    createdAt: new Date(Date.now() - 300000), // 5 minutes ago
    tags: ['campaign', 'delivery', 'urgent']
  },
  {
    id: 'TKT-002',
    title: 'API integration error with Facebook Ads',
    priority: 'high',
    status: 'in-progress',
    customer: { name: 'Jane Smith', email: 'jane@example.com' },
    assignee: { name: 'Alex Chen', id: 'user-1' },
    createdAt: new Date(Date.now() - 900000), // 15 minutes ago
    tags: ['api', 'facebook', 'integration']
  },
  {
    id: 'TKT-003',
    title: 'User unable to access dashboard',
    priority: 'normal',
    status: 'pending',
    customer: { name: 'Mike Johnson', email: 'mike@example.com' },
    assignee: { name: 'Sarah Wilson', id: 'user-2' },
    createdAt: new Date(Date.now() - 1800000), // 30 minutes ago
    tags: ['access', 'dashboard']
  },
  {
    id: 'TKT-004',
    title: 'Feature request: Export campaign data',
    priority: 'low',
    status: 'open',
    customer: { name: 'Lisa Brown', email: 'lisa@example.com' },
    assignee: null,
    createdAt: new Date(Date.now() - 3600000), // 1 hour ago
    tags: ['feature', 'export']
  },
  {
    id: 'TKT-005',
    title: 'Billing discrepancy in monthly invoice',
    priority: 'high',
    status: 'escalated',
    customer: { name: 'Robert Davis', email: 'robert@example.com' },
    assignee: { name: 'David Kim', id: 'user-3' },
    createdAt: new Date(Date.now() - 7200000), // 2 hours ago
    tags: ['billing', 'invoice']
  }
])

// Stats
const avgResponseTime = ref('2.5m')
const resolutionRate = ref(94)
const slaCompliance = ref(87)

// Computed properties
const totalTickets = computed(() => tickets.value.length)

const priorityCounts = computed(() => {
  const counts = { urgent: 0, high: 0, normal: 0, low: 0 }
  tickets.value.forEach(ticket => {
    counts[ticket.priority]++
  })
  return counts
})

const filteredTickets = computed(() => {
  let filtered = tickets.value
  
  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(ticket => 
      ticket.title.toLowerCase().includes(query) ||
      ticket.id.toLowerCase().includes(query) ||
      ticket.customer.name.toLowerCase().includes(query)
    )
  }
  
  // Filter by status
  if (selectedStatus.value !== 'all') {
    filtered = filtered.filter(ticket => ticket.status === selectedStatus.value)
  }
  
  // Filter by assignee
  if (selectedAssignee.value === 'me') {
    filtered = filtered.filter(ticket => ticket.assignee?.id === 'current-user')
  } else if (selectedAssignee.value === 'unassigned') {
    filtered = filtered.filter(ticket => !ticket.assignee)
  }
  
  return filtered
})

const totalPages = computed(() => Math.ceil(filteredTickets.value.length / itemsPerPage))

const paginatedTickets = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredTickets.value.slice(start, end)
})

// Methods
const refreshTickets = async () => {
  loading.value = true
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000))
  loading.value = false
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Tickets Refreshed',
    message: 'Ticket list has been updated'
  })
}

const createTicket = () => {
  router.push('/dashboard/tech-support/tickets/new')
}

const filterByPriority = (priority) => {
  // Reset other filters and search for this priority
  searchQuery.value = ''
  selectedStatus.value = 'all'
  selectedAssignee.value = 'all'
  currentPage.value = 1
  
  // Filter tickets by priority
  const priorityTickets = tickets.value.filter(ticket => ticket.priority === priority)
  if (priorityTickets.length > 0) {
    // You could implement a more sophisticated filter here
    notificationStore.addNotification({
      type: 'info',
      title: 'Filter Applied',
      message: `Showing ${priority} priority tickets`
    })
  }
}

const openTicket = (ticket) => {
  router.push(`/dashboard/tech-support/tickets/${ticket.id}`)
}

const assignToMe = (ticket) => {
  ticket.assignee = { name: 'Current User', id: 'current-user' }
  ticket.status = 'in-progress'
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Ticket Assigned',
    message: `Ticket #${ticket.id} has been assigned to you`
  })
}

const escalateTicket = (ticket) => {
  ticket.status = 'escalated'
  
  notificationStore.addNotification({
    type: 'warning',
    title: 'Ticket Escalated',
    message: `Ticket #${ticket.id} has been escalated to senior support`
  })
}

const addNote = (ticket) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Add Note',
    message: `Opening note editor for ticket #${ticket.id}`
  })
}

const formatTime = (date) => {
  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

// Lifecycle
onMounted(() => {
  // Load initial data
})
</script>

<style scoped>
.active-tickets-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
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
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* Priority Overview */
.priority-overview {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.priority-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #e5e7eb;
}

.priority-item:hover {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.priority-item.urgent {
  background: #fef2f2;
  border-color: #fecaca;
}

.priority-item.urgent:hover {
  background: #fee2e2;
}

.priority-item.high {
  background: #fffbeb;
  border-color: #fed7aa;
}

.priority-item.high:hover {
  background: #fef3c7;
}

.priority-item.normal {
  background: #f0fdf4;
  border-color: #bbf7d0;
}

.priority-item.normal:hover {
  background: #dcfce7;
}

.priority-item.low {
  background: #f8fafc;
  border-color: #e2e8f0;
}

.priority-item.low:hover {
  background: #f1f5f9;
}

.priority-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.priority-item.urgent .priority-icon {
  background: #dc2626;
}

.priority-item.high .priority-icon {
  background: #f59e0b;
}

.priority-item.normal .priority-icon {
  background: #10b981;
}

.priority-item.low .priority-icon {
  background: #6b7280;
}

.priority-info {
  display: flex;
  flex-direction: column;
}

.priority-count {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
}

.priority-label {
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 500;
}

/* Filter Section */
.filter-section {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  align-items: center;
}

.search-box {
  position: relative;
  flex: 1;
}

.search-box i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.search-input {
  width: 100%;
  padding: 8px 12px 8px 36px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.filter-controls {
  display: flex;
  gap: 8px;
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  min-width: 120px;
}

.filter-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Tickets List */
.tickets-list {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #6b7280;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f4f6;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  text-align: center;
  color: #6b7280;
}

.empty-state i {
  font-size: 48px;
  color: #d1d5db;
  margin-bottom: 16px;
}

.empty-state h4 {
  font-size: 18px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 8px 0;
}

.empty-state p {
  font-size: 14px;
  margin: 0;
}

.ticket-items {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ticket-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.ticket-item:hover {
  border-color: #d1d5db;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.ticket-item.urgent {
  border-left: 4px solid #dc2626;
}

.ticket-item.high {
  border-left: 4px solid #f59e0b;
}

.ticket-item.normal {
  border-left: 4px solid #10b981;
}

.ticket-item.low {
  border-left: 4px solid #6b7280;
}

.ticket-priority {
  display: flex;
  align-items: center;
}

.priority-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.priority-indicator.urgent {
  background: #dc2626;
}

.priority-indicator.high {
  background: #f59e0b;
}

.priority-indicator.normal {
  background: #10b981;
}

.priority-indicator.low {
  background: #6b7280;
}

.ticket-content {
  flex: 1;
  min-width: 0;
}

.ticket-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.ticket-id {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
}

.ticket-status {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
}

.ticket-status.open {
  background: #dbeafe;
  color: #1e40af;
}

.ticket-status.in-progress {
  background: #fef3c7;
  color: #92400e;
}

.ticket-status.pending {
  background: #f3e8ff;
  color: #7c3aed;
}

.ticket-status.escalated {
  background: #fee2e2;
  color: #991b1b;
}

.ticket-title {
  font-weight: 500;
  color: #111827;
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ticket-meta {
  display: flex;
  gap: 16px;
  margin-bottom: 8px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #6b7280;
}

.meta-item i {
  width: 12px;
  color: #9ca3af;
}

.ticket-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.tag {
  padding: 2px 6px;
  background: #f3f4f6;
  color: #374151;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 500;
}

.ticket-actions {
  display: flex;
  gap: 4px;
}

.action-btn-sm {
  width: 28px;
  height: 28px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.action-btn-sm:hover {
  background: #e5e7eb;
  color: #374151;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.page-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-btn:hover:not(:disabled) {
  background: #f3f4f6;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #6b7280;
}

/* Card Footer */
.card-footer {
  display: flex;
  justify-content: space-between;
  padding: 16px 24px;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-label {
  font-size: 11px;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 500;
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
}

.stat-value.warning {
  color: #f59e0b;
}

/* Responsive Design */
@media (max-width: 768px) {
  .priority-overview {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .filter-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-controls {
    justify-content: space-between;
  }
  
  .ticket-meta {
    flex-direction: column;
    gap: 4px;
  }
  
  .card-footer {
    flex-direction: column;
    gap: 12px;
  }
  
  .card-header {
    padding: 16px;
  }
  
  .card-content {
    padding: 16px;
  }
}
</style>



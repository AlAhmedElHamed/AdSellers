<template>
  <div class="customer-account-overview">
    <!-- Header -->
    <div class="overview-header">
      <div class="header-content">
        <div class="customer-info">
          <div class="customer-avatar">
            <img :src="customer.avatar" :alt="customer.name" />
          </div>
          <div class="customer-details">
            <h2 class="customer-name">{{ customer.name }}</h2>
            <p class="customer-email">{{ customer.email }}</p>
            <div class="customer-meta">
              <span class="plan-badge" :class="customer.plan.toLowerCase()">
                <i class="fas fa-crown" v-if="customer.plan === 'Premium'"></i>
                <i class="fas fa-star" v-else-if="customer.plan === 'Pro'"></i>
                <i class="fas fa-user" v-else></i>
                {{ customer.plan }}
              </span>
              <span class="status-badge" :class="customer.status.toLowerCase()">
                <span class="status-indicator"></span>
                {{ customer.status }}
              </span>
            </div>
          </div>
        </div>
        <div class="header-actions">
          <button class="action-btn" @click="contactCustomer">
            <i class="fas fa-envelope"></i>
            Contact
          </button>
          <button class="action-btn" @click="viewFullProfile">
            <i class="fas fa-user-circle"></i>
            Full Profile
          </button>
          <button class="action-btn primary" @click="createTicket">
            <i class="fas fa-plus"></i>
            New Ticket
          </button>
        </div>
      </div>
    </div>

    <!-- Overview Cards -->
    <div class="overview-cards">
      <!-- Account Summary -->
      <div class="overview-card">
        <div class="card-header">
          <h3 class="card-title">
            <i class="fas fa-chart-line"></i>
            Account Summary
          </h3>
          <button class="refresh-btn" @click="refreshData" :disabled="loading">
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
          </button>
        </div>
        <div class="card-content">
          <div class="summary-grid">
            <div class="summary-item">
              <div class="summary-value">{{ customer.accountAge }}</div>
              <div class="summary-label">Account Age</div>
            </div>
            <div class="summary-item">
              <div class="summary-value">${{ customer.totalSpent.toLocaleString() }}</div>
              <div class="summary-label">Total Spent</div>
            </div>
            <div class="summary-item">
              <div class="summary-value">{{ customer.activeServices }}</div>
              <div class="summary-label">Active Services</div>
            </div>
            <div class="summary-item">
              <div class="summary-value">{{ customer.satisfactionScore }}%</div>
              <div class="summary-label">Satisfaction</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Tickets -->
      <div class="overview-card">
        <div class="card-header">
          <h3 class="card-title">
            <i class="fas fa-ticket-alt"></i>
            Recent Tickets
          </h3>
          <div class="card-actions">
            <select v-model="ticketFilter" class="filter-select">
              <option value="all">All Tickets</option>
              <option value="open">Open</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
            </select>
            <button class="view-all-btn" @click="viewAllTickets">
              View All
            </button>
          </div>
        </div>
        <div class="card-content">
          <div class="tickets-list" v-if="filteredTickets.length > 0">
            <div 
              v-for="ticket in filteredTickets.slice(0, 5)" 
              :key="ticket.id"
              class="ticket-item"
              @click="viewTicket(ticket.id)"
            >
              <div class="ticket-info">
                <div class="ticket-header">
                  <span class="ticket-id">#{{ ticket.id }}</span>
                  <span class="ticket-status" :class="ticket.status.toLowerCase()">
                    {{ ticket.status }}
                  </span>
                </div>
                <div class="ticket-title">{{ ticket.title }}</div>
                <div class="ticket-meta">
                  <span class="ticket-date">
                    <i class="fas fa-clock"></i>
                    {{ formatDate(ticket.createdAt) }}
                  </span>
                  <span class="ticket-priority" :class="ticket.priority.toLowerCase()">
                    <i class="fas fa-flag"></i>
                    {{ ticket.priority }}
                  </span>
                </div>
              </div>
              <div class="ticket-actions">
                <button class="quick-action-btn" @click.stop="quickReply(ticket.id)">
                  <i class="fas fa-reply"></i>
                </button>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <i class="fas fa-inbox"></i>
            <span>No tickets found</span>
          </div>
        </div>
      </div>

      <!-- Communication History -->
      <div class="overview-card">
        <div class="card-header">
          <h3 class="card-title">
            <i class="fas fa-comments"></i>
            Communication History
          </h3>
          <div class="card-actions">
            <select v-model="communicationFilter" class="filter-select">
              <option value="all">All Types</option>
              <option value="email">Email</option>
              <option value="chat">Chat</option>
              <option value="phone">Phone</option>
            </select>
          </div>
        </div>
        <div class="card-content">
          <div class="communication-timeline">
            <div 
              v-for="comm in filteredCommunications.slice(0, 5)" 
              :key="comm.id"
              class="communication-item"
            >
              <div class="comm-marker" :class="comm.type">
                <i class="fas fa-envelope" v-if="comm.type === 'email'"></i>
                <i class="fas fa-comment" v-else-if="comm.type === 'chat'"></i>
                <i class="fas fa-phone" v-else-if="comm.type === 'phone'"></i>
                <i class="fas fa-file-alt" v-else></i>
              </div>
              <div class="comm-content">
                <div class="comm-header">
                  <span class="comm-type">{{ comm.type.charAt(0).toUpperCase() + comm.type.slice(1) }}</span>
                  <span class="comm-time">{{ formatDate(comm.timestamp) }}</span>
                </div>
                <div class="comm-subject">{{ comm.subject }}</div>
                <div class="comm-meta">
                  <span class="comm-direction" :class="comm.direction">
                    <i class="fas fa-arrow-up" v-if="comm.direction === 'outbound'"></i>
                    <i class="fas fa-arrow-down" v-else></i>
                    {{ comm.direction }}
                  </span>
                  <span class="comm-agent" v-if="comm.agent">
                    by {{ comm.agent }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Account Details -->
      <div class="overview-card">
        <div class="card-header">
          <h3 class="card-title">
            <i class="fas fa-info-circle"></i>
            Account Details
          </h3>
          <button class="edit-btn" @click="editAccount">
            <i class="fas fa-edit"></i>
            Edit
          </button>
        </div>
        <div class="card-content">
          <div class="details-grid">
            <div class="detail-item">
              <label>Company</label>
              <span>{{ customer.company || 'N/A' }}</span>
            </div>
            <div class="detail-item">
              <label>Phone</label>
              <span>{{ customer.phone || 'N/A' }}</span>
            </div>
            <div class="detail-item">
              <label>Location</label>
              <span>{{ customer.location || 'N/A' }}</span>
            </div>
            <div class="detail-item">
              <label>Timezone</label>
              <span>{{ customer.timezone || 'N/A' }}</span>
            </div>
            <div class="detail-item">
              <label>Language</label>
              <span>{{ customer.language || 'English' }}</span>
            </div>
            <div class="detail-item">
              <label>Preferred Contact</label>
              <span>{{ customer.preferredContact || 'Email' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Billing Information -->
      <div class="overview-card">
        <div class="card-header">
          <h3 class="card-title">
            <i class="fas fa-credit-card"></i>
            Billing Information
          </h3>
          <button class="view-billing-btn" @click="viewBilling">
            <i class="fas fa-external-link-alt"></i>
            View Details
          </button>
        </div>
        <div class="card-content">
          <div class="billing-summary">
            <div class="billing-item">
              <label>Current Plan</label>
              <div class="plan-info">
                <span class="plan-name">{{ customer.billing.currentPlan }}</span>
                <span class="plan-price">${{ customer.billing.monthlyAmount }}/month</span>
              </div>
            </div>
            <div class="billing-item">
              <label>Next Billing</label>
              <span>{{ formatDate(customer.billing.nextBilling) }}</span>
            </div>
            <div class="billing-item">
              <label>Payment Method</label>
              <span>{{ customer.billing.paymentMethod }}</span>
            </div>
            <div class="billing-item">
              <label>Billing Status</label>
              <span class="billing-status" :class="customer.billing.status.toLowerCase()">
                {{ customer.billing.status }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Activity Feed -->
      <div class="overview-card full-width">
        <div class="card-header">
          <h3 class="card-title">
            <i class="fas fa-stream"></i>
            Recent Activity
          </h3>
          <div class="card-actions">
            <select v-model="activityFilter" class="filter-select">
              <option value="all">All Activity</option>
              <option value="tickets">Tickets</option>
              <option value="billing">Billing</option>
              <option value="account">Account</option>
            </select>
          </div>
        </div>
        <div class="card-content">
          <div class="activity-feed">
            <div 
              v-for="activity in filteredActivities.slice(0, 10)" 
              :key="activity.id"
              class="activity-item"
            >
              <div class="activity-marker" :class="activity.type">
                <i :class="getActivityIcon(activity.type)"></i>
              </div>
              <div class="activity-content">
                <div class="activity-header">
                  <span class="activity-title">{{ activity.title }}</span>
                  <span class="activity-time">{{ formatDate(activity.timestamp) }}</span>
                </div>
                <div class="activity-description">{{ activity.description }}</div>
                <div class="activity-meta" v-if="activity.agent">
                  <span class="activity-agent">by {{ activity.agent }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// Props
const props = defineProps({
  customerId: {
    type: String,
    required: true
  }
})

// Reactive data
const loading = ref(false)
const ticketFilter = ref('all')
const communicationFilter = ref('all')
const activityFilter = ref('all')

// Mock customer data
const customer = ref({
  id: props.customerId,
  name: 'Sarah Johnson',
  email: 'sarah.johnson@techcorp.com',
  avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
  company: 'TechCorp Solutions',
  phone: '+1 (555) 123-4567',
  location: 'San Francisco, CA',
  timezone: 'PST (UTC-8)',
  language: 'English',
  preferredContact: 'Email',
  plan: 'Premium',
  status: 'Active',
  accountAge: '2 years 3 months',
  totalSpent: 24500,
  activeServices: 5,
  satisfactionScore: 92,
  billing: {
    currentPlan: 'Premium Plan',
    monthlyAmount: 299,
    nextBilling: '2024-02-15',
    paymentMethod: 'Visa ****1234',
    status: 'Current'
  }
})

// Mock tickets data
const tickets = ref([
  {
    id: 'TK-2024-001',
    title: 'API Integration Issues',
    status: 'open',
    priority: 'high',
    createdAt: '2024-01-15T10:30:00Z'
  },
  {
    id: 'TK-2024-002',
    title: 'Billing Inquiry',
    status: 'pending',
    priority: 'normal',
    createdAt: '2024-01-14T14:20:00Z'
  },
  {
    id: 'TK-2024-003',
    title: 'Feature Request',
    status: 'resolved',
    priority: 'low',
    createdAt: '2024-01-12T09:15:00Z'
  },
  {
    id: 'TK-2024-004',
    title: 'Account Access Problem',
    status: 'open',
    priority: 'urgent',
    createdAt: '2024-01-10T16:45:00Z'
  }
])

// Mock communications data
const communications = ref([
  {
    id: 1,
    type: 'email',
    subject: 'Welcome to Premium Plan',
    direction: 'outbound',
    agent: 'Mike Chen',
    timestamp: '2024-01-15T11:00:00Z'
  },
  {
    id: 2,
    type: 'chat',
    subject: 'Quick question about API limits',
    direction: 'inbound',
    agent: null,
    timestamp: '2024-01-14T15:30:00Z'
  },
  {
    id: 3,
    type: 'phone',
    subject: 'Billing discussion',
    direction: 'outbound',
    agent: 'Lisa Wang',
    timestamp: '2024-01-13T10:15:00Z'
  },
  {
    id: 4,
    type: 'email',
    subject: 'Monthly usage report',
    direction: 'outbound',
    agent: 'System',
    timestamp: '2024-01-12T08:00:00Z'
  }
])

// Mock activities data
const activities = ref([
  {
    id: 1,
    type: 'ticket',
    title: 'New ticket created',
    description: 'API Integration Issues - Priority: High',
    agent: 'Sarah Johnson',
    timestamp: '2024-01-15T10:30:00Z'
  },
  {
    id: 2,
    type: 'billing',
    title: 'Payment processed',
    description: 'Monthly subscription payment of $299.00',
    agent: 'System',
    timestamp: '2024-01-15T00:00:00Z'
  },
  {
    id: 3,
    type: 'account',
    title: 'Profile updated',
    description: 'Contact information updated',
    agent: 'Sarah Johnson',
    timestamp: '2024-01-14T16:20:00Z'
  },
  {
    id: 4,
    type: 'ticket',
    title: 'Ticket resolved',
    description: 'Feature Request - Resolved by Mike Chen',
    agent: 'Mike Chen',
    timestamp: '2024-01-12T14:30:00Z'
  }
])

// Computed properties
const filteredTickets = computed(() => {
  if (ticketFilter.value === 'all') return tickets.value
  return tickets.value.filter(ticket => ticket.status === ticketFilter.value)
})

const filteredCommunications = computed(() => {
  if (communicationFilter.value === 'all') return communications.value
  return communications.value.filter(comm => comm.type === communicationFilter.value)
})

const filteredActivities = computed(() => {
  if (activityFilter.value === 'all') return activities.value
  return activities.value.filter(activity => activity.type === activityFilter.value)
})

// Methods
const refreshData = async () => {
  loading.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    notificationStore.addNotification({
      type: 'success',
      title: 'Data Refreshed',
      message: 'Customer data has been updated successfully.'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Refresh Failed',
      message: 'Failed to refresh customer data. Please try again.'
    })
  } finally {
    loading.value = false
  }
}

const contactCustomer = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Contact Customer',
    message: 'Opening email composer...'
  })
}

const viewFullProfile = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Full Profile',
    message: 'Navigating to full customer profile...'
  })
}

const createTicket = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'New Ticket',
    message: 'Opening ticket creation form...'
  })
}

const viewAllTickets = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'All Tickets',
    message: 'Navigating to customer tickets...'
  })
}

const viewTicket = (ticketId) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'View Ticket',
    message: `Opening ticket ${ticketId}...`
  })
}

const quickReply = (ticketId) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Quick Reply',
    message: `Opening quick reply for ticket ${ticketId}...`
  })
}

const editAccount = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Edit Account',
    message: 'Opening account editor...'
  })
}

const viewBilling = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Billing Details',
    message: 'Navigating to billing information...'
  })
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = Math.abs(now - date)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`
  return date.toLocaleDateString()
}

const getActivityIcon = (type) => {
  const icons = {
    ticket: 'fas fa-ticket-alt',
    billing: 'fas fa-credit-card',
    account: 'fas fa-user-edit',
    communication: 'fas fa-comments'
  }
  return icons[type] || 'fas fa-circle'
}

// Lifecycle
onMounted(() => {
  // Load customer data
  refreshData()
})
</script>

<style scoped>
.customer-account-overview {
  background: #f8fafc;
  min-height: 100vh;
  padding: 20px;
}

/* Header */
.overview-header {
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  margin-bottom: 24px;
  overflow: hidden;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.customer-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  border: 3px solid #e5e7eb;
}

.customer-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.customer-details {
  flex: 1;
  min-width: 0;
}

.customer-name {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.customer-email {
  font-size: 16px;
  color: #6b7280;
  margin: 0 0 12px 0;
}

.customer-meta {
  display: flex;
  gap: 12px;
  align-items: center;
}

.plan-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.plan-badge.premium {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  color: white;
}

.plan-badge.pro {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  color: white;
}

.plan-badge.basic {
  background: #e5e7eb;
  color: #374151;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 500;
  text-transform: capitalize;
}

.status-badge.active {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.inactive {
  background: #fee2e2;
  color: #dc2626;
}

.status-badge.suspended {
  background: #fef3c7;
  color: #92400e;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-badge.active .status-indicator {
  background: #10b981;
}

.status-badge.inactive .status-indicator {
  background: #ef4444;
}

.status-badge.suspended .status-indicator {
  background: #f59e0b;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  border-color: #9ca3af;
  background: #f9fafb;
}

.action-btn.primary {
  background: #3b82f6;
  border-color: #3b82f6;
  color: white;
}

.action-btn.primary:hover {
  background: #2563eb;
  border-color: #2563eb;
}

/* Overview Cards */
.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
}

.overview-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.overview-card.full-width {
  grid-column: 1 / -1;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.card-title i {
  color: #3b82f6;
}

.card-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.refresh-btn,
.edit-btn {
  width: 36px;
  height: 36px;
  border: 1px solid #d1d5db;
  background: white;
  color: #6b7280;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.refresh-btn:hover,
.edit-btn:hover {
  border-color: #9ca3af;
  color: #374151;
}

.refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.filter-select {
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  color: #374151;
  cursor: pointer;
}

.view-all-btn,
.view-billing-btn {
  padding: 6px 12px;
  border: 1px solid #3b82f6;
  background: #3b82f6;
  color: white;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.view-all-btn:hover,
.view-billing-btn:hover {
  background: #2563eb;
  border-color: #2563eb;
}

.card-content {
  padding: 20px 24px;
}

/* Account Summary */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.summary-item {
  text-align: center;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f9fafb;
}

.summary-value {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 4px;
}

.summary-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

/* Tickets List */
.tickets-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ticket-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
}

.ticket-item:hover {
  border-color: #3b82f6;
  background: #f9fafb;
}

.ticket-info {
  flex: 1;
  min-width: 0;
}

.ticket-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 4px;
}

.ticket-id {
  font-size: 14px;
  font-weight: 600;
  color: #3b82f6;
}

.ticket-status {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

.ticket-status.open {
  background: #d1fae5;
  color: #065f46;
}

.ticket-status.pending {
  background: #fef3c7;
  color: #92400e;
}

.ticket-status.resolved {
  background: #f3f4f6;
  color: #374151;
}

.ticket-status.closed {
  background: #e5e7eb;
  color: #111827;
}

.ticket-title {
  font-size: 16px;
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
  align-items: center;
}

.ticket-date,
.ticket-priority {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #6b7280;
}

.ticket-priority.urgent {
  color: #dc2626;
}

.ticket-priority.high {
  color: #f59e0b;
}

.ticket-priority.normal {
  color: #3b82f6;
}

.ticket-priority.low {
  color: #6b7280;
}

.ticket-actions {
  display: flex;
  gap: 8px;
}

.quick-action-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #d1d5db;
  background: white;
  color: #6b7280;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.quick-action-btn:hover {
  border-color: #3b82f6;
  color: #3b82f6;
}

/* Communication Timeline */
.communication-timeline {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.communication-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.comm-marker {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.comm-marker.email {
  background: #dbeafe;
  color: #1d4ed8;
}

.comm-marker.chat {
  background: #d1fae5;
  color: #065f46;
}

.comm-marker.phone {
  background: #fef3c7;
  color: #92400e;
}

.comm-content {
  flex: 1;
  min-width: 0;
}

.comm-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.comm-type {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
}

.comm-time {
  font-size: 12px;
  color: #6b7280;
}

.comm-subject {
  font-size: 14px;
  color: #374151;
  margin-bottom: 8px;
  line-height: 1.4;
}

.comm-meta {
  display: flex;
  gap: 12px;
  align-items: center;
}

.comm-direction {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

.comm-direction.inbound {
  color: #065f46;
}

.comm-direction.outbound {
  color: #1d4ed8;
}

.comm-agent {
  font-size: 12px;
  color: #6b7280;
}

/* Account Details */
.details-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item label {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.detail-item span {
  font-size: 14px;
  color: #111827;
}

/* Billing Information */
.billing-summary {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.billing-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

.billing-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.billing-item label {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.plan-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.plan-name {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
}

.plan-price {
  font-size: 12px;
  color: #6b7280;
}

.billing-status {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

.billing-status.current {
  background: #d1fae5;
  color: #065f46;
}

.billing-status.overdue {
  background: #fee2e2;
  color: #dc2626;
}

.billing-status.pending {
  background: #fef3c7;
  color: #92400e;
}

/* Activity Feed */
.activity-feed {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.activity-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.activity-marker {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.activity-marker.ticket {
  background: #dbeafe;
  color: #1d4ed8;
}

.activity-marker.billing {
  background: #d1fae5;
  color: #065f46;
}

.activity-marker.account {
  background: #fef3c7;
  color: #92400e;
}

.activity-marker.communication {
  background: #e0e7ff;
  color: #3730a3;
}

.activity-content {
  flex: 1;
  min-width: 0;
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.activity-title {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
}

.activity-time {
  font-size: 12px;
  color: #6b7280;
}

.activity-description {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
  line-height: 1.4;
}

.activity-meta {
  display: flex;
  gap: 12px;
  align-items: center;
}

.activity-agent {
  font-size: 12px;
  color: #6b7280;
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
  color: #6b7280;
}

.empty-state i {
  font-size: 48px;
  margin-bottom: 12px;
  opacity: 0.5;
}

.empty-state span {
  font-size: 16px;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .overview-cards {
    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  }
}

@media (max-width: 768px) {
  .customer-account-overview {
    padding: 16px;
  }
  
  .header-content {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .customer-info {
    align-self: stretch;
  }
  
  .header-actions {
    align-self: stretch;
    justify-content: flex-end;
  }
  
  .overview-cards {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .summary-grid {
    grid-template-columns: 1fr;
  }
  
  .details-grid {
    grid-template-columns: 1fr;
  }
  
  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .card-actions {
    align-self: stretch;
    justify-content: flex-end;
  }
}

@media (max-width: 480px) {
  .customer-info {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }
  
  .customer-meta {
    justify-content: center;
  }
  
  .header-actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .action-btn {
    justify-content: center;
    width: 100%;
  }
  
  .ticket-header {
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
  }
  
  .ticket-meta {
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
  }
  
  .billing-item {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .plan-info {
    align-items: flex-start;
  }
  
  .comm-header,
  .activity-header {
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
  }
}
</style>



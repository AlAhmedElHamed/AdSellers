<template>
  <div class="ticket-details-panel">
    <!-- Header -->
    <div class="panel-header">
      <div class="header-content">
        <div class="ticket-info">
          <h2 class="ticket-title">
            <i class="fas fa-ticket-alt"></i>
            Ticket #{{ ticket.id }}
          </h2>
          <p class="ticket-subtitle">{{ ticket.title }}</p>
        </div>
        <div class="header-actions">
          <button 
            class="action-btn"
            @click="refreshTicket"
            :disabled="loading"
          >
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
            Refresh
          </button>
          <button 
            class="action-btn primary"
            @click="showEditModal = true"
          >
            <i class="fas fa-edit"></i>
            Edit
          </button>
          <button 
            class="action-btn"
            @click="closePanel"
          >
            <i class="fas fa-times"></i>
            Close
          </button>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="panel-content" v-if="!loading">
      <!-- Ticket Overview -->
      <div class="overview-section">
        <div class="overview-grid">
          <!-- Status & Priority -->
          <div class="overview-card">
            <h3 class="card-title">
              <i class="fas fa-info-circle"></i>
              Status & Priority
            </h3>
            <div class="status-priority-content">
              <div class="status-item">
                <label>Status</label>
                <div class="status-value">
                  <span class="status-badge" :class="ticket.status">
                    <span class="status-indicator" :class="ticket.status"></span>
                    {{ ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1) }}
                  </span>
                  <button 
                    class="change-status-btn"
                    @click="showStatusModal = true"
                  >
                    <i class="fas fa-edit"></i>
                  </button>
                </div>
              </div>
              <div class="priority-item">
                <label>Priority</label>
                <div class="priority-value">
                  <span class="priority-badge" :class="ticket.priority">
                    <i class="fas fa-flag"></i>
                    {{ ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1) }}
                  </span>
                  <button 
                    class="change-priority-btn"
                    @click="showPriorityModal = true"
                  >
                    <i class="fas fa-edit"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Assignment -->
          <div class="overview-card">
            <h3 class="card-title">
              <i class="fas fa-user-tie"></i>
              Assignment
            </h3>
            <div class="assignment-content">
              <div class="assignee-info" v-if="ticket.assignee">
                <div class="assignee-avatar">
                  <img :src="ticket.assignee.avatar" :alt="ticket.assignee.name">
                </div>
                <div class="assignee-details">
                  <div class="assignee-name">{{ ticket.assignee.name }}</div>
                  <div class="assignee-role">{{ ticket.assignee.role }}</div>
                </div>
                <button 
                  class="reassign-btn"
                  @click="showAssignModal = true"
                >
                  <i class="fas fa-exchange-alt"></i>
                </button>
              </div>
              <div class="unassigned" v-else>
                <i class="fas fa-user-slash"></i>
                <span>Unassigned</span>
                <button 
                  class="assign-btn"
                  @click="showAssignModal = true"
                >
                  <i class="fas fa-plus"></i>
                  Assign
                </button>
              </div>
            </div>
          </div>

          <!-- Timing -->
          <div class="overview-card">
            <h3 class="card-title">
              <i class="fas fa-clock"></i>
              Timing
            </h3>
            <div class="timing-content">
              <div class="timing-item">
                <label>Created</label>
                <span>{{ formatDate(ticket.createdAt) }}</span>
              </div>
              <div class="timing-item">
                <label>Last Updated</label>
                <span>{{ formatDate(ticket.updatedAt) }}</span>
              </div>
              <div class="timing-item">
                <label>Response Time</label>
                <span class="response-time" :class="getResponseTimeClass()">
                  {{ ticket.responseTime }}
                </span>
              </div>
              <div class="timing-item" v-if="ticket.resolvedAt">
                <label>Resolved</label>
                <span>{{ formatDate(ticket.resolvedAt) }}</span>
              </div>
            </div>
          </div>

          <!-- Customer Info -->
          <div class="overview-card">
            <h3 class="card-title">
              <i class="fas fa-user"></i>
              Customer
            </h3>
            <div class="customer-content">
              <div class="customer-info">
                <div class="customer-avatar">
                  <img :src="ticket.customer.avatar" :alt="ticket.customer.name">
                </div>
                <div class="customer-details">
                  <div class="customer-name">{{ ticket.customer.name }}</div>
                  <div class="customer-email">{{ ticket.customer.email }}</div>
                  <div class="customer-plan">{{ ticket.customer.plan }} Plan</div>
                </div>
                <button 
                  class="view-customer-btn"
                  @click="viewCustomerProfile"
                >
                  <i class="fas fa-external-link-alt"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Ticket Description -->
      <div class="description-section">
        <h3 class="section-title">
          <i class="fas fa-file-alt"></i>
          Description
        </h3>
        <div class="description-content">
          <div class="description-text" v-html="ticket.description"></div>
          <div class="description-meta">
            <div class="meta-item">
              <i class="fas fa-tag"></i>
              <span>Category: {{ ticket.category }}</span>
            </div>
            <div class="meta-item">
              <i class="fas fa-desktop"></i>
              <span>Source: {{ ticket.source }}</span>
            </div>
            <div class="meta-item" v-if="ticket.tags.length">
              <i class="fas fa-tags"></i>
              <div class="tags-list">
                <span 
                  v-for="tag in ticket.tags" 
                  :key="tag"
                  class="tag"
                >
                  {{ tag }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Attachments -->
      <div class="attachments-section" v-if="ticket.attachments.length">
        <h3 class="section-title">
          <i class="fas fa-paperclip"></i>
          Attachments ({{ ticket.attachments.length }})
        </h3>
        <div class="attachments-grid">
          <div 
            v-for="attachment in ticket.attachments" 
            :key="attachment.id"
            class="attachment-item"
            @click="downloadAttachment(attachment)"
          >
            <div class="attachment-icon">
              <i :class="getAttachmentIcon(attachment.type)"></i>
            </div>
            <div class="attachment-info">
              <div class="attachment-name">{{ attachment.name }}</div>
              <div class="attachment-meta">
                {{ formatFileSize(attachment.size) }} • {{ attachment.type }}
              </div>
            </div>
            <button class="download-btn">
              <i class="fas fa-download"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Activity Timeline -->
      <div class="timeline-section">
        <div class="timeline-header">
          <h3 class="section-title">
            <i class="fas fa-history"></i>
            Activity Timeline
          </h3>
          <div class="timeline-actions">
            <button 
              class="filter-btn"
              :class="{ active: showAllActivities }"
              @click="showAllActivities = !showAllActivities"
            >
              <i class="fas fa-filter"></i>
              {{ showAllActivities ? 'Show Recent' : 'Show All' }}
            </button>
          </div>
        </div>
        <div class="timeline-content">
          <div 
            v-for="activity in filteredActivities" 
            :key="activity.id"
            class="timeline-item"
          >
            <div class="timeline-marker" :class="activity.type">
              <i :class="getActivityIcon(activity.type)"></i>
            </div>
            <div class="timeline-content-item">
              <div class="activity-header">
                <span class="activity-title">{{ activity.title }}</span>
                <span class="activity-time">{{ formatRelativeTime(activity.timestamp) }}</span>
              </div>
              <div class="activity-description" v-if="activity.description">
                {{ activity.description }}
              </div>
              <div class="activity-user" v-if="activity.user">
                <img :src="activity.user.avatar" :alt="activity.user.name">
                <span>{{ activity.user.name }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions-section">
        <h3 class="section-title">
          <i class="fas fa-bolt"></i>
          Quick Actions
        </h3>
        <div class="quick-actions-grid">
          <button 
            class="quick-action-btn"
            @click="addNote"
          >
            <i class="fas fa-sticky-note"></i>
            <span>Add Note</span>
          </button>
          <button 
            class="quick-action-btn"
            @click="escalateTicket"
          >
            <i class="fas fa-arrow-up"></i>
            <span>Escalate</span>
          </button>
          <button 
            class="quick-action-btn"
            @click="mergeTicket"
          >
            <i class="fas fa-code-branch"></i>
            <span>Merge</span>
          </button>
          <button 
            class="quick-action-btn"
            @click="duplicateTicket"
          >
            <i class="fas fa-copy"></i>
            <span>Duplicate</span>
          </button>
          <button 
            class="quick-action-btn"
            @click="archiveTicket"
          >
            <i class="fas fa-archive"></i>
            <span>Archive</span>
          </button>
          <button 
            class="quick-action-btn danger"
            @click="deleteTicket"
          >
            <i class="fas fa-trash"></i>
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div class="loading-state" v-else>
      <div class="loading-spinner"></div>
      <span>Loading ticket details...</span>
    </div>

    <!-- Status Change Modal -->
    <div class="modal-overlay" v-if="showStatusModal" @click="showStatusModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Change Status</h3>
          <button class="close-btn" @click="showStatusModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="status-options">
            <div 
              v-for="status in statusOptions" 
              :key="status.value"
              class="status-option"
              :class="{ selected: selectedStatus === status.value }"
              @click="selectedStatus = status.value"
            >
              <span class="status-indicator" :class="status.value"></span>
              <span class="status-label">{{ status.label }}</span>
              <span class="status-description">{{ status.description }}</span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showStatusModal = false">
            Cancel
          </button>
          <button 
            class="save-btn"
            @click="updateStatus"
            :disabled="!selectedStatus || selectedStatus === ticket.status"
          >
            <i class="fas fa-save"></i>
            Update Status
          </button>
        </div>
      </div>
    </div>

    <!-- Priority Change Modal -->
    <div class="modal-overlay" v-if="showPriorityModal" @click="showPriorityModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Change Priority</h3>
          <button class="close-btn" @click="showPriorityModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="priority-options">
            <div 
              v-for="priority in priorityOptions" 
              :key="priority.value"
              class="priority-option"
              :class="{ selected: selectedPriority === priority.value }"
              @click="selectedPriority = priority.value"
            >
              <span class="priority-indicator" :class="priority.value">
                <i class="fas fa-flag"></i>
              </span>
              <span class="priority-label">{{ priority.label }}</span>
              <span class="priority-description">{{ priority.description }}</span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showPriorityModal = false">
            Cancel
          </button>
          <button 
            class="save-btn"
            @click="updatePriority"
            :disabled="!selectedPriority || selectedPriority === ticket.priority"
          >
            <i class="fas fa-save"></i>
            Update Priority
          </button>
        </div>
      </div>
    </div>

    <!-- Assignment Modal -->
    <div class="modal-overlay" v-if="showAssignModal" @click="showAssignModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Assign Ticket</h3>
          <button class="close-btn" @click="showAssignModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="assign-search">
            <div class="search-input-wrapper">
              <i class="fas fa-search search-icon"></i>
              <input 
                type="text" 
                class="search-input"
                placeholder="Search team members..."
                v-model="assigneeSearch"
              >
            </div>
          </div>
          <div class="assignee-options">
            <div 
              v-for="member in filteredTeamMembers" 
              :key="member.id"
              class="assignee-option"
              :class="{ selected: selectedAssignee?.id === member.id }"
              @click="selectedAssignee = member"
            >
              <div class="member-avatar">
                <img :src="member.avatar" :alt="member.name">
              </div>
              <div class="member-info">
                <div class="member-name">{{ member.name }}</div>
                <div class="member-role">{{ member.role }}</div>
                <div class="member-workload">{{ member.activeTickets }} active tickets</div>
              </div>
              <div class="member-status" :class="member.status">
                <span class="status-dot"></span>
                {{ member.status }}
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showAssignModal = false">
            Cancel
          </button>
          <button 
            class="save-btn"
            @click="assignTicket"
            :disabled="!selectedAssignee"
          >
            <i class="fas fa-user-check"></i>
            Assign Ticket
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

// Props
const props = defineProps({
  ticketId: {
    type: [String, Number],
    required: true
  }
})

// Emits
const emit = defineEmits(['close', 'updated'])

// Store
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const ticket = ref({})
const showAllActivities = ref(false)
const showStatusModal = ref(false)
const showPriorityModal = ref(false)
const showAssignModal = ref(false)
const showEditModal = ref(false)
const selectedStatus = ref('')
const selectedPriority = ref('')
const selectedAssignee = ref(null)
const assigneeSearch = ref('')

// Mock data
const mockTicket = {
  id: 'TKT-2024-001',
  title: 'Unable to access dashboard after login',
  description: `
    <p>Customer is experiencing issues accessing their dashboard after successful login. The page loads but shows a blank screen with no content.</p>
    <p><strong>Steps to reproduce:</strong></p>
    <ol>
      <li>Navigate to login page</li>
      <li>Enter valid credentials</li>
      <li>Click login button</li>
      <li>Redirected to dashboard but page is blank</li>
    </ol>
    <p><strong>Browser:</strong> Chrome 120.0.6099.109<br>
    <strong>OS:</strong> Windows 11<br>
    <strong>Screen Resolution:</strong> 1920x1080</p>
  `,
  status: 'open',
  priority: 'high',
  category: 'Technical Issue',
  source: 'Email',
  tags: ['dashboard', 'login', 'ui-issue'],
  createdAt: '2024-01-15T10:30:00Z',
  updatedAt: '2024-01-15T14:45:00Z',
  resolvedAt: null,
  responseTime: '2h 15m',
  customer: {
    id: 'CUST-001',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150',
    plan: 'Premium'
  },
  assignee: {
    id: 'AGENT-001',
    name: 'Mike Chen',
    role: 'Senior Support Agent',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
  },
  attachments: [
    {
      id: 'ATT-001',
      name: 'screenshot-error.png',
      type: 'image/png',
      size: 245760,
      url: '#'
    },
    {
      id: 'ATT-002',
      name: 'console-logs.txt',
      type: 'text/plain',
      size: 1024,
      url: '#'
    }
  ],
  activities: [
    {
      id: 'ACT-001',
      type: 'created',
      title: 'Ticket created',
      description: 'Customer reported dashboard access issue',
      timestamp: '2024-01-15T10:30:00Z',
      user: {
        name: 'System',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      }
    },
    {
      id: 'ACT-002',
      type: 'assigned',
      title: 'Ticket assigned',
      description: 'Assigned to Mike Chen',
      timestamp: '2024-01-15T11:00:00Z',
      user: {
        name: 'Auto-Assignment',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      }
    },
    {
      id: 'ACT-003',
      type: 'comment',
      title: 'Comment added',
      description: 'Investigating the issue. Checking server logs.',
      timestamp: '2024-01-15T12:30:00Z',
      user: {
        name: 'Mike Chen',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      }
    },
    {
      id: 'ACT-004',
      type: 'status_change',
      title: 'Status changed',
      description: 'Changed from New to In Progress',
      timestamp: '2024-01-15T13:00:00Z',
      user: {
        name: 'Mike Chen',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      }
    },
    {
      id: 'ACT-005',
      type: 'priority_change',
      title: 'Priority updated',
      description: 'Priority changed from Medium to High',
      timestamp: '2024-01-15T14:45:00Z',
      user: {
        name: 'Mike Chen',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      }
    }
  ]
}

const statusOptions = [
  { value: 'new', label: 'New', description: 'Newly created ticket' },
  { value: 'open', label: 'Open', description: 'Ticket is being worked on' },
  { value: 'pending', label: 'Pending', description: 'Waiting for customer response' },
  { value: 'resolved', label: 'Resolved', description: 'Issue has been resolved' },
  { value: 'closed', label: 'Closed', description: 'Ticket is closed' }
]

const priorityOptions = [
  { value: 'low', label: 'Low', description: 'Non-urgent issue' },
  { value: 'normal', label: 'Normal', description: 'Standard priority' },
  { value: 'high', label: 'High', description: 'Important issue' },
  { value: 'urgent', label: 'Urgent', description: 'Critical issue requiring immediate attention' }
]

const teamMembers = [
  {
    id: 'AGENT-001',
    name: 'Mike Chen',
    role: 'Senior Support Agent',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    status: 'available',
    activeTickets: 5
  },
  {
    id: 'AGENT-002',
    name: 'Lisa Rodriguez',
    role: 'Support Agent',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150',
    status: 'busy',
    activeTickets: 8
  },
  {
    id: 'AGENT-003',
    name: 'David Kim',
    role: 'Technical Specialist',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    status: 'available',
    activeTickets: 3
  },
  {
    id: 'AGENT-004',
    name: 'Emma Wilson',
    role: 'Support Manager',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    status: 'away',
    activeTickets: 2
  }
]

// Computed properties
const filteredActivities = computed(() => {
  if (showAllActivities.value) {
    return ticket.value.activities || []
  }
  return (ticket.value.activities || []).slice(0, 5)
})

const filteredTeamMembers = computed(() => {
  if (!assigneeSearch.value) return teamMembers
  
  const search = assigneeSearch.value.toLowerCase()
  return teamMembers.filter(member => 
    member.name.toLowerCase().includes(search) ||
    member.role.toLowerCase().includes(search)
  )
})

// Methods
const loadTicket = async () => {
  loading.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    ticket.value = { ...mockTicket }
    selectedStatus.value = ticket.value.status
    selectedPriority.value = ticket.value.priority
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Error',
      message: 'Failed to load ticket details'
    })
  } finally {
    loading.value = false
  }
}

const refreshTicket = async () => {
  await loadTicket()
  notificationStore.addNotification({
    type: 'success',
    title: 'Refreshed',
    message: 'Ticket details updated'
  })
}

const closePanel = () => {
  emit('close')
}

const updateStatus = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const oldStatus = ticket.value.status
    ticket.value.status = selectedStatus.value
    ticket.value.updatedAt = new Date().toISOString()
    
    // Add activity
    ticket.value.activities.unshift({
      id: `ACT-${Date.now()}`,
      type: 'status_change',
      title: 'Status changed',
      description: `Changed from ${oldStatus} to ${selectedStatus.value}`,
      timestamp: new Date().toISOString(),
      user: {
        name: 'Current User',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      }
    })
    
    showStatusModal.value = false
    emit('updated', ticket.value)
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Status Updated',
      message: `Ticket status changed to ${selectedStatus.value}`
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Error',
      message: 'Failed to update status'
    })
  }
}

const updatePriority = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const oldPriority = ticket.value.priority
    ticket.value.priority = selectedPriority.value
    ticket.value.updatedAt = new Date().toISOString()
    
    // Add activity
    ticket.value.activities.unshift({
      id: `ACT-${Date.now()}`,
      type: 'priority_change',
      title: 'Priority updated',
      description: `Priority changed from ${oldPriority} to ${selectedPriority.value}`,
      timestamp: new Date().toISOString(),
      user: {
        name: 'Current User',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      }
    })
    
    showPriorityModal.value = false
    emit('updated', ticket.value)
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Priority Updated',
      message: `Ticket priority changed to ${selectedPriority.value}`
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Error',
      message: 'Failed to update priority'
    })
  }
}

const assignTicket = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const oldAssignee = ticket.value.assignee
    ticket.value.assignee = selectedAssignee.value
    ticket.value.updatedAt = new Date().toISOString()
    
    // Add activity
    ticket.value.activities.unshift({
      id: `ACT-${Date.now()}`,
      type: 'assigned',
      title: 'Ticket reassigned',
      description: `Assigned to ${selectedAssignee.value.name}`,
      timestamp: new Date().toISOString(),
      user: {
        name: 'Current User',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      }
    })
    
    showAssignModal.value = false
    selectedAssignee.value = null
    assigneeSearch.value = ''
    emit('updated', ticket.value)
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Ticket Assigned',
      message: `Ticket assigned to ${ticket.value.assignee.name}`
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Error',
      message: 'Failed to assign ticket'
    })
  }
}

const viewCustomerProfile = () => {
  // Navigate to customer profile
  notificationStore.addNotification({
    type: 'info',
    title: 'Navigation',
    message: 'Opening customer profile...'
  })
}

const downloadAttachment = (attachment) => {
  // Download attachment
  notificationStore.addNotification({
    type: 'info',
    title: 'Download',
    message: `Downloading ${attachment.name}...`
  })
}

const addNote = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Add Note',
    message: 'Opening note editor...'
  })
}

const escalateTicket = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Escalate',
    message: 'Escalating ticket to supervisor...'
  })
}

const mergeTicket = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Merge',
    message: 'Opening merge ticket dialog...'
  })
}

const duplicateTicket = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Duplicate',
    message: 'Creating duplicate ticket...'
  })
}

const archiveTicket = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Archive',
    message: 'Archiving ticket...'
  })
}

const deleteTicket = () => {
  if (confirm('Are you sure you want to delete this ticket? This action cannot be undone.')) {
    notificationStore.addNotification({
      type: 'warning',
      title: 'Delete',
      message: 'Deleting ticket...'
    })
  }
}

// Utility functions
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString()
}

const formatRelativeTime = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now - date
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getResponseTimeClass = () => {
  const responseTime = ticket.value.responseTime
  if (responseTime.includes('h')) {
    const hours = parseInt(responseTime)
    if (hours <= 1) return 'excellent'
    if (hours <= 4) return 'good'
    if (hours <= 8) return 'warning'
    return 'poor'
  }
  return 'excellent'
}

const getAttachmentIcon = (type) => {
  if (type.startsWith('image/')) return 'fas fa-image'
  if (type.startsWith('video/')) return 'fas fa-video'
  if (type.startsWith('audio/')) return 'fas fa-music'
  if (type.includes('pdf')) return 'fas fa-file-pdf'
  if (type.includes('word')) return 'fas fa-file-word'
  if (type.includes('excel')) return 'fas fa-file-excel'
  if (type.includes('powerpoint')) return 'fas fa-file-powerpoint'
  if (type.includes('zip') || type.includes('rar')) return 'fas fa-file-archive'
  if (type.includes('text')) return 'fas fa-file-alt'
  return 'fas fa-file'
}

const getActivityIcon = (type) => {
  switch (type) {
    case 'created': return 'fas fa-plus-circle'
    case 'assigned': return 'fas fa-user-check'
    case 'comment': return 'fas fa-comment'
    case 'status_change': return 'fas fa-exchange-alt'
    case 'priority_change': return 'fas fa-flag'
    case 'resolved': return 'fas fa-check-circle'
    case 'closed': return 'fas fa-times-circle'
    default: return 'fas fa-circle'
  }
}

// Lifecycle
onMounted(() => {
  loadTicket()
})

// Watch for ticket ID changes
watch(() => props.ticketId, () => {
  if (props.ticketId) {
    loadTicket()
  }
})
</script>

<style scoped>
.ticket-details-panel {
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* Panel Header */
.panel-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.ticket-info {
  flex: 1;
}

.ticket-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.ticket-title i {
  color: #3b82f6;
}

.ticket-subtitle {
  font-size: 16px;
  color: #6b7280;
  margin: 0;
  line-height: 1.4;
}

.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  border-color: #9ca3af;
  background: #f9fafb;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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

/* Panel Content */
.panel-content {
  flex: 1;
  padding: 20px 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Overview Section */
.overview-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.overview-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  background: white;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 12px 0;
}

.card-title i {
  color: #3b82f6;
}

/* Status & Priority */
.status-priority-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.status-item,
.priority-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-item label,
.priority-item label {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.status-value,
.priority-value {
  display: flex;
  align-items: center;
  gap: 8px;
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

.status-badge.new {
  background: #dbeafe;
  color: #1d4ed8;
}

.status-badge.open {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.pending {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.resolved {
  background: #f3f4f6;
  color: #374151;
}

.status-badge.closed {
  background: #f9fafb;
  color: #111827;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-indicator.new {
  background: #3b82f6;
}

.status-indicator.open {
  background: #10b981;
}

.status-indicator.pending {
  background: #f59e0b;
}

.status-indicator.resolved {
  background: #6b7280;
}

.status-indicator.closed {
  background: #374151;
}

.priority-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 500;
  text-transform: capitalize;
}

.priority-badge.low {
  background: #f3f4f6;
  color: #6b7280;
}

.priority-badge.normal {
  background: #dbeafe;
  color: #1d4ed8;
}

.priority-badge.high {
  background: #fef3c7;
  color: #92400e;
}

.priority-badge.urgent {
  background: #fee2e2;
  color: #dc2626;
}

.change-status-btn,
.change-priority-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.change-status-btn:hover,
.change-priority-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

/* Assignment */
.assignment-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.assignee-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.assignee-avatar,
.customer-avatar,
.member-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.assignee-avatar img,
.customer-avatar img,
.member-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.assignee-details,
.customer-details,
.member-info {
  flex: 1;
  min-width: 0;
}

.assignee-name,
.customer-name,
.member-name {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
  margin: 0;
}

.assignee-role,
.customer-email,
.member-role {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

.customer-plan,
.member-workload {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

.reassign-btn,
.view-customer-btn {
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

.reassign-btn:hover,
.view-customer-btn:hover {
  border-color: #9ca3af;
  color: #374151;
}

.unassigned {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #6b7280;
  font-size: 14px;
}

.assign-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border: 1px solid #3b82f6;
  background: #3b82f6;
  color: white;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.assign-btn:hover {
  background: #2563eb;
  border-color: #2563eb;
}

/* Timing */
.timing-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.timing-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timing-item label {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.timing-item span {
  font-size: 14px;
  color: #111827;
}

.response-time {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.response-time.excellent {
  background: #d1fae5;
  color: #065f46;
}

.response-time.good {
  background: #dbeafe;
  color: #1d4ed8;
}

.response-time.warning {
  background: #fef3c7;
  color: #92400e;
}

.response-time.poor {
  background: #fee2e2;
  color: #dc2626;
}

/* Customer */
.customer-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* Section Styles */
.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 16px 0;
}

.section-title i {
  color: #3b82f6;
}

/* Description */
.description-section {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 20px;
  background: white;
}

.description-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.description-text {
  font-size: 14px;
  line-height: 1.6;
  color: #374151;
}

.description-text p {
  margin: 0 0 12px 0;
}

.description-text ol,
.description-text ul {
  margin: 0 0 12px 0;
  padding-left: 20px;
}

.description-text li {
  margin-bottom: 4px;
}

.description-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #6b7280;
}

.meta-item i {
  width: 16px;
  text-align: center;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.tag {
  padding: 2px 8px;
  background: #e0e7ff;
  color: #3730a3;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

/* Attachments */
.attachments-section {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 20px;
  background: white;
}

.attachments-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 12px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
}

.attachment-item:hover {
  border-color: #3b82f6;
  background: #f9fafb;
}

.attachment-icon {
  width: 40px;
  height: 40px;
  background: #f3f4f6;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  font-size: 18px;
}

.attachment-info {
  flex: 1;
  min-width: 0;
}

.attachment-name {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
  margin: 0 0 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.attachment-meta {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

.download-btn {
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

.download-btn:hover {
  border-color: #3b82f6;
  color: #3b82f6;
}

/* Timeline */
.timeline-section {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 20px;
  background: white;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.timeline-actions {
  display: flex;
  gap: 8px;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  background: white;
  color: #6b7280;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn:hover {
  border-color: #9ca3af;
  color: #374151;
}

.filter-btn.active {
  background: #3b82f6;
  border-color: #3b82f6;
  color: white;
}

.timeline-content {
  position: relative;
}

.timeline-content::before {
  content: '';
  position: absolute;
  left: 16px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #e5e7eb;
}

.timeline-item {
  position: relative;
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}

.timeline-item:last-child {
  margin-bottom: 0;
}

.timeline-marker {
  position: relative;
  z-index: 1;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}

.timeline-marker.created {
  background: #dbeafe;
  color: #1d4ed8;
}

.timeline-marker.assigned {
  background: #d1fae5;
  color: #065f46;
}

.timeline-marker.comment {
  background: #fef3c7;
  color: #92400e;
}

.timeline-marker.status_change {
  background: #e0e7ff;
  color: #3730a3;
}

.timeline-marker.priority_change {
  background: #fee2e2;
  color: #dc2626;
}

.timeline-content-item {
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

.activity-user {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #6b7280;
}

.activity-user img {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
}

/* Quick Actions */
.quick-actions-section {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 20px;
  background: white;
}

.quick-actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}

.quick-action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 12px;
  border: 1px solid #e5e7eb;
  background: white;
  color: #6b7280;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: center;
}

.quick-action-btn:hover {
  border-color: #3b82f6;
  color: #3b82f6;
  background: #f9fafb;
}

.quick-action-btn.danger {
  color: #dc2626;
}

.quick-action-btn.danger:hover {
  border-color: #dc2626;
  background: #fef2f2;
}

.quick-action-btn i {
  font-size: 18px;
}

.quick-action-btn span {
  font-size: 12px;
  font-weight: 500;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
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

.loading-state span {
  font-size: 16px;
  color: #6b7280;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  max-width: 500px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

.modal-body {
  padding: 20px 24px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e5e7eb;
}

/* Status Options */
.status-options,
.priority-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-option,
.priority-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.status-option:hover,
.priority-option:hover {
  border-color: #3b82f6;
  background: #f9fafb;
}

.status-option.selected,
.priority-option.selected {
  border-color: #3b82f6;
  background: #dbeafe;
}

.status-label,
.priority-label {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
  min-width: 80px;
}

.status-description,
.priority-description {
  font-size: 12px;
  color: #6b7280;
  flex: 1;
}

.priority-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 4px;
}

.priority-indicator.low {
  background: #f3f4f6;
  color: #6b7280;
}

.priority-indicator.normal {
  background: #dbeafe;
  color: #1d4ed8;
}

.priority-indicator.high {
  background: #fef3c7;
  color: #92400e;
}

.priority-indicator.urgent {
  background: #fee2e2;
  color: #dc2626;
}

/* Assignment Modal */
.assign-search {
  margin-bottom: 16px;
}

.search-input-wrapper {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
  font-size: 16px;
}

.search-input {
  width: 100%;
  padding: 10px 12px 10px 40px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.assignee-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 300px;
  overflow-y: auto;
}

.assignee-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.assignee-option:hover {
  border-color: #3b82f6;
  background: #f9fafb;
}

.assignee-option.selected {
  border-color: #3b82f6;
  background: #dbeafe;
}

.member-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.member-status.available .status-dot {
  background: #10b981;
}

.member-status.busy .status-dot {
  background: #f59e0b;
}

.member-status.away .status-dot {
  background: #6b7280;
}

.member-status.available {
  color: #065f46;
}

.member-status.busy {
  color: #92400e;
}

.member-status.away {
  color: #374151;
}

/* Form Elements */
.cancel-btn,
.save-btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}

.cancel-btn {
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
}

.cancel-btn:hover {
  border-color: #9ca3af;
  background: #f9fafb;
}

.save-btn {
  border: 1px solid #3b82f6;
  background: #3b82f6;
  color: white;
}

.save-btn:hover:not(:disabled) {
  background: #2563eb;
  border-color: #2563eb;
}

.save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .overview-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .quick-actions-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }
  
  .header-content {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .header-actions {
    align-self: stretch;
    justify-content: flex-end;
  }
  
  .timeline-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .timeline-actions {
    align-self: stretch;
    justify-content: flex-end;
  }
  
  .attachments-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-actions-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .panel-content {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .status-priority-content {
    gap: 12px;
  }
  
  .timing-content {
    gap: 8px;
  }
  
  .timing-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .description-meta {
    flex-direction: column;
    gap: 8px;
  }
  
  .quick-actions-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    margin: 10px;
    max-width: none;
  }
  
  .assignee-option {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .member-status {
    align-self: flex-end;
  }
}
</style>



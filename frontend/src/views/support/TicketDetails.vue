<template>
  <div class="ticket-details">
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading ticket...</span>
      </div>
    </div>

    <div v-else-if="ticket" class="row">
      <!-- Main Content -->
      <div class="col-lg-8">
        <!-- Ticket Header -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div>
                <div class="d-flex align-items-center gap-2 mb-2">
                  <h1 class="h4 mb-0">{{ ticket.subject }}</h1>
                  <span class="badge" :class="`bg-${getStatusColor(ticket.status)}`">
                    {{ formatStatus(ticket.status) }}
                  </span>
                  <span class="badge" :class="`bg-${getPriorityColor(ticket.priority)}`">
                    {{ formatPriority(ticket.priority) }}
                  </span>
                </div>
                <div class="text-muted">
                  <span class="fw-bold">{{ formatTicketId(ticket.id) }}</span>
                  <span class="mx-2">•</span>
                  <span>{{ formatCategory(ticket.category) }}</span>
                  <span class="mx-2">•</span>
                  <span>Created {{ formatDate(ticket.createdAt) }}</span>
                </div>
              </div>
              <div class="dropdown">
                <button class="btn btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">
                  <i class="fas fa-cog"></i>
                </button>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item" @click="editTicket"><i class="fas fa-edit me-2"></i>Edit Ticket</a></li>
                  <li><a class="dropdown-item" @click="changeStatus"><i class="fas fa-exchange-alt me-2"></i>Change Status</a></li>
                  <li><a class="dropdown-item" @click="changePriority"><i class="fas fa-exclamation me-2"></i>Change Priority</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><a class="dropdown-item" @click="assignTicket"><i class="fas fa-user me-2"></i>Assign</a></li>
                  <li><a class="dropdown-item" @click="addTags"><i class="fas fa-tags me-2"></i>Add Tags</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><a class="dropdown-item text-danger" @click="deleteTicket"><i class="fas fa-trash me-2"></i>Delete</a></li>
                </ul>
              </div>
            </div>

            <div class="ticket-description">
              <p class="mb-0">{{ ticket.description }}</p>
            </div>

            <!-- Tags -->
            <div v-if="ticket.tags.length > 0" class="mt-3">
              <span v-for="tag in ticket.tags" :key="tag" class="badge bg-light text-dark me-1">
                {{ tag }}
              </span>
            </div>

            <!-- Attachments -->
            <div v-if="ticket.attachments.length > 0" class="mt-3">
              <h6>Attachments</h6>
              <div class="attachments-list">
                <div v-for="attachment in ticket.attachments" :key="attachment.id" 
                     class="attachment-item d-flex align-items-center p-2 border rounded mb-2">
                  <i class="fas fa-file me-2 text-muted"></i>
                  <div class="flex-grow-1">
                    <div class="fw-bold">{{ attachment.originalName }}</div>
                    <small class="text-muted">{{ formatFileSize(attachment.size) }}</small>
                  </div>
                  <button class="btn btn-sm btn-outline-primary" @click="downloadAttachment(attachment)">
                    <i class="fas fa-download"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Messages -->
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <div class="d-flex justify-content-between align-items-center">
              <h5 class="mb-0">Messages</h5>
              <button class="btn btn-primary btn-sm" @click="showReplyForm = !showReplyForm">
                <i class="fas fa-reply me-2"></i>Reply
              </button>
            </div>
          </div>
          <div class="card-body p-0">
            <!-- Reply Form -->
            <div v-if="showReplyForm" class="border-bottom p-3">
              <form @submit.prevent="sendMessage">
                <div class="mb-3">
                  <textarea
                    v-model="messageForm.content"
                    class="form-control"
                    rows="4"
                    placeholder="Type your message..."
                    required
                  ></textarea>
                </div>
                <div class="row">
                  <div class="col-md-6">
                    <input
                      ref="messageFileInput"
                      type="file"
                      class="form-control"
                      multiple
                      @change="handleMessageFileUpload"
                    >
                  </div>
                  <div class="col-md-6">
                    <div class="form-check">
                      <input
                        v-model="messageForm.isInternal"
                        class="form-check-input"
                        type="checkbox"
                        id="internalNote"
                      >
                      <label class="form-check-label" for="internalNote">
                        Internal note (not visible to customer)
                      </label>
                    </div>
                  </div>
                </div>
                <div v-if="messageForm.attachments.length > 0" class="mt-2">
                  <div v-for="(file, index) in messageForm.attachments" :key="index" 
                       class="d-flex justify-content-between align-items-center border rounded p-2 mb-1">
                    <span>{{ file.name }}</span>
                    <button type="button" class="btn btn-sm btn-outline-danger" @click="removeMessageFile(index)">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
                <div class="d-flex justify-content-end gap-2 mt-3">
                  <button type="button" class="btn btn-secondary" @click="showReplyForm = false">
                    Cancel
                  </button>
                  <button type="submit" class="btn btn-primary" :disabled="sendingMessage">
                    <span v-if="sendingMessage" class="spinner-border spinner-border-sm me-2"></span>
                    Send Message
                  </button>
                </div>
              </form>
            </div>

            <!-- Messages List -->
            <div class="messages-list">
              <div v-for="message in messages" :key="message.id" class="message-item border-bottom p-3">
                <div class="d-flex align-items-start">
                  <div class="message-avatar me-3">
                    <div class="avatar-circle" :class="`bg-${getUserTypeColor(message.userType)}`">
                      <i :class="getUserTypeIcon(message.userType)"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <div>
                        <span class="fw-bold">{{ getUserTypeName(message.userType) }}</span>
                        <span v-if="message.isInternal" class="badge bg-warning ms-2">Internal</span>
                      </div>
                      <small class="text-muted">{{ formatDateTime(message.createdAt) }}</small>
                    </div>
                    <div class="message-content">
                      <p class="mb-2">{{ message.content }}</p>
                      <div v-if="message.attachments.length > 0" class="message-attachments">
                        <div v-for="attachment in message.attachments" :key="attachment.id" 
                             class="attachment-item d-inline-flex align-items-center me-3 mb-1">
                          <i class="fas fa-paperclip me-1 text-muted"></i>
                          <a href="#" @click.prevent="downloadAttachment(attachment)" class="text-decoration-none">
                            {{ attachment.originalName }}
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Empty Messages State -->
            <div v-if="messages.length === 0" class="text-center py-4">
              <i class="fas fa-comments fa-2x text-muted mb-2"></i>
              <p class="text-muted">No messages yet. Start the conversation!</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="col-lg-4">
        <!-- Ticket Info -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">Ticket Information</h6>
          </div>
          <div class="card-body">
            <div class="info-item mb-3">
              <label class="form-label text-muted">Status</label>
              <div>
                <span class="badge" :class="`bg-${getStatusColor(ticket.status)}`">
                  {{ formatStatus(ticket.status) }}
                </span>
              </div>
            </div>
            <div class="info-item mb-3">
              <label class="form-label text-muted">Priority</label>
              <div>
                <span class="badge" :class="`bg-${getPriorityColor(ticket.priority)}`">
                  {{ formatPriority(ticket.priority) }}
                </span>
              </div>
            </div>
            <div class="info-item mb-3">
              <label class="form-label text-muted">Category</label>
              <div>{{ formatCategory(ticket.category) }}</div>
            </div>
            <div class="info-item mb-3">
              <label class="form-label text-muted">Assigned To</label>
              <div>
                <span v-if="ticket.assignedTo" class="d-flex align-items-center">
                  <div class="avatar-circle bg-primary me-2">
                    <i class="fas fa-user"></i>
                  </div>
                  Agent Name
                </span>
                <span v-else class="text-muted">Unassigned</span>
              </div>
            </div>
            <div class="info-item mb-3">
              <label class="form-label text-muted">Created</label>
              <div>{{ formatDateTime(ticket.createdAt) }}</div>
            </div>
            <div class="info-item mb-3">
              <label class="form-label text-muted">Last Updated</label>
              <div>{{ formatDateTime(ticket.updatedAt) }}</div>
            </div>
            <div v-if="ticket.resolvedAt" class="info-item">
              <label class="form-label text-muted">Resolved</label>
              <div>{{ formatDateTime(ticket.resolvedAt) }}</div>
            </div>
          </div>
        </div>

        <!-- SLA Information -->
        <div v-if="ticket.sla" class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">SLA Status</h6>
          </div>
          <div class="card-body">
            <div class="sla-item mb-3">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="text-muted">Response Time</span>
                <span :class="ticket.sla.breached ? 'text-danger' : 'text-success'">
                  {{ Math.round(ticket.sla.responseTime) }}h
                </span>
              </div>
              <div class="progress" style="height: 4px;">
                <div
                  class="progress-bar"
                  :class="ticket.sla.breached ? 'bg-danger' : 'bg-success'"
                  :style="{ width: Math.min(100, (ticket.sla.responseTime / 24) * 100) + '%' }"
                ></div>
              </div>
            </div>
            <div class="sla-item">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="text-muted">Resolution Time</span>
                <span :class="ticket.sla.breached ? 'text-danger' : 'text-success'">
                  {{ Math.round(ticket.sla.resolutionTime) }}h
                </span>
              </div>
              <div class="progress" style="height: 4px;">
                <div
                  class="progress-bar"
                  :class="ticket.sla.breached ? 'bg-danger' : 'bg-success'"
                  :style="{ width: Math.min(100, (ticket.sla.resolutionTime / 168) * 100) + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Customer Satisfaction -->
        <div v-if="ticket.satisfaction" class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">Customer Satisfaction</h6>
          </div>
          <div class="card-body">
            <div class="text-center mb-3">
              <div class="satisfaction-rating">
                <span v-for="i in 5" :key="i" class="star" :class="{ active: i <= ticket.satisfaction.rating }">
                  <i class="fas fa-star"></i>
                </span>
              </div>
              <div class="mt-2">
                <span class="h5">{{ ticket.satisfaction.rating }}/5</span>
              </div>
            </div>
            <div v-if="ticket.satisfaction.feedback" class="feedback">
              <p class="text-muted small">{{ ticket.satisfaction.feedback }}</p>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">Quick Actions</h6>
          </div>
          <div class="card-body">
            <div class="d-grid gap-2">
              <button class="btn btn-outline-primary btn-sm" @click="changeStatus">
                <i class="fas fa-exchange-alt me-2"></i>Change Status
              </button>
              <button class="btn btn-outline-warning btn-sm" @click="changePriority">
                <i class="fas fa-exclamation me-2"></i>Change Priority
              </button>
              <button class="btn btn-outline-info btn-sm" @click="assignTicket">
                <i class="fas fa-user me-2"></i>Assign Ticket
              </button>
              <button class="btn btn-outline-secondary btn-sm" @click="addTags">
                <i class="fas fa-tags me-2"></i>Manage Tags
              </button>
              <hr>
              <button class="btn btn-success btn-sm" @click="resolveTicket" v-if="ticket.status !== 'resolved'">
                <i class="fas fa-check me-2"></i>Mark as Resolved
              </button>
              <button class="btn btn-warning btn-sm" @click="reopenTicket" v-if="ticket.status === 'resolved'">
                <i class="fas fa-undo me-2"></i>Reopen Ticket
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="text-center py-5">
      <i class="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
      <h5>Ticket Not Found</h5>
      <p class="text-muted">The requested ticket could not be found or you don't have permission to view it.</p>
      <router-link to="/support/tickets" class="btn btn-primary">
        <i class="fas fa-arrow-left me-2"></i>Back to Tickets
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTickets } from '@/services/ticketService'
import type { Ticket, TicketMessage, CreateMessageRequest } from '@/services/ticketService'
import { useNotificationStore } from '@/stores/notification'

// Composables
const route = useRoute()
const router = useRouter()
const { ticketService, formatTicketId, getStatusColor, getPriorityColor } = useTickets()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(true)
const error = ref(false)
const sendingMessage = ref(false)
const showReplyForm = ref(false)

const ticket = ref<Ticket | null>(null)
const messages = ref<TicketMessage[]>([])

const messageForm = ref<CreateMessageRequest>({
  content: '',
  isInternal: false,
  attachments: []
})

let unsubscribe: (() => void) | null = null

// Methods
const loadTicket = async () => {
  loading.value = true
  error.value = false
  
  try {
    const ticketId = route.params.id as string
    ticket.value = await ticketService.getTicket(ticketId)
    messages.value = await ticketService.getTicketMessages(ticketId)
    
    // Subscribe to real-time updates
    unsubscribe = ticketService.subscribeToTicketUpdates(ticketId, handleTicketUpdate)
  } catch (err) {
    error.value = true
    console.error('Failed to load ticket:', err)
  } finally {
    loading.value = false
  }
}

const handleTicketUpdate = (update: any) => {
  if (update.type === 'ticket_updated' && ticket.value) {
    ticket.value = { ...ticket.value, ...update.data }
  } else if (update.type === 'message_added') {
    messages.value.push(update.data)
  }
}

const sendMessage = async () => {
  if (!ticket.value || !messageForm.value.content.trim()) return
  
  sendingMessage.value = true
  try {
    const newMessage = await ticketService.createMessage(ticket.value.id, messageForm.value)
    messages.value.push(newMessage)
    
    // Reset form
    messageForm.value = {
      content: '',
      isInternal: false,
      attachments: []
    }
    showReplyForm.value = false
    
    notificationStore.success('Message sent successfully')
  } catch (error) {
    notificationStore.error('Failed to send message')
    console.error('Failed to send message:', error)
  } finally {
    sendingMessage.value = false
  }
}

const handleMessageFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    messageForm.value.attachments = Array.from(target.files)
  }
}

const removeMessageFile = (index: number) => {
  messageForm.value.attachments.splice(index, 1)
}

const downloadAttachment = async (attachment: any) => {
  if (!ticket.value) return
  
  try {
    await ticketService.downloadAttachment(ticket.value.id, attachment.id)
  } catch (error) {
    notificationStore.error('Failed to download attachment')
    console.error('Failed to download attachment:', error)
  }
}

const editTicket = () => {
  // Implementation for editing ticket
  console.log('Edit ticket')
}

const changeStatus = () => {
  // Implementation for changing status
  console.log('Change status')
}

const changePriority = () => {
  // Implementation for changing priority
  console.log('Change priority')
}

const assignTicket = () => {
  // Implementation for assigning ticket
  console.log('Assign ticket')
}

const addTags = () => {
  // Implementation for managing tags
  console.log('Manage tags')
}

const resolveTicket = async () => {
  if (!ticket.value) return
  
  try {
    await ticketService.closeTicket(ticket.value.id, 'Issue resolved')
    ticket.value.status = 'resolved'
    notificationStore.success('Ticket marked as resolved')
  } catch (error) {
    notificationStore.error('Failed to resolve ticket')
    console.error('Failed to resolve ticket:', error)
  }
}

const reopenTicket = async () => {
  if (!ticket.value) return
  
  try {
    await ticketService.reopenTicket(ticket.value.id, 'Reopened by customer')
    ticket.value.status = 'open'
    notificationStore.success('Ticket reopened')
  } catch (error) {
    notificationStore.error('Failed to reopen ticket')
    console.error('Failed to reopen ticket:', error)
  }
}

const deleteTicket = async () => {
  if (!ticket.value || !confirm('Are you sure you want to delete this ticket?')) return
  
  try {
    await ticketService.deleteTicket(ticket.value.id)
    notificationStore.success('Ticket deleted successfully')
    router.push('/support/tickets')
  } catch (error) {
    notificationStore.error('Failed to delete ticket')
    console.error('Failed to delete ticket:', error)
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

const formatDateTime = (date: string) => {
  return new Date(date).toLocaleString()
}

const formatFileSize = (bytes: number) => {
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  if (bytes === 0) return '0 Bytes'
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
}

const getUserTypeColor = (userType: string) => {
  const colors = {
    customer: 'primary',
    agent: 'success',
    system: 'secondary'
  }
  return colors[userType as keyof typeof colors] || 'secondary'
}

const getUserTypeIcon = (userType: string) => {
  const icons = {
    customer: 'fas fa-user',
    agent: 'fas fa-headset',
    system: 'fas fa-robot'
  }
  return icons[userType as keyof typeof icons] || 'fas fa-user'
}

const getUserTypeName = (userType: string) => {
  const names = {
    customer: 'Customer',
    agent: 'Support Agent',
    system: 'System'
  }
  return names[userType as keyof typeof names] || 'User'
}

// Lifecycle
onMounted(() => {
  loadTicket()
})

onUnmounted(() => {
  if (unsubscribe) {
    unsubscribe()
  }
})
</script>

<style scoped>
.avatar-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.message-item:last-child {
  border-bottom: none !important;
}

.satisfaction-rating .star {
  color: #ddd;
  font-size: 1.2rem;
  margin: 0 2px;
}

.satisfaction-rating .star.active {
  color: #ffc107;
}

.info-item label {
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.sla-item {
  font-size: 0.875rem;
}
</style>

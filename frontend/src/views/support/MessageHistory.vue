<template>
  <div class="message-history">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Message History</h1>
        <p class="text-muted mb-0">Search and view chat message history</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-primary" @click="showAdvancedSearch = !showAdvancedSearch">
          <i class="fas fa-search me-2"></i>Advanced Search
        </button>
        <button class="btn btn-outline-secondary" @click="exportHistory">
          <i class="fas fa-download me-2"></i>Export
        </button>
      </div>
    </div>

    <!-- Search Filters -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label">Search Messages</label>
            <div class="input-group">
              <span class="input-group-text">
                <i class="fas fa-search"></i>
              </span>
              <input
                v-model="searchQuery"
                type="text"
                class="form-control"
                placeholder="Search in messages..."
                @input="debouncedSearch"
              >
            </div>
          </div>
          <div class="col-md-2">
            <label class="form-label">Date Range</label>
            <select v-model="dateRange" class="form-select" @change="applyFilters">
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Agent</label>
            <select v-model="selectedAgent" class="form-select" @change="applyFilters">
              <option value="">All Agents</option>
              <option v-for="agent in agents" :key="agent.id" :value="agent.id">
                {{ agent.name }}
              </option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Status</label>
            <select v-model="selectedStatus" class="form-select" @change="applyFilters">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Actions</label>
            <button class="btn btn-outline-secondary w-100" @click="clearFilters">
              <i class="fas fa-times me-2"></i>Clear
            </button>
          </div>
        </div>

        <!-- Advanced Search -->
        <div v-if="showAdvancedSearch" class="mt-3 pt-3 border-top">
          <div class="row g-3">
            <div class="col-md-3">
              <label class="form-label">Customer Email</label>
              <input
                v-model="advancedFilters.customerEmail"
                type="email"
                class="form-control"
                placeholder="customer@example.com"
              >
            </div>
            <div class="col-md-3">
              <label class="form-label">Session ID</label>
              <input
                v-model="advancedFilters.sessionId"
                type="text"
                class="form-control"
                placeholder="Session ID"
              >
            </div>
            <div class="col-md-3">
              <label class="form-label">Message Type</label>
              <select v-model="advancedFilters.messageType" class="form-select">
                <option value="">All Types</option>
                <option value="text">Text</option>
                <option value="file">File</option>
                <option value="image">Image</option>
                <option value="system">System</option>
              </select>
            </div>
            <div class="col-md-3">
              <label class="form-label">Sentiment</label>
              <select v-model="advancedFilters.sentiment" class="form-select">
                <option value="">All Sentiments</option>
                <option value="positive">Positive</option>
                <option value="neutral">Neutral</option>
                <option value="negative">Negative</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Custom Date Range -->
        <div v-if="dateRange === 'custom'" class="mt-3 pt-3 border-top">
          <div class="row g-3">
            <div class="col-md-3">
              <label class="form-label">Start Date</label>
              <input
                v-model="customDateRange.start"
                type="date"
                class="form-control"
              >
            </div>
            <div class="col-md-3">
              <label class="form-label">End Date</label>
              <input
                v-model="customDateRange.end"
                type="date"
                class="form-control"
              >
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Search Results Summary -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div class="text-muted">
        Found {{ filteredMessages.length }} messages in {{ uniqueSessions }} sessions
      </div>
      <div class="d-flex gap-2">
        <select v-model="sortBy" class="form-select form-select-sm" style="width: auto;" @change="applySorting">
          <option value="date_desc">Newest First</option>
          <option value="date_asc">Oldest First</option>
          <option value="relevance">Most Relevant</option>
        </select>
        <select v-model="pageSize" class="form-select form-select-sm" style="width: auto;" @change="updatePagination">
          <option value="25">25 per page</option>
          <option value="50">50 per page</option>
          <option value="100">100 per page</option>
        </select>
      </div>
    </div>

    <!-- Message Results -->
    <div class="row">
      <div class="col-md-8">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-0">
            <div v-if="loading" class="text-center p-4">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
            
            <div v-else-if="filteredMessages.length === 0" class="text-center p-4">
              <i class="fas fa-search fa-3x text-muted mb-3"></i>
              <h5 class="text-muted">No messages found</h5>
              <p class="text-muted">Try adjusting your search criteria</p>
            </div>

            <div v-else>
              <div
                v-for="message in paginatedMessages"
                :key="message.id"
                class="message-item border-bottom p-3"
                :class="{ 'bg-light': message.highlighted }"
              >
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div class="d-flex align-items-center">
                    <div class="avatar-sm me-3">
                      <img
                        v-if="message.sender.avatar"
                        :src="message.sender.avatar"
                        :alt="message.sender.name"
                        class="rounded-circle"
                        width="32"
                        height="32"
                      >
                      <div v-else class="avatar-placeholder rounded-circle d-flex align-items-center justify-content-center">
                        {{ message.sender.name.charAt(0) }}
                      </div>
                    </div>
                    <div>
                      <div class="fw-medium">{{ message.sender.name }}</div>
                      <small class="text-muted">
                        {{ message.sender.type === 'agent' ? 'Agent' : 'Customer' }}
                        • Session: {{ message.sessionId }}
                      </small>
                    </div>
                  </div>
                  <div class="text-end">
                    <small class="text-muted">{{ formatDateTime(message.timestamp) }}</small>
                    <div class="mt-1">
                      <span v-if="message.sentiment" class="badge" :class="`bg-${getSentimentColor(message.sentiment)}`">
                        {{ message.sentiment }}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="message-content">
                  <div v-if="message.type === 'text'" class="message-text">
                    <div v-html="highlightSearchTerm(message.content)"></div>
                  </div>
                  <div v-else-if="message.type === 'file'" class="message-file">
                    <div class="d-flex align-items-center">
                      <i class="fas fa-file me-2"></i>
                      <span>{{ message.fileName }}</span>
                      <small class="text-muted ms-2">({{ formatFileSize(message.fileSize) }})</small>
                    </div>
                  </div>
                  <div v-else-if="message.type === 'image'" class="message-image">
                    <img :src="message.imageUrl" alt="Shared image" class="img-thumbnail" style="max-width: 200px;">
                  </div>
                  <div v-else-if="message.type === 'system'" class="message-system">
                    <em class="text-muted">{{ message.content }}</em>
                  </div>
                </div>

                <div class="message-actions mt-2">
                  <button class="btn btn-sm btn-outline-primary me-2" @click="viewSession(message.sessionId)">
                    <i class="fas fa-eye me-1"></i>View Session
                  </button>
                  <button class="btn btn-sm btn-outline-secondary me-2" @click="copyMessage(message)">
                    <i class="fas fa-copy me-1"></i>Copy
                  </button>
                  <button v-if="message.type === 'file'" class="btn btn-sm btn-outline-info" @click="downloadFile(message)">
                    <i class="fas fa-download me-1"></i>Download
                  </button>
                </div>
              </div>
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
      </div>

      <!-- Sidebar -->
      <div class="col-md-4">
        <!-- Search Statistics -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-chart-bar me-2"></i>Search Statistics
            </h6>
          </div>
          <div class="card-body">
            <div class="stat-item mb-3">
              <div class="d-flex justify-content-between">
                <span>Total Messages</span>
                <span class="fw-bold">{{ stats.totalMessages }}</span>
              </div>
            </div>
            <div class="stat-item mb-3">
              <div class="d-flex justify-content-between">
                <span>Unique Sessions</span>
                <span class="fw-bold">{{ stats.uniqueSessions }}</span>
              </div>
            </div>
            <div class="stat-item mb-3">
              <div class="d-flex justify-content-between">
                <span>Date Range</span>
                <span class="fw-bold">{{ stats.dateRange }}</span>
              </div>
            </div>
            <div class="stat-item">
              <div class="d-flex justify-content-between">
                <span>Avg per Session</span>
                <span class="fw-bold">{{ stats.avgMessagesPerSession }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Message Types -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-pie-chart me-2"></i>Message Types
            </h6>
          </div>
          <div class="card-body">
            <div v-for="type in messageTypes" :key="type.name" class="d-flex justify-content-between align-items-center mb-2">
              <div class="d-flex align-items-center">
                <i :class="type.icon" class="me-2"></i>
                <span>{{ type.name }}</span>
              </div>
              <div class="d-flex align-items-center">
                <span class="badge bg-light text-dark me-2">{{ type.count }}</span>
                <div class="progress" style="width: 60px; height: 8px;">
                  <div
                    class="progress-bar bg-primary"
                    :style="{ width: `${type.percentage}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Filters -->
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h6 class="mb-0">
              <i class="fas fa-filter me-2"></i>Quick Filters
            </h6>
          </div>
          <div class="card-body">
            <div class="d-grid gap-2">
              <button class="btn btn-outline-primary btn-sm" @click="applyQuickFilter('today')">
                Today's Messages
              </button>
              <button class="btn btn-outline-success btn-sm" @click="applyQuickFilter('resolved')">
                Resolved Sessions
              </button>
              <button class="btn btn-outline-warning btn-sm" @click="applyQuickFilter('negative')">
                Negative Sentiment
              </button>
              <button class="btn btn-outline-info btn-sm" @click="applyQuickFilter('files')">
                File Attachments
              </button>
              <button class="btn btn-outline-secondary btn-sm" @click="applyQuickFilter('system')">
                System Messages
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'

// Types
interface Message {
  id: string
  sessionId: string
  sender: {
    id: string
    name: string
    type: 'agent' | 'customer'
    avatar?: string
  }
  type: 'text' | 'file' | 'image' | 'system'
  content: string
  timestamp: string
  sentiment?: 'positive' | 'neutral' | 'negative'
  fileName?: string
  fileSize?: number
  imageUrl?: string
  highlighted?: boolean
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
const dateRange = ref('week')
const selectedAgent = ref('')
const selectedStatus = ref('')
const showAdvancedSearch = ref(false)
const sortBy = ref('date_desc')
const pageSize = ref(25)
const currentPage = ref(1)

const customDateRange = ref({
  start: '',
  end: ''
})

const advancedFilters = ref({
  customerEmail: '',
  sessionId: '',
  messageType: '',
  sentiment: ''
})

const agents = ref<Agent[]>([
  { id: '1', name: 'Sarah Johnson' },
  { id: '2', name: 'Mike Chen' },
  { id: '3', name: 'Emily Davis' }
])

const messages = ref<Message[]>([
  {
    id: '1',
    sessionId: 'sess_123',
    sender: {
      id: '1',
      name: 'John Doe',
      type: 'customer'
    },
    type: 'text',
    content: 'Hello, I need help with my account',
    timestamp: '2024-01-20T15:30:00Z',
    sentiment: 'neutral'
  },
  {
    id: '2',
    sessionId: 'sess_123',
    sender: {
      id: '1',
      name: 'Sarah Johnson',
      type: 'agent'
    },
    type: 'text',
    content: 'Hi John! I\'d be happy to help you with your account. What specific issue are you experiencing?',
    timestamp: '2024-01-20T15:31:00Z',
    sentiment: 'positive'
  }
])

const stats = ref({
  totalMessages: 1247,
  uniqueSessions: 156,
  dateRange: '7 days',
  avgMessagesPerSession: 8.0
})

const messageTypes = ref([
  { name: 'Text', icon: 'fas fa-comment', count: 1156, percentage: 93 },
  { name: 'Files', icon: 'fas fa-file', count: 67, percentage: 5 },
  { name: 'Images', icon: 'fas fa-image', count: 18, percentage: 1 },
  { name: 'System', icon: 'fas fa-cog', count: 6, percentage: 1 }
])

// Computed
const filteredMessages = computed(() => {
  let filtered = messages.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(message =>
      message.content.toLowerCase().includes(query) ||
      message.sender.name.toLowerCase().includes(query)
    )
  }

  if (selectedAgent.value) {
    filtered = filtered.filter(message =>
      message.sender.id === selectedAgent.value && message.sender.type === 'agent'
    )
  }

  if (advancedFilters.value.customerEmail) {
    // Filter by customer email logic
  }

  if (advancedFilters.value.messageType) {
    filtered = filtered.filter(message => message.type === advancedFilters.value.messageType)
  }

  if (advancedFilters.value.sentiment) {
    filtered = filtered.filter(message => message.sentiment === advancedFilters.value.sentiment)
  }

  return filtered
})

const paginatedMessages = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredMessages.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredMessages.value.length / pageSize.value)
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

const uniqueSessions = computed(() => {
  const sessions = new Set(filteredMessages.value.map(m => m.sessionId))
  return sessions.size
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
  // Apply filtering logic
}

const clearFilters = () => {
  searchQuery.value = ''
  dateRange.value = 'week'
  selectedAgent.value = ''
  selectedStatus.value = ''
  advancedFilters.value = {
    customerEmail: '',
    sessionId: '',
    messageType: '',
    sentiment: ''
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

const applyQuickFilter = (filter: string) => {
  switch (filter) {
    case 'today':
      dateRange.value = 'today'
      break
    case 'resolved':
      selectedStatus.value = 'resolved'
      break
    case 'negative':
      advancedFilters.value.sentiment = 'negative'
      break
    case 'files':
      advancedFilters.value.messageType = 'file'
      break
    case 'system':
      advancedFilters.value.messageType = 'system'
      break
  }
  applyFilters()
}

const viewSession = (sessionId: string) => {
  router.push(`/support/chat/${sessionId}`)
}

const copyMessage = (message: Message) => {
  navigator.clipboard.writeText(message.content)
  notificationStore.success('Message copied to clipboard')
}

const downloadFile = (message: Message) => {
  notificationStore.info('Downloading file...')
}

const exportHistory = () => {
  notificationStore.info('Exporting message history...')
}

// Utility methods
const formatDateTime = (date: string): string => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatFileSize = (bytes: number): string => {
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  if (bytes === 0) return '0 Bytes'
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
}

const getSentimentColor = (sentiment: string): string => {
  const colors: Record<string, string> = {
    positive: 'success',
    neutral: 'secondary',
    negative: 'danger'
  }
  return colors[sentiment] || 'secondary'
}

const highlightSearchTerm = (text: string): string => {
  if (!searchQuery.value) return text
  const regex = new RegExp(`(${searchQuery.value})`, 'gi')
  return text.replace(regex, '<mark>$1</mark>')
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

.message-item {
  transition: background-color 0.2s ease;
}

.message-item:hover {
  background-color: #f8f9fa !important;
}

.message-content {
  margin-left: 47px;
}

.message-text {
  padding: 0.75rem;
  background-color: #f8f9fa;
  border-radius: 0.5rem;
  border-left: 3px solid #007bff;
}

.message-file,
.message-image {
  padding: 0.5rem;
  background-color: #e9ecef;
  border-radius: 0.5rem;
}

.message-system {
  padding: 0.5rem;
  background-color: #fff3cd;
  border-radius: 0.5rem;
  border-left: 3px solid #ffc107;
}

.message-actions {
  margin-left: 47px;
}

.stat-item {
  padding: 0.5rem 0;
  border-bottom: 1px solid #f8f9fa;
}

.stat-item:last-child {
  border-bottom: none;
}

mark {
  background-color: #fff3cd;
  padding: 0.1rem 0.2rem;
  border-radius: 0.2rem;
}
</style>



<template>
  <div class="advanced-ticket-search">
    <div class="search-header">
      <div class="header-content">
        <div class="header-info">
          <h3 class="search-title">
            <i class="fas fa-search"></i>
            Advanced Ticket Search
          </h3>
          <p class="search-subtitle">Find tickets with powerful filters and search criteria</p>
        </div>
        <div class="header-actions">
          <button class="action-btn" @click="toggleSavedSearches">
            <i class="fas fa-bookmark"></i>
            Saved Searches
          </button>
          <button class="action-btn" @click="exportResults" :disabled="!hasResults">
            <i class="fas fa-download"></i>
            Export
          </button>
          <button class="action-btn primary" @click="saveCurrentSearch" :disabled="!hasActiveFilters">
            <i class="fas fa-save"></i>
            Save Search
          </button>
        </div>
      </div>
    </div>

    <div class="search-content">
      <!-- Quick Search Bar -->
      <div class="quick-search-section">
        <div class="search-input-group">
          <div class="search-input-wrapper">
            <i class="fas fa-search search-icon"></i>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search tickets by ID, title, customer, or description..."
              class="search-input"
              @keyup.enter="performSearch"
            />
            <button 
              v-if="searchQuery" 
              @click="clearSearch" 
              class="clear-btn"
            >
              <i class="fas fa-times"></i>
            </button>
          </div>
          <button @click="performSearch" class="search-btn" :disabled="loading">
            <i class="fas fa-search" :class="{ 'fa-spin': loading }"></i>
            Search
          </button>
        </div>

        <!-- Quick Filters -->
        <div class="quick-filters">
          <button 
            v-for="filter in quickFilters" 
            :key="filter.key"
            @click="applyQuickFilter(filter)"
            class="quick-filter-btn"
            :class="{ active: activeQuickFilter === filter.key }"
          >
            <i :class="filter.icon"></i>
            <span>{{ filter.label }}</span>
            <span class="filter-count">{{ filter.count }}</span>
          </button>
        </div>
      </div>

      <!-- Advanced Filters -->
      <div class="advanced-filters" :class="{ expanded: showAdvancedFilters }">
        <div class="filters-header">
          <button @click="toggleAdvancedFilters" class="toggle-btn">
            <i class="fas" :class="showAdvancedFilters ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
            Advanced Filters
          </button>
          <button @click="clearAllFilters" class="clear-filters-btn" v-if="hasActiveFilters">
            <i class="fas fa-times"></i>
            Clear All
          </button>
        </div>

        <div v-if="showAdvancedFilters" class="filters-content">
          <div class="filters-grid">
            <!-- Status Filter -->
            <div class="filter-group">
              <label class="filter-label">Status</label>
              <div class="checkbox-group">
                <label 
                  v-for="status in statusOptions" 
                  :key="status.value"
                  class="checkbox-item"
                >
                  <input 
                    type="checkbox" 
                    :value="status.value" 
                    v-model="filters.status"
                    @change="onFilterChange"
                  />
                  <span class="checkbox-label">
                    <span class="status-indicator" :class="status.value"></span>
                    {{ status.label }}
                  </span>
                </label>
              </div>
            </div>

            <!-- Priority Filter -->
            <div class="filter-group">
              <label class="filter-label">Priority</label>
              <div class="checkbox-group">
                <label 
                  v-for="priority in priorityOptions" 
                  :key="priority.value"
                  class="checkbox-item"
                >
                  <input 
                    type="checkbox" 
                    :value="priority.value" 
                    v-model="filters.priority"
                    @change="onFilterChange"
                  />
                  <span class="checkbox-label">
                    <i :class="priority.icon" :style="{ color: priority.color }"></i>
                    {{ priority.label }}
                  </span>
                </label>
              </div>
            </div>

            <!-- Assignee Filter -->
            <div class="filter-group">
              <label class="filter-label">Assignee</label>
              <select v-model="filters.assignee" @change="onFilterChange" class="filter-select">
                <option value="">All Assignees</option>
                <option value="unassigned">Unassigned</option>
                <option value="me">Assigned to Me</option>
                <option 
                  v-for="agent in supportAgents" 
                  :key="agent.id"
                  :value="agent.id"
                >
                  {{ agent.name }}
                </option>
              </select>
            </div>

            <!-- Customer Filter -->
            <div class="filter-group">
              <label class="filter-label">Customer</label>
              <div class="search-select-wrapper">
                <input
                  v-model="customerSearch"
                  type="text"
                  placeholder="Search customers..."
                  class="filter-input"
                  @input="searchCustomers"
                />
                <div v-if="customerSuggestions.length" class="suggestions-dropdown">
                  <div 
                    v-for="customer in customerSuggestions" 
                    :key="customer.id"
                    @click="selectCustomer(customer)"
                    class="suggestion-item"
                  >
                    <div class="customer-info">
                      <span class="customer-name">{{ customer.name }}</span>
                      <span class="customer-email">{{ customer.email }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Date Range Filter -->
            <div class="filter-group">
              <label class="filter-label">Date Range</label>
              <div class="date-range-group">
                <select v-model="filters.dateRange" @change="onDateRangeChange" class="filter-select">
                  <option value="">All Time</option>
                  <option value="today">Today</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="quarter">This Quarter</option>
                  <option value="custom">Custom Range</option>
                </select>
                <div v-if="filters.dateRange === 'custom'" class="custom-date-range">
                  <input 
                    v-model="filters.startDate" 
                    type="date" 
                    class="date-input"
                    @change="onFilterChange"
                  />
                  <span class="date-separator">to</span>
                  <input 
                    v-model="filters.endDate" 
                    type="date" 
                    class="date-input"
                    @change="onFilterChange"
                  />
                </div>
              </div>
            </div>

            <!-- Category Filter -->
            <div class="filter-group">
              <label class="filter-label">Category</label>
              <select v-model="filters.category" @change="onFilterChange" class="filter-select">
                <option value="">All Categories</option>
                <option 
                  v-for="category in categoryOptions" 
                  :key="category.value"
                  :value="category.value"
                >
                  {{ category.label }}
                </option>
              </select>
            </div>

            <!-- Tags Filter -->
            <div class="filter-group">
              <label class="filter-label">Tags</label>
              <div class="tags-input-wrapper">
                <div class="selected-tags">
                  <span 
                    v-for="tag in filters.tags" 
                    :key="tag"
                    class="selected-tag"
                  >
                    {{ tag }}
                    <button @click="removeTag(tag)" class="remove-tag-btn">
                      <i class="fas fa-times"></i>
                    </button>
                  </span>
                </div>
                <input
                  v-model="tagInput"
                  type="text"
                  placeholder="Add tags..."
                  class="tag-input"
                  @keyup.enter="addTag"
                  @input="searchTags"
                />
                <div v-if="tagSuggestions.length" class="tag-suggestions">
                  <div 
                    v-for="tag in tagSuggestions" 
                    :key="tag"
                    @click="addTagFromSuggestion(tag)"
                    class="tag-suggestion"
                  >
                    {{ tag }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Source Filter -->
            <div class="filter-group">
              <label class="filter-label">Source</label>
              <div class="checkbox-group">
                <label 
                  v-for="source in sourceOptions" 
                  :key="source.value"
                  class="checkbox-item"
                >
                  <input 
                    type="checkbox" 
                    :value="source.value" 
                    v-model="filters.source"
                    @change="onFilterChange"
                  />
                  <span class="checkbox-label">
                    <i :class="source.icon"></i>
                    {{ source.label }}
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Active Filters Display -->
      <div v-if="hasActiveFilters" class="active-filters">
        <div class="active-filters-header">
          <span class="filters-count">{{ activeFiltersCount }} active filters</span>
          <button @click="clearAllFilters" class="clear-all-btn">
            <i class="fas fa-times"></i>
            Clear All
          </button>
        </div>
        <div class="active-filters-list">
          <div 
            v-for="filter in activeFiltersList" 
            :key="filter.key"
            class="active-filter-item"
          >
            <span class="filter-type">{{ filter.type }}:</span>
            <span class="filter-value">{{ filter.value }}</span>
            <button @click="removeFilter(filter.key)" class="remove-filter-btn">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Search Results -->
      <div class="search-results">
        <div class="results-header">
          <div class="results-info">
            <span class="results-count">
              {{ loading ? 'Searching...' : `${searchResults.length} tickets found` }}
            </span>
            <span v-if="searchTime" class="search-time">({{ searchTime }}ms)</span>
          </div>
          <div class="results-actions">
            <select v-model="sortBy" @change="sortResults" class="sort-select">
              <option value="created_desc">Newest First</option>
              <option value="created_asc">Oldest First</option>
              <option value="updated_desc">Recently Updated</option>
              <option value="priority_desc">Priority (High to Low)</option>
              <option value="status_asc">Status</option>
            </select>
            <button @click="toggleViewMode" class="view-toggle-btn">
              <i :class="viewMode === 'list' ? 'fas fa-th' : 'fas fa-list'"></i>
            </button>
          </div>
        </div>

        <!-- Results List -->
        <div class="results-content" :class="viewMode">
          <div v-if="loading" class="loading-state">
            <div class="loading-spinner"></div>
            <span>Searching tickets...</span>
          </div>

          <div v-else-if="!searchResults.length && hasSearched" class="empty-state">
            <div class="empty-icon">
              <i class="fas fa-search"></i>
            </div>
            <h4>No tickets found</h4>
            <p>Try adjusting your search criteria or filters</p>
            <button @click="clearAllFilters" class="clear-filters-btn">
              Clear Filters
            </button>
          </div>

          <div v-else-if="!hasSearched" class="initial-state">
            <div class="initial-icon">
              <i class="fas fa-ticket-alt"></i>
            </div>
            <h4>Search for tickets</h4>
            <p>Use the search bar and filters above to find specific tickets</p>
          </div>

          <div v-else class="results-list">
            <div 
              v-for="ticket in paginatedResults" 
              :key="ticket.id"
              class="ticket-item"
              @click="openTicket(ticket)"
            >
              <div class="ticket-header">
                <div class="ticket-id">#{{ ticket.id }}</div>
                <div class="ticket-status">
                  <span class="status-badge" :class="ticket.status">{{ ticket.status }}</span>
                </div>
                <div class="ticket-priority">
                  <i :class="getPriorityIcon(ticket.priority)" :style="{ color: getPriorityColor(ticket.priority) }"></i>
                </div>
              </div>
              
              <div class="ticket-content">
                <h4 class="ticket-title">{{ ticket.title }}</h4>
                <p class="ticket-description">{{ ticket.description }}</p>
                
                <div class="ticket-meta">
                  <div class="meta-item">
                    <i class="fas fa-user"></i>
                    <span>{{ ticket.customer.name }}</span>
                  </div>
                  <div class="meta-item">
                    <i class="fas fa-clock"></i>
                    <span>{{ formatDate(ticket.createdAt) }}</span>
                  </div>
                  <div v-if="ticket.assignee" class="meta-item">
                    <i class="fas fa-user-tie"></i>
                    <span>{{ ticket.assignee.name }}</span>
                  </div>
                  <div class="meta-item">
                    <i class="fas fa-tag"></i>
                    <span>{{ ticket.category }}</span>
                  </div>
                </div>
                
                <div v-if="ticket.tags.length" class="ticket-tags">
                  <span 
                    v-for="tag in ticket.tags" 
                    :key="tag"
                    class="ticket-tag"
                  >
                    {{ tag }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="searchResults.length > itemsPerPage" class="pagination">
          <button 
            @click="previousPage" 
            :disabled="currentPage === 1"
            class="pagination-btn"
          >
            <i class="fas fa-chevron-left"></i>
            Previous
          </button>
          
          <div class="pagination-info">
            <span>Page {{ currentPage }} of {{ totalPages }}</span>
            <span class="items-info">
              Showing {{ startItem }}-{{ endItem }} of {{ searchResults.length }}
            </span>
          </div>
          
          <button 
            @click="nextPage" 
            :disabled="currentPage === totalPages"
            class="pagination-btn"
          >
            Next
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Saved Searches Modal -->
    <div v-if="showSavedSearches" class="modal-overlay" @click="closeSavedSearches">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Saved Searches</h3>
          <button @click="closeSavedSearches" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div v-if="!savedSearches.length" class="empty-saved-searches">
            <i class="fas fa-bookmark"></i>
            <p>No saved searches yet</p>
          </div>
          
          <div v-else class="saved-searches-list">
            <div 
              v-for="search in savedSearches" 
              :key="search.id"
              class="saved-search-item"
            >
              <div class="search-info">
                <h4>{{ search.name }}</h4>
                <p>{{ search.description }}</p>
                <span class="search-date">Saved {{ formatDate(search.createdAt) }}</span>
              </div>
              
              <div class="search-actions">
                <button @click="loadSavedSearch(search)" class="load-btn">
                  <i class="fas fa-play"></i>
                  Load
                </button>
                <button @click="deleteSavedSearch(search.id)" class="delete-btn">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Save Search Modal -->
    <div v-if="showSaveSearchModal" class="modal-overlay" @click="closeSaveSearchModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Save Search</h3>
          <button @click="closeSaveSearchModal" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label for="searchName">Search Name</label>
            <input 
              id="searchName"
              v-model="saveSearchForm.name" 
              type="text" 
              placeholder="Enter a name for this search"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label for="searchDescription">Description (Optional)</label>
            <textarea 
              id="searchDescription"
              v-model="saveSearchForm.description" 
              placeholder="Describe what this search is for"
              class="form-textarea"
              rows="3"
            ></textarea>
          </div>
        </div>
        
        <div class="modal-footer">
          <button @click="closeSaveSearchModal" class="cancel-btn">
            Cancel
          </button>
          <button @click="confirmSaveSearch" class="save-btn" :disabled="!saveSearchForm.name">
            <i class="fas fa-save"></i>
            Save Search
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'
import { debounce } from 'lodash-es'

const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const searchQuery = ref('')
const showAdvancedFilters = ref(false)
const showSavedSearches = ref(false)
const showSaveSearchModal = ref(false)
const hasSearched = ref(false)
const searchTime = ref(null)
const activeQuickFilter = ref('')
const viewMode = ref('list')
const sortBy = ref('created_desc')
const currentPage = ref(1)
const itemsPerPage = ref(20)

// Customer search
const customerSearch = ref('')
const customerSuggestions = ref([])

// Tags
const tagInput = ref('')
const tagSuggestions = ref([])

// Save search form
const saveSearchForm = ref({
  name: '',
  description: ''
})

// Filters
const filters = ref({
  status: [],
  priority: [],
  assignee: '',
  customer: null,
  dateRange: '',
  startDate: '',
  endDate: '',
  category: '',
  tags: [],
  source: []
})

// Mock data
const quickFilters = ref([
  { key: 'my-tickets', label: 'My Tickets', icon: 'fas fa-user', count: 12 },
  { key: 'urgent', label: 'Urgent', icon: 'fas fa-exclamation-triangle', count: 5 },
  { key: 'unassigned', label: 'Unassigned', icon: 'fas fa-user-slash', count: 8 },
  { key: 'overdue', label: 'Overdue', icon: 'fas fa-clock', count: 3 },
  { key: 'escalated', label: 'Escalated', icon: 'fas fa-arrow-up', count: 2 }
])

const statusOptions = ref([
  { value: 'new', label: 'New' },
  { value: 'open', label: 'Open' },
  { value: 'pending', label: 'Pending' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' }
])

const priorityOptions = ref([
  { value: 'urgent', label: 'Urgent', icon: 'fas fa-exclamation-triangle', color: '#ef4444' },
  { value: 'high', label: 'High', icon: 'fas fa-arrow-up', color: '#f59e0b' },
  { value: 'normal', label: 'Normal', icon: 'fas fa-minus', color: '#3b82f6' },
  { value: 'low', label: 'Low', icon: 'fas fa-arrow-down', color: '#6b7280' }
])

const categoryOptions = ref([
  { value: 'technical', label: 'Technical Support' },
  { value: 'billing', label: 'Billing & Payments' },
  { value: 'account', label: 'Account Management' },
  { value: 'feature', label: 'Feature Request' },
  { value: 'bug', label: 'Bug Report' },
  { value: 'general', label: 'General Inquiry' }
])

const sourceOptions = ref([
  { value: 'email', label: 'Email', icon: 'fas fa-envelope' },
  { value: 'chat', label: 'Live Chat', icon: 'fas fa-comments' },
  { value: 'phone', label: 'Phone', icon: 'fas fa-phone' },
  { value: 'portal', label: 'Customer Portal', icon: 'fas fa-globe' },
  { value: 'api', label: 'API', icon: 'fas fa-code' }
])

const supportAgents = ref([
  { id: 'agent-1', name: 'Alex Chen' },
  { id: 'agent-2', name: 'Sarah Wilson' },
  { id: 'agent-3', name: 'David Kim' },
  { id: 'agent-4', name: 'Emma Rodriguez' }
])

const searchResults = ref([])
const savedSearches = ref([])

// Mock search results
const mockTickets = [
  {
    id: 'TKT-001',
    title: 'Campaign not delivering ads',
    description: 'Customer reports that their campaign has stopped delivering ads since yesterday.',
    status: 'open',
    priority: 'high',
    category: 'technical',
    customer: { id: 'cust-1', name: 'John Smith', email: 'john@example.com' },
    assignee: { id: 'agent-1', name: 'Alex Chen' },
    createdAt: new Date('2024-01-15T10:30:00Z'),
    updatedAt: new Date('2024-01-15T14:20:00Z'),
    tags: ['campaign', 'delivery', 'urgent'],
    source: 'email'
  },
  {
    id: 'TKT-002',
    title: 'Billing discrepancy in invoice',
    description: 'Customer questioning charges on their latest invoice.',
    status: 'pending',
    priority: 'normal',
    category: 'billing',
    customer: { id: 'cust-2', name: 'Jane Doe', email: 'jane@example.com' },
    assignee: { id: 'agent-2', name: 'Sarah Wilson' },
    createdAt: new Date('2024-01-14T16:45:00Z'),
    updatedAt: new Date('2024-01-15T09:15:00Z'),
    tags: ['billing', 'invoice'],
    source: 'chat'
  }
]

// Computed properties
const hasActiveFilters = computed(() => {
  return searchQuery.value ||
    filters.value.status.length > 0 ||
    filters.value.priority.length > 0 ||
    filters.value.assignee ||
    filters.value.customer ||
    filters.value.dateRange ||
    filters.value.category ||
    filters.value.tags.length > 0 ||
    filters.value.source.length > 0
})

const activeFiltersCount = computed(() => {
  let count = 0
  if (searchQuery.value) count++
  if (filters.value.status.length > 0) count++
  if (filters.value.priority.length > 0) count++
  if (filters.value.assignee) count++
  if (filters.value.customer) count++
  if (filters.value.dateRange) count++
  if (filters.value.category) count++
  if (filters.value.tags.length > 0) count++
  if (filters.value.source.length > 0) count++
  return count
})

const activeFiltersList = computed(() => {
  const list = []
  
  if (searchQuery.value) {
    list.push({ key: 'search', type: 'Search', value: searchQuery.value })
  }
  
  if (filters.value.status.length > 0) {
    list.push({ key: 'status', type: 'Status', value: filters.value.status.join(', ') })
  }
  
  if (filters.value.priority.length > 0) {
    list.push({ key: 'priority', type: 'Priority', value: filters.value.priority.join(', ') })
  }
  
  if (filters.value.assignee) {
    const agent = supportAgents.value.find(a => a.id === filters.value.assignee)
    list.push({ key: 'assignee', type: 'Assignee', value: agent?.name || filters.value.assignee })
  }
  
  if (filters.value.customer) {
    list.push({ key: 'customer', type: 'Customer', value: filters.value.customer.name })
  }
  
  if (filters.value.dateRange) {
    list.push({ key: 'dateRange', type: 'Date Range', value: filters.value.dateRange })
  }
  
  if (filters.value.category) {
    const category = categoryOptions.value.find(c => c.value === filters.value.category)
    list.push({ key: 'category', type: 'Category', value: category?.label || filters.value.category })
  }
  
  if (filters.value.tags.length > 0) {
    list.push({ key: 'tags', type: 'Tags', value: filters.value.tags.join(', ') })
  }
  
  if (filters.value.source.length > 0) {
    list.push({ key: 'source', type: 'Source', value: filters.value.source.join(', ') })
  }
  
  return list
})

const hasResults = computed(() => searchResults.value.length > 0)

const totalPages = computed(() => Math.ceil(searchResults.value.length / itemsPerPage.value))

const startItem = computed(() => (currentPage.value - 1) * itemsPerPage.value + 1)

const endItem = computed(() => Math.min(currentPage.value * itemsPerPage.value, searchResults.value.length))

const paginatedResults = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return searchResults.value.slice(start, end)
})

// Methods
const performSearch = async () => {
  loading.value = true
  hasSearched.value = true
  const startTime = Date.now()
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Apply filters to mock data
    let results = [...mockTickets]
    
    // Apply search query
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      results = results.filter(ticket => 
        ticket.id.toLowerCase().includes(query) ||
        ticket.title.toLowerCase().includes(query) ||
        ticket.description.toLowerCase().includes(query) ||
        ticket.customer.name.toLowerCase().includes(query) ||
        ticket.customer.email.toLowerCase().includes(query)
      )
    }
    
    // Apply status filter
    if (filters.value.status.length > 0) {
      results = results.filter(ticket => filters.value.status.includes(ticket.status))
    }
    
    // Apply priority filter
    if (filters.value.priority.length > 0) {
      results = results.filter(ticket => filters.value.priority.includes(ticket.priority))
    }
    
    // Apply assignee filter
    if (filters.value.assignee) {
      if (filters.value.assignee === 'unassigned') {
        results = results.filter(ticket => !ticket.assignee)
      } else if (filters.value.assignee === 'me') {
        // Simulate current user
        results = results.filter(ticket => ticket.assignee?.id === 'agent-1')
      } else {
        results = results.filter(ticket => ticket.assignee?.id === filters.value.assignee)
      }
    }
    
    // Apply customer filter
    if (filters.value.customer) {
      results = results.filter(ticket => ticket.customer.id === filters.value.customer.id)
    }
    
    // Apply category filter
    if (filters.value.category) {
      results = results.filter(ticket => ticket.category === filters.value.category)
    }
    
    // Apply tags filter
    if (filters.value.tags.length > 0) {
      results = results.filter(ticket => 
        filters.value.tags.some(tag => ticket.tags.includes(tag))
      )
    }
    
    // Apply source filter
    if (filters.value.source.length > 0) {
      results = results.filter(ticket => filters.value.source.includes(ticket.source))
    }
    
    searchResults.value = results
    searchTime.value = Date.now() - startTime
    currentPage.value = 1
    
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Search Failed',
      message: 'Unable to search tickets. Please try again.'
    })
  } finally {
    loading.value = false
  }
}

const clearSearch = () => {
  searchQuery.value = ''
  performSearch()
}

const applyQuickFilter = (filter) => {
  // Clear existing filters
  clearAllFilters()
  
  activeQuickFilter.value = filter.key
  
  switch (filter.key) {
    case 'my-tickets':
      filters.value.assignee = 'me'
      break
    case 'urgent':
      filters.value.priority = ['urgent']
      break
    case 'unassigned':
      filters.value.assignee = 'unassigned'
      break
    case 'overdue':
      // This would need additional logic for overdue tickets
      break
    case 'escalated':
      filters.value.tags = ['escalated']
      break
  }
  
  performSearch()
}

const toggleAdvancedFilters = () => {
  showAdvancedFilters.value = !showAdvancedFilters.value
}

const onFilterChange = () => {
  if (hasSearched.value) {
    performSearch()
  }
}

const onDateRangeChange = () => {
  if (filters.value.dateRange !== 'custom') {
    filters.value.startDate = ''
    filters.value.endDate = ''
  }
  onFilterChange()
}

const clearAllFilters = () => {
  searchQuery.value = ''
  filters.value = {
    status: [],
    priority: [],
    assignee: '',
    customer: null,
    dateRange: '',
    startDate: '',
    endDate: '',
    category: '',
    tags: [],
    source: []
  }
  activeQuickFilter.value = ''
  customerSearch.value = ''
  tagInput.value = ''
  
  if (hasSearched.value) {
    performSearch()
  }
}

const removeFilter = (filterKey) => {
  switch (filterKey) {
    case 'search':
      searchQuery.value = ''
      break
    case 'status':
      filters.value.status = []
      break
    case 'priority':
      filters.value.priority = []
      break
    case 'assignee':
      filters.value.assignee = ''
      break
    case 'customer':
      filters.value.customer = null
      customerSearch.value = ''
      break
    case 'dateRange':
      filters.value.dateRange = ''
      filters.value.startDate = ''
      filters.value.endDate = ''
      break
    case 'category':
      filters.value.category = ''
      break
    case 'tags':
      filters.value.tags = []
      tagInput.value = ''
      break
    case 'source':
      filters.value.source = []
      break
  }
  
  activeQuickFilter.value = ''
  performSearch()
}

// Customer search methods
const searchCustomers = debounce(async () => {
  if (customerSearch.value.length < 2) {
    customerSuggestions.value = []
    return
  }
  
  // Simulate API call
  const mockCustomers = [
    { id: 'cust-1', name: 'John Smith', email: 'john@example.com' },
    { id: 'cust-2', name: 'Jane Doe', email: 'jane@example.com' },
    { id: 'cust-3', name: 'Bob Johnson', email: 'bob@example.com' }
  ]
  
  customerSuggestions.value = mockCustomers.filter(customer => 
    customer.name.toLowerCase().includes(customerSearch.value.toLowerCase()) ||
    customer.email.toLowerCase().includes(customerSearch.value.toLowerCase())
  )
}, 300)

const selectCustomer = (customer) => {
  filters.value.customer = customer
  customerSearch.value = customer.name
  customerSuggestions.value = []
  onFilterChange()
}

// Tag methods
const addTag = () => {
  const tag = tagInput.value.trim()
  if (tag && !filters.value.tags.includes(tag)) {
    filters.value.tags.push(tag)
    tagInput.value = ''
    onFilterChange()
  }
}

const addTagFromSuggestion = (tag) => {
  if (!filters.value.tags.includes(tag)) {
    filters.value.tags.push(tag)
    tagInput.value = ''
    tagSuggestions.value = []
    onFilterChange()
  }
}

const removeTag = (tag) => {
  const index = filters.value.tags.indexOf(tag)
  if (index > -1) {
    filters.value.tags.splice(index, 1)
    onFilterChange()
  }
}

const searchTags = debounce(() => {
  if (tagInput.value.length < 1) {
    tagSuggestions.value = []
    return
  }
  
  const mockTags = ['urgent', 'billing', 'technical', 'campaign', 'delivery', 'invoice', 'escalated', 'bug', 'feature']
  
  tagSuggestions.value = mockTags.filter(tag => 
    tag.toLowerCase().includes(tagInput.value.toLowerCase()) &&
    !filters.value.tags.includes(tag)
  )
}, 200)

// Results methods
const sortResults = () => {
  const [field, direction] = sortBy.value.split('_')
  
  searchResults.value.sort((a, b) => {
    let aValue, bValue
    
    switch (field) {
      case 'created':
        aValue = new Date(a.createdAt)
        bValue = new Date(b.createdAt)
        break
      case 'updated':
        aValue = new Date(a.updatedAt)
        bValue = new Date(b.updatedAt)
        break
      case 'priority':
        const priorityOrder = { urgent: 4, high: 3, normal: 2, low: 1 }
        aValue = priorityOrder[a.priority] || 0
        bValue = priorityOrder[b.priority] || 0
        break
      case 'status':
        aValue = a.status
        bValue = b.status
        break
      default:
        return 0
    }
    
    if (direction === 'asc') {
      return aValue > bValue ? 1 : -1
    } else {
      return aValue < bValue ? 1 : -1
    }
  })
}

const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'list' ? 'grid' : 'list'
}

const openTicket = (ticket) => {
  router.push(`/dashboard/tech-support/tickets/${ticket.id}`)
}

const getPriorityIcon = (priority) => {
  const option = priorityOptions.value.find(p => p.value === priority)
  return option?.icon || 'fas fa-minus'
}

const getPriorityColor = (priority) => {
  const option = priorityOptions.value.find(p => p.value === priority)
  return option?.color || '#6b7280'
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Pagination methods
const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

// Saved searches methods
const toggleSavedSearches = () => {
  showSavedSearches.value = !showSavedSearches.value
}

const closeSavedSearches = () => {
  showSavedSearches.value = false
}

const saveCurrentSearch = () => {
  showSaveSearchModal.value = true
}

const closeSaveSearchModal = () => {
  showSaveSearchModal.value = false
  saveSearchForm.value = { name: '', description: '' }
}

const confirmSaveSearch = () => {
  const search = {
    id: Date.now().toString(),
    name: saveSearchForm.value.name,
    description: saveSearchForm.value.description,
    query: searchQuery.value,
    filters: { ...filters.value },
    createdAt: new Date()
  }
  
  savedSearches.value.push(search)
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Search Saved',
    message: `Search "${search.name}" has been saved`
  })
  
  closeSaveSearchModal()
}

const loadSavedSearch = (search) => {
  searchQuery.value = search.query
  filters.value = { ...search.filters }
  
  performSearch()
  closeSavedSearches()
  
  notificationStore.addNotification({
    type: 'info',
    title: 'Search Loaded',
    message: `Loaded search "${search.name}"`
  })
}

const deleteSavedSearch = (searchId) => {
  const index = savedSearches.value.findIndex(s => s.id === searchId)
  if (index > -1) {
    savedSearches.value.splice(index, 1)
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Search Deleted',
      message: 'Saved search has been deleted'
    })
  }
}

const exportResults = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Export Started',
    message: 'Search results are being exported and will be downloaded shortly'
  })
}

// Lifecycle
onMounted(() => {
  // Load saved searches from localStorage or API
  const saved = localStorage.getItem('savedTicketSearches')
  if (saved) {
    try {
      savedSearches.value = JSON.parse(saved)
    } catch (error) {
      console.error('Failed to load saved searches:', error)
    }
  }
})

// Watch for changes to saved searches and persist them
watch(savedSearches, (newSearches) => {
  localStorage.setItem('savedTicketSearches', JSON.stringify(newSearches))
}, { deep: true })
</script>

<style scoped>
.advanced-ticket-search {
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* Search Header */
.search-header {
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

.search-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.search-title i {
  color: #3b82f6;
}

.search-subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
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

/* Search Content */
.search-content {
  flex: 1;
  padding: 20px 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Quick Search */
.quick-search-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-input-group {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input-wrapper {
  position: relative;
  flex: 1;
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
  padding: 12px 12px 12px 40px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 16px;
  background: white;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.clear-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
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

.clear-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

.search-btn {
  padding: 12px 20px;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-btn:hover {
  background: #2563eb;
}

.search-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Quick Filters */
.quick-filters {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.quick-filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid #e5e7eb;
  background: white;
  color: #6b7280;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.quick-filter-btn:hover {
  border-color: #3b82f6;
  color: #3b82f6;
}

.quick-filter-btn.active {
  background: #3b82f6;
  border-color: #3b82f6;
  color: white;
}

.filter-count {
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
}

.quick-filter-btn:not(.active) .filter-count {
  background: #f3f4f6;
  color: #6b7280;
}

/* Advanced Filters */
.advanced-filters {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.filters-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.toggle-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: #374151;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s;
}

.toggle-btn:hover {
  color: #111827;
}

.clear-filters-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: none;
  border: none;
  color: #ef4444;
  font-size: 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.clear-filters-btn:hover {
  background: #fef2f2;
}

.filters-content {
  padding: 20px;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.filter-select,
.filter-input {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  transition: all 0.2s;
}

.filter-select:focus,
.filter-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox-item input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: #3b82f6;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #374151;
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

/* Date Range */
.date-range-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.custom-date-range {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.date-separator {
  font-size: 14px;
  color: #6b7280;
}

/* Customer Search */
.search-select-wrapper {
  position: relative;
}

.suggestions-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #d1d5db;
  border-top: none;
  border-radius: 0 0 6px 6px;
  max-height: 200px;
  overflow-y: auto;
  z-index: 10;
}

.suggestion-item {
  padding: 8px 12px;
  cursor: pointer;
  transition: background 0.2s;
}

.suggestion-item:hover {
  background: #f9fafb;
}

.customer-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.customer-name {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
}

.customer-email {
  font-size: 12px;
  color: #6b7280;
}

/* Tags Input */
.tags-input-wrapper {
  position: relative;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 8px;
  background: white;
  min-height: 40px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.selected-tag {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: #e0e7ff;
  color: #3730a3;
  border-radius: 12px;
  font-size: 12px;
}

.remove-tag-btn {
  background: none;
  border: none;
  color: #6366f1;
  cursor: pointer;
  padding: 0;
  width: 14px;
  height: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.remove-tag-btn:hover {
  background: rgba(99, 102, 241, 0.1);
}

.tag-input {
  border: none;
  outline: none;
  font-size: 14px;
  flex: 1;
  min-width: 120px;
}

.tag-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #d1d5db;
  border-top: none;
  border-radius: 0 0 6px 6px;
  max-height: 150px;
  overflow-y: auto;
  z-index: 10;
}

.tag-suggestion {
  padding: 6px 12px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s;
}

.tag-suggestion:hover {
  background: #f9fafb;
}

/* Active Filters */
.active-filters {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  background: #f9fafb;
}

.active-filters-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.filters-count {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.clear-all-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: none;
  border: none;
  color: #ef4444;
  font-size: 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.clear-all-btn:hover {
  background: #fef2f2;
}

.active-filters-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.active-filter-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 16px;
  font-size: 12px;
}

.filter-type {
  font-weight: 500;
  color: #6b7280;
}

.filter-value {
  color: #111827;
}

.remove-filter-btn {
  background: none;
  border: none;
  color: #9ca3af;
  cursor: pointer;
  padding: 0;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.remove-filter-btn:hover {
  background: #f3f4f6;
  color: #6b7280;
}

/* Search Results */
.search-results {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.results-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.results-count {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
}

.search-time {
  font-size: 12px;
  color: #6b7280;
}

.results-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sort-select {
  padding: 6px 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
}

.view-toggle-btn {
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

.view-toggle-btn:hover {
  border-color: #9ca3af;
  color: #374151;
}

.results-content {
  min-height: 300px;
}

/* Loading, Empty, Initial States */
.loading-state,
.empty-state,
.initial-state {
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

.empty-icon,
.initial-icon {
  width: 48px;
  height: 48px;
  background: #f3f4f6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.empty-icon i,
.initial-icon i {
  font-size: 20px;
  color: #9ca3af;
}

.loading-state span,
.empty-state h4,
.initial-state h4 {
  font-size: 16px;
  font-weight: 500;
  color: #111827;
  margin: 0 0 8px 0;
}

.empty-state p,
.initial-state p {
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 16px 0;
}

/* Results List */
.results-list {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ticket-item {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
}

.ticket-item:hover {
  border-color: #3b82f6;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.ticket-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.ticket-id {
  font-size: 14px;
  font-weight: 600;
  color: #3b82f6;
}

.ticket-status {
  display: flex;
  align-items: center;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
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

.ticket-priority {
  display: flex;
  align-items: center;
}

.ticket-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ticket-title {
  font-size: 16px;
  font-weight: 500;
  color: #111827;
  margin: 0;
  line-height: 1.4;
}

.ticket-description {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ticket-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 8px;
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
  text-align: center;
}

.ticket-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}

.ticket-tag {
  padding: 2px 6px;
  background: #f3f4f6;
  color: #6b7280;
  border-radius: 8px;
  font-size: 11px;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}

.pagination-btn {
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

.pagination-btn:hover:not(:disabled) {
  border-color: #9ca3af;
  background: #f9fafb;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: #6b7280;
}

.items-info {
  font-size: 12px;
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

/* Saved Searches */
.empty-saved-searches {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  text-align: center;
  color: #6b7280;
}

.empty-saved-searches i {
  font-size: 32px;
  margin-bottom: 12px;
}

.saved-searches-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.saved-search-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  transition: all 0.2s;
}

.saved-search-item:hover {
  border-color: #d1d5db;
  background: #f9fafb;
}

.search-info {
  flex: 1;
  min-width: 0;
}

.search-info h4 {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
  margin: 0 0 4px 0;
}

.search-info p {
  font-size: 12px;
  color: #6b7280;
  margin: 0 0 4px 0;
  line-height: 1.4;
}

.search-date {
  font-size: 11px;
  color: #9ca3af;
}

.search-actions {
  display: flex;
  gap: 8px;
}

.load-btn,
.delete-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.load-btn {
  background: #dbeafe;
  color: #1d4ed8;
}

.load-btn:hover {
  background: #bfdbfe;
}

.delete-btn {
  background: #fef2f2;
  color: #dc2626;
}

.delete-btn:hover {
  background: #fee2e2;
}

/* Form Elements */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.form-input,
.form-textarea {
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 80px;
}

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
  .filters-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .search-input-group {
    flex-direction: column;
  }
  
  .search-btn {
    align-self: flex-start;
  }
}

@media (max-width: 768px) {
  .filters-grid {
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
  
  .quick-filters {
    justify-content: center;
  }
  
  .results-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .results-actions {
    align-self: stretch;
    justify-content: space-between;
  }
  
  .pagination {
    flex-direction: column;
    gap: 12px;
  }
  
  .ticket-meta {
    gap: 12px;
  }
  
  .active-filters-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .search-content {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .custom-date-range {
    flex-direction: column;
  }
  
  .ticket-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .modal-content {
    margin: 10px;
    max-width: none;
  }
  
  .saved-search-item {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .search-actions {
    align-self: stretch;
    justify-content: flex-end;
  }
}
</style>



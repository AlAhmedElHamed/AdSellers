<template>
  <div class="user-search-widget">
    <div class="widget-header">
      <h3 class="widget-title">
        <i class="fas fa-search"></i>
        User Search
      </h3>
      <div class="header-actions">
        <button 
          @click="toggleAdvancedSearch" 
          class="btn btn-sm btn-outline-primary"
          :class="{ 'active': showAdvancedSearch }"
        >
          <i class="fas fa-sliders-h"></i>
          Advanced
        </button>
        <button @click="clearSearch" class="btn btn-sm btn-outline-secondary">
          <i class="fas fa-times"></i>
          Clear
        </button>
      </div>
    </div>

    <div class="search-container">
      <!-- Basic Search -->
      <div class="basic-search">
        <div class="search-input-group">
          <input
            v-model="searchQuery"
            @input="onSearchInput"
            @keyup.enter="performSearch"
            type="text"
            class="form-control"
            placeholder="Search users by name, email, or ID..."
          >
          <button @click="performSearch" class="btn btn-primary search-btn">
            <i class="fas fa-search"></i>
          </button>
        </div>
      </div>

      <!-- Advanced Search -->
      <div v-if="showAdvancedSearch" class="advanced-search">
        <div class="row">
          <div class="col-md-3">
            <label class="form-label">Role</label>
            <select v-model="filters.role" class="form-select">
              <option value="">All Roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="agency">Agency</option>
              <option value="media_buyer">Media Buyer</option>
              <option value="tech_support">Tech Support</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Status</label>
            <select v-model="filters.status" class="form-select">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Registration Date</label>
            <input v-model="filters.dateRange" type="date" class="form-control">
          </div>
          <div class="col-md-3">
            <label class="form-label">Last Login</label>
            <select v-model="filters.lastLogin" class="form-select">
              <option value="">Any Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="never">Never</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Search Results -->
    <div v-if="searchResults.length > 0" class="search-results">
      <div class="results-header">
        <span class="results-count">{{ searchResults.length }} users found</span>
        <div class="results-actions">
          <button @click="exportResults" class="btn btn-sm btn-outline-success">
            <i class="fas fa-download"></i>
            Export
          </button>
          <button @click="selectAll" class="btn btn-sm btn-outline-primary">
            <i class="fas fa-check-square"></i>
            Select All
          </button>
        </div>
      </div>

      <div class="results-list">
        <div 
          v-for="user in searchResults" 
          :key="user.id"
          @click="selectUser(user)"
          class="user-result-item"
          :class="{ 'selected': selectedUsers.includes(user.id) }"
        >
          <div class="user-avatar">
            <img :src="user.avatar || '/default-avatar.png'" :alt="user.name">
            <span class="status-indicator" :class="user.status"></span>
          </div>
          <div class="user-info">
            <div class="user-name">{{ user.name }}</div>
            <div class="user-email">{{ user.email }}</div>
            <div class="user-meta">
              <span class="role-badge" :class="user.role">{{ formatRole(user.role) }}</span>
              <span class="last-login">Last login: {{ formatDate(user.lastLogin) }}</span>
            </div>
          </div>
          <div class="user-actions">
            <button @click.stop="viewUser(user)" class="btn btn-sm btn-outline-primary">
              <i class="fas fa-eye"></i>
            </button>
            <button @click.stop="editUser(user)" class="btn btn-sm btn-outline-warning">
              <i class="fas fa-edit"></i>
            </button>
            <button @click.stop="toggleUserStatus(user)" class="btn btn-sm" :class="user.status === 'active' ? 'btn-outline-danger' : 'btn-outline-success'">
              <i :class="user.status === 'active' ? 'fas fa-ban' : 'fas fa-check'"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="pagination-container">
        <nav>
          <ul class="pagination">
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <button @click="changePage(currentPage - 1)" class="page-link">Previous</button>
            </li>
            <li 
              v-for="page in visiblePages" 
              :key="page"
              class="page-item" 
              :class="{ active: page === currentPage }"
            >
              <button @click="changePage(page)" class="page-link">{{ page }}</button>
            </li>
            <li class="page-item" :class="{ disabled: currentPage === totalPages }">
              <button @click="changePage(currentPage + 1)" class="page-link">Next</button>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <!-- No Results -->
    <div v-else-if="hasSearched && searchResults.length === 0" class="no-results">
      <i class="fas fa-search fa-3x"></i>
      <h4>No users found</h4>
      <p>Try adjusting your search criteria or filters.</p>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="loading-state">
      <div class="spinner-border" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p>Searching users...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// Search state
const searchQuery = ref('')
const showAdvancedSearch = ref(false)
const hasSearched = ref(false)
const isLoading = ref(false)

// Filters
const filters = ref({
  role: '',
  status: '',
  dateRange: '',
  lastLogin: ''
})

// Results
const searchResults = ref([])
const selectedUsers = ref([])
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalResults = ref(0)

// Computed properties
const totalPages = computed(() => Math.ceil(totalResults.value / itemsPerPage.value))

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// Methods
const toggleAdvancedSearch = () => {
  showAdvancedSearch.value = !showAdvancedSearch.value
}

const clearSearch = () => {
  searchQuery.value = ''
  filters.value = {
    role: '',
    status: '',
    dateRange: '',
    lastLogin: ''
  }
  searchResults.value = []
  selectedUsers.value = []
  hasSearched.value = false
  currentPage.value = 1
}

const onSearchInput = () => {
  if (searchQuery.value.length > 2) {
    performSearch()
  }
}

const performSearch = async () => {
  if (!searchQuery.value.trim() && !hasActiveFilters()) {
    notificationStore.addNotification({
      type: 'warning',
      message: 'Please enter a search term or apply filters'
    })
    return
  }

  isLoading.value = true
  hasSearched.value = true

  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock search results
    const mockResults = generateMockResults()
    searchResults.value = mockResults
    totalResults.value = mockResults.length
    
    notificationStore.addNotification({
      type: 'success',
      message: `Found ${mockResults.length} users`
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to search users'
    })
  } finally {
    isLoading.value = false
  }
}

const hasActiveFilters = () => {
  return Object.values(filters.value).some(filter => filter !== '')
}

const generateMockResults = () => {
  const roles = ['super_admin', 'admin', 'agency', 'media_buyer', 'tech_support']
  const statuses = ['active', 'inactive', 'suspended', 'pending']
  
  return Array.from({ length: 15 }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    role: roles[Math.floor(Math.random() * roles.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    avatar: null,
    lastLogin: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
  }))
}

const selectUser = (user) => {
  const index = selectedUsers.value.indexOf(user.id)
  if (index > -1) {
    selectedUsers.value.splice(index, 1)
  } else {
    selectedUsers.value.push(user.id)
  }
}

const selectAll = () => {
  if (selectedUsers.value.length === searchResults.value.length) {
    selectedUsers.value = []
  } else {
    selectedUsers.value = searchResults.value.map(user => user.id)
  }
}

const viewUser = (user) => {
  // Emit event or navigate to user details
  console.log('View user:', user)
}

const editUser = (user) => {
  // Emit event or navigate to user edit
  console.log('Edit user:', user)
}

const toggleUserStatus = async (user) => {
  try {
    const newStatus = user.status === 'active' ? 'inactive' : 'active'
    user.status = newStatus
    
    notificationStore.addNotification({
      type: 'success',
      message: `User ${user.name} ${newStatus === 'active' ? 'activated' : 'deactivated'}`
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to update user status'
    })
  }
}

const exportResults = () => {
  // Export functionality
  notificationStore.addNotification({
    type: 'info',
    message: 'Exporting search results...'
  })
}

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    performSearch()
  }
}

const formatRole = (role) => {
  return role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const formatDate = (date) => {
  if (!date) return 'Never'
  return new Date(date).toLocaleDateString()
}

// Watch for filter changes
watch(filters, () => {
  if (hasSearched.value) {
    performSearch()
  }
}, { deep: true })

onMounted(() => {
  // Initialize component
})
</script>

<style scoped>
.user-search-widget {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.widget-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.widget-title i {
  margin-right: 0.5rem;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.search-container {
  padding: 1.5rem;
}

.search-input-group {
  display: flex;
  margin-bottom: 1rem;
}

.search-input-group input {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.search-btn {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

.advanced-search {
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  margin-top: 1rem;
}

.search-results {
  border-top: 1px solid #e9ecef;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.results-count {
  font-weight: 600;
  color: #495057;
}

.results-actions {
  display: flex;
  gap: 0.5rem;
}

.user-result-item {
  display: flex;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e9ecef;
  cursor: pointer;
  transition: all 0.2s ease;
}

.user-result-item:hover {
  background: #f8f9fa;
}

.user-result-item.selected {
  background: #e3f2fd;
  border-left: 4px solid #2196f3;
}

.user-avatar {
  position: relative;
  margin-right: 1rem;
}

.user-avatar img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.status-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid white;
}

.status-indicator.active {
  background: #28a745;
}

.status-indicator.inactive {
  background: #6c757d;
}

.status-indicator.suspended {
  background: #dc3545;
}

.status-indicator.pending {
  background: #ffc107;
}

.user-info {
  flex: 1;
}

.user-name {
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.user-email {
  color: #6c757d;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}

.user-meta {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.role-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.role-badge.super_admin {
  background: #dc3545;
  color: white;
}

.role-badge.admin {
  background: #fd7e14;
  color: white;
}

.role-badge.agency {
  background: #6f42c1;
  color: white;
}

.role-badge.media_buyer {
  background: #20c997;
  color: white;
}

.role-badge.tech_support {
  background: #0dcaf0;
  color: white;
}

.last-login {
  font-size: 0.75rem;
  color: #6c757d;
}

.user-actions {
  display: flex;
  gap: 0.5rem;
}

.pagination-container {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e9ecef;
}

.no-results {
  text-align: center;
  padding: 3rem 1.5rem;
  color: #6c757d;
}

.no-results i {
  margin-bottom: 1rem;
  opacity: 0.5;
}

.loading-state {
  text-align: center;
  padding: 3rem 1.5rem;
}

.loading-state .spinner-border {
  margin-bottom: 1rem;
}

@media (max-width: 768px) {
  .widget-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .results-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .user-result-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .user-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>



<template>
  <div class="user-administration">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">User Administration</h1>
        <p class="page-subtitle">Manage user accounts, roles, and permissions</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="exportUsers">
          <i class="fas fa-download"></i>
          Export
        </button>
        <button class="btn btn-primary" @click="openCreateUserModal">
          <i class="fas fa-user-plus"></i>
          Add User
        </button>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="filters-section">
      <div class="search-container">
        <div class="search-input">
          <i class="fas fa-search"></i>
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Search users by name, email, or role..."
            @input="handleSearch"
          >
        </div>
        <button class="btn btn-secondary" @click="toggleAdvancedFilters">
          <i class="fas fa-filter"></i>
          Filters
          <span v-if="activeFiltersCount > 0" class="filter-badge">{{ activeFiltersCount }}</span>
        </button>
      </div>

      <!-- Advanced Filters -->
      <div v-if="showAdvancedFilters" class="advanced-filters">
        <div class="filter-row">
          <div class="filter-group">
            <label>Role</label>
            <select v-model="filters.role" @change="applyFilters">
              <option value="">All Roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="agency_owner">Agency Owner</option>
              <option value="media_buyer">Media Buyer</option>
              <option value="tech_support">Tech Support</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Status</label>
            <select v-model="filters.status" @change="applyFilters">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Team</label>
            <select v-model="filters.team" @change="applyFilters">
              <option value="">All Teams</option>
              <option v-for="team in teams" :key="team.id" :value="team.id">
                {{ team.name }}
              </option>
            </select>
          </div>
          <div class="filter-group">
            <label>Date Range</label>
            <select v-model="filters.dateRange" @change="applyFilters">
              <option value="">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
            </select>
          </div>
        </div>
        <div class="filter-actions">
          <button class="btn btn-text" @click="clearFilters">
            Clear All
          </button>
          <button class="btn btn-secondary" @click="saveFilterPreset">
            Save Preset
          </button>
        </div>
      </div>
    </div>

    <!-- User Statistics -->
    <div class="user-stats">
      <div class="stat-card" v-for="stat in userStatistics" :key="stat.label">
        <div class="stat-icon" :class="stat.color">
          <i :class="stat.icon"></i>
        </div>
        <div class="stat-content">
          <h3 class="stat-value">{{ stat.value }}</h3>
          <p class="stat-label">{{ stat.label }}</p>
          <div class="stat-change" :class="stat.trend">
            <i :class="stat.trendIcon"></i>
            <span>{{ stat.change }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Users Table -->
    <div class="users-table-container">
      <div class="table-header">
        <div class="table-title">
          <h3>Users ({{ filteredUsers.length }})</h3>
        </div>
        <div class="table-actions">
          <div class="bulk-actions" v-if="selectedUsers.length > 0">
            <span class="selected-count">{{ selectedUsers.length }} selected</span>
            <button class="btn btn-secondary btn-sm" @click="bulkActivate">
              <i class="fas fa-check"></i>
              Activate
            </button>
            <button class="btn btn-secondary btn-sm" @click="bulkDeactivate">
              <i class="fas fa-ban"></i>
              Deactivate
            </button>
            <button class="btn btn-danger btn-sm" @click="bulkDelete">
              <i class="fas fa-trash"></i>
              Delete
            </button>
          </div>
          <div class="view-options">
            <button 
              class="view-btn" 
              :class="{ active: viewMode === 'table' }"
              @click="viewMode = 'table'"
            >
              <i class="fas fa-table"></i>
            </button>
            <button 
              class="view-btn" 
              :class="{ active: viewMode === 'grid' }"
              @click="viewMode = 'grid'"
            >
              <i class="fas fa-th"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Table View -->
      <div v-if="viewMode === 'table'" class="users-table">
        <table>
          <thead>
            <tr>
              <th class="checkbox-col">
                <input 
                  type="checkbox" 
                  :checked="allUsersSelected"
                  @change="toggleAllUsers"
                >
              </th>
              <th @click="sortBy('name')" class="sortable">
                User
                <i class="fas fa-sort" :class="getSortIcon('name')"></i>
              </th>
              <th @click="sortBy('role')" class="sortable">
                Role
                <i class="fas fa-sort" :class="getSortIcon('role')"></i>
              </th>
              <th @click="sortBy('team')" class="sortable">
                Team
                <i class="fas fa-sort" :class="getSortIcon('team')"></i>
              </th>
              <th @click="sortBy('status')" class="sortable">
                Status
                <i class="fas fa-sort" :class="getSortIcon('status')"></i>
              </th>
              <th @click="sortBy('lastActive')" class="sortable">
                Last Active
                <i class="fas fa-sort" :class="getSortIcon('lastActive')"></i>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in paginatedUsers" :key="user.id" class="user-row">
              <td class="checkbox-col">
                <input 
                  type="checkbox" 
                  :value="user.id"
                  v-model="selectedUsers"
                >
              </td>
              <td class="user-cell">
                <div class="user-info">
                  <div class="user-avatar">
                    <img v-if="user.avatar" :src="user.avatar" :alt="user.name">
                    <div v-else class="avatar-placeholder">
                      {{ user.name.charAt(0).toUpperCase() }}
                    </div>
                  </div>
                  <div class="user-details">
                    <h4 class="user-name">{{ user.name }}</h4>
                    <p class="user-email">{{ user.email }}</p>
                  </div>
                </div>
              </td>
              <td>
                <span class="role-badge" :class="user.role">
                  {{ formatRole(user.role) }}
                </span>
              </td>
              <td>
                <span class="team-name">{{ user.team || 'No Team' }}</span>
              </td>
              <td>
                <span class="status-badge" :class="user.status">
                  <i :class="getStatusIcon(user.status)"></i>
                  {{ formatStatus(user.status) }}
                </span>
              </td>
              <td>
                <span class="last-active">{{ formatDate(user.lastActive) }}</span>
              </td>
              <td>
                <div class="action-buttons">
                  <button class="btn-icon" @click="viewUser(user)" title="View Details">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button class="btn-icon" @click="editUser(user)" title="Edit User">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button class="btn-icon" @click="toggleUserStatus(user)" :title="user.status === 'active' ? 'Deactivate' : 'Activate'">
                    <i :class="user.status === 'active' ? 'fas fa-ban' : 'fas fa-check'"></i>
                  </button>
                  <button class="btn-icon danger" @click="deleteUser(user)" title="Delete User">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Grid View -->
      <div v-if="viewMode === 'grid'" class="users-grid">
        <div v-for="user in paginatedUsers" :key="user.id" class="user-card">
          <div class="card-header">
            <input 
              type="checkbox" 
              :value="user.id"
              v-model="selectedUsers"
              class="card-checkbox"
            >
            <div class="user-avatar">
              <img v-if="user.avatar" :src="user.avatar" :alt="user.name">
              <div v-else class="avatar-placeholder">
                {{ user.name.charAt(0).toUpperCase() }}
              </div>
            </div>
            <span class="status-indicator" :class="user.status"></span>
          </div>
          <div class="card-content">
            <h4 class="user-name">{{ user.name }}</h4>
            <p class="user-email">{{ user.email }}</p>
            <div class="user-meta">
              <span class="role-badge" :class="user.role">
                {{ formatRole(user.role) }}
              </span>
              <span class="team-name">{{ user.team || 'No Team' }}</span>
            </div>
            <p class="last-active">Last active: {{ formatDate(user.lastActive) }}</p>
          </div>
          <div class="card-actions">
            <button class="btn btn-secondary btn-sm" @click="viewUser(user)">
              <i class="fas fa-eye"></i>
              View
            </button>
            <button class="btn btn-primary btn-sm" @click="editUser(user)">
              <i class="fas fa-edit"></i>
              Edit
            </button>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="pagination-container">
        <div class="pagination-info">
          Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredUsers.length) }} of {{ filteredUsers.length }} users
        </div>
        <div class="pagination">
          <button 
            class="pagination-btn" 
            :disabled="currentPage === 1"
            @click="currentPage--"
          >
            <i class="fas fa-chevron-left"></i>
          </button>
          <button 
            v-for="page in visiblePages" 
            :key="page"
            class="pagination-btn" 
            :class="{ active: page === currentPage }"
            @click="currentPage = page"
          >
            {{ page }}
          </button>
          <button 
            class="pagination-btn" 
            :disabled="currentPage === totalPages"
            @click="currentPage++"
          >
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
        <div class="items-per-page">
          <select v-model="itemsPerPage" @change="currentPage = 1">
            <option value="10">10 per page</option>
            <option value="25">25 per page</option>
            <option value="50">50 per page</option>
            <option value="100">100 per page</option>
          </select>
        </div>
      </div>
    </div>

    <!-- User Detail Modal -->
    <div v-if="showUserModal" class="modal-overlay" @click="closeUserModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ modalMode === 'create' ? 'Create New User' : modalMode === 'edit' ? 'Edit User' : 'User Details' }}</h3>
          <button class="modal-close" @click="closeUserModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <!-- User form or details content would go here -->
          <div v-if="modalMode === 'view'" class="user-details">
            <div class="detail-section">
              <h4>Basic Information</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <label>Name:</label>
                  <span>{{ selectedUser?.name }}</span>
                </div>
                <div class="detail-item">
                  <label>Email:</label>
                  <span>{{ selectedUser?.email }}</span>
                </div>
                <div class="detail-item">
                  <label>Role:</label>
                  <span class="role-badge" :class="selectedUser?.role">
                    {{ formatRole(selectedUser?.role) }}
                  </span>
                </div>
                <div class="detail-item">
                  <label>Status:</label>
                  <span class="status-badge" :class="selectedUser?.status">
                    {{ formatStatus(selectedUser?.status) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="user-form">
            <!-- Form fields for create/edit would go here -->
            <p>User form implementation would go here</p>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeUserModal">
            {{ modalMode === 'view' ? 'Close' : 'Cancel' }}
          </button>
          <button v-if="modalMode !== 'view'" class="btn btn-primary">
            {{ modalMode === 'create' ? 'Create User' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// Reactive data
const searchQuery = ref('')
const showAdvancedFilters = ref(false)
const viewMode = ref('table')
const currentPage = ref(1)
const itemsPerPage = ref(25)
const selectedUsers = ref([])
const sortField = ref('name')
const sortDirection = ref('asc')
const showUserModal = ref(false)
const modalMode = ref('view') // 'view', 'edit', 'create'
const selectedUser = ref(null)

// Filters
const filters = reactive({
  role: '',
  status: '',
  team: '',
  dateRange: ''
})

// Mock data
const teams = ref([
  { id: 1, name: 'Marketing Team' },
  { id: 2, name: 'Sales Team' },
  { id: 3, name: 'Support Team' },
  { id: 4, name: 'Development Team' }
])

const users = ref([
  {
    id: 1,
    name: 'John Smith',
    email: 'john.smith@example.com',
    role: 'admin',
    team: 'Marketing Team',
    status: 'active',
    lastActive: new Date('2024-01-15T10:30:00'),
    avatar: null
  },
  {
    id: 2,
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    role: 'media_buyer',
    team: 'Sales Team',
    status: 'active',
    lastActive: new Date('2024-01-14T15:45:00'),
    avatar: null
  },
  {
    id: 3,
    name: 'Mike Wilson',
    email: 'mike.wilson@example.com',
    role: 'agency_owner',
    team: 'Development Team',
    status: 'inactive',
    lastActive: new Date('2024-01-10T09:15:00'),
    avatar: null
  },
  {
    id: 4,
    name: 'Emily Davis',
    email: 'emily.davis@example.com',
    role: 'tech_support',
    team: 'Support Team',
    status: 'pending',
    lastActive: new Date('2024-01-13T14:20:00'),
    avatar: null
  },
  {
    id: 5,
    name: 'David Brown',
    email: 'david.brown@example.com',
    role: 'super_admin',
    team: null,
    status: 'active',
    lastActive: new Date('2024-01-15T11:00:00'),
    avatar: null
  }
])

// Computed properties
const userStatistics = computed(() => [
  {
    icon: 'fas fa-users',
    color: 'blue',
    value: users.value.length.toString(),
    label: 'Total Users',
    change: '+12%',
    trend: 'positive',
    trendIcon: 'fas fa-arrow-up'
  },
  {
    icon: 'fas fa-user-check',
    color: 'green',
    value: users.value.filter(u => u.status === 'active').length.toString(),
    label: 'Active Users',
    change: '+8%',
    trend: 'positive',
    trendIcon: 'fas fa-arrow-up'
  },
  {
    icon: 'fas fa-user-clock',
    color: 'orange',
    value: users.value.filter(u => u.status === 'pending').length.toString(),
    label: 'Pending Approval',
    change: '-3%',
    trend: 'negative',
    trendIcon: 'fas fa-arrow-down'
  },
  {
    icon: 'fas fa-user-times',
    color: 'red',
    value: users.value.filter(u => u.status === 'suspended').length.toString(),
    label: 'Suspended',
    change: '0%',
    trend: 'neutral',
    trendIcon: 'fas fa-minus'
  }
])

const activeFiltersCount = computed(() => {
  return Object.values(filters).filter(value => value !== '').length
})

const filteredUsers = computed(() => {
  let result = users.value

  // Apply search
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(user => 
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.role.toLowerCase().includes(query)
    )
  }

  // Apply filters
  if (filters.role) {
    result = result.filter(user => user.role === filters.role)
  }
  if (filters.status) {
    result = result.filter(user => user.status === filters.status)
  }
  if (filters.team) {
    result = result.filter(user => user.team === filters.team)
  }

  // Apply sorting
  result.sort((a, b) => {
    let aValue = a[sortField.value]
    let bValue = b[sortField.value]
    
    if (sortField.value === 'lastActive') {
      aValue = new Date(aValue)
      bValue = new Date(bValue)
    }
    
    if (aValue < bValue) return sortDirection.value === 'asc' ? -1 : 1
    if (aValue > bValue) return sortDirection.value === 'asc' ? 1 : -1
    return 0
  })

  return result
})

const totalPages = computed(() => {
  return Math.ceil(filteredUsers.value.length / itemsPerPage.value)
})

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredUsers.value.slice(start, end)
})

const visiblePages = computed(() => {
  const pages = []
  const total = totalPages.value
  const current = currentPage.value
  
  if (total <= 7) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    if (current <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i)
      pages.push('...', total)
    } else if (current >= total - 3) {
      pages.push(1, '...')
      for (let i = total - 4; i <= total; i++) pages.push(i)
    } else {
      pages.push(1, '...', current - 1, current, current + 1, '...', total)
    }
  }
  
  return pages
})

const allUsersSelected = computed(() => {
  return paginatedUsers.value.length > 0 && 
         paginatedUsers.value.every(user => selectedUsers.value.includes(user.id))
})

// Methods
const handleSearch = () => {
  currentPage.value = 1
}

const toggleAdvancedFilters = () => {
  showAdvancedFilters.value = !showAdvancedFilters.value
}

const applyFilters = () => {
  currentPage.value = 1
}

const clearFilters = () => {
  Object.keys(filters).forEach(key => {
    filters[key] = ''
  })
  searchQuery.value = ''
  currentPage.value = 1
}

const saveFilterPreset = () => {
  notificationStore.addNotification({
    type: 'success',
    title: 'Filter Preset Saved',
    message: 'Your filter configuration has been saved.'
  })
}

const sortBy = (field) => {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'asc'
  }
}

const getSortIcon = (field) => {
  if (sortField.value !== field) return ''
  return sortDirection.value === 'asc' ? 'fa-sort-up' : 'fa-sort-down'
}

const toggleAllUsers = () => {
  if (allUsersSelected.value) {
    selectedUsers.value = []
  } else {
    selectedUsers.value = paginatedUsers.value.map(user => user.id)
  }
}

const formatRole = (role) => {
  const roleMap = {
    super_admin: 'Super Admin',
    admin: 'Admin',
    agency_owner: 'Agency Owner',
    media_buyer: 'Media Buyer',
    tech_support: 'Tech Support'
  }
  return roleMap[role] || role
}

const formatStatus = (status) => {
  const statusMap = {
    active: 'Active',
    inactive: 'Inactive',
    pending: 'Pending',
    suspended: 'Suspended'
  }
  return statusMap[status] || status
}

const getStatusIcon = (status) => {
  const iconMap = {
    active: 'fas fa-check-circle',
    inactive: 'fas fa-times-circle',
    pending: 'fas fa-clock',
    suspended: 'fas fa-ban'
  }
  return iconMap[status] || 'fas fa-question-circle'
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

const viewUser = (user) => {
  selectedUser.value = user
  modalMode.value = 'view'
  showUserModal.value = true
}

const editUser = (user) => {
  selectedUser.value = user
  modalMode.value = 'edit'
  showUserModal.value = true
}

const deleteUser = (user) => {
  if (confirm(`Are you sure you want to delete ${user.name}?`)) {
    const index = users.value.findIndex(u => u.id === user.id)
    if (index > -1) {
      users.value.splice(index, 1)
      notificationStore.addNotification({
        type: 'success',
        title: 'User Deleted',
        message: `${user.name} has been deleted successfully.`
      })
    }
  }
}

const toggleUserStatus = (user) => {
  const newStatus = user.status === 'active' ? 'inactive' : 'active'
  user.status = newStatus
  notificationStore.addNotification({
    type: 'success',
    title: 'Status Updated',
    message: `${user.name} has been ${newStatus}.`
  })
}

const openCreateUserModal = () => {
  selectedUser.value = null
  modalMode.value = 'create'
  showUserModal.value = true
}

const closeUserModal = () => {
  showUserModal.value = false
  selectedUser.value = null
}

const bulkActivate = () => {
  selectedUsers.value.forEach(userId => {
    const user = users.value.find(u => u.id === userId)
    if (user) user.status = 'active'
  })
  notificationStore.addNotification({
    type: 'success',
    title: 'Users Activated',
    message: `${selectedUsers.value.length} users have been activated.`
  })
  selectedUsers.value = []
}

const bulkDeactivate = () => {
  selectedUsers.value.forEach(userId => {
    const user = users.value.find(u => u.id === userId)
    if (user) user.status = 'inactive'
  })
  notificationStore.addNotification({
    type: 'success',
    title: 'Users Deactivated',
    message: `${selectedUsers.value.length} users have been deactivated.`
  })
  selectedUsers.value = []
}

const bulkDelete = () => {
  if (confirm(`Are you sure you want to delete ${selectedUsers.value.length} users?`)) {
    users.value = users.value.filter(user => !selectedUsers.value.includes(user.id))
    notificationStore.addNotification({
      type: 'success',
      title: 'Users Deleted',
      message: `${selectedUsers.value.length} users have been deleted.`
    })
    selectedUsers.value = []
  }
}

const exportUsers = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Export Started',
    message: 'User data export has been initiated.'
  })
}

onMounted(() => {
  // Initialize component
})
</script>

<style scoped>
.user-administration {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.header-content h1 {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.header-content p {
  color: #6b7280;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* Filters Section */
.filters-section {
  margin-bottom: 24px;
}

.search-container {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.search-input {
  position: relative;
  flex: 1;
  max-width: 400px;
}

.search-input i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #6b7280;
}

.search-input input {
  width: 100%;
  padding: 10px 12px 10px 40px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
}

.filter-badge {
  background-color: #3b82f6;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  margin-left: 8px;
}

.advanced-filters {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 20px;
}

.filter-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-group label {
  font-size: 12px;
  font-weight: 500;
  color: #374151;
}

.filter-group select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background-color: white;
}

.filter-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* User Statistics */
.user-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.stat-icon.blue { background-color: #3b82f6; }
.stat-icon.green { background-color: #10b981; }
.stat-icon.orange { background-color: #f59e0b; }
.stat-icon.red { background-color: #ef4444; }

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.stat-label {
  color: #6b7280;
  margin: 0 0 8px 0;
  font-size: 14px;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
}

.stat-change.positive { color: #10b981; }
.stat-change.negative { color: #ef4444; }
.stat-change.neutral { color: #6b7280; }

/* Users Table Container */
.users-table-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.table-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-title h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.table-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.bulk-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  background-color: #f3f4f6;
  border-radius: 8px;
}

.selected-count {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
}

.view-options {
  display: flex;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  overflow: hidden;
}

.view-btn {
  padding: 8px 12px;
  background-color: white;
  border: none;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
}

.view-btn:hover {
  background-color: #f9fafb;
}

.view-btn.active {
  background-color: #3b82f6;
  color: white;
}

/* Table View */
.users-table {
  overflow-x: auto;
}

.users-table table {
  width: 100%;
  border-collapse: collapse;
}

.users-table th,
.users-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.users-table th {
  background-color: #f9fafb;
  font-weight: 600;
  color: #374151;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.users-table th.sortable {
  cursor: pointer;
  user-select: none;
}

.users-table th.sortable:hover {
  background-color: #f3f4f6;
}

.users-table th i {
  margin-left: 4px;
  opacity: 0.5;
}

.checkbox-col {
  width: 40px;
}

.user-cell {
  min-width: 200px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background-color: #3b82f6;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 16px;
}

.user-details {
  min-width: 0;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 2px 0;
}

.user-email {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

.role-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.role-badge.super_admin {
  background-color: #fef3c7;
  color: #92400e;
}

.role-badge.admin {
  background-color: #dbeafe;
  color: #1e40af;
}

.role-badge.agency_owner {
  background-color: #e0e7ff;
  color: #5b21b6;
}

.role-badge.media_buyer {
  background-color: #d1fae5;
  color: #065f46;
}

.role-badge.tech_support {
  background-color: #fee2e2;
  color: #991b1b;
}

.team-name {
  font-size: 14px;
  color: #374151;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.status-badge.active {
  background-color: #d1fae5;
  color: #065f46;
}

.status-badge.inactive {
  background-color: #f3f4f6;
  color: #374151;
}

.status-badge.pending {
  background-color: #fef3c7;
  color: #92400e;
}

.status-badge.suspended {
  background-color: #fee2e2;
  color: #991b1b;
}

.last-active {
  font-size: 12px;
  color: #6b7280;
}

.action-buttons {
  display: flex;
  gap: 4px;
}

.btn-icon {
  width: 32px;
  height: 32px;
  border: none;
  background-color: #f9fafb;
  color: #6b7280;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-icon:hover {
  background-color: #f3f4f6;
  color: #374151;
}

.btn-icon.danger:hover {
  background-color: #fee2e2;
  color: #dc2626;
}

/* Grid View */
.users-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  padding: 24px;
}

.user-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.2s;
}

.user-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.card-header {
  position: relative;
  padding: 20px;
  text-align: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.card-checkbox {
  position: absolute;
  top: 12px;
  left: 12px;
}

.status-indicator {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid white;
}

.status-indicator.active { background-color: #10b981; }
.status-indicator.inactive { background-color: #6b7280; }
.status-indicator.pending { background-color: #f59e0b; }
.status-indicator.suspended { background-color: #ef4444; }

.card-content {
  padding: 20px;
}

.card-content .user-name {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.card-content .user-email {
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 12px 0;
}

.user-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.card-content .last-active {
  font-size: 12px;
  color: #9ca3af;
  margin: 0;
}

.card-actions {
  padding: 16px 20px;
  background-color: #f9fafb;
  display: flex;
  gap: 8px;
}

.card-actions .btn {
  flex: 1;
}

/* Pagination */
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
}

.pagination-info {
  font-size: 14px;
  color: #6b7280;
}

.pagination {
  display: flex;
  gap: 4px;
}

.pagination-btn {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  background-color: white;
  color: #374151;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
}

.pagination-btn:hover:not(:disabled) {
  background-color: #f9fafb;
}

.pagination-btn.active {
  background-color: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.items-per-page select {
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background-color: white;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 20px 25px rgba(0, 0, 0, 0.1);
}

.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
}

.modal-close:hover {
  background-color: #f3f4f6;
}

.modal-body {
  padding: 24px;
  max-height: 60vh;
  overflow-y: auto;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #e5e7eb;
}

.detail-grid {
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
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.detail-item span {
  font-size: 14px;
  color: #111827;
}

/* Responsive Design */
@media (max-width: 768px) {
  .user-administration {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .search-container {
    flex-direction: column;
  }
  
  .filter-row {
    grid-template-columns: 1fr;
  }
  
  .user-stats {
    grid-template-columns: 1fr;
  }
  
  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .users-table {
    font-size: 12px;
  }
  
  .users-grid {
    grid-template-columns: 1fr;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 16px;
  }
  
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
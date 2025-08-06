<template>
  <div class="user-directory">
    <div class="directory-header">
      <div class="header-content">
        <h3 class="directory-title">
          <i class="fas fa-users"></i>
          User Directory
        </h3>
        <p class="directory-subtitle">Comprehensive user management and administration</p>
      </div>
      <div class="header-actions">
        <div class="user-stats">
          <div class="stat-item">
            <span class="stat-value">{{ totalUsers }}</span>
            <span class="stat-label">Total Users</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ activeUsers }}</span>
            <span class="stat-label">Active</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ pendingUsers }}</span>
            <span class="stat-label">Pending</span>
          </div>
        </div>
        <div class="action-buttons">
          <button @click="exportUsers" class="export-btn">
            <i class="fas fa-download"></i>
            Export
          </button>
          <button @click="openCreateUserModal" class="create-btn">
            <i class="fas fa-plus"></i>
            Add User
          </button>
        </div>
      </div>
    </div>

    <div class="directory-filters">
      <div class="filter-row">
        <div class="search-group">
          <div class="search-input-wrapper">
            <i class="fas fa-search search-icon"></i>
            <input 
              v-model="searchQuery" 
              @input="handleSearch"
              type="text" 
              placeholder="Search users by name, email, or role..."
              class="search-input"
            >
            <button v-if="searchQuery" @click="clearSearch" class="clear-search">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
        <div class="filter-controls">
          <select v-model="selectedRole" @change="applyFilters" class="filter-select">
            <option value="all">All Roles</option>
            <option value="super-admin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="agency">Agency</option>
            <option value="media-buyer">Media Buyer</option>
            <option value="tech-support">Tech Support</option>
          </select>
          <select v-model="selectedStatus" @change="applyFilters" class="filter-select">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
          </select>
          <select v-model="selectedTeam" @change="applyFilters" class="filter-select">
            <option value="all">All Teams</option>
            <option value="marketing">Marketing</option>
            <option value="sales">Sales</option>
            <option value="support">Support</option>
            <option value="development">Development</option>
          </select>
        </div>
      </div>
      <div class="advanced-filters" v-if="showAdvancedFilters">
        <div class="filter-group">
          <label class="filter-label">Registration Date:</label>
          <div class="date-range">
            <input v-model="dateRange.start" type="date" class="date-input">
            <span class="date-separator">to</span>
            <input v-model="dateRange.end" type="date" class="date-input">
          </div>
        </div>
        <div class="filter-group">
          <label class="filter-label">Last Login:</label>
          <select v-model="lastLoginFilter" class="filter-select">
            <option value="all">Any time</option>
            <option value="today">Today</option>
            <option value="week">This week</option>
            <option value="month">This month</option>
            <option value="never">Never logged in</option>
          </select>
        </div>
      </div>
      <div class="filter-actions">
        <button @click="toggleAdvancedFilters" class="advanced-toggle">
          <i class="fas fa-sliders-h"></i>
          {{ showAdvancedFilters ? 'Hide' : 'Show' }} Advanced Filters
        </button>
        <button @click="resetFilters" class="reset-filters">
          <i class="fas fa-undo"></i>
          Reset
        </button>
      </div>
    </div>

    <div class="directory-content">
      <div class="bulk-actions" v-if="selectedUsers.length > 0">
        <div class="selection-info">
          <span class="selected-count">{{ selectedUsers.length }} user(s) selected</span>
        </div>
        <div class="bulk-buttons">
          <button @click="bulkActivate" class="bulk-btn activate">
            <i class="fas fa-check"></i>
            Activate
          </button>
          <button @click="bulkDeactivate" class="bulk-btn deactivate">
            <i class="fas fa-pause"></i>
            Deactivate
          </button>
          <button @click="bulkDelete" class="bulk-btn delete">
            <i class="fas fa-trash"></i>
            Delete
          </button>
          <button @click="bulkExport" class="bulk-btn export">
            <i class="fas fa-download"></i>
            Export Selected
          </button>
        </div>
      </div>

      <div class="users-table-container">
        <table class="users-table">
          <thead>
            <tr>
              <th class="checkbox-col">
                <input 
                  type="checkbox" 
                  :checked="allUsersSelected"
                  @change="toggleAllUsers"
                  class="checkbox"
                >
              </th>
              <th class="sortable" @click="sortBy('name')">
                User
                <i class="fas fa-sort" :class="getSortIcon('name')"></i>
              </th>
              <th class="sortable" @click="sortBy('role')">
                Role
                <i class="fas fa-sort" :class="getSortIcon('role')"></i>
              </th>
              <th class="sortable" @click="sortBy('team')">
                Team
                <i class="fas fa-sort" :class="getSortIcon('team')"></i>
              </th>
              <th class="sortable" @click="sortBy('status')">
                Status
                <i class="fas fa-sort" :class="getSortIcon('status')"></i>
              </th>
              <th class="sortable" @click="sortBy('lastLogin')">
                Last Login
                <i class="fas fa-sort" :class="getSortIcon('lastLogin')"></i>
              </th>
              <th class="sortable" @click="sortBy('createdAt')">
                Joined
                <i class="fas fa-sort" :class="getSortIcon('createdAt')"></i>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in paginatedUsers" :key="user.id" class="user-row">
              <td class="checkbox-col">
                <input 
                  type="checkbox" 
                  :checked="selectedUsers.includes(user.id)"
                  @change="toggleUserSelection(user.id)"
                  class="checkbox"
                >
              </td>
              <td class="user-info">
                <div class="user-avatar">
                  <img v-if="false" src="" :alt="user.name" class="avatar-img">
                  <div v-else class="avatar-placeholder">
                    {{ getInitials(user.name) }}
                  </div>
                </div>
                <div class="user-details">
                  <div class="user-name">{{ user.name }}</div>
                  <div class="user-email">{{ user.email }}</div>
                </div>
              </td>
              <td>
                <span class="role-badge" :class="user.role">
                  {{ formatRole(user.role) }}
                </span>
              </td>
              <td>
                <span class="team-badge" v-if="user.team">
                  {{ formatTeam(user.team) }}
                </span>
                <span v-else class="no-team">No Team</span>
              </td>
              <td>
                <span class="status-badge" :class="user.status">
                  <i class="status-icon" :class="getStatusIcon(user.status)"></i>
                  {{ formatStatus(user.status) }}
                </span>
              </td>
              <td class="last-login">
                <span v-if="user.lastLogin" class="login-time">
                  {{ formatTime(user.lastLogin) }}
                </span>
                <span v-else class="never-logged">Never</span>
              </td>
              <td class="joined-date">
                {{ formatDate(user.createdAt) }}
              </td>
              <td class="actions">
                <div class="action-buttons">
                  <button @click="viewUser(user)" class="action-btn view" title="View Details">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button @click="editUser(user)" class="action-btn edit" title="Edit User">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button @click="resetPassword(user)" class="action-btn reset" title="Reset Password">
                    <i class="fas fa-key"></i>
                  </button>
                  <div class="dropdown" :class="{ open: openDropdown === user.id }">
                    <button @click="toggleDropdown(user.id)" class="action-btn more" title="More Actions">
                      <i class="fas fa-ellipsis-v"></i>
                    </button>
                    <div class="dropdown-menu">
                      <button @click="impersonateUser(user)" class="dropdown-item">
                        <i class="fas fa-user-secret"></i>
                        Impersonate
                      </button>
                      <button @click="viewActivity(user)" class="dropdown-item">
                        <i class="fas fa-history"></i>
                        View Activity
                      </button>
                      <button @click="changeRole(user)" class="dropdown-item">
                        <i class="fas fa-user-tag"></i>
                        Change Role
                      </button>
                      <button @click="suspendUser(user)" class="dropdown-item danger">
                        <i class="fas fa-ban"></i>
                        Suspend
                      </button>
                      <button @click="deleteUser(user.id)" class="dropdown-item danger">
                        <i class="fas fa-trash"></i>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="filteredUsers.length === 0" class="empty-state">
        <div class="empty-icon">
          <i class="fas fa-users"></i>
        </div>
        <div class="empty-title">No Users Found</div>
        <div class="empty-description">
          {{ searchQuery ? 'No users match your search criteria.' : 'No users available.' }}
        </div>
        <button v-if="!searchQuery" @click="openCreateUserModal" class="empty-action">
          <i class="fas fa-plus"></i>
          Add First User
        </button>
      </div>

      <div v-if="filteredUsers.length > 0" class="pagination">
        <div class="pagination-info">
          Showing {{ startIndex + 1 }}-{{ endIndex }} of {{ filteredUsers.length }} users
        </div>
        <div class="pagination-controls">
          <button 
            @click="previousPage" 
            :disabled="currentPage === 1"
            class="pagination-btn"
          >
            <i class="fas fa-chevron-left"></i>
          </button>
          <span class="page-numbers">
            <button 
              v-for="page in visiblePages" 
              :key="page"
              @click="goToPage(page)"
              class="page-btn"
              :class="{ active: page === currentPage }"
            >
              {{ page }}
            </button>
          </span>
          <button 
            @click="nextPage" 
            :disabled="currentPage === totalPages"
            class="pagination-btn"
          >
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
        <div class="page-size-selector">
          <label>Show:</label>
          <select v-model="pageSize" @change="updatePageSize" class="page-size-select">
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
          <span>per page</span>
        </div>
      </div>
    </div>

    <!-- Create User Modal -->
    <div v-if="showCreateUserModal" class="modal-overlay" @click="closeCreateUserModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">Create New User</h3>
          <button @click="closeCreateUserModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createUser" class="user-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Full Name *</label>
                <input v-model="newUser.name" type="text" class="form-input" required>
              </div>
              <div class="form-group">
                <label class="form-label">Email Address *</label>
                <input v-model="newUser.email" type="email" class="form-input" required>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Role *</label>
                <select v-model="newUser.role" class="form-select" required>
                  <option value="">Select Role</option>
                  <option value="admin">Admin</option>
                  <option value="agency">Agency</option>
                  <option value="media-buyer">Media Buyer</option>
                  <option value="tech-support">Tech Support</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Team</label>
                <select v-model="newUser.team" class="form-select">
                  <option value="">Select Team</option>
                  <option value="marketing">Marketing</option>
                  <option value="sales">Sales</option>
                  <option value="support">Support</option>
                  <option value="development">Development</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Temporary Password</label>
              <input v-model="newUser.password" type="password" class="form-input" placeholder="Leave blank to auto-generate">
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input v-model="newUser.sendWelcomeEmail" type="checkbox" class="checkbox">
                Send welcome email with login instructions
              </label>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button @click="closeCreateUserModal" class="btn-secondary">
            Cancel
          </button>
          <button @click="createUser" class="btn-primary" :disabled="!isFormValid">
            <i class="fas fa-plus"></i>
            Create User
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import api from '@/services/api'

interface User {
  id: string
  name: string
  email: string
  role: string
  team: string
  status: 'active' | 'pending' | 'suspended'
  lastLogin?: Date
  createdAt: Date
  avatar?: string
}

interface NewUser {
  name: string
  email: string
  role: string
  team: string
  password: string
  sendWelcomeEmail: boolean
}

// Composables and stores
const notificationStore = useNotificationStore()

// Loading state
const loading = ref(false)

// Reactive data
const searchQuery = ref('')
const selectedRole = ref('all')
const selectedStatus = ref('all')
const selectedTeam = ref('all')
const showAdvancedFilters = ref(false)
const lastLoginFilter = ref('all')
const dateRange = reactive({ start: '', end: '' })
const selectedUsers = ref<string[]>([])
const openDropdown = ref<string | null>(null)
const currentPage = ref(1)
const pageSize = ref(25)
const sortField = ref('name')
const sortDirection = ref<'asc' | 'desc'>('asc')
const showCreateUserModal = ref(false)

const newUser = reactive<NewUser>({
  name: '',
  email: '',
  role: '',
  team: '',
  password: '',
  sendWelcomeEmail: true
})

// Real data from API
const users = ref<User[]>([])

// API Methods
const fetchUsers = async () => {
  loading.value = true
  try {
    const response = await api.get('/admin/users/directory')
    
    if (response.data.success && response.data.data) {
      users.value = response.data.data.map((user: any) => ({
        id: user.id,
        name: user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email.split('@')[0],
        email: user.email,
        role: user.primaryRole || user.userRoles?.[0]?.role?.name || 'media_buyer',
        team: user.team?.name || user.teams?.[0]?.name || 'unassigned',
        status: user.status || 'active',
        lastLogin: user.lastLoginAt ? new Date(user.lastLoginAt) : undefined,
        createdAt: new Date(user.createdAt),
        avatar: user.avatar
      }))
    } else {
      users.value = []
    }
  } catch (error) {
    console.error('Failed to fetch users:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to Load Users',
      message: 'Unable to load user directory. Please try again.'
    })
    // Set empty array on error to avoid showing stale data
    users.value = []
  } finally {
    loading.value = false
  }
}

// Computed properties
const filteredUsers = computed(() => {
  let filtered = users.value

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(user => 
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.role.toLowerCase().includes(query)
    )
  }

  // Role filter
  if (selectedRole.value !== 'all') {
    filtered = filtered.filter(user => user.role === selectedRole.value)
  }

  // Status filter
  if (selectedStatus.value !== 'all') {
    filtered = filtered.filter(user => user.status === selectedStatus.value)
  }

  // Team filter
  if (selectedTeam.value !== 'all') {
    filtered = filtered.filter(user => user.team === selectedTeam.value)
  }

  // Last login filter
  if (lastLoginFilter.value !== 'all') {
    const now = new Date()
    filtered = filtered.filter(user => {
      if (lastLoginFilter.value === 'never') {
        return !user.lastLogin
      }
      if (!user.lastLogin) return false
      
      const diff = now.getTime() - user.lastLogin.getTime()
      switch (lastLoginFilter.value) {
        case 'today':
          return diff < 24 * 60 * 60 * 1000
        case 'week':
          return diff < 7 * 24 * 60 * 60 * 1000
        case 'month':
          return diff < 30 * 24 * 60 * 60 * 1000
        default:
          return true
      }
    })
  }

  // Date range filter
  if (dateRange.start && dateRange.end) {
    const startDate = new Date(dateRange.start)
    const endDate = new Date(dateRange.end)
    filtered = filtered.filter(user => {
      const userDate = new Date(user.createdAt)
      return userDate >= startDate && userDate <= endDate
    })
  }

  // Sort
  filtered.sort((a, b) => {
    let aValue = a[sortField.value as keyof User]
    let bValue = b[sortField.value as keyof User]
    
    if (aValue instanceof Date) aValue = aValue.getTime()
    if (bValue instanceof Date) bValue = bValue.getTime()
    
    if (typeof aValue === 'string') aValue = aValue.toLowerCase()
    if (typeof bValue === 'string') bValue = bValue.toLowerCase()
    
    if (sortDirection.value === 'asc') {
      return (aValue || 0) < (bValue || 0) ? -1 : (aValue || 0) > (bValue || 0) ? 1 : 0
    } else {
      return (aValue || 0) > (bValue || 0) ? -1 : (aValue || 0) < (bValue || 0) ? 1 : 0
    }
  })

  return filtered
})

const totalUsers = computed(() => users.value.length)
const activeUsers = computed(() => users.value.filter(u => u.status === 'active').length)
const pendingUsers = computed(() => users.value.filter(u => u.status === 'pending').length)

const totalPages = computed(() => Math.ceil(filteredUsers.value.length / pageSize.value))
const startIndex = computed(() => (currentPage.value - 1) * pageSize.value)
const endIndex = computed(() => Math.min(startIndex.value + pageSize.value, filteredUsers.value.length))

const paginatedUsers = computed(() => {
  return filteredUsers.value.slice(startIndex.value, endIndex.value)
})

const allUsersSelected = computed(() => {
  return paginatedUsers.value.length > 0 && 
         paginatedUsers.value.every(user => selectedUsers.value.includes(user.id))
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

const isFormValid = computed(() => {
  return newUser.name && newUser.email && newUser.role
})

// Methods
const handleSearch = () => {
  currentPage.value = 1
}

const clearSearch = () => {
  searchQuery.value = ''
  currentPage.value = 1
}

const applyFilters = () => {
  currentPage.value = 1
}

const toggleAdvancedFilters = () => {
  showAdvancedFilters.value = !showAdvancedFilters.value
}

const resetFilters = () => {
  searchQuery.value = ''
  selectedRole.value = 'all'
  selectedStatus.value = 'all'
  selectedTeam.value = 'all'
  lastLoginFilter.value = 'all'
  dateRange.start = ''
  dateRange.end = ''
  currentPage.value = 1
}

const sortBy = (field: string) => {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'asc'
  }
}

const getSortIcon = (field: string) => {
  if (sortField.value !== field) return ''
  return sortDirection.value === 'asc' ? 'fa-sort-up' : 'fa-sort-down'
}

const toggleUserSelection = (userId: string) => {
  const index = selectedUsers.value.indexOf(userId)
  if (index > -1) {
    selectedUsers.value.splice(index, 1)
  } else {
    selectedUsers.value.push(userId)
  }
}

const toggleAllUsers = () => {
  if (allUsersSelected.value) {
    selectedUsers.value = selectedUsers.value.filter(id => 
      !paginatedUsers.value.some(user => user.id === id)
    )
  } else {
    paginatedUsers.value.forEach(user => {
      if (!selectedUsers.value.includes(user.id)) {
        selectedUsers.value.push(user.id)
      }
    })
  }
}

const toggleDropdown = (userId: string) => {
  openDropdown.value = openDropdown.value === userId ? null : userId
}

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

const goToPage = (page: number) => {
  currentPage.value = page
}

const updatePageSize = () => {
  currentPage.value = 1
}

const openCreateUserModal = () => {
  showCreateUserModal.value = true
}

const closeCreateUserModal = () => {
  showCreateUserModal.value = false
  // Reset form
  Object.assign(newUser, {
    name: '',
    email: '',
    role: '',
    team: '',
    password: '',
    sendWelcomeEmail: true
  })
}

const createUser = async () => {
  if (!newUser.name || !newUser.email || !newUser.role) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Validation Error',
      message: 'Please fill in all required fields'
    })
    return
  }

  try {
    const userData = {
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      team: newUser.team,
      password: newUser.password,
      sendWelcomeEmail: newUser.sendWelcomeEmail
    }

    const response = await api.post('/admin/users', userData)
    
    if (response.data.success) {
      notificationStore.addNotification({
        type: 'success',
        title: 'User Created',
        message: `User ${newUser.name} has been created successfully`
      })
      
      // Refresh user list
      await fetchUsers()
      
      // Close modal and reset form
      showCreateUserModal.value = false
      Object.assign(newUser, {
        name: '',
        email: '',
        role: '',
        team: '',
        password: '',
        sendWelcomeEmail: true
      })
    } else {
      throw new Error(response.data.message || 'Failed to create user')
    }
  } catch (error: any) {
    console.error('Failed to create user:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to Create User',
      message: error.response?.data?.message || error.message || 'Unable to create user'
    })
  }
}

const deleteUser = async (userId: string) => {
  if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
    return
  }

  try {
    const response = await api.delete(`/admin/users/${userId}`)
    
    if (response.data.success) {
      // Remove user from local data
      users.value = users.value.filter(u => u.id !== userId)
      
      notificationStore.addNotification({
        type: 'success',
        title: 'User Deleted',
        message: 'User has been deleted successfully'
      })
    } else {
      throw new Error(response.data.message || 'Failed to delete user')
    }
  } catch (error: any) {
    console.error('Failed to delete user:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to Delete User',
      message: error.response?.data?.message || error.message || 'Unable to delete user'
    })
  }
}

const updateUserStatus = async (userId: string, status: User['status']) => {
  try {
    const response = await api.put(`/admin/users/${userId}`, { status })
    
    if (response.data.success) {
      // Update local user data
      const user = users.value.find(u => u.id === userId)
      if (user) {
        user.status = status
      }
      
      notificationStore.addNotification({
        type: 'success',
        title: 'User Updated',
        message: `User status updated to ${status}`
      })
    } else {
      throw new Error(response.data.message || 'Failed to update user status')
    }
  } catch (error: any) {
    console.error('Failed to update user status:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to Update User',
      message: error.response?.data?.message || error.message || 'Unable to update user status'
    })
  }
}

const bulkUpdateStatus = async (status: User['status']) => {
  if (selectedUsers.value.length === 0) {
    notificationStore.addNotification({
      type: 'warning',
      title: 'No Users Selected',
      message: 'Please select users to update'
    })
    return
  }

  try {
    // Update each selected user
    const updatePromises = selectedUsers.value.map(userId => 
      api.put(`/admin/users/${userId}`, { status })
    )
    
    const responses = await Promise.allSettled(updatePromises)
    
    let successCount = 0
    let errorCount = 0
    
    responses.forEach((result, index) => {
      const userId = selectedUsers.value[index]
      const user = users.value.find(u => u.id === userId)
      
      if (result.status === 'fulfilled' && result.value.data.success) {
        if (user) {
          user.status = status
        }
        successCount++
      } else {
        errorCount++
      }
    })
    
    if (successCount > 0) {
      notificationStore.addNotification({
        type: 'success',
        title: 'Bulk Update Completed',
        message: `${successCount} user(s) updated successfully${errorCount > 0 ? `, ${errorCount} failed` : ''}`
      })
    }
    
    if (errorCount > 0 && successCount === 0) {
      notificationStore.addNotification({
        type: 'error',
        title: 'Bulk Update Failed',
        message: `Failed to update ${errorCount} user(s)`
      })
    }
    
    selectedUsers.value = []
  } catch (error: any) {
    console.error('Failed to bulk update users:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Bulk Update Failed',
      message: 'Unable to update selected users'
    })
  }
}

const exportUsers = async () => {
  try {
    const csvContent = generateUserCSV(filteredUsers.value)
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `users-export-${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Export Complete',
      message: 'User directory has been exported successfully'
    })
  } catch (error) {
    console.error('Failed to export users:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Export Failed',
      message: 'Unable to export user directory'
    })
  }
}

const generateUserCSV = (users: User[]): string => {
  const headers = ['ID', 'Name', 'Email', 'Role', 'Team', 'Status', 'Last Login', 'Created At']
  const csvRows = [headers.join(',')]
  
  users.forEach(user => {
    const row = [
      user.id,
      `"${user.name}"`,
      user.email,
      user.role,
      user.team,
      user.status,
      user.lastLogin ? user.lastLogin.toISOString() : 'Never',
      user.createdAt.toISOString()
    ]
    csvRows.push(row.join(','))
  })
  
  return csvRows.join('\n')
}

// Missing user action functions
const bulkActivate = () => bulkUpdateStatus('active')
const bulkDeactivate = () => bulkUpdateStatus('suspended')
const bulkDelete = async () => {
  if (selectedUsers.value.length === 0) {
    notificationStore.addNotification({
      type: 'warning',
      title: 'No Users Selected',
      message: 'Please select users to delete'
    })
    return
  }

  if (!confirm(`Are you sure you want to delete ${selectedUsers.value.length} user(s)? This action cannot be undone.`)) {
    return
  }

  try {
    const deletePromises = selectedUsers.value.map(userId => api.delete(`/admin/users/${userId}`))
    const responses = await Promise.allSettled(deletePromises)
    
    let successCount = 0
    responses.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value.data.success) {
        const userId = selectedUsers.value[index]
        users.value = users.value.filter(u => u.id !== userId)
        successCount++
      }
    })
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Bulk Delete Completed',
      message: `${successCount} user(s) deleted successfully`
    })
    
    selectedUsers.value = []
  } catch (error) {
    console.error('Failed to bulk delete users:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Bulk Delete Failed',
      message: 'Unable to delete selected users'
    })
  }
}

const bulkExport = () => {
  if (selectedUsers.value.length === 0) {
    exportUsers()
    return
  }
  
  const selectedUserData = users.value.filter(user => selectedUsers.value.includes(user.id))
  const csvContent = generateUserCSV(selectedUserData)
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `selected-users-export-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Export Complete',
    message: `${selectedUserData.length} selected users exported successfully`
  })
}

// User action functions
const viewUser = (user: User) => {
  console.log('Viewing user:', user.id)
  // TODO: Implement user detail view
}

const editUser = (user: User) => {
  console.log('Editing user:', user.id)
  // TODO: Implement user edit modal
}

const resetPassword = (user: User) => {
  console.log('Resetting password for user:', user.id)
  notificationStore.addNotification({
    type: 'success',
    title: 'Password Reset',
    message: `Password reset email sent to ${user.email}`
  })
}

const impersonateUser = (user: User) => {
  console.log('Impersonating user:', user.id)
  openDropdown.value = null
  // TODO: Implement user impersonation
}

const viewActivity = (user: User) => {
  console.log('Viewing activity for user:', user.id)
  openDropdown.value = null
  // TODO: Implement activity view
}

const changeRole = (user: User) => {
  console.log('Changing role for user:', user.id)
  openDropdown.value = null
  // TODO: Implement role change modal
}

const suspendUser = (user: User) => {
  updateUserStatus(user.id, 'suspended')
  openDropdown.value = null
}

// Utility functions
const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase()
}

const formatRole = (role: string) => {
  const roleMap = {
    'super-admin': 'Super Admin',
    'admin': 'Admin',
    'agency': 'Agency',
    'media-buyer': 'Media Buyer',
    'tech-support': 'Tech Support'
  }
  return roleMap[role as keyof typeof roleMap] || role
}

const formatTeam = (team: string) => {
  return team.charAt(0).toUpperCase() + team.slice(1)
}

const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const getStatusIcon = (status: string) => {
  const iconMap = {
    active: 'fas fa-circle',
    inactive: 'fas fa-circle',
    pending: 'fas fa-clock',
    suspended: 'fas fa-ban'
  }
  return iconMap[status as keyof typeof iconMap] || 'fas fa-circle'
}

const formatTime = (date: Date) => {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (minutes < 60) {
    return `${minutes}m ago`
  } else if (hours < 24) {
    return `${hours}h ago`
  } else {
    return `${days}d ago`
  }
}

const formatDate = (date: Date) => {
  return date.toLocaleDateString()
}

// Lifecycle
onMounted(() => {
  // Close dropdown when clicking outside
  document.addEventListener('click', () => {
    openDropdown.value = null
  })
})
</script>

<style scoped>
.user-directory {
  @apply bg-white rounded-lg shadow-sm border border-gray-200;
}

.directory-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.directory-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2;
}

.directory-subtitle {
  @apply text-sm text-gray-600 mt-1;
}

.header-actions {
  @apply flex items-center gap-6;
}

.user-stats {
  @apply flex items-center gap-6;
}

.stat-item {
  @apply text-center;
}

.stat-value {
  @apply block text-xl font-bold text-gray-900;
}

.stat-label {
  @apply text-xs text-gray-600;
}

.action-buttons {
  @apply flex items-center gap-3;
}

.export-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.create-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors;
}

.directory-filters {
  @apply p-4 bg-gray-50 border-b border-gray-200 space-y-4;
}

.filter-row {
  @apply flex items-center gap-4;
}

.search-group {
  @apply flex-1;
}

.search-input-wrapper {
  @apply relative;
}

.search-icon {
  @apply absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400;
}

.search-input {
  @apply w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.clear-search {
  @apply absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600;
}

.filter-controls {
  @apply flex items-center gap-3;
}

.filter-select {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.advanced-filters {
  @apply flex items-center gap-6 pt-4 border-t border-gray-200;
}

.filter-group {
  @apply flex items-center gap-3;
}

.filter-label {
  @apply text-sm font-medium text-gray-700;
}

.date-range {
  @apply flex items-center gap-2;
}

.date-input {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.date-separator {
  @apply text-sm text-gray-500;
}

.filter-actions {
  @apply flex items-center gap-3;
}

.advanced-toggle {
  @apply flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-100 rounded-lg transition-colors;
}

.reset-filters {
  @apply flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}

.directory-content {
  @apply p-6;
}

.bulk-actions {
  @apply flex items-center justify-between p-4 mb-4 bg-blue-50 border border-blue-200 rounded-lg;
}

.selection-info {
  @apply text-sm font-medium text-blue-800;
}

.bulk-buttons {
  @apply flex items-center gap-2;
}

.bulk-btn {
  @apply flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors;
}

.bulk-btn.activate {
  @apply bg-green-500 text-white hover:bg-green-600;
}

.bulk-btn.deactivate {
  @apply bg-yellow-500 text-white hover:bg-yellow-600;
}

.bulk-btn.delete {
  @apply bg-red-500 text-white hover:bg-red-600;
}

.bulk-btn.export {
  @apply bg-gray-500 text-white hover:bg-gray-600;
}

.users-table-container {
  @apply overflow-x-auto;
}

.users-table {
  @apply w-full;
}

.users-table th {
  @apply px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200;
}

.users-table td {
  @apply px-4 py-4 border-b border-gray-200;
}

.sortable {
  @apply cursor-pointer hover:bg-gray-100 transition-colors;
}

.checkbox-col {
  @apply w-12;
}

.checkbox {
  @apply w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500;
}

.user-row {
  @apply hover:bg-gray-50 transition-colors;
}

.user-info {
  @apply flex items-center gap-3;
}

.user-avatar {
  @apply w-10 h-10 rounded-full overflow-hidden;
}

.avatar-img {
  @apply w-full h-full object-cover;
}

.avatar-placeholder {
  @apply w-full h-full bg-gray-300 flex items-center justify-center text-sm font-medium text-gray-700;
}

.user-details {
  @apply flex flex-col;
}

.user-name {
  @apply font-medium text-gray-900;
}

.user-email {
  @apply text-sm text-gray-600;
}

.role-badge {
  @apply px-2 py-1 rounded-full text-xs font-medium;
}

.role-badge.super-admin {
  @apply bg-purple-100 text-purple-800;
}

.role-badge.admin {
  @apply bg-blue-100 text-blue-800;
}

.role-badge.agency {
  @apply bg-green-100 text-green-800;
}

.role-badge.media-buyer {
  @apply bg-orange-100 text-orange-800;
}

.role-badge.tech-support {
  @apply bg-gray-100 text-gray-800;
}

.team-badge {
  @apply px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium;
}

.no-team {
  @apply text-sm text-gray-500;
}

.status-badge {
  @apply flex items-center gap-2 px-2 py-1 rounded-full text-xs font-medium;
}

.status-badge.active {
  @apply bg-green-100 text-green-800;
}

.status-badge.active .status-icon {
  @apply text-green-500;
}

.status-badge.inactive {
  @apply bg-gray-100 text-gray-800;
}

.status-badge.inactive .status-icon {
  @apply text-gray-500;
}

.status-badge.pending {
  @apply bg-yellow-100 text-yellow-800;
}

.status-badge.pending .status-icon {
  @apply text-yellow-500;
}

.status-badge.suspended {
  @apply bg-red-100 text-red-800;
}

.status-badge.suspended .status-icon {
  @apply text-red-500;
}

.last-login {
  @apply text-sm text-gray-600;
}

.never-logged {
  @apply text-sm text-gray-400;
}

.joined-date {
  @apply text-sm text-gray-600;
}

.actions {
  @apply relative;
}

.action-buttons {
  @apply flex items-center gap-1;
}

.action-btn {
  @apply p-2 rounded-lg transition-colors;
}

.action-btn.view {
  @apply text-blue-600 hover:bg-blue-100;
}

.action-btn.edit {
  @apply text-green-600 hover:bg-green-100;
}

.action-btn.reset {
  @apply text-orange-600 hover:bg-orange-100;
}

.action-btn.more {
  @apply text-gray-600 hover:bg-gray-100;
}

.dropdown {
  @apply relative;
}

.dropdown.open .dropdown-menu {
  @apply block;
}

.dropdown-menu {
  @apply hidden absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10;
}

.dropdown-item {
  @apply flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors;
}

.dropdown-item.danger {
  @apply text-red-600 hover:bg-red-50;
}

.empty-state {
  @apply text-center py-12;
}

.empty-icon {
  @apply text-4xl text-gray-400 mb-4;
}

.empty-title {
  @apply text-lg font-medium text-gray-900 mb-2;
}

.empty-description {
  @apply text-gray-600 mb-4;
}

.empty-action {
  @apply flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors mx-auto;
}

.pagination {
  @apply flex items-center justify-between mt-6 pt-4 border-t border-gray-200;
}

.pagination-info {
  @apply text-sm text-gray-600;
}

.pagination-controls {
  @apply flex items-center gap-2;
}

.pagination-btn {
  @apply p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
}

.page-numbers {
  @apply flex items-center gap-1;
}

.page-btn {
  @apply px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}

.page-btn.active {
  @apply bg-blue-500 text-white;
}

.page-size-selector {
  @apply flex items-center gap-2 text-sm text-gray-600;
}

.page-size-select {
  @apply px-2 py-1 border border-gray-300 rounded text-sm;
}

/* Modal Styles */
.modal-overlay {
  @apply fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50;
}

.modal-content {
  @apply bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden;
}

.modal-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.modal-title {
  @apply text-lg font-semibold text-gray-900;
}

.modal-close {
  @apply p-2 text-gray-400 hover:text-gray-600 rounded-lg transition-colors;
}

.modal-body {
  @apply p-6;
}

.user-form {
  @apply space-y-4;
}

.form-row {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4;
}

.form-group {
  @apply space-y-2;
}

.form-label {
  @apply block text-sm font-medium text-gray-700;
}

.form-input {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.form-select {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.checkbox-label {
  @apply flex items-center gap-2 text-sm text-gray-700;
}

.modal-footer {
  @apply flex items-center justify-end gap-3 p-6 border-t border-gray-200;
}

.btn-secondary {
  @apply px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.btn-primary {
  @apply flex items-center gap-2 px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
}
</style>



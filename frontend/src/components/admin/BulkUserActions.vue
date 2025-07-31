<template>
  <div class="bulk-user-actions">
    <div class="actions-header">
      <div class="header-content">
        <h3 class="actions-title">
          <i class="fas fa-users-cog"></i>
          Bulk User Actions
        </h3>
        <p class="actions-subtitle">Perform actions on multiple users simultaneously</p>
      </div>
      <div class="selected-count" v-if="selectedUsers.length > 0">
        <span class="count-badge">{{ selectedUsers.length }}</span>
        <span class="count-text">users selected</span>
      </div>
    </div>

    <div class="actions-content">
      <!-- User Selection Section -->
      <div class="selection-section">
        <div class="section-header">
          <h4 class="section-title">Select Users</h4>
          <div class="selection-controls">
            <button @click="selectAll" class="control-btn">
              <i class="fas fa-check-square"></i>
              Select All
            </button>
            <button @click="clearSelection" class="control-btn">
              <i class="fas fa-square"></i>
              Clear All
            </button>
            <button @click="selectFiltered" class="control-btn">
              <i class="fas fa-filter"></i>
              Select Filtered
            </button>
          </div>
        </div>

        <div class="user-filters">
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
                <option value="suspended">Suspended</option>
                <option value="pending">Pending</option>
              </select>
              <select v-model="selectedTeam" @change="applyFilters" class="filter-select">
                <option value="all">All Teams</option>
                <option v-for="team in teams" :key="team" :value="team">
                  {{ team }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <div class="users-list">
          <div class="list-header">
            <div class="header-checkbox">
              <input 
                type="checkbox" 
                :checked="isAllFilteredSelected"
                @change="toggleAllFiltered"
                class="checkbox"
              >
            </div>
            <div class="header-columns">
              <div class="column-name">Name</div>
              <div class="column-email">Email</div>
              <div class="column-role">Role</div>
              <div class="column-status">Status</div>
              <div class="column-team">Team</div>
              <div class="column-last-login">Last Login</div>
            </div>
          </div>
          <div class="list-body">
            <div 
              v-for="user in paginatedUsers" 
              :key="user.id" 
              class="user-row"
              :class="{ selected: isUserSelected(user.id) }"
            >
              <div class="row-checkbox">
                <input 
                  type="checkbox" 
                  :checked="isUserSelected(user.id)"
                  @change="toggleUserSelection(user.id)"
                  class="checkbox"
                >
              </div>
              <div class="row-content">
                <div class="user-info">
                  <div class="user-avatar">
                    <img v-if="user.avatar" :src="user.avatar" :alt="user.name" class="avatar-img">
                    <div v-else class="avatar-placeholder">
                      {{ getInitials(user.name) }}
                    </div>
                  </div>
                  <div class="user-details">
                    <div class="user-name">{{ user.name }}</div>
                    <div class="user-id">ID: {{ user.id }}</div>
                  </div>
                </div>
                <div class="user-email">{{ user.email }}</div>
                <div class="user-role">
                  <span class="role-badge" :class="user.role">
                    {{ formatRole(user.role) }}
                  </span>
                </div>
                <div class="user-status">
                  <span class="status-badge" :class="user.status">
                    <i class="status-icon" :class="getStatusIcon(user.status)"></i>
                    {{ formatStatus(user.status) }}
                  </span>
                </div>
                <div class="user-team">{{ user.team || '-' }}</div>
                <div class="user-last-login">
                  <div v-if="user.lastLogin" class="login-info">
                    <div class="login-date">{{ formatDate(user.lastLogin) }}</div>
                    <div class="login-time">{{ formatTime(user.lastLogin) }}</div>
                  </div>
                  <span v-else class="no-login">Never</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="filteredUsers.length === 0" class="empty-state">
          <div class="empty-icon">
            <i class="fas fa-users"></i>
          </div>
          <div class="empty-title">No Users Found</div>
          <div class="empty-description">
            {{ searchQuery ? 'No users match your search criteria.' : 'No users available.' }}
          </div>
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
        </div>
      </div>

      <!-- Actions Section -->
      <div class="actions-section" v-if="selectedUsers.length > 0">
        <div class="section-header">
          <h4 class="section-title">Available Actions</h4>
          <div class="action-warning" v-if="hasDestructiveAction">
            <i class="fas fa-exclamation-triangle"></i>
            Some actions cannot be undone
          </div>
        </div>

        <div class="action-categories">
          <!-- Status Actions -->
          <div class="action-category">
            <h5 class="category-title">
              <i class="fas fa-toggle-on"></i>
              Status Management
            </h5>
            <div class="action-buttons">
              <button 
                @click="performAction('activate')"
                class="action-btn activate"
                :disabled="isProcessing"
              >
                <i class="fas fa-check-circle"></i>
                Activate Users
                <span class="action-count">({{ getActionableCount('activate') }})</span>
              </button>
              <button 
                @click="performAction('deactivate')"
                class="action-btn deactivate"
                :disabled="isProcessing"
              >
                <i class="fas fa-times-circle"></i>
                Deactivate Users
                <span class="action-count">({{ getActionableCount('deactivate') }})</span>
              </button>
              <button 
                @click="performAction('suspend')"
                class="action-btn suspend"
                :disabled="isProcessing"
              >
                <i class="fas fa-ban"></i>
                Suspend Users
                <span class="action-count">({{ getActionableCount('suspend') }})</span>
              </button>
            </div>
          </div>

          <!-- Role Actions -->
          <div class="action-category">
            <h5 class="category-title">
              <i class="fas fa-user-tag"></i>
              Role Management
            </h5>
            <div class="role-change-section">
              <div class="role-selector">
                <label class="role-label">Change role to:</label>
                <select v-model="newRole" class="role-select">
                  <option value="">Select new role</option>
                  <option value="admin">Admin</option>
                  <option value="agency">Agency</option>
                  <option value="media-buyer">Media Buyer</option>
                  <option value="tech-support">Tech Support</option>
                </select>
              </div>
              <button 
                @click="performAction('change-role')"
                class="action-btn change-role"
                :disabled="isProcessing || !newRole"
              >
                <i class="fas fa-exchange-alt"></i>
                Change Role
                <span class="action-count">({{ selectedUsers.length }})</span>
              </button>
            </div>
          </div>

          <!-- Team Actions -->
          <div class="action-category">
            <h5 class="category-title">
              <i class="fas fa-users"></i>
              Team Management
            </h5>
            <div class="team-change-section">
              <div class="team-selector">
                <label class="team-label">Assign to team:</label>
                <select v-model="newTeam" class="team-select">
                  <option value="">Select team</option>
                  <option v-for="team in teams" :key="team" :value="team">
                    {{ team }}
                  </option>
                </select>
              </div>
              <button 
                @click="performAction('assign-team')"
                class="action-btn assign-team"
                :disabled="isProcessing || !newTeam"
              >
                <i class="fas fa-user-plus"></i>
                Assign Team
                <span class="action-count">({{ selectedUsers.length }})</span>
              </button>
            </div>
          </div>

          <!-- Security Actions -->
          <div class="action-category">
            <h5 class="category-title">
              <i class="fas fa-shield-alt"></i>
              Security Actions
            </h5>
            <div class="action-buttons">
              <button 
                @click="performAction('reset-password')"
                class="action-btn reset-password"
                :disabled="isProcessing"
              >
                <i class="fas fa-key"></i>
                Reset Passwords
                <span class="action-count">({{ selectedUsers.length }})</span>
              </button>
              <button 
                @click="performAction('force-logout')"
                class="action-btn force-logout"
                :disabled="isProcessing"
              >
                <i class="fas fa-sign-out-alt"></i>
                Force Logout
                <span class="action-count">({{ getActionableCount('force-logout') }})</span>
              </button>
              <button 
                @click="performAction('require-2fa')"
                class="action-btn require-2fa"
                :disabled="isProcessing"
              >
                <i class="fas fa-mobile-alt"></i>
                Require 2FA
                <span class="action-count">({{ getActionableCount('require-2fa') }})</span>
              </button>
            </div>
          </div>

          <!-- Communication Actions -->
          <div class="action-category">
            <h5 class="category-title">
              <i class="fas fa-envelope"></i>
              Communication
            </h5>
            <div class="action-buttons">
              <button 
                @click="performAction('send-notification')"
                class="action-btn send-notification"
                :disabled="isProcessing"
              >
                <i class="fas fa-bell"></i>
                Send Notification
                <span class="action-count">({{ selectedUsers.length }})</span>
              </button>
              <button 
                @click="performAction('send-email')"
                class="action-btn send-email"
                :disabled="isProcessing"
              >
                <i class="fas fa-envelope"></i>
                Send Email
                <span class="action-count">({{ selectedUsers.length }})</span>
              </button>
            </div>
          </div>

          <!-- Data Actions -->
          <div class="action-category">
            <h5 class="category-title">
              <i class="fas fa-database"></i>
              Data Management
            </h5>
            <div class="action-buttons">
              <button 
                @click="performAction('export-data')"
                class="action-btn export-data"
                :disabled="isProcessing"
              >
                <i class="fas fa-download"></i>
                Export Data
                <span class="action-count">({{ selectedUsers.length }})</span>
              </button>
              <button 
                @click="performAction('archive')"
                class="action-btn archive"
                :disabled="isProcessing"
              >
                <i class="fas fa-archive"></i>
                Archive Users
                <span class="action-count">({{ selectedUsers.length }})</span>
              </button>
            </div>
          </div>

          <!-- Destructive Actions -->
          <div class="action-category destructive">
            <h5 class="category-title">
              <i class="fas fa-exclamation-triangle"></i>
              Destructive Actions
            </h5>
            <div class="destructive-warning">
              <i class="fas fa-warning"></i>
              These actions cannot be undone. Use with extreme caution.
            </div>
            <div class="action-buttons">
              <button 
                @click="performAction('delete')"
                class="action-btn delete"
                :disabled="isProcessing"
              >
                <i class="fas fa-trash"></i>
                Delete Users
                <span class="action-count">({{ selectedUsers.length }})</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <div v-if="showConfirmModal" class="modal-overlay" @click="closeConfirmModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">Confirm Action</h3>
          <button @click="closeConfirmModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="confirmation-content">
            <div class="confirmation-icon" :class="pendingAction?.type">
              <i class="fas" :class="getActionIcon(pendingAction?.type)"></i>
            </div>
            <div class="confirmation-text">
              <div class="confirmation-title">
                {{ getActionTitle(pendingAction?.type) }}
              </div>
              <div class="confirmation-description">
                {{ getActionDescription(pendingAction?.type) }}
              </div>
              <div class="affected-users">
                <strong>{{ selectedUsers.length }}</strong> users will be affected by this action.
              </div>
              <div v-if="isDestructiveAction(pendingAction?.type)" class="destructive-warning">
                <i class="fas fa-exclamation-triangle"></i>
                This action cannot be undone!
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeConfirmModal" class="btn-secondary">
            Cancel
          </button>
          <button 
            @click="confirmAction" 
            class="btn-primary"
            :class="{ destructive: isDestructiveAction(pendingAction?.type) }"
            :disabled="isProcessing"
          >
            <i v-if="isProcessing" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas" :class="getActionIcon(pendingAction?.type)"></i>
            {{ isProcessing ? 'Processing...' : 'Confirm' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Progress Modal -->
    <div v-if="showProgressModal" class="modal-overlay">
      <div class="modal-content progress-modal">
        <div class="modal-header">
          <h3 class="modal-title">Processing Action</h3>
        </div>
        <div class="modal-body">
          <div class="progress-content">
            <div class="progress-info">
              <div class="progress-title">{{ currentAction?.title }}</div>
              <div class="progress-description">{{ currentAction?.description }}</div>
            </div>
            <div class="progress-bar-container">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
              </div>
              <div class="progress-text">{{ progress }}%</div>
            </div>
            <div class="progress-details">
              <div class="processed-count">
                Processed: {{ processedCount }} / {{ selectedUsers.length }}
              </div>
              <div class="current-user" v-if="currentUser">
                Processing: {{ currentUser }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

interface User {
  id: string
  name: string
  email: string
  role: string
  status: 'active' | 'inactive' | 'suspended' | 'pending'
  team?: string
  avatar?: string
  lastLogin?: Date
  createdAt: Date
}

interface PendingAction {
  type: string
  data?: any
}

interface ActionProgress {
  title: string
  description: string
}

const notificationStore = useNotificationStore()

// Reactive data
const searchQuery = ref('')
const selectedRole = ref('all')
const selectedStatus = ref('all')
const selectedTeam = ref('all')
const selectedUsers = ref<string[]>([])
const currentPage = ref(1)
const pageSize = ref(20)
const newRole = ref('')
const newTeam = ref('')
const isProcessing = ref(false)
const showConfirmModal = ref(false)
const showProgressModal = ref(false)
const pendingAction = ref<PendingAction | null>(null)
const currentAction = ref<ActionProgress | null>(null)
const progress = ref(0)
const processedCount = ref(0)
const currentUser = ref('')

// Mock data
const users = ref<User[]>([
  {
    id: 'user_001',
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: 'admin',
    status: 'active',
    team: 'Marketing',
    lastLogin: new Date(Date.now() - 1000 * 60 * 30),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30)
  },
  {
    id: 'user_002',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    role: 'agency',
    status: 'active',
    team: 'Sales',
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 2),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15)
  },
  {
    id: 'user_003',
    name: 'Mike Johnson',
    email: 'mike.johnson@example.com',
    role: 'media-buyer',
    status: 'inactive',
    team: 'Creative',
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45)
  },
  {
    id: 'user_004',
    name: 'Sarah Wilson',
    email: 'sarah.wilson@example.com',
    role: 'tech-support',
    status: 'suspended',
    team: 'Support',
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60)
  },
  {
    id: 'user_005',
    name: 'David Brown',
    email: 'david.brown@example.com',
    role: 'agency',
    status: 'pending',
    team: 'Operations',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2)
  }
])

const teams = ref(['Marketing', 'Sales', 'Creative', 'Support', 'Operations', 'Development'])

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

  return filtered
})

const totalPages = computed(() => Math.ceil(filteredUsers.value.length / pageSize.value))
const startIndex = computed(() => (currentPage.value - 1) * pageSize.value)
const endIndex = computed(() => Math.min(startIndex.value + pageSize.value, filteredUsers.value.length))

const paginatedUsers = computed(() => {
  return filteredUsers.value.slice(startIndex.value, endIndex.value)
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

const isAllFilteredSelected = computed(() => {
  return filteredUsers.value.length > 0 && 
         filteredUsers.value.every(user => selectedUsers.value.includes(user.id))
})

const hasDestructiveAction = computed(() => {
  return selectedUsers.value.length > 0
})

// Methods
const handleSearch = () => {
  currentPage.value = 1
}

const applyFilters = () => {
  currentPage.value = 1
}

const selectAll = () => {
  selectedUsers.value = users.value.map(user => user.id)
}

const clearSelection = () => {
  selectedUsers.value = []
}

const selectFiltered = () => {
  selectedUsers.value = filteredUsers.value.map(user => user.id)
}

const toggleAllFiltered = () => {
  if (isAllFilteredSelected.value) {
    // Deselect all filtered users
    const filteredIds = filteredUsers.value.map(user => user.id)
    selectedUsers.value = selectedUsers.value.filter(id => !filteredIds.includes(id))
  } else {
    // Select all filtered users
    const filteredIds = filteredUsers.value.map(user => user.id)
    const newSelection = [...selectedUsers.value]
    filteredIds.forEach(id => {
      if (!newSelection.includes(id)) {
        newSelection.push(id)
      }
    })
    selectedUsers.value = newSelection
  }
}

const isUserSelected = (userId: string) => {
  return selectedUsers.value.includes(userId)
}

const toggleUserSelection = (userId: string) => {
  if (isUserSelected(userId)) {
    selectedUsers.value = selectedUsers.value.filter(id => id !== userId)
  } else {
    selectedUsers.value.push(userId)
  }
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

const getActionableCount = (action: string) => {
  const selectedUserObjects = users.value.filter(user => selectedUsers.value.includes(user.id))
  
  switch (action) {
    case 'activate':
      return selectedUserObjects.filter(user => user.status !== 'active').length
    case 'deactivate':
      return selectedUserObjects.filter(user => user.status === 'active').length
    case 'suspend':
      return selectedUserObjects.filter(user => user.status !== 'suspended').length
    case 'force-logout':
      return selectedUserObjects.filter(user => user.status === 'active').length
    case 'require-2fa':
      return selectedUserObjects.length
    default:
      return selectedUsers.value.length
  }
}

const performAction = (actionType: string) => {
  const actionData: any = {}
  
  if (actionType === 'change-role') {
    actionData.newRole = newRole.value
  } else if (actionType === 'assign-team') {
    actionData.newTeam = newTeam.value
  }
  
  pendingAction.value = { type: actionType, data: actionData }
  showConfirmModal.value = true
}

const closeConfirmModal = () => {
  showConfirmModal.value = false
  pendingAction.value = null
}

const confirmAction = async () => {
  if (!pendingAction.value) return
  
  showConfirmModal.value = false
  showProgressModal.value = true
  isProcessing.value = true
  
  currentAction.value = {
    title: getActionTitle(pendingAction.value.type),
    description: getActionDescription(pendingAction.value.type)
  }
  
  progress.value = 0
  processedCount.value = 0
  
  // Simulate processing each user
  for (let i = 0; i < selectedUsers.value.length; i++) {
    const userId = selectedUsers.value[i]
    const user = users.value.find(u => u.id === userId)
    
    if (user) {
      currentUser.value = user.name
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Apply the action
      await applyActionToUser(user, pendingAction.value!)
      
      processedCount.value++
      progress.value = Math.round((processedCount.value / selectedUsers.value.length) * 100)
    }
  }
  
  // Complete the action
  showProgressModal.value = false
  isProcessing.value = false
  currentAction.value = null
  currentUser.value = ''
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Action Completed',
    message: `${getActionTitle(pendingAction.value.type)} completed for ${selectedUsers.value.length} users`
  })
  
  // Clear selection and reset form
  selectedUsers.value = []
  newRole.value = ''
  newTeam.value = ''
  pendingAction.value = null
}

const applyActionToUser = async (user: User, action: PendingAction) => {
  switch (action.type) {
    case 'activate':
      user.status = 'active'
      break
    case 'deactivate':
      user.status = 'inactive'
      break
    case 'suspend':
      user.status = 'suspended'
      break
    case 'change-role':
      user.role = action.data.newRole
      break
    case 'assign-team':
      user.team = action.data.newTeam
      break
    case 'reset-password':
    case 'force-logout':
    case 'require-2fa':
    case 'send-notification':
    case 'send-email':
    case 'export-data':
    case 'archive':
      // These actions don't modify the user object directly
      break
    case 'delete':
      // Remove user from the list
      const index = users.value.findIndex(u => u.id === user.id)
      if (index !== -1) {
        users.value.splice(index, 1)
      }
      break
  }
}

// Utility functions
const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase()
}

const formatRole = (role: string) => {
  return role.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatDate = (date: Date) => {
  return date.toLocaleDateString()
}

const formatTime = (date: Date) => {
  return date.toLocaleTimeString()
}

const getStatusIcon = (status: string) => {
  const iconMap = {
    active: 'fas fa-check-circle',
    inactive: 'fas fa-times-circle',
    suspended: 'fas fa-ban',
    pending: 'fas fa-clock'
  }
  return iconMap[status as keyof typeof iconMap] || 'fas fa-circle'
}

const getActionIcon = (actionType?: string) => {
  const iconMap = {
    activate: 'fa-check-circle',
    deactivate: 'fa-times-circle',
    suspend: 'fa-ban',
    'change-role': 'fa-exchange-alt',
    'assign-team': 'fa-user-plus',
    'reset-password': 'fa-key',
    'force-logout': 'fa-sign-out-alt',
    'require-2fa': 'fa-mobile-alt',
    'send-notification': 'fa-bell',
    'send-email': 'fa-envelope',
    'export-data': 'fa-download',
    archive: 'fa-archive',
    delete: 'fa-trash'
  }
  return iconMap[actionType as keyof typeof iconMap] || 'fa-cog'
}

const getActionTitle = (actionType?: string) => {
  const titleMap = {
    activate: 'Activate Users',
    deactivate: 'Deactivate Users',
    suspend: 'Suspend Users',
    'change-role': 'Change User Roles',
    'assign-team': 'Assign Users to Team',
    'reset-password': 'Reset User Passwords',
    'force-logout': 'Force User Logout',
    'require-2fa': 'Require Two-Factor Authentication',
    'send-notification': 'Send Notification',
    'send-email': 'Send Email',
    'export-data': 'Export User Data',
    archive: 'Archive Users',
    delete: 'Delete Users'
  }
  return titleMap[actionType as keyof typeof titleMap] || 'Perform Action'
}

const getActionDescription = (actionType?: string) => {
  const descriptionMap = {
    activate: 'This will activate the selected user accounts, allowing them to access the platform.',
    deactivate: 'This will deactivate the selected user accounts, preventing them from accessing the platform.',
    suspend: 'This will suspend the selected user accounts temporarily.',
    'change-role': 'This will change the role of the selected users to the specified role.',
    'assign-team': 'This will assign the selected users to the specified team.',
    'reset-password': 'This will reset the passwords for the selected users and send them new login credentials.',
    'force-logout': 'This will force logout all active sessions for the selected users.',
    'require-2fa': 'This will require two-factor authentication for the selected users.',
    'send-notification': 'This will send a notification to the selected users.',
    'send-email': 'This will send an email to the selected users.',
    'export-data': 'This will export the data for the selected users.',
    archive: 'This will archive the selected user accounts.',
    delete: 'This will permanently delete the selected user accounts and all associated data.'
  }
  return descriptionMap[actionType as keyof typeof descriptionMap] || 'This action will be performed on the selected users.'
}

const isDestructiveAction = (actionType?: string) => {
  return actionType === 'delete' || actionType === 'archive'
}

// Lifecycle
onMounted(() => {
  // Component initialization
})
</script>

<style scoped>
.bulk-user-actions {
  @apply bg-white rounded-lg shadow-sm border border-gray-200;
}

.actions-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.actions-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2;
}

.actions-subtitle {
  @apply text-sm text-gray-600 mt-1;
}

.selected-count {
  @apply flex items-center gap-2;
}

.count-badge {
  @apply bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium;
}

.count-text {
  @apply text-sm text-gray-600;
}

.actions-content {
  @apply p-6 space-y-8;
}

.selection-section {
  @apply space-y-6;
}

.section-header {
  @apply flex items-center justify-between;
}

.section-title {
  @apply text-base font-semibold text-gray-900;
}

.selection-controls {
  @apply flex items-center gap-3;
}

.control-btn {
  @apply flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-100 rounded-lg transition-colors;
}

.user-filters {
  @apply space-y-4;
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
  @apply w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.filter-controls {
  @apply flex items-center gap-3;
}

.filter-select {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.users-list {
  @apply border border-gray-200 rounded-lg overflow-hidden;
}

.list-header {
  @apply flex items-center bg-gray-50 border-b border-gray-200;
}

.header-checkbox {
  @apply flex items-center justify-center w-12 p-3;
}

.header-columns {
  @apply flex-1 grid grid-cols-6 gap-4 px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider;
}

.list-body {
  @apply divide-y divide-gray-200;
}

.user-row {
  @apply flex items-center hover:bg-gray-50 transition-colors;
}

.user-row.selected {
  @apply bg-blue-50;
}

.row-checkbox {
  @apply flex items-center justify-center w-12 p-3;
}

.checkbox {
  @apply w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500;
}

.row-content {
  @apply flex-1 grid grid-cols-6 gap-4 px-4 py-3;
}

.user-info {
  @apply flex items-center gap-3;
}

.user-avatar {
  @apply flex-shrink-0;
}

.avatar-img {
  @apply w-8 h-8 rounded-full object-cover;
}

.avatar-placeholder {
  @apply w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-xs font-medium text-gray-700;
}

.user-details {
  @apply min-w-0;
}

.user-name {
  @apply text-sm font-medium text-gray-900 truncate;
}

.user-id {
  @apply text-xs text-gray-500;
}

.user-email {
  @apply text-sm text-gray-700 truncate;
}

.role-badge {
  @apply inline-flex px-2 py-1 text-xs font-medium rounded-full;
}

.role-badge.admin {
  @apply bg-purple-100 text-purple-800;
}

.role-badge.agency {
  @apply bg-green-100 text-green-800;
}

.role-badge.media-buyer {
  @apply bg-blue-100 text-blue-800;
}

.role-badge.tech-support {
  @apply bg-orange-100 text-orange-800;
}

.status-badge {
  @apply flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full;
}

.status-badge.active {
  @apply bg-green-100 text-green-800;
}

.status-badge.inactive {
  @apply bg-gray-100 text-gray-800;
}

.status-badge.suspended {
  @apply bg-red-100 text-red-800;
}

.status-badge.pending {
  @apply bg-yellow-100 text-yellow-800;
}

.user-team {
  @apply text-sm text-gray-700;
}

.login-info {
  @apply space-y-1;
}

.login-date {
  @apply text-sm text-gray-900;
}

.login-time {
  @apply text-xs text-gray-600;
}

.no-login {
  @apply text-sm text-gray-400;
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
  @apply text-gray-600;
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

.actions-section {
  @apply border-t border-gray-200 pt-8;
}

.action-warning {
  @apply flex items-center gap-2 text-sm text-orange-600;
}

.action-categories {
  @apply space-y-8;
}

.action-category {
  @apply space-y-4;
}

.action-category.destructive {
  @apply border border-red-200 rounded-lg p-4 bg-red-50;
}

.category-title {
  @apply text-sm font-semibold text-gray-900 flex items-center gap-2;
}

.destructive-warning {
  @apply flex items-center gap-2 text-sm text-red-600 bg-red-100 px-3 py-2 rounded-lg;
}

.action-buttons {
  @apply flex flex-wrap items-center gap-3;
}

.action-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
}

.action-btn.activate {
  @apply bg-green-100 text-green-700 hover:bg-green-200;
}

.action-btn.deactivate {
  @apply bg-gray-100 text-gray-700 hover:bg-gray-200;
}

.action-btn.suspend {
  @apply bg-orange-100 text-orange-700 hover:bg-orange-200;
}

.action-btn.change-role,
.action-btn.assign-team {
  @apply bg-blue-100 text-blue-700 hover:bg-blue-200;
}

.action-btn.reset-password,
.action-btn.force-logout,
.action-btn.require-2fa {
  @apply bg-purple-100 text-purple-700 hover:bg-purple-200;
}

.action-btn.send-notification,
.action-btn.send-email {
  @apply bg-indigo-100 text-indigo-700 hover:bg-indigo-200;
}

.action-btn.export-data,
.action-btn.archive {
  @apply bg-gray-100 text-gray-700 hover:bg-gray-200;
}

.action-btn.delete {
  @apply bg-red-100 text-red-700 hover:bg-red-200;
}

.action-count {
  @apply text-xs opacity-75;
}

.role-change-section,
.team-change-section {
  @apply flex items-center gap-4;
}

.role-selector,
.team-selector {
  @apply flex items-center gap-3;
}

.role-label,
.team-label {
  @apply text-sm font-medium text-gray-700;
}

.role-select,
.team-select {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

/* Modal Styles */
.modal-overlay {
  @apply fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50;
}

.modal-content {
  @apply bg-white rounded-lg shadow-xl max-w-lg w-full mx-4;
}

.progress-modal {
  @apply max-w-md;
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

.confirmation-content {
  @apply flex gap-4;
}

.confirmation-icon {
  @apply flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center;
}

.confirmation-icon.activate,
.confirmation-icon.change-role,
.confirmation-icon.assign-team {
  @apply bg-green-100 text-green-600;
}

.confirmation-icon.deactivate,
.confirmation-icon.suspend {
  @apply bg-orange-100 text-orange-600;
}

.confirmation-icon.delete {
  @apply bg-red-100 text-red-600;
}

.confirmation-text {
  @apply flex-1 space-y-3;
}

.confirmation-title {
  @apply text-lg font-semibold text-gray-900;
}

.confirmation-description {
  @apply text-sm text-gray-600;
}

.affected-users {
  @apply text-sm text-gray-700;
}

.destructive-warning {
  @apply flex items-center gap-2 text-sm text-red-600 bg-red-100 px-3 py-2 rounded-lg;
}

.progress-content {
  @apply space-y-6;
}

.progress-info {
  @apply text-center;
}

.progress-title {
  @apply text-lg font-semibold text-gray-900;
}

.progress-description {
  @apply text-sm text-gray-600 mt-1;
}

.progress-bar-container {
  @apply space-y-2;
}

.progress-bar {
  @apply w-full bg-gray-200 rounded-full h-2;
}

.progress-fill {
  @apply bg-blue-500 h-2 rounded-full transition-all duration-300;
}

.progress-text {
  @apply text-center text-sm font-medium text-gray-700;
}

.progress-details {
  @apply text-center space-y-1;
}

.processed-count {
  @apply text-sm text-gray-600;
}

.current-user {
  @apply text-sm font-medium text-gray-900;
}

.modal-footer {
  @apply flex items-center justify-end gap-3 p-6 border-t border-gray-200;
}

.btn-secondary {
  @apply px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.btn-primary {
  @apply flex items-center gap-2 px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors;
}

.btn-primary.destructive {
  @apply bg-red-500 hover:bg-red-600;
}
</style>


